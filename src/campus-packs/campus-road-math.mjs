// Fitted centre-lines; all geometry, tread selection and clearance sampling
// share these paths. This file has no DOM/Three dependency.
import {ROAD_NETWORK, ROAD_CROSSINGS, streetPoint} from './campus-road-plan.mjs';
const EPS=1e-5;
export const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
export const dist=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
export const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const turn=(a,b,c)=>Math.atan2((b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]),(b[0]-a[0])*(c[0]-b[0])+(b[1]-a[1])*(c[1]-b[1]));
export function roundCenterline(points,radius=4,outer=0){
 const out=[points[0]];
 const put=q=>{if(dist(out.at(-1),q)>EPS)out.push(q)};
 for(let i=1;i+1<points.length;i++){
  const [a,b,c]=[points[i-1],points[i],points[i+1]];
  const d1=dist(a,b),d2=dist(b,c),bend=turn(a,b,c),v=Math.abs(bend);
  if(Math.min(d1,d2)<EPS||v<.017||radius<=0){put(b);continue}
  // Fitted circular fillet: the supplied radius is not a Bézier control distance.
  // Reject curves that would flip the inside kerb across its own centre.
  const tangent=Math.tan(v*.5),cut=Math.min(0.46*d1,0.46*d2,Math.max(radius,outer+0.32)*tangent);
  const right=mix(b,c,cut/d2),left=mix(b,a,cut/d1);
  const r=cut/tangent,side=Math.sign(bend);
  if(r<outer+.32){put(b);continue;}
  const dx=side*r*(b[1]-a[1])/d1,dz=-side*r*(b[0]-a[0])/d1;
  const n=clamp(Math.ceil(v/.18),3,16);
  put(left);
  for(let k=1;k<n;k++){
   const th=bend*k/n,co=Math.cos(th)-1,si=Math.sin(th);
   put([left[0]+dx*co-dz*si,left[1]+dx*si+dz*co]);
  }
  put(right);
 }
 put(points.at(-1));return out;
}
export function makeCurve(spec){
 const p=roundCenterline(spec.points,spec.round,spec.width/2+(spec.shoulder||0)),s=[0],vec=[];
 for(let i=0;i<p.length-1;i++){
  const len=dist(p[i],p[i+1]),dx=(p[i+1][0]-p[i][0])/len,dz=(p[i+1][1]-p[i][1])/len;
  s.push(s[i]+len);vec.push([dx,dz]);
 }
 const n=p.map((q,i)=>{
  const a=vec[Math.max(0,i-1)],b=vec[Math.min(i,vec.length-1)];
  const f=1/Math.max(.65,1+a[0]*b[0]+a[1]*b[1]);
  return [(a[1]+b[1])*f,-(a[0]+b[0])*f];
 });
 const length=s.at(-1);
 function index(t){
  if(t<=0)return 0;
  let i=0,j=s.length-1;
  while(i+1<j){let m=(i+j)>>>1;if(s[m]<=t)i=m;else j=m}
  return i;
 }
 function at(t,u=0){
  t=clamp(t,0,length);const i=index(t),f=(t-s[i])/(s[i+1]-s[i]);
  const a=p[i],b=p[i+1],c=n[i],d=n[i+1];
  return [a[0]+(b[0]-a[0])*f+(c[0]+(d[0]-c[0])*f)*u,
          a[1]+(b[1]-a[1])*f+(c[1]+(d[1]-c[1])*f)*u];
 }
 function nearest(q){
  let d=Infinity,t=0;
  for(let i=0;i<vec.length;i++){
   const dx=q[0]-p[i][0],dz=q[1]-p[i][1],a=clamp(dx*vec[i][0]+dz*vec[i][1],0,s[i+1]-s[i]);
   const dd=(dx-vec[i][0]*a)**2+(dz-vec[i][1]*a)**2;
   if(dd<d){d=dd;t=s[i]+a}
  }
  return {t,distance:Math.sqrt(d)};
 }
 return {...spec,p,s,n,length,at,nearest,dir:t=>vec[index(t)],half:spec.width/2};
}
const CELL=18;
const key=(u,v)=>u+v*8192;
export function createRoadIndex({recurve=false,includeExisting=true}={}){
 const lines=ROAD_NETWORK.map(q=>{
  if(q.extension&&!recurve)return makeCurve({...q,points:q.points.slice(8),width:9.6});
  return makeCurve(q);
 });
 const byId=new Map(lines.map(q=>[q.id,q]));
 const all=includeExisting?[...lines,makeCurve({id:'existing-jalan-malinja',kind:'road',width:16.15,points:[streetPoint(-91),streetPoint(recurve?38:87)],round:0})]:lines;
 const cells=new Map();
 for(const q of all){
  for(let i=0;i+1<q.p.length;i++){
   const a=q.p[i],b=q.p[i+1],dx=b[0]-a[0],dz=b[1]-a[1];
   const k={q,i,x:a[0],z:a[1],dx,dz,inv:1/(dx*dx+dz*dz)};
   const r=q.half+6.8;
   const l=Math.floor((Math.min(a[0],b[0])-r)/CELL),r0=Math.floor((Math.max(a[0],b[0])+r)/CELL);
   const u=Math.floor((Math.min(a[1],b[1])-r)/CELL),v=Math.floor((Math.max(a[1],b[1])+r)/CELL);
   for(let i=l;i<=r0;i++) for(let j=u;j<=v;j++){
    const code=key(i,j);if(!cells.has(code))cells.set(code,[]);cells.get(code).push(k);
   }
  }
 }
 function near(p,margin=0,skip=null,kind=null){
  const list=cells.get(key(Math.floor(p[0]/CELL),Math.floor(p[1]/CELL)));
  if(!list)return false;
  for(const a of list){
   if(a.q===skip||a.q.id===skip||(kind&&a.q.kind!==kind))continue;
   const dx=p[0]-a.x,dz=p[1]-a.z,t=clamp((dx*a.dx+dz*a.dz)*a.inv,0,1);
   if((dx-a.dx*t)**2+(dz-a.dz*t)**2<(a.q.half+margin)**2)return a.q;
  }
  return false;
 }
 const crossings=ROAD_CROSSINGS.map(c=>{
  const road=byId.get(c.road),{t,distance}=road.nearest(c.at);
  return {...c,road,t,distance,p:road.at(t)};
 });
 function surface(x,z){
  const q=near([x,z],0,null,'road');
  if(q)return 'asphalt';
  if(near([x,z],0,null,'walk'))return 'tile';
  return null;
 }
 return {near,crossings,lines,byId,surface,recurve};
}

