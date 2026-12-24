import {afterPaint,framePause} from './build-stages.mjs';

// compileAsync normally traverses every mesh, including the hidden era and
// culled interiors. Restrict the warm-up to what the first camera can see.
// Drivers without KHR_parallel_shader_compile can report "ready" while the
// compiler is still running. Never block the UI thread waiting on a fence.
export async function drainGpu(gl){
 if(!gl.fenceSync||gl.isContextLost())return false;
 const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
 if(!fence)return false;
 let status;
 try{
  gl.flush();
  const start=performance.now();
  while(!gl.isContextLost()){
   status=gl.clientWaitSync(fence,0,0);
   if(status!==gl.TIMEOUT_EXPIRED||performance.now()-start>10000)break;
   await afterPaint();
  }
 }finally{gl.deleteSync(fence);}
 return !gl.isContextLost()&&(status===gl.ALREADY_SIGNALED||status===gl.CONDITION_SATISFIED);
}

// State belongs to a renderer/context, not the JS texture object: a context
// restore must re-upload even textures that were submitted before it was lost.
const warmStates=new WeakMap();
function warmState(renderer){
 let state=warmStates.get(renderer);
 if(!state){
  state={uploaded:new WeakMap(),programs:new WeakSet(),depth:new Map(),compiled:new Map(),softwareBindings:new WeakMap(),softwareReady:new WeakSet()};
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
function hasUploaded(renderer,map){return warmState(renderer).uploaded.get(map)===map.version;}
function rememberUpload(renderer,map){warmState(renderer).uploaded.set(map,map.version);}
// Include the actual surface slots used by the campus. In particular, the
// pool water and metalwork otherwise upload their normal/sky maps at arrival.
const MAP_KEYS=['map','alphaMap','bumpMap','roughnessMap','emissiveMap','normalMap','envMap','aoMap','lightMap','metalnessMap',
 'displacementMap','matcap','gradientMap','clearcoatMap','clearcoatNormalMap','clearcoatRoughnessMap','transmissionMap','thicknessMap',
 'iridescenceMap','iridescenceThicknessMap','sheenColorMap','sheenRoughnessMap','specularMap','specularColorMap','specularIntensityMap','anisotropyMap'];
const waitIdle=(delay)=>typeof globalThis.requestIdleCallback==='function'
 ?new Promise(resolve=>globalThis.requestIdleCallback(()=>resolve(),{timeout:1500}))
 :new Promise(resolve=>setTimeout(resolve,delay));

// Upload only the maps used by the first camera. Without this, the first
// interactive draw also has to transfer all the canvas and raster images.
function textureBytes(map){
 const images=Array.isArray(map.image)?map.image:[map.image];
 return images.reduce((bytes,image)=>bytes+Math.max(1,image?.width??1)*Math.max(1,image?.height??1)*4,0)*4/3;
}
function* textureCandidates(view,explicit){
 yield* explicit;
 for(const object of view.children){
  for(const material of materialsOf(object)){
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
async function uploadMaps(renderer,view,gl,{serialFences=true,stopped=()=>false,extraTextures=[]}={}){
 if(!renderer.initTexture)return 0;
 const seen=new Set();
 let start=performance.now(),queued=0,uploads=0;
 const limit=6*1024*1024;
 for(const map of textureCandidates(view,extraTextures)){
    if(!map?.isTexture || !map.image || map.isRenderTargetTexture || seen.has(map) || hasUploaded(renderer,map))continue;
    if(stopped()||gl.isContextLost())return uploads;
    const bytes=textureBytes(map);
    // gl.texSubImage2D can synchronously wait for a saturated GPU process.
    // Drain actual preceding upload work before submitting another batch.
    if(serialFences&&queued&&queued+bytes>limit){
     await drainGpu(gl);
     await afterPaint();
     if(stopped()||gl.isContextLost())return uploads;
     queued=0;start=performance.now();
    }
    seen.add(map);
    renderer.initTexture(map);
    uploads++;
    rememberUpload(renderer,map);
    queued+=bytes;
    if(performance.now()-start>6){
     await afterPaint();
     start=performance.now();
    }
 }
 return uploads;
}

// r185's WebGLPrograms key depends on material features AND the mesh layout.
// A shared material can therefore own several programs. Match the feature
// switches (not colour/intensity uniforms); don't substitute a plain box for
// an instanced / skinned / morphed mesh.
function programSignature(o,m){
 const g=o.geometry,attributes=g?.attributes??{},morph=g?.morphAttributes??{};
 const switches=[m.type,m.customProgramCacheKey?.(),JSON.stringify(m.defines??{}),m.side,m.normalMapType,m.precision,
  m.transparent,m.blending,m.forceSinglePass,m.vertexColors,m.flatShading,m.fog,m.toneMapped,m.dithering,m.wireframe,
  m.premultipliedAlpha,m.alphaHash,m.alphaToCoverage,m.alphaTest>0,m.clearcoat>0,m.iridescence>0,m.sheen>0,m.transmission>0,
  m.dispersion>0,m.anisotropy>0,m.combine,m.sizeAttenuation,m.depthPacking,m.glslVersion,m.shadowSide,
  m.clipShadows,m.clipIntersection,m.clippingPlanes?.length,m.vertexShader,m.fragmentShader,
  o.isInstancedMesh,!!o.instanceColor,!!o.morphTexture,o.isSkinnedMesh,o.isBatchedMesh,!!o._colorsTexture,o.isPoints,
  !!attributes.position,!!attributes.normal,!!attributes.tangent,!!attributes.uv,attributes.color?.itemSize,
  morph.position?.length,morph.normal?.length,morph.color?.length];
 for(const k of MAP_KEYS){
  const t=m[k];switches.push(t?[(t.channel??0),t.mapping,t.isVideoTexture,t.format,t.colorSpace,k==='envMap'?(t.image?.height??t.image?.[0]?.height):''].join(':'):'');
 }
 return switches.join('|');
}
function materialKeys(o){return (Array.isArray(o.material)?o.material:[o.material]).filter(Boolean).map(m=>programSignature(o,m));}
// Only cache knowledge about the actual renderer's material binding, not a
// representative shader's global program. A second material using that same
// shader still needs its own uniforms. Material disposal/context restoration
// replaces the renderer property map and invalidates this checkpoint.
function bindingKey(o,m){
 const g=o.geometry;
 const attributes=Object.entries(g?.attributes??{}).sort(([a],[b])=>a.localeCompare(b)).map(([name,a])=>
  [name,a.itemSize,!!a.normalized,a.gpuType,!!a.isInstancedBufferAttribute,a.meshPerAttribute,!!a.isInterleavedBufferAttribute]);
 const morph=Object.entries(g?.morphAttributes??{}).sort(([a],[b])=>a.localeCompare(b)).map(([name,list])=>
  [name,list.map(a=>[a.itemSize,!!a.normalized,a.gpuType])]);
 return JSON.stringify([programSignature(o,m),m.index0AttributeName,m.extensions??null,
  m.envMap?.uuid,m.envMap?.version,attributes,morph,!!g?.morphTargetsRelative,!!g?.isInstancedBufferGeometry,
  !!o.isLine,!!o.isLineSegments,!!o.isSprite,!!o.receiveShadow]);
}
function actualMaterialPrograms(renderer,m){
 if(!renderer.properties?.has?.(m))return null;
 const programs=renderer.properties.get(m).programs;
 return programs instanceof Map&&programs.size?programs:null;
}
function materialsOf(o){return (Array.isArray(o.material)?o.material:[o.material]).filter(Boolean);}
function bindingReady(renderer,o,context){
 const bindings=warmState(renderer).softwareBindings,materials=materialsOf(o);
 return materials.length>0&&materials.every(m=>{
  const entry=bindings.get(m)?.get(context)?.get(bindingKey(o,m));
  const programs=actualMaterialPrograms(renderer,m);
  return !!entry&&entry.version===m.version&&entry.programs===programs&&programs.size>=entry.programCount;
 });
}
function rememberBindings(renderer,o,context){
 const bindings=warmState(renderer).softwareBindings;
 for(const m of materialsOf(o)){
  const programs=actualMaterialPrograms(renderer,m);if(!programs)continue;
  let scopes=bindings.get(m);if(!scopes){scopes=new Map();bindings.set(m,scopes);}
  let entries=scopes.get(context);if(!entries){entries=new Map();scopes.set(context,entries);}
  entries.set(bindingKey(o,m),{version:m.version,programs,programCount:programs.size});
 }
}
// Weather changes alter light intensities, colours, fog density and shader
// uniforms, not the shader's light count or fog class. A new light layout,
// environment image, render target or material feature still requires work.
function softwareContext(renderer,scene,camera){
 const lights=[];
 scene.traverseVisible(o=>{if((o.isLight||o.isLightProbeGrid)&&o.layers.test(camera.layers))
  lights.push([o.uuid,o.type,!!o.castShadow,o.map?.uuid??null]);});
 return JSON.stringify([scene.uuid,lights.sort(),scene.fog?.constructor?.name,scene.environment?.uuid,scene.environment?.version,
  renderer.outputColorSpace,renderer.toneMapping,renderer.shadowMap.enabled,renderer.shadowMap.type,
  renderer.localClippingEnabled,renderer.clippingPlanes?.length,renderer.capabilities?.logarithmicDepthBuffer,
  renderer.state?.buffers?.depth?.getReversed?.(),camera.layers.mask]);
}
function representativeMeshes(meshes){
 const seen=new Set(),result=[];
 for(const o of meshes){
  const keys=materialKeys(o);
  if(keys.some(k=>!seen.has(k))){
   for(const k of keys)seen.add(k);
   result.push(o);
  }
 }
 return result;
}
// Keep the original object's flags, geometry and material, but prevent
// compile()'s recursive traversal from re-entering its live sub-tree.
function compileView(T,objects){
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
async function shadowViews(T,renderer,scene,camera,meshes,all=false,stopped=()=>false){
 if(!renderer.shadowMap?.enabled)return {views:[],casters:[]};
 const lights=[];
 scene.traverseVisible(o=>{if(o.isLight&&o.castShadow&&o.shadow&&o.layers.test(camera.layers))lights.push(o);});
 const result=[],casters=new Set(),seen=new Set(),sources=new Set(),pause=framePause();
 let pending=0;
 for(const light of lights){
  let frustum;
  if(!all&&!light.isPointLight){
   light.shadow.updateMatrices(light);
   frustum=light.shadow.getFrustum();
  }
  for(const object of meshes){
   if(stopped())return {views:result,casters:[...casters]};
   if(++pending%32===0)await pause();
   if(!object.castShadow&&!(object.receiveShadow&&renderer.shadowMap.type===T.VSMShadowMap))continue;
   if(frustum&&object.frustumCulled&&!frustum.intersectsObject(object))continue;
   casters.add(object);
   const materials=Array.isArray(object.material)?object.material:[object.material];
   for(const source of materials){
    if(!source?.visible)continue;
    const sourceKey=programSignature(object,source)+'|'+light.isPointLight+'|'+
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
async function settlePrograms(renderer,gl,stopped=()=>false,yieldFrame=afterPaint,software=false,beforeQuery=null){
 const seen=warmState(renderer).programs;
 const programs=(renderer.info?.programs??[]).filter(p=>!seen.has(p));
 if(!programs.length)return 0;
 await drainGpu(gl);
 let start=performance.now(),settled=0;
 for(const program of programs){
  if(stopped()||gl.isContextLost()||beforeQuery&&!await beforeQuery())return settled;
  while(program.isReady&&!program.isReady()){
   if(stopped()||gl.isContextLost())return settled;
   await yieldFrame();
  }
  if(stopped()||gl.isContextLost()||beforeQuery&&!await beforeQuery())return settled;
  program.getUniforms?.();
  program.getAttributes?.();
  seen.add(program);
  settled++;
  if(!software||performance.now()-start>=6){await yieldFrame();start=performance.now();}
 }
 return settled;
}
// Three's compile() gathers lights with targetScene.traverseVisible for
// every submitted slice, even if the slice contains just one object. Prime
// the real scene's light state once (also used by its first shadow pass),
// then use a reference-only Scene containing exactly those visible lights.
// Program cache keys are independent of Scene identity: actual render will
// reconnect the same shader to the real render state's uniforms.
function compileLighting(T,renderer,scene,camera){
 const lightScene=new T.Scene();
 lightScene.fog=scene.fog;
 lightScene.environment=scene.environment;
 lightScene.environmentRotation.copy(scene.environmentRotation);
 lightScene.environmentIntensity=scene.environmentIntensity;
 const lights=[];
 scene.traverseVisible(o=>{
  if(o.isLight&&o.layers.test(camera.layers)){
   const proxy=Object.assign(Object.create(o),{children:[]});
   lightScene.children.push(proxy);
   lights.push([o.type,!!o.castShadow,!!o.map].join(':'));
  }
 });
 renderer.compile(new T.Group(),camera,scene);
 const key=JSON.stringify([lights.sort(),scene.fog?.constructor?.name,scene.environment?.uuid,
  renderer.outputColorSpace,renderer.toneMapping,renderer.shadowMap.enabled,renderer.shadowMap.type,
  renderer.localClippingEnabled,renderer.clippingPlanes?.length,camera.layers.mask]);
 return {scene:lightScene,key};
}
async function compileSlices(T,renderer,scene,camera,objects,target,{depth=false,stopped=()=>false,software=false,lighting=null,bindingContext=null,skipBindings=false}={}){
 const previous=renderer.getRenderTarget(),pause=framePause();
 const lightScene=lighting?.scene??scene;
 let known;
 if(lighting){
  const cache=warmState(renderer).compiled,key=lighting.key+'|'+(target?'linear':'display')+'|'+depth;
  known=cache.get(key);if(!known){known=new Set();cache.set(key,known);}
  objects=objects.filter(o=>materialKeys(o).some(k=>!known.has(k)));
 }
 const bindingScope=bindingContext===null?null:JSON.stringify([bindingContext,!!target,target?.texture?.colorSpace,!!target?.isXRRenderTarget,depth]);
 if(skipBindings&&bindingScope!==null){
  const missing=[];
  for(let i=0;i<objects.length;i++){
   if(stopped())return 0;
   if(!bindingReady(renderer,objects[i],bindingScope))missing.push(objects[i]);
   if((i&63)===63)await pause();
  }
  objects=missing;
 }
 let size=software?8:12,cheap=0;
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
  if(software){
   if(performance.now()-begin>12){size=Math.max(4,Math.floor(size/2));cheap=0;}
   else if(++cheap>=3){size=Math.min(12,size+2);cheap=0;}
  }
  if(software&&(renderer.info?.programs?.length??0)-submitted>=size){
   // Without KHR parallel compilation, large simultaneous shader queues
   // stall the first active-uniform query and every upload behind it.
   await settlePrograms(renderer,renderer.getContext(),stopped,afterPaint,true);
   submitted=renderer.info?.programs?.length??0;
  }
  await pause();
 }
 return work;
}

function reflectionObjects(T,camera,mirror,near,view){
 if(!mirror?.visible||!view.includes(mirror))return [];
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

export async function prepareStartupView(T, renderer, scene, camera, offscreen, {walking=false,reflection=false,software=false,textures:extraTextures=[]}={}) {
 const gl = renderer.getContext();
 if (gl.isContextLost() || typeof renderer.compileAsync !== 'function') return;
 scene.updateMatrixWorld();
 camera.updateMatrixWorld();
 const frustum = new T.Frustum().setFromProjectionMatrix(
  new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
 );
 const view = new T.Group(),near=[];
 scene.traverseVisible(o => {
  if (!(o.isMesh || o.isLine || o.isPoints) || !o.layers.test(camera.layers)) return;
  near.push(o);
  if (o.frustumCulled && !frustum.intersectsObject(o)) return;
  // Read-only references. Object3D.add would reparent live campus geometry.
  view.children.push(o);
 });
 // Environment map preparation can flush pending GPU work. Do it before
 // submitting the other shaders to the driver for parallel compilation.
 view.children.sort((a,b) => Number(!!b.material?.envMap) - Number(!!a.material?.envMap));
 const previous = renderer.getRenderTarget();
 // Real WebGL can warm both output types and its separate shadow pass.
 // The small renderer fixture / fallback path below still checks the exact
 // visible-view contract without requiring WebGL or its internal cache.
 if(renderer.compile&&renderer.info?.programs&&renderer.shadowMap){
  const shadowTarget=new T.WebGLRenderTarget(1,1);
  const target=offscreen?shadowTarget:null;
  const textures=new T.Group();
  textures.children=[...view.children];
  const stopped=()=>gl.isContextLost();
  try{
   // SwiftShader can take seconds to retire each upload fence; waiting after
   // every texture or a handful of shader links starves first entry. Use
   // the previously exercised software path: submit real view work in
   // cooperative slices, settle the link queue once and upload only the
   // entry camera's surface maps, then one final GPU fence. Offscreen and
   // hidden maps are still rendered normally and warmed by the idle path.
   if(software){
    const state=warmState(renderer),skipBindings=state.softwareReady.has(scene),bindingContext=softwareContext(renderer,scene,camera);
    const options={stopped,bindingContext,skipBindings};
    let work=await compileSlices(T,renderer,scene,camera,view.children,target,options);
    if(walking&&!stopped()){
     const additional=representativeMeshes([...view.children,...near]);
     work+=await compileSlices(T,renderer,scene,camera,additional,target,options);
     if(reflection&&!offscreen)work+=await compileSlices(T,renderer,scene,camera,additional,shadowTarget,options);
     const depth=await shadowViews(T,renderer,scene,camera,near,false,stopped);
     work+=await compileSlices(T,renderer,scene,camera,depth.views,shadowTarget,{...options,depth:true});
    }
    if(stopped())return;
    work+=await settlePrograms(renderer,gl,stopped);
    if(stopped())return;
    work+=await uploadMaps(renderer,view,gl,{serialFences:false,stopped,extraTextures});
    if(stopped())return;
    // A completed no-work revisit needs no additional driver round-trip.
    // Never mark a new scene ready when the previous fence timed out.
    if(!skipBindings||work>0){
     if(await drainGpu(gl))state.softwareReady.add(scene);
     else state.softwareReady.delete(scene);
    }
    return;
   }
   const lighting=compileLighting(T,renderer,scene,camera);
   // Programs are cached by GPU feature layout, not by mesh count.
   // Do not send every one of the thousands of repeated surfaces to the
   // driver; compile one representative per shader variant instead.
   const main=representativeMeshes(view.children);
   await compileSlices(T,renderer,scene,camera,main,target,{stopped,software,lighting});
   if(walking){
    // The reflected view uses a different frustum but the same real render
    // target colour space as the film pass. Keep this to objects that can
    // actually participate in the first draw; warm later views during idle.
    const reflected=reflectionObjects(T,camera,reflection,near,view.children);
    if(reflected.length){
     const color=offscreen?representativeMeshes([...main,...reflected]):representativeMeshes(reflected);
     await compileSlices(T,renderer,scene,camera,color,shadowTarget,{stopped,software,lighting});
     textures.children.push(...reflected);
    }
    const depth=await shadowViews(T,renderer,scene,camera,near,false,stopped);
    await compileSlices(T,renderer,scene,camera,depth.views,shadowTarget,{depth:true,stopped,software,lighting});
    textures.children.push(...depth.casters);
   }
   if(stopped())return;
   await settlePrograms(renderer,gl,stopped,afterPaint,software);
   if(stopped())return;
   await uploadMaps(renderer,textures,gl,{stopped,extraTextures});
   await drainGpu(gl);
  }finally{renderer.setRenderTarget(previous);shadowTarget.dispose();}
  return;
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
    if(gl.isContextLost())return;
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
  if(gl.isContextLost())return;
  renderer.setRenderTarget(target);
  ready = renderer.compileAsync(view, camera, scene);
 } finally {
  renderer.setRenderTarget(previous);
  target?.dispose();
 }
 // A lost context invalidates the programs being polled. Let the recovery
 // handler resume rendering even if the old compile promise never resolves.
 let cancel,aborted=false;
 const lost = new Promise(resolve => { cancel = ()=>{aborted=true;resolve();}; });
 gl.canvas.addEventListener('webglcontextlost', cancel, {once:true});
 try {
  if(gl.isContextLost())return;
  await Promise.race([ready,lost]);
  if(aborted||gl.isContextLost())return;
  const fresh=renderer.info?.programs?.filter(program=>!before.has(program))??[];
  if(fresh.length){
   // Three defers uniform/attribute lookup until the first real draw.
   // Resolve those new programs incrementally, before texture uploads
   // can flush the compiler queue in the middle of a frame.
   await drainGpu(gl);
   const pause=framePause();
   for(const program of fresh){
    if(aborted||gl.isContextLost())return;
    program.getUniforms?.();
    await pause();
   }
  }
  if(aborted||gl.isContextLost())return;
  await uploadMaps(renderer,view,gl,{extraTextures});
  await drainGpu(gl);
 } finally {
  gl.canvas.removeEventListener('webglcontextlost', cancel);
 }
}

// Progressively warm remaining campus textures and unique shader variants during
// idle time so first teleports and era switches do not hitch on GPU upload/link.
export async function warmCampusIdle(T, renderer, scene, camera, offscreen, { isStopped = () => false, isBusy = () => false, software = false, priorityRoots = [] } = {}) {
 const gl = renderer.getContext();
 if (isStopped() || gl.isContextLost()) return;
 const wait = (ms) => software ? new Promise(resolve => setTimeout(resolve, ms)) : waitIdle(ms);
 const halted=()=>isStopped()||gl.isContextLost();
 const quiet=async()=>{while(isBusy()&&!halted())await wait(120);return !halted();};
 // Recheck after the delay, not before it. A user can start turning while
 // the idle timer is pending or while the previous upload fence retires.
 const permit=async()=>{await wait(software?90:24);return quiet();};

 const pendingMaps = [], mapSeen = new Set();
 const pendingMeshes = [], shaderSeen = new Set();
 const collect = o => {
  if (!(o.isMesh || o.isLine || o.isPoints) || !o.material) return;
  const mats = Array.isArray(o.material) ? o.material : [o.material];
  for (let i = 0; i < mats.length; i++) {
   const m = mats[i];
   if (!m) continue;
   for (let j = 0; j < MAP_KEYS.length; j++) {
    const map = m[MAP_KEYS[j]];
    if (map?.image && !map.isRenderTargetTexture && !hasUploaded(renderer,map) && !mapSeen.has(map)) {
     mapSeen.add(map);
     pendingMaps.push(map);
    }
   }
   const key=programSignature(o,m);
   if (!shaderSeen.has(key)) {
    shaderSeen.add(key);
    pendingMeshes.push(o);
   }
  }
 };
 // Don't traverse the whole campus in the same task as the first walk.
 const visited=new Set();
 const stack=[scene,...priorityRoots.slice().reverse()].filter(Boolean);
 while(stack.length){
  await wait(software?60:16);
  if(isStopped()||gl.isContextLost())return;
  if(isBusy()){await new Promise(resolve=>setTimeout(resolve,120));continue;}
  const start=performance.now();
  do{
   const object=stack.pop();
   if(visited.has(object))continue;
   visited.add(object);collect(object);
   for(let k=object.children.length-1;k>=0;k--)stack.push(object.children[k]);
  }while(stack.length&&performance.now()-start<3);
 }
 if (renderer.initTexture && pendingMaps.length) {
  let idx = 0;
  while (idx < pendingMaps.length) {
   await wait(software ? 60 : 16);
   if (isStopped() || gl.isContextLost()) return;
   if (isBusy()) { await new Promise(resolve => setTimeout(resolve, 120)); continue; }
   const sliceStart = performance.now();
   let queued=0;
   while (idx < pendingMaps.length) {
    const map = pendingMaps[idx++];
    if (!hasUploaded(renderer,map)) {
     renderer.initTexture(map);
     rememberUpload(renderer,map);
     queued+=textureBytes(map);
    }
    if (queued>=(software?1024*1024:6*1024*1024)||performance.now() - sliceStart > 4) break;
   }
   if(queued)await drainGpu(gl);
  }
 }
 if (typeof renderer.compile === 'function' && pendingMeshes.length) {
  const batch = new T.Group();
  const target = offscreen ? new T.WebGLRenderTarget(1, 1) : null;
  try {
   for (let i = 0; i < pendingMeshes.length; i += 4) {
    await wait(software ? 90 : 24);
    if (isStopped() || gl.isContextLost()) return;
    while (isBusy()) {
     await new Promise(resolve => setTimeout(resolve, 140));
     if (isStopped() || gl.isContextLost()) return;
    }
    const slice = pendingMeshes.slice(i, i + 4);
    const masks = slice.map(o => o.layers.mask);
    const vis = slice.map(o => o.visible);
    const previous = renderer.getRenderTarget();
    try {
     for (let k = 0; k < slice.length; k++) { slice[k].layers.mask = 1; slice[k].visible = true; }
     batch.children = slice;
     renderer.setRenderTarget(target);
     renderer.compile(batch, camera, scene);
    } finally {
     renderer.setRenderTarget(previous);
     for (let k = 0; k < slice.length; k++) { slice[k].layers.mask = masks[k]; slice[k].visible = vis[k]; }
     batch.children = [];
    }
    if(renderer.info?.programs){
     if(!await permit())return;
     await settlePrograms(renderer,gl,halted,permit,software,quiet);
    }
   }
   // Re-prime the same directional shadow variants for the hidden era and
   // destinations, asynchronously, not during the first scene switch.
   if(renderer.info?.programs&&renderer.shadowMap?.enabled){
    const shadowTarget=target??new T.WebGLRenderTarget(1,1);
    try{
     for(let i=0;i<pendingMeshes.length;i+=4){
      await wait(software?90:24);
      while(isBusy()&&!isStopped()&&!gl.isContextLost())await wait(120);
      if(isStopped()||gl.isContextLost())return;
      const depth=await shadowViews(T,renderer,scene,camera,pendingMeshes.slice(i,i+4),true,()=>isStopped()||gl.isContextLost());
      // For an idle batch only a few casts are submitted in a single task.
      if(!isBusy()){
       await compileSlices(T,renderer,scene,camera,depth.views,shadowTarget,{depth:true,stopped:()=>isStopped()||gl.isContextLost()});
       if(!await permit())return;
       await settlePrograms(renderer,gl,halted,permit,software,quiet);
      }
     }
    }finally{if(shadowTarget!==target)shadowTarget.dispose();}
   }
  } finally {
   target?.dispose();
  }
 }
}
