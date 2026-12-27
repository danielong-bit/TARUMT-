import {graph} from './path-data.mjs';

const {rows,stops}=graph,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export const destinations=Object.keys(stops);
let neighbors;
function link(){
 neighbors=rows.map(()=>[]);
 rows.forEach((a,i)=>{for(const j of a.slice(3)){const b=rows[j],c=dist(a,b)*(a[2]+b[2])*.5;neighbors[i].push([j,c]);neighbors[j].push([i,c]);}});
}
export function planWalk(start,end,title){
 if(start===end||!Object.hasOwn(stops,start)||!Object.hasOwn(stops,end))return null;
 if(!neighbors)link();
 const from=stops[start],to=stops[end],prev=[],done=new Set(),costs=new Float64Array(rows.length).fill(Infinity),open=new Set([from]);
 costs[from]=0;
 while(open.size){
  let best=Infinity,i=-1;
  for(const p of open){const f=costs[p]+dist(rows[p],rows[to]);if(f<best){i=p;best=f;}}
  if(i===to)break;
  open.delete(i);done.add(i);
  for(const [j,v] of neighbors[i])if(!done.has(j)&&costs[j]>costs[i]+v){costs[j]=costs[i]+v;prev[j]=i;open.add(j);}
 }
 if(prev[to]===undefined)return null;
 const points=[],remaining=[];
 for(let i=to;i!==undefined;i=prev[i]){
  const p=rows[i].slice(0,2);
  remaining.unshift(points.length?remaining[0]+dist(points[0],p):0);points.unshift(p);
 }
 return {points,remaining,start,end,title,length:remaining[0]};
}
export function directions(path,x,z,yaw){
 const {points,remaining,title}=path;let gap=Infinity,dx=0,dz=0,left=0;
 for(let i=1;i<points.length;i++){
  const [a,b]=points[i-1],u=points[i][0]-a,v=points[i][1]-b,t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));
  const px=a+t*u-x,pz=b+t*v-z,d=Math.hypot(px,pz);
  if(d>gap)continue;
  gap=d;left=remaining[i]+(1-t)*(remaining[i-1]-remaining[i]);dx=px;dz=pz;
  if(d<3.2){let j=i;while(j<points.length-1&&left-remaining[j]<1.65)j++;dx=points[j][0]-x;dz=points[j][1]-z;}
 }
 const arrived=dist([x,z],points.at(-1))<1.2;
 return {arrived,label:arrived?title+' · Arrived':gap>4?'Return to route':title,remaining:arrived?0:Math.ceil(left+gap),angle:Math.atan2(dx,-dz)+yaw};
}
export function follow(path,mover){
 const hz=120,tick=1/hz,turn=1-Math.exp(-tick*7);let next=1,ticks=0;
 return (p,dt,yaw)=>{
  const pts=path.points;ticks+=dt*hz;
  while(ticks>=1-1e-9&&next<pts.length){
   ticks--;let amt=tick*3.12;
   while(amt>0&&next<pts.length){
    const [x,z]=pts[next],dx=x-p.x,dz=z-p.z,len=Math.hypot(dx,dz);
    if(len<.003){next++;continue;}
    const mv=Math.min(amt,len);mover.move(p,dx*mv/len,dz*mv/len,tick);
    const d=Math.atan2(-dx,-dz)-yaw;yaw+=Math.atan2(Math.sin(d),Math.cos(d))*turn;
    if(Math.hypot(p.x-x,p.z-z)>len-mv+.004)return null;
    amt-=mv;if(mv===len)next++;
   }
  }
  return next===pts.length?null:yaw;
 };
}
