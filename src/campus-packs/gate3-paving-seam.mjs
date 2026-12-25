// At Gate 3 the route registration deliberately shares the spur with the
// Red Bricks footway. Rendering both caps through that shared stretch makes
// light paver triangles and slab joints cut through asphalt after independent
// relief tessellation (their nominal separation is only 6–11 mm).
// Subtract the *existing* drive-cap polygons from the footway render only.
// Keep both route centerlines, the motor surface, all verge paving, the
// eventual split to Red Bricks, and the shared ground/collision datum.
const EPS=1e-8;
const cross=(a,b,p)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
const area=points=>points.reduce((a,p,i)=>a+cross(points[0],p,points[(i+1)%points.length]),0);
const bounds=points=>[Math.min(...points.map(p=>p[0])),Math.min(...points.map(p=>p[1])),Math.max(...points.map(p=>p[0])),Math.max(...points.map(p=>p[1]))];
const overlaps=(a,b)=>a[0]<=b[2]+EPS&&a[2]+EPS>=b[0]&&a[1]<=b[3]+EPS&&a[3]+EPS>=b[1];
function clean(points){
 const p=points.filter((q,i)=>{const n=points[(i+1)%points.length];return Math.hypot(n[0]-q[0],n[1]-q[1])>EPS;});
 let changed=true;
 while(changed&&p.length>3){
  changed=false;
  for(let i=0;i<p.length;i++){
   if(Math.abs(cross(p[(i+p.length-1)%p.length],p[i],p[(i+1)%p.length]))>EPS)continue;
   p.splice(i,1);changed=true;break;
  }
 }
 return p.length>=3&&Math.abs(area(p))>EPS?p:[];
}
function split(points,a,b,sign){
 const inside=[],outside=[];
 for(let i=0;i<points.length;i++){
  const p=points[i],q=points[(i+1)%points.length],rawD=cross(a,b,p)*sign,rawE=cross(a,b,q)*sign,d=Math.abs(rawD)<EPS?0:rawD,e=Math.abs(rawE)<EPS?0:rawE,di=d>=0,ei=e>=0;
  (di?inside:outside).push(p);
  if(di===ei)continue;
  const t=d/(d-e),at=[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
  inside.push(at);outside.push(at);
 }
 return [clean(inside),clean(outside)];
}
function omitConvex(points,polygon){
 const sign=Math.sign(area(polygon)),parts=[];
 let remaining=points;
 for(let i=0;i<polygon.length&&remaining.length;i++){
  const [inside,outside]=split(remaining,polygon[i],polygon[(i+1)%polygon.length],sign);
  if(outside.length)parts.push(outside);
  remaining=inside;
 }
 return parts;
}
export function gate3RoadQuads(road){
 const quads=[];
 for(let i=0;i<road.s.length-1;i++){
  const a=road.s[i],b=road.s[i+1],polygon=[road.at(a,-road.half),road.at(b,-road.half),road.at(b,road.half),road.at(a,road.half)];
  // This is the same polygon order as surfacePath's carriageway span.
  // Reject a concave span rather than silently clipping beyond its cap.
  const sign=Math.sign(area(polygon));
  if(!sign||polygon.some((p,i)=>cross(p,polygon[(i+1)%4],polygon[(i+2)%4])*sign<-EPS))throw Error('Invalid Gate 3 road cap');
  quads.push({polygon,bounds:bounds(polygon)});
 }
 return quads;
}
export function subtractGate3Road(points,quads){
 let parts=[points];
 const box=bounds(points);
 for(const q of quads){
  if(!overlaps(box,q.bounds))continue;
  parts=parts.flatMap(p=>overlaps(bounds(p),q.bounds)?omitConvex(p,q.polygon):[p]);
  if(!parts.length)break;
 }
 return parts;
}
export function gate3FootwayWriter(w,road){
 const quads=gate3RoadQuads(road);
 function top(points,...args){
  for(const p of subtractGate3Road(points,quads))w.top(p,...args);
 }
 function line(A,B,width,y,color,mode=0,factor=1){
  const len=Math.hypot(B[0]-A[0],B[1]-A[1]);if(len<1e-4)return;
  const dx=(B[1]-A[1])*width*.5/len,dz=(A[0]-B[0])*width*.5/len;
  top([[A[0]-dx,A[1]-dz],[B[0]-dx,B[1]-dz],[B[0]+dx,B[1]+dz],[A[0]+dx,A[1]+dz]],y,color,mode,factor);
 }
 return {...w,top,line};
}
