import {gateProgress} from './loading/map-progress.mjs';
import {prepareWalkStream} from './walk-stream.mjs';
import {drainGpu,warmStates,warmState,uploadMaps} from './startup-resources.mjs';
import {deferTurn,preparingGate,primingTurn} from './startup-idle.mjs';
import {softwareContext,representativeMeshes} from './startup-materials.mjs';
import {shadowViews,settlePrograms,compileLighting,compileSlices} from './startup-programs.mjs';
import {reflectionObjects} from './startup-era.mjs';
import {framePause,afterPaint} from './build-stages.mjs';
import {STARTUP_COMPILER_TIMEOUT_MS,STARTUP_FENCE_TIMEOUT_MS} from './startup-readiness.mjs';
import {queueRigDraw} from './startup-rig.mjs';

export {drainGpu,clearStartupWarmup} from './startup-resources.mjs';
export {shadowProgramMaterial} from './startup-programs.mjs';
export {prepareEraView} from './startup-era.mjs';
export {warmCampusIdle} from './startup-idle.mjs';

// From Block B the camera can see across cells to Block H, the Library
// forecourt and CITC. Submit only shader layouts, never the geometry or
// distant maps. representativeMeshes deduplicates repeated instances.
const junctionMaterials=new Set([
 'Library ceramic pavers','apartment glazing','Teaching / signs',
 'Teaching / leaf','Teaching / paint','Hot-dip galvanized steel',
 'walkway galvanized metal'
]);
const citcMaterials=new Set(['Teaching / tile','moss','laterite']);
const citcDetails=new Set(['Red Bricks · extinguisher','Block A · sheltered crossing details']);
function junctionLayout(o,film,yum,citc){
 if(!o.isMesh)return false;
 if(yum&&o.material?.name==='Library ceramic pavers')return true;
 if(citc&&(citcMaterials.has(o.material?.name)||citcDetails.has(o.parent?.name)||
    o.name==='CPUS north / soffit'||o.name==='CPUS north / fascia'))return true;
 if(o.userData?.warmWalk||o.name.startsWith('Shuttle / ')||
    o.name.startsWith('Library / outer / ')||o.name==='Library / contact floor')return true;
 return film&&junctionMaterials.has(o.material?.name);
}

