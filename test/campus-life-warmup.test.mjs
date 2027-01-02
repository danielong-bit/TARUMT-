import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {installCampusLife} from '../src/campus-life.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';

async function students(t,{lite=false,reduce=false,allow=true}={}){
 const saved={document:globalThis.document,requestIdleCallback:globalThis.requestIdleCallback,cancelIdleCallback:globalThis.cancelIdleCallback};
 const pending=new Map();
 let serial=0,clones=0,cleared=0,quiet=allow;
 globalThis.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})};
 globalThis.requestIdleCallback=fn=>{pending.set(++serial,fn);return serial;};
 globalThis.cancelIdleCallback=id=>pending.delete(id);
 let restored=false;
 function restore(){
  if(restored)return;
  restored=true;
  for(const [k,v] of Object.entries(saved))if(v===undefined)delete globalThis[k];else globalThis[k]=v;
 }
 t.after(restore);
 const mover=createVerticalMover({field:createSupportField({ground:()=>0}),world:{left:-400,right:800,near:-500,far:600}});
 const walk=new T.AnimationClip('walk',1,[]);
 const template={originalHeight:1.65,stride:1.5,walk,dispose(){},instantiate(){
  clones++;
  const pivot=new T.Group(),wrapper=new T.Group(),mixer=new T.AnimationMixer(pivot);
  wrapper.add(pivot);
  return {wrapper,pivot,mixer,action:mixer.clipAction(walk),clear(){cleared++;}};
 }};
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(65,16/9,.05,500);
 const life=installCampusLife(T,scene,{mover,lite,reduce,loadStudent:async()=>template,canWarm:()=>quiet});
 await life.ready;
 return {
  setQuiet(on){quiet=on;},
  pending:()=>pending.size,clones:()=>life.stats().allocatedRigs,
  idle(ms=12){
   assert.equal(pending.size,1);
   const [id,fn]=pending.entries().next().value;pending.delete(id);fn({timeRemaining:()=>ms});
  },
  frame(i,d=0,hour=14){
   const p={x:-11.171889-Math.sin(.479)*d,y:0,z:76.554763-Math.cos(.479)*d};
   camera.position.set(p.x,1.64,p.z);camera.rotation.y=.479;camera.updateMatrixWorld();
   life.tick(i/60,1/60,p,camera,0,{hour,interactionAllowed:true,walking:d>0});
   return life.stats().visibleActors;
  },
  dispose(){life.dispose();restore();assert.equal(pending.size,0);assert.equal(cleared,clones);}
 };
}

test('two detached idle rigs eliminate the Gate 1 sprint clones with the same actors on each frame',async t=>{
 const run=async allow=>{
  const sim=await students(t,{allow}),timeline=[];
  for(let i=0;i<90;i++){
   sim.frame(i);
   if(sim.pending())sim.idle();
  }
  const initial=sim.clones();
  for(let i=0;i<450;i++){
   timeline.push(sim.frame(90+i,(i+1)/12));
   assert.equal(sim.pending(),0);
  }
  const total=sim.clones();sim.dispose();
  return {initial,total,timeline};
 };
 const before=await run(false),after=await run(true);
 assert.deepEqual(after.timeline,before.timeline);
 assert.ok(after.timeline.some(frame=>frame.some(a=>a.model==='Student'&&a.moving)));
 assert.ok(after.timeline.some(frame=>frame.some(a=>a.model==='Yuri'&&a.moving)));
 for(const frame of after.timeline){
  assert.ok(frame.filter(a=>a.location.startsWith('Gate 1')&&a.model==='Yuri').length<=1);
  for(const a of frame)if(a.model==='Student')assert.equal(a.storyId,undefined);
 }
 assert.equal(before.total-before.initial,2);
 assert.equal(after.total,after.initial);
 assert.equal(after.total,before.total);
});

test('rig warmup rechecks input and time remaining, cancels on disposal and stays off in lighter modes',async t=>{
 for(const [opts,hour] of [[{lite:true},14],[{reduce:true},14],[{},3]]){
  const sim=await students(t,opts);
  sim.frame(60,0,hour);assert.equal(sim.pending(),0);
  sim.dispose();
 }
 const sim=await students(t);
 sim.frame(60);const initial=sim.clones();
 sim.setQuiet(false);sim.idle();assert.equal(sim.clones(),initial);
 sim.setQuiet(true);sim.frame(90);sim.idle(2);assert.equal(sim.clones(),initial);
 sim.frame(120);sim.frame(121,.1);sim.idle();assert.equal(sim.clones(),initial);
 sim.frame(150);sim.idle();assert.equal(sim.clones(),initial+1);
 sim.frame(180);assert.equal(sim.pending(),1);sim.dispose();
});
