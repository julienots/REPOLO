'use strict';
// World axes are X/Z on the ground, Y up. The glTF contains the original prop library.
const Scene3D=(()=>{
 const surface=document.getElementById('world');
 const gl=surface.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:false,powerPreference:'high-performance'});
 if(!gl)return null;
 const glb=Uint8Array.from(atob(MODEL_GLB),c=>c.charCodeAt(0)), view=new DataView(glb.buffer),len=view.getUint32(12,true);
 const doc=JSON.parse(new TextDecoder().decode(glb.subarray(20,20+len))),start=28+len;
 const vertex=`attribute vec3 p,n,k; uniform vec3 eye,right,up,forward,offset,tint,scale; uniform vec2 angle,lens; varying vec3 col,normal,world; varying float depth;
 void main(){vec3 a=p*scale;world=vec3(a.x*angle.y+a.z*angle.x,a.y,-a.x*angle.x+a.z*angle.y)+offset;
 vec3 q=world-eye;depth=dot(q,forward);gl_Position=vec4(dot(q,right)*lens.x,dot(q,up)*lens.y,depth*1.002-0.16,depth);
 normal=vec3(n.x*angle.y+n.z*angle.x,n.y,-n.x*angle.x+n.z*angle.y);col=k*tint;}`;
 const frag=`precision mediump float;varying vec3 col,normal,world; varying float depth;uniform float clock,lit; uniform vec3 torch;
 void main(){vec3 N=normalize(normal);float moon=.52+.43*max(dot(N,normalize(vec3(-.5,.9,.42))),0.); float d=distance(world.xz,torch.xz);
 vec2 cell=mod(world.xz+3.,9.)-4.5;
 float pool=exp(-dot(cell,cell)*.14);
 float lamp=.38*exp(-.10*d*d); vec3 painted=col*(vec3(.76,.89,1.)*moon+lamp*vec3(1.,.87,.63));painted+=col*lit;
 vec3 district=world.x<18.?(world.z<18.?vec3(.18,.75,.9):vec3(.8,.3,.64)):(world.z<18.?vec3(.16,.76,.58):vec3(1.,.38,.12));
 painted+=col*district*pool*.85;
 if(N.y<.85){float seams=smoothstep(.94,1.,abs(sin(world.y*13.)));painted*=1.-.09*seams;painted*=.78+.22*smoothstep(0.,1.4,world.y);}
 
 if(N.y>.95 && world.y<.03){vec2 tile=floor(world.xz*1.9);float pat=fract(sin(dot(mod(tile,19.),vec2(12.98,7.23)))*1234.5);painted+=.033*pat;float line=abs(sin(world.z*11.+world.x*4.+clock*.30));painted+=(vec3(.025,.055,.063)+district*pool*.19)*smoothstep(.74,1.,line)*pat;}
 float fog=clamp(1.-exp(-.027*max(depth-4.,0.)),0.,.92);gl_FragColor=vec4(mix(painted,vec3(.115,.19,.235),fog),1.);}`;
 function shader(type,src){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
 const prog=gl.createProgram();gl.attachShader(prog,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,frag));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);
 const U={};for(const k of ['eye','right','up','forward','offset','tint','scale','angle','lens','clock','lit','torch'])U[k]=gl.getUniformLocation(prog,k);
 const attrs=['p','n','k'].map(k=>gl.getAttribLocation(prog,k));attrs.forEach(a=>gl.enableVertexAttribArray(a));
 function upload(arr){let buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.STATIC_DRAW);return {buf,count:arr.length/9}}
 function get(a){let d=doc.accessors[a],v=doc.bufferViews[d.bufferView];return new Float32Array(glb.buffer,start+v.byteOffset,d.count*3)}
 const models={};for(let m of doc.meshes){const a=m.primitives[0].attributes, p=get(a.POSITION),n=get(a.NORMAL),c=get(a.COLOR_0),data=[];for(let i=0;i<p.length;i+=3)data.push(p[i],p[i+1],p[i+2],n[i],n[i+1],n[i+2],c[i],c[i+1],c[i+2]);models[m.name]={data,...upload(data)}}
 function rgb(hex){return [0,2,4].map(i=>parseInt(hex.slice(i,i+2),16)/255)}
 let geo=[],emit=[],built=false,solid,neon,labels=[],labelTextures=[];
 function place(name,x,y,z,sx=1,sy=1,sz=1,rot=0,col='ffffff',bright=false){const arr=bright?emit:geo,m=models[name].data,t=rgb(col),s=Math.sin(rot),c=Math.cos(rot);
 for(let i=0;i<m.length;i+=9){let X=m[i]*sx,Z=m[i+2]*sz;arr.push(x+X*c+Z*s,y+m[i+1]*sy,z-X*s+Z*c,m[i+3]*c+m[i+5]*s,m[i+4],-m[i+3]*s+m[i+5]*c,m[i+6]*t[0],m[i+7]*t[1],m[i+8]*t[2])}}
 function block(x,y,z,w,h,d,col,bright=false){place('cube',x,y,z,w,h,d,0,col,bright)}
 const palettes=[['405e69','5e8087','8ae4cf'],['4c6273','718998','addeeb'],['605569','867487','edabbd'],['74594e','947768','ffae68']];
 function build(){
 block(17,-.28,17,75,.28,75,'263840');
 for(let i=-1;i<37;i+=3){block(i,.004,17,.025,.004,36,'465557');block(17,.004,i,36,.005,.025,'425451')}
 for(let a of [9,18,27])for(let i=0;i<=35;i+=2){block(a,.013,i,.10,.01,.76,'9a977c');block(i,.013,a,.76,.01,.10,'9a977c')}
 for(const b of sites){let {x,y:z,w,d,h,sign}=b,H=h/17,P=palettes[sector(x,z)],cx=x+w/2,cz=z+d/2;
 block(cx,0,cz,w,H,d,P[0]);block(cx,H-.12,cz,w+.18,.17,d+.18,P[1]);block(cx,H+.05,cz,w-.09,.06,d-.09,'3c5059');
 for(let j=.24;j<w-.15;j+=.55){block(x+j,.07,z+d+.015,.035,H-.3,.045,'71838a');block(x+j,H*.5,z+d+.035,.38,.53,.04,'20353f');block(x+j,H*.5+.08,z+d+.064,.31,.34,.018,P[2],true)}
 for(let j=.35;j<d;j+=.54){block(x+w+.015,.05,z+j,.06,H-.16,.045,'42515a');block(x-.02,H*.56,z+j,.035,.49,.34,'8badad')}
 block(cx,.02,z-.02,w*.54,H*.62,.06,'263a43');for(let i=.18;i<H*.6;i+=.17)block(cx,i,z-.065,w*.51,.035,.04,'5c7279');
 block(cx,H*.76,z-.065,w*.82,.42,.08,'26303c');block(cx,H*.72,z-.12,w*.80,.045,.02,P[2],true);
 block(cx,H+.1,cz,.84,.38,.66,'66777b');for(let k=-.28;k<=.28;k+=.09)block(cx+k,H+.49,cz,.028,.03,.54,'293f46');
 labels.push({x:cx,y:H*.87,z:z-.14,t:sign,color:'#'+P[2]});
 if(sector(x,z)===3)place('cheminee',x+w*.74,H,z+d*.68,.56,.63,.56);if(sector(x,z)===1)place('cuve',x+.6,H,z+.6,.53,.56,.53)
 }
 for(let [x,z] of [[11,6],[4,20],[26,18],[21,26],[28,4]]){place('chariotElevateur',x,.02,z,.82,.82,.82,x);place('caisse',x+.68,0,z+.19,.68,.70,.68,x*.3)}
 for(let i=0;i<34;i++){let x=i+.7;for(let pos of [[x,.25],[x,35.6],[.26,x],[35.6,x]]){block(pos[0],0,pos[1],.13,1.3,.13,'778785');if(i%3===0)block(pos[0],1.3,pos[1],.14,.095,.14,'e4b481',true)}}
 for(let x of [.3,35.6])for(let h of [.48,1.05])block(x,h,18,.05,.05,35.35,'627579');for(let z of [.3,35.6])for(let h of [.48,1.05])block(18,h,z,35.3,.05,.05,'627579');
 for(let i=0;i<65;i++){let a=i*2.399,r=31+(i*17%14),x=17+Math.sin(a)*r,z=17+Math.cos(a)*r,H=2+(i*13%9);block(x,0,z,2+i%4,H,2+i%3,'344953');for(let y=1;y<H-.5;y+=1.2)block(x,y,z+1+i%3/2,1.25,.13,.025,i%2?'86a4a0':'cfa77e',true)}
 for(const [x,z] of lampSites){block(x,0,z,.1,3.2,.1,'64767b');block(x+.21,3.15,z,.52,.085,.11,'839394');block(x+.44,3.07,z,.23,.09,.16,'ffe4a3',true);block(x+.44,.018,z,.28,.009,1.1,'706e58')}
 // Loading gantry, steam conduits and illuminated archive clock.
 for(const x of [22.25,25.75]){block(x,0,4.2,.22,5.25,.25,'b49554');block(x,4.8,5.45,.21,.23,2.6,'e0b966')}
 block(24,5.17,4.2,3.8,.26,.28,'dbac55');block(23.4,3.84,4.22,.04,1.3,.04,'676e71');block(23.4,3.72,4.22,.36,.15,.13,'dbb566');
 for(let i=0;i<4;i++){block(23.5+i*.56,2.2,23.08,.14,1.55,.14,'e28750');block(23.5+i*.56,3.65,23.40,.15,.15,.74,'a67658')}
 block(5.5,2.33,23-.14,1.38,1.25,.16,'333041');block(5.5,2.45,22.74,1.13,1.03,.04,'d0ba9e',true);block(5.5,2.96,22.70,.045,.36,.03,'433848');block(5.66,2.96,22.69,.36,.045,.03,'433848');
 for(const [x,z] of [[9.8,25.6],[31,3]])place('relais',x,0,z,1.05,1.05,1.05);
 for(const [x,z] of [[17.1,18.8],[19.1,18.8],[9,26.4],[30.4,3.8]])place('balise',x,0,z,.62,.68,.62);
 for(const [x,z] of [[10.5,26],[28.2,19.5],[13.2,10.8]])place('hautParleur',x,0,z,1,1.2,1);
 place('fourgon',18,0,16.8,1,1,1,Math.PI*.5);for(let i=-2;i<=2;i++){block(18+i*.56,.012,16.9,.26,.01,.16,'98c6a9');block(18+i*.56,.012,19.1,.26,.01,.16,'98c6a9')}
 solid=upload(geo);neon=upload(emit);geo=[];emit=[];built=true;
 }
 const lampSites=[[15,14],[20,15],[17,21],[12,10],[5,11],[26,11],[26,19],[8,27],[20,29],[30,25],[31,4],[12,32]];
 function draw(m,x,y,z,rot=0,s=1,col=[1,1,1],lit=0){gl.bindBuffer(gl.ARRAY_BUFFER,m.buf);attrs.forEach((v,i)=>gl.vertexAttribPointer(v,3,gl.FLOAT,false,36,i*12));gl.uniform3f(U.offset,x,y,z);gl.uniform3f(U.scale,s,s,s);gl.uniform2f(U.angle,Math.sin(rot),Math.cos(rot));gl.uniform3fv(U.tint,col);gl.uniform1f(U.lit,lit);gl.drawArrays(gl.TRIANGLES,0,m.count)}
 let yaw=2.95,pitch=-.13,heading=2.95+Math.PI,first=false,lookFinger=null,lastX,lastY;
 let sensitivity=1, arm=2.85, lastDraw=performance.now();
 const sensitivityNames=['Douce','Normale','Rapide'];
 try{const saved=Number(localStorage.getItem('camera-speed')??1);sensitivity=[0,1,2].includes(saved)?saved:1;first=localStorage.getItem('camera-eye')==='1'}catch{}
 function remember(k,v){try{localStorage.setItem(k,v)}catch{}}
 function drag(dx,dy){
   const gain=[1.65,2.50,3.55][sensitivity]/Math.max(240,surface.clientHeight);
   yaw-=dx*gain;
   pitch=Math.max(-.86,Math.min(.70,pitch-dy*gain*.78));
 }
 function cameraWall(x,z){
   if(wall(x,z))return true;
   if(Math.abs(x-18)<1.42&&Math.abs(z-16.8)<.9)return true;
   return [[11,6],[4,20],[26,18],[21,26],[28,4]].some(([a,b])=>Math.abs(x-a)<.63&&Math.abs(z-b)<.70);
 }
 function armLimit(x,z,a){
   for(let len=.10;len<=2.90;len+=.10)if(cameraWall(x+Math.sin(a)*len,z+Math.cos(a)*len))return Math.max(0,len-.14);
   return 2.85;
 }
 function recenter(){yaw=heading-Math.PI;pitch=-.13}
 
 surface.addEventListener('pointerdown',e=>{if(mode!=='play'||lookFinger!==null)return;lookFinger=e.pointerId;lastX=e.clientX;lastY=e.clientY;surface.setPointerCapture(e.pointerId)});
 surface.addEventListener('pointermove',e=>{if(e.pointerId!==lookFinger)return;drag(e.clientX-lastX,e.clientY-lastY);lastX=e.clientX;lastY=e.clientY});
 surface.addEventListener('lostpointercapture',()=>lookFinger=null);
 const labelsCanvas=document.getElementById('labels'),lc=labelsCanvas.getContext('2d');
 function headingFor(x,z){if(Math.hypot(x,z)>.01)heading=Math.atan2(x,z)}
 function drawFrame(){if(!built)build();const w=surface.width,h=surface.height,aspect=w/h,menu=mode==='menu'||mode==='win';
 let a=menu?time*.045+.70:yaw,p=menu?-.29:pitch-(first?0:.14),sx=Math.sin(a),cz=Math.cos(a);
 let eye=menu?[17+sx*7.7,4.7,16+cz*7.7]:[S.x,first?1.00:1.75,S.y];
 const now=performance.now(),dt=Math.min(.09,(now-lastDraw)/1000);lastDraw=now;
 if(!menu&&!first){const limit=armLimit(S.x,S.y,a);arm=limit<arm?limit:arm+(limit-arm)*(1-Math.exp(-4.3*dt));eye[0]+=sx*arm;eye[2]+=cz*arm;eye[1]=1.06+.29*arm}
 surface.style.backgroundPosition='50% '+(50+p*24)+'%';
 let R=[cz,0,-sx],F=[-sx*Math.cos(p),Math.sin(p),-cz*Math.cos(p)],V=[sx*Math.sin(p),Math.cos(p),cz*Math.sin(p)];
 gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
 const fy=1.48;gl.uniform3fv(U.eye,eye);gl.uniform3fv(U.right,R);gl.uniform3fv(U.up,V);gl.uniform3fv(U.forward,F);gl.uniform2f(U.lens,fy/aspect,fy);gl.uniform1f(U.clock,time);gl.uniform3f(U.torch,S.x,1,S.y);
 draw(solid,0,0,0);draw(neon,0,0,0,0,1,[1,1,1],.70);
 if(menu||(!first&&arm>.58))draw(models.ouvrier,S.x,Math.sin(walkPhase)*.024,S.y,heading,.80);
 let ca=(first&&!menu)?yaw+Math.PI:heading;
 let cartX=S.x+Math.sin(ca)*.56,cartZ=S.y+Math.cos(ca)*.56;
 draw(models.chariot,cartX,0,cartZ,ca,.73);S.bag.forEach((id,j)=>draw(models[item(id)[3]],cartX,.29+j*.10,cartZ,ca,.44));
 S.mobs.forEach((m,i)=>draw(models[['chef','tampon','controleur'][i]],m.x,.025*Math.sin(time*4+i),m.y,m.alert?Math.atan2(S.x-m.x,S.y-m.y):m.a,.95));
 stalls.forEach(([x,z],i)=>{if(!S.sold.includes(i)&&!S.bag.includes(i))draw(models[item(i)[3]],x,.13+.07*Math.sin(time*2+i),z,time*.42+i,1,[1,1,1],.28)});
 if(S.day===2&&S.bank>=255&&!S.stamp)draw(models.orb,31,.6,3,time,1.4,[1,.45,.72],.9);
 if(decoy)draw(models.duck,decoy.x,.02,decoy.y,time*4,.8,[1,1,1],.35);
 if(labelsCanvas.width!==W||labelsCanvas.height!==H){labelsCanvas.width=W;labelsCanvas.height=H}
 lc.clearRect(0,0,W,H);const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 function project(x,y,z){let q=[x-eye[0],y-eye[1],z-eye[2]],d=dot(q,F);if(d<.3||d>18)return null;return [W/2+dot(q,R)*H*.5*fy/d,H/2-dot(q,V)*H*.5*fy/d,d]}
 function tag(x,y,z,t,color){let q=project(x,y,z);if(!q||q[2]>10)return;for(let f=.12;f<.96;f+=.08){let tx=eye[0]+(x-eye[0])*f,tz=eye[2]+(z-eye[2])*f;if(sites.some(b=>tx>b.x&&tx<b.x+b.w&&tz>b.y&&tz<b.y+b.d&&eye[1]+(y-eye[1])*f<b.h/17))return}
 lc.font='bold '+Math.min(18,Math.max(9,65/q[2]))+'px monospace';lc.textAlign='center';lc.lineWidth=3;lc.strokeStyle='#182930';lc.strokeText(t,q[0],q[1]);lc.fillStyle=color;lc.fillText(t,q[0],q[1])}
 if(mode==='play'&&S.day===1&&!S.power)tag(9.8,1.42,25.6,'⚡ RELAIS','#ffd697');
 labels.forEach(l=>tag(l.x,l.y,l.z,l.t,l.color));tag(18,1.9,16.8,'▼ FOURGON','#98ffda');
 if(!menu){stalls.forEach(([x,z],i)=>{if(dist(S,{x,y:z})<2.8&&!S.sold.includes(i)&&!S.bag.includes(i))tag(x,.9,z,item(i)[0], '#ffe0a3')});S.mobs.forEach((m,i)=>{if(m.alert>0)tag(m.x,1.8,m.y,monsters[i][0]+' !','#ff9ba5')})}
 const shade=lc.createLinearGradient(0,0,0,H);shade.addColorStop(0,'#0a1c2b43');shade.addColorStop(.38,'transparent');shade.addColorStop(1,'#0b172b32');lc.fillStyle=shade;lc.fillRect(0,0,W,H);
 lc.strokeStyle='#c9e8ef42';lc.lineWidth=.8;for(let i=0;i<32;i++){let x=((i*137-time*60)%(W+16)+W+16)%(W+16),y=(i*93+time*160)%(H+10);lc.beginPath();lc.moveTo(x,y);lc.lineTo(x-3,y+7);lc.stroke()}
 }
 return {drawFrame,headingFor,get yaw(){return yaw},toggle(){first=!first;remember('camera-eye',first?'1':'0');return first},turn(v){yaw-=v},recenter,armLimit,drag,get pitch(){return pitch},get sensitivity(){return sensitivityNames[sensitivity]},cycle(){sensitivity=(sensitivity+1)%3;remember('camera-speed',String(sensitivity))}}
})();
