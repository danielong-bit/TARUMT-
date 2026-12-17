import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {gateAssembly,gateAngle,gateCenter,gatePoint,gateEntranceSpawn,gateEntranceYaw} from '../src/gate-alignment.mjs';
import {buildWorld} from '../src/world.mjs';
import {buildArena} from '../src/arena.mjs';
import {buildStreet} from '../src/street.mjs';
import {buildGate} from '../src/gate.mjs';
import {openAt,moveOnGrid} from '../src/motion.mjs';
import {gradeLegacyScene} from '../src/grade-scene.mjs';
import {campusGroundHeight,campusProfile,worldV7} from '../src/campus-height.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';
import {buildGateBusStop,publicGateStop,publicGateWalk as walk,publicGateWalkPoint} from '../src/gate-bus-stop.mjs';
import {createRoadIndex} from '../src/campus-packs/campus-road-math.mjs';

test('rotating physical gate lanes retains walkability with oriented collision',()=>{
 const scene=new T.Group(), present=new T.Group(), after=new T.Group(), blocks=[];
 const m=new T.MeshStandardMaterial(), shape=new T.BoxGeometry();
 const noop=()=>{};
 const api={scene,present,after,flat:noop,box:(x,y,z)=>{const o=new T.Mesh(shape,m);o.position.set(x,y,z);scene.add(o);return o;},mat:()=>m,block:(x,z,w,d,yaw)=>blocks.push({x,z,w,d,yaw}),sign:noop,canvasMat:()=>m,rng:()=>.43};
 gateAssembly(T,api,...gateCenter,buildGate,buildStreet);
 for(const x of [-23.5,-14.55]){
  const first=gatePoint(x,80), last=gatePoint(x,46);
  const player={x:first[0],z:first[1]};
  moveOnGrid(player,last[0]-first[0],last[1]-first[1],blocks);
  assert.ok(Math.hypot(player.x-last[0],player.z-last[1])<.002);
 }
 // Same physical checks as street-v3, after applying the gate OBB rotation.
 assert.equal(openAt(...gatePoint(-39.84,58.88),blocks),true);
 assert.equal(openAt(...gatePoint(-44.16,63.97),blocks),false);
 assert.equal(openAt(...gatePoint(-44.79,53.13),blocks),false);
 assert.equal(openAt(...gatePoint(-3.39,58.98),blocks),false);
 const obb={x:0,z:0,w:4,d:1,yaw:Math.PI*.25};
 assert.equal(openAt(1.25,1.25,[obb]),true);
 assert.equal(openAt(1.25,-1.25,[obb]),false);
 assert.ok(blocks.every(b=>b.yaw===gateAngle));
});

test('Gate 1 transverse asphalt stays above its terrain through both bends and the entry mouth',()=>{
 const local=(u,v)=>gatePoint(gateCenter[0]+u,gateCenter[1]+v);
 for(const lite of [true,false]){
  const scene=new T.Group(),present=new T.Group(),after=new T.Group(),noop=()=>{};
  const shape=new T.BoxGeometry(),mat=(name,color)=>new T.MeshStandardMaterial({name,color});
  const api={scene,present,after,lite,flat:noop,mat,block:noop,sign:noop,canvasMat:mat,rng:()=>.43,
   box(x,y,z,w,h,d,m,yaw=0){const o=new T.Mesh(shape,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=yaw;scene.add(o);return o;}};
  gateAssembly(T,api,...gateCenter,noop,buildStreet);
  gradeLegacyScene(T,{roots:[scene,present,after],grade:campusProfile,lite,makeGround:false});
  const road=scene.getObjectByName('Gate 1 / transverse street asphalt');
  assert(road?.isMesh);assert(road.geometry.index.count/3<3500);
  scene.updateMatrixWorld(true);
  const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,10);
  const hit=(u,v)=>{
   const [x,z]=local(u,v),grade=campusProfile(x,z);
   ray.ray.origin.set(x,grade+5,z);
   return [ray.intersectObject(road,false)[0]?.point.y,grade];
  };
  const check=(u,v)=>{
   const [y,grade]=hit(u,v);
   assert(Number.isFinite(y)&&Math.abs(y-grade-.076)<.012,'buried asphalt at '+[u,v,y,grade]);
  };
  for(const p of [[0,24],[0,30],[0,32],[20,30],[-20,30],[-20,33],[-67.19,28.3156]])check(...p);
  for(const u of [-84,-67,-49,-30,-13.9-.004,-13.9+.004,0,13.9-.004,13.9+.004,20,35])
   for(const v of [21,23,25,27,29,30.9])check(u,v);
  assert.equal(hit(20,32)[0],undefined,'do not extend the old far kerb');
 }
});

