import {warmState,MAP_KEYS,materialsOf} from './startup-resources.mjs';
import {framePause} from './build-stages.mjs';
import {eraFeatureVersion} from './era-materials.mjs';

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
export function programSignature(o,m,transparent=m.transparent,layout=meshLayout(o)){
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
export function sliceSignatures(){
 const byMaterial=new Map();
 return (object,material,transparent=material.transparent)=>{
  const layout=meshLayout(object),prior=byMaterial.get(material);
  if(prior&&prior.layout===layout&&prior.transparent===transparent)return prior.key;
  const key=programSignature(object,material,transparent,layout);
  byMaterial.set(material,{layout,transparent,key});
  return key;
 };
}
export function materialKeys(o){return materialsOf(o).map(m=>programSignature(o,m));}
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
export function bindingKey(o,m,transparent=m.transparent,signature=programSignature){
 return signature(o,m,transparent)+'|'+(m.index0AttributeName??'')+'|'+(m.extensions?JSON.stringify(m.extensions):'')+
  '|'+(m.envMap?.uuid??'')+':'+(m.envMap?.version??'')+'|'+geometryLayoutKey(o.geometry)+
  '|'+(o.isLine?1:0)+(o.isLineSegments?1:0)+(o.isSprite?1:0)+(o.receiveShadow?1:0);
}
function actualMaterialPrograms(renderer,m){
 if(!renderer.properties?.has?.(m))return null;
 const programs=renderer.properties.get(m).programs;
 return programs instanceof Map&&programs.size?programs:null;
}
export function recordBinding(renderer,store,m,scope,key){
 const programs=actualMaterialPrograms(renderer,m);if(!programs)return;
 let scopes=store.get(m);if(!scopes)store.set(m,scopes=new Map());
 let entries=scopes.get(scope);if(!entries)scopes.set(scope,entries=new Map());
 entries.set(key,{version:eraFeatureVersion(m),programs,programCount:programs.size});
}
export function hasBinding(renderer,m,entry){
 if(!entry)return false;
 const programs=actualMaterialPrograms(renderer,m);
 return !!programs&&entry.version===eraFeatureVersion(m)&&entry.programs===programs&&programs.size>=entry.programCount;
}
export function bindingReady(renderer,o,context){
 const bindings=warmState(renderer).softwareBindings,materials=materialsOf(o);
 return materials.length>0&&materials.every(m=>hasBinding(renderer,m,bindings.get(m)?.get(context)?.get(bindingKey(o,m))));
}
export function rememberBindings(renderer,o,context){
 const bindings=warmState(renderer).softwareBindings;
 for(const m of materialsOf(o))recordBinding(renderer,bindings,m,context,bindingKey(o,m));
}
// Weather changes alter light intensities, colours, fog density and shader
// uniforms, not the shader's light count or fog class. A new light layout,
// environment image, render target or material feature still requires work.
export function softwareContext(renderer,scene,camera,phaseLights=null){
 const lights=[];
 const collect=o=>{if((o.isLight||o.isLightProbeGrid)&&o.layers.test(camera.layers))
  lights.push([o.uuid,o.type,!!o.castShadow,o.map?.uuid??null]);};
 if(phaseLights)phaseLights.forEach(collect);else scene.traverseVisible(collect);
 return JSON.stringify([scene.uuid,lights.sort(),scene.fog?.constructor?.name,scene.environment?.uuid,scene.environment?.version,
  renderer.outputColorSpace,renderer.toneMapping,renderer.shadowMap.enabled,renderer.shadowMap.type,
  renderer.localClippingEnabled,renderer.clippingPlanes?.length,renderer.capabilities?.logarithmicDepthBuffer,
  renderer.state?.buffers?.depth?.getReversed?.(),camera.layers.mask]);
}
export async function representativeMeshes(meshes,stopped){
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
