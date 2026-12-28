import {fingerHinges} from "./life-student-fingers.mjs";
// Present-day routines anchored to the actual scene: read the chairs and trays
// Block L already drew, including its seeded seat offsets and final terrain lift.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function instances(T,scene,name,accept){
 const found=[],m=new T.Matrix4(),p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3();
 scene.traverse(o=>{
  if(!o.isInstancedMesh||!(o.name===name||o.name.startsWith(name+' / cell ')))return;
  o.updateWorldMatrix(true,false);
  for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);m.premultiply(o.matrixWorld);m.decompose(p,q,s);
   if(accept(s))found.push({x:p.x,y:p.y,z:p.z,w:s.x,h:s.y,d:s.z,yaw:Math.atan2(2*(q.w*q.y+q.x*q.z),1-2*(q.y*q.y+q.x*q.x))});}
 });return found;
}
export function locateActivityStations(T,scene,mover){
 const places=[],chairs=instances(T,scene,'Block L / salon/poly/round',s=>Math.abs(s.x-.427)<.008&&Math.abs(s.y-.057)<.005);
 const trays=instances(T,scene,'Block L / present/poly/round',s=>Math.abs(s.x-.461)<.008&&Math.abs(s.y-.031)<.005);
 const used=new Set();
 for(const z of [1.28,-12.36,11.55,3.52]){
  const tray=trays.find(o=>Math.abs(o.z-z)<.05);if(!tray)continue;
  const choices=chairs.filter(c=>{
   const dx=tray.x-c.x,dz=tray.z-c.z,dist=Math.hypot(dx,dz);
   return !used.has(c)&&dist<.8&&dist>.45&&(-Math.sin(c.yaw)*dx-Math.cos(c.yaw)*dz)/dist>.82;
  }).sort((a,b)=>Math.hypot(a.x-tray.x,a.z-tray.z)-Math.hypot(b.x-tray.x,b.z-tray.z));
  const chair=choices[0];if(!chair)continue;
  const floor=mover.field.at(chair.x,chair.z).find(f=>/^yum-(hall|rear|south)$/.test(f.id));
  if(!floor||Math.abs(chair.y-floor.y-.438)>.035)continue;
  used.add(chair);places.push({kind:'eat',label:'Yum Yum · lunch',x:chair.x,z:chair.z,y:floor.y,heading:chair.yaw+Math.PI,seat:chair.y+chair.h/2-floor.y,tray});
 }
 function stand(kind,label,x,z,heading){
  const feet={bodyHeight:1.7};
  for(const f of mover.field.at(x,z).slice().sort((a,b)=>a.y-b.y)){
   if(!mover.place(feet,{x,z,id:f.id}))continue;
   const station={kind,label,x:feet.x,z:feet.z,y:feet.y,heading};places.push(station);return station;
  }
 }
 // Bus shelters: raised paving at x=-78.2, bench at x=-76.963, lane to west.
 stand('wait','South court · bay 3',-77.62,80.45,-1.61);
 stand('wait','South court · bay 2',-77.68,72.19,-1.58);
 // Quiet reading on the approach and a pair conversing off the Block A/B path.
 stand('read','Library · approach',-31.95,-81.13,-.65);
 // The width of this verge changes with the preflighted collider pack.
 // Admit the two as a pair, or omit both; never spawn through a hedge.
 for(const offset of [.62,-.62,.45,-.45,.24,-.24,0]){
  const count=places.length,z=39.402+offset,first=stand('talk','Block A/B · conversation',-117.65,z,Math.PI/2);
  if(!first)continue;
  if(stand('talk','Block A/B · conversation',-116.45,z,-Math.PI/2))break;
  places.length=count;
 }
 return places;
}

const smooth=t=>(t=clamp(t,0,1))*t*(3-2*t);
const wave=(t,l,r,inTime,outTime)=>smooth((t-l)/inTime)*(1-smooth((t-r)/outTime));
export function activityBeat(kind,time,id,reduce=false,near=false){
 const clock=reduce?0:time, phase=id*.219;
 if(kind==='eat'){
  const t=(clock+phase*4)%15, bite=wave(t,1,2.65,.98,.94)+wave(t,7.3,8.9,1,1.08);
  return {action:bite>.25?'taking a bite':t<10.4?'gathering food':'resting',lift:bite,look:(t>10.4?.22:0)+(near?.20:0),breath:Math.sin(clock*1.65+phase)*.012};
 }
 if(kind==='wait'){
  const t=(clock+phase*5)%21,check=wave(t,6,10,1.1,.9);
  return {action:check>.1?'checking phone':'watching the lane',lift:check,look:(near?.23:Math.sin(t*.30)*.29),breath:Math.sin(clock*1.3+phase)*.013};
 }
 if(kind==='read'){
  const t=(clock+phase)%12,flip=wave(t,7.4,8.5,.7,.6);
  return {action:flip>.15?'turning a page':'reading',lift:flip,look:near?.25:0,breath:Math.sin(clock*1.48+phase)*.011};
 }
 const t=(clock+(id%2)*6)%12,g=wave(t,.5,4.5,1.2,.9);
 return {action:g>.25?'gesturing':'listening',lift:g,look:near?.22:0,breath:Math.sin(clock*1.6+phase)*.013};
}

