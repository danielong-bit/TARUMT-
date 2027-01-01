import {afterPaint} from './build-stages.mjs';

// compileAsync normally traverses every mesh, including the hidden era and
// culled interiors. Restrict the warm-up to what the first camera can see.
// Drivers without KHR_parallel_shader_compile can report "ready" while the
// compiler is still running. Never block the UI thread waiting on a fence.
export async function drainGpu(gl,{stopped=()=>false,timeoutMs=10000,onResume}={}){
 if(!gl.fenceSync||!gl.clientWaitSync||!gl.deleteSync||!gl.flush||gl.isContextLost()||stopped())return false;
 // The same JS WebGL context object survives restoration, but its old
 // sync handles do not. A cancellation alone still permits normal deletion.
 let invalidated=false,fence,status;
 const lost=()=>{invalidated=true;};
 const canvas=gl.canvas;
 canvas?.addEventListener?.('webglcontextlost',lost,{once:true});
 const valid=()=>!invalidated&&!gl.isContextLost();
 try{
  if(!valid()||stopped())return false;
  fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
  if(!fence||!valid())return false;
  gl.flush();
  const start=performance.now();
  while(valid()&&!stopped()){
   status=gl.clientWaitSync(fence,0,0);
   if(status!==gl.TIMEOUT_EXPIRED||performance.now()-start>timeoutMs)break;
   await afterPaint();
   onResume?.();
  }
  return valid()&&!stopped()&&(status===gl.ALREADY_SIGNALED||status===gl.CONDITION_SATISFIED);
 }catch{return false;}
 finally{
  // Never ask a restored/lost context to delete a handle from its old epoch.
  if(fence&&valid())try{gl.deleteSync(fence);}catch{}
  canvas?.removeEventListener?.('webglcontextlost',lost);
 }
}

// State belongs to a renderer/context, not the JS texture object: a context
// restore must re-upload even textures that were submitted before it was lost.
export const warmStates=new WeakMap();
export function warmState(renderer){
 let state=warmStates.get(renderer);
 if(!state){
  state={uploaded:new WeakMap(),programs:new WeakSet(),depth:new Map(),compiled:new Map(),softwareBindings:new WeakMap(),softwareReady:new WeakSet(),eraBindings:new WeakMap()};
  warmStates.set(renderer,state);
 }
 return state;
}
export function clearStartupWarmup(renderer){
 const state=warmStates.get(renderer);
 if(!state)return;
 for(const material of state.depth.values())material.dispose();
 warmStates.delete(renderer);
}
export function hasUploaded(renderer,map){
 // Actual WebGL texture disposal removes its renderer properties without
 // necessarily bumping texture.version. Unit fixtures intentionally lack this
 // internal map, so the version check remains their contract.
 return warmState(renderer).uploaded.get(map)===map.version&&
  (!renderer.isWebGLRenderer||!renderer.properties?.has||renderer.properties.has(map));
}
export function rememberUpload(renderer,map){warmState(renderer).uploaded.set(map,map.version);}
// Include the actual surface slots used by the campus. In particular, the
// pool water and metalwork otherwise upload their normal/sky maps at arrival.
export const MAP_KEYS=['map','alphaMap','bumpMap','roughnessMap','emissiveMap','normalMap','envMap','aoMap','lightMap','metalnessMap',
 'displacementMap','matcap','gradientMap','clearcoatMap','clearcoatNormalMap','clearcoatRoughnessMap','transmissionMap','thicknessMap',
 'iridescenceMap','iridescenceThicknessMap','sheenColorMap','sheenRoughnessMap','specularMap','specularColorMap','specularIntensityMap','anisotropyMap'];
export const waitIdle=(delay)=>typeof globalThis.requestIdleCallback==='function'
 ?new Promise(resolve=>globalThis.requestIdleCallback(()=>resolve(),{timeout:1500}))
 :new Promise(resolve=>setTimeout(resolve,delay));

// Upload only the maps used by the first camera. Without this, the first
// interactive draw also has to transfer all the canvas and raster images.
export function textureBytes(map){
 const images=Array.isArray(map.image)?map.image:[map.image];
 return images.reduce((bytes,image)=>bytes+Math.max(1,image?.width??1)*Math.max(1,image?.height??1)*4,0)*4/3;
}
export function materialsOf(o){return (Array.isArray(o.material)?o.material:[o.material]).filter(Boolean);}
export function* textureCandidates(view,explicit){
 yield* explicit;
 const seenMaterials=new Set();
 for(const object of view.children){
  for(const material of materialsOf(object)){
   if(seenMaterials.has(material))continue;
   seenMaterials.add(material);
   for(const key of MAP_KEYS)if(material[key])yield material[key];
   // ShaderMaterial uses actual uniforms instead of standard map slots.
   // onBeforeCompile-injected shared textures are passed explicitly by the
   // scene owner; do not evaluate a shader just to discover its textures.
   if(material.isShaderMaterial)for(const uniform of Object.values(material.uniforms??{})){
    if(uniform?.value?.isTexture)yield uniform.value;
   }
  }
 }
}
export async function uploadMaps(renderer,view,gl,{serialFences=true,stopped=()=>false,extraTextures=[],onUpload=null,onAttempt=null}={}){
 if(!renderer.initTexture)return 0;
 const seen=new Set();
 let start=performance.now(),queued=0,uploads=0;
 const limit=6*1024*1024;
 for(const map of textureCandidates(view,extraTextures)){
  if(!map?.isTexture||!map.image||map.isRenderTargetTexture||seen.has(map)||hasUploaded(renderer,map))continue;
  if(stopped()||gl.isContextLost())return uploads;
  const bytes=textureBytes(map);
  // gl.texSubImage2D can synchronously wait for a saturated GPU process.
  // Drain actual preceding upload work before submitting another batch.
  if(serialFences&&queued&&queued+bytes>limit){
   // A pending GPU fence already yields to paint. Charge the next CPU
   // slice from that paint instead of waiting a second, empty frame.
   await drainGpu(gl,{stopped,onResume:()=>{start=performance.now();}});
   if(performance.now()-start>=7)await afterPaint();
   if(stopped()||gl.isContextLost())return uploads;
   queued=0;start=performance.now();
  }
  seen.add(map);
  onAttempt?.(map);
  renderer.initTexture(map);
  uploads++;
  rememberUpload(renderer,map);
  onUpload?.(map,map.version);
  queued+=bytes;
  if(performance.now()-start>=7){
   await afterPaint();
   start=performance.now();
  }
 }
 return uploads;
}
