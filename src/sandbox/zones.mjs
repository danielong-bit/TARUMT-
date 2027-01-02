import {Vector3,MathUtils,Group,Mesh,BoxGeometry,MeshStandardMaterial,CircleGeometry,MeshBasicMaterial} from 'three';
import {CharacterAdapter} from './characterAdapter.mjs';
import {sites} from './places.mjs';
import {washBay} from '../block-l/placement.mjs';
import {broom,binModel} from './streetProps.mjs';
import {sandboxEvents as events} from './contracts.mjs';

export const posts={
 library:['Librarian','Shhh! Long pants and ID please. Even the slippers are noisy lah.'],
 arena:['Arena staff','Eh, trainers only on the track!'],
 dtar:['DTAR staff','Formal hall, boss. Student ID and proper shoes please.']
};
export function gateCheck(zone,p,outfit,cover){
 const [x,z,a]=sites[zone],dx=p.x-x,dz=p.z-z;
 const ahead=-dx*Math.sin(a)-dz*Math.cos(a),side=dx*Math.cos(a)-dz*Math.sin(a);
 return Math.abs(side)<(cover?3.4:4.4)&&ahead>(cover?2.4:1.25)&&ahead<9?
  (outfit==='compliant'?'allow':'warn'):null;
}
const distance=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
const approach=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
const layouts={red:'friends',yum:'dining',citc:'couple',bus:'queue',library:'friends',arena:'vlog',dtar:'friends'};
function portablePhone(){
 const phone=new Mesh(new BoxGeometry(.09,.18,.024),new MeshStandardMaterial({color:0x37405b}));
 phone.rotation.x=2.55;phone.position.y=-.04;return phone;
}

