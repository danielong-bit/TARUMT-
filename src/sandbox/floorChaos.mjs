import {
 Group,InstancedMesh,Object3D,MeshBasicMaterial,CircleGeometry,
 SphereGeometry,BoxGeometry,DynamicDrawUsage,Vector3,MathUtils
} from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {sandboxEvents as events} from './contracts.mjs';
import {gateU,gateV} from './checkpoint.mjs';

export function visibleActor(root){
 for(let node=root;node;node=node.parent)if(!node.visible)return false;
 return true;
}

export function surfaceY(ctx,p){
 const plaza=Math.abs(gateU(p))<=11.5&&Math.abs(gateV(p))<15;
 return ctx.ground(p.x,p.z,p.y)+(plaza?.102:.032);
}

export function pool(root,geometry,color,count,opacity=1){
 const material=new MeshBasicMaterial({color,transparent:opacity<1,opacity,depthWrite:opacity===1});
 const mesh=new InstancedMesh(geometry,material,count),temp=new Object3D();
 mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(DynamicDrawUsage);
 mesh.count=0;mesh.visible=false;root.add(mesh);
 return {
  mesh,
  begin(){mesh.count=0;},
  draw(at,yaw,x,y,z,tilt=0){
   if(mesh.count===count)return;
   temp.position.copy(at);temp.rotation.set(tilt,yaw,0,'YXZ');temp.scale.set(x,y,z);
   temp.updateMatrix();mesh.setMatrixAt(mesh.count++,temp.matrix);
  },
  end(){
   mesh.visible=mesh.count>0;
   if(mesh.visible)mesh.instanceMatrix.needsUpdate=true;
  }
 };
}

function beetle(){
 /** @type {import("three").BufferGeometry[]} */
 const parts=[new SphereGeometry(1,9,5).scale(.046,.036,.092)];
 for(const s of [-1,1]){
  for(const z of [-.046,0,.044]){
   parts.push(new BoxGeometry(.064,.008,.008).rotateY(s*z*12).translate(.056*s,-.015,z));
  }
  parts.push(new BoxGeometry(.007,.006,.106).rotateY(.4*s).translate(.034*s,.017,.107));
 }
 const geo=mergeGeometries(parts);parts.forEach(g=>g.dispose());return geo;
}

