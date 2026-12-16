import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {gateAssembly,gateAngle,gateCenter,gatePoint,gateEntranceSpawn,gateEntranceYaw} from '../src/gate-alignment.mjs';
import {buildWorld} from '../src/world.mjs';
import {buildArena} from '../src/arena.mjs';
import {buildStreet} from '../src/street.mjs';
import {buildGate} from '../src/gate.mjs';
import {openAt,moveOnGrid} from '../src/motion.mjs';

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
