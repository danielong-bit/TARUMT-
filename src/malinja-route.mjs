import {YUM_TO_C_PATH} from './yum-rimba-route.mjs';

// Gate 2 through the sheltered side of all five campus bus bays. Enter
// Block L on foot using the existing C crossing and the west stairs.
export const MALINJA_YUM=Object.freeze([
 [-92.6,140],[-92.6,133.1],[-92.6,124.4],[-84.54,116.18],[-83.6,112.9],
 [-83.6,103],[-78.2,99],[-78.2,61.5],[-78.2,52.55],[-72.41,47.9],
 [-60.18,39.44],[-66.64,30.6],[-70.91,30.6],...YUM_TO_C_PATH.slice(0,7).reverse()
].map(p=>Object.freeze([...p])));
const stages=[[1,'Pintu 2 · 进校'],[2,'CITC · 门廊'],[5,'校巴站 · 过斑马线'],[7,'Bus 5 → 1 · 沿长廊'],[10,'球场旁 · 跟着弯道'],[12,'停车场 · 左转'],[13,'Block C · 过道'],[15,'Yum Yum · 西阶'],[19,'Yum Yum · 上楼']];
const legs=MALINJA_YUM.slice(1).map(([x,z],i)=>{
 const [a,b]=MALINJA_YUM[i],dx=x-a,dz=z-b;
 return {a,b,dx,dz,len:Math.hypot(dx,dz)};
});
export const routeLength=legs.reduce((n,l)=>n+l.len,0);
export function routeHint(x,z,yaw){
 let near=Infinity,best=0,t=0;
 for(const [i,l] of legs.entries()){
  const u=Math.max(0,Math.min(1,((x-l.a)*l.dx+(z-l.b)*l.dz)/(l.len*l.len)));
  const gap=Math.hypot(x-l.a-u*l.dx,z-l.b-u*l.dz);
  if(gap<=near){best=i;near=gap;t=u;}
 }
 const last=legs.length-1,[endX,endZ]=MALINJA_YUM.at(-1);
 const arrived=Math.hypot(x-endX,z-endZ)<1.15;
 const remaining=legs.slice(best+1).reduce((m,l)=>m+l.len,(1-t)*legs[best].len);
 const next=best<last&&(1-t)*legs[best].len<1.15?best+1:best;
 const l=legs[next],u=near>3?t:Math.min(1,(best===next?t:0)+3/l.len);
 const dx=l.a+l.dx*u-x,dz=l.b+l.dz*u-z;
 const angle=Math.atan2(dx*Math.cos(yaw)-dz*Math.sin(yaw),-dx*Math.sin(yaw)-dz*Math.cos(yaw));
 const label=arrived?'Yum Yum · 已到达':near>5?'返回路线':stages.find(([end])=>next<end)[1];
 return {angle,label,remaining:arrived?0:Math.ceil(remaining+near),arrived};
}
export function routeCompass(el){
 const arrow=el.querySelector('i'),line=el.querySelector('span'),dist=el.querySelector('b');
 let shown=false,lastTime=-1;
 return {
  show(on){shown=on;el.hidden=!on;lastTime=-1;},
  toggle(){this.show(!shown);},
  update(p,yaw,time,hidden){
   if(!shown||hidden){if(!el.hidden)el.hidden=true;return;}
   if(time-lastTime<.075&&!el.hidden)return;
   el.hidden=false;lastTime=time;
   const hint=routeHint(p.x,p.z,yaw);
   arrow.textContent=hint.arrived?'✓':'↑';
   arrow.style.transform='rotate('+(hint.arrived?0:hint.angle)+'rad)';
   if(line.textContent!==hint.label)line.textContent=hint.label;
   const text=hint.remaining+' m';
   if(dist.textContent!==text)dist.textContent=text;
  }
 };
}
