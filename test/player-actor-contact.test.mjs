import test from 'node:test';
import assert from 'node:assert/strict';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';
import {standingActorStepClear,resolveStandingActorStep,physicalCampusActor,campusActorWalkStart} from '../src/player-actor-contact.mjs';
const world={left:-20,right:20,near:-20,far:20},field=createSupportField({ground:()=>0});
const actor={role:'walk',x:0,y:0,z:0};
const p=(x,z,y=0)=>({x,y,z,bodyHeight:1.76,supportId:'ground'});
test('ordinary standing body and queue use swept clearance, while seated stations, other floors and disabled life do not block',()=>{
 for(const role of ['walk','queue'])assert(!standingActorStepClear(p(-1,0),p(1,0),[{...actor,role}],physicalCampusActor));
 assert(standingActorStepClear(p(-1,0),p(1,0),[{...actor,role:'eat'}],physicalCampusActor));
 assert(standingActorStepClear(p(-1,0),p(1,0),[{...actor,y:1.2}],physicalCampusActor));
 assert(standingActorStepClear(p(-1,1),p(1,1),[actor],physicalCampusActor));
 assert.deepEqual(campusActorWalkStart(p(-1,0),[actor]),p(-1,0));
 assert.equal(campusActorWalkStart(p(-1,0),[actor],false),null);
 assert.equal(campusActorWalkStart(p(-1,0),[{...actor,role:'read'}]),null);
});
test('standing body contact permits escape from overlap and tangential movement while denying tunnelling',()=>{
 assert(standingActorStepClear(p(.2,0),p(.9,0),[actor],physicalCampusActor));
 assert(!standingActorStepClear(p(.2,0),p(-.9,0),[actor],physicalCampusActor));
 const mover=createVerticalMover({field,world});
 const before=p(-1,-.8),player={...before};mover.move(player,2,.8);
 assert(resolveStandingActorStep(mover,player,before,[actor],physicalCampusActor));
 assert(standingActorStepClear(before,player,[actor],physicalCampusActor));
 assert(Math.hypot(player.x-before.x,player.z-before.z)>.5);
 assert.equal(player.supportId,'ground');assert(mover.open(player.x,player.y,player.z));
});
test('the live mover, including an extra dynamic obstacle, owns alternate slides',()=>{
 const staticMover=createVerticalMover({field,world});
 const calls=[];
 const liveMover={...staticMover,move(player,dx,dz){calls.push([dx,dz]);if(dx!==0)return;return staticMover.move(player,dx,dz);}};
 const before=p(-1,-.8),player={...before};staticMover.move(player,2,.8);
 assert(resolveStandingActorStep(liveMover,player,before,[actor],physicalCampusActor));
 assert.equal(player.x,before.x);assert(Math.abs(player.z-before.z)>.5);
 assert.equal(calls.length,2);assert(Math.abs(calls[0][0]-2)<1e-9&&calls[0][1]===0&&calls[1][0]===0&&Math.abs(calls[1][1]-.8)<1e-9);
});
