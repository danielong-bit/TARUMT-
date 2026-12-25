// Yum Yum has six built stalls. Opening hours follow TAR UMT DSA's weekday
// listing; queues and work routines are illustrative, not staff/timetable data.
import {YUM_SERVICE_STALLS} from './counters.mjs';
import {radius as playerRadius} from '../motion.mjs';

export const YUM_QUEUE_PERSON_RADIUS=.34;
const spacing=.94,queueFront=.97,queueLineOffset=.63;
const floorAt=(field,x,z)=>field.at(x,z).find(s=>/^yum-rear(?:-\d+)?$/.test(s.id));
export const yumServiceOpen=hour=>hour==null||((hour%24+24)%24>=7.5&&(hour%24+24)%24<17);
const worldPoint=([id,x,z,w,yaw],u,v)=>({x:x+Math.cos(yaw)*u+Math.sin(yaw)*v,z:z-Math.sin(yaw)*u+Math.cos(yaw)*v});

// Customer pairs are based on two western counters, within a purpose-cleared
// service lane. Place the entire pair or omit it; a modified map cannot leave
// a waiting customer suspended, inside a solid or on a different floor.
export function locateYumQueues(mover){
 const out=[];
 for(const layout of YUM_SERVICE_STALLS.filter(([id])=>id===3||id===1)){
  const [stall,,,,yaw]=layout;
  const line=[];
  for(let position=0;position<2;position++){
   const p=worldPoint(layout,queueLineOffset,queueFront+position*spacing);
   const floor=floorAt(mover.field,p.x,p.z),feet={bodyHeight:1.76};
   if(!floor||!mover.place(feet,{...p,id:floor.id}))break;
   line.push({kind:'queue',label:'Yum Yum · food queue',x:feet.x,z:feet.z,y:feet.y,
    heading:yaw+Math.PI,stall,position});
  }
  if(line.length===2&&Math.abs(line[0].y-line[1].y)<.01)out.push(...line);
 }
 return out;
}
// Occupancy changes with simulated campus hours, not every frame. The first
// two act as customers at the till, the rear two join during the lunch window.
export function yumQueueScheduled(hour,station){
 if(!yumServiceOpen(hour))return false;
 if(!station.position||hour==null)return true;
 const h=(hour%24+24)%24;
 return h>=10.5&&h<16;
}
// Newly scheduled actors wait until the player's arrival space clears. An
// exceptional jump/flight landing directly inside an already visible actor
// also suppresses it until clear; normal walking is clamped before this edge.
export function yumQueueMayDraw(distance,separation,wasVisible){
 return separation>=.75||distance>=.69||(wasVisible&&distance>=.49);
}
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
const smooth=x=>{const v=clamp(x,0,1);return v*v*(3-2*v);};
export function yumQueueBeat(station,time,reduce=false){
 const clock=reduce?0:time;
 const t=((clock+station.stall*1.71+station.position*3.1)%16+16)%16;
 const ordering=!station.position, lift=ordering?smooth((t-1.2)/1.1)*(1-smooth((t-4.9)/1.1)):smooth((t-8)/1.2)*(1-smooth((t-11)/1.1))*.65;
 return {action:ordering?(lift>.2?'placing an order':t<8?'collecting lunch':'reading the menu'):
  (lift>.2?'checking time':'waiting to order'),
  lift,look:(reduce?0:Math.sin(t*.29))*.14,breath:reduce?0:Math.sin(clock*1.45+station.stall)*.009};
}

// Player movement uses the real rendered queue actor positions. Test the
// swept segment, not only endpoints, so sprinting can't tunnel into a body.
// A spawn/teleport already overlapping an actor may always move away.
export function yumQueueStepClear(start,end,actors,bodyRadius=playerRadius){
 const dx=end.x-start.x,dz=end.z-start.z,l2=dx*dx+dz*dz;
 if(l2<1e-12)return true;
 const clearance=bodyRadius+YUM_QUEUE_PERSON_RADIUS,rr=clearance*clearance;
 for(const a of actors){
  if(a.role!=='queue'&&a.kind!=='queue')continue;
  if(Math.abs(a.y-start.y)>.75&&Math.abs(a.y-end.y)>.75)continue;
  const ax=start.x-a.x,az=start.z-a.z,bx=end.x-a.x,bz=end.z-a.z;
  const at=ax*ax+az*az,bt=bx*bx+bz*bz;
  if(at<rr&&bt>=at&&ax*dx+az*dz>=0)continue;
  const f=clamp(-(ax*dx+az*dz)/l2,0,1),x=ax+f*dx,z=az+f*dz;
  if(x*x+z*z<rr-1e-8)return false;
 }
 return true;
}