// A journey can contain a real stop between its endpoints. Time spent waiting
// does not advance the walk clock, so both the arrival and departure are continuous.
export function stopOnWalk(length,clock,speed,stop,baseClock){
 if(!stop)return baseClock(length,clock,speed);
 const w=length/speed,period=2*(w+1.8)+stop.duration*2,t=((clock%period)+period)%period;
 const first=stop.s/speed,second=w+1.8+(length-stop.s)/speed+stop.duration;
 if(t>=first&&t<first+stop.duration)return {s:stop.s,dir:1,moving:false,activity:stop};
 if(t>=second&&t<second+stop.duration)return {s:stop.s,dir:-1,moving:false,activity:stop};
 return baseClock(length,t-(t>=first?stop.duration:0)-(t>=second?stop.duration:0),speed);
}

// Only the supplied Yuri skeleton is posed here. We derive this from her native
// joint directions (no assumed FBX local axes, no pretend authored eating clip).
// All vectors passed to aim are in avatar space; the wrapper may face any heading.
const key=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
export function makeActivityRig(T,avatar){
 const {wrapper,pivot}=avatar,base=pivot.position.clone(),bone=new Map(),rest=[];
 pivot.traverse(o=>{if(o.isBone){bone.set(key(o.name),o);rest.push([o,o.position.clone(),o.quaternion.clone(),o.scale.clone()]);}});
 const get=n=>bone.get(key(n)),V=()=>new T.Vector3();
 const va=V(),vb=V(),d=V(),target=V(),cor=new T.Quaternion(),par=new T.Quaternion(),inv=new T.Quaternion(),wr=new T.Quaternion();
 function clear(){pivot.position.copy(base);for(const [o,p,q,s] of rest){o.position.copy(p);o.quaternion.copy(q);o.scale.copy(s);} }
 // Each IK sample reads the same spine and arm chains dozens of times.
 // Update ancestors once per pose, then invalidate just the branch rotated
 // by the solver. The next sample starts fresh even after a mixer or bus move.
 const sampled=new Map(),toLocal=new T.Matrix4(),translation=V(),scale=V();
 let sample=0;
 function world(o){
  if(o!==wrapper&&sampled.get(o)!==sample){
   world(o.parent);
   o.updateWorldMatrix(false,false);
   sampled.set(o,sample);
  }
  return o.matrixWorld;
 }
 function changed(o){
  if(sampled.get(o)!==sample)return;
  sampled.set(o,0);
  for(const child of o.children)changed(child);
 }
 function pos(o,out){return out.setFromMatrixPosition(world(o)).applyMatrix4(toLocal);}
 function aim(b,e,x,y,z){
  if(!b||!e)return;va.setFromMatrixPosition(world(b));vb.setFromMatrixPosition(world(e));
  d.copy(vb).sub(va).normalize();target.set(x,y,z).normalize().applyQuaternion(wr);
  cor.setFromUnitVectors(d,target);b.parent.matrixWorld.decompose(translation,par,scale);
  cor.premultiply(inv.copy(par).invert()).multiply(par);b.quaternion.premultiply(cor);changed(b);
 }
 // Analytic two-link solve. The pole points out from the ribs, so lifting
 // the spoon bends the elbow instead of twisting the forearm through the chest.
 const start=V(),middle=V(),end=V(),goal=V(),pole=V(),line=V(),joint=V(),delta=V(),plate=V(),mouth=V();
 function solveArm(chain,wanted,px,py,pz){
  const [a,b,c]=chain;pos(a,start);pos(b,middle);pos(c,end);
  const ab=start.distanceTo(middle),bc=middle.distanceTo(end);
  line.subVectors(wanted,start);const length=line.length();if(length<.001)return;
  line.multiplyScalar(1/length);const l=clamp(length,Math.abs(ab-bc)+.001,ab+bc-.0001);
  goal.copy(start).addScaledVector(line,l);pole.set(px,py,pz);pole.addScaledVector(line,-line.dot(pole)).normalize();
  const along=(ab*ab-bc*bc+l*l)/(2*l),out=Math.sqrt(Math.max(0,ab*ab-along*along));
  joint.copy(start).addScaledVector(line,along).addScaledVector(pole,out);delta.subVectors(joint,start);
  aim(a,b,delta.x,delta.y,delta.z);delta.subVectors(goal,joint);aim(b,c,delta.x,delta.y,delta.z);
 }
 const chain=s=>[get('arm '+s+' shoulder 2'),get('arm '+s+' elbow'),get('arm '+s+' wrist')];
 const arms=[chain('left'),chain('right')],legs=['left','right'].map(s=>['thigh','knee','ankle','toe'].map(n=>get('leg '+s+' '+n)));
 const lapFingers=['left','right'].map(side=>[1,2,3,4,5].map(i=>{const a=get('arm '+side+' finger '+i+' a'),b=a?.children.find(n=>n.isBone),c=b?.children.find(n=>n.isBone);return [a,b,c];}));
 const fingers=lapFingers[1],hinges=fingerHinges(T,pivot),completeHand=lapFingers.map(f=>f.flat().every(Boolean));
 const armRest=[...new Set([...arms.flat(),...lapFingers.flat(2)].filter(Boolean))].map(b=>[b,b.quaternion.clone()]);
 const handFrom=new T.Matrix4(),handTo=new T.Matrix4(),handQ=new T.Quaternion(),handGoalQ=new T.Quaternion(),handParentQ=new T.Quaternion();
 const handCentre=V(),handForward=V(),handAcross=V(),handUp=V(),handTargetForward=V(),handTargetAcross=V(),handTargetUp=V(),handWrist=V(),handPink=V(),lap=V();
 function lapHand(i){
  const sign=i===0?1:-1,arm=arms[i],f=lapFingers[i];
  pos(legs[i][0],lap);pos(legs[i][1],handCentre);lap.lerp(handCentre,.53);lap.x+=sign*.016;lap.y+=.092;
  solveArm(arm,lap,sign*.52,-.85,.03);
  alignHand(i,0,-.10,1,-sign,0,0);
  if(!completeHand[i])return;
  for(let j=1;j<5;j++){const [a,b,c]=f[j],spread=(j-2)*.022*sign;aim(a,b,spread,-.14-j*.015,1);aim(b,c,spread*.7,-.28-j*.017,1);}
  const [a,b,c]=f[0];aim(a,b,-sign*.48,-.14,.88);aim(b,c,-sign*.22,-.24,.94);
 }
 function alignHand(i,fx,fy,fz,ax,ay,az){
  const arm=arms[i],f=lapFingers[i];if(!completeHand[i])return;
  // Turn the palm, not just the forearm: source basis uses real metacarpal
  // roots; thumb side points toward the torso and the fingers toward the knee.
  handWrist.setFromMatrixPosition(world(arm[2]));handCentre.setFromMatrixPosition(world(f[2][0]));
  handForward.copy(handCentre).sub(handWrist).normalize();
  handAcross.setFromMatrixPosition(world(f[1][0]));handPink.setFromMatrixPosition(world(f[4][0]));handAcross.sub(handPink).addScaledVector(handForward,-handAcross.dot(handForward)).normalize();
  handUp.crossVectors(handForward,handAcross).normalize();handAcross.crossVectors(handUp,handForward).normalize();
  handTargetForward.set(fx,fy,fz).normalize().applyQuaternion(wr);
  handTargetAcross.set(ax,ay,az).applyQuaternion(wr);handTargetAcross.addScaledVector(handTargetForward,-handTargetAcross.dot(handTargetForward)).normalize();handTargetUp.crossVectors(handTargetForward,handTargetAcross).normalize();
  handFrom.makeBasis(handAcross,handUp,handForward);handTo.makeBasis(handTargetAcross,handTargetUp,handTargetForward);
  handQ.setFromRotationMatrix(handFrom);handGoalQ.setFromRotationMatrix(handTo).multiply(handQ.invert());
  arm[2].parent.matrixWorld.decompose(translation,handParentQ,scale);handGoalQ.premultiply(handQ.copy(handParentQ).invert()).multiply(handParentQ);arm[2].quaternion.premultiply(handGoalQ);changed(arm[2]);
 }
 function driveHand(i,station,steer){
  const sign=i===0?1:-1,f=lapFingers[i],wheel=station.wheel,r=station.radius??.18;
  const a=sign*r,sa=Math.sin(steer),ca=Math.cos(steer);
  // Opposite points of the moving tilted wheel, wrists slightly behind the rim.
  lap.set(wheel.x+a*ca,wheel.y+a*sa*.79,wheel.z-a*sa*.61-.065);
  solveArm(arms[i],lap,sign*.52,-.76,.06);
  alignHand(i,sign*.12,.08,1,0,1,0);
  if(!completeHand[i])return;
  for(let j=1;j<5;j++){const [a,b,c]=f[j];aim(a,b,sign*.24,-.03,1);aim(b,c,-sign*.58,-.18,.75);}
  const [th,kn,tip]=f[0];aim(th,kn,-sign*.42,-.28,.82);aim(kn,tip,-sign*.38,-.28,.86);
 }
 const head=get('head neck lower'),spine=get('spine lower'),headRest=head?.quaternion.clone(),spineRest=spine?.quaternion.clone();
 const skirt=Array.from(bone.values()).filter(o=>/^dressfront(left|right)[abcd]3$/.test(key(o.name)));
 let kind=null;
 const usable=!!(head&&spine&&arms.flat().every(Boolean)&&legs.flat().every(Boolean));
 function enter(station){
  clear();kind=station.kind;
  if(kind==='eat'||kind==='ride'||kind==='drive'){
   const thigh=legs[0][0],hip=pos(thigh,va);pivot.position.y+=(station.seat+.081)/wrapper.scale.y-hip.y;changed(pivot);
   const hips=get('root hips');if(hips){const ctr=pos(hips,va);pivot.position.z+=.025/wrapper.scale.z-ctr.z;pivot.position.x-=ctr.x;changed(pivot);}
   legs.forEach(([th,k,ank,toe],i)=>{
    aim(th,k,i?-.10:.10,-.16,1);aim(k,ank,i?-.03:.03,-1,-.09);aim(ank,toe,0,-.60,1);
   });
   // The front fabric panels drape onto raised thighs rather than hanging through them.
   for(const b of skirt){const n=key(b.name),side=n.includes('left')?1:-1;aim(b,b.children[0],side*.16,n.endsWith('d3')?-.62:-.18,.95);}
  }
 }
 function pose(station,beat,prop){
  if(!usable)return false;
  wrapper.getWorldQuaternion(wr);toLocal.copy(wrapper.matrixWorld).invert();sample++;
  if(kind!==station.kind){enter(station);sample++;}
  const k=station.kind,v=beat.lift;
  spine.quaternion.copy(spineRest);spine.rotateX((k==='eat'?.085:k==='read'?.045:0)+beat.breath);
  head.quaternion.copy(headRest);head.rotateX((k==='read'?.13:k==='eat'?.085:k==='wait'?.32*v:0)-v*.045);head.rotateY(beat.look);
  for(const [joint,rotation] of armRest)joint.quaternion.copy(rotation); // no quaternion roll accumulation across loops
  const [l,r]=arms;
  if(k==='eat'){
   aim(l[0],l[1],.18,-1,.18);aim(l[1],l[2],-.21,.04,1);
   plate.set(station.tray.x-.025,station.tray.y+.12,station.tray.z).applyMatrix4(toLocal);plate.z-=.10;
   pos(get('head neck upper'),mouth);mouth.x-=.045;mouth.y+=.012;mouth.z+=.164;
   plate.lerp(mouth,v);solveArm(r,plate,-1,-.45,.05);
  }else if(k==='ride'){
   lapHand(0);lapHand(1);
  }else if(k==='drive'){
   driveHand(0,station,beat.steer??0);driveHand(1,station,beat.steer??0);
  }else if(k==='read'){
   aim(l[0],l[1],.22,-1,.14);aim(l[1],l[2],-.28,.72,1);
   aim(r[0],r[1],-.21,-1,.12);aim(r[1],r[2],.41+.34*v,.65+.18*v,1);
  }else if(k==='wait'){
   aim(l[0],l[1],.13,-1,.065);aim(l[1],l[2],-.16,-.85+1.4*v,.28+.46*v);
   aim(r[0],r[1],-.17,-1,.04);aim(r[1],r[2],.10,-.9,.31);
  }else if(k==='queue'){
   // Don't pose every waiting customer like an active speaker. Their arms
   // settle at the sides; only the customer at the counter gives a small
   // order gesture, and followers occasionally lift a hand to check time.
   const order=station.position===0?v:0,check=station.position===1?.65*v:0;
   aim(l[0],l[1],.10,-1,.04);aim(l[1],l[2],-.06,-.97+.78*check,.18+.65*check);
   aim(r[0],r[1],-.10,-1,.04+.08*order);aim(r[1],r[2],.07,-.97+.9*order,.18+.70*order);
   for(let i=0;i<arms.length;i++){
    const sign=i===0?1:-1,raise=i===0?check:order,f=lapFingers[i],fy=-1+.60*raise,fz=.16+.70*raise;
    alignHand(i,0,fy,fz,0,0,sign);
    if(!completeHand[i])continue;
    for(let j=1;j<5;j++){
     const [a,b,c]=f[j],spread=(j-2.5)*.024;
     aim(a,b,sign*(-.06+spread),fy,fz);aim(b,c,sign*(-.26+spread),fy*.91,fz+.08);
    }
    const [a,b,c]=f[0];aim(a,b,-sign*.42,fy*.78,fz+.24);aim(b,c,-sign*.33,fy*.86,fz+.16);
   }
  }else{
   aim(l[0],l[1],.17,-1,.1);aim(l[1],l[2],-.12,-.74,.29);
   aim(r[0],r[1],-.27,-1,.10+.16*v);aim(r[1],r[2],.21,-.48+1.14*v,.57);
  }
  // Soft release at the counter. The index leads an order gesture while
  // ring and little fingers fold in. Both hands breathe at slightly offset
  // phases. Restore all joints from armRest before each sample, including tips.
  if(k==='queue'||k==='read'||k==='talk'||k==='wait'){
   const phase=beat.handPhase??0;
   for(const {bone,axis,factor,digit,joint,side,sign} of hinges){
    const order=k==='queue'&&!station.position&&side==='right'?v:0;
    const rest=k==='queue'?.055:.145;
    const ripple=.044*Math.sin(phase+sign*1.1-digit*.27-joint*.13);
    const grip=digit===1?-.073:digit===0?.024:.072+.038*digit;
    bone.rotateOnAxis(axis,factor*(rest+ripple+order*grip));
   }
  }
  if(k==='eat'&&completeHand[1]){
   // Turn the palm inward and curl the actual phalanges around the utensil;
   // a prop dropped at the wrist floats beside the otherwise open fingers.
   aim(r[2],fingers[2][0],.34+.31*v,-.28+.30*v,1-.86*v);
   for(let i=1;i<5;i++){
    const [a,b,c]=fingers[i];aim(a,b,.20+.16*v,-.68+.25*v,.56-.54*v);
    aim(b,c,.44,-.75,-.57);
   }
   aim(fingers[0][0],fingers[0][1],-.1,-.57,.68);
  }
  if(prop){
   if(k==='read'){pos(l[2],prop.position);prop.position.z+=.075;prop.position.y+=.005;}
   else if(k==='wait'){
    pos(lapFingers[0][2][0]||l[2],prop.position);
    prop.position.y+=.045;prop.position.z+=.022;
    prop.rotation.x=.18+.42*v;
   }
   else{pos(fingers[2][1]||r[2],prop.position);prop.position.y-=.006;
    prop.rotation.x=.19+v*2.26;prop.rotation.y=.15-v*.60;}
  }
  return true;
 }
 return {usable,pose,reset(){kind=null;clear();},getBone:get};
}

