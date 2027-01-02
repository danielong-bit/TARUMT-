import {Box3,Group,Quaternion,Vector3} from 'three';
import {rigLoader,roleSpec,rentRig,sharedMotion,release} from './rigLibrary.mjs';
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
  const spec=roleSpec(style);
  this.ready=spec?this.load(spec.url,spec):Promise.resolve(false);
 }
 releaseRig(){
  this.animation.dispose();this.model.removeFromParent();
  if(this.rig){
   for(const socket of Object.values(this.sockets))release(socket);
   this.rig.dispose();
  }
  else release(this.model);
 }
 // animations: {Walk:'walk.glb',...}, aliases: {Idle:'Standing Idle',...}.
 // External clips should use the same bind pose as the model.
 async load(url,{animations={},aliases={},height=1.84,loader=rigLoader}={}){
  if(!url||this.disposed)return false;
  const request=++this.version;
  let file;
  try{
   file=await rentRig(loader,url);
   const scene=file.scene;
   if(this.disposed||request!==this.version){file.dispose();return false;}
   const bones=mapBones(scene);
   if(!bones.has('hips')||!bones.has('head'))throw Error('Expected a humanoid rig');
   const bounds=new Box3().setFromObject(scene,true),center=bounds.getCenter(new Vector3());
   const scale=height/(bounds.max.y-bounds.min.y);
   if(!Number.isFinite(scale)||scale<=0)throw Error('Invalid model bounds');
   const wrap=new Group();
   wrap.scale.setScalar(scale);
   wrap.position.set(-center.x,-bounds.min.y,-center.z).multiplyScalar(scale);
   wrap.add(scene);
   const clips=await Promise.all(motions.filter(n=>animations[n]).map(name=>
    sharedMotion(loader,animations[name],name,aliases[name]).catch(()=>null)));
   if(this.disposed||request!==this.version){file.dispose();return false;}
   const controller=new AnimationController(wrap,[...clips.filter(Boolean),...file.animations],aliases);
   controller.play(this.animation.name,this.animation.held);
   const sockets=handSockets(controller.bones);
   wrap.updateMatrixWorld(true);
   for(const side of ['left','right']){
    const old=this.sockets[side];
    if(!sockets[side]){
     sockets[side]=new Group();wrap.add(sockets[side]);
     sockets[side].position.set((side==='left'?-1:1)*.32,.94,.06).sub(wrap.position).divideScalar(scale);
    }
    // Props are authored in metres. Some FBX exports carry a .01 scale.
    const inherited=sockets[side].parent.getWorldScale(new Vector3());
    sockets[side].scale.set(1,1,1).divide(inherited);
    if(old?.children.length)sockets[side].add(...old.children.slice());
   }
   this.releaseRig();this.rig=file;this.looking=null;
   this.sockets=sockets;
   this.still=null;
   this.animation=controller;this.model=wrap;this.root.add(wrap);
   return true;
  }catch{
   file?.dispose();
   return false;
  }
 }
 standby(rest){
  if(!this.still||this.still.visible===rest)return;
  this.still.visible=rest;
  this.model.getObjectByName('Campus articulated uniform').visible=!rest;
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
  this.root.removeFromParent();this.releaseRig();
 }
}
