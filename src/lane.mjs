// Arc length keeps the speed independent of how densely a bend was sampled.
export function lane(points){
 const segments=[];
 let length=0;
 for(let i=1;i<points.length;i++){
  const [x,z]=points[i-1],dx=points[i][0]-x,dz=points[i][1]-z,n=Math.hypot(dx,dz);
  if(n<.001)continue;
  segments.push({x,z,dx:dx/n,dz:dz/n,start:length});
  length+=n;
 }
 if(!length)return null;
 function point(s){
  let a=0,b=segments.length;
  while(b-a>1){
   const i=(a+b)>>1;
   if(segments[i].start>s)b=i;else a=i;
  }
  const p=segments[a],t=Math.max(0,Math.min(length,s))-p.start;
  return [p.x+p.dx*t,p.z+p.dz*t];
 }
 function at(s,offset=0,span=1.3){
  const [x,z]=point(s),[a,b]=point(s-span),[c,d]=point(s+span);
  const n=Math.hypot(c-a,d-b)||1,dx=(c-a)/n,dz=(d-b)/n;
  return {x:x+dz*offset,z:z-dx*offset,dx,dz};
 }
 return {at,length};
}
