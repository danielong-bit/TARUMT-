// Project onto the actual mitered edge polyline, not an offset estimate from
// the centerline. One 4.10 m opening on the approach side of each road.
import {LOT_PLANS} from './official-parking-layout.mjs';
const cache=new WeakMap();
function mouths(q) {
 if(cache.has(q))return cache.get(q);
 const out=[];
 for(const {entry:e} of LOT_PLANS.filter(p=>p.entry.road===q.id)){
   let best=Infinity,r;
   for(const side of [-1,1])for(let i=1;i<q.s.length;i++){
     const a=q.at(q.s[i-1],side*q.half),b=q.at(q.s[i],side*q.half),dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((e.to[0]-a[0])*dx+(e.to[1]-a[1])*dz)/(dx*dx+dz*dz||1)));
     const d=Math.hypot(a[0]+dx*t-e.to[0],a[1]+dz*t-e.to[1]);if(d<best){best=d;r={side,s:q.s[i-1]+t*(q.s[i]-q.s[i-1])};}
   } if(r){/* The Gate 3 spur ends at #354: give its terminal side the complete opening. */r.s=Math.min(q.length-2.05,Math.max(2.05,r.s));out.push(r);}
 }
 cache.set(q,out);return out;
}
export function parkingRoadIntervals(q,side,at,to){const active=mouths(q).filter(m=>m.side===side&&m.s+2.05>at&&m.s-2.05<to);
 if(!active.length)return [[at,to,false]];
 const cuts=[at,to,...active.flatMap(({s})=>[s-2.05,s+2.05]).filter(t=>t>at&&t<to)].sort((a,b)=>a-b);
 return cuts.slice(1).map((b,i)=>[cuts[i],b,active.some(m=>Math.abs((cuts[i]+b)*.5-m.s)<2.050001)]);
}
