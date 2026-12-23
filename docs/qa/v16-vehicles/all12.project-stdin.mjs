import {vehicleSpaceFixture} from './scripts/qa/vehicle-space-fixture.mjs';
import {OFFICIAL_PARKING,parkingContains} from './src/campus-packs/official-parking.mjs';
import {mapRoad} from './src/campus-packs/campus-road-plan.mjs';
import {campusBusPose,busCircuitLength,busDimensions} from './src/life-campus-bus.mjs';
const orient=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),cross=(a,b,c,d)=>orient(a,b,c)*orient(a,b,d)<0&&orient(c,d,a)*orient(c,d,b)<0;
const body=b=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[b.x+i*b.w/2*Math.cos(b.yaw)+j*b.d/2*Math.sin(b.yaw),b.z-i*b.w/2*Math.sin(b.yaw)+j*b.d/2*Math.cos(b.yaw)]);
const segD=(a,b,p)=>{const x=b[0]-a[0],y=b[1]-a[1],t=Math.min(1,Math.max(0,((p[0]-a[0])*x+(p[1]-a[1])*y)/(x*x+y*y||1)));return Math.hypot(a[0]+t*x-p[0],a[1]+t*y-p[1]);};
function dist(p,r){if(p.some(pt=>parkingContains(r,...pt))||r.some(pt=>parkingContains(p,...pt))||p.some((pt,i)=>r.some((a,j)=>cross(pt,p[(i+1)%p.length],a,r[(j+1)%r.length]))))return 0;return Math.min(...p.flatMap((a,i)=>r.flatMap((b,j)=>[segD(a,p[(i+1)%p.length],b),segD(b,r[(j+1)%r.length],a)])));}
const cars=vehicleSpaceFixture(true).blocks.filter(v=>v.group),bus=[];for(let d=0;d<busCircuitLength;d+=.125){const b=campusBusPose(d);bus.push({rect:body({...b,w:busDimensions.width,d:busDimensions.length}),d,x:b.x,z:b.z});}
const data=OFFICIAL_PARKING.filter(q=>q.handling==='registered').map(q=>{
 const seq=q.sourceSeq,p=q.polygon;
 const staticHits=cars.map(v=>({id:v.id,distance:dist(p,body(v)),x:v.x,z:v.z})).sort((a,b)=>a.distance-b.distance);
 const moving=bus.map(b=>({circumferenceAt:b.d,edgeGap:dist(p,b.rect),x:b.x,z:b.z})).sort((a,b)=>a.edgeGap-b.edgeGap);
 return {seq,name:q.name,polygon:p,holes:q.holes,parkedChecked:cars.length,parkedIntersecting:staticHits.filter(x=>x.distance===0),nearestParked:staticHits[0],shuttlePoses:bus.length,shuttleIntersecting:moving.filter(q=>q.edgeGap===0).length,nearestBus:moving[0]};
});if(data.length!==12||data.some(r=>r.parkedIntersecting.length||r.shuttleIntersecting))throw new Error(JSON.stringify(data));console.log(JSON.stringify(data,null,2));
