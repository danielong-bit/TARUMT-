import assert from 'node:assert/strict';
import test from 'node:test';
import {createCampusRenderer,probeAttributes,probeRendererCanvas,softwareGL} from '../src/renderer-context.mjs';

test('request the discrete GPU first and accept integrated-only hardware without changing graphics',()=>{
 for(const antialias of [true,false]){
  for(const highAvailable of [true,false]){
   const attempts=[],canvas={};
   class Renderer{
    constructor(options){
     attempts.push(options);
     if(!highAvailable&&options.powerPreference==='high-performance')throw Error('No adapter');
     this.options=options;
    }
   }
   const quality={antialias,preserveDrawingBuffer:true};
   const renderer=createCampusRenderer(Renderer,{...quality,canvas});
   assert.deepEqual(attempts[0],{...quality,canvas,powerPreference:'high-performance'});
   assert.equal(attempts.length,highAvailable?1:2);
   assert.deepEqual(renderer.options,highAvailable?attempts[0]:{...quality,powerPreference:'default'});
  }
 }
});
test('no WebGL adapter still reaches the existing photo guide fallback',()=>{
 const tries=[];
 class NoGL{
  constructor(options){tries.push(options.powerPreference);throw Error('No WebGL');}
 }
 assert.throws(()=>createCampusRenderer(NoGL,{antialias:true,preserveDrawingBuffer:false}),/No WebGL/);
 assert.deepEqual(tries,['high-performance','default']);
});

function fixture(renderer,{qa=false,override={},lost=false,extension=true,throwDetection=false}={}){
 const calls=[],attrs={...probeAttributes(qa),...override};
 let lostRequests=0;
 const gl={RENDERER:7937,isContextLost:()=>lost,getContextAttributes:()=>attrs,
  getExtension(name){
   if(name==='WEBGL_debug_renderer_info')return extension?{UNMASKED_RENDERER_WEBGL:37446}:null;
   if(name==='WEBGL_lose_context')return {loseContext(){lostRequests++;}};
  },getParameter(value){calls.push(['parameter',value]);if(throwDetection)throw Error('blocked');return renderer;}};
 const canvas={style:{},getContext(name,options){calls.push(['getContext',name,options]);return gl;}};
 return {canvas,gl,attrs,calls,get lostRequests(){return lostRequests;}};
}
test('software keeps exact non-MSAA canvas and never tears it down, including QA preserveDrawingBuffer',()=>{
 for(const qa of [false,true]){
  const f=fixture('ANGLE (Google, Vulkan SwiftShader Device)',{qa});
  const result=probeRendererCanvas(qa,()=>f.canvas);
  assert.equal(result.software,true);assert.equal(result.canvas,f.canvas);
  assert.equal(f.lostRequests,0);assert.equal(f.canvas.style.display,'block');
  assert.deepEqual(f.calls[0],['getContext','webgl2',probeAttributes(qa)]);
  // Three obtains the same context again from this canvas, without an explicit
  // context option; browser context identity/restore remains a real WebGL test.
  assert.equal(result.canvas.getContext('webgl2',probeAttributes(qa)),f.gl);
  assert.equal(f.attrs.antialias,false);assert.equal(f.attrs.preserveDrawingBuffer,qa);
 }
});
test('hardware uses a fresh renderer, never reuses non-MSAA probe',()=>{
 const f=fixture('ANGLE (NVIDIA, GeForce RTX)');
 assert.deepEqual(probeRendererCanvas(false,()=>f.canvas),{software:false,canvas:null});
 assert.equal(f.lostRequests,1);
});
test('incompatible, already-lost or unavailable probe safely falls back',()=>{
 for(const f of [fixture('SwiftShader',{override:{antialias:true}}),fixture('SwiftShader',{lost:true})]){
  assert.deepEqual(probeRendererCanvas(false,()=>f.canvas),{software:true,canvas:null});
  assert.equal(f.lostRequests,1);
 }
 assert.deepEqual(probeRendererCanvas(false,()=>({getContext:()=>null})),{software:false,canvas:null});
 const bad=fixture('SwiftShader',{throwDetection:true});
 assert.deepEqual(probeRendererCanvas(false,()=>bad.canvas),{software:false,canvas:null});
 assert.equal(bad.lostRequests,1);
});
test('renderer extension fallback retains existing software pattern semantics',()=>{
 const f=fixture('llvmpipe',{extension:false});assert.equal(softwareGL(f.gl),true);
 assert.deepEqual(f.calls.at(-1),['parameter',f.gl.RENDERER]);
 assert.equal(softwareGL(null),false);
});
