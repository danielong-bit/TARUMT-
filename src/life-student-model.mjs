// Real supplied Yuri model; the authored gait stays intact, except for removing
// the forward root translation because the campus movement system owns position.
import {Group} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {withRelaxedWalkFingers} from './life-student-fingers.mjs';
export function inPlaceWalk(clip){
 const walk=clip.clone();
 let stride=0;
 for(const track of walk.tracks){
  if(!/^rootground\.position$/i.test(track.name.replace(/[_ -]/g,'')))continue;
  const v=track.values;stride=Math.hypot(v[v.length-3]-v[0],v[v.length-1]-v[2]);
  for(let i=0;i<v.length;i+=3){v[i]=0;v[i+2]=0;}
 }
 return {walk,stride:stride||1.5};
}
const rigKey=name=>name.toLowerCase().replace(/[^a-z0-9]/g,'');
export function transferCompatibleWalk(T,reference,target){
 const src=new Map(),dst=new Map();
 reference.model.traverse(o=>{if(o.isBone)src.set(rigKey(o.name),o);});
 target.traverse(o=>{if(o.isBone)dst.set(rigKey(o.name),o);});
 const core=['rootground','roothips','legleftthigh','legleftknee','legleftankle','legrightthigh','legrightknee','legrightankle','spineupper','armleftelbow','armrightelbow'];
 if(!core.every(k=>src.has(k)&&dst.has(k)))throw Error('Additional student has no matching Walk rig');
 reference.model.updateMatrixWorld(true);target.updateMatrixWorld(true);
 const tracks=[],delta=new T.Quaternion(),result=new T.Quaternion(),sample=new T.Quaternion();
 for(const track of reference.walk.tracks){
  const split=track.name.lastIndexOf('.'),key=rigKey(track.name.slice(0,split)),prop=track.name.slice(split+1),a=src.get(key),b=dst.get(key);
  if(!a||!b||prop!=='quaternion')continue;
  // Relative rotations preserve the target's own bone lengths and rest orientation.
  const values=new Float32Array(track.values.length);
  const into=b.getWorldQuaternion(new T.Quaternion()).invert().multiply(a.getWorldQuaternion(new T.Quaternion()));
  const out=into.clone().invert(),inv=a.quaternion.clone().invert();
  for(let i=0;i<values.length;i+=4){
   delta.copy(inv).multiply(sample.fromArray(track.values,i));
   result.copy(b.quaternion).multiply(into).multiply(delta).multiply(out).normalize().toArray(values,i);
  }
  tracks.push(new T.QuaternionKeyframeTrack(b.name+'.quaternion',track.times,values));
 }
 if(tracks.length<10)throw Error('Additional student has insufficient compatible motion tracks');
 return new T.AnimationClip('Transferred Walk',reference.walk.duration,tracks);
}
// The stock GLB contains two-key tracks for every scale and all but one
// translation. Most simply restate the bind transform with exporter noise.
// Limit pruning to that case. Keep the full source clip for bounds, pose
// transfer and standing, and keep every real key on the same mixer clock.
export function studentPlayback(T,model,walk){
 const bones=new Map();
 model.traverse(o=>{if(o.isBone)bones.set(o.name,bones.has(o.name)?null:o);});
 const tracks=walk.tracks.filter(track=>{
  if(track.times.length!==2)return true;
  const interpolation=track.getInterpolation();
  if(interpolation!==T.InterpolateLinear&&interpolation!==T.InterpolateDiscrete)return true;
  const split=track.name.lastIndexOf('.'),prop=track.name.slice(split+1);
  if(prop!=='position'&&prop!=='quaternion'&&prop!=='scale')return true;
  const bone=bones.get(track.name.slice(0,split));if(!bone)return true;
  const rest=bone[prop].toArray();
  return track.values.length!==2*rest.length||
   !track.values.every((v,i)=>Math.abs(v-rest[i%rest.length])<=5e-7);
 });
 return tracks.length===walk.tracks.length?walk:new T.AnimationClip(walk.name,walk.duration,tracks,walk.blendMode);
}

// All ten parts of one Yuri avatar bind to one skin. Cloning a skeleton
// per mesh multiplies its matrix calculations and bone texture uploads by
// ten. Preserve the source's skin sharing, but only within this one clone.
export function cloneStudentRig(model){
 const base=model.clone(),copies=new Map(),skins=new Map();
 function pair(source,target){
  if(source.isBone)copies.set(source,target);
  for(let i=0;i<source.children.length;i++)pair(source.children[i],target.children[i]);
 }
 pair(model,base);
 base.traverse(mesh=>{
  if(!mesh.isSkinnedMesh)return;
  const source=mesh.skeleton;
  let skin=skins.get(source);
  if(!skin){
   skin=source.clone();
   skin.bones=source.bones.map(bone=>copies.get(bone));
   skins.set(source,skin);
  }
  mesh.bind(skin,mesh.bindMatrix);
 });
 return base;
}

