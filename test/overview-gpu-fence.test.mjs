import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {overviewFence} from '../src/overview/gpu-fence.mjs';
import {makeCamera} from '../src/overview/camera.mjs';
import {waitForViewHandoff} from '../src/startup-readiness.mjs';

function mockGl(){
 let id=0,signal=false,lost=false;
 const calls={issued:0,flushed:0,deleted:[],polls:0};
 return {calls,UNSIGNALED:1,SYNC_STATUS:2,SYNC_GPU_COMMANDS_COMPLETE:3,SIGNALED:4,ALREADY_SIGNALED:4,CONDITION_SATISFIED:5,TIMEOUT_EXPIRED:6,WAIT_FAILED:7,
  fenceSync(condition,flags){assert.equal(condition,3);assert.equal(flags,0);calls.issued++;signal=false;return ++id;},
  getSyncParameter(fence,param){assert(fence>0);assert.equal(param,2);calls.polls++;return signal?4:1;},
  clientWaitSync(fence,flags,timeout){assert(fence>0);assert.equal(flags,0);assert.equal(timeout,0);calls.polls++;return signal?4:6;},
  deleteSync(fence){calls.deleted.push(fence);},flush(){calls.flushed++;},isContextLost:()=>lost,
  complete(){signal=true;},lose(){lost=true;}
 };
}

test('software overview permits only one draw fence and waits for completion before handoff',async()=>{
 const gl=mockGl(),waits=[];
 const gate=overviewFence(()=>gl,true,()=>new Promise(resolve=>waits.push(resolve)));
 assert(gate.ready());assert(gate.submitted());assert(!gate.ready());
 assert.equal(gate.submitted(),false);assert.equal(gl.calls.issued,1);
 let released=false;const transfer=gate.drain().then(()=>released=true);
 assert.equal(waits.length,1);assert(!released);
 waits.shift()();await Promise.resolve();assert.equal(waits.length,1);assert(!released);
 gl.complete();waits.shift()();await transfer;
 assert(released);assert(gate.ready());assert.deepEqual(gl.calls.deleted,[1]);
 assert(gate.submitted());assert.equal(gl.calls.flushed,2);
 let current=true;const canceled=gate.drain(()=>current);
 current=false;waits.shift()();await canceled;
 // Cancellation stops waiting, but the new active map view must still
 // honor the outstanding draw rather than dropping its synchronization.
 assert(!gate.ready());assert.deepEqual(gl.calls.deleted,[1]);
 gl.lose();assert(gate.ready());assert.deepEqual(gl.calls.deleted,[1]);
});

test('unsupported or normal hardware synchronization stays on the original unfenced path',async()=>{
 const hardware=overviewFence(()=>{assert.fail('hardware may not query GL for fences');},false);
 assert(hardware.ready());assert(hardware.submitted());await hardware.drain();hardware.clear();
 const unsupported=overviewFence(()=>({}),true);
 assert(unsupported.ready());assert(unsupported.submitted());await unsupported.drain();
});

