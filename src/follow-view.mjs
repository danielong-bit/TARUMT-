import {followTilt} from './walk-input.mjs';
import {makeStandRig} from './life-student-social.mjs';
import {directionYaw,easeTurn} from './life-student-model.mjs';

export const viewKey='tarumt.walk.view.v1';
export function viewChoice(storage){
 if(storage===undefined)try{storage=globalThis.localStorage;}catch{}
 let third=false;
 try{third=storage?.getItem(viewKey)==='third';}catch{}
 return {
  get third(){return third;},
  toggle(){
   third=!third;
   try{storage?.setItem(viewKey,third?'third':'first');}catch{}
   return third;
  }
 };
}

// Sample the whole boom with the walker's existing 31 cm collision radius.
// A point check only at its far end can miss a thin wall between both ends.
export function boomLimit(mover,bus,pivot,dx,dy,dz,reach,cache){
 const steps=Math.ceil(reach/.18),step=reach/steps;
 const same=cache&&cache.x===pivot.x&&cache.y===pivot.y&&cache.z===pivot.z&&
  cache.dx===dx&&cache.dy===dy&&cache.dz===dz&&cache.reach===reach;
 // Store a small bit mask of fixed obstructions along this 2.8–3.85 m
 // segment. Recheck the moving bus even when the camera is stationary.
 const cut=cache?.cut===true&&steps<31;
 let end=same?cache.end:steps,solids=same?cache.solids:0;
 if(!same){
  for(let i=1;i<=steps;i++){
   const d=step*i,x=pivot.x+d*dx,y=pivot.y+d*dy,z=pivot.z+d*dz;
   if(!mover.open(x,y-.17,z,.34)){
    if(!cut){end=i-1;break;}
    solids|=1<<i;
   }
   // Neither terrain nor another storey can be treated as a thin screen.
   for(const floor of mover.field.at(x,z)){
    if(Math.abs(y-floor.y)<.22||floor.id==='ground'&&y<floor.y){end=i-1;break;}
   }
   if(end<i)break;
  }
  if(cache)Object.assign(cache,{x:pivot.x,y:pivot.y,z:pivot.z,dx,dy,dz,reach,end,solids});
 }
 if(cache){cache.through=false;cache.coach=false;cache.landing=0;}
 let first=0,last=0,coach=false;
 for(let i=1;i<=end;i++){
  const d=step*i;
  const busHit=!bus.walkOpen(pivot.x+d*dx,pivot.y+d*dy-.17,pivot.z+d*dz,.34);
  if(busHit||(solids&(1<<i))){
   if(!cut)return (i-1)*step;
   if(!first)first=i;
   last=i;coach ||= busHit;
  }
 }
 if(first){
  // A clear landing is mandatory. Never park the lens inside a solid,
  // cross a deep building, or use an arbitrary camera point in a wall.
  if(end-last<2||(last-first+1)*step>(coach?3.05:1.65))return (first-1)*step;
  cache.through=true;cache.coach=coach;cache.landing=(last+2)*step;
 }
 return end===steps?reach:end*step;
}

function contactShadow(T){
 const data=new Uint8Array(32*32*4);
 for(let i=0;i<1024;i++){
  const x=((i%32)-15.5)/16,y=((i>>5)-15.5)/16;
  data[4*i+3]=Math.round(115*Math.max(0,1-x*x-y*y)**2);
 }
 const map=new T.DataTexture(data,32,32);map.magFilter=T.LinearFilter;map.needsUpdate=true;
 const shadow=new T.Mesh(new T.PlaneGeometry(.92,.76),new T.MeshBasicMaterial({
  map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2
 }));
 shadow.rotation.x=-Math.PI/2;
 return shadow;
}

