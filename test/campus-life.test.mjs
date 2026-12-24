import test from 'node:test';
import assert from 'node:assert/strict';
import { campusLifeRoutes, preflightLifeRoute,sampleLifeRoute,lifeRouteClock } from '../src/campus-life.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';
const world={left:-100,right:100,near:-100,far:100};
test('campus life uses multiple distinct campus zones, not an isolated showcase',()=>{
 assert(campusLifeRoutes.length>=18);
 assert(campusLifeRoutes.some(([n])=>n.includes('East Campus')));
 assert(campusLifeRoutes.some(([n])=>n.includes('Gate 1')));
});
test('route preflight follows real support grade and rejects solid obstructions',()=>{
 const field=createSupportField({ground:(x,z)=>x*.14});
 const clear=createVerticalMover({field,world}), blocked=createVerticalMover({field,world,colliders:[{x:3,z:0,w:1,d:2}]});
 const route=preflightLifeRoute([[0,0],[6,0]],clear);assert(route);
 assert(Math.abs(sampleLifeRoute(route,3).y-.42)<1e-6);
 assert.equal(preflightLifeRoute([[0,0],[6,0]],blocked),null);
});
test('walk cycles pause at both ends and reverse rather than teleport',()=>{
 const states=[0,4,5,6,10.5,11.61].map(t=>lifeRouteClock(4,t,1));
 assert.equal(states[0].s,0);
 assert.equal(states[1].moving,false);assert.equal(states[2].s,4);
 assert.equal(states[3].dir,-1);assert(states[3].s<4);
 assert.equal(states[4].moving,false);
 assert(states[5].s<.02);
});
test('authored walk removes only horizontal root translation, not bone motion',async()=>{
 const T=await import('three');
 const {inPlaceWalk,directionYaw,easeTurn}=await import('../src/life-student-model.mjs');
 const c=new T.AnimationClip('Walk',1,[
  new T.VectorKeyframeTrack('root_ground.position',[0,1],[0,.1,0,0,.2,1.5]),
  new T.VectorKeyframeTrack('root_hips.position',[0,1],[0,1,0,0,1.1,0])]);
 const {walk,stride}=inPlaceWalk(c);
 assert.equal(stride,1.5);assert.deepEqual([...walk.tracks[0].values].filter((_,i)=>i%3!==1),[0,0,0,0]);
 assert.deepEqual([...walk.tracks[1].values],[...c.tracks[1].values]);assert.equal(c.tracks[0].values[5],1.5);
 assert.equal(directionYaw(1,0),Math.PI/2);assert.equal(directionYaw(0,1),0);
 assert(Math.abs(easeTurn(3.12,-3.12,.1)-3.12)<.05);
});
test('an approaching player does not hide students, and yielding uses legal support',async()=>{
 const {chooseYieldStep,rejoinYield,studentProximity,AVOID_RADIUS}=await import('../src/life-student-yield.mjs');
 assert.equal(studentProximity(0,.1,35),true);
 assert.equal(studentProximity(1,.1,35),true);
 assert.equal(studentProximity(36,.1,35),false);
 const field=createSupportField({ground:(x,z)=>x*.08});
 const mover=createVerticalMover({field,world,colliders:[{x:1,z:0,w:.3,d:1.5}]});
 const player={x:-.3,y:-.024,z:0};
 const base={x:0,y:0,z:0,dx:0,dz:1,bodyHeight:1.76};let feet={...base};
 assert(mover.place(feet,{x:0,z:0,y:0}));
 for(let i=0;i<80;i++)feet=chooseYieldStep(mover,feet,base,player,.04);
 assert(Math.hypot(feet.x,feet.z)<=AVOID_RADIUS+.001);
 assert(Math.hypot(feet.x-player.x,feet.z-player.z)>.65);
 assert(mover.open(feet.x,feet.y,feet.z));
 let complete=false;
 for(let i=0;i<120;i++){const next=rejoinYield(mover,feet,base,.04);feet=next.feet;if(next.complete){complete=true;break;}}
 assert(complete);assert(Math.hypot(feet.x,feet.z)<.025);
});

test('ordinary walkers ease into and out of stops, and prepare their turn while stationary',async()=>{
 const {naturalLifeRouteClock}=await import('../src/campus-life.mjs');
 const at=t=>naturalLifeRouteClock(10,t,1);
 assert.equal(at(0).pace,0);assert(at(.15).pace>0&&at(.15).pace<at(2).pace);
 assert(at(9.85).pace<at(2).pace);assert.equal(at(10).s,10);assert.equal(at(10).pace,0);
 assert(at(10.9).turn>0);assert.equal(at(11.79).turn,1);
 assert.equal(at(11.8).dir,-1);assert(at(11.8).pace<.001);assert(at(11.95).s<10);
 for(let t=.01;t<23.6;t+=.01)assert(Math.abs(at(t).s-at(t-.01).s)<.014);
});
