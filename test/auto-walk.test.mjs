import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {installCampusRoads} from '../src/campus-packs/campus-roads.mjs';
import {campusGroundHeight,campusProfile,worldV7} from '../src/campus-height.mjs';
import {gradeLegacyScene} from '../src/grade-scene.mjs';
import {gateFooting,gateKerbBase} from '../src/pintu-paving.mjs';
import {roadPlayerBed} from '../src/road-player-bed.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';
import {graph} from '../src/overview/path-data.mjs';
import {follow} from '../src/overview/navigate.mjs';
import {replayAutoWalks} from '../scripts/qa/auto-walk.mjs';

test('Automatic walks clear the Arena rail and north paving seam in both directions',()=>{
 // Build the graded road mesh and collect the very posts and rails emitted for it.
 const scene=new T.Group(),present=new T.Group(),after=new T.Group(),colliders=[];
 const pavement=roadPlayerBed({kerbBase:gateKerbBase(campusProfile)});
 const api={scene,present,after,lite:true,highRelief:true,
  block(x,z,w,d,yaw=0,{minY=-Infinity,maxY=Infinity,gradeAnchor}={}){
   const y=campusProfile(...(gradeAnchor??[x,z]));
   colliders.push({x,z,w,d,yaw,minY:minY+y,maxY:maxY+y});
  }
 };
 installCampusRoads(T,api,{arcade:true,recurveMalinja:true});
 gradeLegacyScene(T,{roots:[scene,present,after],grade:campusProfile,roadPlayerBed:pavement,lite:true,makeGround:false});
 const field=createSupportField({ground:gateFooting(campusGroundHeight),pavement});
 const mover=createVerticalMover({field,colliders,world:worldV7});
 for(const stops of [['gate-6','library'],['dtar','red-bricks']]){
  const arrivals=stops.map(key=>{
   const [x,z]=graph.rows[graph.stops[key]];
   return {key,x,z,supportId:'ground'};
  });
  for(const dt of [.35,.055,1/30,1/60]){
   const {count,failures}=replayAutoWalks(mover,arrivals,dt,stops);
   assert.equal(count,2);
   assert.deepEqual(failures,[],`Blocked at ${dt} seconds per step: ${JSON.stringify(failures)}`);
  }
 }
});

test('A slow render and uneven frames preserve the walking speed, corners and reversals',()=>{
 const mover=createVerticalMover({field:createSupportField()});
 for(const end of [[4,-.4],[0,4]]){
  const route={points:[[0,0],[0,-.4],end]};
  function run(steps){
   const player={},advance=follow(route,mover);
   assert.ok(mover.place(player,{x:0,z:0}));
   let yaw=0;
   for(const dt of steps){
    yaw=advance(player,dt,yaw);
    assert.notEqual(yaw,null);
   }
   return {x:player.x,z:player.z,yaw};
  }
  const reference=run(Array(42).fill(1/120));
  assert.deepEqual(run([.35]),reference);
  assert.deepEqual(run([.004,.005,.2,.1,.01,.031]),reference);
  const {x,z,yaw}=reference;
  assert.ok(Math.abs(.4+Math.hypot(x,z+.4)-3.12*.35)<1e-6);
  assert.ok(end[0]?yaw<-1:Math.abs(yaw)>2);
 }
});

test('A long frame hands control back at an intervening barrier',()=>{
 const mover=createVerticalMover({field:createSupportField(),colliders:[{x:0,z:-.55,w:3,d:.2}]});
 const player={},walk=follow({points:[[0,0],[0,-3]]},mover);
 assert.ok(mover.place(player,{x:0,z:0}));
 assert.equal(walk(player,.35,0),null);
 assert.ok(player.z<0&&player.z>=-.14);
});
