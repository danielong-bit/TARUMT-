import {campusLifeRoutes,lifeRouteClock} from '../campus-life.mjs';
import {onCampus} from '../student-flow.mjs';
import {gateLocal} from '../campus-packs/campus-road-plan.mjs';
import {lane} from '../lane.mjs';

// Share footpaths with first-person students. At street scale use the authored
// walk cycle. Distant figures share a single articulated instance batch.
export function walkers(T,scene,level,assets,lite){
 const actors=[];
 for(const [location,points,n] of campusLifeRoutes){
  // Stop behind the crossing, away from through traffic and the booth.
  const side=location.startsWith('Gate 1')?(location.includes('west')?-1:1):0;
  const path=lane(side?[gateLocal(side*6.45,14),gateLocal(side*6.45,-8)]:points);
  for(let j=0;j<n+1;j++){
   const i=actors.length,speed=1.03+(i*7%11)*.042;
   const phase=(j+.42)/(n+1)*path.length/speed+(j%2?path.length/speed+1.8:0);
   actors.push({i,location,path,speed,phase,h:1.58+i%6*.039});
  }
 }
 const mesh=new T.InstancedMesh(new T.CapsuleGeometry(.5,.95,2,6),new T.MeshLambertMaterial({toneMapped:false}),actors.length*10);
 mesh.name='Students · campus footpaths';mesh.frustumCulled=false;
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(mesh);
 const transform=new T.Object3D(),tint=new T.Color(),pelvis=new T.Object3D();
 const chalk=['#e9e2cd','#6991ac','#9b4643','#fffaf5','#5b697f','#245451','#d8ad6f'];
 const slots=[],view=new T.Vector3();
 function part(x,y,z,w,h,d,color,tilt=0){
  transform.position.set(x,y,z);
  transform.scale.set(w,h/1.95,d);transform.rotation.x=tilt;
  transform.updateMatrix();transform.matrix.premultiply(pelvis.matrix);
  mesh.setMatrixAt(mesh.count,transform.matrix);mesh.setColorAt(mesh.count++,tint.set(color));
 }
 function update(time,camera,hour){
  mesh.count=0;let near=0;
  for(const slot of slots)slot.wrapper.visible=false;
  for(const {i,location,path,speed,phase,h} of actors){
   if(!onCampus(hour,i,location))continue;
   const {s,dir,moving}=lifeRouteClock(path.length,time,speed,phase);
   const {x,z,dx,dz}=path.at(s,dir*.26,.6),y=level(x,z);
   view.set(x,y+.9,z).project(camera);
   if(view.z>1||view.z< -1||Math.abs(view.x)>1.1||Math.abs(view.y)>1.1)continue;
   const yaw=Math.atan2(dx*dir,dz*dir);
   if(camera.position.distanceTo(view.set(x,y,z))<64&&near<(lite?3:5)){
    const model=assets.student?.();
    if(model){
     if(!slots[near]){
      const av=model.instantiate();slots.push(av);scene.add(av.wrapper);
     }
     const av=slots[near++],scale=h/model.originalHeight;
     av.wrapper.visible=true;av.wrapper.position.set(x,y+.035,z);av.wrapper.scale.setScalar(scale);av.wrapper.rotation.y=yaw;
     av.mixer.setTime((moving?(time+phase)*speed/(model.stride*scale)%1:0)*model.walk.duration);
     continue;
    }
   }
   const swing=moving?Math.sin((time+phase)*speed*4.8)*.45:0;
   pelvis.position.set(x,y+.025,z);pelvis.rotation.y=yaw;pelvis.scale.setScalar(h/1.7);pelvis.updateMatrix();
   const shirt=chalk[i%chalk.length],skin=['#ba805e','#d49d7b','#976448'][i%3],pants=i%2?'#394560':'#302e32';
   part(0,1.11,0,.45,.74,.32,shirt);
   part(0,1.54,0,.25,.29,.25,skin);
   part(0,1.605,-.04,.28,.245,.28,'#302526');
   part(0,1.11,-.19,.36,.51,.19,i%3?'#3e3f51':'#9b6447');
   for(const side of [-1,1]){
    const step=side*swing;
    part(.106*side,.46,step*.39,.16,.86,.18,pants,-step);
    part(.106*side,.075+Math.abs(step)*.14,step*.74+.045,.17,.12,.29,'#ece4d8');
    part(.25*side,1.06,-step*.32,.116,.64,.136,skin,step);
   }
  }
  mesh.instanceMatrix.needsUpdate=true;
  if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
 }
 // The skinned avatars borrow geometry and textures from the walking game.
 function release(){for(const av of slots){av.wrapper.removeFromParent();av.clear();}}
 return {update,release};
}
