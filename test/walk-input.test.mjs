import test from 'node:test';
import assert from 'node:assert/strict';
import {walkStick,followPitch,followTilt,touchTurn,dragLook} from '../src/walk-input.mjs';
import {walkPastStudents} from '../src/life-student-yield.mjs';
import {createVerticalMover,createSupportField} from '../src/vertical-motion.mjs';

test('resting thumb and straight steering reject drift, diagonals retain a circular speed limit',()=>{
 const v={};
 walkStick(v,4,3);assert.deepEqual(v,{x:0,y:0});
 walkStick(v,3,-36);assert.equal(v.y,-1);assert.equal(v.x,0);
 walkStick(v,0,21);assert.equal(v.y,.5);
 walkStick(v,-50,50);assert(Math.abs(Math.hypot(v.x,v.y)-1)<1e-6);assert.equal(v.x,-v.y);
});
test('orbit responds on the very first reverse pixel at both stops',()=>{
 const top=followPitch(0,5),bottom=followPitch(0,-5);
 assert(followTilt(followPitch(top,-.0034))<followTilt(top));
 assert(followTilt(followPitch(bottom,.0034))>followTilt(bottom));
 assert(followTilt(followPitch(1.43,-.0034))<.30);
 assert(180*touchTurn(390)>Math.PI/3&&180*touchTurn(390)<Math.PI/2);
 assert(touchTurn(844)<touchTurn(390));
});
const field=createSupportField(),student={role:'walk',x:0,y:0,z:0},open=()=>true;
test('direct approach slides past a walking student, can back out and ignores other floors',()=>{
 const mover=createVerticalMover({field});
 const p={x:0,y:0,z:1.2,supportId:'ground'};
 for(let i=0;i<100;i++){
  walkPastStudents(mover,open,p,0,-.03,1/120,[student]);
  assert(Math.hypot(p.x,p.z)>=.57-1e-6);
 }
 assert(p.z<-.8);
 p.x=0;p.z=.32;
 walkPastStudents(mover,open,p,0,.03,1/120,[student]);assert(p.z>.32);
 walkPastStudents(mover,open,p,0,-.03,1/120,[{...student,y:3}]);assert.equal(p.x,0);
});
test('student sidesteps do not bypass the bus or adjacent wall',()=>{
 const mover=createVerticalMover({field,colliders:[{x:-.36,z:0,w:.08,d:2}]});
 const p={x:0,y:0,z:.575,supportId:'ground'};
 for(let i=0;i<20;i++)walkPastStudents(mover,x=>x<=.02,p,0,-.03,1/120,[student]);
 assert(p.x<=.02&&p.x>=-.011&&p.z>=.57);
});
test('a wall on the preferred side leaves the other side available',()=>{
 const mover=createVerticalMover({field,colliders:[{x:.36,z:0,w:.08,d:2}]});
 const p={x:0,y:0,z:.575,supportId:'ground'};
 walkPastStudents(mover,open,p,0,-.03,1/120,[student]);
 assert(p.x<0&&p.z>=.57);
});

test('camera ignores another thumb and tap jitter, then accepts fine corrections',()=>{
 const drag={id:1,x:0,y:0},samples=[];
 const send=(pointerId,clientX)=>dragLook(drag,{pointerId,clientX,clientY:0,pointerType:'touch'},(...a)=>samples.push(a));
 send(2,80);send(1,2);send(1,4);send(2,32);send(1,3);
 assert.deepEqual(samples,[[4,0,true],[-1,0,true]]);
 const v={};walkStick(v,0,7);assert(v.y>0&&v.y<.01);
 walkStick(v,NaN,3);assert.deepEqual(v,{x:0,y:0});
});

test('resting and waiting students keep their personal space',()=>{
 const mover=createVerticalMover({field});
 for(const role of ['wait','read','eat','phone']){
  const p={x:0,y:0,z:.575,supportId:'ground'};
  walkPastStudents(mover,open,p,0,-.03,1/120,[{...student,role}]);
  assert(Math.hypot(p.x,p.z)>=.57);
 }
});
