import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {bindGraphicsRecovery} from '../src/graphics-recovery.mjs';
import {prepareStartupView,clearStartupWarmup,drainGpu} from '../src/startup-view.mjs';
import {retryStartupPreparation,waitForStartupContext,firstWalkingFrameStopped} from '../src/startup-readiness.mjs';

function fixture({software=false}={}){
 const canvas=new EventTarget(),gl={canvas,lost:false,isContextLost(){return this.lost;},
  SYNC_GPU_COMMANDS_COMPLETE:1,ALREADY_SIGNALED:2,CONDITION_SATISFIED:3,TIMEOUT_EXPIRED:4,WAIT_FAILED:5,
  status:2,fenceSync(){return {};},clientWaitSync(){return this.status;},flush(){},deleteSync(){}};
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.1,100),old=new T.WebGLRenderTarget(2,2),m=new T.Mesh(new T.BoxGeometry());
 m.position.z=-4;scene.add(m);
 const renderer={target:old,isWebGLRenderer:true,getContext:()=>gl,getRenderTarget(){return this.target},setRenderTarget(t){this.target=t},compileAsync:async()=>{}};
 if(software){renderer.info={programs:[]};renderer.shadowMap={enabled:false,type:T.BasicShadowMap};renderer.compile=()=>{};}
 return {scene,camera,old,renderer,gl};
}
test('startup explicitly distinguishes unsupported and unconfirmed actual fence from ready',async()=>{
 const {scene,camera,renderer,gl,old}=fixture();
 gl.status=gl.WAIT_FAILED;
 assert.deepEqual(await prepareStartupView(T,renderer,scene,camera,true),{ready:false,reason:'final-fence'});
 assert.equal(renderer.target,old);
 gl.status=gl.ALREADY_SIGNALED;
 assert.deepEqual(await prepareStartupView(T,renderer,scene,camera,true),{ready:true,reason:'ready'});
 delete gl.fenceSync;
 assert.deepEqual(await prepareStartupView(T,renderer,scene,camera,true),{ready:false,reason:'unsupported'});
 assert.equal(await drainGpu(gl),false);
});
test('a context epoch that is lost and immediately restored cannot license a stale shader completion',async()=>{
 const {scene,camera,renderer,gl,old}=fixture();
 renderer.compileAsync=()=>new Promise(resolve=>{
  gl.canvas.dispatchEvent(new Event('webglcontextlost'));
  gl.canvas.dispatchEvent(new Event('webglcontextrestored'));
  resolve();
 });
 assert.equal((await prepareStartupView(T,renderer,scene,camera,true)).ready,false);
 assert.equal(renderer.target,old);
 renderer.compileAsync=async()=>{};
 clearStartupWarmup(renderer);
 assert.equal((await prepareStartupView(T,renderer,scene,camera,true)).ready,true);
});
test('software startup rejects shader fence, does not query uniforms while GPU is unconfirmed, and can retry',async()=>{
 const {scene,camera,renderer,gl}=fixture({software:true});
 let queries=0;
 renderer.compile=()=>{if(!renderer.info.programs.length)renderer.info.programs.push({isReady:()=>true,getUniforms(){queries++;},getAttributes(){queries++;}});};
 gl.status=gl.WAIT_FAILED;
 assert.deepEqual(await prepareStartupView(T,renderer,scene,camera,true,{software:true}),{ready:false,reason:'program-fence'});
 assert.equal(queries,0);
 gl.status=gl.ALREADY_SIGNALED;
 assert.equal((await prepareStartupView(T,renderer,scene,camera,true,{software:true})).ready,true);
 assert.equal(queries,2);
});
test('bounded retry accepts only an explicit ready current generation and does not repeat unsupported work',async()=>{
 let count=0;
 const fail=()=>{count++;return {ready:false,reason:'final-fence'};};
 assert.equal((await retryStartupPreparation(fail)).ready,false);assert.equal(count,2);
 count=0;
 const recover=()=>++count===2?{ready:true,reason:'ready'}:{ready:false,reason:'final-fence'};
 assert.equal((await retryStartupPreparation(recover)).ready,true);assert.equal(count,2);
 count=0;
 assert.equal((await retryStartupPreparation(()=>{count++;return {ready:false,reason:'unsupported'};})).ready,false);assert.equal(count,1);
 assert.equal((await retryStartupPreparation(()=>undefined)).ready,false);
 let cancelled=false;
 const result=await retryStartupPreparation(()=>{cancelled=true;return {ready:true,reason:'ready'};},{stopped:()=>cancelled});
 assert.equal(result.ready,false);
});
test('recovery timeout retains the loader failure; genuine context restoration permits one new attempt',async()=>{
 const canvas=new EventTarget();
 let lost=true,count=0;
 const wait=()=>waitForStartupContext(canvas,()=>lost,5);
 assert.equal(await wait(),false);
 assert.equal((await retryStartupPreparation(()=>{count++;return {ready:true};},{lost:()=>lost,waitForRestore:wait})).ready,false);
 assert.equal(count,0);
 const recovery=waitForStartupContext(canvas,()=>lost,100);
 lost=false;canvas.dispatchEvent(new Event('webglcontextrestored'));
 assert.equal(await recovery,true);
 assert.equal((await retryStartupPreparation(()=>{count++;return {ready:true,reason:'ready'};},{lost:()=>lost,waitForRestore:wait})).ready,true);
 assert.equal(count,1);
});