// Each avatar owns its bone textures, while the template owns shared art.
export function disposeStudentSkeletons(root){
 const skeletons=new Set();
 root.traverse(o=>{if(o.isSkinnedMesh&&o.skeleton)skeletons.add(o.skeleton);});
 for(const skeleton of skeletons)skeleton.dispose();
}
// Deduplicate cloned Skeleton instances across GLB primitives sharing the exact
// same ordered bones + boneInverses (up to 10x fewer 258-bone Float32Array
// boneTexture texSubImage2D uploads per avatar), and wrap skeleton.update() so
// unchanged skeletons never re-upload during main, shadow, or reflection passes.
export function patchStudentSkeletons(root){
 const byBones=new Map(),skeletons=[];
 root.traverse(o=>{
  if(!o.isSkinnedMesh||!o.skeleton)return;
  const sk=o.skeleton,key=sk.bones.length+':'+sk.bones.map(b=>b.uuid).join(',');
  let shared=byBones.get(key);
  if(shared&&shared!==sk){
   let same=sk.boneInverses.length===shared.boneInverses.length;
   if(same)for(let i=0;i<sk.boneInverses.length;i++){
    const a=sk.boneInverses[i].elements,b=shared.boneInverses[i].elements;
    for(let j=0;j<16;j++)if(Math.abs(a[j]-b[j])>1e-6){same=false;break;}
    if(!same)break;
   }
   if(same){o.skeleton=shared;return;}
  }
  if(!shared)byBones.set(key,sk);
  if(skeletons.includes(sk))return;
  skeletons.push(sk);
  if(sk.__campusDirty)return;
  // Attached skins store world-space bones. A walking student or a seated
  // passenger can move between pose samples even when no joint has changed.
  const origUpdate=sk.update.bind(sk),lastWorld=root.matrixWorld.clone();
  let dirty=true;
  sk.__campusDirty=()=>{dirty=true;};
  sk.update=function(){
   if(!dirty&&this.boneTexture&&lastWorld.equals(root.matrixWorld))return;
   lastWorld.copy(root.matrixWorld);
   dirty=false;
   origUpdate();
  };
 });
 return {
  markDirty(){for(let i=0;i<skeletons.length;i++)skeletons[i].__campusDirty?.();},
  skeletons
 };
}
// Three's scene-wide matrix pass visits invisible objects too. Leave pooled
// students attached for material preparation and disposal, but avoid walking
// hundreds of bones behind a hidden seat group or an inactive timeline.
// Explicit updateWorldMatrix calls from pose solvers remain available.
export class StudentGroup extends Group {
 #sleeping=false;
 #heldWorld=null;
 #valid=false;
 // Only stationary activity actors opt in. Their joints, pivot and props
 // change together on an IK sample. Do not assume a rendered frame between
 // ticks: the dirty state survives until the entire skeleton is updated.
 cacheActivityPose(hold,changed){
  if(!hold)this.#heldWorld=null;
  else this.#heldWorld??=this.matrixWorld.clone();
  if(!hold||changed)this.#valid=false;
 }
 updateMatrixWorld(force){
  for(let node=this;node;node=node.parent){
   if(!node.visible){this.#sleeping=true;return;}
  }
  if(this.#heldWorld){
   if(this.#valid&&!this.#sleeping){
    this.updateWorldMatrix(false,false,true);
    if(this.#heldWorld.equals(this.matrixWorld))return;
   }
   super.updateMatrixWorld(true);
   this.#heldWorld.copy(this.matrixWorld);
   this.#valid=true;
  }else super.updateMatrixWorld(force||this.#sleeping);
  this.#sleeping=false;
 }
}
// The campus rig uses in-place motion. Its ten skins share an envelope
// around the whole student, including reach, seated poses and gait. Never
// reuse a tight one-frame skinned bound or reskin every vertex per frame.
// Three tests each camera independently (including reflections and shadows).
export function setStudentBounds(T,model,bounds){
 const envelope=bounds.getBoundingSphere(new T.Sphere());
 envelope.radius*=2.5;
 const inverse=new T.Matrix4();
 model.traverse(o=>{
  if(!o.isSkinnedMesh||o.bindMode!==T.AttachedBindMode)return;
  const determinant=o.matrixWorld.determinant();
  if(!Number.isFinite(determinant)||Math.abs(determinant)<1e-10)return;
  const sphere=envelope.clone().applyMatrix4(inverse.copy(o.matrixWorld).invert());
  if(!Number.isFinite(sphere.radius)||sphere.radius<=0)return;
  o.boundingSphere=sphere;
  o.frustumCulled=true;
 });
}
export async function prepareStudentModel(T,url,reference){
 const asset=await new GLTFLoader().loadAsync(url);
 const model=asset.scene;
 const clip=asset.animations.find(a=>/^walk$/i.test(a.name))
  ??asset.animations.find(a=>/walk/i.test(a.name)&&!/(back|arc|left|right|strafe)/i.test(a.name));
 if(!clip&&!reference)throw Error('Student GLB is missing its authored Walk animation');
 const motion=clip?inPlaceWalk(clip):{walk:transferCompatibleWalk(T,reference,model),stride:reference.stride};
 const stride=motion.stride,walk=withRelaxedWalkFingers(T,model,motion.walk);
 const playback=reference?walk:studentPlayback(T,model,walk);
 const mixer=new T.AnimationMixer(model);mixer.clipAction(walk).play();mixer.setTime(0);
 model.updateMatrixWorld(true);
 const bounds=new T.Box3().setFromObject(model,true);
 const size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
 if(!Number.isFinite(size.y)||size.y<.1)throw Error('Invalid student dimensions');
 mixer.stopAllAction();mixer.uncacheRoot(model);
 model.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;if(o.isSkinnedMesh)o.frustumCulled=false;}});
 // Extra user-supplied rigs can have different travel and bind transforms.
 if(!reference)setStudentBounds(T,model,bounds);
 return {model,walk,stride,motionSource:clip?'authored':'compatible-rig transfer',originalHeight:size.y,center,foot:bounds.min.y,
  instantiate(){
   const wrapper=new StudentGroup(),base=reference?clone(model):cloneStudentRig(model),pivot=new T.Group();
   pivot.position.set(-center.x,-bounds.min.y,-center.z);pivot.add(base);wrapper.add(pivot);
   const skelCtrl=patchStudentSkeletons(base);
   const mixer=new T.AnimationMixer(base),action=mixer.clipAction(playback);action.play();
   return {wrapper,mixer,action,pivot,skelCtrl,clear(){mixer.stopAllAction();mixer.uncacheRoot(base);disposeStudentSkeletons(base);}};
  },
  dispose(){
   disposeStudentSkeletons(model);
   const geometries=new Set(),materials=new Set(),textures=new Set();
   model.traverse(o=>{if(!o.isMesh)return;geometries.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m);});
   for(const g of geometries)g.dispose();for(const m of materials){for(const v of Object.values(m))if(v?.isTexture)textures.add(v);m.dispose();}for(const t of textures)t.dispose();
  }
 };
}
export function directionYaw(dx,dz,dir=1){return Math.atan2(dx*dir,dz*dir);}
export function easeTurn(from,to,dt){const delta=Math.atan2(Math.sin(to-from),Math.cos(to-from));return from+delta*(1-Math.exp(-9*Math.max(0,dt)));}

// Offline guests can share one rig. Give each queue position its own fabric
// colour without loading more GLBs or duplicating a texture or skeleton.
// A pooled avatar going back to a story or walking role regains its outfit.
export function makeLunchWardrobe(){
 const tones=[[1,1,1],[.12,.84,1.52],[.72,.30,.64],[.16,.39,1.87]];
 const outfits=new Map(),original=new WeakMap();
 return {
  dress(root,place){
   const tone=place?(place.stall===1?2:0)+place.position:0;
   root.traverse(o=>{
    if(!o.isMesh||!/^dress(Back)?$/.test(o.material?.name))return;
    if(!original.has(o))original.set(o,o.material);
    const base=original.get(o);
    if(!tone){o.material=base;return;}
    if(!outfits.has(base))outfits.set(base,new Map());
    const colors=outfits.get(base);
    if(!colors.has(tone)){
     const m=base.clone(),[r,g,b]=tones[tone];
     m.color.r*=r;m.color.g*=g;m.color.b*=b;
     colors.set(tone,m);
    }
    o.material=colors.get(tone);
   });
  },
  dispose(){
   for(const colors of outfits.values())for(const m of colors.values())m.dispose();
   outfits.clear();
  }
 };
}
