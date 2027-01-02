import {MathUtils,Raycaster,Vector3} from 'three';
const {clamp,degToRad}=MathUtils;
const up=new Vector3(0,1,0);
const anchor=(obj,y)=>obj.position.clone().addScaledVector(up,y);

// Gate solids (including booth, pillars and tree trunks) are indexed in the
// walker's sight grid. March finite rays through it instead of testing every
// triangle in the campus. Also intersect the moving boom and nearby bystanders.
export function sightTest(mover,objects=[]){
 const cast=new Raycaster(),sample=new Vector3(),hits=[];
 return (from,to)=>{
  const length=from.distanceTo(to);
  cast.ray.origin.copy(from);cast.ray.direction.subVectors(to,from).normalize();
  cast.near=.01;cast.far=length-.04;
  for(let d=0;d<cast.far;d+=.15){
   cast.ray.at(d,sample);
   if(mover&&!mover.openSight(sample.x,sample.y,sample.z,.05))return false;
  }
  hits.length=0;
  return !cast.intersectObjects(objects,true,hits).length;
 };
}
function landmarks(player,other,drag){
 const head=anchor(player,1.81),chest=anchor(player,1.21);
 const toes=[];
 if(drag){
  const joint=player.getObjectByName('Head');
  if(joint)joint.localToWorld(head.set(0,.22,0));
  for(const name of ['LeftLeg','RightLeg']){
   const shin=player.getObjectByName(name);
   if(shin)toes.push(shin.localToWorld(new Vector3(0,-.47,.15)));
  }
 }
 if(!toes.length)toes.push(anchor(player,drag?.79:.04));
 const top=anchor(other,drag?1.88:1),bottom=anchor(other,.04);
 const points=[head,chest,...toes,top,bottom];
 if(drag){
  points.push(anchor(player,.75));
  // The guard is closer to the phone than the seated player. Reserve
  // space for both sleeves, the cap and the stepping feet, not just the spine.
  for(const side of [-1,1]){
   for(const [x,y,z] of [[.37,1.36,.07],[.17,1.86,.14],[.21,0,.25],[.21,0,-.27]]){
    points.push(other.localToWorld(new Vector3(side*x,y,z)));
   }
  }
  for(const name of ['LeftForeArm','RightForeArm']){
   const arm=player.getObjectByName(name);
   if(arm)points.push(arm.localToWorld(new Vector3(0,-.36,0)));
   const sleeve=other.getObjectByName(name);
   if(sleeve)points.push(sleeve.localToWorld(new Vector3(0,-.33,0)));
  }
 }
 return {points,chest,toes,head,top};
}
function fit(camera,eye,aim,points,roll){
 camera.position.copy(eye);camera.lookAt(aim);camera.rotateZ(roll);
 camera.fov=36;camera.updateProjectionMatrix();camera.updateMatrixWorld();
 // Balance the projected margins after the tilt, before any GPU work.
 const v=new Vector3();
 let l=1,r=-1,t=-1,b=1;
 for(const point of points){
  v.copy(point).project(camera);
  if(v.z>1||v.z<0)return false;
  l=Math.min(l,v.x);r=Math.max(r,v.x);t=Math.max(t,v.y);b=Math.min(b,v.y);
 }
 const shift=aim.clone().project(camera);
 shift.set((l+r)*.5,(t+b)*.5,shift.z).unproject(camera);
 camera.lookAt(shift);camera.rotateZ(roll);camera.updateMatrixWorld();
 let edge=0;
 for(const point of points){
  v.copy(point).project(camera);edge=Math.max(edge,Math.abs(v.x),Math.abs(v.y));
 }
 const needed=Math.atan(Math.tan(degToRad(18))*edge/.87)*360/Math.PI;
 if(needed>40)return false;
 camera.fov=clamp(needed,35,40);camera.updateProjectionMatrix();
 return true;
}

// All candidates are CPU projections. Only the winning frame is rendered.
export function frameWitness(camera,observers,player,other,kind,clear,random=Math.random){
 const drag=!kind,{points,chest,toes,head,top}=landmarks(player,other,drag);
 const aim=chest.clone().lerp(other.position,.48);
 aim.y=drag?other.position.y+.91:player.position.y+.9;
 const roll=degToRad((random()<.5?-1:1)*(2+random()*2.5));
 const front=new Vector3(0,0,1).applyQuaternion(other.quaternion??player.quaternion);
 const candidates=[];
 for(const observer of observers){
  if(!observer.visible)continue;
  const eye=anchor(observer,1.59*observer.scale.y);
  const dir=eye.clone().sub(chest);dir.y=0;
  const range=dir.length();dir.normalize();
  if(!range)continue;
  const visible=clear(eye,chest,observer);
  // Keep a live witness's actual viewpoint when close. Outside the
  // portrait range slide the lens along their sightline, never move an NPC.
  const near=range>=3.5&&range<=6.5;
  for(const degrees of [0,-12,12,-24,24]){
   const axis=dir.clone().applyAxisAngle(up,degToRad(degrees));
   for(const distance of new Set([near?range:3.85,3.65,4.22,4.55,4.95,5.85,6.35])){
    const pos=chest.clone().addScaledVector(axis,distance);pos.y=eye.y;
    const facing=axis.dot(front);
    const across=other.position.clone().sub(chest);across.y=0;
    const separation=Math.abs(across.x*axis.z-across.z*axis.x);
    const penalty=drag?Math.max(0,.64-facing)*4+Math.max(0,facing-.92)*2+Math.max(0,.86-separation)*6:0;
    const score=penalty+Math.abs(distance-3.82)+Math.abs(degrees)*.016+
     (visible?0:2.5)+Math.abs(distance-range)*.045+(distance===range?-.6:0);
    candidates.push({pos,observer,score});
   }
  }
 }
 for(const {pos,observer} of candidates.sort((a,b)=>a.score-b.score)){
  if(!fit(camera,pos,aim,points,roll))continue;
  if([chest,top,head,...toes].every(target=>clear(pos,target,observer)))return observer;
 }
 return null;
}