export function resolveYumQueueStep(mover,player,before,actors){
 if(!before||!actors.length||yumQueueStepClear(before,player,actors))return false;
 const dx=player.x-before.x,dz=player.z-before.z;
 // Continue along the unobstructed wall/aisle axis rather than make a jam at
 // a queue. Both options still use the same static support/collision mover.
 const alternatives=[{...before},{...before}];
 mover.move(alternatives[0],dx,0);mover.move(alternatives[1],0,dz);
 const valid=alternatives.filter(p=>yumQueueStepClear(before,p,actors))
  .sort((a,b)=>Math.hypot(b.x-before.x,b.z-before.z)-Math.hypot(a.x-before.x,a.z-before.z));
 const result=valid[0]??before;
 for(const k of ['x','y','z','supportId','groundSkin'])player[k]=result[k];
 return true;
}

// Staff occupy the *visual* preparation space behind the public counter
// proxy. Their feet share the real slab height, but we intentionally don't
// open that collision proxy to players. Keep their complete animation
// in the narrow stall, away from the register and the neighbouring vendors.
export function yumStaffPose(t,phase,reduce=false){
 const clock=reduce?0:t;
 const a=(clock*.92+phase),b=Math.sin(a*2.5);
 return {right:[-.13+.073*Math.cos(a),1.22+.025*b,-.34+.052*Math.sin(a)],
  left:[.13+.016*Math.sin(a*.8),1.18,-.32],head:-.09-.035*Math.sin(a*.73)};
}
export function installYumStaff(T,host,mover,lite,reduce){
 const staff=new T.Group();staff.name='Block L / active food service';host.add(staff);staff.visible=false;
 const geometry={box:new T.BoxGeometry(),sphere:new T.SphereGeometry(1,lite?8:12,8),cyl:new T.CylinderGeometry(1,1,1,8)};
 const color=(c,r=.85)=>new T.MeshStandardMaterial({color:c,roughness:r});
 const mats={skinA:color(0xb58463),skinB:color(0xcba080),hair:color(0x252323),shirtA:color(0xe3e6e2),
  shirtB:color(0x769797),apronA:color(0x25554b),apronB:color(0x424751),trousers:color(0x292e35),shoe:color(0x1c2329),
  cap:color(0xe9e5d9),mask:color(0xd3e7df),steel:color(0x77818a,.45),wood:color(0x866a45),eye:color(0x514037)};
 const workers=[];
 const up=new T.Vector3(0,1,0),va=new T.Vector3(),vb=new T.Vector3(),v=new T.Vector3();
 function mesh(parent,kind,mat,x,y,z,w,h,d){
  const m=new T.Mesh(geometry[kind],mats[mat]);m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;
 }
 function link(m,A,B,rad){
  va.fromArray(A);vb.fromArray(B);v.subVectors(vb,va);
  m.position.copy(va).addScaledVector(v,.5);m.scale.set(rad,v.length(),rad);
  m.quaternion.setFromUnitVectors(up,v.normalize());
 }
 for(const layout of YUM_SERVICE_STALLS.filter(([id])=>id===3||id===1)){
  const [id,,,width,yaw]=layout,workerOffset=-.36,p=worldPoint(layout,workerOffset,-.62),floor=floorAt(mover.field,p.x,p.z);
  if(!floor||width<2.3)continue;
  const worker=new T.Group();worker.name='Yum Yum / preparation worker '+id;
  // Stay off-centre from the customer/register sightline; the booth opening
  // above its glass display shows the taller worker's face and moving arms.
  const at=worldPoint(layout,workerOffset,0);worker.position.set(at.x,floor.y,at.z);worker.rotation.y=yaw;staff.add(worker);
  const skin=id===1?'skinB':'skinA',apron=id===1?'apronB':'apronA',shirt=id===1?'shirtB':'shirtA';
  for(const s of [-1,1]){
   mesh(worker,'cyl','trousers',s*.091,.413,-.64,.073,.755,.074);
   mesh(worker,'sphere','shoe',s*.092,.075,-.595,.086,.075,.14);
  }
  mesh(worker,'sphere',shirt,0,1.205,-.62,.201,.314,.124);
  mesh(worker,'box',apron,0,1.185,-.502,.312,.50,.045);
  mesh(worker,'box',apron,0,.888,-.495,.335,.13,.035);
  for(const s of [-1,1])mesh(worker,'box',apron,s*.1,1.462,-.525,.034,.13,.034);
  mesh(worker,'cyl',skin,0,1.525,-.62,.063,.143,.067);
  const head=new T.Group();head.position.set(0,1.648,-.607);worker.add(head);
  mesh(head,'sphere',skin,0,0,0,.111,.151,.106);
  mesh(head,'sphere','hair',0,.067,-.031,.114,.099,.097);
  mesh(head,'cyl','cap',0,.124,-.008,.119,.075,.116);
  mesh(head,'box','cap',0,.106,.085,.19,.023,.092);
  for(const s of [-1,1]){mesh(head,'sphere',skin,s*.108,-.002,-.002,.021,.034,.021);mesh(head,'sphere','eye',s*.043,.011,.091,.012,.008,.008);}
  mesh(head,'sphere',skin,0,-.015,.103,.02,.025,.022);
  mesh(head,'box','mask',0,-.068,.081,.157,.065,.038);
  const arms=[];
  // A proper shoulder/elbow/wrist chain in stall-local coordinates, with
  // separate sleeves and forearm movement; no rigid arm swinging through glass.
  for(const s of [-1,1]){
   const sleeve=mesh(worker,'cyl',shirt,0,0,0,1,1,1);
   const forearm=mesh(worker,'cyl',skin,0,0,0,1,1,1);
   const hand=mesh(worker,'sphere',skin,0,0,0,.044,.035,.071);
   arms.push({s,sleeve,forearm,hand});
  }
  const utensil=mesh(worker,'cyl','wood',0,0,0,.011,.18,.011);
  const scoop=mesh(worker,'sphere','steel',0,0,0,.035,.012,.049);
  worker.visible=false;workers.push({worker,head,arms,utensil,scoop,phase:id*.91});
 }
 let last=-Infinity,on=false;
 function tick(t,p,era,hour,enabled=true){
  const visible=enabled&&era<.45&&yumServiceOpen(hour)&&Math.abs(p.y-(workers[0]?.worker.position.y??0))<5&&Math.hypot(p.x+58.28,p.z+13)<22;
  staff.visible=visible;
  if(!visible){on=false;return;}
  if(on&&(reduce||t-last<1/12))return;
  last=t;on=true;
  for(const w of workers){
   const pose=yumStaffPose(t,w.phase,reduce);
   w.worker.visible=true;
   w.head.rotation.x=pose.head;
   for(const a of w.arms){
    const wrist=a.s<0?pose.right:pose.left,shoulder=[a.s*.188,1.42,-.62],elbow=[a.s*.205,1.18,-.5];
    link(a.sleeve,shoulder,elbow,.058);link(a.forearm,elbow,wrist,.038);
    a.hand.position.fromArray(wrist);
   }
   const [x,y,z]=pose.right,end=[x,y-.082,z+.105];
   link(w.utensil,pose.right,end,.012);w.scoop.position.fromArray(end);
  }
 }
 return {tick,hide(){staff.visible=false;on=false;},stats:()=>({workers:workers.length,visible:staff.visible?workers.length:0}),dispose(){
  staff.removeFromParent();for(const g of Object.values(geometry))g.dispose();for(const m of Object.values(mats))m.dispose();
 }};
}