test('KL162 follows the circled BAS bay, with a connected Arena-side footway',()=>{
 const local=(u,v)=>gatePoint(gateCenter[0]+u,gateCenter[1]+v);
 const roads=createRoadIndex({recurve:true}),q=roads.byId.get('malinja-bend');
 const stop=publicGateStop,t=stop.station;
 assert.equal(stop.ref,'KL162');
 assert.ok(t>stop.start&&t<stop.end);
 const centre=publicGateWalkPoint(q,t),oldRoof=local(43,12.32);
 assert.ok(Math.hypot(centre[0]-oldRoof[0],centre[1]-oldRoof[1])>15);
 assert.ok(roads.near(centre,0,null,'road')===false,'stop sits off the road');
 for(const lite of [true,false]){
  const scene=new T.Group(),present=new T.Group(),after=new T.Group(),blocks=[],noop=()=>{};
  const shape=new T.BoxGeometry(),mat=(name,color)=>new T.MeshStandardMaterial({name,color});
  const api={scene,present,after,lite,flat:noop,mat,sign:noop,canvasMat:mat,rng:()=>.43,
   block:(x,z,w,d,yaw)=>blocks.push({x,z,w,d,yaw}),
   box(x,y,z,w,h,d,m,yaw=0){const o=new T.Mesh(shape,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=yaw;scene.add(o);return o;}};
  gateAssembly(T,api,...gateCenter,noop,buildStreet);
  buildGateBusStop(T,api,q);
  gradeLegacyScene(T,{roots:[scene,present,after],grade:campusProfile,lite,makeGround:false});
  const footway=scene.getObjectByName('Gate 1 / KL162 footway and waiting apron');
  assert(footway?.isMesh);
  scene.updateMatrixWorld(true);
  const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,2);
  const bench=scene.children.find(o=>o.material?.name==='KL162 bench');
  const legs=scene.children.filter(o=>o.material?.name==='KL162 galvanised frame'&&
   o.position.y<bench.position.y&&Math.hypot(o.position.x-bench.position.x,o.position.z-bench.position.z)<.9);
  assert.equal(legs.length,2);
  for(const leg of legs)for(const x of [-.5,.5])for(const z of [-.5,.5]){
   const base=leg.localToWorld(new T.Vector3(x,-.5,z));
   ray.ray.origin.copy(base);ray.ray.origin.y++;
   assert(ray.intersectObject(footway,false)[0]?.point.y>=base.y,'floating KL162 bench leg');
   const crown=bench.worldToLocal(leg.localToWorld(new T.Vector3(x,.5,z)));
   assert(Math.max(Math.abs(crown.x),Math.abs(crown.y),Math.abs(crown.z))<=.5,'KL162 leg must meet seat without protruding');
  }
  for(let i=0;i<=560;i++)for(const offset of [-.88,0,.88]){
   const s=Math.max(.004,Math.min(27.996,.05*i)),[x,z]=publicGateWalkPoint(q,s,offset),h=campusProfile(x,z);
   ray.ray.origin.set(x,h+1,z);
   const hit=ray.intersectObject(footway,false)[0];
   assert(hit&&Math.abs(hit.point.y-h-walk.top)<.012,'bus-stop seam or missing surface '+[s,offset,hit?.point.y,h]);
  }
  const mover=createVerticalMover({field:createSupportField({ground:campusGroundHeight}),colliders:blocks,world:worldV7});
  function check(trace){
   const p={bodyHeight:1.76};
   assert(mover.place(p,{x:trace[0][0],z:trace[0][1],id:'ground'}));
   for(const route of [trace,[...trace].reverse()])for(let i=1;i<route.length;i++){
    const [x,z]=route[i-1],[nx,nz]=route[i],n=Math.ceil(Math.hypot(nx-x,nz-z)/.065);
    for(let j=1;j<=n;j++){
     const u=x+(nx-x)*j/n,v=z+(nz-z)*j/n;
     mover.move(p,u-p.x,v-p.z);
     assert(Math.hypot(p.x-u,p.z-v)<.0001&&p.supportId==='ground','Gate 1–KL162 blocked near '+[u,v]);
    }
   }
  }
  for(const off of [-.42,0,.42]){
   const samples=Array.from({length:141},(_,i)=>publicGateWalkPoint(q,i*.2,off));
   check([local(36,14.68-.045*36-off),...samples]);
  }
  check([gateEntranceSpawn,local(10,19),local(16,13.96),local(36,13.06),
   ...Array.from({length:97},(_,i)=>publicGateWalkPoint(q,i*.2))]);
  const [bx,bz]=q.at(t,walk.offset+1.46);
  assert(!mover.place({},{x:bx,z:bz,id:'ground'}),'bench is solid');
  assert(mover.place({},{x:oldRoof[0],z:oldRoof[1],id:'ground'}),'previous stop has no phantom blocker');
 }
});

test('both rotated entrance lanes link through the full campus scene',()=>{
 const scene=new T.Group(), present=new T.Group(), after=new T.Group(), blocks=[], shape=new T.BoxGeometry();
 const m=new T.MeshStandardMaterial(),noop=()=>{};
 const api={scene,present,after,flat:noop,box:(x,y,z)=>{const o=new T.Mesh(shape,m);o.position.set(x,y,z);scene.add(o);return o;},
 mat:()=>m,block:(x,z,w,d,yaw)=>blocks.push({x,z,w,d,yaw}),sign:noop,canvasMat:()=>m,rng:()=>.43};
 buildWorld(T,api);buildArena(T,api);
 for(const yaw of [gateEntranceYaw-.02,gateEntranceYaw,gateEntranceYaw+.02]){
  const player={x:gateEntranceSpawn[0],z:gateEntranceSpawn[1]},start={...player};
  const dx=-Math.sin(yaw)*38,dz=-Math.cos(yaw)*38;
  moveOnGrid(player,dx,dz,blocks);
  assert(Math.hypot(player.x-start.x-dx,player.z-start.z-dz)<.12,'open entry tolerates an imperfect straight line from default spawn');
 }
 for(const x of [-23.5,-14.55]){
  for(let z=46;z<=80;z+=.12){
    const pt=gatePoint(x,z);assert.ok(openAt(...pt,blocks),'rotated drive is blocked at '+x+', '+z+' → '+pt.join(','));
  }
 }
});
