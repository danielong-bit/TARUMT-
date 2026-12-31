import {afterPaint,framePause} from './build-stages.mjs';
import {STARTUP_FENCE_TIMEOUT_MS,STARTUP_COMPILER_TIMEOUT_MS} from './startup-readiness.mjs';
import {phaseChangesTransparency,setEraTransparent,eraFeatureVersion} from './era-materials.mjs';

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
const warmStates=new WeakMap();
function warmState(renderer){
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
function hasUploaded(renderer,map){
 // Actual WebGL texture disposal removes its renderer properties without
 // necessarily bumping texture.version. Unit fixtures intentionally lack this
 // internal map, so the version check remains their contract.
 return warmState(renderer).uploaded.get(map)===map.version&&
  (!renderer.isWebGLRenderer||!renderer.properties?.has||renderer.properties.has(map));
}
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
async function uploadMaps(renderer,view,gl,{serialFences=true,stopped=()=>false,extraTextures=[],onUpload=null,onAttempt=null}={}){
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

const shaderIds=new Map();
function shaderId(src){
 if(!src)return '';
 let id=shaderIds.get(src);
 if(id===undefined){id=shaderIds.size+1;shaderIds.set(src,id);}
 return id;
}
function definesKey(defines){
 if(!defines)return '';
 let out='';
 for(const k in defines)out+=k+'='+defines[k]+';';
 return out;
}
// r185's WebGLPrograms key depends on material features AND the mesh layout.
// A shared material can therefore own several programs. Match the feature
// switches (not colour/intensity uniforms); don't substitute a plain box for
// an instanced / skinned / morphed mesh.
function meshLayout(o){
 const g=o.geometry,attributes=g?.attributes,morph=g?.morphAttributes;
 return [o.isInstancedMesh,!!o.instanceColor,!!o.morphTexture,o.isSkinnedMesh,o.isBatchedMesh,!!o._colorsTexture,o.isPoints,
  !!attributes?.position,!!attributes?.normal,!!attributes?.tangent,!!attributes?.uv,attributes?.color?.itemSize,
  morph?.position?.length,morph?.normal?.length,morph?.color?.length].join('|');
}
function programSignature(o,m,transparent=m.transparent,layout=meshLayout(o)){
 let sig=[m.type,m.customProgramCacheKey?.(),definesKey(m.defines),m.side,m.normalMapType,m.precision,
  transparent,m.blending,m.forceSinglePass,m.vertexColors,m.flatShading,m.fog,m.toneMapped,m.dithering,m.wireframe,
  m.premultipliedAlpha,m.alphaHash,m.alphaToCoverage,m.alphaTest>0,m.clearcoat>0,m.iridescence>0,m.sheen>0,m.transmission>0,
  m.dispersion>0,m.anisotropy>0,m.combine,m.sizeAttenuation,m.depthPacking,m.glslVersion,m.shadowSide,
  m.clipShadows,m.clipIntersection,m.clippingPlanes?.length,shaderId(m.vertexShader),shaderId(m.fragmentShader),
  layout].join('|');
 for(let i=0;i<MAP_KEYS.length;i++){
  const k=MAP_KEYS[i],t=m[k];
  sig+='|'+(t?(t.channel??0)+':'+t.mapping+':'+t.isVideoTexture+':'+t.format+':'+t.colorSpace+':'+(k==='envMap'?(t.image?.height??t.image?.[0]?.height):''):'');
 }
 return sig;
}
// Props share materials across many meshes. Cache only within one synchronous
// slice, never across a paint, a compile or an edit to a live material.
function sliceSignatures(){
 const byMaterial=new Map();
 return (object,material,transparent=material.transparent)=>{
  const layout=meshLayout(object),prior=byMaterial.get(material);
  if(prior&&prior.layout===layout&&prior.transparent===transparent)return prior.key;
  const key=programSignature(object,material,transparent,layout);
  byMaterial.set(material,{layout,transparent,key});
  return key;
 };
}
function materialKeys(o){return materialsOf(o).map(m=>programSignature(o,m));}
// Only cache knowledge about the actual renderer's material binding, not a
// representative shader's global program. A second material using that same
// shader still needs its own uniforms. Material disposal/context restoration
// replaces the renderer property map and invalidates this checkpoint.
function geometryLayoutKey(g){
 if(!g)return '';
 const attrs=g.attributes,morph=g.morphAttributes;
 let aStr='';
 if(attrs){
  const names=Object.keys(attrs);
  if(names.length>1)names.sort();
  for(let i=0;i<names.length;i++){
   const name=names[i],a=attrs[name];
   aStr+=name+':'+a.itemSize+':'+(a.normalized?1:0)+':'+(a.gpuType??'')+':'+(a.isInstancedBufferAttribute?1:0)+':'+(a.meshPerAttribute??'')+':'+(a.isInterleavedBufferAttribute?1:0)+';';
  }
 }
 let mStr='';
 if(morph){
  const names=Object.keys(morph);
  if(names.length>1)names.sort();
  for(let i=0;i<names.length;i++){
   const name=names[i],list=morph[name];
   mStr+=name+'=';
   for(let j=0;j<list.length;j++){const a=list[j];mStr+=a.itemSize+','+(a.normalized?1:0)+','+(a.gpuType??'')+';';}
  }
 }
 return aStr+'|'+mStr+'|'+(g.morphTargetsRelative?1:0)+'|'+(g.isInstancedBufferGeometry?1:0);
}
function bindingKey(o,m,transparent=m.transparent,signature=programSignature){
 return signature(o,m,transparent)+'|'+(m.index0AttributeName??'')+'|'+(m.extensions?JSON.stringify(m.extensions):'')+
  '|'+(m.envMap?.uuid??'')+':'+(m.envMap?.version??'')+'|'+geometryLayoutKey(o.geometry)+
  '|'+(o.isLine?1:0)+(o.isLineSegments?1:0)+(o.isSprite?1:0)+(o.receiveShadow?1:0);
}
function actualMaterialPrograms(renderer,m){
 if(!renderer.properties?.has?.(m))return null;
 const programs=renderer.properties.get(m).programs;
 return programs instanceof Map&&programs.size?programs:null;
}
function materialsOf(o){return (Array.isArray(o.material)?o.material:[o.material]).filter(Boolean);}
function recordBinding(renderer,store,m,scope,key){
 const programs=actualMaterialPrograms(renderer,m);if(!programs)return;
 let scopes=store.get(m);if(!scopes)store.set(m,scopes=new Map());
 let entries=scopes.get(scope);if(!entries)scopes.set(scope,entries=new Map());
 entries.set(key,{version:eraFeatureVersion(m),programs,programCount:programs.size});
}
function hasBinding(renderer,m,entry){
 if(!entry)return false;
 const programs=actualMaterialPrograms(renderer,m);
 return !!programs&&entry.version===eraFeatureVersion(m)&&entry.programs===programs&&programs.size>=entry.programCount;
}
function bindingReady(renderer,o,context){
 const bindings=warmState(renderer).softwareBindings,materials=materialsOf(o);
 return materials.length>0&&materials.every(m=>hasBinding(renderer,m,bindings.get(m)?.get(context)?.get(bindingKey(o,m))));
}
function rememberBindings(renderer,o,context){
 const bindings=warmState(renderer).softwareBindings;
 for(const m of materialsOf(o))recordBinding(renderer,bindings,m,context,bindingKey(o,m));
}
// Weather changes alter light intensities, colours, fog density and shader
// uniforms, not the shader's light count or fog class. A new light layout,
// environment image, render target or material feature still requires work.
function softwareContext(renderer,scene,camera,phaseLights=null){
 const lights=[];
 const collect=o=>{if((o.isLight||o.isLightProbeGrid)&&o.layers.test(camera.layers))
  lights.push([o.uuid,o.type,!!o.castShadow,o.map?.uuid??null]);};
 if(phaseLights)phaseLights.forEach(collect);else scene.traverseVisible(collect);
 return JSON.stringify([scene.uuid,lights.sort(),scene.fog?.constructor?.name,scene.environment?.uuid,scene.environment?.version,
  renderer.outputColorSpace,renderer.toneMapping,renderer.shadowMap.enabled,renderer.shadowMap.type,
  renderer.localClippingEnabled,renderer.clippingPlanes?.length,renderer.capabilities?.logarithmicDepthBuffer,
  renderer.state?.buffers?.depth?.getReversed?.(),camera.layers.mask]);
}
async function representativeMeshes(meshes,stopped){
 const seen=new Set(),result=[],pause=framePause();
 let signature=sliceSignatures(),count=0;
 for(const o of meshes){
  if(++count%64===0&&pause.due(performance.now())){
   await pause();
   if(stopped())return [];
   signature=sliceSignatures();
  }
  const keys=materialsOf(o).map(m=>signature(o,m));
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
async function shadowViews(T,renderer,scene,camera,meshes,all=false,stopped=()=>false,phaseLights=null){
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
async function settlePrograms(renderer,gl,stopped=()=>false,yieldFrame=afterPaint,software=false,beforeQuery=null,strict=false,timeoutMs=10000){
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
     settled++;progressed=true;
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
  settled++;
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
function buildLightScene(T,scene,lights){
 const target=new T.Scene();
 target.fog=scene.fog;target.environment=scene.environment;
 target.environmentRotation.copy(scene.environmentRotation);target.environmentIntensity=scene.environmentIntensity;
 target.children=lights.map(o=>Object.assign(Object.create(o),{children:[]}));
 return target;
}
function visibleLights(scene,camera){
 const lights=[];
 scene.traverseVisible(o=>{if((o.isLight||o.isLightProbeGrid)&&o.layers.test(camera.layers))lights.push(o);});
 return lights;
}
function compileLighting(T,renderer,scene,camera){
 const raw=visibleLights(scene,camera).filter(o=>o.isLight);
 const lightScene=buildLightScene(T,scene,raw);
 const lights=raw.map(o=>[o.type,!!o.castShadow,!!o.map].join(':'));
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

function reflectionObjects(T,camera,mirror,near,view,forceVisible=false){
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

export async function prepareStartupView(T, renderer, scene, camera, offscreen, {walking=false,reflection=false,software=false,student=null,ahead=null,textures:extraTextures=[],fenceTimeoutMs=STARTUP_FENCE_TIMEOUT_MS,compilerTimeoutMs=STARTUP_COMPILER_TIMEOUT_MS}={}) {
 const gl=renderer.getContext();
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
 const view = new T.Group(),near=[],upcoming=[];
 scene.traverseVisible(o => {
  if (!(o.isMesh || o.isLine || o.isPoints))return;
  if(!o.layers.test(camera.layers)){
   if(walking&&!software&&ahead?.has(o))upcoming.push(o);
   return;
  }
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
    let work=await compileSlices(T,renderer,scene,camera,main,target,options);
    if(walking&&!stopped()){
     if(reflected.length&&!offscreen)work+=await compileSlices(T,renderer,scene,camera,reflected,shadowTarget,options);
     const depth=await shadowViews(T,renderer,scene,camera,near,false,stopped);
     work+=await compileSlices(T,renderer,scene,camera,depth.views,shadowTarget,{...options,depth:true});
    }
    if(stopped())return failed('context-lost');
    const settled=await settlePrograms(renderer,gl,stopped,afterPaint,software,null,fenceSupported,fenceTimeoutMs);
    if(settled<0||stopped()){state.softwareReady.delete(scene);return failed('program-fence');}
    work+=settled;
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
   if(walking){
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
   const main=await representativeMeshes(colorMeshes.concat(upcoming),stopped);
   await compileSlices(T,renderer,scene,camera,main,target,{stopped,software,lighting});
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
   if(await settlePrograms(renderer,gl,stopped,afterPaint,software,null,fenceSupported,fenceTimeoutMs)<0||stopped())return failed('program-fence');
   await uploadMaps(renderer,textures,gl,{stopped,extraTextures});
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

// Progressively warm remaining campus textures and unique shader variants during
// sustained idle time so teleports and era switches do not stall active walking
// on Windows ANGLE/D3D11 FXC shader links.
export async function warmCampusIdle(T, renderer, scene, camera, offscreen, { isStopped = () => false, isBusy = () => false, software = false, priorityRoots = [], idleMs = software ? 120 : 800, skipShadowPrecompile = !software, batchSize = software ? 4 : 2 } = {}) {
 const gl = renderer.getContext();
 if (isStopped() || gl.isContextLost()) return;
 const wait = (ms) => software ? new Promise(resolve => setTimeout(resolve, ms)) : waitIdle(ms);
 const halted=()=>isStopped()||gl.isContextLost();
 const pauseBetween=(ms)=>new Promise(resolve=>setTimeout(resolve,ms));
 const waitSustainedIdle=async()=>{
  let idleSince=0;
  while(!halted()){
   if(isBusy()){idleSince=0;await pauseBetween(180);continue;}
   const now=performance.now();
   if(!idleSince){idleSince=now;}
   const left=idleMs-(now-idleSince);
   if(left<=0)return true;
   await pauseBetween(Math.min(180,Math.max(24,left)));
  }
  return false;
 };
 const quiet=async()=>{while(isBusy()&&!halted())await wait(140);return !halted();};
 // Recheck after the delay, not before it. A user can start turning while
 // the idle timer is pending or while the previous upload fence retires.
 const permit=async()=>{await wait(software?90:60);return quiet();};

 const pendingMaps = [], mapSeen = new Set();
 const pendingMeshes = [], shaderSeen = new Set();
 const collect = o => {
  if (!(o.isMesh || o.isLine || o.isPoints) || !o.material) return;
  const mats = materialsOf(o);
  for (let i = 0; i < mats.length; i++) {
   const m = mats[i];
   for (let j = 0; j < MAP_KEYS.length; j++) {
    const map = m[MAP_KEYS[j]];
    if (map?.image && !map.isRenderTargetTexture && !hasUploaded(renderer,map) && !mapSeen.has(map)) {
     mapSeen.add(map);
     pendingMaps.push(map);
    }
   }
   if (m.isShaderMaterial && m.uniforms) {
    for (const u of Object.values(m.uniforms)) {
     const map = u?.value;
     if (map?.isTexture && map.image && !map.isRenderTargetTexture && !hasUploaded(renderer,map) && !mapSeen.has(map)) {
      mapSeen.add(map);
      pendingMaps.push(map);
     }
    }
   }
   const key=programSignature(o,m);
   if (!shaderSeen.has(key)) {
    shaderSeen.add(key);
    pendingMeshes.push(o);
   }
  }
 };
 // Wait for sustained idle before even starting the background traversal.
 if(!await waitSustainedIdle())return;
 // Don't traverse the whole campus in the same task as the first walk.
 const visited=new Set();
 const stack=[scene,...priorityRoots.slice().reverse()].filter(Boolean);
 while(stack.length){
  await wait(software?40:16);
  if(halted())return;
  if(isBusy()){if(!await waitSustainedIdle())return;continue;}
  const start=performance.now();
  do{
   const object=stack.pop();
   if(visited.has(object))continue;
   visited.add(object);collect(object);
   for(let k=object.children.length-1;k>=0;k--)stack.push(object.children[k]);
  }while(stack.length&&performance.now()-start<4);
 }
 if (renderer.initTexture && pendingMaps.length) {
  let idx = 0;
  const maxBytes = software ? 2*1024*1024 : 1536*1024;
  while (idx < pendingMaps.length) {
   await wait(software ? 40 : 48);
   if (halted()) return;
   if (isBusy()) { if(!await waitSustainedIdle())return; continue; }
   const sliceStart = performance.now();
   let queued=0;
   while (idx < pendingMaps.length) {
    const map = pendingMaps[idx++];
    if (!hasUploaded(renderer,map)) {
     renderer.initTexture(map);
     rememberUpload(renderer,map);
     queued+=textureBytes(map);
    }
    if (queued>=maxBytes||performance.now() - sliceStart > 4) break;
   }
   if(queued)await drainGpu(gl);
  }
 }
 if (typeof renderer.compile === 'function' && pendingMeshes.length) {
  const batch = new T.Group();
  const target = offscreen ? new T.WebGLRenderTarget(1, 1) : null;
  const idleLights = renderer.info?.programs ? visibleLights(scene, camera) : null;
  const idleScene = idleLights ? buildLightScene(T, scene, idleLights) : scene;
  // On hardware ANGLE/D3D11, compiling 8 meshes synchronously can block for 1-5s;
  // trickle 1-2 unique variants per sustained idle slice so frames stay smooth.
  const step = Math.max(1, batchSize);
  try {
   for (let i = 0; i < pendingMeshes.length; i += step) {
    await wait(software ? 60 : 80);
    if (halted()) return;
    if (isBusy() && !await waitSustainedIdle()) return;
    const slice = pendingMeshes.slice(i, i + step);
    const masks = slice.map(o => o.layers.mask);
    const vis = slice.map(o => o.visible);
    const previous = renderer.getRenderTarget();
    try {
     for (let k = 0; k < slice.length; k++) { slice[k].layers.mask = 1; slice[k].visible = true; }
     batch.children = slice;
     renderer.setRenderTarget(target);
     renderer.compile(batch, camera, idleScene);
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
   // Shadow depth variants are cheap on demand during real shadow passes; skip
   // precompiling them in the live walking loop on hardware to avoid FXC hitches.
   if(!skipShadowPrecompile&&renderer.info?.programs&&renderer.shadowMap?.enabled){
    const shadowTarget=target??new T.WebGLRenderTarget(1,1);
    const shadowLighting={scene:idleScene,key:'idle'};
    try{
     for(let i=0;i<pendingMeshes.length;i+=step){
      await wait(software?60:80);
      if(!await waitSustainedIdle())return;
      const depth=await shadowViews(T,renderer,scene,camera,pendingMeshes.slice(i,i+step),true,halted,idleLights);
      if(!isBusy()&&depth.views.length){
       await compileSlices(T,renderer,scene,camera,depth.views,shadowTarget,{depth:true,stopped:halted,lighting:shadowLighting});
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
