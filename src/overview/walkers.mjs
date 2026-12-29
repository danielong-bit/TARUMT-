import {campusLifeRoutes,lifeRouteClock} from '../campus-life.mjs';
import {onCampus} from '../student-flow.mjs';
import {gateLocal} from '../campus-packs/campus-road-plan.mjs';
import {lane} from '../lane.mjs';

export function walkers(T,scene,level,assets,lite){
 const actors=[];
 for(const [loc,pts,n] of campusLifeRoutes){
  const s=loc.startsWith('Gate 1')?(loc.includes('west')?-1:1):0;
  const path=lane(s?[gateLocal(s*6.45,14),gateLocal(s*6.45,-8)]:pts);
  for(let j=0;j<n+1;j++){
   const i=actors.length,speed=1.03+(i*7%11)*.042;
   actors.push({i,loc,path,speed,phase:(j+.42)/(n+1)*path.length/speed+(j%2?path.length/speed+1.8:0),h:1.58+i%6*.039});
  }
 }
 const mesh=new T.InstancedMesh(new T.CapsuleGeometry(.5,.95,2,6),new T.MeshLambertMaterial({toneMapped:false}),actors.length*10);
 mesh.name='Students · campus footpaths';mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(mesh);
 const tr=new T.Object3D(),tint=new T.Color(),pelvis=new T.Object3D(),view=new T.Vector3(),slots=[];
 const chalk=['#e9e2cd','#6991ac','#9b4643','#fffaf5','#5b697f','#245451','#d8ad6f'],skins=['#ba805e','#d49d7b','#976448'];
 const part=(x,y,z,w,h,d,c,tilt=0)=>{
  tr.position.set(x,y,z);tr.scale.set(w,h/1.95,d);tr.rotation.x=tilt;tr.updateMatrix();tr.matrix.premultiply(pelvis.matrix);
  mesh.setMatrixAt(mesh.count,tr.matrix);mesh.setColorAt(mesh.count++,tint.set(c));
 };
 let prevCount=0,rigUpdates=0;const slotTime=new WeakMap(),maxRigs=lite?2:3;
 function update(time,camera,hour){
  mesh.count=0;let near=0;rigUpdates=0;for(const sl of slots)sl.wrapper.visible=false;
  for(const {i,loc,path,speed,phase,h} of actors){
   if(!onCampus(hour,i,loc))continue;
   const {s,dir,moving}=lifeRouteClock(path.length,time,speed,phase),{x,z,dx,dz}=path.at(s,dir*.26,.6),y=level(x,z);
   view.set(x,y+.9,z).project(camera);
   if(view.z>1||view.z<-1||Math.abs(view.x)>1.1||Math.abs(view.y)>1.1)continue;
   const yaw=Math.atan2(dx*dir,dz*dir);
   if(camera.position.distanceToSquared(view.set(x,y,z))<1024&&near<maxRigs){
    const model=assets.student?.();
    if(model){
     if(!slots[near]){const av=model.instantiate();slots.push(av);scene.add(av.wrapper);}
     const av=slots[near++],sc=h/model.originalHeight,target=moving?(time+phase)*speed/(model.stride*sc)%1*model.walk.duration:0;
     av.wrapper.visible=true;av.wrapper.position.set(x,y+.035,z);av.wrapper.scale.setScalar(sc);av.wrapper.rotation.y=yaw;
     const prev=slotTime.get(av);
     if(!prev||prev.i!==i||(moving&&rigUpdates<1&&Math.abs(time-prev.t)>=.08)){av.mixer.setTime(target);slotTime.set(av,{i,t:time});rigUpdates++;}
     continue;
    }
   }
   const swing=moving?Math.sin((time+phase)*speed*4.8)*.45:0,skin=skins[i%3],pants=i%2?'#394560':'#302e32';
   pelvis.position.set(x,y+.025,z);pelvis.rotation.y=yaw;pelvis.scale.setScalar(h/1.7);pelvis.updateMatrix();
   part(0,1.11,0,.45,.74,.32,chalk[i%chalk.length]);part(0,1.54,0,.25,.29,.25,skin);part(0,1.605,-.04,.28,.245,.28,'#302526');part(0,1.11,-.19,.36,.51,.19,i%3?'#3e3f51':'#9b6447');
   for(const s of [-1,1]){const st=s*swing;part(.106*s,.46,st*.39,.16,.86,.18,pants,-st);part(.106*s,.075+Math.abs(st)*.14,st*.74+.045,.17,.12,.29,'#ece4d8');part(.25*s,1.06,-st*.32,.116,.64,.136,skin,st);}
  }
  if(mesh.count>0||prevCount>0){mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;prevCount=mesh.count;}
 }
 return {update,release(){for(const av of slots){av.wrapper.removeFromParent();av.clear();}}};
}
