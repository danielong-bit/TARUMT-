import {betweenPlayerAndEye,studentFade} from './sightline.mjs';
import {onCampus} from './student-flow.mjs';
import {STORY_ID,STORY_AGE} from './campus-story.mjs';
import {makeStudentSocial,makeSocialRig,makeStandRig,socialLook} from './life-student-social.mjs';
import {chooseYieldStep,rejoinYield,studentProximity,YIELD_NEAR,YIELD_CLEAR} from './life-student-yield.mjs';
import {locateActivityStations,stopOnWalk,activityBeat,makeActivityRig,makeActivityProps} from './life-student-activities.mjs';
import {prepareStudentModel,directionYaw,easeTurn,makeLunchWardrobe} from './life-student-model.mjs';
import {buildNow} from './build-stages.mjs';
import {locateYumQueues,yumQueueScheduled,yumQueueBeat,yumQueueMayDraw,installYumStaff,resolveYumQueueStep} from './block-l/service-life.mjs';
// Non-colliding, era-aware ambient life. Pedestrians use the real support field
// and collision mover to preflight their entire route, never a second terrain map.
const ROUTES=[
 ['Gate 1 · west footway',[[-8.70351,78.31337],[-26.73502,49.48865]],2],
 ['Gate 1 · east footway',[[-1.6245,73.88504],[-19.65601,45.06032]],2],
 ['Arena · east promenade',[[32.45,-5.3],[31.64,5.18],[31.64,29.06],[31.81,34.65]],3],
 ['Arena · Bayu Walk',[[0,0],[-20.1,0],[-20.1,10.19],[-22.06,10.19]],2],
 ['South court bus stops',[[-78.2,52.55],[-78.2,98.5],[-83.6,103]],3],
 ['CITC approach',[[-92.6,135.3],[-92.6,130.52],[-92.6,124.4],[-92.6,120],[-97.31,120],[-100.42,120]],2],
 ['Tun Tan Siew Sin',[[-137.561,85.4],[-142.302,82.046],[-146.024,79.412],[-147.779,78.17]],1],
 ['Block A and B',[[-135.61,39.402],[-119.02,39.402],[-103.37,39.402]],2],
 ['Rimba walk',[[-120.36,3.52],[-120.36,11.9],[-114.24,11.9],[-113.05,14.94]],2],
 ['Block C walkway',[[-105.47,-0.34],[-88.4,-0.34],[-72.11,-0.34]],2],
 ['Yum Yum approach',[[-56.54,8.11],[-57.03,8.11],[-64.9,8.11]],1],
 ['Red Bricks',[[-184.62,-21.22],[-184.62,-6.46],[-175.28,-6.46]],2],
 ['Library approach',[[-30.45,-72.08],[-30.45,-80.305],[-30.63,-80.975],[-31.12,-81.465],[-31.79,-81.645],[-34.36,-81.645]],2],
 ['Sports complex',[[47.3,-115.6],[55.1,-115.6],[60.12,-115.6],[60.12,-101.97]],2],
 ['Pool viewing path',[[77.42,-98.46],[81.16,-98.46],[81.16,-85.19],[77.42,-85.19]],1],
 ['East Campus gate',[[225.45752,65.25001],[220.66,62.22],[210.7,68.05],[192.43,65.8]],2],
 ['East Campus walk',[[263.5,-41.48],[278.72,-41.48],[279.45327,-41.48386],[280.18642,-41.49543],[280.91945,-41.51472],[284.94584,-41.64187]],2],
 ['East Campus teaching',[[284.954,-29.92],[298.86,-22.1],[318.58,-22.1],[325.72,-26.18]],2],
 ['DTAR corridor',[[29,-24.82],[36,-24.82],[36,-21.62],[42,-21.62]],1],
 ['CPUS campus walk',[[-174.84,24.48],[-174.84,31.26],[-140,31.26],[-140,24.82]],2]
];
export const campusLifeRoutes=ROUTES;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=x=>{let a=clamp(x);return a*a*(3-2*a);};
// The preflight samples, not the schematic waypoints, bound every interpolated
// actor position (including slope-adjusted collision steps). Use a conservative
// broad phase; an actor anywhere near the visibility boundary still gets the
// same exact position, interaction and pose evaluation as before.
export function lifeRouteBounds(samples){
 let minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity;
 for(const p of samples){
  minX=Math.min(minX,p.x);maxX=Math.max(maxX,p.x);
  minZ=Math.min(minZ,p.z);maxZ=Math.max(maxZ,p.z);
 }
 return {minX,maxX,minZ,maxZ};
}
export function lifeRouteMayBeNear(bounds,p,range){
 const dx=Math.max(bounds.minX-p.x,0,p.x-bounds.maxX);
 const dz=Math.max(bounds.minZ-p.z,0,p.z-bounds.maxZ);
 // Keep floating-point boundary cases in the precise narrow phase.
 return dx*dx+dz*dz<=(range+1e-6)**2;
}
export function* preflightLifeRouteStages(points,mover){
 const [x,z]=points[0], field=mover.field;
 // Prefer ground if open; otherwise use the closest plausible support instead of a roof.
 const choices=field.at(x,z).slice().sort((a,b)=>(a.id==='ground'?-1:0)-(b.id==='ground'?-1:0)||a.y-b.y);
 for(const q of choices){
  const p={x,z,y:q.y,bodyHeight:1.76};
  if(!mover.place(p,{x,z,id:q.id}))continue;
  let l=0,valid=true;const samples=[{x:p.x,y:p.y,z:p.z,s:0}];
  outer:for(let i=1;i<points.length;i++){
   let [ax,az]=points[i-1],[bx,bz]=points[i],d=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.ceil(d/.1));
   for(let j=1;j<=n;j++){
    const xx=ax+(bx-ax)*j/n,zz=az+(bz-az)*j/n,oldY=p.y;
    mover.move(p,xx-p.x,zz-p.z,.1);
    if(Math.hypot(xx-p.x,zz-p.z)>.004||Math.abs(p.y-oldY)>.32){valid=false;break outer;}
    l+=d/n;samples.push({x:p.x,y:p.y,z:p.z,s:l});
    // The caller's frame scheduler now has a place to give input/paint a
    // turn within even the longest route. Synchronous fixtures drain this
    // identical generator, so no samples or collision checks are skipped.
    if((samples.length&15)===0)yield;
   }
  }
  if(valid&&l>3)return {length:l,samples,bounds:lifeRouteBounds(samples)};
 }
 return null;
}
export function preflightLifeRoute(points,mover){return buildNow(preflightLifeRouteStages(points,mover));}
export function* prepareCampusLifeRoutes(mover){
 const prepared=[];
 for(const [name,points,count] of ROUTES){
  const route=yield* preflightLifeRouteStages(points,mover);
  if(route)prepared.push({name,points,count,route});
  yield;
 }
 return prepared;
}
export function sampleLifeRoute(route,s){
 s=clamp(s,0,route.length);const a=route.samples;
 let lo=0,hi=a.length-1;while(lo+1<hi){let m=(lo+hi)>>1;if(a[m].s<=s)lo=m;else hi=m;}
 const A=a[lo],B=a[hi],t=clamp((s-A.s)/Math.max(1e-6,B.s-A.s));
 return {x:A.x+(B.x-A.x)*t,y:A.y+(B.y-A.y)*t,z:A.z+(B.z-A.z)*t,dx:B.x-A.x,dz:B.z-A.z};
}
export function lifeRouteClock(length,clock,speed,phase=0){
 const walk=length/speed,wait=1.8,total=2*(walk+wait),t=((clock+phase)%total+total)%total;
 if(t<walk)return {s:t*speed,dir:1,moving:true};
 if(t<walk+wait)return {s:length,dir:1,moving:false};
 if(t<2*walk+wait)return {s:length-(t-walk-wait)*speed,dir:-1,moving:true};
 return {s:0,dir:-1,moving:false};
}
const FLOCKS=[[-41,-40,34,25],[-17,24,39,31],[-91,0,36,28],[-178,0,44,31],[-25,-88,43,28],[83,-108,44,30],[273,-26,45,33],[-91,130,39,32]];
function birdWing(T,side){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute([0,0,0, side*.25,0,-.045,side*.48,0,.09, 0,0,0,side*.48,0,.09,side*.18,0,.18],3));g.computeVertexNormals();return g;
}
function makeBirds(T,root,lite){
 const n=lite?6:9,count=FLOCKS.length*n,mat=new T.MeshBasicMaterial({color:'#303743',side:T.DoubleSide});
 const left=new T.InstancedMesh(birdWing(T,-1),mat,count),right=new T.InstancedMesh(birdWing(T,1),mat,count),body=new T.InstancedMesh(new T.SphereGeometry(.105,5,4),mat,count);
 for(const o of [left,right,body]){o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(o);}
 const bArr=body.instanceMatrix.array,rArr=right.instanceMatrix.array,lArr=left.instanceMatrix.array;
 let lastTime,lastReduced;
 return {update(t,era,reduce){
  // Reduced-motion birds keep precisely the same pose and positions at t=0.
  // Re-uploading three identical instance buffers every frame is unnecessary.
  if(t===lastTime&&reduce===lastReduced)return;
  lastTime=t;lastReduced=reduce;
  let i=0;for(let f=0;f<FLOCKS.length;f++){
   const [x,z,y,r]=FLOCKS[f],a=t*.038+f*2.1;
   for(let j=0;j<n;j++,i++){
    const v=(j-(n-1)*.5),s=1+(j%3)*.09,theta=a+v*.045;
    const ct=Math.cos(theta),st=Math.sin(theta),c5=Math.cos(theta+.5)*v*.65,s5=Math.sin(theta+.5)*v*.65;
    const px=x+ct*r+c5,py=y+Math.sin(theta*1.45)*3+Math.sin(j*4)*1.8,pz=z+st*r*.7+s5;
    const yaw=Math.atan2(-st,ct*.7),cy=Math.cos(yaw),sy=Math.sin(yaw),off=i*16;
    const bsx=.72*s,bsy=.59*s,bsz=2.25*s;
    bArr[off]=cy*bsx;bArr[off+1]=0;bArr[off+2]=-sy*bsx;bArr[off+3]=0;
    bArr[off+4]=0;bArr[off+5]=bsy;bArr[off+6]=0;bArr[off+7]=0;
    bArr[off+8]=sy*bsz;bArr[off+9]=0;bArr[off+10]=cy*bsz;bArr[off+11]=0;
    bArr[off+12]=px;bArr[off+13]=py;bArr[off+14]=pz;bArr[off+15]=1;
    const flap=reduce?.12:Math.sin(t*5.1+j*.69+f)*.52*(.36+.64*Math.max(0,Math.sin(t*.48+f+j*.2)))+.05;
    const ws=s*.96,cf=Math.cos(flap)*ws,sf=Math.sin(flap)*ws;
    // R = Ry(yaw) * Rz(+-flap) * scale(ws)
    rArr[off]=cy*cf;rArr[off+1]=sf;rArr[off+2]=-sy*cf;rArr[off+3]=0;
    rArr[off+4]=-cy*sf;rArr[off+5]=cf;rArr[off+6]=sy*sf;rArr[off+7]=0;
    rArr[off+8]=sy*ws;rArr[off+9]=0;rArr[off+10]=cy*ws;rArr[off+11]=0;
    rArr[off+12]=px;rArr[off+13]=py;rArr[off+14]=pz;rArr[off+15]=1;
    lArr[off]=cy*cf;lArr[off+1]=-sf;lArr[off+2]=-sy*cf;lArr[off+3]=0;
    lArr[off+4]=cy*sf;lArr[off+5]=cf;lArr[off+6]=-sy*sf;lArr[off+7]=0;
    lArr[off+8]=sy*ws;lArr[off+9]=0;lArr[off+10]=cy*ws;lArr[off+11]=0;
    lArr[off+12]=px;lArr[off+13]=py;lArr[off+14]=pz;lArr[off+15]=1;
   }
  }
  left.instanceMatrix.needsUpdate=right.instanceMatrix.needsUpdate=body.instanceMatrix.needsUpdate=true;
 },count,dispose(){for(const o of [left,right,body])o.geometry.dispose();mat.dispose();}};
}
export async function loadVariants(variants,reference,templates,errors,dead,prepare){
 for(let i=1;i<variants.length&&!dead();i++){
  await new Promise(done=>globalThis.requestIdleCallback?.(()=>done(),{timeout:450})??setTimeout(done,32));
  if(dead())return;
  const {label,url}=variants[i];
  try{
   const extra=await prepare(url,reference);
   if(dead())extra.dispose();else templates.set(i,extra);
  }catch(error){errors.push({label,error:String(error?.message??error)});}
 }
}

