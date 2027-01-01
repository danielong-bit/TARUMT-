import {drainGpu,warmStates,warmState,textureCandidates,uploadMaps,materialsOf} from './startup-resources.mjs';
import {sliceSignatures,bindingKey,recordBinding,hasBinding,softwareContext} from './startup-materials.mjs';
import {compileView,shadowViews,settlePrograms,buildLightScene} from './startup-programs.mjs';
import {framePause,afterPaint} from './build-stages.mjs';
import {phaseChangesTransparency,setEraTransparent,eraFeatureVersion} from './era-materials.mjs';

export function reflectionObjects(T,camera,mirror,near,view,forceVisible=false){
 if(!mirror||(!mirror.visible&&!forceVisible)||!view.includes(mirror))return [];
 const n=new T.Vector3(0,0,1).transformDirection(mirror.matrixWorld);
 const origin=new T.Vector3().setFromMatrixPosition(mirror.matrixWorld);
 const reflected=camera.clone(),delta=camera.position.clone().sub(origin);
 if(delta.dot(n)<0&&!mirror.forceUpdate)return [];
 reflected.position.copy(origin).add(delta.reflect(n));
 const direction=new T.Vector3(0,0,-1).applyQuaternion(camera.quaternion).reflect(n);
 reflected.up.set(0,1,0).applyQuaternion(camera.quaternion).reflect(n);
 reflected.lookAt(reflected.position.clone().add(direction));reflected.updateMatrixWorld();
 const f=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(reflected.projectionMatrix,reflected.matrixWorldInverse));
 return near.filter(o=>o!==mirror&&(!o.frustumCulled||f.intersectsObject(o)));
}

