import {bounds,radius} from './motion.mjs';

const EPS=1e-5;
const finite=Number.isFinite;
function rect(raw){
 const {x,z,w,d,yaw=0}=raw;
 if(![x,z,w,d,yaw].every(finite)||w<=0||d<=0)throw Error('Invalid vertical footprint');
 return {...raw,x,z,w,d,yaw,c:Math.cos(yaw),s:Math.sin(yaw)};
}
function local(b,x,z){
 const dx=x-b.x,dz=z-b.z;
 return [b.c*dx-b.s*dz,b.s*dx+b.c*dz];
}
function rectQuery(r,x,z,extra=EPS){
 const [u,v]=local(r,x,z);
 return Math.abs(u)<=r.w*.5+extra&&Math.abs(v)<=r.d*.5+extra;
}
export function createSupportField({ground=()=>0,surfaces=[]}={}){
 if(typeof ground!=='function'||!Array.isArray(surfaces))throw Error('Bad support field');
 const ids=new Set(['ground']);
 const all=surfaces.map(s=>{
  if(typeof s.id!=='string'||!s.id||ids.has(s.id)||!finite(s.y))throw Error('Invalid or duplicate floor ID');
  const slopeX=s.slopeX??0,slopeZ=s.slopeZ??0;
  if(![slopeX,slopeZ].every(finite)||Math.hypot(slopeX,slopeZ)>1.1)throw Error('Invalid floor slope');
  ids.add(s.id);return rect({...s,slopeX,slopeZ,priority:s.priority??0});
 });
 return Object.freeze({
  ids:Object.freeze([...ids]),
  at(x,z){
   if(!finite(x)||!finite(z))return [];
   const list=[],base=ground(x,z);
   if(finite(base))list.push({id:'ground',y:base,priority:-1});
   for(const r of all)if(rectQuery(r,x,z)){
    const y=r.y+r.slopeX*(x-r.x)+r.slopeZ*(z-r.z);
    if(!finite(y))continue;
    // A solid plinth replaces terrain, not independent walkways at the same X/Z.
    if(r.replacesGround===true&&list[0]?.id==='ground')list.shift();
    list.push({id:r.id,y,priority:r.priority,stair:r.stair===true});
   }
   return list;
  },
 });
}
export function createVerticalMover({field,colliders=[],stepUp=.235,stepDown=.255,bodyHeight=1.76,maxIncrement=.10,maxContinuousSlope=.80,world=bounds}={}){
 if(!field||typeof field.at!=='function')throw Error('Missing support field');
 if(![stepUp,stepDown,bodyHeight,maxIncrement,maxContinuousSlope].every(n=>finite(n)&&n>0))throw Error('Invalid movement limit');
 const solids=colliders.map(b=>{
  const r=rect(b),minY=r.minY??-Infinity,maxY=r.maxY??Infinity;
  if(minY>=maxY||Number.isNaN(minY)||Number.isNaN(maxY))throw Error('Malformed collision vertical range');
  return {...r,minY,maxY};
 });
 // Store colliders in deterministic horizontal cells: floor queries avoid scanning whole campus.
 const cell=12,buckets=new Map(),tag=(x,z)=>x+':'+z;
 for(const b of solids){
  const hx=Math.abs(b.c)*b.w*.5+Math.abs(b.s)*b.d*.5+radius,hz=Math.abs(b.s)*b.w*.5+Math.abs(b.c)*b.d*.5+radius;
  for(let i=Math.floor((b.x-hx)/cell);i<=Math.floor((b.x+hx)/cell);i++)for(let j=Math.floor((b.z-hz)/cell);j<=Math.floor((b.z+hz)/cell);j++){
   const k=tag(i,j);if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(b);
  }
 }
 function open(x,y,z,height=bodyHeight){
  if(![x,y,z,height].every(finite)||height<=0||x<world.left+radius||x>world.right-radius||z<world.near+radius||z>world.far-radius)return false;
  const bs=buckets.get(tag(Math.floor(x/cell),Math.floor(z/cell)))??[];
  return !bs.some(b=>{
   if(y>=b.maxY-EPS||y+height<=b.minY+EPS)return false;
   const [u,v]=local(b,x,z);
   return Math.hypot(Math.max(Math.abs(u)-b.w*.5,0),Math.max(Math.abs(v)-b.d*.5,0))<radius;
  });
 }
 const set=(p,x,z,s)=>{p.x=x;p.z=z;p.y=s.y;p.supportId=s.id;};
 const heightOf=(p,h)=>finite(h)&&h>0?h:finite(p.bodyHeight)&&p.bodyHeight>0?p.bodyHeight:bodyHeight;
 function place(p,{x,z,id,y,bodyHeight:height}={}){
  if(!p||!finite(x)||!finite(z)||(y!==undefined&&!finite(y)))return false;
  const candidates=field.at(x,z).filter(s=>id!==undefined?s.id===id:y!==undefined?Math.abs(s.y-y)<.04:s.id==='ground');
  const support=candidates.find(s=>open(x,s.y,z,heightOf(p,height)));
  if(!support||(y!==undefined&&Math.abs(support.y-y)>=.04))return false;
  set(p,x,z,support);return true;
 }
 function advance(p,x,z){
  const distance=Math.hypot(x-p.x,z-p.z);
 const options=field.at(x,z).filter(s=>s.y>=p.y-stepDown-EPS&&s.y<=p.y+stepUp+EPS&&
  (s.id!==p.supportId||Math.abs(s.y-p.y)<=(s.stair?1.1:maxContinuousSlope)*distance+EPS));
  options.sort((a,b)=>b.priority-a.priority || Number(b.id===p.supportId)-Number(a.id===p.supportId) || Math.abs(a.y-p.y)-Math.abs(b.y-p.y) || b.y-a.y);
  const s=options.find(t=>open(x,t.y,z,heightOf(p)));
  if(!s)return false;
  set(p,x,z,s);return true;
 }
 function move(p,dx,dz,_dt){
  if(!p||![p.x,p.z,p.y,dx,dz].every(finite))return p;
  const length=Math.hypot(dx,dz);
  if(length<EPS||length>128)return p;
  const n=Math.ceil(length/maxIncrement),sx=dx/n,sz=dz/n;
  for(let i=0;i<n;i++){
   if(advance(p,p.x+sx,p.z+sz))continue;
   if(Math.abs(sx)>EPS)advance(p,p.x+sx,p.z);
   if(Math.abs(sz)>EPS)advance(p,p.x,p.z+sz);
  }
  return p;
 }
 return Object.freeze({field,open,place,move});
}
