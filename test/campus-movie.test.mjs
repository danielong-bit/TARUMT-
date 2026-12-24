import test from 'node:test';
import assert from 'node:assert/strict';
import {fixedMovie} from '../src/overview/movie.mjs';

test('a full video queue retries the final camera pose and an incomplete file is never saved',async t=>{
 // Force backpressure and missing encoder output independently of the machine's GPU.
 const times=[];
 let busy=false,closed=0,accepted;
 function expose(key,value){
  const prev=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{value,configurable:true});
  t.after(()=>{if(prev)Object.defineProperty(globalThis,key,prev);else delete globalThis[key];});
 }
 expose('document',{createElement(tag){
  assert.equal(tag,'canvas');
  return {getContext:()=>({drawImage(){}})};
 }});
 expose('VideoFrame',class{
  constructor(_,options){this.timestamp=options.timestamp;}
  close(){closed++;}
 });
 expose('VideoEncoder',class{
  get encodeQueueSize(){return busy?9:0;}
  configure(){}
  encode(frame){times.push(frame.timestamp);}
  async flush(){}
  close(){}
 });
 const m=fixedMovie({width:640,height:412},6,ok=>accepted=ok);
 for(let i=0;i<143;i++)m.draw();
 assert.equal(m.fraction,1);
 busy=true;m.draw();
 assert.equal(times.length,143);
 assert.equal(m.complete,false);
 busy=false;m.draw();
 assert.equal(m.complete,true);
 m.draw();
 assert.deepEqual(times,Array.from({length:144},(_,i)=>Math.round(i*1e6/24)));
 assert.equal(closed,144);
 await m.stop(true);
 assert.equal(accepted,false);
});