test('failure caused by context loss retries only after restoration, never using stale readiness',async()=>{
 let lost=false,prepared=0,restores=0;
 const result=await retryStartupPreparation(()=>{
  prepared++;
  if(prepared===1){lost=true;return {ready:true,reason:'stale-callback'};}
  return {ready:true,reason:'ready'};
 },{lost:()=>lost,waitForRestore:async()=>{restores++;lost=false;return true;}});
 assert.deepEqual(result,{ready:true,reason:'ready'});
 assert.equal(prepared,2);assert.equal(restores,1);
});

test('valid but delayed GPU completion remains pending until the real signal, then succeeds without retry',async()=>{
 const {scene,camera,renderer,gl}=fixture();
 let polls=0,release=false;
 gl.clientWaitSync=()=>{polls++;return release?gl.CONDITION_SATISFIED:gl.TIMEOUT_EXPIRED;};
 let resolved=false;
 const ready=prepareStartupView(T,renderer,scene,camera,true,{fenceTimeoutMs:250}).then(result=>{resolved=true;return result;});
 await new Promise(resolve=>setTimeout(resolve,15));
 assert.equal(resolved,false);
 assert.ok(polls>0);
 release=true;
 assert.deepEqual(await ready,{ready:true,reason:'ready'});
});
test('retry gives visible progress only on a bounded second attempt; normal completion never reports a failure',async()=>{
 const calls=[];let n=0;
 const result=await retryStartupPreparation(async()=>++n===1?{ready:false,reason:'final-fence'}:{ready:true,reason:'ready'},
  {onRetry:r=>calls.push(r.reason)});
 assert.equal(result.ready,true);assert.deepEqual(calls,['final-fence']);
 await retryStartupPreparation(()=>({ready:true,reason:'ready'}),{onRetry:()=>assert.fail('unneeded retry')});
});