// Read the actual phase-visible scope without toggling any live root. Only
// explicitly listed era roots may override their current visibility. Interior
// culling, hidden descendants and camera layers continue to apply.
async function eraScope(T,scene,camera,phase,roots,reflection,stopped){
 const overrides=new Map(),stack=[scene],meshes=[],lights=[],view=[],pause=framePause();
 for(const root of roots.present)if(root)overrides.set(root,phase!==1);
 for(const root of roots.after)if(root)overrides.set(root,phase!==0);
 const frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 let count=0;
 while(stack.length){
  if(stopped())return null;
  const o=stack.pop();
  if(++count%64===0&&pause.due(performance.now()))await pause();
  if(stopped())return null;
  if(!(overrides.has(o)?overrides.get(o):o.visible))continue;
  if(o.layers.test(camera.layers)){
   if(o.isLight||o.isLightProbeGrid)lights.push(o);
   if((o.isMesh||o.isPoints||o.isLine||o.isSprite)&&o.material){
    meshes.push(o);
    if(!o.frustumCulled||frustum.intersectsObject(o))view.push(o);
   }
  }
  for(let i=o.children.length-1;i>=0;i--)stack.push(o.children[i]);
 }
 // A dry present-era view can enable the already-placed mirror on transition.
 // Warm its current local frustum only; never submit a hidden reflection draw.
 const mirrorInView=reflection&&reflection.layers.test(camera.layers)&&(!reflection.frustumCulled||frustum.intersectsObject(reflection));
 if(mirrorInView&&!view.includes(reflection)&&phase>0)view.push(reflection);
 return {lights,meshes,view,reflected:reflectionObjects(T,camera,reflection,meshes,view,phase>0)};
}
function eraBinding(state,renderer,m,scope,key,extra){
 return hasBinding(renderer,m,extra?.get(m)?.get(scope)?.get(key)??state.eraBindings.get(m)?.get(scope)?.get(key)??state.softwareBindings.get(m)?.get(scope)?.get(key));
}
// Compile actual material bindings once per local geometry/phase layout. A
// temporary transparent flag exists only during a synchronous compile call;
// its restored material version invalidates the active runtime binding, while
// eraFeatureVersion keeps the retained equivalent program reusable across T.
async function compileEraMeshes(T,renderer,camera,objects,lightScene,target,context,phase,depth,state,records,stopped,result,software){
 const scope=JSON.stringify([context,!!target,target?.texture?.colorSpace,!!target?.isXRRenderTarget,depth]);
 const pause=framePause(),seen=new Map(),pending=[];
 let n=0,signature=sliceSignatures();
 for(const o of objects){
  if(stopped())return;
  for(const m of materialsOf(o)){
   if(!m.visible)continue;
   const transparent=!depth&&phaseChangesTransparency(m)?phase===.5:m.transparent;
   const key=bindingKey(o,m,transparent,signature);
   let keys=seen.get(m);if(!keys)seen.set(m,keys=new Set());
   if(keys.has(key))continue;keys.add(key);
   if(!eraBinding(state,renderer,m,scope,key,records))
    pending.push({o,m,transparent,key});
  }
  if(++n%128===0&&pause.due(performance.now())){await pause();signature=sliceSignatures();}
 }
 const prior=renderer.getRenderTarget();
 let startPrograms=renderer.info.programs.length,budgetStart=performance.now();
 for(let i=0;i<pending.length;i+=12){
  if(stopped())return;
  const slice=pending.slice(i,i+12),saved=new Map(),fog=lightScene.fog;
  try{
   for(const {m,transparent} of slice)if(!saved.has(m)){
    saved.set(m,{transparent:m.transparent,side:m.side});
    if(m.transparent!==transparent)setEraTransparent(m,transparent);
   }
   if(depth)lightScene.fog=null;
   renderer.setRenderTarget(target);
   // Count attempted submissions too: a compiler exception may have queued
   // actual GPU work before throwing, requiring the final cleanup fence.
   result.submitted+=slice.length;
   renderer.compile(compileView(T,slice.map(({o,m})=>Object.assign(Object.create(o),{material:m,children:[]}))),camera,lightScene);
  }finally{
   renderer.setRenderTarget(prior);lightScene.fog=fog;
   for(const [m,flags] of saved){
    if(m.transparent!==flags.transparent)setEraTransparent(m,flags.transparent);
    if(m.side!==flags.side){m.side=flags.side;m.needsUpdate=true;}
   }
  }
  for(const {m,key} of slice)recordBinding(renderer,records,m,scope,key);
  // Software drivers can queue costly links without KHR. Bound the number
  // of fresh programs pending, while still allowing shared cached variants
  // and hardware compilers to proceed without a per-object fence.
  if(software&&renderer.info.programs.length-startPrograms>=16){
   const count=await settlePrograms(renderer,renderer.getContext(),stopped,afterPaint,true,null,true);
   if(count<0){if(stopped())return;throw Error('era shader fence did not finish');}
   result.settled+=count;startPrograms=renderer.info.programs.length;budgetStart=performance.now();
  }else if(performance.now()-budgetStart>=7){
   await pause();budgetStart=performance.now();
  }
 }
}
function addCasterTextures(casters,maps){
 for(const o of casters)for(const m of materialsOf(o)){
  if(!m.visible)continue;
  // Actual caster maps (not just the cached representative material's maps).
  for(const key of ['map','alphaMap','displacementMap'])if(m[key])maps.add(m[key]);
  for(const custom of [o.customDepthMaterial,o.customDistanceMaterial]){
   if(!custom)continue;
   for(const key of ['map','alphaMap','displacementMap'])if(custom[key])maps.add(custom[key]);
   if(custom.isShaderMaterial)for(const u of Object.values(custom.uniforms??{}))if(u?.value?.isTexture)maps.add(u.value);
  }
 }
}
// Exclusive loading-only helper. No extra full campus render, no geometry
// uploads, no claim of readiness for other poses. Caller must keep the current
// rendered frame and own the renderer until this promise (including cleanup
// fence on cancellation/failure) resolves.
export async function prepareEraView(T,renderer,scene,camera,offscreen,{
 present,after,presentRoots=[],afterRoots=[],to=1,reflection=null,software=false,
 textures=[],isStopped=()=>false,fenceTimeoutMs=10000
}={}){
 const gl=renderer.getContext(),state=warmState(renderer),prior=renderer.getRenderTarget();
 const result={ready:false,submitted:0,uploaded:0,settled:0,drained:true,reason:'unsupported'};
 if(!present||!after||typeof renderer.compile!=='function'||!renderer.info?.programs||!renderer.shadowMap||!gl.fenceSync)return result;
 const stopped=()=>isStopped()||gl.isContextLost()||renderer.getContext()!==gl||warmStates.get(renderer)!==state;
 const roots={present:[present,...presentRoots],after:[after,...afterRoots]};
 const target=new T.WebGLRenderTarget(1,1),records=new Map(),maps=new Set(textures),uploads=[];
 let workPending=false,uploadAttempted=false;
 try{
  if(stopped()){result.reason='cancelled';return result;}
  scene.updateMatrixWorld();camera.updateMatrixWorld();
  for(const phase of [.5,to===1?1:0]){
   const scope=await eraScope(T,scene,camera,phase,roots,reflection,stopped);
   if(!scope||stopped()){result.reason='cancelled';return result;}
   const lightScene=buildLightScene(T,scene,scope.lights);
   const context=softwareContext(renderer,scene,camera,scope.lights);
   const main=offscreen?[...scope.view,...scope.reflected]:scope.view;
   await compileEraMeshes(T,renderer,camera,main,lightScene,offscreen?target:null,context,phase,false,state,records,stopped,result,software);
   if(!offscreen&&scope.reflected.length)await compileEraMeshes(T,renderer,camera,scope.reflected,lightScene,target,context,phase,false,state,records,stopped,result,software);
   const depth=await shadowViews(T,renderer,scene,camera,scope.meshes,false,stopped,scope.lights);
   if(stopped()){result.reason='cancelled';return result;}
   await compileEraMeshes(T,renderer,camera,depth.views,lightScene,target,context,phase,true,state,records,stopped,result,software);
   for(const map of textureCandidates({children:[...scope.view,...scope.reflected]},[]))maps.add(map);
   addCasterTextures(depth.casters,maps);
   if(stopped()){result.reason='cancelled';return result;}
  }
  workPending=result.submitted>0||renderer.info.programs.some(p=>!state.programs.has(p));
  const settled=await settlePrograms(renderer,gl,stopped,afterPaint,software,null,true,fenceTimeoutMs);
  if(settled<0){result.reason=stopped()?'cancelled':'program-fence';return result;}
  result.settled+=settled;
  // settlePrograms strictly fenced all prior compilation if it found fresh
  // programs. Only subsequent actual uploads need a second fence.
  if(settled>0)workPending=false;
  if(stopped()){result.reason='cancelled';return result;}
  result.uploaded=await uploadMaps(renderer,{children:[]},gl,{serialFences:false,stopped,extraTextures:maps,onUpload:(m,v)=>uploads.push([m,v]),onAttempt:()=>{uploadAttempted=true;}});
  workPending=workPending||uploads.length>0;
  if(stopped()){result.reason='cancelled';return result;}
  // No driver fence on a genuinely zero-work revisit. Otherwise all queued
  // compilation/uniform work and uploaded textures must retire before ready.
  if(workPending){
   result.drained=await drainGpu(gl,{timeoutMs:fenceTimeoutMs});
   if(!result.drained){result.reason='final-fence';return result;}
   workPending=false;
  }
  if(stopped()){result.reason='cancelled';return result;}
  for(const [m,scopes] of records){
   let existing=state.eraBindings.get(m);if(!existing)state.eraBindings.set(m,existing=new Map());
   for(const [scope,keys] of scopes){
    let current=existing.get(scope);if(!current)existing.set(scope,current=new Map());
    for(const [key,entry] of keys)if(entry.version===eraFeatureVersion(m))current.set(key,entry);
   }
  }
  result.ready=true;result.reason='ready';
  return result;
 }catch(error){result.reason='error';result.error=String(error?.message??error);return result;}
 finally{
  try{renderer.setRenderTarget(prior);}catch(error){result.ready=false;result.reason='target-restore';result.error=String(error?.message??error);}
  if(!result.ready){
   // A cancelled request may already have compiled or uploaded. Do not
   // return ownership until a cancellation-independent cleanup fence retires.
   if(result.submitted||uploadAttempted||workPending){
    if(!gl.isContextLost()&&renderer.getContext()===gl){
     try{result.drained=await drainGpu(gl,{timeoutMs:fenceTimeoutMs});}catch{result.drained=false;}
    }else result.drained=false;
   }
   for(const [map,version] of uploads)if(state.uploaded.get(map)===version)state.uploaded.delete(map);
  }
  result.uploaded=uploads.length;
  target.dispose();
 }
}
