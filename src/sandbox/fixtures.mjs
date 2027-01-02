import {BoxGeometry,ConeGeometry,Group,MathUtils,MeshStandardMaterial,Quaternion,SphereGeometry,Vector3} from 'three';
import {batch,block,discard,label,near,sign,solid,station} from './atmosphereArt.mjs';
import {sandboxEvents as events} from './contracts.mjs';
import {sites} from './places.mjs';

// One draw call for the static slats, supports and legs of each seat.
function furniture(g,chair){
 const w=chair ? .48 : 1.8,frame=0x284353,wood=chair?0xe68936:0xaf6439;
 const parts=batch(g,new BoxGeometry(),16);
 parts.mesh.userData.warmWalk=true;
 for(const side of [-1,1]){
  const x=side*(w/2-.07);
  parts.put(x,.44,0,frame,.055,.055,.48);
  parts.put(x,.45,-.2,frame,.045,.9,.045);
  parts.put(x,.22,.2,frame,.045,.44,.045);
 }
 for(let i=0;i<4;i++)parts.put(0,.49,(i-1.5)*.128,wood,w,.046,.117);
 for(let i=0;i<2;i++)parts.put(0,.69+.145*i,-.17,wood,w,.128,.034);
 parts.flush();
}

function alarm(ctx,key,x,z){
 const g=station(ctx,key,x,z),location=sites[key][3];
 g.name=location+' · Fire alarm';
 block(g,0x455565,0,.71,0,.09,1.42,.09);
 block(g,0x455565,0,.035,0,.35,.07,.33);
 block(g,0xbb131b,0,1.35,0,.42,.54,.16);
 sign(g,0,1.52,.082,.38,.1,label('FIRE ALARM','#ae111a'));
 sign(g,0,1.11,.082,.416,.052,label('Non-emergency do not press','#fff','#a40b16'));
 const button=block(g,0xff3129,0,1.31,.107,.22,.19,.05,true);
 sign(button,0,0,.026,.183,.087,label('PRESS','#ff3129'));
 const hinge=new Group();hinge.position.set(0,1.469,.09);g.add(hinge);
 const cover=block(hinge,0xaff5ff,0,-.156,.07,.393,.312,.025);
 Object.assign(cover.material,{transparent:true,opacity:.32,depthWrite:false});
 for(const side of [-1,1])block(hinge,0xc2dde7,.19*side,-.156,.07,.012,.312,.024);
 block(hinge,0xe0f5ff,0,-.31,.069,.385,.018,.034);
 const light=block(g,0x991018,0,1.65,0,.16,.07,.096,true);
 const target=g.localToWorld(new Vector3(0,1.33,.16));
 let open=0,cool=0;
 function press(){
  if(cool>0)return;
  if(!open){open=7;return;}
  if(hinge.rotation.x> -1.2)return;
  open=0;cool=10;
  ctx.state.emit(events.sfx,{key:'alarm',position:target});
  ctx.state.emit(events.alarm,{position:target,location});
 }
 return {g,tick(dt,canUse){
  open=Math.max(0,open-dt);cool=Math.max(0,cool-dt);
  if(!g.visible)return;
  const goal=open?-1.96:0;
  hinge.rotation.x=ctx.state.scene.reduceMotion?goal:MathUtils.damp(hinge.rotation.x,goal,13,dt);
  button.position.z=cool ? .079 : .107;
  light.material.color.setHex(cool&&(ctx.state.scene.reduceMotion||Math.sin(cool*7)>0)?0xff6240:0x991018);
  if(canUse&&!cool)ctx.offer('alarm-'+key,open?'Press fire alarm':'Lift alarm cover',target,press,2.7,.43,3);
 }};
}

