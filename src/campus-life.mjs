import {classmates,featuredWalker,updateClassmate} from './life-classmates.mjs';
import {densityAt,onCampus} from './student-flow.mjs';
import {STORY_ID,STORY_AGE} from './campus-story.mjs';
import {makeStudentSocial,makeSocialRig,makeStandRig,socialLook,glance} from './life-student-social.mjs';
import {chooseYieldStep,rejoinYield,studentProximity,YIELD_NEAR,YIELD_CLEAR} from './life-student-yield.mjs';
import {installDiners,tableGroups} from './block-l/table-life.mjs';
import {diningFurniture,locateActivityStations,stopOnWalk,makeActivityProps} from './life-student-activities.mjs';
import {prepareStudentModel,directionYaw,easeTurn,makeLunchWardrobe,patchStudentSkeletons} from './life-student-model.mjs';
import {buildNow} from './build-stages.mjs';
import {locateYumQueues,yumQueueScheduled,yumQueueMayDraw,installYumStaff,resolveYumQueueStep} from './block-l/service-life.mjs';
import {makeBirds} from './life-birds.mjs';
import {studentPose} from './life-pose.mjs';
import {lifeRouteMayBeNear,lifeRouteClock,prepareCampusLifeRoutes,sampleLifeRoute,smooth} from './life-routes.mjs';
export * from './life-routes.mjs';
export function installCampusLife(T,scene,{mover,lite,reduce,modelUrl,modelUrls=[],loadStudent,preparedRoutes,deferModel=false,canWarm}){
 const root=new T.Group();root.name='Living campus · independent ambient scene';scene.add(root);
 const people=new T.Group();people.name='Present-era 3D students';root.add(people);
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=64;const c=shadowCanvas.getContext('2d'),g=c.createRadialGradient(32,32,1,32,32,32);g.addColorStop(0,'rgba(5,10,12,.44)');g.addColorStop(.45,'rgba(5,10,12,.22)');g.addColorStop(1,'rgba(5,10,12,0)');c.fillStyle=g;c.fillRect(0,0,64,64);
 const shadowTex=new T.CanvasTexture(shadowCanvas),plane=new T.PlaneGeometry(1,1),samples=[],valid=[];
 const slots=[],limit=lite?6:10,props=makeActivityProps(T),pool=new Map(),templates=new Map();
 const wardrobe=makeLunchWardrobe(),peers=classmates();
 const variants=[{url:modelUrl,label:'Yuri'},...modelUrls.map(m=>typeof m==='string'?{url:m,label:'Student'}:m)
  .filter((m,i,list)=>m?.url&&m.url!==modelUrl&&list.findIndex(v=>v?.url===m.url)===i)];
 let template=null,loadState='loading',dead=false,loadError=null,readyPromise=null;
 const modelErrors=[];
 function createAvatar(model){
  if(model===peers)return peers.instantiate();
  const avatar=model.instantiate(),tools=props.instantiate(),toolList=Object.values(tools);
  const skelCtrl=avatar.skelCtrl??patchStudentSkeletons(avatar.pivot);
  const skinnedMeshes=[];avatar.pivot.traverse(o=>{if(o.isSkinnedMesh)skinnedMeshes.push(o);});
  for(let i=0;i<toolList.length;i++){toolList[i].visible=false;avatar.wrapper.add(toolList[i]);}
  return {...avatar,tools,toolList,skelCtrl,skinnedMeshes,castOn:false,socialRig:makeSocialRig(T,avatar.pivot),standRig:makeStandRig(T,avatar,model.walk,model===template),rig:null};
 }
 function borrow(model){return pool.get(model)?.pop()??createAvatar(model);}
 function free(slot){
  if(!slot.avatar)return;const av=slot.avatar;
  if(!av.peer){
   av.socialRig.restore();av.standRig.restore();av.action.stop();av.rig?.reset();
   for(const tool of av.toolList)tool.visible=false;
  }
  av.wrapper.removeFromParent();av.wrapper.visible=false;
  const bin=pool.get(slot.model)||[];pool.set(slot.model,bin);
  if(bin.length<limit)bin.push(av);else av.clear();slot.avatar=null;
 }
 function prepareModel(){
  if(readyPromise)return readyPromise;
  readyPromise=(loadStudent?loadStudent():prepareStudentModel(T,modelUrl)).then(t=>{
   if(dead){t.dispose();return;}template=t;templates.set(0,t);
   for(let i=0;i<limit;i++){
    const shadow=new T.Mesh(plane,new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false,color:0x15191c,opacity:.6,polygonOffset:true,polygonOffsetFactor:-1}));
    shadow.rotation.x=-Math.PI/2;shadow.scale.set(.75,.66,1);shadow.visible=false;people.add(shadow);
    slots.push({shadow,avatar:null,model:null,idx:-1,yaw:0,poseAt:-Infinity});
   }
   loadState='ready';
   return Promise.all(variants.slice(1).map((variant,k)=>prepareStudentModel(T,variant.url,t).then(ex=>{
    if(dead)ex.dispose();else templates.set(k+1,ex);
   }).catch(e=>modelErrors.push({label:variant.label,error:String(e?.message??e)}))));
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
   const phase=route.length/speed*(j+.45)/walkers+(j%2?route.length/speed+1.8:0)+idx*.83;
   // One student on the actual South Court through-route pauses beside bay 3
   // before continuing past the shelter. Do not invent a path into a vehicle.
   const stop=name==='South court bus stops'&&j===0
    ?{kind:'wait',label:'South court · waiting en route',s:Math.min(route.length,79.56-points[0][1]),duration:17.5,heading:-Math.PI/2}:null;
   samples.push({idx,h,route,featured:featuredWalker(name,j),location:name,clock:phase,speed,stop});
  }
 }
 const furniture=diningFurniture(T,scene);
 const activities=locateActivityStations(T,scene,mover,furniture);
 const lunch=activities.find(p=>p.kind==='eat');
 const stations=[...activities.filter(p=>p.kind!=='eat'||p===lunch),...locateYumQueues(mover)];
 const seats=tableGroups(furniture,activities);
 for(const p of activities)if(p.kind==='eat'&&p!==lunch){
  seats.push({task:'lunch',meal:p.tray,x:p.x,y:p.y,z:p.z,side:p.z>p.tray.z?1:-1});
 }
 const diners=installDiners(T,people,seats,reduce);
 const staff=installYumStaff(T,people,mover,lite,reduce);
 for(const place of stations){const idx=serial++;samples.push({idx,h:1.61+(idx%4)*.025,place});}
 const storyActor=samples.find(a=>a.place?.kind==='read'),dateSeat=samples.find(a=>a.place?.kind==='eat');
 let storyState={enabled:false,phase:'library'};
 const birds=makeBirds(T,root,lite);
 const social=makeStudentSocial(),view=new T.Vector3();
 let previousAt=null,visibleCount=0,crowd=0,enabled=true,visibleIds=[],visibleActors=[];
 const radius=lite?35:48,candidates=[],selectedIds=new Set(),visibleSet=new Set();
 let cachedHour=Symbol('uncomputed schedule');
 const frustum=new T.Frustum(),projScreen=new T.Matrix4(),tmpSphere=new T.Sphere(),tmpCenter=new T.Vector3();
 // Three more students can enter range in the last few metres of the Gate 1
 // sprint. Prepare one detached rig at a time during genuine browser idle
 // periods. Empty slots and the existing pool share the same ten-rig cap.
 const idleRigs=canWarm&&!lite&&variants.length===1&&typeof globalThis.requestIdleCallback==='function';
 let warmRequest=null,nextWarm=.3,quiet=false,warmed=0;
 function needsRig(){
  if(!enabled||reduce||!quiet||visibleCount<2||!Number.isFinite(cachedHour)||densityAt(cachedHour)<.5)return false;
  let allocated=pool.get(peers)?.length??0;
  for(const slot of slots)if(slot.avatar)allocated++;
  return allocated<Math.min(limit,visibleCount+3);
 }
 function warmOne(deadline){
  warmRequest=null;
  if(dead||document.hidden||!needsRig()||!canWarm()||deadline.timeRemaining()<8)return;
  const bin=pool.get(peers)??[];
  bin.push(createAvatar(peers));pool.set(peers,bin);warmed++;
 }
 function tick(t,dt,p,camera,era,options={}){
  reduce=options.reduce??reduce;
  const socialOn=enabled&&era<.45&&options.interactionAllowed!==false;
  if(!socialOn)social.reset();
  if(!enabled){staff.tick(t,p,era,options.hour,false);visibleCount=crowd=0;visibleIds=[];visibleActors=[];visibleSet.clear();return 0;}
  const fade=1-smooth((era-.05)/.5);people.visible=fade>.5;if(!people.visible)social.reset();visibleCount=0;crowd=0;
  const elapsed=previousAt===null?0:Math.min(.055,Math.max(0,dt));previousAt=t;
  const stride=options.hour===8?1.22:1;
  candidates.length=0;
  const activeId=social.active();
  if(people.visible&&!Object.is(options.hour,cachedHour)){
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
    // Advance offscreen routes without interrupting conversations or sidesteps.
    if(a.departing)a.departing=false;
    a.clock+=elapsed*stride;
    continue;
   }
   let state=stopOnWalk(a.route.length,a.clock,a.speed,a.stop,lifeRouteClock),pos=sampleLifeRoute(a.route,state.s);
   let d=Math.hypot(pos.x-p.x,pos.z-p.z),sep=Math.abs(pos.y-p.y);
   let moving=state.moving,pace=a.speed*stride,heading=directionYaw(pos.dx,pos.dz,state.dir);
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
    a.clock+=elapsed*stride;state=stopOnWalk(a.route.length,a.clock,a.speed,a.stop,lifeRouteClock);pos=sampleLifeRoute(a.route,state.s);moving=state.moving;
    heading=directionYaw(pos.dx,pos.dz,state.dir);
   }
   d=Math.hypot(pos.x-p.x,pos.z-p.z);sep=Math.abs(pos.y-p.y);
   if(sep<2.5)crowd+=Math.max(0,1-d/12);
   if(!studentProximity(d,sep,radius))continue;
   candidates.push({a,pos,state,d,sep,moving,pace,heading:state.activity&&!moving?state.activity.heading:heading,station:!moving&&state.activity?state.activity:null});
  }
  candidates.sort((a,b)=>a.d-b.d);
  const take=Math.min(candidates.length,slots.length);
  selectedIds.clear();for(let k=0;k<take;k++)selectedIds.add(candidates[k].a.idx);
  for(const slot of slots)if(!selectedIds.has(slot.idx)){if(slot.avatar)slot.avatar.wrapper.visible=false;slot.shadow.visible=false;slot.idx=-1;}
  if(camera?.projectionMatrix&&camera?.matrixWorldInverse){
   projScreen.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
   frustum.setFromProjectionMatrix(projScreen);
  }
  const hasFrustum=!!(camera?.projectionMatrix&&camera?.matrixWorldInverse);
  let boneBudget=lite?1:2; // Stagger expensive activity IK only.
  visibleIds=[];visibleActors=[];visibleSet.clear();
  for(let k=0;k<take;k++){
   const {a,pos,d,moving,pace,heading,sep,station}=candidates[k];
   const activity=station||a.place;
   const featured=a.featured||a.stop||a.place?.kind==='read'||a===dateSeat||(a.place?.kind==='queue'&&a.place.stall===1&&a.place.position===0);
   const variant=featured?0:a.idx%variants.length;
   const model=featured?template:(variant&&templates.get(variant))||peers;
   const slot=slots.find(x=>x.idx===a.idx)||slots.find(x=>x.idx===-1&&x.model===model)||slots.find(x=>x.idx===-1);if(!slot||!model)continue;
   const fresh=slot.idx!==a.idx||slot.model!==model||slot.kind!==activity?.kind;slot.idx=a.idx;slot.kind=activity?.kind;
   if(slot.model!==model){free(slot);slot.model=model;slot.avatar=borrow(model);people.add(slot.avatar.wrapper);}
   const av=slot.avatar,s=a.h/model.originalHeight;
   if(fresh&&model===template)wardrobe.dress(av.pivot,activity?.kind==='queue'?activity:null);
   if(!av.peer){av.socialRig.restore();av.standRig.restore();}
   const attention=social.state(a.idx,t),engaged=attention.talking||attention.surprised;
   const toward=Math.atan2(p.x-pos.x,p.z-pos.z),seated=activity?.kind==='eat';
   const face=engaged&&!seated?toward:heading;
   let action=a.yieldFeet?'giving way':moving?'walking':'pausing';
   slot.yaw=fresh?face:easeTurn(slot.yaw,face,elapsed);
   const prevPosX=av.wrapper.position.x,prevPosY=av.wrapper.position.y,prevPosZ=av.wrapper.position.z,prevYaw=av.wrapper.rotation.y;
   const wy=pos.y+(av.peer||a.place ? 0 : .025*(1-(slot.standWeight||0)));
   const moved=Math.abs(pos.x-prevPosX)>1e-4||Math.abs(wy-prevPosY)>1e-4||Math.abs(pos.z-prevPosZ)>1e-4||Math.abs(slot.yaw-prevYaw)>1e-4;
   av.wrapper.rotation.y=slot.yaw;av.wrapper.scale.setScalar(s);av.wrapper.position.set(pos.x,wy,pos.z);
   slot.shadow.position.set(pos.x,pos.y+.029,pos.z);slot.shadow.material.opacity=.59;
   const inView=!hasFrustum||engaged||d<5||frustum.intersectsSphere(tmpSphere.set(tmpCenter.set(pos.x,wy+.85,pos.z),1.1));
   if(fresh)slot.gaze=slot.watch=slot.sightIn=0;
   const wasLooking=slot.gaze;
   const glanceYaw=glance(slot,a.idx,elapsed,pos,p,camera?.position?.y??p.y+1.6,
    mover.openSight||mover.open,slot.yaw,socialOn&&inView&&!reduce&&!activity&&!engaged);
   const look=engaged?socialLook(slot.yaw,toward):glanceYaw;
   if(av.peer){
    const label=updateClassmate(av.peer,slot,{activity,t,reduce,d,fresh,inView,elapsed,moving,pace,look});
    if(label)action=label;
   }else{
    let skelDirty=fresh||moved;
    if(fresh){av.action.stop();av.rig?.reset();for(let j=0;j<av.toolList.length;j++)av.toolList[j].visible=false;slot.poseAt=-Infinity;slot.standWeight=0;}
    if(d>20)av.castOn=false;
    if(!av.castOn)for(let j=0;j<av.skinnedMeshes.length;j++)if(av.skinnedMeshes[j].castShadow)av.skinnedMeshes[j].castShadow=false;
    const {posing,sampled,dirty,label}=studentPose(T,av,slot,model,template,
     {activity,t,reduce,d,a,sep,engaged,fresh,inView,budget:boneBudget,elapsed,moving,pace,s});
    if(dirty)skelDirty=true;
    if(sampled&&!fresh)boneBudget--;
    if(label)action=label;
    if(wasLooking)skelDirty=true;
    if(engaged||glanceYaw){
     av.socialRig.apply(look,reduce?0:attention.flinch,reduce?0:attention.nod);
     skelDirty=true;
    }
    if(skelDirty)av.skelCtrl?.markDirty();
    av.wrapper.cacheActivityPose?.(posing&&!engaged,sampled);
   }
   if(engaged)action=attention.talking?'speaking with you':'startled';
   av.wrapper.visible=slot.shadow.visible=true;visibleCount++;visibleIds.push(a.idx);visibleSet.add(a.idx);
   visibleActors.push({id:a.idx,storyId:storyState.enabled&&a===storyActor?STORY_ID:undefined,storyAge:storyState.enabled&&a===storyActor?STORY_AGE:undefined,x:pos.x,y:pos.y,z:pos.z,distance:d,moving,yielding:!!a.yieldFeet,role:activity?.kind||'walk',action,location:activity?.label||a.location,heading:slot.yaw,standWeight:slot.standWeight||0,model:av.peer?'Student':variants[variant].label});
  }
  if(socialOn&&people.visible){
   camera.getWorldDirection(view);
   social.tick(t,visibleActors,p,view,camera.position.y,mover.openSight||mover.open,options);
  }
  diners.tick(t,p,era,options.hour,enabled&&people.visible,reduce);
  staff.tick(t,p,era,options.hour,enabled&&people.visible,reduce);
  if(idleRigs&&warmed<3){
   quiet=socialOn&&people.visible&&!options.walking&&activeId==null;
   if(!quiet)nextWarm=t+.3;
   else if(t>=nextWarm&&warmRequest===null){
    nextWarm=t+.3;
    if(needsRig()&&canWarm())warmRequest=globalThis.requestIdleCallback(warmOne);
   }
  }
  birds.update(reduce?0:t,era,reduce);return crowd;
 }
 return {get ready(){return readyPromise??ready;},prepareModel,tick,queueWalkStart(p){
   return enabled&&visibleActors.some(a=>a.role==='queue'&&Math.abs(a.y-p.y)<.75&&Math.hypot(a.x-p.x,a.z-p.z)<3)?{...p}:null;
  },resolveQueueWalk(p,before){return resolveYumQueueStep(mover,p,before,visibleActors);},setStoryState(state){storyState=state||{enabled:false,phase:'library'};},socialTarget:social.target,beginTalk:social.begin,endTalk(){const id=social.active();if(id!=null&&samples[id])samples[id].departing=true;social.end();},talkingId:social.active,
  noteReply:id=>social.note(id),getReaction:social.getReaction,takeReaction:social.takeReaction,enable(on){enabled=!!on;root.visible=enabled;if(!enabled){staff.hide();social.reset();visibleCount=crowd=0;visibleIds=[];visibleActors=[];}},stats:()=>({socialTargetId:social.target()?.id??null,talkingId:social.active(),reactionCount:social.count(),lastReaction:social.getReaction(),routes:valid,students:samples.length,visible:visibleCount,birds:birds.count,crowd,peopleVisible:enabled&&people.visible,enabled,model:loadState,modelError:loadError,modelErrors,modelsReady:[...templates.keys()].map(i=>variants[i].label),activityStations:stations,foodService:staff.stats(),allocatedRigs:slots.filter(s=>s.avatar).length+[...pool.values()].reduce((count,bin)=>count+bin.length,0),animatedSlots:slots.length,visibleIds,visibleActors}),dispose(){dead=true;if(warmRequest!==null)globalThis.cancelIdleCallback?.(warmRequest);scene.remove(root);for(const s of slots){free(s);s.shadow.material.dispose();}for(const bin of pool.values())for(const av of bin)av.clear();wardrobe.dispose();for(const m of templates.values())m.dispose();props.dispose();diners.dispose();staff.dispose();shadowTex.dispose();plane.dispose();birds.dispose();}};
}
