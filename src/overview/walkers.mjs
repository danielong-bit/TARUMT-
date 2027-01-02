import {makeStandRig} from '../life-student-social.mjs';
import {featuredWalker} from '../life-classmates.mjs';
import {walkPose} from '../life-pose.mjs';
import {campusLifeRoutes,lifeRouteClock} from '../campus-life.mjs';
import {onCampus} from '../student-flow.mjs';
import {gateLocal} from '../campus-packs/campus-road-plan.mjs';
import {lane} from '../lane.mjs';

// Share footpaths with first-person students. At street scale use the authored
// walk cycle. Distant figures share a single articulated instance batch.
export function walkers(T,scene,level,assets,lite){
 const actors=[],chalk=['#e9e2cd','#6991ac','#9b4643','#fffaf5','#5b697f','#245451','#d8ad6f'];
 const tint=new T.Color();
 function outfit(i){
  const skin=['#ba805e','#d49d7b','#976448'][i%3],pants=i%2?'#394560':'#302e32';
  const colors=[chalk[i%chalk.length],skin,'#302526',i%3?'#3e3f51':'#9b6447'];
  for(let side=0;side<2;side++)colors.push(pants,'#ece4d8',skin);
  const rgb=new Float32Array(30);
  colors.forEach((color,j)=>tint.set(color).toArray(rgb,j*3));
  return rgb;
 }
 for(const [location,points,n] of campusLifeRoutes){
  // Stop behind the crossing, away from through traffic and the booth.
  const side=location.startsWith('Gate 1 · Arena')?(location.includes('west')?-1:1):0;
  const path=lane(side?[gateLocal(side*6.45,14),gateLocal(side*6.45,-8)]:points);
  for(let j=0;j<n+1;j++){
   const i=actors.length,speed=1.03+(i*7%11)*.042;
   const phase=(j+.42)/(n+1)*path.length/speed+(j%2?path.length/speed+1.8:0);
   actors.push({i,featured:featuredWalker(location,j),location,path,speed,phase,h:1.58+i%6*.039,colors:outfit(i)});
  }
 }
 const mesh=new T.InstancedMesh(new T.CapsuleGeometry(.5,.95,2,6),new T.MeshLambertMaterial({toneMapped:false}),actors.length*10);
 mesh.name='Students · campus footpaths';mesh.frustumCulled=false;
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(mesh);
 mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(actors.length*30),3);
 mesh.instanceColor.setUsage(T.DynamicDrawUsage);
 const transform=new T.Object3D(),pelvis=new T.Object3D();
 const owners=new Int32Array(actors.length).fill(-1);
 let previousHour=Symbol(),scheduled=[],prevCount=0;
 const slots=[],view=new T.Vector3(),slotTime=new WeakMap(),maxRigs=lite?2:3;
 function part(x,y,z,w,h,d,tilt=0){
  transform.position.set(x,y,z);
  transform.scale.set(w,h/1.95,d);transform.rotation.x=tilt;
  transform.updateMatrix();transform.matrix.premultiply(pelvis.matrix);
  mesh.setMatrixAt(mesh.count++,transform.matrix);
 }
 function update(time,camera,hour){
  mesh.count=0;let near=0,distant=0,colorsChanged=false;
  if(!Object.is(hour,previousHour)){
   previousHour=hour;
   scheduled=actors.filter(a=>onCampus(hour,a.i,a.location));
  }
  for(const slot of slots)slot.wrapper.visible=false;
  for(const {i,featured,path,speed,phase,h,colors} of scheduled){
   const {s,dir,moving,waiting=0}=lifeRouteClock(path.length,time,speed,phase);
   // Change lanes and heading during the scheduled rest, not on the first step out.
   const f=Math.min(1,Math.max(0,(waiting-.34)/1.16)),turn=f*f*(3-2*f);
   const {x,z,dx,dz}=path.at(s,dir*.26*Math.cos(Math.PI*turn),.6),y=level(x,z);
   view.set(x,y+.9,z).project(camera);
   if(view.z>1||view.z< -1||Math.abs(view.x)>1.1||Math.abs(view.y)>1.1)continue;
   const yaw=Math.atan2(dx*dir,dz*dir)+Math.PI*turn;
   if(featured&&camera.position.distanceToSquared(view.set(x,y,z))<1024&&near<maxRigs){
    const model=assets.student?.();
    if(model){
     if(!slots[near]){
      const av=model.instantiate();
      av.standRig=makeStandRig(T,av,model.walk,true);
      slots.push(av);scene.add(av.wrapper);
     }
     const av=slots[near++],sc=h/model.originalHeight;
     av.wrapper.visible=true;av.wrapper.position.set(x,y+.035,z);av.wrapper.scale.setScalar(sc);av.wrapper.rotation.y=yaw;
     const prev=slotTime.get(av)??{},fresh=prev.i!==i||time-prev.t>.2||time<prev.t;
     av.standRig.restore();
     walkPose(av,prev,model,{fresh,moving,pace:speed,s:sc,d:camera.position.distanceTo(av.wrapper.position),
      inView:true,elapsed:fresh?0:time-prev.t,reduce:!time,a:{idx:i}});
     av.skelCtrl?.markDirty();prev.i=i;prev.t=time;slotTime.set(av,prev);
     continue;
    }
   }
   const swing=moving?Math.sin((time+phase)*speed*4.8)*.45*Math.min(1,s*4,(path.length-s)*4):0;
   pelvis.position.set(x,y+.025,z);pelvis.rotation.y=yaw;pelvis.scale.setScalar(h/1.7);pelvis.updateMatrix();
   // Camera changes compact the visible walkers. Only a new occupant
   // needs to replace a slot's ten colours, even as the limbs keep moving.
   if(owners[distant]!==i){
    mesh.instanceColor.array.set(colors,mesh.count*3);
    owners[distant]=i;colorsChanged=true;
   }
   distant++;
   part(0,1.11,0,.45,.74,.32);
   part(0,1.54,0,.25,.29,.25);
   part(0,1.605,-.04,.28,.245,.28);
   part(0,1.11,-.19,.36,.51,.19);
   for(const side of [-1,1]){
    const step=side*swing;
    part(.106*side,.46,step*.39,.16,.86,.18,-step);
    part(.106*side,.075+Math.abs(step)*.14,step*.74+.045,.17,.12,.29);
    part(.25*side,1.06,-step*.32,.116,.64,.136,step);
   }
  }
  if(mesh.count){
   mesh.instanceMatrix.clearUpdateRanges();
   mesh.instanceMatrix.addUpdateRange(0,mesh.count*16);
   mesh.instanceMatrix.needsUpdate=true;
  }else if(prevCount>0){mesh.instanceMatrix.needsUpdate=true;}
  prevCount=mesh.count;
  if(colorsChanged)mesh.instanceColor.needsUpdate=true;
 }
 // The skinned avatars borrow geometry and textures from the walking game.
 function release(){for(const av of slots){av.wrapper.removeFromParent();av.clear();}}
 return {update,release};
}