export async function prepareStartupView(T, renderer, scene, camera, offscreen, {walking=false,reflection=false,software=false,student=null,ahead=null,textures:extraTextures=[],fenceTimeoutMs=STARTUP_FENCE_TIMEOUT_MS,compilerTimeoutMs=STARTUP_COMPILER_TIMEOUT_MS}={}) {
 const gl=renderer.getContext();
 const progress=walking?gateProgress.get(renderer):null;
 if(gl.isContextLost())return {ready:false,reason:'context-lost'};
 if(typeof renderer.compileAsync!=='function')return {ready:false,reason:'unsupported'};
 const state=warmState(renderer),fenceSupported=['fenceSync','clientWaitSync','deleteSync','flush'].every(key=>typeof gl[key]==='function');
 let invalidated=false,notifyLoss;
 const lost=new Promise(resolve=>{notifyLoss=()=>{invalidated=true;resolve('context-lost');};});
 const stopped=()=>invalidated||gl.isContextLost()||renderer.getContext()!==gl||warmStates.get(renderer)!==state;
 const failed=reason=>({ready:false,reason:stopped()?'context-lost':reason});
 const success=()=>stopped()?failed('context-lost'):{ready:true,reason:'ready'};
 gl.canvas?.addEventListener('webglcontextlost',notifyLoss,{once:true});
 try{
 if(renderer.isWebGLRenderer&&!fenceSupported)return failed('unsupported');

 scene.updateMatrixWorld();
 camera.updateMatrixWorld();
 const frustum = new T.Frustum().setFromProjectionMatrix(
  new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
 );
 // Prepare the full turn once under the initial loading screen. Keep the
 // live dive, other destinations and software rendering on their usual budgets.
 const primeTurn=walking&&!software&&primingTurn(renderer);
 const view = new T.Group(),near=[],upcoming=[];
 const origin=primeTurn?new T.Vector3().setFromMatrixPosition(camera.matrixWorld):null;
 const bound=primeTurn?new T.Sphere():null;
 scene.traverseVisible(o => {
  if (!(o.isMesh || o.isLine || o.isPoints))return;
  if(!o.layers.test(camera.layers)){
   if(walking&&!software&&ahead?.has(o))upcoming.push(o);
   return;
  }
  near.push(o);
  if(o.frustumCulled&&!frustum.intersectsObject(o)){
   if(!primeTurn)return;
   // Distant cells behind the camera use the idle compiler. First-turn
   // and known junction layouts are included even behind inactive layers.
   const b=o.boundingSphere??o.geometry?.boundingSphere;
   if(b&&bound.copy(b).applyMatrix4(o.matrixWorld).distanceToPoint(origin)>55)return;
  }
  // Read-only references. Object3D.add would reparent live campus geometry.
  view.children.push(o);
 });
 // Environment map preparation can flush pending GPU work. Do it before
 // submitting the other shaders to the driver for parallel compilation.
 view.children.sort((a,b) => Number(!!b.material?.envMap) - Number(!!a.material?.envMap));
 if(primeTurn){
  // These entrances face away from the next visible block. Compile only
  // local turn layouts, without uploading distant textures at Gate 1.
  const yum=Math.hypot(origin.x+42.48,origin.z-17.45)<25;
  const citc=Math.hypot(origin.x+105.4,origin.z-117.6)<25;
  scene.traverse(o=>{
   if(junctionLayout(o,offscreen,yum,citc))upcoming.push(o);
  });
 }
 const previous = renderer.getRenderTarget();
 // Real WebGL can warm both output types and its separate shadow pass.
 // The small renderer fixture / fallback path below still checks the exact
 // visible-view contract without requiring WebGL or its internal cache.
 if(renderer.compile&&renderer.info?.programs&&renderer.shadowMap){
  const shadowTarget=new T.WebGLRenderTarget(1,1);
  const target=offscreen?shadowTarget:null;
  const textures=new T.Group();
  textures.children=[...view.children];
  try{
   // SwiftShader can take seconds to retire each upload fence; waiting after
   // every texture or a handful of shader links starves first entry. Use
   // the previously exercised software path: submit real view work in
   // cooperative slices, settle the link queue once and upload only the
   // entry camera's surface maps, then one final GPU fence. Offscreen and
   // hidden maps are still rendered normally and warmed by the idle path.
   if(software){
    const skipBindings=state.softwareReady.has(scene),bindingContext=softwareContext(renderer,scene,camera);
    const lighting=compileLighting(T,renderer,scene,camera);
    const options={stopped,bindingContext,skipBindings,lighting};
    // Match the two camera frusta. An object outside both can still cast
    // a shadow, but its colour shader can wait for the idle pass.
    const reflected=walking?reflectionObjects(T,camera,reflection,near,view.children):[];
    const main=offscreen&&reflected.length?[...new Set([...view.children,...reflected])]:view.children;
    let work=await compileSlices(T,renderer,scene,camera,main,target,{...options,onProgress:progress?.layout});
    if(walking&&!stopped()){
     if(reflected.length&&!offscreen)work+=await compileSlices(T,renderer,scene,camera,reflected,shadowTarget,options);
     const depth=await shadowViews(T,renderer,scene,camera,near,false,stopped);
     work+=await compileSlices(T,renderer,scene,camera,depth.views,shadowTarget,{...options,depth:true});
    }
    if(stopped())return failed('context-lost');
    const settled=await settlePrograms(renderer,gl,stopped,afterPaint,software,null,fenceSupported,fenceTimeoutMs,progress?.link);
    if(settled<0||stopped()){state.softwareReady.delete(scene);return failed('program-fence');}
    work+=settled;
    progress?.textures();
    work+=await uploadMaps(renderer,view,gl,{serialFences:false,stopped,extraTextures});
    if(stopped())return failed('context-lost');
    // A completed no-work revisit needs no additional driver round-trip.
    // Never mark a new scene ready when the previous fence timed out.
    if(!skipBindings||work>0){
     if(await drainGpu(gl,{stopped,timeoutMs:fenceTimeoutMs})&&!stopped())state.softwareReady.add(scene);
     else {state.softwareReady.delete(scene);return failed('final-fence');}
    }
    return success();
   }
   const lighting=compileLighting(T,renderer,scene,camera);
   // Programs are cached by GPU feature layout, not by mesh count.
   // Do not send every one of the thousands of repeated surfaces to the
   // driver; compile one representative per shader variant instead.
   // Student instances are created only as the camera approaches them.
   // Compile the shared rig's exact skinned layouts without mounting it.
   const turn=[],colorMeshes=[...view.children];
   student?.traverseVisible(o=>{
    if(o.isMesh&&o.material&&o.layers.test(camera.layers)){turn.push(o);colorMeshes.push(o);}
   });
   // Only queue idle work on the actual dive. The initial warm-up covers
   // every active layer and has no player idle period before the overview.
   const defer=walking&&!primeTurn&&preparingGate(renderer);
   if(defer)deferTurn(renderer,near,upcoming,view.children);
   if(walking&&!defer&&!primeTurn){
    // The shuttle and roadside signs start behind the player. A turn can
    // expose their entire material set in one frame. Limit extra texture
    // uploads to meshes whose world bounds reach the immediate area.
    const eye=new T.Vector3().setFromMatrixPosition(camera.matrixWorld),sphere=new T.Sphere();
    const front=new Set(view.children);
    for(const o of near){
     if(front.has(o))continue;
     colorMeshes.push(o);
     const bounds=o.boundingSphere??o.geometry?.boundingSphere;
     if(bounds&&sphere.copy(bounds).applyMatrix4(o.matrixWorld).distanceToPoint(eye)<=80)turn.push(o);
    }
   }
   textures.children.push(...turn);
   // Only prepare program variants for upcoming cells. Leave textures,
   // shadow casters and the first draw limited to the current surroundings.
   const main=await representativeMeshes(defer?colorMeshes:colorMeshes.concat(upcoming),stopped);
   await compileSlices(T,renderer,scene,camera,main,target,{stopped,software,lighting,onProgress:progress?.layout});
   if(walking){
    // The reflected view uses a different frustum but the same real render
    // target colour space as the film pass. Keep this to objects that can
    // actually participate in the first draw; warm later views during idle.
    const reflected=reflectionObjects(T,camera,reflection,near,view.children);
    if(reflected.length){
     const color=await representativeMeshes(reflected,stopped);
     await compileSlices(T,renderer,scene,camera,color,shadowTarget,{stopped,software,lighting});
     textures.children.push(...reflected);
    }
    const depth=await shadowViews(T,renderer,scene,camera,near,false,stopped);
    await compileSlices(T,renderer,scene,camera,depth.views,shadowTarget,{depth:true,stopped,software,lighting});
    textures.children.push(...depth.casters);
   }
   if(stopped())return failed('context-lost');
   // Feed the texture queue while the driver is still compiling. A single
   // final fence protects both queues. Legacy drivers retain serial uploads.
   const overlap=(primeTurn||!walking)&&renderer.extensions?.has?.('KHR_parallel_shader_compile');
   if(overlap)await uploadMaps(renderer,textures,gl,{stopped,extraTextures,serialFences:false});
   if(await settlePrograms(renderer,gl,stopped,afterPaint,software,null,fenceSupported,fenceTimeoutMs,progress?.link)<0||stopped())return failed('program-fence');
   progress?.textures();
   if(!overlap)await uploadMaps(renderer,textures,gl,{stopped,extraTextures});
   // The first pass has no shadow textures yet. Bind the final set during
   // the hidden landing pass once the spawn shadow map has been rendered.
   if((defer||primeTurn)&&!offscreen&&camera.aspect<1&&student&&!stopped())queueRigDraw(renderer,lighting.scene,student);
   if(walking&&!stopped())prepareWalkStream(T,renderer,scene,camera,offscreen,lighting,ahead,state,student);
   return await drainGpu(gl,{stopped,timeoutMs:fenceTimeoutMs})?success():failed('final-fence');
  }finally{renderer.setRenderTarget(previous);shadowTarget.dispose();}
 }
 const before=new Set(renderer.info?.programs);
 // Three selects different shader variants for linear offscreen rendering.
 // Match the existing film pass without allocating another full-size buffer.
 const target = offscreen ? new T.WebGLRenderTarget(1,1) : null;
 let ready;
 try {
  // Large submissions can saturate the driver's command buffer and block
  // input. Submit small groups first, yielding with the real target restored.
  // compileAsync then checks the cached programs for the complete view.
  if(view.children.length>64 && renderer.compile){
   const batch=new T.Group();
   let start=performance.now();
   for(let i=0;i<view.children.length;i+=24){
    if(stopped())return failed('context-lost');
    batch.children=view.children.slice(i,i+24);
    renderer.setRenderTarget(target);
    renderer.compile(batch,camera,scene);
    renderer.setRenderTarget(previous);
    if(performance.now()-start>6){
     await afterPaint();
     start=performance.now();
    }
   }
  }
  if(stopped())return failed('context-lost');
  renderer.setRenderTarget(target);
  ready = renderer.compileAsync(view, camera, scene);
 } finally {
  renderer.setRenderTarget(previous);
  target?.dispose();
 }
 // A lost context invalidates the programs being polled. Let the recovery
 // handler resume rendering even if the old compile promise never resolves.
 let timer;
 try {
  if(stopped())return failed('context-lost');
  const outcome=await Promise.race([Promise.resolve(ready).then(()=> 'compiled'),lost,new Promise(resolve=>{timer=setTimeout(()=>resolve('compiler-timeout'),compilerTimeoutMs);})]);
  if(outcome!=='compiled'||stopped())return failed(outcome);
  const fresh=renderer.info?.programs?.filter(program=>!before.has(program))??[];
  if(fresh.length){
   // Three defers uniform/attribute lookup until the first real draw.
   // Resolve those new programs incrementally, before texture uploads
   // can flush the compiler queue in the middle of a frame.
   if(fenceSupported&&!await drainGpu(gl,{stopped,timeoutMs:fenceTimeoutMs}))return failed('program-fence');
   const pause=framePause();
   for(const program of fresh){
    if(stopped())return failed('context-lost');
    program.getUniforms?.();
    await pause();
   }
  }
  if(stopped())return failed('context-lost');
  await uploadMaps(renderer,view,gl,{stopped,extraTextures});
  return await drainGpu(gl,{stopped,timeoutMs:fenceTimeoutMs})?success():failed(fenceSupported?'final-fence':'unsupported');
 } finally {clearTimeout(timer);}
 }finally{gl.canvas?.removeEventListener('webglcontextlost',notifyLoss);}
}
