import test from 'node:test';
import assert from 'node:assert/strict';
import {MALINJA_YUM} from '../src/malinja-route.mjs';
import {frames,goal,checkpoint,year,restoreRoll,inOrder,canShoot,directions,followPath,storyRoute,frameAligned} from '../src/story.mjs';
const pAt=i=>({x:MALINJA_YUM[i][0],z:MALINJA_YUM[i][1],supportId:i===19?'yum-south':'ground'});

test('Five photographs sit in order on the existing collision-tested walk',()=>{
 assert.deepEqual(frames.map(f=>f.at),[1,6,8,11,13]);
 assert.deepEqual(frames.map(f=>f.place),['Gate 2','Bus 5','The courts','Block C','West stairs']);
 assert.deepEqual(frames.map(f=>f.time).sort(),['07:10','09:45','12:10','15:35','18:05']);
 assert.deepEqual(frames.map(f=>goal(frames.indexOf(f)).place),['Gate 2','Bus 5','The courts','Block C','West stairs']);
 assert.equal(goal(5).place,'Yum Yum');
 assert.equal(checkpoint(0),0);assert.equal(checkpoint(5),13);
 assert(frames.every(f=>f.bird.every(n=>n>10&&n<90)));
 assert.deepEqual(frames.map(f=>year(f.era)),[2026,2126,2026,2126,2026]);
});

test('A frame requires both its matching era and its exact walk support',()=>{
 for(const f of frames){
  assert.equal(canShoot(f.at===1?0:frames.indexOf(f),pAt(f.at),f.era),true);
  assert.equal(canShoot(frames.indexOf(f),pAt(f.at),1-f.era),false);
 }
 assert.equal(canShoot(5,pAt(19),1),true);
 assert.equal(canShoot(5,{...pAt(19),supportId:'ground'},1),false);
 assert.equal(canShoot(2,{x:0,z:0,supportId:'ground'},0),false);
});

test('Chronology solves the contact-sheet puzzle without trusting a stored answer',()=>{
 const indices=frames.map((_,i)=>i),chronological=indices.sort((a,b)=>frames[a].time.localeCompare(frames[b].time));
 assert.deepEqual(chronological,[2,4,0,3,1]);
 assert(inOrder(chronological));assert(!inOrder([0,1,2,3,4]));
 assert(!inOrder([2,4,0,3,1,0]));assert(!inOrder([2,4,0,3,99]));
});

test('Progress restoration is bounded and only preserves two known endings',()=>{
 assert.deepEqual(restoreRoll('bad'),{count:0,started:false,ending:null,unlocked:[]});
 assert.equal(restoreRoll('{"count":9000,"started":true}').count,0);
 assert.deepEqual(restoreRoll('{"count":5,"started":true,"ending":"made-up","unlocked":["send","fake"]}'),
  {count:5,started:true,ending:null,unlocked:['send']});
 assert.deepEqual(restoreRoll('{"count":5,"started":true,"ending":"send","unlocked":[]}'),
  {count:5,started:true,ending:'send',unlocked:['send'],developed:true});
});

test('Off-route bearing returns to the checkpoint rather than the next destination',()=>{
 const d=directions(2,{x:-120,z:130},.4);
 assert.equal(d.leg,checkpoint(2));assert(d.gap>20);assert(d.angle<Math.PI&&d.angle>-Math.PI);
 const p={...pAt(0)},move=(o,dx,dz)=>{o.x+=dx;o.z+=dz;};
 const step=followPath(0,p,move);
 for(let i=0;i<20;i++)step(.1);
 assert(Math.hypot(p.x-MALINJA_YUM[1][0],p.z-MALINJA_YUM[1][1])<1e-8);
 assert.equal(followPath(5,{...pAt(19)},move)(.1),null);
});

test('Final exposure is inside the hall and needs a matched camera',()=>{
 const [x,z]=storyRoute.at(-1);
 assert(!canShoot(6,pAt(19),1));
 assert(canShoot(6,{x,z,supportId:'yum-hall'},1));
 assert(!canShoot(6,{x,z,supportId:'ground'},1));
 assert.equal(checkpoint(6),19);
 assert(frameAligned(0)&&frameAligned(-2)&&!frameAligned(3)&&!frameAligned(NaN));
});
