import {Box3,Group,Quaternion,Vector3} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {AnimationController,mapBones,motions} from './animationController.mjs';
import {guardModel} from './guardModel.mjs';

// Stable sockets for the local first-person rig or normalized Mixamo bone maps.
export function handSockets(bones){
 const sockets={};
 for(const side of ['left','right']){
  const hand=bones.get(side+'hand'),parent=hand??bones.get(side+'forearm');
  if(!parent)continue;
  const socket=new Group();socket.name=side+'Grip';
  if(!hand)socket.position.y=-.30;
  parent.add(socket);sockets[side]=socket;
 }
 return sockets;
}

function release(model){
 const resources=new Set();
 model.traverse(o=>{
  if(o.geometry)resources.add(o.geometry);
  if(o.skeleton)resources.add(o.skeleton);
  if(o.material)for(const m of [o.material].flat()){
   resources.add(m);
   for(const prop of Object.values(m))if(prop?.isTexture)resources.add(prop);
  }
 });
 resources.forEach(r=>r.dispose());
}

// root owns world motion. Replace only the rig so anchors, interaction and orientation survive a swap.
export class CharacterAdapter{
 constructor(style){
  this.root=new Group();
  this.model=guardModel(style);
  this.still=this.model.getObjectByName('Resting student');
  this.root.add(this.model);
  this.animation=new AnimationController(this.model);
  this.sockets=handSockets(this.animation.bones);
  this.neutralHead=new Quaternion();
  this.version=0;
  this.disposed=false;
 }
 // animations: {Walk:'walk.glb',...}, aliases: {Idle:'Standing Idle',...}.
 // External clips should use the same bind pose as the model.
 async load(url,{animations={},aliases={},height=1.84,loader=new GLTFLoader()}={}){
  if(!url||this.disposed)return false;
  const request=++this.version;
  let scene;
  try{
   const file=await loader.loadAsync(url);scene=file.scene;
   if(this.disposed||request!==this.version){release(scene);return false;}
   const bones=mapBones(scene);
   if(!bones.has('hips')||!bones.has('head'))throw Error('Expected a humanoid rig');
   const bounds=new Box3().setFromObject(scene,true),center=bounds.getCenter(new Vector3());
   const scale=height/(bounds.max.y-bounds.min.y);
   if(!Number.isFinite(scale)||scale<=0)throw Error('Invalid model bounds');
   const wrap=new Group();
   wrap.scale.setScalar(scale);
   wrap.position.set(-center.x,-bounds.min.y,-center.z).multiplyScalar(scale);
   wrap.add(scene);
   const clips=await Promise.all(motions.filter(n=>animations[n]).map(async name=>{
    try{
     const glb=await loader.loadAsync(animations[name]);
     const clip=glb.animations.find(c=>c.name===aliases[name])??glb.animations[0];
     if(glb.scene)release(glb.scene);
     if(clip)return newClip(clip,aliases[name]??name);
    }catch{/* A missing clip uses the embedded animation or procedural pose. */}
   }));
   if(this.disposed||request!==this.version){release(scene);return false;}
   const controller=new AnimationController(wrap,[...clips.filter(Boolean),...file.animations],aliases);
   const sockets=handSockets(controller.bones);
   for(const side of ['left','right']){
    const old=this.sockets[side];
    if(old?.children.length&&sockets[side])sockets[side].add(...old.children.slice());
   }
   this.sockets=sockets;
   this.animation.dispose();this.root.remove(this.model);release(this.model);
   this.still=null;
   this.animation=controller;this.model=wrap;this.root.add(wrap);
   return true;
  }catch{
   if(scene)release(scene);
   return false;
  }
 }
 standby(rest){
  if(!this.still||this.still.visible===rest)return;
  this.still.visible=rest;
  this.animation.bones.get('hips').visible=!rest;
 }
 play(name,hold=false){return this.animation.play(name,hold);}
 update(dt,speed=0,gaze=0){
  if(this.looking)this.looking.quaternion.copy(this.neutralHead);
  this.animation.update(dt,speed);
  const head=this.looking=gaze?this.animation.bones.get('head'):null;
  if(head){
   this.neutralHead.copy(head.quaternion);
   head.rotateY(gaze);
  }
 }
 dispose(){
  if(this.disposed)return;
  this.disposed=true;this.version++;
  this.root.removeFromParent();this.animation.dispose();release(this.model);
 }
}

function newClip(clip,name){
 const copy=clip.clone();copy.name=name;return copy;
}