function occupiedStall(ctx){
 const g=station(ctx,'toilet',1.6,1),{state}=ctx;
 g.name='Red Bricks · occupied stall';
 for(const side of [-1,1])block(g,0x688683,.595*side,1.13,-.12,.05,2.22,1.36);
 const door=block(g,0x396565,0,1.2,.55,1.12,2.06,.056);
 block(g,0xcfdedb,-.4,1.1,.61,.223,.032,.061);
 const lock=block(g,0xee3238,-.43,1.24,.59,.089,.065,.022,true);
 const plate=sign(g,0,1.68,.595,.53,.126,label('OCCUPIED','#9f1c2e'));
 const target=g.localToWorld(new Vector3(0,1.3,.61));
 let complete=false,knock=0,next=0;
 function speak(key,text){state.emit(events.voice,{key,speaker:'From the stall',text,position:target});}
 function call(){
  knock=.52;next=18;
  state.emit(events.sfx,{key:'knock',position:target});
  speak('tissue','Bro got tissue ah? Yum Yum sells a pack!');
 }
 function interact(){
  if(complete)return;
  if(state.player.held!=='tissue'){if(next<16)call();return;}
  state.player.held=null;state.emit('phoneSync');
  state.emit(events.tissue);
  complete=true;lock.material.color.setHex(0x51dc87);
  plate.paint(label('THANK YOU!','#126d50'));
  speak('tissueThanks','Wah, saved my life lah! Five stars for delivery!');
 }
 return {g,tick(dt,canUse){
  next=Math.max(0,next-dt);knock=Math.max(0,knock-dt);
  door.position.z=.55+(state.scene.reduceMotion?0:.009*Math.sin(knock*24));
  if(complete||!canUse||!near(ctx.player,target,2.65))return;
  const has=state.player.held==='tissue';
  // The washroom shell is a sandbox collider, outside mover.openSight's field.
  // Don't let the player hand a packet through its rear or right wall.
  if(ctx.player.z>=target.z||ctx.player.x<target.x-.82)return;
  if(!next&&!has)call();
  ctx.offer('tissue',has?'Pass tissue under door':'Knock · occupied',target,interact,2.8,.67,5);
 }};
}

function tabby(ctx){
 const g=station(ctx,'red',-1.7,-.2),head=new Group();
 g.name='Red Bricks · Kopi';g.add(head);head.position.set(0,.35,.085);
 const fur=0xe78b31,cream=0xffe8bd;
 const balls=batch(g,new SphereGeometry(1,10,8),7);
 balls.put(0,.19,-.05,fur,.143,.19,.195);
 balls.put(0,.19,.046,cream,.112,.14,.123);
 for(const s of [-1,1]){
  balls.put(.11*s,.09,-.05,fur,.074,.09,.128);
  balls.put(.068*s,.04,.124,cream,.06,.04,.077);
  solid(head,new ConeGeometry(.069,.132,4),new MeshStandardMaterial({color:fur}),.102*s,.105,0);
 }
 balls.flush();
 const face=batch(head,new SphereGeometry(1,10,8),6);
 face.put(0,0,0,fur,.169,.136,.13);
 face.put(0,-.05,.097,cream,.091,.061,.047);
 face.put(0,-.03,.144,0x773c39,.017,.012,.01);
 for(const s of [-1,1])face.put(.066*s,.017,.12,0x242631,.013,.021,.009);
 face.flush();
 const tail=block(g,fur,.185,.165,-.14,.054,.315,.054);
 const bowl=block(g,0x4090b2,0,.035,.322,.2,.07,.161);
 block(bowl,0x93512c,0,.042,0,.16,.024,.125);bowl.visible=false;
 const target=g.localToWorld(new Vector3(0,.27,.06));
 let t=0,feed=0,pet=0;
 function meow(food){
  if(feed||pet)return;
  if(food)feed=4;else pet=1.8;
  ctx.state.emit('subtitle',{speaker:'Kopi',text:food?'Mrrp! *crunch crunch*':'Purrrr…',duration:1.5});
 }
 return {g,tick(dt,canUse){
  t+=dt;feed=Math.max(0,feed-dt);pet=Math.max(0,pet-dt);
  if(!g.visible)return;
  const sway=ctx.state.scene.reduceMotion?0:Math.sin(t*(feed||pet?7:2));
  tail.rotation.z=-.41+.31*sway;
  bowl.visible=!!feed;
  head.rotation.x=feed ? .71+sway*.14 : pet?-.25:0;
  head.rotation.z=pet ? .21*sway : 0;
  head.position.y=feed ? .224 : .35;
  if(!canUse||feed||pet||!near(ctx.player,target,2.45))return;
  ctx.offer('pet-cat','Pet Kopi',target,()=>meow(false),3,.55,2);
  ctx.action('feed-cat','Feed Kopi','KeyY',()=>meow(true),2);
 }};
}

