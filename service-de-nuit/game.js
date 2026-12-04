'use strict';
const $=id=>document.getElementById(id), canvas=$('world'), c=canvas.getContext('2d',{alpha:false});
const TAU=Math.PI*2, clamp=(n,a,b)=>Math.max(a,Math.min(b,n)), dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const base={x:18,y:18}, sectors=['Quai des retours','Marché froid','Archives fiscales','Fonderie 13'], quotas=[110,180,255];
const sites=[
 [5,5,4,3,44,'GLAÇONS'],[12,5,3,5,55,'FROID'],[22,4,4,4,48,'QUAI 04'],[30,6,3,3,70,'TRANSIT'],
 [6,14,4,3,35,'DÉGEL'],[25,13,4,3,46,'FRET'],[12,22,3,3,52,'DOSSIERS'],[4,23,3,4,62,'ARCHIVES'],
 [6,30,5,3,42,'IMPÔTS'],[16,28,3,5,48,'TRI'],[23,23,4,3,57,'FOUR 13'],[30,29,3,4,68,'FUSION']
].map(([x,y,w,d,h,sign])=>({x,y,w,d,h,sign}));
const stalls=[[3,10],[9,9],[13,13],[16,8],[6,19],[3,28],[11,29],[16,25],[20,27],[21,32],[28,25],[32,22],[29,17],[21,10],[28,9],[32,12],[18,14],[14,17],[20,20],[10,18],[25,30],[8,3],[22,9],[30,3]];
const goods=[
 ['Canard syndiqué',35,1,'duck'],['Télé en RTT',58,2,'tv'],['Grille-pain médium',47,1,'toast'],['Urne à pourboires',72,3,'vase'],['Disco-boule triste',65,2,'orb'],['Fax possédé',53,2,'fax']
];
const monsters=[['Le Chef de rayon',7,11,'#feb46a'],['Madame Tampon',7,28,'#ee879d'],['Le Contrôleur',28,25,'#b3a5ff']];
let S,mode='menu',time=0,last=0,cam={x:19,y:14},W,H,z,toast=0,ping=0,pingAt=base,keys={},stick={x:0,y:0},audio,noise=0,inv=0,decoy=null,frame=0,lastHUD='',walkPhase=0;
let muted=false,assisted=false;
try{muted=localStorage.nuitSound==='off';assisted=localStorage.nuitAssist==='on'}catch{}
function fresh(day=0,upgrade=''){return {v:1,day,upgrade,bank:0,x:18,y:18,bag:[],sold:[],stamp:false,done:false,mobs:monsters.map((m,i)=>({x:m[1],y:m[2],a:i*2,alert:0})),horn:0}}
function save(){try{localStorage.setItem('nuit-v1',JSON.stringify(S))}catch{}}
function read(){try{const s=JSON.parse(localStorage.getItem('nuit-v1'));if(!s||s.v!==1||!Number.isInteger(s.day)||s.day<0||s.day>2||!Array.isArray(s.mobs)||s.mobs.length!==3||!s.mobs.every(m=>[m.x,m.y,m.a,m.alert].every(Number.isFinite))||![s.x,s.y,s.bank,s.horn].every(Number.isFinite)||![s.bag,s.sold].every(a=>Array.isArray(a)&&a.every(n=>Number.isInteger(n)&&n>=0&&n<stalls.length)))return null;return s}catch{return null}}
S=read()||fresh();
const item=i=>goods[(i+S.day*2)%goods.length],capacity=()=>S.upgrade==='cargo'?4:3;
const pos=i=>({x:stalls[i][0],y:stalls[i][1]});
function sector(x,y){return y<18?(x>=18?0:1):(x<18?2:3)}
function wall(x,y){return x<1||y<1||x>34||y>34||sites.some(b=>x>b.x-.25&&x<b.x+b.w+.25&&y>b.y-.25&&y<b.y+b.d+.25)}
function move(a,dx,dy){if(!wall(a.x+dx,a.y))a.x+=dx;if(!wall(a.x,a.y+dy))a.y+=dy}
function sound(freq,dur=.15,type='sine',end=freq){if(muted)return;try{audio=audio||new AudioContext();if(audio.state==='suspended')audio.resume();const o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.setValueAtTime(freq,audio.currentTime);o.frequency.exponentialRampToValueAtTime(end,audio.currentTime+dur);g.gain.setValueAtTime(.045,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+dur);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+dur)}catch{}}
function say(t){$('note').textContent=t;toast=3.4}
function nearest(){let pick=-1,r=1.65;stalls.forEach((v,i)=>{if(S.sold.includes(i)||S.bag.includes(i))return;let d=dist(S,pos(i));if(d<r){r=d;pick=i}});return pick}
function action(){if(mode!=='play')return;
 if(dist(S,base)<1.9&&(S.bag.length||S.bank>=quotas[S.day])){
 S.bag.forEach(i=>{S.bank+=item(i)[1];S.sold.push(i)});S.bag=[];sound(380,.23,'sine',800);
 if(S.bank>=quotas[S.day]){if(S.day<2){save();show('pay');return}if(S.stamp){S.done=true;save();show('win');return}say('Dernière course : le badge clignote au nord-est.')}else say('Reçu tamponné. La direction tolère ton existence.');save();return}
 if(S.day===2&&S.bank>=quotas[2]&&dist(S,{x:31,y:3})<2&&!S.stamp){S.stamp=true;say('Badge obtenu ! Retourne au fourgon.');sound(700,.25);save();return}
 let i=nearest();if(i<0){say('Approche un objet lumineux ou le fourgon.');return}if(S.bag.length>=capacity()){say('Chariot plein. Direction le fourgon !');return}
 S.bag.push(i);noise=item(i)[2]*1.4;pingAt={x:S.x,y:S.y};ping=1;sound(220+50*item(i)[2],.18,'triangle',110);say(item(i)[0]+' chargé · '+item(i)[1]+' ₣');save()
}
function horn(){if(mode!=='play')return;if(S.horn>0){say('Le pouët recharge…');return}S.horn=10;decoy={x:S.x,y:S.y,t:4.5};pingAt={...decoy};ping=1;sound(440,.35,'sawtooth',175);say('Pouët posé. Éloigne-toi pendant qu’ils inspectent !')}
function resetInput(){keys={};stick={x:0,y:0};$('knob').style.transform='none'}
function show(next){mode=next;resetInput();$('overlay').classList.toggle('hide',mode==='play');$('hud').style.display=mode==='play'?'block':'none';if(mode==='play'){lastHUD='';return}
 const p=$('panel');p.replaceChildren();let tag=document.createElement('div');tag.className='micro';tag.textContent='RÉCUPÉRATION MUNICIPALE   /   ÉQUIPE DE NUIT';p.append(tag);
 const pages={menu:['Service de','nuit.','Le quartier est condamné. Ton chariot, lui, est en CDI. Rapporte le quota de trois nuits et récupère ton badge de sortie.'],pause:['Pause','syndicale.','Le quartier attendra. Ta tournée est sauvegardée.'],map:['Plan du','quartier.','Triangle ivoire : toi. Carré vert : fourgon. Points dorés : objets. Étoile rose : badge.'],pay:['Contrat','rempli.','La direction accorde un avantage pour la prochaine nuit. Choisis ton équipement.'],win:['Enfin','débauché.','Trois contrats, un badge et aucun centime d’heures sup. Tu as terminé Service de Nuit.']};
 let [a,b,body]=pages[mode];let title=document.createElement('h1');title.textContent=a;let em=document.createElement('em');em.textContent=b;title.append(em);p.append(title);let desc=document.createElement('p');desc.textContent=body;p.append(desc);
 if(mode==='map'){let el=document.createElement('canvas');el.className='mapbox';el.width=540;el.height=230;p.append(el);drawMap(el)}
 let row=document.createElement('div');row.className='row';p.append(row);
 function btn(t,fn,primary=false){let b=document.createElement('button');b.textContent=t;if(primary)b.className='gold';b.onclick=fn;row.append(b)}
 if(mode==='menu'){btn(S.done?'Revoir la fin':(read()?'Reprendre la tournée':'Prendre mon service'),()=>{sound(360);if(S.done)show('win');else if(S.bank>=quotas[S.day]&&S.day<2)show('pay');else {cam={x:S.x,y:S.y};show('play');say('Charge un objet lumineux et rapporte-le au fourgon vert.')}},true)}
 if(mode==='pause'||mode==='map'){btn('Reprendre',()=>show('play'),true);if(mode==='pause')btn('Plan',()=>show('map'))}
 if(mode==='pay'){for(const [id,t] of [['cargo','Chariot XL · 4 places'],['felt','Roues feutrées · discrétion']])btn(t,()=>{S=fresh(S.day+1,id);inv=3;noise=0;decoy=null;save();show('play');say('Nouveau contrat. La direction croit vaguement en toi.')},id==='cargo')}
 if(mode==='win')btn('Nouvelle tournée',()=>{S=fresh();save();show('play')},true);
 if(mode==='pause'||mode==='menu'){btn(muted?'Son coupé':'Son activé',()=>{muted=!muted;try{localStorage.nuitSound=muted?'off':'on'}catch{}show(mode)});btn(assisted?'Aide activée':'Activer l’aide',()=>{assisted=!assisted;try{localStorage.nuitAssist=assisted?'on':'off'}catch{}show(mode)});}
}
function pauseGame(only=false){if(mode==='play'){save();show('pause')}else if(!only&&['pause','map'].includes(mode))show('play')}
window.pauseGame=pauseGame;document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseGame(true)});window.addEventListener('blur',()=>pauseGame(true));
$('act').onclick=action;$('bell').onclick=horn;$('pause').onclick=()=>pauseGame();$('map').onclick=()=>show('map');
onkeydown=e=>{let k=e.key.toLowerCase();keys[k]=true;if(e.repeat)return;if(k==='e'||k===' ')action();if(k==='f')horn();if(k==='escape')pauseGame();if(k==='m'&&mode==='play')show('map')};onkeyup=e=>delete keys[e.key.toLowerCase()];
let finger=null;function joystick(e){let r=$('pad').getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(r.width*.38),y=(e.clientY-r.top-r.height/2)/(r.height*.38),n=Math.max(1,Math.hypot(x,y));stick={x:x/n,y:y/n};$('knob').style.transform='translate('+stick.x*32+'px,'+stick.y*32+'px)'}
$('pad').onpointerdown=e=>{finger=e.pointerId;$('pad').setPointerCapture(finger);joystick(e)};$('pad').onpointermove=e=>{if(e.pointerId===finger)joystick(e)};$('pad').onlostpointercapture=()=>{finger=null;stick={x:0,y:0};$('knob').style.transform='none'};
function tick(dt){let x=stick.x+(keys.d||keys.arrowright?1:0)-(keys.a||keys.q||keys.arrowleft?1:0),y=stick.y+(keys.s||keys.arrowdown?1:0)-(keys.w||keys.z||keys.arrowup?1:0),n=Math.max(1,Math.hypot(x,y));let speed=(4.05-.19*S.bag.length)*dt;
 move(S,(x+y)*.7071/n*speed,(y-x)*.7071/n*speed);walkPhase+=Math.min(n,Math.hypot(x,y))*dt*12;
 noise=Math.max(0,noise-dt);inv=Math.max(0,inv-dt);S.horn=Math.max(0,S.horn-dt);if(decoy&&(decoy.t-=dt)<0)decoy=null;
 S.mobs.forEach((m,i)=>{const near=dist(m,S),safe=dist(S,base)<2.7;
 if(!safe&&near<(assisted?2.3:3.5)+(S.upgrade==='felt'?.35:1)*(noise+.35*S.bag.length))m.alert=3;
 m.alert=Math.max(0,m.alert-dt);let target,pace;
 if(decoy&&dist(m,decoy)<13){target=decoy;pace=2.4}
 else if(m.alert&&!safe){target=S;pace=(assisted?1.5:2.55)+S.day*.16}
 else{m.a+=dt*.32;target={x:monsters[i][1]+3*Math.cos(m.a),y:monsters[i][2]+3*Math.sin(m.a)};pace=.95}
 let dx=target.x-m.x,dy=target.y-m.y,d=Math.max(.15,Math.hypot(dx,dy));move(m,dx/d*dt*pace,dy/d*dt*pace);
 if(!safe&&near<.8&&inv===0&&!decoy){S.bag=[];S.x=base.x;S.y=base.y;m.alert=0;noise=0;inv=4;sound(130,.4,'triangle',45);say(['Inspection ! Les objets repartent en rayon.','Formulaire B12 manquant. Retour au quai.','Contrôle surprise ! Chariot confisqué.'][i]);save()}
 });
 if((toast-=dt)<=0)$('note').textContent='';ping=Math.max(0,ping-dt);cam.x+=(S.x-cam.x)*(1-Math.exp(-7*dt));cam.y+=(S.y-cam.y)*(1-Math.exp(-7*dt));
 if(frame%10===0){const near=nearest(),at=dist(S,base)<1.9;let label=at&&(S.bag.length||S.bank>=quotas[S.day])?'Livrer':S.day===2&&S.bank>=255&&!S.stamp&&dist(S,{x:31,y:3})<2?'Badge':near>=0?'Charger':'Inspecter';
 let values=['NUIT 0'+(S.day+1)+'   /   '+sectors[sector(S.x,S.y)].toUpperCase(),S.day===2&&S.bank>=255?(S.stamp?'Badge → fourgon':'Badge → nord-est'):S.bank+' / '+quotas[S.day]+' ₣','Chariot '+S.bag.length+'/'+capacity()+'  ·  '+S.bag.reduce((n,i)=>n+item(i)[1],0)+' ₣',label,S.horn>0?'Pouët '+Math.ceil(S.horn)+'s':'Pouët'];if(values.join()!==lastHUD){['district','quota','bag','act','bell'].forEach((id,i)=>$(id).textContent=values[i]);lastHUD=values.join()}}
 if(frame%150===0)save()
}
const u=24,v=12;
function iso(x,y,h=0){return [(x-y)*u,(x+y)*v-h]}
function poly(points,fill,stroke){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=.85;c.stroke()}}
function line(a,b,color,width=1){c.beginPath();c.moveTo(...a);c.lineTo(...b);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
function ellipse(x,y,rx,ry,col){c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fillStyle=col;c.fill()}
function box(x,y,w,d,h,colors,bottom=0){let a=iso(x,y,h+bottom),b=iso(x+w,y,h+bottom),e=iso(x+w,y+d,h+bottom),f=iso(x,y+d,h+bottom);poly([f,e,iso(x+w,y+d,bottom),iso(x,y+d,bottom)],colors[1]);poly([e,b,iso(x+w,y,bottom),iso(x+w,y+d,bottom)],colors[2]);poly([a,b,e,f],colors[0])}
const palettes=[['#667d82','#354c59','#23363e','#8af1da'],['#657c8b','#354350','#263942','#a8f3fe'],['#817486','#4f4458','#343342','#eab5d0'],['#907763','#5c4840','#403840','#ffb46c']];
function glow(x,y,r,col){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
function building(b){const {x,y,w,d,h}=b,P=palettes[sector(x,y)];box(x,y,w,d,h,P);
 for(let i=.2;i<w;i+=.65){line(iso(x+i,y+d,h-2),iso(x+i,y+d,2),'#15232d66');let [a,k]=iso(x+i,y+d,h*.6);poly([[a,k],[a+9,k+4.5],[a+9,k+13],[a,k+8.5]],i%2<1?P[3]:'#21323a');line([a+4,k+2],[a+4,k+10],'#344148')}
 for(let j=.2;j<d;j+=.55)line(iso(x+w,y+j,h-3),iso(x+w,y+j,2),'#111e2780',1.4);
 box(x-.07,y-.07,w+.14,d+.14,3,[P[0],'#8a9796','#667778'],h);
 for(let i=.3;i<w;i+=.55)line(iso(x+i,y,h+3),iso(x+i,y+d,h+3),'#33445277');
 box(x+.4,y+.55,.85,.85,8,['#79878a','#4c5961','#35424b'],h+3);let fan=iso(x+.83,y+.98,h+11);ellipse(...fan,12,5,'#2c3b42');for(let k=0;k<4;k++){let a=time*2+k*Math.PI/2;line(fan,[fan[0]+Math.cos(a)*9,fan[1]+Math.sin(a)*3.5],'#869295',2)}
 let t=iso(x+.22,y+d,h-6);c.save();c.transform(1,.5,0,1,t[0],t[1]);c.fillStyle='#192832';c.fillRect(0,-1,w*23-5,13);c.fillStyle=P[3];c.font='bold 9px monospace';c.fillText(b.sign,3,9,w*23-9);c.restore();
 let a=iso(x+w-.5,y+d,3);glow(a[0],a[1]-14,24,P[3]+'32')
}
function robot(x,y,tint,enemy=false,index=0){let [a,b]=iso(x,y),bob=enemy?Math.sin(time*4+index)*1.7:Math.sin(walkPhase)*1.3;
 c.save();c.translate(a,b);ellipse(0,1,13,5,'#07121999');line([-5,-5],[-5+Math.sin(enemy?time*4:walkPhase)*2,0],'#91a7a5',3);line([5,-5],[6,-1],'#657f80',3);c.translate(0,bob);
 if(enemy&&index===1){poly([[-5,-27],[5,-27],[12,-5],[-11,-5]],'#aa627b');ellipse(0,-28,9,7,'#e1bcc7');c.fillStyle='#412c42';c.fillRect(-6,-29,12,3);line([8,-16],[15,-21],'#ce9eaa',3)}
 else{poly([[-8,-19],[7,-20],[10,-7],[0,-4],[-8,-8]],enemy?'#38404c':'#d28443');c.fillStyle=tint;c.fillRect(-8,-28,16,12);poly([[-8,-28],[-4,-32],[9,-31],[8,-28]],enemy?'#667480':'#ffe3a2');c.fillStyle='#10242d';c.fillRect(-6,-25,14,5);c.fillStyle=enemy?'#ff8b89':'#9dffe2';c.fillRect(-4,-24,3,2);c.fillRect(3,-24,3,2);if(enemy&&index===2){line([-7,-30],[-12,-38],tint,2);line([7,-30],[12,-38],tint,2)}}
 if(enemy){glow(0,-22,17,'#ff73882a')}else{line([6,-13],[17,-10],'#e1bc88',3);poly([[12,-12],[24,-9],[22,-3],[13,-6]],'#86c2b9');ellipse(14,-2,2,2,'#121f29');ellipse(22,0,2,2,'#121f29');if(S.bag.length)ellipse(18,-12,4,4,'#ffcc6d')}
 c.restore()
}
function loot(i){let [x,y]=stalls[i],p=iso(x,y),a=p[0],b=p[1],t=time*2+i,lift=Math.sin(t)*1.7;ellipse(a,b,13,5,'#bb99412e');glow(a,b-8,20,'#ffc26633');c.save();c.translate(a,b+lift);const kind=item(i)[3];
 if(kind==='duck'){ellipse(0,-5,8,5,'#f3bf51');ellipse(4,-11,5,5,'#ffe084');c.fillStyle='#ff8448';c.fillRect(7,-11,5,2);c.fillStyle='#101e29';c.fillRect(5,-13,2,2)}
 else if(kind==='orb'||kind==='vase'){ellipse(0,-7,7,8,kind==='orb'?'#9edcd5':'#caa4c8');c.fillStyle='#f9db95';c.fillRect(-4,-16,8,3);line([-3,-9],[0,-12],'#fff4dd',2)}
 else{c.fillStyle=kind==='tv'?'#e1bd9a':'#d9b477';c.fillRect(-8,-14,16,12);c.fillStyle='#35464a';c.fillRect(-6,-12,11,7);c.fillStyle='#a5e5cd';c.fillRect(-4,-10,7,2);line([-3,-14],[-7,-20],'#c4bcb0');line([-3,-14],[2,-19],'#c4bcb0')}
 c.restore()}
function van(){let {x,y}=base;box(x-.85,y-.65,1.5,.9,21,['#9acdc1','#4d9489','#356b69']);box(x+.6,y-.61,.5,.84,14,['#9ebcb3','#5c9589','#507478']);let p=iso(x-.12,y+.26,12);c.save();c.transform(1,.5,0,1,...p);c.fillStyle='#e7ffd1';c.font='bold 9px monospace';c.fillText('+',0,0);c.restore();for(let j of [-.6,.57]){let a=iso(x+j,y+.27);ellipse(...a,4,5,'#18262d')}let q=iso(x,y,25);glow(...q,35,'#83ffbd47');ellipse(...q,3,2,'#c7ffe6')}
function drawMap(el){const g=el.getContext('2d');g.fillStyle='#12232d';g.fillRect(0,0,540,230);const X=x=>17+x*14,Y=y=>7+y*6;g.strokeStyle='#32434a';for(let i=0;i<36;i+=3){g.beginPath();g.moveTo(X(i),6);g.lineTo(X(i),216);g.stroke()}sites.forEach(b=>{g.fillStyle=palettes[sector(b.x,b.y)][1];g.fillRect(X(b.x),Y(b.y),14*b.w,6*b.d)});stalls.forEach((s,i)=>{if(!S.bag.includes(i)&&!S.sold.includes(i)){g.fillStyle='#ffbe68';g.fillRect(X(s[0])-2,Y(s[1])-2,5,5)}});g.fillStyle='#8cffe1';g.fillRect(X(18)-6,Y(18)-4,12,8);g.fillStyle='#fff9e4';g.beginPath();g.moveTo(X(S.x),Y(S.y)-8);g.lineTo(X(S.x)-5,Y(S.y)+3);g.lineTo(X(S.x)+5,Y(S.y)+3);g.fill();if(S.day===2&&S.bank>=255&&!S.stamp){g.fillStyle='#ff9ab7';g.font='18px sans-serif';g.fillText('★',X(31),Y(3))}}
let ground=document.createElement('canvas');ground.width=1800;ground.height=900;
function bake(){const g=ground.getContext('2d');g.translate(900,18);for(let x=0;x<=35;x++)for(let y=0;y<=35;y++){let p=iso(x,y),hash=((x*713+y*941+x*y*113)%17),road=(x%9===0||y%9===0);let shade=road?30+hash*.35:41+hash*.65;g.fillStyle='rgb('+shade+','+(shade+12)+','+(shade+16)+')';g.beginPath();g.moveTo(...p);g.lineTo(p[0]+u,p[1]+v);g.lineTo(p[0],p[1]+2*v);g.lineTo(p[0]-u,p[1]+v);g.closePath();g.fill();g.strokeStyle='#1f30364a';g.stroke();if(road&&hash%2===0){g.strokeStyle='#adb09458';g.beginPath();g.moveTo(p[0],p[1]+8);g.lineTo(p[0]+(x%9===0?-8:8),p[1]+12);g.stroke()}if(hash<3){g.fillStyle='#8dbbc01c';g.beginPath();g.ellipse(p[0],p[1]+12,8+hash*3,2,0,0,TAU);g.fill()}}}
const lamps=[[15,14],[20,15],[17,21],[12,10],[5,11],[26,11],[26,19],[8,27],[20,29],[30,25],[31,4],[12,32]];
function lamp(x,y){let a=iso(x,y),b=iso(x,y,36);ellipse(...a,6,2,'#14252c');line(a,b,'#718583',2);line(b,[b[0]+7,b[1]-2],'#96a39d',2);glow(b[0]+7,b[1],22,'#ffcf8444');ellipse(b[0]+7,b[1],4,2,'#ffe9b0')}
function resize(){W=innerWidth;H=innerHeight;let d=Math.min(devicePixelRatio||1,1.6);canvas.width=W*d;canvas.height=H*d;z=clamp(Math.min(W/670,H/370),.76,1.85)}onresize=resize;resize();bake();
function render(){const d=canvas.width/W;c.setTransform(d,0,0,d,0,0);c.fillStyle='#0c1923';c.fillRect(0,0,W,H);let home=mode==='menu'||mode==='win';const center=home?{x:16+Math.sin(time*.1),y:15+Math.cos(time*.12)}:cam;
 let [cx,cy]=iso(center.x,center.y);let ox=(home?W*.61:W*.5),oy=H*.51;c.translate(ox,oy);c.scale(z,z);c.translate(-cx,-cy);c.drawImage(ground,-900,-18);
 const visible=(x,y,r=100)=>{let [a,b]=iso(x,y);return Math.abs(a-cx+(ox-W/2)/z)<W/(2*z)+r&&Math.abs(b-cy)<H/(2*z)+r};
 let draw=[];function add(x,y,fn,depth=x+y){if(visible(x,y))draw.push([depth,fn])}
 sites.forEach(b=>{if(visible(b.x+b.w/2,b.y+b.d/2,200))draw.push([b.x+b.y+b.w+b.d-.3,()=>{let overlap=S.x+S.y<b.x+b.y+b.w+b.d&&Math.abs((S.x-S.y)-(b.x-b.y))<b.w+1&&dist(S,b)<8;c.globalAlpha=overlap&&!home?.48:1;building(b);c.globalAlpha=1}])});
 lamps.forEach(([x,y])=>{if(visible(x,y)){let p=iso(x,y);ellipse(...p,37,14,'#dbc89310');add(x,y,()=>lamp(x,y))}});
 stalls.forEach(([x,y],i)=>{if(!S.bag.includes(i)&&!S.sold.includes(i))add(x,y,()=>loot(i))});add(18,18,van,35.8);
 S.mobs.forEach((m,i)=>add(m.x,m.y,()=>robot(m.x,m.y,monsters[i][3],true,i)));add(S.x,S.y,()=>robot(S.x,S.y,'#ffba67'),S.x+S.y+.28);
 if(S.day===2&&S.bank>=255&&!S.stamp)add(31,3,()=>{let p=iso(31,3,8);glow(...p,25,'#ffa0c078');c.fillStyle='#ffbbd5';c.font='bold 19px sans-serif';c.fillText('★',p[0]-8,p[1])});
 if(ping>0){let p=iso(pingAt.x,pingAt.y);c.strokeStyle='rgba(255,209,127,'+ping*.6+')';c.beginPath();c.ellipse(...p,4+(1-ping)*70,2+(1-ping)*35,0,0,TAU);c.stroke()}
 draw.sort((a,b)=>a[0]-b[0]);draw.forEach(o=>o[1]());
 c.setTransform(d,0,0,d,0,0);const fog=c.createRadialGradient(W*.5,H*.48,H*.16,W*.5,H*.48,Math.max(W*.66,H*.66));fog.addColorStop(0,'transparent');fog.addColorStop(.72,'#071b2c33');fog.addColorStop(1,'#04111ec9');c.fillStyle=fog;c.fillRect(0,0,W,H);
 c.strokeStyle='#b8e4ed30';c.lineWidth=.8;for(let i=0;i<36;i++){let x=((i*137.1-time*64)%(W+20)+W+20)%(W+20),y=(i*93.7+time*160)%(H+10);c.beginPath();c.moveTo(x,y);c.lineTo(x-3,y+7);c.stroke()}
}
function loop(ms){let dt=Math.min(.05,(ms-last)/1000||0);last=ms;frame++;if(mode==='play'||mode==='menu'||mode==='win')time+=dt;if(mode==='play')tick(dt);render();requestAnimationFrame(loop)}
show('menu');requestAnimationFrame(loop);