export function followView(T,{scene,mover,bus,loadStudent,reduce,refresh,storage,seeThrough=false}){
 const choice=viewChoice(storage),pivot=new T.Vector3(),cache={cut:seeThrough},lowCache={cut:seeThrough};
 let shallow=false;
 let avatar,stand,shadow,loading=false,disposed=false,failed=false;
 let breathClock=0,breathAge=0,run=0,stride=1,reach=0,rest=1,behind=false,settled=false,wait=0,lastYaw=0;
 function hide(){
  if(avatar)avatar.wrapper.visible=shadow.visible=false;
  behind=false;reach=0;shallow=false;
 }
 async function prepare(){
  if(avatar||loading||failed||disposed)return;
  loading=true;
  try{
   const model=await loadStudent();
   if(disposed)return;
   avatar=model.instantiate();
   const scale=1.69/model.originalHeight;
   stride=model.walk.duration/(model.stride*scale);
   avatar.wrapper.name='Local student';
   avatar.wrapper.scale.setScalar(scale);
   stand=makeStandRig(T,avatar,model.walk);
   avatar.mixer.update(0);
   shadow=contactShadow(T);hide();scene.add(avatar.wrapper,shadow);
  }catch(error){
   failed=true;
   console.warn('Student view unavailable',error);
  }finally{
   loading=false;
   if(!disposed)refresh();
  }
 }
 return {
  get selected(){return choice.third&&!failed;},
  get active(){return behind;},
  get occluder(){return behind&&cache.through?(cache.coach?'coach':'wall'):null;},
  get body(){return avatar?.wrapper;},
  get failed(){return failed;},
  toggle(){
   if(failed)return;
   wait=0;
   if(choice.toggle())prepare();else hide();
   refresh();
  },
  // The caller supplies the normal first-person pose every frame. Do not
  // touch that pose while in a vehicle, crouched or inside a tight corner.
  update(camera,p,foot,yaw,pitch,dx,dz,dt,allowed){
   if(!allowed||!choice.third||failed){wait=0;if(behind||reach)hide();return;}
   if(!avatar){prepare();return;}
   const turning=Math.abs(yaw-lastYaw)>Math.max(.001,dt*1.25);
   lastYaw=yaw;
   let tilt=followTilt(pitch);
   let side=Math.cos(tilt),vx=Math.sin(yaw)*side,vy=-Math.sin(tilt),vz=Math.cos(yaw)*side;
   pivot.set(p.x,foot+1.60,p.z);
   const wanted=Math.max(2.8,3.85*60/camera.fov);
   let limit=boomLimit(mover,bus,pivot,vx,vy,vz,wanted,cache);
   // In a stairwell a shallow boom can fit under a landing where the
   // ordinary orbit cannot. Never change the requested pitch or saved mode.
   const tryLow=tilt<-.11&&tilt>-.52&&limit<(shallow?2.05:1.65);
   shallow=false;
   if(tryLow){
    const alt=-.075,c=Math.cos(alt);
    const x=Math.sin(yaw)*c,y=-Math.sin(alt),z=Math.cos(yaw)*c;
    const low=boomLimit(mover,bus,pivot,x,y,z,wanted,lowCache);
    if(low>limit+.24){
     shallow=true;tilt=alt;vx=x;vy=y;vz=z;limit=low;
     cache.through=lowCache.through;cache.coach=lowCache.coach;cache.landing=lowCache.landing;
    }
   }
   // Retract immediately, extend gently. A small dead band keeps doorways
   // from repeatedly switching between the two views.
   // Keep the head below the sightline and leave space to see the path.
   // The same distance fills more of a narrower landscape lens.
   const lens=Math.tan(camera.fov*Math.PI/360);
   const minReach=Math.max(1.05,(.78+Math.max(0,tilt)*.65)/lens);
   if(limit<minReach+(behind?0:.20)){hide();wait=turning ? .26 : .16;return;}
   const elapsed=Math.min(.15,Math.max(0,dt));
   const recovering=wait>0&&!reduce;
   if(recovering){
    // Avoid snapping back through each brief gap during a fast pan.
    if(!turning)wait=Math.min(wait,.16);
    wait-=Math.max(0,dt);if(wait>1e-6)return;
   }
   wait=0;
   if(recovering)reach=Math.min(limit,minReach+.32);
   else if(!behind||reduce||limit<reach)reach=limit;
   else reach=Math.max(minReach,reach+(limit-reach)*(1-Math.exp(-elapsed*7)));
   // Jump across solid samples only. Once the lens has cleared the
   // obstruction, keep easing toward the preferred orbit distance.
   reach=Math.max(cache.landing,reach);
   // When extending, the interpolated endpoint lies between samples.
   // Check it as well, especially along the edge of a rotated corner.
   if(reach<limit){
    const x=p.x+vx*reach,y=pivot.y+vy*reach,z=p.z+vz*reach;
    if(!mover.open(x,y-.17,z,.34)||!bus.walkOpen(x,y-.17,z,.34)||
       mover.field.at(x,z).some(f=>Math.abs(y-f.y)<.22||f.id==='ground'&&y<f.y)){
     hide();wait=turning ? .26 : .16;return;
    }
   }
   if(limit-reach<.001)reach=limit;
   camera.position.set(p.x+vx*reach,pivot.y+vy*reach,p.z+vz*reach);
   // Give the road more headroom at normal reach, but keep the
   // player's shoulders in view even when compressed against a wall.
   const headroom=.080+.058*Math.max(0,1-reach/wanted);
   camera.rotation.set(tilt+headroom,yaw,0,'YXZ');
   const distance=Math.hypot(dx,dz),moving=distance>.001&&distance<=1.05;
   const body=avatar.wrapper;
   const heading=moving?directionYaw(dx,dz):yaw+Math.PI;
   if(!behind||reduce||distance>1.05)body.rotation.y=heading;
   else if(moving)body.rotation.y=easeTurn(body.rotation.y,heading,elapsed);
   // Camera height eases between steps. Shoes stay on the actual tread.
   body.position.set(p.x,p.y+.022,p.z);
   shadow.position.set(p.x,p.y+.028,p.z);
   body.visible=shadow.visible=behind=true;
   const target=moving&&!reduce?0:1;
   rest=reduce?1:rest+(target-rest)*(1-Math.exp(-elapsed*18));
   // Distance drives the authored feet. Layer a sprint lean above the hips
   // and sample breathing at 10 Hz so settled frames can reuse the skeleton.
   breathClock+=elapsed;
   breathAge+=elapsed;
   const sprint=moving&&!reduce?Math.min(1,Math.max(0,(distance/Math.max(dt,.001)-3.15)/1.85)):0;
   run+=(sprint-run)*(1-Math.exp(-elapsed*12));
   if(settled&&target===1&&(reduce||breathAge<.1)){body.cacheActivityPose?.(true,false);return;}
   breathAge=0;
   settled=target===1&&rest>.999;
   if(settled)rest=1;
   body.cacheActivityPose?.(settled,true);
   stand.restore();
   if(moving&&!reduce)avatar.mixer.update(distance*stride);
   stand.apply(rest,reduce?0:Math.sin(breathClock*1.75)*.013*rest+.17*run);
  },
  dispose(){
   disposed=true;
   if(avatar){avatar.wrapper.removeFromParent();avatar.clear();}
   if(shadow){shadow.removeFromParent();shadow.geometry.dispose();shadow.material.map.dispose();shadow.material.dispose();}
  }
 };
}
