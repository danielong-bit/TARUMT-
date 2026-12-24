import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {overviewFence} from '../src/overview/gpu-fence.mjs';
import {makeCamera} from '../src/overview/camera.mjs';

function mockGl(){
 let id=0,signal=false,lost=false;
 const calls={issued:0,flushed:0,deleted:[],polls:0};
 return {calls,UNSIGNALED:1,SYNC_STATUS:2,SYNC_GPU_COMMANDS_COMPLETE:3,
  fenceSync(condition,flags){assert.equal(condition,3);assert.equal(flags,0);calls.issued++;signal=false;return ++id;},
  getSyncParameter(fence,param){assert(fence>0);assert.equal(param,2);calls.polls++;return signal?4:1;},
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
 let sequence=0,tick=0,drawn=0,fits=0;
 function element(id){
  if(!elements.has(id))elements.set(id,{style:{},hidden:true,offsetHeight:0,dataset:{},classList:{},
   addEventListener(){},setPointerCapture(){},setAttribute(){}});
  return elements.get(id);
 }
 const globals={innerWidth:960,innerHeight:540,devicePixelRatio:1,document:{hidden:false,addEventListener(){}},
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
 const camera=makeCamera({T,root:{querySelector:element},renderer,model:{scene,haze:0,boundary:{mesh:{},resize(){}}},
  plan:{places:[]},pins:new Map(),reduce:true,software:true,choose(){},dismiss(){},rendered(){}});
 function step(){const callbacks=[...raf.values()];raf.clear();assert.equal(callbacks.length,1);for(const fn of callbacks)fn(++tick*16);}
 camera.show(null);step();assert.equal(drawn,1);assert.equal(fits,1);
 const stage=element('#oa-stage'),before=camera.pose().a;
 stage.onpointerdown({target:{closest:()=>false},button:2,pointerId:1,clientX:30,clientY:30});
 stage.onpointermove({pointerId:1,clientX:60,clientY:40});
 stage.onpointermove({pointerId:1,clientX:100,clientY:40});
 let captured=false;
 const shot=camera.capture(()=>{captured=true;return drawn;});
 globalThis.innerWidth=1000;windowEvents.get('resize')();
 step();step();assert.equal(drawn,1);assert.equal(fits,1);assert(!captured);assert.equal(raf.size,1);
 gl.complete();step();assert.equal(drawn,2);assert.equal(fits,2);assert(captured);assert.equal(await shot,2);
 assert.equal(camera.pose().a,before-70*.006);
 // A context-loss event rejects queued captures instead of saving an old
 // backbuffer, stops polling, and permits a new frame after restoration.
 const waiting=camera.capture(()=>assert.fail('lost capture may not run'));
 domEvents.get('webglcontextlost')();await assert.rejects(waiting,/context lost/i);assert.equal(raf.size,0);
 domEvents.get('webglcontextrestored')();step();assert.equal(drawn,3);
 gl.complete();await camera.hold();assert.equal(raf.size,0);
});
