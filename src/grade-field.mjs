const EPS=1e-6;
const finite=Number.isFinite;
const mix=(a,b,x)=>a+(b-a)*x;
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
export const smooth=(q)=>{const t=clamp(q,0,1);return t*t*(3-2*t);};
const rect=(r)=>{
 const {id,x,z,w,d,feather=5,yaw=0}=r;
 if(!id||![x,z,w,d,feather,yaw].every(finite)||w<=0||d<=0||feather<=0)throw Error('Invalid grading region');
 const c=Math.cos(yaw),s=Math.sin(yaw);
 return {...r,c,s,feather,xReach:Math.abs(c)*w*.5+Math.abs(s)*d*.5+feather,zReach:Math.abs(s)*w*.5+Math.abs(c)*d*.5+feather};
};
const beyond=(r,x,z)=>{
 const dx=x-r.x,dz=z-r.z;
 const u=r.c*dx-r.s*dz,v=r.s*dx+r.c*dz;
 return Math.hypot(Math.max(0,Math.abs(u)-r.w/2),Math.max(0,Math.abs(v)-r.d/2));
};
/** Geographic data in a regular game-space grid, no resurvey or interpolation across outside bounds. */
export function createGridHeight({x0,z0,stepX,stepZ,nx,nz,values,outside=0}){
 if(![x0,z0,stepX,stepZ,outside].every(finite)||stepX<=0||stepZ<=0||!Number.isInteger(nx)||!Number.isInteger(nz)||nx<2||nz<2||values.length!==nx*nz||!Array.from(values).every(finite))throw Error('Invalid DEM sample');
 const data=Float32Array.from(values);
 return (x,z)=>{
  const u=(x-x0)/stepX,v=(z-z0)/stepZ;
  if(!finite(u)||!finite(v)||u<0||v<0||u>nx-1||v>nz-1)return outside;
  const i=Math.min(nx-2,Math.floor(u)),j=Math.min(nz-2,Math.floor(v));
  const k=i+j*nx,a=u-i,b=v-j;
  return mix(mix(data[k],data[k+1],a),mix(data[k+nx],data[k+nx+1],a),b);
 };
}
/** Flat buildable pads blend to evidence-based terrain; overlap is explicit priority. */
export function createGradeField({base=()=>0,datum={x:0,z:0},pads=[],edge=null,localCuts=[]}={}){
 if(typeof base!=='function'||![datum.x,datum.z].every(finite))throw Error('Invalid terrain datum');
 const zero=base(datum.x,datum.z);if(!finite(zero))throw Error('Datum outside usable terrain');
 const specs=pads.map(p=>{const r=rect(p);const y=p.y??(base(r.x,r.z)-zero);if(!finite(y))throw Error('Invalid site pad level');return {...r,y};});
 const cuts=localCuts.map(rect);
 if(cuts.some(c=>!(c.delta===null||typeof c.delta==='function'||finite(c.delta))))throw Error('Invalid terrace cut');
 const frame=edge?rect({...edge,id:'outline'}):null;
 if(new Set([...specs,...cuts].map(x=>x.id)).size!==specs.length+cuts.length)throw Error('Duplicate grading region');
 // Grade creation samples more than a million positions. Reject distant
 // build pads once, preserving order and the exact per-pad tests below.
 // End columns include the unbounded tails; no world-size assumption.
 const column=x=>Math.max(0,Math.min(31,Math.floor(x/32)+16));
 const columns=Array.from({length:32},(_,i)=>specs.filter(r=>
  column(r.x-r.xReach)<=i&&column(r.x+r.xReach)>=i));
 function profile(x,z){
  if(!finite(x)||!finite(z))return 0;
  let y=base(x,z)-zero;
  if(!finite(y))y=0;
  if(frame)y*=1-smooth(beyond(frame,x,z)/frame.feather);
  let inside=null,active=0,only=null,blend=0,sum=0,weights=0,peak=0;
  for(const r of columns[column(x)]){
   if(Math.abs(x-r.x)>=r.xReach||Math.abs(z-r.z)>=r.zReach)continue;
   const d=beyond(r,x,z);if(d>=r.feather)continue;
   if(d<EPS){inside=r;continue;}
   const m=1-smooth(d/r.feather),w=m*m/Math.max(d,.0005)**2;
   active++;only=r;blend=m;sum+=r.y*w;weights+=w;peak=Math.max(peak,m);
  }
  if(inside)y=inside.y;
  else if(active===1)y=mix(y,only.y,blend);
  else if(weights>0)y=mix(y,sum/weights,peak);
  return Math.abs(y)<EPS?0:y;
 }
 function footing(x,z){
  let y=profile(x,z);
  for(const r of cuts){
   const d=beyond(r,x,z);
   if(d<r.feather){
    const delta=typeof r.delta==='function'?r.delta(x,z):r.delta;
    if(delta===null&&d<=EPS)return null;
    if(finite(delta))y+=delta*(1-smooth(d/r.feather));
   }
  }
  return y;
 }
 return Object.freeze({profile,footing,padLevel(id){return specs.find(p=>p.id===id)?.y??null;},pads:Object.freeze(specs.map(p=>Object.freeze({...p})))});
}