// The walking clock is never decimated, only the skeleton sampling.
export function sampleInterval(distance,lite){
 return distance<(lite?7:10)?0:distance<(lite?18:26)?1/18:1/9;
}

// Bounded to the 6/10 rendered actors. Pass on the right in opposite
// directions and leave extra room beside a stationary conversation.
// Every lateral displacement must be reachable from the surveyed path.
export function passStudents(list,count,mover,player,dt,activeId){
 for(let i=0;i<count;i++){
  const {a,pos,heading,moving}=list[i];
  if(a.place||a.yieldFeet||a.idx===activeId||!moving){a.side=0;continue;}
  const dx=Math.sin(heading),dz=Math.cos(heading);
  let target=0;
  for(let j=0;j<count;j++){
   if(i===j)continue;
   const other=list[j],gap=other.pos;
   if(Math.abs(pos.y-gap.y)>.8)continue;
   const x=gap.x-pos.x,z=gap.z-pos.z,along=x*dx+z*dz,lateral=x*dz-z*dx;
   if(along<-.64||along>1.75||Math.abs(lateral)>.71)continue;
   if(other.moving&&Math.cos(other.heading-heading)>.8&&Math.abs(along)>.72)continue;
   const width=other.moving?.39:.72;
   const amount=Math.abs(lateral)>.05?-Math.sign(lateral)*Math.max(0,width-Math.abs(lateral)*.45):width;
   if(Math.abs(amount)>Math.abs(target))target=amount;
  }
  const side=(a.side||0)+clamp(target-(a.side||0),-dt*.96,dt*.96);
  if(Math.abs(side)<.001){a.side=0;continue;}
  const feet={bodyHeight:1.76};
  if(!mover.place(feet,pos))continue;
  mover.move(feet,dz*side,-dx*side,dt);
  if(Math.abs(feet.y-pos.y)>.14||Math.hypot(feet.x-player.x,feet.z-player.z)<.65)continue;
  a.side=(feet.x-pos.x)*dz-(feet.z-pos.z)*dx;
  list[i].pos=feet;
 }
}

