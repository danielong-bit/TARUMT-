// Continuous, arc-length-parameterized paths through the existing kerb, open
// nearside doorway and narrow central aisle. Coordinates are coach-local metres.
import {makeActivityRig} from './life-student-activities.mjs';
import {coachRider} from './coach-cabin.mjs';
import {campusBusPose} from './coach-route.mjs';
import {coachDoorZ} from './coach-layout.mjs';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=v=>(v=clamp(v))*v*(3-2*v);
export const coachBoardingSeats=Object.freeze([Object.freeze({x:-.43,z:.24}),Object.freeze({x:.43,z:-.73})]);
// Actual Bay 2 railing spans z 71.175–73.225. The clear approach opening is
// beyond its north end; walk along the platform to it, cross to the road side,
// then turn back toward the door. Do not walk through the barrier.
export function coachNpcPath(i){
 const seat=coachBoardingSeats[i%2];
 return [[3.72,.085,i===0?4.17:3.32],[3.58,.085,4.38],[2.53,.085,4.39],[1.83,.027,4.39],[1.70,.027,coachDoorZ+.23],[1.23,.31,coachDoorZ],[.83,.55,coachDoorZ],[.43,.64,coachDoorZ-.13],[0,.681,coachDoorZ-.40],[0,.681,seat.z+.19],[seat.x,.681,seat.z]];
}
const bay=campusBusPose(0);
export function coachPlayerPath(start){
 // The coach stops at a slight angle to the straight kerb. Classify the
 // approach in kerb space so even a start beside a recessed post stays clear.
 const route=[[start.x,start.y,start.z]];
 const x=bay.x+start.x*bay.dz+start.z*bay.dx,z=bay.z-start.x*bay.dx+start.z*bay.dz;
 const waypoint=(wx,wz,y)=>route.push([(wx-bay.x)*bay.dz-(wz-bay.z)*bay.dx,y,(wx-bay.x)*bay.dx+(wz-bay.z)*bay.dz]);
 if(z>=73.31&&z<=75.86){
  // In the opening, first move away from the end post before turning.
  if(x>-80.12)waypoint(x,74.21,1.77);
 }else if(x>-79.61){
  // Clear the short return posts, then walk parallel to the barrier.
  if(x< -79.04)waypoint(-78.92,z,1.77);
  waypoint(-78.92,74.21,1.77);
 }else if(x> -80.15)waypoint(-80.30,z,1.72);
 if(x>-79.61||x>-80.12&&z>=73.31&&z<=75.86)waypoint(-80.36,74.21,1.71);
 // Square up before climbing, duck under the overhead rack and only
 // straighten in the central aisle. Sit down before turning into the row.
 route.push([1.79,1.72,coachDoorZ],[1.24,1.95,coachDoorZ],[.82,2.03,coachDoorZ],
  [.43,2.035,coachDoorZ-.13],[0,2.20,coachDoorZ-.40],[0,2.22,-2.20],
  [0,2.06,-2.43],[coachRider.x,coachRider.y,coachRider.z]);
 return route;
}
export function makeCoachPath(points){
 const lengths=[0];for(let i=1;i<points.length;i++)lengths.push(lengths.at(-1)+Math.hypot(...points[i].map((v,j)=>v-points[i-1][j])));
 const length=lengths.at(-1);
 function at(s){s=clamp(s,0,length);let i=1;while(i<lengths.length-1&&lengths[i]<s)i++;const a=points[i-1],b=points[i],f=clamp((s-lengths[i-1])/Math.max(.0001,lengths[i]-lengths[i-1]));return {x:a[0]+(b[0]-a[0])*f,y:a[1]+(b[1]-a[1])*f,z:a[2]+(b[2]-a[2])*f};}
 // Ease only the first/last 12% of the path rather than stopping at each stair.
 function progress(t){t=clamp(t);const e=.12,k=1/(1-e);return t<e?k*t*t/(2*e):t>1-e?1-k*(1-t)*(1-t)/(2*e):k*(t-e*.5);}
 return {length,sample(t){const s=progress(t)*length,p=at(s),a=at(s-.13),b=at(s+.13);return {...p,heading:Math.atan2(b.x-a.x,b.z-a.z),progress:clamp(t)};}};
}
function angleLerp(a,b,w){return a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*w;}
function capture(avatar){const r=[];avatar.pivot.traverse(o=>{if(o===avatar.pivot||o.isBone)r.push({o,p:o.position.clone(),q:o.quaternion.clone(),s:o.scale.clone()});});return r;}
function mixPose(from,to,w){
 for(let i=0;i<from.length;i++){
  const a=from[i],b=to[i];
  a.o.position.copy(a.p).lerp(b.p,w);a.o.quaternion.copy(a.q).slerp(b.q,w);a.o.scale.copy(a.s).lerp(b.s,w);
 }
}
// Dedicated additional boarding riders. The original seated six/three and
// driver remain unchanged. These riders start at the kerb and ride after boarding.
export function createCoachBoarders(T,scene,root,cabin,{loadStudent,lite=false,reduce=false,stop}={}){
 const count=loadStudent?(lite?1:2):0,host=new T.Group();host.name='Shuttle / animated boarding riders';scene.add(host);
 const stopMatrix=new T.Matrix4().compose(new T.Vector3(stop.x,stop.y,stop.z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),stop.yaw),new T.Vector3(1,1,1));
 const actors=Array.from({length:count},(_,id)=>({id,path:makeCoachPath(coachNpcPath(id)),delay:id*.95,duration:id===0?7.50:8.15,phase:'waiting',avatar:null,yaw:null,last:null,pace:0,seat:coachBoardingSeats[id]}));
 // The path endpoints never move in their own coordinate systems.
 for(const a of actors){a.start=a.path.sample(0);a.end=a.path.sample(1);}
 const world=new T.Vector3(),vector=new T.Vector3(),rotation=new T.Quaternion();let clock=null,dead=false,model=null,error=null;
 function initActor(a){
  if(!model||a.avatar||dead)return;const av=model.instantiate();av.action.stop();av.wrapper.name='Boarding passenger '+(a.id+1);av.wrapper.scale.setScalar((1.59+a.id*.035)/model.originalHeight);host.add(av.wrapper);a.avatar=av;a.rig=makeActivityRig(T,av);a.renderPhase=null;a.poseAt=-Infinity;
  a.rig.pose({kind:'wait'},{lift:0,look:0,breath:0});a.idle=capture(av);
 }
 if(count)Promise.resolve().then(loadStudent).then(t=>{if(dead)return;model=t;for(const a of actors)initActor(a);}).catch(e=>{error=String(e?.message??e);});
 function position(a,local,mat,heading,dt){
  world.set(local.x,local.y,local.z).applyMatrix4(mat);
  if(a.avatar){a.avatar.wrapper.position.copy(world);if(a.yaw===null)a.yaw=heading;else{const delta=Math.atan2(Math.sin(heading-a.yaw),Math.cos(heading-a.yaw));a.yaw+=clamp(delta,-3.2*dt,3.2*dt);}a.avatar.wrapper.rotation.y=a.yaw;}
  a.pace=a.last&&dt>0?Math.hypot(local.x-a.last.x,local.z-a.last.z)/dt:0;a.last=local;
 }
 function update(dt,stops,door,passenger,visible,p,reduced=reduce){
  if(dead)return;host.visible=visible;
  if(stops>=1&&door>.8&&clock===null)clock=0;
  if(clock!==null)clock+=dt;
  if(count&&clock!==null&&clock<clearAt)root.updateWorldMatrix(true,false);
  for(const a of actors){
   const t=clock===null?-1:clock-a.delay,waiting=t<0,walking=t>=0&&t<a.duration,sitting=t>=a.duration&&t<a.duration+.72;
   const progress=waiting?0:clamp(t/a.duration),local=waiting?a.start:walking?a.path.sample(progress):a.end,actorPhase=waiting?'waiting':walking?'walking':sitting?'sitting':'seated';
   const pos=waiting?stop:root.position;
   const near=!p||Math.hypot(p.x-pos.x,p.z-pos.z)<45||passenger;
   if(actorPhase==='seated'){
    // The seated pose belongs to the moving cabin, including its pitch and
    // roll. Only the boarding walk needs world-space placement and steering.
    const wrapper=a.avatar?.wrapper;
    if(wrapper&&wrapper.parent!==cabin){
     cabin.add(wrapper);wrapper.position.set(local.x,local.y,local.z);wrapper.rotation.set(0,0,0);
    }
    a.last=local;a.pace=0;
   }else position(a,local,waiting?stopMatrix:root.matrixWorld,(waiting?stop.yaw:root.rotation.y)+(waiting?-Math.PI/2:walking?local.heading:0),dt);
   if(a.avatar){
    const av=a.avatar,inside=local.x<1.08;av.wrapper.visible=visible&&near&&(!inside||cabin.visible);
    if(!av.wrapper.visible){a.phase=actorPhase;continue;}
    let dirty=a.renderPhase!==actorPhase;
    if(walking){
     if(a.renderPhase!=='walking'){a.rig.reset();av.action.reset().play();}
     av.action.timeScale=Math.max(.15,a.pace)*model.walk.duration/(model.stride*av.wrapper.scale.x);av.mixer.update(dt);
     if(t<.38&&a.idle){
      // The mixer has already written the target pose. Keep just the current
      // joint in scratch space instead of cloning the whole rig every frame.
      const w=smooth(t/.38);
      for(const {o,p,q,s} of a.idle){
       vector.copy(o.position);o.position.copy(p).lerp(vector,w);
       rotation.copy(o.quaternion);o.quaternion.copy(q).slerp(rotation,w);
       vector.copy(o.scale);o.scale.copy(s).lerp(vector,w);
      }
     }else a.idle=null;
     dirty=true;
    }else if(!waiting){
     if(a.renderPhase!=='seated'){
      if(!a.sitFrom){a.sitFrom=capture(av);av.action.stop();a.rig.reset();a.rig.pose({kind:'ride',seat:.42},{lift:0,look:a.id===0?.15:-.15,breath:0});a.sitTo=capture(av);}
      mixPose(a.sitFrom,a.sitTo,smooth((t-a.duration)/.72));
      if(!sitting)a.sitFrom=a.sitTo=null;
      dirty=true;
     }
     // Once seated, the legs stay fixed. Keep the route and seat clock live
     // while hidden and solve the current upper-body pose on reappearance.
     if(!sitting&&av.wrapper.visible){
      if(reduced){if(a.renderPhase!=='seated'){a.rig.pose({kind:'ride',seat:.42},{lift:0,look:0,breath:0});dirty=true;}}
      else if(a.renderPhase!=='seated'||clock-a.poseAt>=.12){a.rig.pose({kind:'ride',seat:.42},{lift:0,look:Math.sin(clock*.3+a.id)*.20,breath:Math.sin(clock*1.5+a.id)*.008});a.poseAt=clock;dirty=true;}
     }
    }
    if(dirty)av.skelCtrl?.markDirty();
    a.renderPhase=actorPhase;
   }
   a.phase=actorPhase;
  }
 }
 // Admit the player only after the last walker has cleared the narrow aisle
 // and settled into their seat. A fixed 4.35s head-start left the two paths
 // crossing while the second rider was still boarding.
 const clearAt=count?Math.max(...actors.map(a=>a.delay+a.duration+.72))+.35:0;
 return {update,queueDelay:()=>error?0:Math.max(0,clearAt-(clock??0)),
  stats:()=>({count,ready:actors.filter(a=>a.avatar).length,waiting:actors.filter(a=>a.phase==='waiting').length,walking:actors.filter(a=>a.phase==='walking').length,sitting:actors.filter(a=>a.phase==='sitting').length,seated:actors.filter(a=>a.phase==='seated').length,actors:actors.map(a=>({id:a.id,phase:a.phase,x:a.last?.x??null,y:a.last?.y??null,z:a.last?.z??null,pace:a.pace,visible:!!a.avatar?.wrapper.visible})),error}),
  dispose(){dead=true;for(const a of actors)if(a.avatar){a.rig.reset();a.avatar.clear();a.avatar.wrapper.removeFromParent();}host.removeFromParent();}
 };
}
