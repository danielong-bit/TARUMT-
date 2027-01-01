import {drainGpu,warmState,materialsOf} from './startup-resources.mjs';
import {sliceSignatures,materialKeys,bindingKey,bindingReady,rememberBindings} from './startup-materials.mjs';
import {framePause,afterPaint} from './build-stages.mjs';

// Keep the original object's flags, geometry and material, but prevent
// compile()'s recursive traversal from re-entering its live sub-tree.
export function compileView(T,objects){
 const group=new T.Group();
 group.children=objects.map(o=>Object.assign(Object.create(o),{children:[]}));
 return group;
}
// WebGLRenderer.compile() never invokes WebGLShadowMap.getDepthMaterial.
// Prime the same depth-material variants the directional shadow pass uses
// (including cutout foliage/fences, mirrored side and vertex layout). Retain
// these materials until teardown so the renderer's program cache keeps the
// acquired shaders alive even if the first caster lies outside the view.
export function shadowProgramMaterial(T,renderer,object,source,light){
 const custom=light.isPointLight?object.customDistanceMaterial:object.customDepthMaterial;
 const material=custom?custom.clone():light.isPointLight?new T.MeshDistanceMaterial():new T.MeshDepthMaterial();
 if(custom){material.onBeforeCompile=custom.onBeforeCompile;material.customProgramCacheKey=custom.customProgramCacheKey;}
 const side=renderer.shadowMap.type===T.VSMShadowMap?source.side:
  source.side===T.FrontSide?T.BackSide:source.side===T.BackSide?T.FrontSide:T.DoubleSide;
 Object.assign(material,{visible:source.visible,wireframe:source.wireframe,side:source.shadowSide??side,
  alphaMap:source.alphaMap??null,alphaTest:source.alphaToCoverage?.5:source.alphaTest,map:source.map??null,
  clipShadows:source.clipShadows,clippingPlanes:source.clippingPlanes,clipIntersection:source.clipIntersection,
  displacementMap:source.displacementMap??null,displacementScale:source.displacementScale,displacementBias:source.displacementBias,
  wireframeLinewidth:source.wireframeLinewidth,linewidth:source.linewidth});
 const key=materialKeys(Object.assign(Object.create(object),{material}))[0],cache=warmState(renderer).depth;
 if(cache.has(key)){material.dispose();return cache.get(key);}
 cache.set(key,material);
 return material;
}
export async function shadowViews(T,renderer,scene,camera,meshes,all=false,stopped=()=>false,phaseLights=null){
 if(!renderer.shadowMap?.enabled)return {views:[],casters:[]};
 const lights=[];
 const collect=o=>{if(o.isLight&&o.castShadow&&o.shadow&&o.layers.test(camera.layers))lights.push(o);};
 if(phaseLights)phaseLights.forEach(collect);else scene.traverseVisible(collect);
 const result=[],casters=new Set(),seen=new Set(),sources=new Set(),pause=framePause();
 let pending=0,signature=sliceSignatures();
 for(const light of lights){
  let frustum;
  if(!all&&!light.isPointLight){
   // Era warm-up must not touch the live shadow camera/matrix or shadow map.
   const shadow=phaseLights?light.shadow.clone():light.shadow;
   shadow.updateMatrices(light);
   frustum=shadow.getFrustum();
  }
  for(const object of meshes){
   if(stopped())return {views:result,casters:[...casters]};
   if(++pending%32===0&&pause.due(performance.now())){
    await pause();
    if(stopped())return {views:result,casters:[...casters]};
    signature=sliceSignatures();
   }
   if(!object.castShadow&&!(object.receiveShadow&&renderer.shadowMap.type===T.VSMShadowMap))continue;
   if(frustum&&object.frustumCulled&&!frustum.intersectsObject(object))continue;
   casters.add(object);
   const materials=Array.isArray(object.material)?object.material:[object.material];
   for(const source of materials){
    if(!source?.visible)continue;
    const sourceKey=signature(object,source)+'|'+light.isPointLight+'|'+
     (light.isPointLight?object.customDistanceMaterial?.uuid:object.customDepthMaterial?.uuid);
    if(sources.has(sourceKey))continue;
    sources.add(sourceKey);
    const material=shadowProgramMaterial(T,renderer,object,source,light);
    if(seen.has(material))continue;
    seen.add(material);
    result.push(Object.assign(Object.create(object),{material,children:[]}));
   }
  }
 }
 return {views:result,casters:[...casters]};
}
// Compile while no pixels are being presented. Poll every distinct program,
// not compileAsync's last program per material. KHR completion can be polled
// without a synchronous link query; without it, fence first and amortize the
// required driver queries over several frame opportunities.
export async function settlePrograms(renderer,gl,stopped=()=>false,yieldFrame=afterPaint,software=false,beforeQuery=null,strict=false,timeoutMs=10000,onProgress){
 const seen=warmState(renderer).programs;
 const programs=(renderer.info?.programs??[]).filter(p=>!seen.has(p));
 if(!programs.length)return 0;
 // Only force a full GPU fence before querying when KHR_parallel_shader_compile
 // is unavailable (software/legacy drivers). On real hardware GPUs with KHR,
 // poll completion before asking for uniforms and vertex attributes.
 const hasKhr=!software&&!!renderer.extensions?.has?.('KHR_parallel_shader_compile');
 if(!hasKhr&&!await drainGpu(gl,{stopped,timeoutMs})&&strict)return -1;
 const deadline=performance.now()+timeoutMs;
 let start=performance.now(),settled=0;
 if(hasKhr){
  const pending=programs.slice();
  while(pending.length){
   if(stopped()||gl.isContextLost()||beforeQuery&&!await beforeQuery())return settled;
   if(strict&&performance.now()>deadline)return -1;
   let progressed=false;
   for(let i=pending.length-1;i>=0;i--){
    const program=pending[i];
    if(!program.isReady||program.isReady()){
     if(stopped()||gl.isContextLost())return settled;
     program.getUniforms?.();
     program.getAttributes?.();
     seen.add(program);
     pending.splice(i,1);
     settled++;progressed=true;onProgress?.(settled/programs.length);
     if(beforeQuery||performance.now()-start>=8)break;
    }
   }
   if(pending.length&&(beforeQuery||!progressed||performance.now()-start>=8)){
    await yieldFrame();start=performance.now();
   }
  }
  return settled;
 }
 for(const program of programs){
  if(stopped()||gl.isContextLost()||beforeQuery&&!await beforeQuery())return settled;
  while(program.isReady&&!program.isReady()){
   if(stopped()||gl.isContextLost())return settled;
   if(strict&&performance.now()>deadline)return -1;
   await yieldFrame();
  }
  if(stopped()||gl.isContextLost()||beforeQuery&&!await beforeQuery())return settled;
  program.getUniforms?.();
  program.getAttributes?.();
  seen.add(program);
  settled++;onProgress?.(settled/programs.length);
  // Keep the idle job interruptible between queries. During startup, a
  // batch of already-linked programs can share the same frame budget.
  if(beforeQuery||performance.now()-start>=(software?10:8)){await yieldFrame();start=performance.now();}
 }
 return settled;
}
// Three's compile() gathers lights with targetScene.traverseVisible for
// every submitted slice, even if the slice contains just one object. Prime
// the real scene's light state once (also used by its first shadow pass),
// then use a reference-only Scene containing exactly those visible lights.
// Program cache keys are independent of Scene identity: actual render will
// reconnect the same shader to the real render state's uniforms.
export function buildLightScene(T,scene,lights){
 const target=new T.Scene();
 target.fog=scene.fog;target.environment=scene.environment;
 target.environmentRotation.copy(scene.environmentRotation);target.environmentIntensity=scene.environmentIntensity;
 target.children=lights.map(o=>Object.assign(Object.create(o),{children:[]}));
 return target;
}
export function visibleLights(scene,camera){
 const lights=[];
 scene.traverseVisible(o=>{if((o.isLight||o.isLightProbeGrid)&&o.layers.test(camera.layers))lights.push(o);});
 return lights;
}
export function compileLighting(T,renderer,scene,camera){
 const raw=visibleLights(scene,camera).filter(o=>o.isLight);
 const lightScene=buildLightScene(T,scene,raw);
 const lights=raw.map(o=>[o.type,!!o.castShadow,!!o.map].join(':'));
 renderer.compile(new T.Group(),camera,scene);
 const key=JSON.stringify([lights.sort(),scene.fog?.constructor?.name,scene.environment?.uuid,
  renderer.outputColorSpace,renderer.toneMapping,renderer.shadowMap.enabled,renderer.shadowMap.type,
  renderer.localClippingEnabled,renderer.clippingPlanes?.length,camera.layers.mask]);
 return {scene:lightScene,key};
}
export async function compileSlices(T,renderer,scene,camera,objects,target,{depth=false,stopped=()=>false,software=false,lighting=null,bindingContext=null,skipBindings=false,onProgress}={}){
 const previous=renderer.getRenderTarget(),pause=framePause();
 const lightScene=lighting?.scene??scene;
 let known;
 if(lighting&&bindingContext===null){
  const cache=warmState(renderer).compiled,key=lighting.key+'|'+(target?'linear':'display')+'|'+depth;
  known=cache.get(key);if(!known){known=new Set();cache.set(key,known);}
  objects=objects.filter(o=>materialKeys(o).some(k=>!known.has(k)));
 }
 const bindingScope=bindingContext===null?null:JSON.stringify([bindingContext,!!target,target?.texture?.colorSpace,!!target?.isXRRenderTarget,depth]);
 if(bindingScope!==null){
  // Keep each material's own uniforms and vertex layouts. Thousands of
  // repeated campus props can still share a single binding per layout.
  const missing=[],seen=new Map();
  let signature=sliceSignatures();
  for(let i=0;i<objects.length;i++){
   if(stopped())return 0;
   const object=objects[i];
   let fresh=false;
   for(const material of materialsOf(object)){
    let keys=seen.get(material);
    if(!keys)seen.set(material,keys=new Set());
    const key=bindingKey(object,material,material.transparent,signature);
    if(!keys.has(key)){keys.add(key);fresh=true;}
   }
   if(fresh&&(!skipBindings||!bindingReady(renderer,object,bindingScope)))missing.push(object);
   if((i&127)===127&&pause.due(performance.now())){await pause();signature=sliceSignatures();}
  }
  objects=missing;
 }
 let size=software?12:16,cheap=0,budgetStart=performance.now();
 let submitted=renderer.info?.programs?.length??0,work=0;
 for(let i=0;i<objects.length;){
  if(stopped())return work;
  // Shadow renderBufferDirect supplies Three's empty (no fog) scene,
  // but uses the parent render state's actual light/shadow counts.
  const fog=lightScene.fog,slice=objects.slice(i,i+size);
  const begin=performance.now();
  try{
   if(depth)lightScene.fog=null;
   renderer.setRenderTarget(target);
   renderer.compile(compileView(T,slice),camera,lightScene);
   work+=slice.length;
   if(bindingScope!==null)for(const object of slice)rememberBindings(renderer,object,bindingScope);
   if(known)for(const object of slice)for(const key of materialKeys(object))known.add(key);
  }finally{
   renderer.setRenderTarget(previous);
   if(depth)lightScene.fog=fog;
  }
  i+=slice.length;
  onProgress?.(i/objects.length);
  // Drivers can block even with hardware acceleration. Shrink the next
  // compile batch on a slow call, and grow only after three cheap calls.
  const elapsed=performance.now()-begin;
  if(elapsed>7){size=Math.max(2,Math.floor(size/2));cheap=0;}
  else if(elapsed>3)cheap=0;
  else if(++cheap>=3){size=Math.min(software?18:16,size+3);cheap=0;}
  if(software&&(renderer.info?.programs?.length??0)-submitted>=Math.max(16,size*2)){
   // Without KHR parallel compilation, large simultaneous shader queues
   // stall the first active-uniform query and every upload behind it.
   await settlePrograms(renderer,renderer.getContext(),stopped,afterPaint,true);
   submitted=renderer.info?.programs?.length??0;
   budgetStart=performance.now();
  }else if(performance.now()-budgetStart>=7){
   await pause();
   budgetStart=performance.now();
  }
 }
 return work;
}