test('a drained fence from a lost then immediately restored context is never polled or deleted as current',async()=>{
 const {gl}=fixture();let polls=0,deletes=0;
 gl.clientWaitSync=()=>{polls++;return gl.TIMEOUT_EXPIRED;};
 gl.deleteSync=()=>deletes++;
 const pending=drainGpu(gl,{timeoutMs:1000});
 assert.equal(polls,1);
 // Real WebGL keeps the same JS context instance across restore.
 gl.lost=true;gl.canvas.dispatchEvent(new Event('webglcontextlost'));
 gl.lost=false;gl.canvas.dispatchEvent(new Event('webglcontextrestored'));
 assert.equal(await pending,false);assert.equal(polls,1);assert.equal(deletes,0);
 gl.clientWaitSync=()=>gl.ALREADY_SIGNALED;
 assert.equal(await drainGpu(gl),true);assert.equal(deletes,1);
});
test('a live-context cancellation deletes its own sync; a loss before its event does not',async()=>{
 const {gl}=fixture();let stopped=false,deletes=0;
 gl.deleteSync=()=>deletes++;
 gl.clientWaitSync=()=>{stopped=true;return gl.TIMEOUT_EXPIRED;};
 assert.equal(await drainGpu(gl,{stopped:()=>stopped}),false);assert.equal(deletes,1);
 gl.clientWaitSync=()=>{gl.lost=true;return gl.WAIT_FAILED;};
 assert.equal(await drainGpu(gl),false);assert.equal(deletes,1);
});

test('first walking fence lost before its real event cancels without retry or terminal failure',async()=>{
 const {gl}=fixture();
 let epoch=0,pauses=0,restores=0,attempts=0,retries=0,disposed=false,overview=false,current=gl;
 const graphics=bindGraphicsRecovery(gl.canvas,{pause(){epoch++;pauses++;},restored(){restores++;}});
 const guard=()=>firstWalkingFrameStopped(gl,epoch,{disposed:()=>disposed,lost:graphics.lost,overview:()=>overview,currentContext:()=>current,currentEpoch:()=>epoch});
 const stopped=guard();
 // Actual WebGL_lose_context can invalidate synchronously inside fenceSync;
 // webglcontextlost is delivered on a later event-loop turn.
 gl.fenceSync=()=>{gl.lost=true;return {};};
 const result=await retryStartupPreparation(async()=>{attempts++;return {ready:await drainGpu(gl,{stopped}),reason:'entry-render-fence'};},{stopped,onRetry:()=>retries++});
 assert.deepEqual(result,{ready:false,reason:'cancelled'});
 assert.equal(attempts,1);assert.equal(retries,0);assert.equal(graphics.lost(),false);
 assert.equal(stopped(),true);assert.equal(pauses,0);
 assert.equal(result.ready&&!stopped(),false,'no reveal from a synchronously lost generation');
 assert.equal(!stopped()&&result.reason!=='cancelled',false,'no terminal error before real loss handling');
 gl.canvas.dispatchEvent(new Event('webglcontextlost',{cancelable:true}));
 assert.equal(graphics.lost(),true);assert.equal(pauses,1);
 gl.lost=false;gl.canvas.dispatchEvent(new Event('webglcontextrestored'));
 assert.equal(restores,1);assert.equal(stopped(),true,'restored JS context is not the old submitted epoch');
 gl.fenceSync=()=>({});
 const next=guard();
 const recovered=await retryStartupPreparation(async()=>({ready:await drainGpu(gl,{stopped:next}),reason:'entry-render-fence'}),{stopped:next});
 assert.equal(recovered.ready,true);assert.equal(next(),false);
 overview=true;assert.equal(next(),true);overview=false;
 current={};assert.equal(next(),true);current=gl;
 disposed=true;assert.equal(next(),true);
});

test('a real unconfirmed first walking fence in a live generation still fails after bounded retry',async()=>{
 const {gl}=fixture();gl.status=gl.WAIT_FAILED;
 const stopped=firstWalkingFrameStopped(gl,0,{disposed:()=>false,lost:()=>false,overview:()=>false,currentContext:()=>gl,currentEpoch:()=>0});
 let attempts=0,retries=0;
 const result=await retryStartupPreparation(async()=>{attempts++;return {ready:await drainGpu(gl,{stopped}),reason:'entry-render-fence'};},{stopped,onRetry:()=>retries++});
 assert.equal(attempts,2);assert.equal(retries,1);assert.equal(stopped(),false);
 assert.deepEqual(result,{ready:false,reason:'entry-render-fence'});
 assert.equal(!stopped()&&result.reason!=='cancelled',true,'retain live-context terminal failure');
});
