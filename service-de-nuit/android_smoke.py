"""Start the release on the emulator, check Android's accessibility tree and touch real controls."""
import subprocess,time,re,xml.etree.ElementTree as ET
def adb(*args):return subprocess.check_output(['adb',*args],stderr=subprocess.STDOUT).decode(errors='replace')
def tree():
    try:
        adb('shell','uiautomator','dump','/sdcard/window.xml')
        return ET.fromstring(adb('shell','cat','/sdcard/window.xml'))
    except (subprocess.CalledProcessError,ET.ParseError):return ET.Element('empty')
def label(n):return (n.get('text','')+' '+n.get('content-desc','')).lower()
def find(t):
    for _ in range(8):
        root=tree()
        texts=[label(n).strip() for n in root.iter('node') if label(n).strip()]
        print('Screen:',texts[:20],flush=True)
        for n in root.iter('node'):
            if t.lower() in label(n):return n
        for n in root.iter('node'):
            if label(n).strip() in ['got it','ok','compris','close','fermer']:tap(n);break
        time.sleep(1)
    raise RuntimeError('Control unavailable: '+t)
def tap(n):
    x,y,X,Y=map(int,re.findall(r'\d+',n.get('bounds')))
    adb('shell','input','tap',str((x+X)//2),str((y+Y)//2))
adb('shell','settings','put','secure','immersive_mode_confirmations','confirmed')
adb('shell','wm','dismiss-keyguard')
print(adb('install','-r','service-de-nuit/out/Service-de-Nuit-3D.apk'))
print(adb('shell','am','start','-W','-n','fr.julienots.minuit/fr.julienots.nuit.Main'))
time.sleep(5)
tap(find('Prendre mon service'));find('Chariot')
with open('service-de-nuit/out/Android-3D.png','wb') as f:subprocess.run(['adb','exec-out','screencap','-p'],stdout=f,check=True)
tap(find('Plan'));tap(find('Reprendre'))
adb('shell','input','keyevent','4');find('Reprendre')
print('Android installation, launch, play, map, and pause passed.')
