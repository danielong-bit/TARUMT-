import {Group,Vector3,SphereGeometry} from 'three';
import {propCatalog,sandboxEvents as events} from './contracts.mjs';
import {kitModel} from './kitModel.mjs';
import {changeKit} from './kit.mjs';
import {floorChaos,pool,surfaceY,visibleActor} from './floorChaos.mjs';
function release(root){
 const resources=new Set();
 root.traverse(o=>{
  if(o.isInstancedMesh)o.dispose();
  if(o.isMesh){resources.add(o.material);resources.add(o.geometry);}
 });
 resources.forEach(r=>r.dispose());root.removeFromParent();
}

export function createPropRack({world,point}){
 const models=kitModel(),extinguisher=models.parcel('extinguisher');
 extinguisher.name='Red Bricks · extinguisher';extinguisher.position.copy(point('red',2,3));extinguisher.position.y+=.43;
 extinguisher.scale.setScalar(1.32);world.add(extinguisher);
 return {models,extinguisher,dispose:()=>release(extinguisher)};
}

export function installProps(ctx,rack=createPropRack(ctx)){
 const {world,state,actors,camera,player,point,action,offer,mover}=ctx,p=state.player;
 const {models,extinguisher}=rack,root=new Group();root.name='Canteen · interactive props';world.add(root);
 root.add(extinguisher);
 const incident=(type,pos,n)=>state.emit(type,{position:pos.clone(),location:ctx.location(pos),actor:n?.actor});
 const sfx=(key,position)=>state.emit(events.sfx,{key,position});
 const say=(speaker,text)=>state.emit('crowdLine',{speaker,text});
 const floor=floorChaos(ctx,root,models,incident,sfx);
 const jet=pool(root,new SphereGeometry(1,6,4),0xd97420,26,.91);
 const smoke=pool(root,new SphereGeometry(1,7,4),0xedf6fe,36,.43);
 const marks=pool(root,new SphereGeometry(1,9,6),0x884322,16,.87);
 const stained=new Map(),start=new Vector3(),end=new Vector3(),temp=new Vector3(),dir=new Vector3();
 const chest=new Vector3(),miss=new Vector3(),targetPoint=new Vector3();
 let elapsed=1,duration=0,isSmoke=false,clock=0;
 const trail=models.slipper();root.add(trail);trail.visible=false;
 const slippers=Array.from({length:2},(_,i)=>{
  const mesh=models.slipper(i?1:-1);
  mesh.visible=false;root.add(mesh);
  return {mesh,index:i,time:0,target:null,a:new Vector3(),b:new Vector3(),t:1};
 });
 p.slippers=0;
 function sync(){state.emit('phoneSync');}
 const off=state.on('kit',key=>{
  if(key==='selipar'){
   p.slippers=2;
   for(const item of slippers)item.mesh.visible=false;
  }
 });
 function clearLine(a,b){
  miss.subVectors(b,a);
  const d=miss.length();
  for(let n=.28;n<d-.32;n+=.23){
   const f=n/d;
   if(!mover.openSight(a.x+miss.x*f,a.y+miss.y*f,a.z+miss.z*f,.04))return false;
  }
  return true;
 }
 // Resolve the ray against nearby registered bodies only, never the map meshes.
 function aim(range,bugs){
  camera.getWorldDirection(dir);
  let best,score=Infinity;
  function consider(item,pos,radius){
   const d=miss.subVectors(pos,camera.position).length();
   if(d>range)return;
   const along=dir.dot(miss);
   if(along<=0)return;
   const err=Math.sqrt(Math.max(0,d*d-along*along))/radius;
   if(err>1||err+d*.09>=score||!clearLine(camera.position,pos))return;
   best=item;score=err+d*.09;targetPoint.copy(pos);
  }
  if(bugs){
   for(const bin of ctx.bins??[]){
    if(!visibleActor(bin))continue;
    bin.getWorldPosition(chest);chest.y+=.86;
    consider({bin},chest,.48);
   }
   for(const task of floor.tasks)if(task.active&&task.alive)consider(task,task.bug,.37);
  }
  for(const n of actors){
   if(!visibleActor(n.root)||n.root.getWorldPosition(chest).distanceToSquared(player)>(range+1)**2)continue;
   chest.y+=1.28*n.root.scale.y;
   consider(n,chest,.59);
  }
  return best;
 }
 function groundAhead(distance,out){
  camera.getWorldDirection(dir);
  dir.y=0;dir.normalize();
  out.copy(player);
  for(let f=.26;f<=distance;f+=.26){
   const x=player.x+f*dir.x,z=player.z+f*dir.z;
   if(!mover.openSight(x,player.y+.52,z,.12))break;
   out.x=x;out.z=z;
  }
  out.y=surfaceY(ctx,out);
 }
 function origin(out){
  out.set(-.18,-.12,-.45).applyQuaternion(camera.quaternion).add(camera.position);
  state.emit('prop:origin',{item:p.held,point:out});
 }
 function spray(){
  if(elapsed<duration||p.tea.elapsed!==null)return;
  isSmoke=p.held==='extinguisher';
  if(!isSmoke&&(p.held!=='tea'||!p.tea.remaining))return;
  const n=aim(isSmoke?4.3:5.3,false);
  origin(start);elapsed=0;duration=isSmoke?1.05:.38;
  if(n)end.copy(targetPoint);
  else{
   let range=isSmoke?3.4:4.8;
   while(range>.3&&!clearLine(camera.position,end.copy(camera.position).addScaledVector(dir,range)))range-=.26;
  }
  if(isSmoke){
   sfx('hiss',start);
   let coughing=false;
   for(const a of actors){
    if(!visibleActor(a.root))continue;
    a.root.getWorldPosition(chest);chest.y+=1.28;
    if(chest.distanceToSquared(end)>2.15**2||!clearLine(camera.position,chest))continue;
    a.react?.('smoke');coughing=true;
   }
   if(coughing)say('Student','Cough! Eh, fire drill ah?');
   return;
  }
  p.tea.remaining--;sync();sfx('squirt',start);
  if(!n)return;
  const side=Math.sign(n.root.worldToLocal(temp.copy(camera.position)).z)||1;
  n.react?.('spray');stained.set(n,{until:clock+18,side});
  state.emit(events.voice,{key:'stain',speaker:n.role==='guard'?'Security':'Student',position:targetPoint.clone(),channel:'crowdLine'});
  incident(events.spray,targetPoint,n);
 }
 function drop(){
  if(p.held!=='tea'||p.tea.elapsed!==null||!p.tea.remaining)return;
  groundAhead(1.8,temp);
  floor.spill(temp);p.tea.remaining=0;changeKit(p,'away');sync();
 }
 function renderSpray(dt){
  if(elapsed>=duration&&!jet.mesh.visible&&!smoke.mesh.visible&&!marks.mesh.visible&&!stained.size)return;
  elapsed+=dt;jet.begin();smoke.begin();marks.begin();
  if(elapsed<duration){
   const t=elapsed/duration;
   const count=state.scene.quality==='low'||state.scene.reduceMotion?12:isSmoke?36:26;
   for(let i=0;i<count;i++){
    const f=t*1.55-.55*i/count;
    if(f<0||f>1)continue;
    temp.lerpVectors(start,end,f);
    const spread=(isSmoke?.54:.035)*f;
    temp.x+=Math.cos(i*1.73)*spread;temp.z+=Math.sin(i*1.73)*spread;
    temp.y+=Math.sin(i*5.1)*spread+(isSmoke?.4:1-f)*f;
    const r=isSmoke?.07+.48*f:.032;
    (isSmoke?smoke:jet).draw(temp,i,r,r*.95,r*1.1);
   }
  }
  for(const [n,{until,side}] of stained){
   if(until<clock||!actors.has(n)){stained.delete(n);continue;}
   if(!visibleActor(n.root))continue;
   const k=Math.min(1,until-clock);
   n.root.localToWorld(temp.set(.09,1.28,side>0?.138:-.265));
   marks.draw(temp,n.root.rotation.y,.112*k,.108*k,.046*k);
   temp.y-=.095;temp.x-=.04;
   marks.draw(temp,n.root.rotation.y,.045*k,.086*k,.032*k);
  }
  jet.end();smoke.end();marks.end();
 }
 function throwShoe(){
  if(p.held!=='selipar'||!p.slippers)return;
  const item=slippers.find(o=>!o.mesh.visible);
  if(!item)return;
  item.mesh.visible=true;item.t=0;origin(item.a);
  item.target=aim(7,true);
  if(item.target)item.b.copy(targetPoint);
  else groundAhead(5.2,item.b);
  if(item.target?.bin){
   item.b.y-=.15;
   item.b.x+=item.index ? .085 : -.085;
  }
  item.time=.26+item.a.distanceTo(item.b)*.055;
  p.slippers--;
  if(!p.slippers){
   changeKit(p,'away');say('Selipar','0 / 2 · Aim at a slipper to pick it up.');
  }
  sync();
 }
 function catchShoe(item){
  if(!item.mesh.visible||item.t<1||p.slippers>=2)return;
  item.mesh.visible=false;p.slippers++;
  changeKit(p,'away');p.held='selipar';sync();
 }
 function projectiles(dt){
  for(const item of slippers){
   const {mesh,a,b,target}=item;
   if(!mesh.visible)continue;
   const bin=target?.bin;
   if(bin){
    // Regional bins are pooled. Leave the shoe at this site when the bin moves.
    bin.getWorldPosition(temp);temp.y+=.71;
    if(!visibleActor(bin)||temp.distanceToSquared(b)>.04){
     item.target=null;item.t=1;mesh.position.copy(b);mesh.position.y=surfaceY(ctx,b);
     mesh.rotation.set(0,0,0);continue;
    }
   }
   if(item.t<1){
    const t=item.t=Math.min(1,item.t+dt/item.time);
    mesh.position.lerpVectors(a,b,bin?Math.min(1,t*1.28):t);
    mesh.position.y=a.y+(b.y-a.y)*t+t*(1-t)*(state.scene.reduceMotion?1.45:3.15);
    mesh.rotation.set(state.scene.reduceMotion?0:t*2*Math.PI,t*3,0);
    if(t<1)continue;
    sfx('slap',b);
    if(bin){mesh.rotation.set(0,0,0);continue;}
    if(target?.alive&&target.bug.distanceToSquared(b)<1)floor.stomp(target);
    else if(target?.actor&&actors.has(target)&&target.root.getWorldPosition(temp).distanceToSquared(b)<4){
     target.react?.('slap');incident(events.hit,b,target);
     say('Student','Aiyo, who threw that selipar?!');
    }
    item.target=null;
    mesh.position.y=surfaceY(ctx,b);
   }
   offer('pickup-shoe-'+item.index,'Pick up selipar',mesh.position,()=>catchShoe(item),3.6,.49,7);
  }
 }
 function pickup(){
  if(!extinguisher.visible)return;
  changeKit(p,'away');p.held='extinguisher';extinguisher.visible=false;sync();
 }
 function tick(dt,active){
  const {scene}=state;
  const dragging=scene.phase==='DRAG_OUT'&&p.outfit==='violator'&&ctx.avatar?.root.visible;
  trail.visible=!!dragging;
  if(dragging){
   const body=ctx.avatar.root;
   temp.set(-.31,0,-.43).applyQuaternion(body.quaternion).add(body.position);
   trail.position.copy(temp);trail.position.y=surfaceY(ctx,temp)+.027;
   trail.rotation.set(.12,body.rotation.y+.42,scene.reduceMotion?0:Math.sin(clock*18)*.18);
  }
  if(!active||dt<=0)return;
  clock+=dt;
  const shield=p.held==='umbrella'&&p.showing;
  if(!!p.umbrellaOpen!==shield){p.umbrellaOpen=shield;sfx('pop',player);}
  if(p.held!=='extinguisher')extinguisher.visible=true;
  if(extinguisher.visible)offer('take-foam','Take extinguisher',extinguisher.position,pickup,3.8,.83,3);
  floor.tick(dt);renderSpray(dt);projectiles(dt);
  if(!Object.hasOwn(propCatalog,p.held)&&p.held!=='extinguisher')return;
  const shoes=p.held==='selipar',tea=p.held==='tea';
  if(!shoes&&!tea&&p.held!=='extinguisher')return;
  if(tea&&(!p.tea.remaining||p.tea.elapsed!==null))return;
  const use=shoes?throwShoe:spray,range=shoes?7:tea?5.3:4.3;
  const target=aim(range,shoes);
  const label=shoes?(target?.bin?'Throw into bin':'Throw')+' · '+p.slippers+' / 2':tea?'Spray':'Spray foam';
  if(target)offer('prop-hit-'+p.held,label,targetPoint,use,range,target.bug ? .37 : target.bin ? .48 : .59,8);
  action('use-item',label,'KeyV',use,6);
  if(tea)action('drop-tea','Drop','KeyT',drop,5);
 }
 return {tick,dispose(){off();floor.dispose();stained.clear();release(root);}};
}