export function floorChaos(ctx,root,model,incident,sfx){
 const {state,actors,player}=ctx,wet=new Map();
 const stainShape=new CircleGeometry(1,28).rotateX(-Math.PI/2);
 const v=stainShape.attributes.position;
 for(let i=1;i<v.count;i++){
  const angle=(i-1)/28*2*Math.PI,f=1+.1*Math.sin(4*angle)+.08*Math.cos(7*angle);
  v.setXYZ(i,v.getX(i)*f,0,v.getZ(i)*f);
 }
 const puddles=pool(root,stainShape,0xb35514,4,.76);
 puddles.mesh.userData.warmWalk=true;
 const legs=pool(root,beetle(),0x351509,4);
 const prints=pool(root,new CircleGeometry(1,10).rotateX(-Math.PI/2),0x78411a,48,.68);
 const marks=Array.from({length:48},()=>({p:new Vector3(),time:0,yaw:0}));
 const bags=new Group();root.add(bags);
 const template=model.tea();
 template.fill(.19);
 const tasks=Array.from({length:4},(_,i)=>{
  const bag=i?template.clone():template;
  bags.add(bag);bag.visible=false;
  return {i,bag,age:0,scrub:0,alive:false,active:false,spot:new Vector3(),bug:new Vector3(),contacts:new Set()};
 });
 const actorAt=new Vector3();
 let next=0,markAt=0,active=0;
 const say=(speaker,text)=>state.emit('crowdLine',{speaker,text});
 function finish(task){
  if(task.cleaner?.cleanGoal===task.spot)task.cleaner.cleanGoal=null;
  task.cleaner=null;task.contacts.clear();task.bag.visible=task.active=false;active--;
 }
 function spill(point){
  const t=tasks[next++%tasks.length];
  if(t.active)finish(t);
  active++;t.active=t.bag.visible=true;t.age=t.scrub=0;t.alive=false;
  t.spot.copy(point);t.spot.y=surfaceY(ctx,t.spot);
  t.bag.position.copy(t.spot);t.bag.position.y+=.067;
  t.bag.rotation.set(Math.PI/2,.41+t.i*2,0,'YXZ');
  t.bag.scale.set(1,.97,.65);
  t.bug.copy(t.spot);t.bug.x-=1.65;t.bug.z+=.84;
  incident(events.spill,t.spot);sfx('splash',t.spot);
 }
 function stomp(task){
  if(!task.alive)return;
  task.alive=false;sfx('crunch',task.bug);
  say('Student','Wah, one hit KO!');
 }
 function bugTick(t,dt){
  if(t.age<3&&t.age+dt>=3){
   t.alive=true;incident(events.roaches,t.spot);
   say('Student','Aiyo! Lipas coming for the teh ais!');
  }
  if(!t.alive)return;
  const a=t.age*4+t.i*2.1;
  const x=t.spot.x+.22*Math.cos(a)-t.bug.x,z=t.spot.z+.22*Math.sin(a)-t.bug.z;
  const f=Math.min(1,dt*(1.05+.32*Math.sin(a*5))/Math.max(.001,Math.hypot(x,z)));
  t.bug.x+=x*f;t.bug.z+=z*f;t.bug.y=surfaceY(ctx,t.bug)+.035;
  const d=t.bug.distanceToSquared(player);
  if(d<.36**2&&state.player.speed>.2){stomp(t);return;}
  legs.draw(t.bug,Math.atan2(x,z)+.08*Math.sin(a*8),1,1,1);
  if(d<2.9**2&&state.player.held!=='selipar')
   ctx.offer('stomp-'+t.i,'Stomp',t.bug,()=>stomp(t),2.9,.37,5);
 }
 function mop(t,dt){
  if(t.age<5.5)return;
  if(t.cleaner&&(!actors.has(t.cleaner)||!visibleActor(t.cleaner.root))){
   if(t.cleaner.cleanGoal===t.spot)t.cleaner.cleanGoal=null;
   t.cleaner=null;
  }
  if(!t.cleaner){
   let best=24**2;
   for(const n of actors){
    if(n.role!=='cleaner'||n.cleanGoal||!visibleActor(n.root))continue;
    const d=t.spot.distanceToSquared(n.root.getWorldPosition(actorAt));
    if(d<best){t.cleaner=n;best=d;}
   }
   if(t.cleaner)t.cleaner.cleanGoal=t.spot;
  }
  if(!t.cleaner||t.spot.distanceToSquared(t.cleaner.root.getWorldPosition(actorAt))>1.65**2)return;
  if(!t.scrub){
   t.cleaner.react?.('mop');
   state.emit(events.voice,{key:'mop',speaker:'Cleaner',position:t.spot.clone(),text:'Aiya! I just mop this floor only!'});
  }
  t.scrub+=dt;
 }
 function detect(t){
  for(const n of actors){
   if(n.role==='cleaner'||!visibleActor(n.root)||t.contacts.has(n))continue;
   const p=n.root.getWorldPosition(actorAt);
   if(Math.abs(p.x-t.spot.x)>.86||Math.abs(p.z-t.spot.z)>.68||Math.abs(p.y-t.spot.y)>.55)continue;
   t.contacts.add(n);
   n.react?.('slip');state.emit(events.voice,{key:'sticky',position:p.clone(),channel:'crowdLine'});
   wet.set(n,{left:4,p:p.clone(),age:0});
  }
 }
 function trail(dt){
  for(const [n,w] of wet){
   if((w.age+=dt)>9||!actors.has(n)||!visibleActor(n.root)){wet.delete(n);continue;}
   const p=n.root.getWorldPosition(actorAt),d=w.p.distanceToSquared(p);
   if(d>4){wet.delete(n);continue;}
   if(d<.33**2)continue;
   const mark=marks[markAt++%marks.length],side=w.left%2?1:-1;
   mark.yaw=Math.atan2(p.x-w.p.x,p.z-w.p.z);
   mark.p.copy(p);mark.p.x+=side*.1*Math.cos(mark.yaw);mark.p.z-=side*.1*Math.sin(mark.yaw);
   mark.p.y=surfaceY(ctx,mark.p)+.006;
   mark.time=5;w.p.copy(p);
   if(!--w.left)wet.delete(n);
  }
  prints.begin();
  for(const m of marks)if(m.time>0){
   m.time=Math.max(0,m.time-dt);
   const k=MathUtils.smoothstep(m.time,0,2.7);
   prints.draw(m.p,m.yaw,.059*k,1,.137*k);
  }
  prints.end();
 }
 function tick(dt){
  if(!active&&!wet.size&&!prints.mesh.visible)return;
  puddles.begin();legs.begin();
  for(const t of tasks)if(t.active){
   detect(t);bugTick(t,dt);mop(t,dt);t.age+=dt;
   if(t.age>60||t.scrub>=1.85){finish(t);continue;}
   const k=Math.min(1,t.age*3)*(1-t.scrub/1.85);
   puddles.draw(t.spot,0,.88*k,1,.66*k);
  }
  puddles.end();legs.end();trail(dt);
 }
 function dispose(){
  for(const t of tasks)if(t.active)finish(t);
  wet.clear();
 }
 return {spill,tick,stomp,tasks,dispose};
}
