#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
sdk="${ANDROID_HOME:-${ANDROID_SDK_ROOT:?Android SDK required}}"
bt=$(find "$sdk/build-tools" -mindepth 1 -maxdepth 1 -type d | sort -V | tail -1)
jar="$sdk/platforms/android-35/android.jar"
mkdir -p out/classes out/dex out/assets out/res/drawable
python3 art/modeles.py
cp index.html game.js navigation.js scene3d.js models.js out/assets/
python3 - <<'PY'
import struct,zlib
def chunk(t,b): return struct.pack('>I',len(b))+t+b+struct.pack('>I',zlib.crc32(t+b)&0xffffffff)
rows=bytearray()
for y in range(96):
 rows.append(0)
 for x in range(96):
  color=(15,27,34)
  if (x-48)**2+(y-48)**2<43**2: color=(246,156,62)
  if 22<=x<=73 and 34<=y<=64: color=(22,36,39)
  if 29<=x<=40 and 44<=y<=50 or 53<=x<=64 and 44<=y<=50: color=(111,255,219)
  rows.extend(color)
open('out/res/drawable/icon.png','wb').write(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',96,96,8,2,0,0,0))+chunk(b'IDAT',zlib.compress(rows))+chunk(b'IEND',b''))
PY
"$bt/aapt" package -f -M AndroidManifest.xml -I "$jar" -S out/res -A out/assets -F out/raw.apk
javac -source 8 -target 8 -classpath "$jar" -d out/classes Main.java
"$bt/d8" --min-api 24 --lib "$jar" --output out/dex out/classes/fr/julienots/nuit/Main.class
(cd out/dex && zip -q ../raw.apk classes.dex)
"$bt/zipalign" -f 4 out/raw.apk out/aligned.apk
if [[ ! -f out/test.jks ]]; then
 keytool -genkeypair -keystore out/test.jks -storepass android -keypass android -alias test -dname "CN=Service de Nuit" -keyalg RSA -keysize 2048 -validity 10000
fi
"$bt/apksigner" sign --ks out/test.jks --ks-pass pass:android --out out/Service-de-Nuit-3D.apk out/aligned.apk
"$bt/apksigner" verify --verbose out/Service-de-Nuit-3D.apk
