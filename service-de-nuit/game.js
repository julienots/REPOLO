'use strict';
const $=id=>document.getElementById(id), canvas=$('world');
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
let muted=false,assisted=false,quiet=false,heartbeat=0;
try{muted=localStorage.nuitSound==='off';assisted=localStorage.nuitAssist==='on'}catch{}
function fresh(day=0,upgrade=''){return {v:1,day,upgrade,power:false,bank:0,x:18,y:18,bag:[],sold:[],stamp:false,done:false,mobs:monsters.map((m,i)=>({x:m[1],y:m[2],a:i*2,alert:0})),horn:0}}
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
 if(S.day===1&&!S.power&&dist(S,relay)<1.65){S.power=true;noise=4.5;sound(100,.65,'triangle',520);say('Courant rétabli. Les Archives viennent de pointer.');save();return}
 if(dist(S,base)<1.9&&(S.bag.length||S.bank>=quotas[S.day])){
 S.bag.forEach(i=>{S.bank+=item(i)[1];S.sold.push(i)});S.bag=[];sound(380,.23,'sine',800);
 if(S.bank>=quotas[S.day]){if(S.day===1&&!S.power){say('Quota atteint. Réarme le relais aux Archives puis reviens ici.');save();return}if(S.day<2){save();show('pay');return}if(S.stamp){S.done=true;save();show('win');return}say('Dernière course : le badge clignote au nord-est.')}else say('Reçu tamponné. La direction tolère ton existence.');save();return}
 if(S.day===2&&S.bank>=quotas[2]&&dist(S,{x:31,y:3})<2&&!S.stamp){S.stamp=true;say('Badge obtenu ! Retourne au fourgon.');sound(700,.25);save();return}
 let i=nearest();if(i<0){say('Approche un objet lumineux ou le fourgon.');return}if(S.bag.length>=capacity()){say('Chariot plein. Direction le fourgon !');return}
 S.bag.push(i);noise=item(i)[2]*1.4;pingAt={x:S.x,y:S.y};ping=1;sound(220+50*item(i)[2],.18,'triangle',110);say(item(i)[0]+' chargé · '+item(i)[1]+' ₣');save()
}
function horn(){if(mode!=='play')return;if(S.horn>0){say('Le pouët recharge…');return}S.horn=10;decoy={x:S.x,y:S.y,t:4.5};pingAt={...decoy};ping=1;sound(440,.35,'sawtooth',175);say('Pouët posé. Éloigne-toi pendant qu’ils inspectent !')}
function resetInput(){finger=null;keys={};stick={x:0,y:0};$('knob').style.transform='none'}
function show(next){mode=next;resetInput();$('overlay').classList.toggle('hide',mode==='play');$('hud').style.display=mode==='play'?'block':'none';if(mode==='play'){lastHUD='';return}
 const p=$('panel');p.replaceChildren();let tag=document.createElement('div');tag.className='micro';tag.textContent='RÉCUPÉRATION MUNICIPALE   /   ÉQUIPE DE NUIT';p.append(tag);
 const pages={menu:['Service de','nuit.','Le quartier est condamné. Ton chariot, lui, est en CDI. Rapporte le quota de trois nuits et récupère ton badge de sortie.'],pause:['Pause','syndicale.','Le quartier attendra. Ta tournée est sauvegardée.'],map:['Plan du','quartier.','Triangle ivoire : toi. Carré vert : fourgon. Points dorés : objets. Étoile rose : badge.'],pay:['Contrat','rempli.','La direction accorde un avantage pour la prochaine nuit. Choisis ton équipement.'],win:['Enfin','débauché.','Trois contrats, un badge et aucun centime d’heures sup. Tu as terminé Service de Nuit.']};
 let [a,b,body]=pages[mode];let title=document.createElement('h1');title.textContent=a;let em=document.createElement('em');em.textContent=b;title.append(em);p.append(title);let desc=document.createElement('p');desc.textContent=body;p.append(desc);
 if(mode==='map'){let el=document.createElement('canvas');el.className='mapbox';el.width=540;el.height=230;p.append(el);drawMap(el)}
 let row=document.createElement('div');row.className='row';p.append(row);
 function btn(t,fn,primary=false){let b=document.createElement('button');b.textContent=t;if(primary)b.className='gold';b.onclick=fn;row.append(b)}
 if(mode==='menu'){btn(S.done?'Revoir la fin':(read()?'Reprendre la tournée':'Prendre mon service'),()=>{sound(360);if(S.done)show('win');else if(S.bank>=quotas[S.day]&&S.day<2&&(S.day===0||S.power)&&dist(S,base)<1.9)show('pay');else {cam={x:S.x,y:S.y};show('play');say('Suis le cap du butin. Appuie sur Charger à portée.')}},true)}
 if(mode==='pause'||mode==='map'){btn('Reprendre',()=>show('play'),true);if(mode==='pause'){btn('Plan',()=>show('map'));btn('Sensibilité · '+Scene3D.sensitivity,()=>{Scene3D.cycle();show('pause')});btn('Recentrer',()=>{Scene3D.recenter();show('play')})}}
 if(mode==='pay'){for(const [id,t] of [['cargo','Chariot XL · 4 places'],['felt','Roues feutrées · discrétion']])btn(t,()=>{S=fresh(S.day+1,id);quiet=false;inv=3;noise=0;decoy=null;save();show('play');say(S.day===1?'Mission 02 · Relance le relais des Archives et remplis le quota.':'Mission 03 · Gagne ton badge de sortie.')},id==='cargo')}
 if(mode==='win')btn('Nouvelle tournée',()=>{S=fresh();save();show('play')},true);
 if(mode==='pause'||mode==='menu'){btn(muted?'Son coupé':'Son activé',()=>{muted=!muted;try{localStorage.nuitSound=muted?'off':'on'}catch{}show(mode)});btn(assisted?'Aide activée':'Activer l’aide',()=>{assisted=!assisted;try{localStorage.nuitAssist=assisted?'on':'off'}catch{}show(mode)});}
}
function pauseGame(only=false){if(mode==='play'){save();show('pause')}else if(!only&&['pause','map'].includes(mode))show('play')}
window.pauseGame=pauseGame;document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseGame(true)});window.addEventListener('blur',()=>pauseGame(true));
$('quiet').onclick=()=>{quiet=!quiet;say(quiet?'Pas feutrés · portée de détection réduite':'Marche normale')};$('act').onclick=action;$('bell').onclick=horn;$('pause').onclick=()=>pauseGame();$('map').onclick=()=>show('map');
onkeydown=e=>{let k=e.key.toLowerCase();keys[k]=true;if(e.repeat)return;if(k==='e'||k===' ')action();if(k==='f')horn();if(k==='escape')pauseGame();if(k==='m'&&mode==='play')show('map')};onkeyup=e=>delete keys[e.key.toLowerCase()];
let finger=null;function joystick(e){let r=$('pad').getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(r.width*.38),y=(e.clientY-r.top-r.height/2)/(r.height*.38),n=Math.max(1,Math.hypot(x,y));stick={x:x/n,y:y/n};$('knob').style.transform='translate('+stick.x*32+'px,'+stick.y*32+'px)'}
$('pad').onpointerdown=e=>{if(finger!==null||mode!=='play')return;finger=e.pointerId;$('pad').setPointerCapture(finger);joystick(e)};$('pad').onpointermove=e=>{if(mode==='play'&&e.pointerId===finger)joystick(e)};$('pad').onlostpointercapture=()=>{finger=null;stick={x:0,y:0};$('knob').style.transform='none'};
function tick(dt){let x=stick.x+(keys.d||keys.arrowright?1:0)-(keys.a||keys.q||keys.arrowleft?1:0),y=stick.y+(keys.s||keys.arrowdown?1:0)-(keys.w||keys.z||keys.arrowup?1:0),n=Math.max(1,Math.hypot(x,y));let speed=(quiet?2.45:4.05)*dt*(1-.045*S.bag.length);
 if(keys.j)Scene3D.turn(-dt*1.9);if(keys.l)Scene3D.turn(dt*1.9);const a=Scene3D.yaw,dx=x*Math.cos(a)+y*Math.sin(a),dz=-x*Math.sin(a)+y*Math.cos(a);move(S,dx/n*speed,dz/n*speed);Scene3D.headingFor(dx,dz);walkPhase+=Math.min(n,Math.hypot(x,y))*dt*12;
 noise=Math.max(0,noise-dt);inv=Math.max(0,inv-dt);S.horn=Math.max(0,S.horn-dt);if(decoy&&(decoy.t-=dt)<0)decoy=null;
 S.mobs.forEach((m,i)=>{const near=dist(m,S),safe=dist(S,base)<2.7;
 const visible=near<(assisted?2.3:3.9)*(quiet?.59:1)&&clearPassage(m,S);
 const audible=noise>.15&&near<(S.upgrade==='felt'?.65:1)*(2.2+noise)*(clearPassage(m,S)?1:.48);
 if(!safe&&(visible||audible))m.alert=3;
 m.alert=Math.max(0,m.alert-dt);let target,pace;
 const distracted=decoy&&dist(m,decoy)<13;
 if(distracted){target=decoy;pace=2.4}
 else if(m.alert&&!safe){target=S;pace=(assisted?1.5:2.55)+S.day*.16}
 else{m.a+=dt*.32;target={x:monsters[i][1]+3*Math.cos(m.a),y:monsters[i][2]+3*Math.sin(m.a)};pace=.95}
 if(m.alert||distracted)target=nextStep(m,target,time);
 let dx=target.x-m.x,dy=target.y-m.y,d=Math.max(.15,Math.hypot(dx,dy));move(m,dx/d*dt*pace,dy/d*dt*pace);
 if(!safe&&near<.8&&inv===0&&!distracted){S.bag=[];S.x=base.x;S.y=base.y;m.alert=0;noise=0;inv=4;sound(130,.4,'triangle',45);say(['Inspection ! Les objets repartent en rayon.','Formulaire B12 manquant. Retour au quai.','Contrôle surprise ! Chariot confisqué.'][i]);save()}
 });
 if((toast-=dt)<=0)$('note').textContent='';ping=Math.max(0,ping-dt);cam.x+=(S.x-cam.x)*(1-Math.exp(-7*dt));cam.y+=(S.y-cam.y)*(1-Math.exp(-7*dt));
 const threat=dist(S,base)>2.7&&S.mobs.some(m=>m.alert>.2&&dist(m,S)<7&&!(decoy&&dist(m,decoy)<13));
 heartbeat-=dt;if(threat&&heartbeat<=0){sound(76,.16,'sine',43);heartbeat=.8}
 if(frame%10===0){const target=objective();$('route').textContent=directionTo(target)+'  '+target.title+'  ·  '+Math.round(dist(S,target)*2)+' m';
 $('danger').textContent=threat?'●  REPÉRÉ':quiet?'◌  PAS FEUTRÉS':'';
 $('hud').classList.toggle('alarm',!!threat);$('quiet').setAttribute('aria-pressed',String(quiet));
 const near=nearest(),at=dist(S,base)<1.9;let label=at&&(S.bag.length||S.bank>=quotas[S.day])?'Livrer':S.day===2&&S.bank>=255&&!S.stamp&&dist(S,{x:31,y:3})<2?'Badge':near>=0?'Charger':'Inspecter';if(S.day===1&&!S.power&&dist(S,relay)<1.65)label='Réarmer';
 let values=['NUIT 0'+(S.day+1)+'   /   '+sectors[sector(S.x,S.y)].toUpperCase(),S.day===2&&S.bank>=255?(S.stamp?'Badge → fourgon':'Badge → nord-est'):S.bank+' / '+quotas[S.day]+' ₣','Chariot '+S.bag.length+'/'+capacity()+'  ·  '+S.bag.reduce((n,i)=>n+item(i)[1],0)+' ₣',label,S.horn>0?'Pouët '+Math.ceil(S.horn)+'s':'Pouët'];if(values.join()!==lastHUD){['district','quota','bag','act','bell'].forEach((id,i)=>$(id).textContent=values[i]);lastHUD=values.join()}}
 if(frame%150===0)save()
}
function drawMap(el){const g=el.getContext('2d');g.fillStyle='#12232d';g.fillRect(0,0,540,230);const X=x=>17+x*14,Y=y=>7+y*6;g.strokeStyle='#32434a';for(let i=0;i<36;i+=3){g.beginPath();g.moveTo(X(i),6);g.lineTo(X(i),216);g.stroke()}sites.forEach(b=>{g.fillStyle=['#476471','#597987','#755d77','#83664d'][sector(b.x,b.y)];g.fillRect(X(b.x),Y(b.y),14*b.w,6*b.d)});stalls.forEach((s,i)=>{if(!S.bag.includes(i)&&!S.sold.includes(i)){g.fillStyle='#ffbe68';g.fillRect(X(s[0])-2,Y(s[1])-2,5,5)}});g.fillStyle='#8cffe1';g.fillRect(X(18)-6,Y(18)-4,12,8);g.fillStyle='#fff9e4';g.beginPath();g.moveTo(X(S.x),Y(S.y)-8);g.lineTo(X(S.x)-5,Y(S.y)+3);g.lineTo(X(S.x)+5,Y(S.y)+3);g.fill();if(S.day===1&&!S.power){g.fillStyle='#ffcb70';g.fillRect(X(relay.x)-5,Y(relay.y)-5,10,10)}if(S.day===2&&S.bank>=255&&!S.stamp){g.fillStyle='#ff9ab7';g.font='18px sans-serif';g.fillText('★',X(31),Y(3))}}
function resize(){W=innerWidth;H=innerHeight;const d=Math.min(devicePixelRatio||1,1.4);canvas.width=Math.round(W*d);canvas.height=Math.round(H*d)}
onresize=resize;resize();
function render(){Scene3D.drawFrame()}
function loop(ms){let dt=Math.min(.05,(ms-last)/1000||0);last=ms;frame++;if(mode==='play'||mode==='menu'||mode==='win')time+=dt;if(mode==='play')tick(dt);render();requestAnimationFrame(loop)}
if(Scene3D){$('view').onclick=()=>say(Scene3D.toggle()?'Caméra subjective':'Caméra épaule');show('menu');requestAnimationFrame(loop)}else{$('panel').textContent='Le rendu 3D nécessite WebGL. Vérifie que le composant Android System WebView est à jour.'}
