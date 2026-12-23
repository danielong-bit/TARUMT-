import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {createRoadIndex} from '../src/campus-packs/campus-road-math.mjs';
import {buildSecondaryGateFrontages,frontageFrame,SECONDARY_GATES} from '../src/campus-packs/secondary-gates.mjs';
import {campusProfile} from '../src/campus-height.mjs';
import {guideArrivals} from '../src/guide-travel.mjs';
import {clearPath,walkBack} from '../scripts/gate-transits.mjs';

const routes=createRoadIndex({recurve:true}),scene=new T.Scene(),colliders=[],signs=[];
buildSecondaryGateFrontages(T,{scene,block:(x,z,w,d,yaw)=>colliders.push({x,z,w,d,yaw}),
 sign:(title,x,y,z,width,height,options)=>{ const q=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({side:T.DoubleSide}));q.rotation.y=options.yaw;q.position.set(x,y,z);scene.add(q);signs.push({title,mesh:q});return q;}},routes);
scene.updateMatrixWorld(true);
const fixture=JSON.parse(readFileSync(new URL('./official-gate-approaches.json',import.meta.url))).walks;
const poses=guideArrivals({gateWayfinding:true});
const ref={4:[98.2743,64.1805],5:[193.1377,-136.4974],6:[63.7344,40.8397]};
const ray=(origin,direction,far,objects)=>new T.Raycaster(origin,direction.normalize(),0,far).intersectObjects(objects,false);
for(const g of SECONDARY_GATES){
 const {f,yaw}=frontageFrame(g,routes),[tx,tz]=f(0,g.v),base=campusProfile(tx,tz),metal=scene.getObjectByName('Pintu '+g.n+' / metal'),
  a=scene.children.find(e=>e.name.startsWith('Pintu '+g.n+' / graded verge')),plates=signs.filter(s=>s.title==='PINTU '+g.n);
 test('Pintu '+g.n+': actual built lintel, off-road booth and raised barrier leave a clear underpass; readable signs on both faces',()=>{
  assert.ok(Math.hypot(tx-ref[g.n][0],tz-ref[g.n][1])<.001);
  const edges=ray(new T.Vector3(tx,base+8,tz),new T.Vector3(0,-1,0),7,[metal]);
  assert.ok(edges.length>0);assert.ok(edges[0].point.y-base>3);
  const [x0,z0]=f(0,g.v-2.3);assert.equal(ray(new T.Vector3(x0,base+1.76,z0),new T.Vector3(Math.sin(yaw),0,Math.cos(yaw)),4.6,[metal]).length,0);
  const foot=metal.userData.frontageFoundations;assert.equal(foot.length,4);for(const {lo,hi,cornerY} of foot)for(const y of cornerY)assert.ok(lo<y&&hi>y);
  assert.equal(plates.length,2);for(const {mesh} of plates){
   const normal=new T.Vector3(0,0,1).applyQuaternion(mesh.quaternion),eye=mesh.position.clone().addScaledVector(normal,1.0);
   const hits=ray(eye,normal.negate(),1.28,[mesh,metal]);assert.equal(hits[0].object,mesh,'cap or sign backing hides lettering');
  }
 });
 test('Pintu '+g.n+': every apron face is grade-following, outside the existing route and within 3cm',()=>{
  const geometry=a.geometry,p=geometry.attributes.position,idx=geometry.index;assert.ok(idx.count>=300);
  for(let i=0;i<idx.count;i+=3){
   const vs=[0,1,2].map(k=>new T.Vector3().fromBufferAttribute(p,idx.getX(i+k)));
   for(const v of vs)assert.ok(!routes.near([v.x,v.z],.014),'apron covers original route');
   const c=vs[0].add(vs[1]).add(vs[2]).divideScalar(3),d=c.y-campusProfile(c.x,c.z);
   assert.ok(d>=-.001&&d<=.03,'rendered apron contact '+d);
  }
 });
 test('Pintu '+g.n+': handoff camera faces the checkpoint and a pedestrian can move in both directions',()=>{
  const p=poses.find(e=>e.key==='gate-'+g.n),dx=tx-p.x,dz=tz-p.z,dist=Math.hypot(dx,dz);
  assert.ok(dist>8&&dist<15);assert.ok((-Math.sin(p.yaw)*dx-Math.cos(p.yaw)*dz)/dist>.96);
  const pts=fixture.find(e=>e.id==='pintu-'+g.n+'-through').points;
  assert.ok(clearPath(pts,colliders).pass);for(const list of [pts,pts.slice().reverse()])assert.ok(walkBack(list,colliders).pass);
 });
}
