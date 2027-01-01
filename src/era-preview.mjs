import {phaseChangesTransparency,setEraTransparent} from './era-materials.mjs';
import {buildLightScene,visibleLights,compileView} from './startup-programs.mjs';
import {materialsOf,warmState} from './startup-resources.mjs';
import {sliceSignatures} from './startup-materials.mjs';

// Queue the fade programs while the first walking view is already playable.
// No uniform lookup, readback or wait on a shader link on the input path.
const primed=new WeakSet();
export function previewLayouts(T,scene,camera,roots){
 const fade=new Map(),solid=new Map(),signature=sliceSignatures();
 const frustum=new T.Frustum().setFromProjectionMatrix(
  new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 function add(map,o,m,transparent){
  const key=signature(o,m,transparent);
  if(!map.has(key))map.set(key,{o,m,transparent});
 }
 function collect(o,other){
  if(!o.material||!o.layers.test(camera.layers)||!o.geometry)return;
  if(o.frustumCulled&&!frustum.intersectsObject(o))return;
  for(const m of materialsOf(o)){
   if(!m.visible)continue;
   if(phaseChangesTransparency(m)){
    add(fade,o,m,true);
    if(other)add(solid,o,m,false);
   }else if(other)add(fade,o,m,m.transparent);
  }
 }
 scene.traverseVisible(o=>collect(o,false));
 for(const root of roots){
  if(!root)continue;
  collect(root,true);
  for(const part of root.children)part.traverseVisible(o=>collect(o,true));
 }
 return [...fade.values(),...solid.values()];
}

export function compilePreview(T,renderer,camera,lighting,target,layouts){
 const previous=renderer.getRenderTarget(),saved=new Map();
 try{
  const views=layouts.map(({o,m,transparent})=>{
   if(m.transparent!==transparent){
    saved.set(m,m.transparent);
    setEraTransparent(m,transparent);
   }
   return Object.assign(Object.create(o),{material:m});
  });
  renderer.setRenderTarget(target);
  renderer.compile(compileView(T,views),camera,lighting);
 }finally{
  for(const [m,value] of saved)setEraTransparent(m,value);
  renderer.setRenderTarget(previous);
 }
}

export async function primeEraPreview(T,renderer,scene,camera,offscreen,roots,stop,busy,wait){
 if(!roots.length||!renderer.extensions?.has?.('KHR_parallel_shader_compile'))return;
 const state=warmState(renderer);
 if(primed.has(state))return;
 await wait(100);
 // The entry fence and camera input can briefly overlap the first slice.
 // Resume after that work instead of losing the entire warm pass.
 const permit=async()=>{
  while(!stop()&&busy())await wait(100);
  return !stop();
 };
 if(!await permit())return;
 const pending=previewLayouts(T,scene,camera,roots);
 if(!pending.length)return;
 const lightScene=buildLightScene(T,scene,visibleLights(scene,camera));
 const target=offscreen?new T.WebGLRenderTarget(1,1):null;
 try{
  let i=0;
  while(i<pending.length){
   if(!await permit())return;
   const start=performance.now();
   // A material may appear in both the fade and solid lists. Only switch
   // one phase per compile call. Restore flags before yielding to the game.
   do{
    const begin=i,phase=pending[i].transparent;
    while(i<pending.length&&i-begin<4&&pending[i].transparent===phase)i++;
    compilePreview(T,renderer,camera,lightScene,target,pending.slice(begin,i));
   }while(i<pending.length&&performance.now()-start<3);
   if(i<pending.length)await wait(16);
  }
  primed.add(state);
 }finally{target?.dispose();}
}