export function campusFixtures(ctx){
 const {state,player,camera,hud}=ctx,env=state.scene;
 const exit=document.createElement('button');
 exit.type='button';exit.className='sb-zone-skip';exit.textContent='Stand up · E';exit.hidden=true;hud.append(exit);
 const items=[alarm(ctx,'library',-1.6,1),alarm(ctx,'dtar',-1.2,1.15),alarm(ctx,'red',-.95,1.4),occupiedStall(ctx),tabby(ctx)];
 let seat,progress=0;
 const start=new Vector3(),turn=new Quaternion();
 // Bind to the two aisle seats in the existing dining rows instead of adding loose chairs.
 for(const [key,x,z] of [['library',2.4,-1],['rimba',-2,1.7],['yum',-1.12,4.70],['yum',-6.70,4.70]]){
  const g=station(ctx,key,Number(x),Number(z)),chair=key==='yum';
  g.name=sites[key][3]+(chair?' · chair':' · bench');
  if(chair)g.rotation.y=x===-1.12?Math.PI:0;
  else furniture(g,false);
  const target=g.localToWorld(new Vector3(0,.62,0));
  const eye=g.localToWorld(new Vector3(0,1.25,.08));
  const rotation=g.quaternion.clone().multiply(new Quaternion(0,1,0,0));
  function sit(){
   if(seat||env.activity||env.phone)return;
   seat={eye,rotation};progress=0;
   start.copy(camera.position);turn.copy(camera.quaternion);
   env.activity='seat';ctx.lock();exit.hidden=false;
  }
  items.push({g,tick(dt,canUse){
   if(canUse&&g.visible)ctx.offer('sit-'+key+x,chair?'Sit on chair':'Sit on bench',target,sit,2.8,chair ? .48 : .78,1);
  }});
 }
 function stand(){
  if(!seat)return;
  if(env.activity==='seat'){
   env.activity=null;camera.position.copy(start);camera.quaternion.copy(turn);
  }
  seat=null;exit.hidden=true;
 }
 function keydown(e){
  if(!seat||e.repeat||!['KeyE','Escape','Space'].includes(e.code))return;
  e.preventDefault();e.stopImmediatePropagation();stand();
 }
 exit.onclick=stand;
 window.addEventListener('keydown',keydown,true);
 function tick(dt,active){
  if(seat){
   if(!active||env.activity!=='seat'||env.phase!=='PATROL'||env.phone)stand();
   else{
    progress=env.reduceMotion?1:Math.min(1,progress+dt*3.5);
    const k=MathUtils.smoothstep(progress,0,1);
    camera.position.lerpVectors(start,seat.eye,k);
    camera.quaternion.slerpQuaternions(turn,seat.rotation,k);
   }
  }
  const canUse=active&&!env.phone&&!env.activity&&env.phase==='PATROL';
  for(const item of items){
   item.g.visible=active&&near(player,item.g.position,32);
   item.tick(dt,canUse);
  }
 }
 return {tick,dispose(){
  stand();exit.remove();window.removeEventListener('keydown',keydown,true);
  for(const item of items)discard(item.g);
 }};
}
