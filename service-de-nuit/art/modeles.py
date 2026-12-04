"""Generate original low-poly meshes and a standard glTF 2.0 binary model library."""
import base64,json,math,struct,pathlib
from math import sin,cos,pi
root=pathlib.Path(__file__).resolve().parents[1]
models={};mesh=[]
def color(s):return tuple(int(s[i:i+2],16)/255 for i in (0,2,4))
def face(points,s):
 a,b,c=points[:3];u=[b[i]-a[i] for i in range(3)];v=[c[i]-a[i] for i in range(3)]
 n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];l=math.sqrt(sum(i*i for i in n)) or 1
 for j in range(1,len(points)-1):
  for p in (a,points[j],points[j+1]):mesh.append((*p,*(k/l for k in n),*color(s)))
def box(x,y,z,w,h,d,s):
 a=x-w/2;b=x+w/2;c=z-d/2;e=z+d/2;t=y+h
 for q in [[(a,y,e),(b,y,e),(b,t,e),(a,t,e)],[(b,y,c),(a,y,c),(a,t,c),(b,t,c)],[(b,y,e),(b,y,c),(b,t,c),(b,t,e)],[(a,y,c),(a,y,e),(a,t,e),(a,t,c)],[(a,t,e),(b,t,e),(b,t,c),(a,t,c)],[(a,y,c),(b,y,c),(b,y,e),(a,y,e)]]:face(q,s)
def lathe(x,z,rings,s,N=10,aspect=1):
 for (y,r),(t,R) in zip(rings,rings[1:]):
  for j in range(N):
   a=2*pi*j/N;b=2*pi*(j+1)/N
   face([(x+cos(b)*r,y,z+sin(b)*r*aspect),(x+cos(a)*r,y,z+sin(a)*r*aspect),(x+cos(a)*R,t,z+sin(a)*R*aspect),(x+cos(b)*R,t,z+sin(b)*R*aspect)],s)
def oval(x,y,z,rx,ry,rz,s):
 lathe(x,z,[(y+ry*sin(t*pi/6),max(.002,rx*cos(t*pi/6))) for t in range(-3,4)],s,12,rz/rx)
def save(s):models[s]=mesh.copy();mesh.clear()
dark='172933';steel='77959a';light='a8ffdf';amber='ffac51';red='eb586c'
box(0,0,0,1,1,1,'ffffff');save('cube')
for name,col in [('ouvrier',amber),('chef','d4a686'),('tampon','b27598'),('controleur','9284c6')]:
 monster=name!='ouvrier';k=1.28 if monster else 1
 for side in (-1,1):
  box(side*.15,.03,0,.19,.16,.3,dark);box(side*.15,.18,0,.12,.19,.15,steel)
 lathe(0,0,[(.29,.21),(.39,.29),(.74*k,.27),(.80*k,.19)],col,8,.78)
 for sx in (-1,1):
  oval(.31*sx,.64*k,0,.13,.14,.12,col);box(sx*.32,.33*k,.03,.13,.3*k,.16,dark);box(sx*.32,.30*k,.10,.15,.13,.19,steel)
 box(0,.64*k,.213,.38,.052,.025,light);box(-.12,.47,.226,.10,.13,.025,'f4deaa')
 if name=='tampon':
  lathe(0,0,[(.78,.12),(.86,.2),(1.05,.25),(1.26,.15),(1.31,.04)],'e7b6c4')
  lathe(0,0,[(1.18,.36),(1.22,.37),(1.26,.21),(1.42,.09)],'593954')
  box(.38,.47,.09,.24,.14,.22,'b46955')
 else:
  box(0,.81*k,0,.52,.33*k,.41,col);box(0,.88*k,.218,.44,.17,.035,dark)
  for sx in (-1,1):box(sx*.115,.94*k,.24,.09,.048,.022,red if monster else light)
  if name=='chef':
   lathe(0,0,[(1.44,.22),(1.50,.28),(1.65,.24),(1.68,.04)],'ded5b4')
  elif name=='controleur':
   for sx in (-1,1):lathe(sx*.20,0,[(1.41,.08),(1.67,.02)],'d0c0e0')
  else:lathe(0,0,[(1.09,.32),(1.15,.33),(1.22,.22),(1.24,.03)],amber)
 save(name)
for x in (-.26,.26):
 for z in (-.31,.30):oval(x,.115,z,.105,.115,.08,dark)
box(0,.22,0,.65,.075,.75,steel)
for x in (-.32,.32):
 for z in (-.36,.36):box(x,.26,z,.045,.4,.045,steel)
 for h in (.38,.51,.64):box(x,h,0,.045,.03,.74,'a4c5bc')
for z in (-.36,.36):
 for h in (.38,.51,.64):box(0,h,z,.65,.03,.035,steel)
box(0,.72,-.41,.74,.075,.09,amber);save('chariot')
for x in (-.65,.65):
 for z in (-.81,.86):oval(x,.29,z,.16,.27,.25,dark)
