import {makeStandRig} from '../life-student-social.mjs';
import {colors} from './room.mjs';

// Spawn in opposite pairs looking into a small circle. Check the real floor
// and collision model, never offset a registered path or its first step.
export function meetAtGate(mover,player,slot){
 const a=[0,3,1,4,5,2][slot]*Math.PI/3+.29;
 for(const radius of [2.3,1.7,1.1]){
  const x=player.x+Math.sin(a)*radius,z=player.z+Math.cos(a)*radius;
  if(mover.place(player,{x,z,id:player.supportId}))return a;
 }
 return a;
}

export function friendAvatars({T,scene,camera,model}){
 const actors=new Map(),point=new T.Vector3();
 function make(peer){
  const tag=document.createElement('div');
  tag.className='friend-tag';tag.hidden=true;
  tag.dataset.peer=peer.id;
  tag.style.setProperty('--player',colors[peer.color]);
  tag.textContent=peer.name;
  document.body.append(tag);
  const av=model.instantiate(),scale=1.67/model.originalHeight;
  const stand=makeStandRig(T,av,model.walk,true);
  av.mixer.update(0);
  av.wrapper.name='Friend '+peer.id;
  av.wrapper.visible=false;
  av.wrapper.scale.setScalar(scale);
  // Tint only this instance. Never mutate shared campus NPC materials.
  const fabric=new Set();
  av.pivot.traverse(mesh=>{
   if(mesh.isMesh&&/^dress(Back)?$/.test(mesh.material?.name)){
    mesh.material=mesh.material.clone();
    mesh.material.color.copy(new T.Color(colors[peer.color])).multiplyScalar(2.4);
    fabric.add(mesh.material);
   }
  });
  scene.add(av.wrapper);
  return {tag,av,scale,stand,rest:1,waveTimer:0,remove(){
   clearTimeout(this.waveTimer);tag.remove();av.wrapper.removeFromParent();av.clear();
   for(const mat of fabric)mat.dispose();
  }};
 }
 function clear(){
  for(const actor of actors.values())actor.remove();
  actors.clear();
 }
 function sync(others){
  for(const [id,actor] of actors)if(!others.some(p=>p.id===id)){
   actor.remove();actors.delete(id);
  }
  for(const peer of others){
   if(!actors.has(peer.id))actors.set(peer.id,make(peer));
   const actor=actors.get(peer.id);
   actor.peer=peer;
   actor.tag.classList.toggle('speaking',peer.mic);
   if(!peer.pose){actor.tag.hidden=true;actor.av.wrapper.visible=false;}
  }
 }
 function render(me,dt){
  if(!actors.size)return;
  const near=[];
  camera.updateMatrixWorld();
  for(const actor of actors.values()){
   const {av,scale,tag,peer,stand}=actor;
   const {wrapper}=av,to=peer.pose;
   const d=me&&to&&me.era===to.era?Math.hypot(to.x-me.x,to.y-me.y,to.z-me.z):Infinity;
   // Hide a coincident avatar rather than drawing inside the camera.
   if(d<.62)near.push(peer.name);
   if(d>85||d<.62){tag.hidden=true;wrapper.visible=false;continue;}
   const pos=wrapper.position,dx=to.x-pos.x,dy=to.y-pos.y,dz=to.z-pos.z;
   const snap=!wrapper.visible||dx*dx+dy*dy+dz*dz>20;
   const w=snap?1:1-Math.exp(-dt*14);
   pos.set(pos.x+w*dx,pos.y+w*dy,pos.z+w*dz);
   const angle=to.yaw+Math.PI-wrapper.rotation.y;
   wrapper.rotation.y+=w*Math.atan2(Math.sin(angle),Math.cos(angle));
   wrapper.visible=true;
   stand.restore();
   const travel=snap?0:Math.min(dt*4.5,Math.hypot(dx,dz)*w);
   const walking=to.moving&&travel>.0001;
   if(walking)av.mixer.update(travel*model.walk.duration/(model.stride*scale));
   const rest=walking?0:1;
   actor.rest=snap?1:rest+(actor.rest-rest)*Math.exp(-dt*14);
   if(Math.abs(actor.rest-rest)<.002)actor.rest=rest;
   stand.apply(actor.rest);
   av.skelCtrl?.markDirty();
   point.copy(pos);point.y+=1.88;point.project(camera);
   tag.hidden=point.z>1||point.z< -1||Math.abs(point.x)>1||point.y< -1;
   if(!tag.hidden){
    tag.style.left=Math.max(49,Math.min(innerWidth-49,(1+point.x)*innerWidth/2))+'px';
    tag.style.top=Math.max(45,(1-point.y)*innerHeight/2)+'px';
   }
  }
  return near;
 }
 return {sync,render,clear,wave(id){
  const actor=actors.get(id);
  if(!actor)return;
  clearTimeout(actor.waveTimer);
  actor.tag.classList.add('waving');
  actor.waveTimer=setTimeout(()=>actor.tag.classList.remove('waving'),2500);
 }};
}
