import {vehicleSpaceFixture} from './vehicle-space-fixture.mjs';
import {campusBusPose,busCircuitLength,busDimensions} from '../../src/life-campus-bus.mjs';
import {createRoadIndex} from '../../src/campus-packs/campus-road-math.mjs';
import {campusProfile} from '../../src/campus-height.mjs';
import {readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
const n=v=>+v.toFixed(3);
function axisGap(a,b){
 let separation=-Infinity;
 const ay=a.yaw??0,by=b.yaw??0,offsetx=b.x-a.x,offsetz=b.z-a.z;
 const acc=Math.cos(ay),acs=Math.sin(ay),bcc=Math.cos(by),bcs=Math.sin(by);
 for(const [u,v] of [[acc,-acs],[acs,acc],[bcc,-bcs],[bcs,bcc]])separation=Math.max(separation,Math.abs(offsetx*u+offsetz*v)-.5*(a.w*Math.abs(acc*u-acs*v)+a.d*Math.abs(acs*u+acc*v)+b.w*Math.abs(bcc*u-bcs*v)+b.d*Math.abs(bcs*u+bcc*v)));
 return separation;
}
function sharedVertical(q,b,high=2) {
 const h=campusProfile(q.x,q.z); return (b.minY??-Infinity)<h+high && (b.maxY??Infinity)>h+.15;
}
function routes(){
 const folder=new URL('../../test/',import.meta.url),lines=[];
 for(const f of readdirSync(folder).filter(f=>f.endsWith('.json'))){
  const data=JSON.parse(readFileSync(new URL(f,folder)));for(const q of data.walks??data.routes??[]){
   if(!q.points?.length||!q.points.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)))continue;
   lines.push({id:q.id,file:f,points:q.points});}}
 return lines;
}
function blocking(q,blocks,height=2) {
 return blocks.filter(b=>b!==q && Math.abs(b.x-q.x)<(b.w+b.d+q.w+q.d)/2+1&&Math.abs(b.z-q.z)<(b.w+b.d+q.w+q.d)/2+1&&sharedVertical(q,b,height)&&axisGap(q,b)<-.012);
}
// Exact separation of a straight centerline segment from an oriented car rectangle.
function segDistance(a,b,p) {
 const dx=b[0]-a[0],dz=b[1]-a[1],len=dx*dx+dz*dz;
 const t=len?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/len)):0;
 return Math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dz*t);
}
function clearance(q,p,r) {
 const dx=r[0]-p[0],dz=r[1]-p[1],len=Math.hypot(dx,dz);
 if(axisGap(q,{x:(p[0]+r[0])/2,z:(p[1]+r[1])/2,w:0,d:len,yaw:Math.atan2(dx,dz)})<=0)return 0;
 const c=Math.cos(q.yaw??0),s=Math.sin(q.yaw??0);
 const into=([x,z])=>[(x-q.x)*c-(z-q.z)*s,(x-q.x)*s+(z-q.z)*c],a=into(p),b=into(r);
 let distance=Math.min(...[a,b].map(([x,z])=>Math.hypot(Math.max(0,Math.abs(x)-q.w/2),Math.max(0,Math.abs(z)-q.d/2))));
 for(const i of [-1,1])for(const j of [-1,1])distance=Math.min(distance,segDistance(a,b,[i*q.w/2,j*q.d/2]));
 return distance;
}
function pathAudit(q,paths){
 let min=Infinity,nearest=null;const hits=[];
 for(const r of paths){let closest=Infinity;
  for(let i=1;i<r.points.length;i++)closest=Math.min(closest,clearance(q,r.points[i-1],r.points[i]));
  if(closest<min){min=closest;nearest=r.id;}if(closest<.31)hits.push(r.id);
 }
 return {nearest,gap:n(min),hits};
}
export function audit(lite=true){
 const {counts,blocks}=vehicleSpaceFixture(lite); const rs=routes(), roads=createRoadIndex({recurve:true}).lines.map(q=>({id:q.id,kind:q.kind,points:q.p})), walks=roads.filter(q=>q.kind==='walk'),drives=roads.filter(q=>q.kind==='road');
 const cars=blocks.filter(b=>b.id);
 const list=cars.map(b=>({id:b.id,x:n(b.x),z:n(b.z),w:n(b.w),d:n(b.d),yaw:n(b.yaw),hits:blocking(b,blocks).map(o=>({id:o.id??o.caller.split(' ').slice(0,3).join(' '),at:[n(o.x),n(o.z)],depth:n(-axisGap(b,o))})),routes:pathAudit(b,rs),footways:pathAudit(b,walks),roads:pathAudit(b,drives)}));
 const busHits=new Map();let sampleCount=0;
 for(let s=0;s<busCircuitLength;s+=.125){const f=campusBusPose(s),q={...f,w:busDimensions.width,d:busDimensions.length};
  for(const o of blocking(q,blocks,2.8)){
   const id=o.id??o.caller.split(' ').slice(0,3).join(' '),key=id+' '+n(o.x)+','+n(o.z),p=busHits.get(key)??{id,at:[n(o.x),n(o.z)],reach:[s,s],peak:0,peakAt:s,samples:0};p.reach[1]=s;p.samples++;
   const dep=-axisGap(q,o);if(dep>p.peak){p.peak=n(dep);p.peakAt=s;}busHits.set(key,p);
  }sampleCount++;}
 return {counts,blockCount:blocks.length,walkRoutes:rs.length,footwayCount:walks.length,roadCount:drives.length,list,bus:{sampleCount,length:n(busCircuitLength),hits:[...busHits.values()]}};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)writeFileSync(process.argv[2]??'/tmp/tarumt-vehicle-space.json',JSON.stringify(audit(process.argv[3]!=='full'),null,2));