export function installCampusLife(T,scene,{mover,lite,reduce,modelUrl,modelUrls=[],loadStudent,preparedRoutes,deferModel=false}){
 const root=new T.Group();root.name='Living campus · independent ambient scene';scene.add(root);
 const people=new T.Group();people.name='Present-era 3D students';root.add(people);
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=64;const c=shadowCanvas.getContext('2d'),g=c.createRadialGradient(32,32,1,32,32,32);g.addColorStop(0,'rgba(5,10,12,.44)');g.addColorStop(.45,'rgba(5,10,12,.22)');g.addColorStop(1,'rgba(5,10,12,0)');c.fillStyle=g;c.fillRect(0,0,64,64);
 const shadowTex=new T.CanvasTexture(shadowCanvas),plane=new T.PlaneGeometry(1,1),samples=[],valid=[];
 const slots=[],limit=lite?6:10,props=makeActivityProps(T),pool=new Map(),templates=new Map();
 const wardrobe=makeLunchWardrobe();
 const variants=[{url:modelUrl,label:'Yuri'},...modelUrls.map(m=>typeof m==='string'?{url:m,label:'Student'}:m)
  .filter((m,i,list)=>m?.url&&m.url!==modelUrl&&list.findIndex(v=>v?.url===m.url)===i)];
 let template=null,loadState='loading',dead=false,loadError=null,readyPromise=null;
 const modelErrors=[];
 function borrow(model){
  const bin=pool.get(model);if(bin?.length)return bin.pop();
  const avatar=model.instantiate(),tools=props.instantiate(),toolList=Object.values(tools);
  for(let i=0;i<toolList.length;i++){toolList[i].visible=false;avatar.wrapper.add(toolList[i]);}
  return {...avatar,tools,toolList,socialRig:makeSocialRig(T,avatar.pivot),standRig:makeStandRig(T,avatar,model.walk),rig:null};
 }
 function free(slot){
  slot.fade.reset();
  if(!slot.avatar)return;const av=slot.avatar;
  av.socialRig.restore();av.standRig.restore();av.action.stop();av.rig?.reset();
  for(let i=0;i<av.toolList.length;i++)av.toolList[i].visible=false;
  av.wrapper.removeFromParent();av.wrapper.visible=false;
  const bin=pool.get(slot.model)||[];pool.set(slot.model,bin);
  if(bin.length<2)bin.push(av);else av.clear();slot.avatar=null;
 }
 function prepareModel(){
  if(readyPromise)return readyPromise;
  readyPromise=(loadStudent?loadStudent():prepareStudentModel(T,modelUrl)).then(t=>{
   if(dead){t.dispose();return;}template=t;templates.set(0,t);
   for(let i=0;i<limit;i++){
    const shadow=new T.Mesh(plane,new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false,color:0x15191c,opacity:.6,polygonOffset:true,polygonOffsetFactor:-1}));
    shadow.rotation.x=-Math.PI/2;shadow.scale.set(.75,.66,1);shadow.visible=false;people.add(shadow);
    slots.push({shadow,fade:studentFade(),avatar:null,model:null,idx:-1,yaw:0,poseAt:-Infinity});
   }
   loadState='ready';
   // Yuri can already play. Let a frame paint between the larger decodes.
   return loadVariants(variants,t,templates,modelErrors,()=>dead,(url,ref)=>prepareStudentModel(T,url,ref));
  }).catch(e=>{loadState='error';loadError=String(e?.message??e);console.error('Campus student GLB:',e);});
  return readyPromise;
 }
 const ready=deferModel?null:prepareModel();
 let serial=0;
 for(const {name,points,count,route} of preparedRoutes??buildNow(prepareCampusLifeRoutes(mover))){
  valid.push({name,length:route.length});
  const walkers=lite?Math.min(count,2):count+(route.length>=20?1:0);
  for(let j=0;j<walkers;j++){
   const idx=serial++,h=1.59+(idx%5)*.035,speed=1.02+(idx%7)*.072;
   // Pairs share a pace and keep a short stagger along the same verified path.
   const companion=j===1&&/east footway|east promenade|Block C walkway|East Campus gate/.test(name);
   const phase=companion?samples[idx-1].clock-1.15/samples[idx-1].speed:route.length/speed*(j+.45)/walkers+(j%2?route.length/speed+1.8:0)+idx*.83;
   // One student on the actual South Court through-route pauses beside bay 3
   // before continuing past the shelter. Do not invent a path into a vehicle.
   const stop=name==='South court bus stops'&&j===0
    ?{kind:'wait',label:'South court · waiting en route',s:Math.min(route.length,79.56-points[0][1]),duration:17.5,heading:-Math.PI/2}:null;
   samples.push({idx,h,route,location:name,clock:phase,speed:companion?samples[idx-1].speed:speed,stop});
  }
 }
 const stations=[...locateActivityStations(T,scene,mover),...locateYumQueues(mover)];
 const staff=installYumStaff(T,people,mover,lite,reduce);
 for(const place of stations){const idx=serial++;samples.push({idx,h:1.61+(idx%4)*.025,place});}
 const storyActor=samples.find(a=>a.place?.kind==='read'),dateSeat=samples.find(a=>a.place?.kind==='eat');
 let storyState={enabled:false,phase:'library'};
 const birds=makeBirds(T,root,lite);
 const social=makeStudentSocial(reduce),view=new T.Vector3();
 let previousAt=null,visibleCount=0,crowd=0,enabled=true,visibleIds=[],visibleActors=[];
 const radius=lite?35:48,candidates=[],selectedIds=new Set(),visibleSet=new Set();
 let cachedHour=Symbol('uncomputed schedule');
 function tick(t,dt,p,camera,era,options={}){
  const socialOn=enabled&&era<.45&&options.interactionAllowed!==false;
  if(!socialOn)social.reset();
  if(!enabled){staff.tick(t,p,era,options.hour,false);visibleCount=crowd=0;visibleIds=[];visibleActors=[];visibleSet.clear();return 0;}
  const fade=1-smooth((era-.05)/.5);people.visible=fade>.5;if(!people.visible)social.reset();visibleCount=0;crowd=0;
  const elapsed=previousAt===null?0:Math.min(.055,Math.max(0,dt));previousAt=t;
  candidates.length=0;
  const activeId=social.active();
  if(people.visible&&!Object.is(options.hour,cachedHour)){
   // Density is deterministic per actor and KL time. It only changes when the
   // selected hour does, not when the camera or walking rig moves.
   cachedHour=options.hour;
   for(const a of samples)a.scheduled=a.place?.kind==='queue'?yumQueueScheduled(cachedHour,a.place):onCampus(cachedHour,a.idx,a.location??a.place?.kind);
  }
  if(people.visible)for(const a of samples){
   // Keep a conversation or quest available even outside class hours.
   if(!(storyState.enabled&&a===storyActor)&&activeId!==a.idx&&!a.scheduled)continue;
   if(a.place){
    const atDate=storyState.enabled&&!!storyActor&&!!dateSeat&&['lunch','complete'].includes(storyState.phase);
    if(atDate&&a===dateSeat)continue;
    const pos=atDate&&a===storyActor?dateSeat.place:a.place,d=Math.hypot(pos.x-p.x,pos.z-p.z),sep=Math.abs(pos.y-p.y);
    // Queue occupancy is admitted only when there is room for the player. A guide
    // jump or opening-hours change must not instantiate a body over their feet.
    if(pos.kind==='queue'&&!yumQueueMayDraw(d,sep,visibleSet.has(a.idx)))continue;
    if(sep<2.5)crowd+=Math.max(0,1-d/12);
    if(studentProximity(d,sep,radius))candidates.push({a,pos,d,sep,moving:false,pace:0,heading:pos.heading,station:pos});
    continue;
   }
   if(activeId!==a.idx&&!a.yieldFeet&&!lifeRouteMayBeNear(a.route.bounds,p,radius)){
    // Such an actor cannot add to the 12m crowd or enter the render pool,
    // yielding radius, or talk range. Advance the *same* route clock so
    // arriving/teleporting into that district reveals the correct exact pose.
    // A sidestep or active conversation is never culled by this shortcut.
    if(a.departing)a.departing=false;
    a.clock+=elapsed;
    continue;
   }
   let state=stopOnWalk(a.route.length,a.clock,a.speed,a.stop,lifeRouteClock),pos=sampleLifeRoute(a.route,state.s);
   let d=Math.hypot(pos.x-p.x,pos.z-p.z),sep=Math.abs(pos.y-p.y);
   let moving=state.moving,pace=a.speed,heading=directionYaw(pos.dx,pos.dz,state.dir);
   const routeNear=d<YIELD_NEAR&&sep<1.3;
   // Once farewells are exchanged, depart if the actual aisle ahead is free.
   // If the player still occupies that line, wait rather than walking through them.
   if(a.departing&&d>YIELD_CLEAR)a.departing=false;
   let leave=false;
   if(a.departing&&routeNear){
    const next=sampleLifeRoute(a.route,state.s+state.dir*.64);
    leave=Math.min(d,Math.hypot(next.x-p.x,next.z-p.z))>.94;
   }
   const near=routeNear&&!leave;
   if(activeId===a.idx){
    // Pause the exact route clock and keep the current support-checked sidestep.
    if(a.yieldFeet)pos={...pos,x:a.yieldFeet.x,y:a.yieldFeet.y,z:a.yieldFeet.z};
    moving=false;pace=0;
   }else if(near||a.yieldFeet){
    if(!a.yieldFeet){
     const start={x:pos.x,z:pos.z,y:pos.y,bodyHeight:1.76};
     if(mover.place(start,{x:pos.x,z:pos.z,y:pos.y}))a.yieldFeet=start;
    }
    moving=false;
    if(a.yieldFeet){
     const before=a.yieldFeet,close=d<YIELD_CLEAR&&sep<1.3&&!leave;
     const recovered=close?null:rejoinYield(mover,before,pos,elapsed);
     const next=close?chooseYieldStep(mover,before,pos,p,elapsed):recovered.feet;
     const dx=next.x-before.x,dz=next.z-before.z;
     pace=Math.hypot(dx,dz)/Math.max(elapsed,.001);
     moving=pace>.035;if(moving)heading=directionYaw(dx,dz);
     a.yieldFeet=recovered?.complete?null:next;
     if(a.yieldFeet)pos={...pos,x:next.x,y:next.y,z:next.z};
    }
   }else{
    a.clock+=elapsed;state=stopOnWalk(a.route.length,a.clock,a.speed,a.stop,lifeRouteClock);pos=sampleLifeRoute(a.route,state.s);moving=state.moving;
    heading=directionYaw(pos.dx,pos.dz,state.dir);
   }
   d=Math.hypot(pos.x-p.x,pos.z-p.z);sep=Math.abs(pos.y-p.y);
   if(sep<2.5)crowd+=Math.max(0,1-d/12);
   if(!studentProximity(d,sep,radius))continue;
   candidates.push({a,pos,state,d,sep,moving,pace,heading:state.activity&&!moving?state.activity.heading:heading,station:!moving&&state.activity?state.activity:null});
  }
  // Keep an incumbent through small distance changes at the pool boundary.
  for(const c of candidates)c.rank=c.d-(visibleSet.has(c.a.idx)?Math.min(c.d*.15,2):0);
  candidates.sort((a,b)=>a.rank-b.rank);
  const take=Math.min(candidates.length,slots.length);
  passStudents(candidates,take,mover,p,elapsed,activeId);
  selectedIds.clear();for(let k=0;k<take;k++)selectedIds.add(candidates[k].a.idx);
  for(const slot of slots)if(!selectedIds.has(slot.idx)){slot.fade.reset();if(slot.avatar)slot.avatar.wrapper.visible=false;slot.shadow.visible=false;slot.idx=-1;}
  visibleIds=[];visibleActors=[];visibleSet.clear();
  for(let k=0;k<take;k++){
   const {a,pos,d,moving,pace,heading,sep,station}=candidates[k];
   const activity=station||a.place;
   const requested=(a.place&&a.place.kind!=='queue')||a.stop?0:a.idx%variants.length;
   // Do not exchange one person's outfit in the middle of a conversation.
   if(d>12||!slots.some(slot=>slot.idx===a.idx))
    a.variant=templates.has(requested)?requested:0;
   const variant=a.variant??0,model=templates.get(variant)||template;
   const slot=slots.find(x=>x.idx===a.idx)||slots.find(x=>x.idx===-1&&x.model===model)||slots.find(x=>x.idx===-1);if(!slot||!model)continue;
   const fresh=slot.idx!==a.idx||slot.model!==model||slot.kind!==activity?.kind;slot.idx=a.idx;slot.kind=activity?.kind;
   if(slot.model!==model){free(slot);slot.model=model;slot.avatar=borrow(model);people.add(slot.avatar.wrapper);}
   const av=slot.avatar,s=a.h/model.originalHeight;
   av.setDistance?.(d,lite);
   if(fresh)slot.fade.reset();
   if(fresh&&model===template)wardrobe.dress(av.pivot,activity?.kind==='queue'?activity:null);
   av.socialRig.restore();av.standRig.restore();
   const attention=social.state(a.idx,t),engaged=attention.talking||attention.surprised;
   const toward=Math.atan2(p.x-pos.x,p.z-pos.z),seated=activity?.kind==='eat';
   const face=engaged&&!seated?toward:heading;
   let action=a.yieldFeet?'giving way':moving?'walking':'pausing';
   slot.yaw=fresh?face:easeTurn(slot.yaw,face,elapsed);
   av.wrapper.rotation.y=slot.yaw;av.wrapper.scale.setScalar(s);av.wrapper.position.set(pos.x,pos.y+(a.place?0:.025),pos.z);
   slot.shadow.position.set(pos.x,pos.y+.029,pos.z);slot.shadow.material.opacity=.59;
   if(fresh){av.socialRig.restore();av.standRig.restore();av.action.stop();av.rig?.reset();for(let j=0;j<av.toolList.length;j++)av.toolList[j].visible=false;slot.poseAt=-Infinity;slot.standWeight=0;slot.travel=0;}
   // Walking students need no activity IK setup. Capture the rest pose
   // only on first use, after the mixer and social overlays have stopped.
   if(activity&&model===template&&!av.rig)av.rig=makeActivityRig(T,av);
   const posing=activity&&av.rig?.usable;
   let sampled=false;
   if(posing){
    const beat=activity.kind==='queue'?yumQueueBeat(activity,t,reduce):activityBeat(activity.kind,t,a.idx,reduce,d<YIELD_NEAR&&sep<1.3);action=beat.action;
    if(engaged){beat.lift=0;beat.look=0;} // lower spoon/book or pause gesture during exchange; remain in seat
    // Pose in measured joint space, at most 12 Hz. Walk mixer remains stopped;
    // static prop follows the bone and no new skeleton is allocated per actor.
    if(fresh||t-slot.poseAt>=(reduce?0.5:d>18?1/6:1/12)){
     beat.handPhase=reduce?0:t*1.67+a.idx*1.26;
     const tool=av.tools[activity.kind];av.rig.pose(activity,beat,tool);if(tool)tool.visible=true;slot.poseAt=t;sampled=true;
    }
   }else{
    if(fresh){av.action.reset().play();av.action.time=(a.idx*.137)%model.walk.duration;av.mixer.update(0);}
    if(moving&&!reduce)slot.travel+=pace*elapsed;
    if(fresh||engaged||t-slot.poseAt>=sampleInterval(d,lite)){
     if(slot.travel>0)av.mixer.update(slot.travel*model.walk.duration/(model.stride*s));
     slot.travel=0;slot.poseAt=t;
    }
    // Let both feet settle at path ends and between conversations.
    const rest=moving?0:1;
    if(activity?.kind==='queue')action=yumQueueBeat(activity,t,reduce).action;
    slot.standWeight=fresh?rest:rest+(slot.standWeight-rest)*Math.exp(-10*elapsed);
    av.standRig.apply(slot.standWeight,reduce||d>12?0:Math.sin(t*1.65+a.idx)*.012*slot.standWeight);
   }
   if(engaged){
    const look=socialLook(slot.yaw,toward);
    av.socialRig.apply(look,reduce?0:attention.flinch,reduce?0:attention.nod);
    action=attention.talking?'speaking with you':'startled';
   }else if(!activity&&attention.greeting){
    av.socialRig.apply(attention.glance,0,attention.greeting);
   }
   av.wrapper.cacheActivityPose?.(posing&&!engaged,sampled);
   if(options.following)slot.fade.update(av.wrapper,betweenPlayerAndEye(pos,p,camera),options.viewDt??dt,reduce);
   else slot.fade.reset();
   av.wrapper.visible=slot.shadow.visible=true;visibleCount++;visibleIds.push(a.idx);visibleSet.add(a.idx);
   visibleActors.push({id:a.idx,storyId:storyState.enabled&&a===storyActor?STORY_ID:undefined,storyAge:storyState.enabled&&a===storyActor?STORY_AGE:undefined,x:pos.x,y:pos.y,z:pos.z,distance:d,moving,yielding:!!a.yieldFeet,role:activity?.kind||'walk',action,location:activity?.label||a.location,heading:slot.yaw,standWeight:slot.standWeight||0,model:variants[templates.has(variant)?variant:0].label});
  }
  if(socialOn&&people.visible){
   camera.getWorldDirection(view);
   social.tick(t,visibleActors,p,view,options.playerEyeY??camera.position.y,mover.openSight||mover.open,options);
  }
  staff.tick(t,p,era,options.hour,enabled&&people.visible);
  birds.update(reduce?0:t,era,reduce);return crowd;
 }
 return {get ready(){return readyPromise??ready;},prepareModel,tick,
  nearbyWalkers(p){
   if(enabled&&people.visible)for(const a of visibleActors){
    if(a.role!=='queue'&&Math.abs(a.y-p.y)<1.2&&(p.x-a.x)**2+(p.z-a.z)**2<2.25)return visibleActors;
   }
   return null;
  },queueWalkStart(p){
   return enabled&&visibleActors.some(a=>a.role==='queue'&&Math.abs(a.y-p.y)<.75&&Math.hypot(a.x-p.x,a.z-p.z)<3)?{...p}:null;
  },resolveQueueWalk(p,before){return resolveYumQueueStep(mover,p,before,visibleActors);},setStoryState(state){storyState=state||{enabled:false,phase:'library'};},socialTarget:social.target,beginTalk:social.begin,endTalk(){const id=social.active();if(id!=null&&samples[id])samples[id].departing=true;social.end();},talkingId:social.active,
  noteReply:id=>social.note(id),getReaction:social.getReaction,takeReaction:social.takeReaction,enable(on){enabled=!!on;root.visible=enabled;if(!enabled){staff.hide();social.reset();visibleCount=crowd=0;visibleIds=[];visibleActors=[];}},stats:()=>({socialTargetId:social.target()?.id??null,talkingId:social.active(),reactionCount:social.count(),lastReaction:social.getReaction(),routes:valid,students:samples.length,visible:visibleCount,birds:birds.count,crowd,peopleVisible:enabled&&people.visible,enabled,model:loadState,modelError:loadError,modelErrors,modelsReady:[...templates.keys()].map(i=>variants[i].label),activityStations:stations,foodService:staff.stats(),animatedSlots:slots.length,visibleIds,visibleActors}),dispose(){dead=true;scene.remove(root);for(const s of slots){free(s);s.fade.dispose();s.shadow.material.dispose();}for(const bin of pool.values())for(const av of bin)av.clear();wardrobe.dispose();for(const m of templates.values())m.dispose();props.dispose();staff.dispose();shadowTex.dispose();plane.dispose();birds.dispose();}};
}
