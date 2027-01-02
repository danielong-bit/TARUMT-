import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';

// Vite indexes optional media once. Offline exports keep the procedural cast.
export const media=typeof __CAMPUS_MEDIA__==='undefined'||globalThis.location?.protocol==='file:'?
 {roles:{},animations:{},voices:[]}:__CAMPUS_MEDIA__;

export function roleSpec({role='guard',shirt=0}={},catalog=media){
 if(role==='violator'||role==='compliant')role='player_'+role;
 if(role==='student'){
  const preferred=shirt%2?'student_f1':'student_m1';
  role=catalog.roles[preferred]?preferred:catalog.roles.student_m1?'student_m1':'student_f1';
 }
 const spec=catalog.roles[role];
 return spec?{...spec,animations:catalog.animations}:null;
}

export function release(model){
 const resources=new Set();
 model?.traverse(o=>{
  if(o.geometry)resources.add(o.geometry);
  if(o.skeleton)resources.add(o.skeleton);
  if(o.material)for(const m of [o.material].flat()){
   resources.add(m);
   for(const prop of Object.values(m))if(prop?.isTexture)resources.add(prop);
  }
 });
 resources.forEach(r=>r.dispose());
}

export const rigLoader=new GLTFLoader();
const libraries=new WeakMap();
function library(loader){
 if(!libraries.has(loader))libraries.set(loader,{models:new Map(),motions:new Map()});
 return libraries.get(loader);
}

// Keep skinning matrices private per actor. The source owns the shared
// geometry and textures until its last live or in-flight clone is released.
export async function rentRig(loader,url){
 const pool=library(loader).models;
 if(!pool.has(url))pool.set(url,{uses:0,pending:loader.loadAsync(url)});
 const record=pool.get(url);record.uses++;
 let file,scene,done=false;
 function dispose(){
  if(done)return;done=true;
  scene?.traverse(o=>o.skeleton?.dispose());
  if(--record.uses===0){pool.delete(url);release(file?.scene);}
 }
 try{
  file=await record.pending;
  scene=clone(file.scene);
  return {scene,animations:file.animations??[],dispose};
 }catch(e){dispose();throw e;}
}

export async function sharedMotion(loader,url,name,alias){
 const pool=library(loader).motions;
 if(!pool.has(url))pool.set(url,loader.loadAsync(url).then(file=>{
  release(file.scene);
  return file.animations;
 }).catch(()=>{pool.delete(url);return [];}));
 const clips=await pool.get(url);
 const clip=clips.find(c=>c.name===alias)??clips[0];
 if(clip){const copy=clip.clone();copy.name=alias??name;return copy;}
}