box(0,.32,0,1.42,.22,2.4,'435761');box(0,.51,-.39,1.44,1.0,1.57,'72a99d');box(0,.52,.78,1.36,.47,.79,'78afa0');box(0,.94,.52,1.31,.43,.45,'567a80');box(0,.99,.757,1.17,.30,.02,'244452');box(0,1.49,-.41,1.49,.08,1.57,'b9cbb9')
for x in (-.5,.5):box(x,.66,1.18,.27,.11,.04,'ffe4a3')
for x in (-.74,.74):box(x,.78,-.4,.025,.11,1.54,'e7c37a')
box(0,1.57,-.3,.44,.1,.20,light);save('fourgon')
oval(0,.22,0,.35,.23,.26,'edb93f');oval(.17,.48,.06,.18,.18,.17,'ffda64');box(.18,.45,.22,.21,.065,.16,'ff823e');oval(.29,.52,.14,.035,.038,.03,dark);save('duck')
box(0,.04,0,.64,.48,.40,'bd9b80');box(0,.10,.21,.51,.34,.03,'284851');box(0,.14,.23,.39,.2,.02,'88c2bb');box(-.14,.51,0,.025,.22,.025,steel);save('tv')
box(0,.03,0,.50,.30,.34,'dbad73');box(0,.32,0,.39,.03,.17,dark);box(.04,.34,0,.22,.15,.04,'d0a063');save('toast')
lathe(0,0,[(.02,.16),(.07,.20),(.29,.25),(.44,.15),(.5,.12),(.54,.18),(.58,.17)],'c594b5',12);save('vase')
oval(0,.28,0,.28,.28,.28,'a5ddd4');box(0,.54,0,.08,.08,.08,'b7a16d');save('orb')
box(0,.04,0,.57,.17,.38,'abaaa4');box(0,.20,-.08,.46,.13,.16,'636976');box(0,.31,-.1,.38,.20,.02,'ede6c6');save('fax')
# Public address horn, electrical cabinet and illuminated dock buoy.
box(0,0,0,.72,.10,.55,'526369');box(0,.1,0,.64,1.10,.44,'616e69')
box(0,.16,.231,.56,.94,.045,'859387')
box(-.07,.75,.262,.31,.16,.027,'1b3439')
for i,c in enumerate(('a0f7d8','edb35b','c46c67')):oval(-.19+i*.13,.64,.27,.031,.031,.023,c)
box(.14,.41,.275,.08,.23,.04,'253744');box(.14,.54,.31,.12,.064,.08,'dfa358')
for i in range(4):box(-.11,.22+i*.056,.266,.24,.014,.025,'35454b')
save('relais')
lathe(0,0,[(.01,.31),(.09,.33),(.16,.19),(.60,.17),(.65,.23)],'3b5358')
lathe(0,0,[(.65,.23),(.72,.20),(.88,.16),(.92,.08)],'a6f2d5')
for sx in (-1,1):box(sx*.19,.68,0,.026,.23,.026,'496366')
save('balise')
box(0,.02,0,.60,.09,.43,'47515b');box(0,.10,0,.14,1.85,.13,'879194')
for sx in (-1,1):
 box(sx*.19,1.67,0,.32,.10,.11,'8b8471')
 oval(sx*.32,1.78,0,.16,.15,.13,'bbab89');box(sx*.32,1.70,.12,.20,.14,.035,'433e40')
save('hautParleur')
# Industrial props and landmark silhouettes.
lathe(0,0,[(0,.65),(.08,.70),(.17,.66),(1.9,.63),(2.05,.50),(2.14,.04)],'506f77',12)
for h in (.22,.88,1.55):lathe(0,0,[(h,.67),(h+.065,.67)],'8ba4a3',12)
save('cuve')
lathe(0,0,[(0,.64),(.18,.67),(.35,.47),(3.8,.40),(4,.43),(4.13,.42)],'805c50',12)
for h in (2.65,3.35):lathe(0,0,[(h,.45),(h+.25,.44)],'d1b294',12)
save('cheminee')
for x in (-.42,.42):
 for z in (-.55,.55):oval(x,.23,z,.19,.24,.18,dark)
box(0,.26,0,.96,.43,1.31,'e2a247');box(0,.65,-.42,.9,.29,.45,amber);box(0,.66,0,.53,.2,.48,dark)
for x in (-.40,.40):
 box(x,.66,-.32,.055,.87,.06,steel);box(x,.67,.40,.06,.87,.06,steel);box(x,.20,.72,.08,1.35,.09,steel);box(x,.18,1.02,.12,.075,.68,steel)
box(0,1.52,0,.99,.09,.95,amber);save('chariotElevateur')
box(0,0,0,.8,.68,.76,'a77c56')
for x in (-.32,.32):box(x,.02,0,.12,.69,.79,'cc9e68')
save('caisse')
buf=bytearray();views=[];access=[];meshes=[]
for name,vs in models.items():
 attrs={}
 for i,(attr,off) in enumerate([('POSITION',0),('NORMAL',3),('COLOR_0',6)]):
  start=len(buf);data=[v[off:off+3] for v in vs]
  for v in data:buf.extend(struct.pack('<3f',*v))
  views.append(dict(buffer=0,byteOffset=start,byteLength=len(buf)-start,target=34962));desc=dict(bufferView=len(views)-1,componentType=5126,count=len(vs),type='VEC3')
  if off==0:desc.update(min=list(map(min,zip(*data))),max=list(map(max,zip(*data))))
  attrs[attr]=len(access);access.append(desc)
 meshes.append(dict(name=name,primitives=[dict(attributes=attrs)]))
doc=dict(asset=dict(version='2.0',generator='Service de Nuit Atelier'),scene=0,scenes=[dict(nodes=list(range(len(meshes))))],nodes=[dict(mesh=i,name=m['name'],translation=[(i%5)*3,0,(i//5)*3]) for i,m in enumerate(meshes)],meshes=meshes,accessors=access,bufferViews=views,buffers=[dict(byteLength=len(buf))])
j=json.dumps(doc,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
glb=b'glTF'+struct.pack('<2I',2,28+len(j)+len(buf))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(buf),b'BIN\0')+buf
(root/'art'/'quartier.glb').write_bytes(glb)
(root/'models.js').write_text('const MODEL_GLB="'+base64.b64encode(glb).decode()+'";')
print(len(meshes),'meshes',len(glb),'bytes')
