import test from 'node:test';
import assert from 'node:assert/strict';
import {afterPaint,buildInFrames,framePause} from '../src/build-stages.mjs';

function clock(t){
 let now=0,serial=0;
 const frames=new Map(),idle=new Map(),visibility=new Set();
 const api={
  document:{
   hidden:false,
   addEventListener:(_,cb)=>visibility.add(cb),
   removeEventListener:(_,cb)=>visibility.delete(cb)
  },
  performance:{now:()=>now},
  requestAnimationFrame:cb=>{frames.set(++serial,cb);return serial;},
  cancelAnimationFrame:id=>frames.delete(id),
  requestIdleCallback:cb=>{idle.set(++serial,cb);return serial;},
  cancelIdleCallback:id=>idle.delete(id)
 };
 for(const [key,value] of Object.entries(api)){
  const old=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{value,configurable:true});
  t.after(()=>old?Object.defineProperty(globalThis,key,old):delete globalThis[key]);
 }
 return {
  work(ms){now+=ms;},
  idle(ms){
   const [[id,cb]]=idle;
   idle.delete(id);
   cb({timeRemaining:()=>ms});
  },
  paint(){for(const cb of [...frames.values()])cb();},
  hide(){api.document.hidden=true;for(const cb of [...visibility])cb();},
  counts:()=>[frames.size,idle.size,visibility.size]
 };
}

test('idle headroom runs the next geometry batch in order without a full paint wait',async t=>{
 const c=clock(t),steps=[];
 function* job(){
  steps.push('grade');c.work(5);yield;
  steps.push('tile');return 'ready';
 }
 const result=buildInFrames(job(),framePause(5));
 assert.deepEqual(steps,['grade']);
 assert.deepEqual(c.counts(),[1,1,1]);
 c.idle(7);
 assert.equal(await result,'ready');
 assert.deepEqual(steps,['grade','tile']);
 assert.deepEqual(c.counts(),[0,0,0]);
});

test('busy frames retain the original paint fallback and cleanup on hide',async t=>{
 const c=clock(t),pause=framePause(7);
 c.work(8);
 const busy=pause();
 c.idle(8);
 assert.deepEqual(c.counts(),[1,0,1]);
 c.paint();await busy;
 c.work(8);
 const waiting=pause();
 c.hide();await waiting;
 assert.deepEqual(c.counts(),[0,0,0]);
});

test('GPU fence waits and explicit paint requests never run on idle credit',async t=>{
 const c=clock(t),pause=framePause(7);
 const waiting=[afterPaint(),pause(true)];
 assert.deepEqual(c.counts(),[2,0,2]);
 c.paint();await Promise.all(waiting);
 assert.deepEqual(c.counts(),[0,0,0]);
});
