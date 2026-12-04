'use strict';
const relay={x:9.8,y:25.6},badgeSite={x:31,y:3};
function clearPassage(a,b){
 const length=dist(a,b),steps=Math.ceil(length/.32);
 for(let i=1;i<steps;i++){
  const t=i/steps;
  if(wall(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t))return false;
 }
 return true;
}
const routes=new WeakMap();
function nextStep(m,target,now){
 if(clearPassage(m,target))return target;
 let route=routes.get(m),tx=Math.round(target.x),ty=Math.round(target.y);
 if(!route||route.tx!==tx||route.ty!==ty||route.until<now){
  const queue=[[Math.round(m.x),Math.round(m.y)]],key=(x,y)=>x+36*y,parents=new Map([[key(...queue[0]),-1]]);
  let end=-1;
  for(let i=0;i<queue.length;i++){
   const [x,y]=queue[i],id=key(x,y);
   if(x===tx&&y===ty){end=id;break}
   for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){
    const nx=x+dx,ny=y+dy,n=key(nx,ny);
    if(wall(nx,ny)||parents.has(n))continue;
    parents.set(n,id);queue.push([nx,ny]);
   }
  }
  const path=[];
  while(end!==-1&&parents.get(end)!==-1){path.push({x:end%36,y:Math.floor(end/36)});end=parents.get(end)}
  route={tx,ty,until:now+1.15,path:path.reverse()};routes.set(m,route);
 }
 while(route.path.length&&dist(m,route.path[0])<.36)route.path.shift();
 return route.path[0]||target;
}
function objective(){
 if(S.day===1&&!S.power&&S.bank>=quotas[1])return {...relay,title:'Relais des Archives'};
 if(S.day===2&&S.bank>=quotas[2]&&!S.stamp)return {...badgeSite,title:'Badge de sortie'};
 if(S.bag.length>=capacity()||S.bank>=quotas[S.day]||S.bag.length&&S.bag.reduce((sum,id)=>sum+item(id)[1],S.bank)>=quotas[S.day])return {...base,title:'Fourgon'};
 let best=null,range=Infinity;
 for(let i=0;i<stalls.length;i++){if(S.bag.includes(i)||S.sold.includes(i))continue;const p=pos(i),d=dist(S,p);if(d<range){best={...p,title:item(i)[0]};range=d}}
 return best||{...base,title:'Fourgon'};
}
function directionTo(point){
 const heading=Math.atan2(point.x-S.x,point.y-S.y)-Scene3D.yaw-Math.PI;
 return ['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(-heading/(Math.PI/4))+8*100)%8];
}