test('software camera coalesces pointer orbit, delays capture and resizes only on an available frame',async t=>{
 const gl=mockGl(),elements=new Map(),raf=new Map(),domEvents=new Map(),windowEvents=new Map();
 let sequence=0,tick=0,drawn=0,fits=0,revealed=0;
 function element(id){
  if(!elements.has(id))elements.set(id,{style:{},hidden:true,offsetHeight:0,dataset:{},classList:{},
   addEventListener(){},setPointerCapture(){},setAttribute(){}});
  return elements.get(id);
 }
 const globals={innerWidth:960,innerHeight:540,devicePixelRatio:1,document:{hidden:false,addEventListener(){},removeEventListener(){}},
  addEventListener:(type,fn)=>windowEvents.set(type,fn),requestAnimationFrame:fn=>{raf.set(++sequence,fn);return sequence;},cancelAnimationFrame:id=>raf.delete(id)};
 for(const [key,value] of Object.entries(globals)){
  const prior=globalThis[key];globalThis[key]=value;
  t.after(()=>{if(prior===undefined)delete globalThis[key];else globalThis[key]=prior;});
 }
 let ratio=1;
 const domElement={style:{},width:960,height:540,addEventListener:(type,fn)=>domEvents.set(type,fn)};
 const renderer={domElement,getContext:()=>gl,info:{reset(){}},
  getPixelRatio:()=>ratio,setDrawingBufferSize(w,h,r){fits++;ratio=r;domElement.width=Math.floor(w*r);domElement.height=Math.floor(h*r);},
  render(){drawn++;}};
 const scene=new T.Scene();scene.fog=new T.Fog(0xffffff,200,500);
 const boundary={mesh:{visible:true},resize(d){this.distance=d;}};
 const camera=makeCamera({T,root:{querySelector:element},renderer,model:{scene,haze:0,boundary},
  plan:{places:[]},pins:new Map(),reduce:true,software:true,choose(){},dismiss(){},rendered(){revealed++;}});
 function step(){const callbacks=[...raf.values()];raf.clear();assert.equal(callbacks.length,1);for(const fn of callbacks)fn(++tick*16);}
 camera.show(null);step();assert.equal(drawn,1);assert.equal(fits,1);assert.equal(revealed,0);
 // The first real overview frame now owns a startup fence; explicitly retire
 // it before the original orbit test begins with a regular in-flight draw.
 gl.complete();step();await new Promise(resolve=>setTimeout(resolve,0));
 assert.equal(revealed,1);assert.equal(drawn,1);
 camera.view({d:55},false);
 step();assert.equal(drawn,2);assert.equal(fits,1);
 assert.equal(boundary.distance,55);assert.equal(boundary.mesh.visible,true);
 const stage=element('#oa-stage'),before=camera.pose().a;
 stage.onpointerdown({target:{closest:()=>false},button:2,pointerId:1,clientX:30,clientY:30});
 stage.onpointermove({pointerId:1,clientX:60,clientY:40});
 stage.onpointermove({pointerId:1,clientX:100,clientY:40});
 let captured=false;
 const shot=camera.capture(()=>{captured=true;return drawn;});
 globalThis.innerWidth=1000;windowEvents.get('resize')();
 step();step();assert.equal(drawn,2);assert.equal(fits,1);assert(!captured);assert.equal(raf.size,1);
 gl.complete();step();assert.equal(drawn,3);assert.equal(fits,2);assert(captured);assert.equal(await shot,3);
 assert.equal(camera.pose().a,before-70*.006);
 // A context-loss event rejects queued captures instead of saving an old
 // backbuffer, stops polling, and permits a new frame after restoration.
 const waiting=camera.capture(()=>assert.fail('lost capture may not run'));
 domEvents.get('webglcontextlost')();await assert.rejects(waiting,/context lost/i);assert.equal(raf.size,0);
 domEvents.get('webglcontextrestored')();step();assert.equal(drawn,4);
 gl.complete();step();await new Promise(resolve=>setTimeout(resolve,0));
 await camera.hold();assert.equal(raf.size,0);
});

test('only actual SIGNALED retires a submitted software fence; null and invalid status fail closed',async()=>{
 for(const invalid of [null,undefined,0,999]){
  const gl=mockGl(),gate=overviewFence(()=>gl,true);
  assert(gate.submitted());gl.getSyncParameter=()=>invalid;
  assert.equal(gate.ready(),false);assert.equal(gate.failure,'fence-status-invalid');
  assert.equal(await gate.drain(),false);assert.deepEqual(gl.calls.deleted,[]);
  assert.equal(gate.submitted(),false);assert.equal(gl.calls.issued,1);
 }
});
test('a software driver stall is bounded without discarding or certifying the outstanding queue',async()=>{
 const gl=mockGl();let time=0;
 const gate=overviewFence(()=>gl,true,async()=>{time+=20;},{timeoutMs:60,now:()=>time});
 assert(gate.submitted());assert.equal(await gate.drain(),false);
 assert.equal(time,60);assert.equal(gate.failure,'fence-timeout');
 assert.equal(gate.ready(),false);assert.deepEqual(gl.calls.deleted,[]);
 assert.equal(gate.submitted(),false);assert.equal(gl.calls.issued,1);
 gate.clear(true);assert(gate.ready());assert.deepEqual(gl.calls.deleted,[]);
});
test('a pending handoff cannot certify an old generation after lost or restored context',async()=>{
 for(const recover of [false,true]){
  const gl=mockGl();let next=gl,gate;
  gate=overviewFence(()=>next,true,async()=>{if(recover){next=mockGl();gate.clear(true);}else gl.lose();});
  assert(gate.submitted());assert.equal(await gate.drain(),false);assert.deepEqual(gl.calls.deleted,[]);
 }
});
test('failed sync allocation and explicit drain refusal cannot transfer a renderer',async()=>{
 const gl=mockGl(),gate=overviewFence(()=>gl,true);gl.fenceSync=()=>null;
 assert.equal(gate.submitted(),false);assert.equal(gate.failure,'fence-allocation');
 assert.equal(await gate.drain(),false);
 assert.equal(await waitForViewHandoff(null,()=>true,()=>gate.drain()),false);
});
