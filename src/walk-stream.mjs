import {warmStates,textureBytes,materialsOf,textureCandidates,hasUploaded,rememberUpload} from './startup-resources.mjs';
import {materialKeys} from './startup-materials.mjs';
import {compileView,shadowProgramMaterial} from './startup-programs.mjs';

const streams=new WeakMap();
export function streamWalkFrame(renderer,scene,camera,target){
 streams.get(scene)?.(renderer,camera,target);
}

// LOD detail may still be hidden when the road cell is already active.
// Only bypass distance-based hiding, never a disabled scene or another era.
function eligible(o){
 if(!o.visible||!o.material)return false;
 for(let p=o.parent;p;p=p.parent)if(!p.visible&&!p.parent?.isLOD)return false;
 return true;
}

// The bus can enter shadow range before the player sees its passengers.
// Their live rigs are created on demand, so use the shared model layout.
function* riderShadows(T,gpu,student,lighting,state){
 if(!student||!gpu.shadowMap?.enabled)return;
 const light=lighting.scene.children.find(o=>o.isDirectionalLight&&o.castShadow);
 const known=state.compiled.get(lighting.key+'|linear|true');
 if(!light||!known)return;
 const rigs=[];
 student.traverseVisible(o=>{if(o.isSkinnedMesh)rigs.push(o);});
 for(const rig of rigs)for(const source of materialsOf(rig)){
  const material=shadowProgramMaterial(T,gpu,rig,source,light);
  const caster=Object.assign(Object.create(rig),{material});
  const key=materialKeys(caster)[0];
  if(known.has(key))continue;
  yield caster;
  known.add(key);
 }
}

export function prepareWalkStream(T,renderer,scene,camera,linear,lighting,ahead,state,student){
 if(!ahead?.watchCells||!renderer.isWebGLRenderer)return;
 const key=lighting.key+'|'+(linear?'linear':'display')+'|false';
 const known=state.compiled.get(key);
 if(!known)return;
 let shadows=linear?riderShadows(T,renderer,student,lighting,state):null;
 const seen=new WeakSet(),cells=[],maps=[],queued=new WeakSet();
 let x=camera.position.x,z=camera.position.z,next=0,head=0,index=0,upload=0;
 // Reuse the distance bins. No new bounds, scene traversals or layer
 // changes. Cover turns at junctions as well as the current heading.
 ahead.watchCells((u,v,bins)=>{
  if((u-x)**2+(v-z)**2<16)return;
  x=u;z=v;
  for(const b of bins){
   if(seen.has(b)||(x-b.x)**2+(z-b.z)**2>(b.dist+64)**2)continue;
   seen.add(b);cells.push(b.list);
  }
 });
 streams.set(scene,(gpu,eye,target)=>{
  if(head===cells.length&&upload===maps.length)return;
  if(renderer!==gpu||eye!==camera||!!target!==!!linear||warmStates.get(gpu)!==state)return;
  const start=performance.now();
  if(start<next||gpu.getContext().isContextLost())return;
  if(shadows){
   const {value,done}=shadows.next();
   if(done)shadows=null;
   else{
    const lights=lighting.scene,fog=lights.fog;
    try{lights.fog=null;gpu.compile(compileView(T,[value]),eye,lights);}
    finally{lights.fog=fog;}
    next=start+120;return;
   }
  }
  // Submit at most one variant per interval on the actual film target.
  // Three's compile() links without requesting any uniforms. A synchronous
  // completion query here would stall the very frame we are protecting.
  for(let i=0;head<cells.length&&i<16;i++){
   const list=cells[head],o=list[index++];
   if(index===list.length){cells[head++]=null;index=0;}
   if(!eligible(o))continue;
   const keys=materialKeys(o);
   const view={children:[o]};
   for(const map of textureCandidates(view,[])){
    if(!map?.isTexture||!map.image||map.isRenderTargetTexture||queued.has(map)||hasUploaded(gpu,map))continue;
    if(map.isVideoTexture||textureBytes(map)>2*1024*1024)continue;
    queued.add(map);maps.push(map);
   }
   if(keys.some(k=>!known.has(k))){
    gpu.compile(compileView(T,[o]),eye,lighting.scene);
    for(const k of keys)known.add(k);
    next=start+120;return;
   }
   if(performance.now()-start>.55)return;
  }
  if(upload<maps.length&&gpu.initTexture){
   const map=maps[upload];maps[upload++]=null;
   if(!hasUploaded(gpu,map)&&map.image){
    gpu.initTexture(map);rememberUpload(gpu,map);
    next=start+48;
   }
  }
 });
}