export function makeActivityProps(T){
 const ink=new T.MeshStandardMaterial({color:0x345349,roughness:.86}),paper=new T.MeshStandardMaterial({color:0xe6dabe,roughness:.95}),steel=new T.MeshStandardMaterial({color:0x899294,metalness:.43,roughness:.43});
 const box=new T.BoxGeometry(),bowl=new T.SphereGeometry(1,7,5);
 function shape(p,geo,m,x,y,z,sx,sy,sz){const mesh=new T.Mesh(geo,m);mesh.scale.set(sx,sy,sz);mesh.position.set(x,y,z);p.add(mesh);}
 function instantiate(){
  const spoon=new T.Group(),book=new T.Group();shape(spoon,box,steel,0,0,.007,.007,.006,.105);shape(spoon,bowl,steel,0,.002,.073,.016,.006,.024);
  shape(book,box,ink,-.055,0,0,.21,.017,.146);shape(book,box,paper,-.055,.012,0,.197,.012,.136);book.rotation.x=-.48;
  const phone=new T.Group();phone.name='Student phone';
  shape(phone,box,ink,0,0,0,.077,.146,.012);
  shape(phone,box,paper,0,0,-.0065,.069,.135,.002);
  return {eat:spoon,read:book,wait:phone};
 }
 return {instantiate,dispose(){for(const o of [ink,paper,steel,box,bowl])o.dispose();}};
}
