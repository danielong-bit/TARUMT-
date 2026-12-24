import test from 'node:test';
import assert from 'node:assert/strict';
import {campusPlan} from '../src/overview/plan.mjs';
import {districtRoads} from '../src/overview/district.mjs';
import {roundBends} from '../src/overview/approaches.mjs';
import {distanceToLine} from '../src/overview/perimeter.mjs';
import {signalPositions} from '../src/overview/junction.mjs';
import {readDraft,emptyDraft,editGroups} from '../src/overview/draft.mjs';

const plan=campusPlan(),district=districtRoads();
const road=id=>plan.roads.find(r=>r[3]===id)[1];
const approach=['gate1-apron','bus-loop','gate3-spur','library-to-east','qr-north','gate6-dropoff','east-campus'];
test('all seven gate pins and their through axes follow the corresponding approach',()=>{
 for(const {number:n,p:[x,z],bearing:a,id} of plan.gates){
  const pin=plan.places.find(v=>v.arrival===id);
  assert.deepEqual([pin.x,pin.z],[x,z]);
  const pts=roundBends(road(approach[n-1]),6);
  assert.ok(distanceToLine(x,z,pts)<.13,id);
  for(const s of [-1.8,1.8])assert.ok(distanceToLine(x+Math.sin(a)*s,z+Math.cos(a)*s,pts)<.58,id);
 }
});
test('the East Campus car park has two distinct ramp connections and two internal links',()=>{
 const outbound=road('sri-rampai-edge'),inbound=road('east-parking-return');
 for(const [gate,way] of [[outbound.at(-1),608825823],[inbound[0],1095166353]]){
  assert.equal(distanceToLine(...gate,district.find(([id])=>id===way)[2]),0);
 }
 for(const p of [outbound[0],inbound.at(-1)])assert.equal(distanceToLine(...p,road('east-campus')),0);
 for(const id of ['east-parking-link','east-parking-turn']){
  const [u,v]=road(id);
  assert.equal(distanceToLine(...u,outbound),0);
  assert.equal(distanceToLine(...v,inbound),0);
 }
});
test('four junction signal poles stand off the carriageways',()=>{
 const motor=plan.roads.filter(r=>r[0]==='road').map(r=>[r[3],r[2],roundBends(r[1],6)]);
 const poles=signalPositions();
 assert.equal(poles.length,4);
 assert.deepEqual(poles.map(p=>p.lit).sort(),[0,0,2,2]);
 for(const {x,z} of poles)for(const [id,w,pts] of [...motor,...district]){
  assert.ok(distanceToLine(x,z,pts)>w/2+.34,String(id));
 }
});
test('aerial corrections preserve the walking plan and earlier draft indices',()=>{
 const walk=campusPlan({walking:true});
 assert.equal(walk.roads.length,79);
 assert.ok(Math.abs(walk.gates[5].p[0]-63.73)<.1);
 assert.equal(walk.roads.some(r=>r[3]==='east-parking-return'),false);
 const draft=emptyDraft();
 walk.roads.forEach((r,i)=>{
  assert.equal(plan.roads[i][3],r[3]);
  draft.roads[i]={points:r[1],width:r[2]};
 });
 assert.ok(readDraft(draft,plan,editGroups(plan)));
});
test('corner smoothing keeps both connections fixed and leaves control nodes intact',()=>{
 const raw=[[5,0],[5,5],[10,5]],smooth=roundBends(raw);
 assert.deepEqual(smooth[0],raw[0]);assert.deepEqual(smooth.at(-1),raw.at(-1));
 assert.ok(smooth.length>5);
 assert.ok(smooth.every(([x,z])=>x>=5&&x<=10&&z>=0&&z<=5));
 assert.deepEqual(raw,[[5,0],[5,5],[10,5]]);
});
test('the Gate 5 crossing joins both hostel footways and the inside path',()=>{
 const [west,centre,east]=road('hostel-threshold');
 assert.equal(distanceToLine(...west,road('hostel-verge')),0);
 assert.equal(distanceToLine(...centre,road('library-to-east')),0);
 assert.ok(distanceToLine(...east,road('hostel-to-court'))<.1);
 assert.equal(distanceToLine(...road('hostel-verge').at(-1),road('hostel-to-court')),0);
 const north=road('hostel-north');
 assert.equal(distanceToLine(...north[0],road('qr-north')),0);
 assert.equal(distanceToLine(...north.at(-1),road('hostel-to-court')),0);
});
test('the aerial boundary leaves both Sri Rampai connections open',async()=>{
 const T=await import('three');
 const {boundaryMesh}=await import('../src/overview/perimeter.mjs');
 const geometry=new T.PlaneGeometry(1060,704,248,164).rotateX(-Math.PI/2).translate(30,0,0);
 const {mesh}=boundaryMesh(T,{geometry},plan,district);
 const p=mesh.geometry.attributes.position;
 const ramps=district.filter(([id])=>id===608825823||id===1095166353);
 assert.equal(ramps.length,2);
 let checked=0;
 for(let i=0;i<p.count;i+=4){
  const x=(p.getX(i)+p.getX(i+2))/2,z=(p.getZ(i)+p.getZ(i+2))/2;
  if(x<370||z> -95)continue;
  for(const [id,width,pts] of ramps)assert.ok(distanceToLine(x,z,pts)>width/2,String(id));
  checked++;
 }
 assert.ok(checked>30);
 geometry.dispose();mesh.geometry.dispose();mesh.material.dispose();
});