export function installZones(ctx){
 const {world,state,player:p,point,actors,mover,ground,camera,hud}=ctx;
 const env=state.scene,centres=Object.keys(layouts).map(key=>({key,at:point(key)}));
 let key,clock=0,group,staff,exit,elapsed=0,phase='idle',cool=0,check=false,skip=false,subject,visit=0;
 const party=[],trail=[],startEye=new Vector3(),endEye=new Vector3(),look=new Vector3();
 const button=document.createElement('button');button.className='sb-zone-skip';button.hidden=true;
 button.textContent='Skip ›';button.onclick=()=>{skip=true;};hud.append(button);
 function input(e){if(phase==='drag'&&['Escape','Space','Enter'].includes(e.code)){skip=true;e.preventDefault();e.stopImmediatePropagation();}}
 window.addEventListener('keydown',input,true);
 const say=(key,speaker,text,pos)=>state.emit(events.voice,{key,speaker,text,position:pos});
 const shadowMat=new MeshBasicMaterial({color:0x08152a,transparent:true,opacity:.35,depthWrite:false});
 const disc=new CircleGeometry(.33,14);
 function shade(){
  const shadow=new Mesh(disc,shadowMat);shadow.rotation.x=-Math.PI/2;
  group.add(shadow);return shadow;
 }
 function add(role,shirt,index){
  const actor=new CharacterAdapter({role,shirt,skin:[0xd99a71,0x9b6347,0xbc8160,0xd09972][index]});
  const root=actor.root;
  root.scale.setScalar([.97,.91,.95,1][index]);group.add(root);
  const n={role,actor,root,shadow:shade(),feet:{},index,stun:0,side:1};
  n.react=kind=>{
   n.stun=kind==='mop'?1.4:.75;actor.play(kind==='mop'?'Sweep':'Stumble',kind==='mop');
   if(kind==='smoke')n.flee=1.5;
  };
  if(role==='cleaner')n.sweep=broom(actor);
  if(role==='student'){n.device=portablePhone();n.device.name="Walkway witness phone";actor.sockets.right.add(n.device);}
  actors.add(n);party.push(n);return n;
 }
 let bin,deadline;
 function build(){
  group=new Group();group.name='Campus walkway cast';world.add(group);
  add('student',0xe16e50,0);add('student',0x317aa8,1);add('cleaner',0x118569,2);
  staff=add('guard',0x234976,3);subject=new CharacterAdapter({role:'violator'});
  group.add(subject.root);subject.root.visible=false;
  bin=binModel();group.add(bin);ctx.bins?.add(bin);
 }
 function clearSite(k,r,f){
  for(const [a,b] of [[0,0],[.7,.2],[-.8,-.5],[0,-1.5],[0,1.5],[1.5,0],[-1.5,0],[0,0]]){
   const pos=point(k,r+a,f+b);
   if(mover.open(pos.x,pos.y,pos.z,1.76))return pos;
  }
  return point(k);
 }
 function reset(k){
  key=k;check=false;phase='idle';cool=0;trail.length=0;visit=0;
  group.visible=!!k;
  if(!k)return;
  const hall=k==='yum';
  const spots=hall?[[7,9.83],[8.25,9.83],[-3.1,3.65],[1.4,2.8]]:
   [[1.6,3.8],[2.5,4.4],[-2,5.4],[1.4,2.8]];
  for(const n of party){
   const [r,f]=spots[n.index],q=clearSite(k,r,f);
   n.home=q;n.away=hall&&n.role==='cleaner'?clearSite(k,6.6,3.65):clearSite(k,r-.4,f-3.7);
   // The hall already has seated diners. Keep the shared witness pair out of the serving aisle.
   n.root.visible=n.shadow.visible=hall?n.role==='cleaner':n!==staff||!!posts[k]||k==='red';
   n.root.position.copy(q);n.root.rotation.y=sites[k][2];n.alert=null;n.cleanGoal=null;n.stun=0;n.flee=0;
   if(!mover.place(n.feet,q))Object.assign(n.feet,q,{supportId:'ground'});n.actor.play('Idle');
  }
  if(hall){
   const {binX,binZ}=washBay;
   bin.position.set(binX,ground(binX,binZ,point(k).y),binZ);
   bin.rotation.y=0;
  }else{
   bin.position.copy(clearSite(k,3.8,1));bin.rotation.y=sites[k][2];
  }
 }
 function steer(n,q,speed,dt,margin=.18){
  const root=n.root,pos=root.position,dx=q.x-pos.x,dz=q.z-pos.z,d=Math.hypot(dx,dz);
  if(d<.001)return 0;
  root.rotation.y=approach(root.rotation.y,Math.atan2(dx,dz),1-Math.exp(-9*dt));
  const s=Math.min(speed*dt,Math.max(0,d-margin))/d;
  if(!s)return 0;
  mover.move(n.feet,s*dx,s*dz,dt);
  const step=distance(pos,n.feet);pos.copy(n.feet);return step/Math.max(dt,.001);
 }
 function animate(n,dt){
  const pos=n.root.position;
  let speed=0,motion=null;
  n.stun=Math.max(0,n.stun-dt);
  if(n.device)n.device.visible=!!n.recording||layouts[key]==='queue'||layouts[key]==='vlog'&&!n.index;
  if(n.recording){steer(n,p,0,dt);motion='Record';}
  else if(n.stun>0){n.actor.update(dt);n.sweep?.(clock);return;}
  else if(n===staff&&phase==='warn'){steer(n,p,0,dt);}
  else if(n===staff&&phase==='chase'){speed=steer(n,p,4.42,dt,.62);}
  else if(n.alert&&clock<n.alert.until){speed=steer(n,n.alert.pos,2.8,dt,.8);if(!speed)motion='Point';}
  else if(n.flee>0){n.flee-=dt;speed=steer(n,n.away,3.1,dt);}
  else if(n.role==='cleaner'||n===staff||layouts[key]==='friends'){
   const q=n.cleanGoal||(n.side===1?n.away:n.home);
   speed=steer(n,q,n.cleanGoal?1.8:n===staff?.72:.91,dt,n.cleanGoal?.48:.1);
   if(!n.cleanGoal&&(distance(pos,q)<.14||speed<.01))n.side*=-1;
   if(n.role==='cleaner')motion='Sweep';
  }else{
   const target=layouts[key]==='couple'?party[1-n.index].root.position:p;
   steer(n,target,0,dt);motion=layouts[key]==='vlog'&&!n.index?'Record':layouts[key]==='queue'?'Scroll':'Chat';
  }
  if(motion)n.actor.play(motion,true);else if(n.actor.animation.held)n.actor.play('Idle');
  n.actor.update(dt,speed);n.sweep?.(clock);
  n.shadow.position.copy(pos);n.shadow.position.y+=.033;
 }
 function remember(){
  if(!trail.length||distance(trail.at(-1),p)>.23||trail.at(-1).supportId!==p.supportId)
   trail.push({x:p.x,y:p.y,z:p.z,supportId:p.supportId});
  if(trail.length>350)trail.shift();
 }
 function start(){
  phase='drag';elapsed=0;skip=false;button.hidden=false;deadline=performance.now()+3950;
  env.activity='escort';ctx.lock();startEye.copy(camera.position);
  subject.root.visible=true;subject.play('Dragged',true);staff.actor.play('Drag',true);
  remember();trail.reverse();
  state.emit('zone:drag',{position:staff.root.position,location:sites[key][3],actor:staff.actor,subject});
 }
 function finish(){
  Object.assign(p,exit);ctx.restore(sites[key][2]);env.activity=null;
  button.hidden=true;subject.root.visible=false;phase='idle';cool=5;trail.length=0;
  staff.actor.play('Idle');mover.place(staff.feet,staff.home);staff.root.position.copy(staff.home);
 }
 function escort(dt){
  elapsed+=dt;
  if(skip||elapsed>=3.55||performance.now()>=deadline){finish();return;}
  // Follow the player's own support-checked samples backwards to the approach.
  const t=MathUtils.smoothstep(elapsed,0,3.16),k=t*(trail.length-1);
  const i=Math.floor(k),a=trail[i],b=trail[Math.min(i+1,trail.length-1)];
  const host=staff.root,student=subject.root;
  host.position.copy(a).lerp(b,k-i);
  if(distance(a,b)>.02)host.rotation.y=approach(host.rotation.y,Math.atan2(b.x-a.x,b.z-a.z),1-Math.exp(-12*dt));
  const angle=host.rotation.y;
  student.position.set(-.43,-.73,-.73).applyQuaternion(host.quaternion).add(host.position);
  student.rotation.y=angle+.18;subject.update(dt);staff.actor.update(dt);
  staff.shadow.position.copy(host.position);staff.shadow.position.y+=.025;
  look.copy(host.position);look.y+=.9;
  endEye.set(2.7,1.1,1.94).applyQuaternion(host.quaternion).add(look);
  camera.position.copy(startEye).lerp(endEye,MathUtils.smoothstep(elapsed,0,.42));
  camera.lookAt(look);camera.updateMatrixWorld();
 }
 function checkpoint(dt,d){
  if(!posts[key]||phase==='drag')return;
  const [speaker,line]=posts[key],pos=staff.root.position;
  const status=gateCheck(key,p,state.player.outfit,state.player.umbrellaOpen);
  if(phase==='idle'){
   if(!status){if(d>3)check=false;return;}
   if(check||cool>0||env.activity||env.phone||Math.abs(pos.y-p.y)>3)return;
   check=true;
   if(status==='allow'){say('approve',speaker,'Student ID ready. Go ahead!',pos);return;}
   exit=clearSite(key,0,-.45);exit.supportId=ctx.field.at(exit.x,exit.z).find(s=>s.y===exit.y)?.id||'ground';
   trail.length=0;trail.push({x:exit.x,y:exit.y,z:exit.z,supportId:exit.supportId});remember();
   phase='warn';elapsed=0;staff.actor.play('Whistle');ctx.audio.whistle();say(key,speaker,line,pos);
   return;
  }
  elapsed+=dt;remember();
  if(d>16||elapsed>11||state.player.outfit==='compliant'){
   phase='idle';cool=4;staff.actor.play('Idle');return;
  }
  if(elapsed>=1&&phase==='warn')phase='chase';
  if(phase==='chase'&&elapsed>1.55&&distance(pos,p)<1.12&&Math.abs(pos.y-p.y)<1.3&&!env.activity){state.emit('phoneClose');start();}
 }
 const off=state.on(events.alarm,({position})=>{
  if(!key)return;
  for(const n of party)if(n===staff&&n.root.visible)n.alert={pos:position,until:clock+7};else n.react('smoke');
 });
 function tick(dt,active){
  clock+=dt;cool=Math.max(0,cool-dt);
  if(phase==='drag'){if(active)escort(dt);else finish();return;}
  const nearest=active&&env.machine!=='night'&&centres.find(c=>distance(c.at,p)<23);
  if(!nearest){if(group&&key)reset(null);return;}
  if(!group)build();
  if(nearest.key!==key)reset(nearest.key);
  const d=distance(p,nearest.at);
  visit+=dt;
  if(key==='bus'&&distance(p,party[0].root.position)<1.7&&visit<120&&visit>.1){
   visit=120;say('queue','Student','Eh, queue starts behind us lah!',party[0].root.position);
  }
  if(!env.activity)checkpoint(dt,d);
  if(phase==='drag')return;
  for(const n of party)if(n.root.visible)animate(n,dt);
 }
 return {tick,dispose(){
  off();button.remove();window.removeEventListener('keydown',input,true);
  if(group){for(const n of party){actors.delete(n);n.actor.dispose();}
   ctx.bins?.delete(bin);
   subject.dispose();bin.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});group.removeFromParent();}
  disc.dispose();shadowMat.dispose();
 }};
}
