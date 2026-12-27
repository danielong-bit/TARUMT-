import {graph} from './path-data.mjs';

const {rows,stops}=graph;
export const destinations=Object.keys(stops);
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
let neighbors;
function link(){
 neighbors=rows.map(()=>[]);
 rows.forEach((a,i)=>{
  for(const j of a.slice(3)){
   const b=rows[j],cost=distance(a,b)*(a[2]+b[2])*.5;
   neighbors[i].push([j,cost]);neighbors[j].push([i,cost]);
  }
 });
}
export function planWalk(start,end,title){
 if(start===end||!Object.hasOwn(stops,start)||!Object.hasOwn(stops,end))return null;
 if(!neighbors)link();
 const from=stops[start],to=stops[end],prev=[],done=new Set();
 const costs=new Float64Array(rows.length).fill(Infinity);costs[from]=0;
 const open=new Set([from]);
 while(open.size){
  let best=Infinity,i=-1;
  for(const p of open){
   const f=costs[p]+distance(rows[p],rows[to]);
   if(f<best){i=p;best=f;}
  }
  if(i===to)break;
  open.delete(i);done.add(i);
  for(const [j,value] of neighbors[i]){
   if(done.has(j)||costs[j]<=costs[i]+value)continue;
   costs[j]=costs[i]+value;prev[j]=i;open.add(j);
  }
 }
 if(prev[to]===undefined)return null;
 const points=[],remaining=[];
 for(let i=to;i!==undefined;i=prev[i]){
  const p=rows[i].slice(0,2);
  remaining.unshift(points.length?remaining[0]+distance(points[0],p):0);
  points.unshift(p);
 }
 return {points,remaining,start,end,title,length:remaining[0]};
}

export function directions(path,x,z,yaw){
 const {points,remaining,title}=path;
 let gap=Infinity,dx=0,dz=0,left=0;
 for(let i=1;i<points.length;i++){
  const [a,b]=points[i-1],u=points[i][0]-a,v=points[i][1]-b;
  const t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));
  const px=a+t*u-x,pz=b+t*v-z,d=Math.hypot(px,pz);
  if(d>gap)continue;
  gap=d;left=remaining[i]+(1-t)*(remaining[i-1]-remaining[i]);
  dx=px;dz=pz;
  if(d<3.2){
   let j=i;
   while(j<points.length-1&&left-remaining[j]<1.65)j++;
   dx=points[j][0]-x;dz=points[j][1]-z;
  }
 }
 const arrived=distance([x,z],points.at(-1))<1.2;
 return {arrived,label:arrived?title+' · Arrived':gap>4?'Return to route':title,remaining:arrived?0:Math.ceil(left+gap),angle:Math.atan2(dx,-dz)+yaw};
}

// Always walk with the live mover. Manual input or an obstacle hands control back.
export function follow(path,mover){
 // Variable render times can leave a millimetre-long step at a paving seam:
 // the slope check then rejects a walk that succeeded at a steady frame rate.
 // Carry fractional ticks instead of changing the mover or skipping collisions.
 const hz=120,tick=1/hz,turn=1-Math.exp(-tick*7);
 let next=1,ticks=0;
 return (p,dt,yaw)=>{
  const points=path.points;
  ticks+=dt*hz;
  // Decimal frame times can leave a full tick represented as 0.999999999999.
  while(ticks>=1-1e-9&&next<points.length){
   ticks--;
   let amount=tick*3.12;
   while(amount>0&&next<points.length){
    const [x,z]=points[next],dx=x-p.x,dz=z-p.z,len=Math.hypot(dx,dz);
    if(len<.003){next++;continue;}
    const move=Math.min(amount,len);
    mover.move(p,dx*move/len,dz*move/len,tick);
    const delta=Math.atan2(-dx,-dz)-yaw;
    yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*turn;
    if(Math.hypot(p.x-x,p.z-z)>len-move+.004)return null;
    amount-=move;
    if(move===len)next++;
   }
  }
  return next===points.length?null:yaw;
 };
}
