import {approachFrame,roofStart} from './handoff.mjs';
import {gateEntranceYaw} from '../gate-alignment.mjs';
import {graph} from './path-data.mjs';
import {campusFrame,entranceFrame} from './framing.mjs';
import {campusProfile as ground} from '../campus-height.mjs';

import {clearStartupWarmup,prepareStartupView,drainGpu} from '../startup-view.mjs';
import {retryStartupPreparation,waitForStartupContext,waitForViewHandoff,STARTUP_FENCE_TIMEOUT_MS} from '../startup-readiness.mjs';
import {fitCanvas} from '../frame-budget.mjs';
import {fadeLabel} from './proof.mjs';
import {overviewFence} from './gpu-fence.mjs';
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const half=Math.tan(17*Math.PI/180);
export function makeCamera({T,root,renderer,model,plan,pins,reduce,software,choose,dismiss,rendered,failed=()=>{},progress=()=>{}}){
 const find=id=>root.querySelector('#oa-'+id);
 const stage=find('stage'),compass=find('compass'),mode=find('flat');
 const perspective=new T.PerspectiveCamera(34,1,.4,3000),ortho=new T.OrthographicCamera(-1,1,1,-1,.4,3000);
 const home=()=>campusFrame(innerWidth,innerHeight);
 const opening=()=>entranceFrame(innerWidth,innerHeight);
 let approaching=null,held=false;
 const primary=new Set(['gate-1','library','arena-roof','dtar','rimba','sa','hostel','gate-2','gate-3','gate-7']);
 let spot=null,atHome='opening',pose=opening(),camera=perspective,flat=false,active=false,frame=0,transition=null,selected=null;
 const v=new T.Vector3(),ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),0);
 const pointer=new T.Vector2(),pointerMap=new Map();
 const excluded=new Set();
 const captures=[];
 // Landmark height is static until the editor moves its anchor. A moving
 // camera previously evaluated the same terrain profile twice per pin.
 const heights=new WeakMap();
 function pinHeight(p){
  let value=heights.get(p);
  if(!value||value.x!==p.x||value.z!==p.z){
   value={x:p.x,z:p.z,y:ground(p.x,p.z)};heights.set(p,value);
  }
  return value.y;
 }
 let overlay=null,animate=null,refresh=0,lifeOnly=false;
 const gpu=overviewFence(()=>renderer.getContext(),software);
 let contextLost=false,fitPending=false,holdVersion=0,contextEpoch=0;
 let firstDrawRequired=true,firstDrawPending=null,mapGraphicsFailed=false,disposed=false;
 function project(x,z,height=.5){
  v.set(x,ground(x,z)+height,z).project(camera);
  return [(v.x+1)*innerWidth/2,(1-v.y)*innerHeight/2];
 }
 function opacity(p){
  const tier=p.kind==='gate'||['library','arena-roof','dtar','hostel','sa'].includes(p.arrival)?2:p.arrival?1:0;
  const distance=flat?pose.d:camera.position.distanceTo(v.set(p.x,pinHeight(p)+p.h,p.z));
  return p===selected?1:fadeLabel(distance*Math.min(1,innerWidth/innerHeight,810/pose.d),tier);
 }
 const priority=[...plan.places].sort((a,b)=>Number(/^gate-[123]$/.test(b.arrival))-Number(/^gate-[123]$/.test(a.arrival)));
 function arrange(){
  const w=innerWidth,h=innerHeight,narrow=w<680,head=root.querySelector('header').offsetHeight;
  const boxes=[[0,0,narrow?w-75:332,head+60],[w-86,0,w,head+92],[w-75,h-(narrow?264:245),w,h],
   [w/2-202,h-108,w/2+202,h]];
  const panel=find('panel');
  if(!panel.hidden){
   const rect=panel.getBoundingClientRect();
   boxes.push([rect.left,rect.top,rect.right,rect.bottom]);
  }
  const studioDock=find('owner-dock');
  if(studioDock&&!studioDock.hidden){const rect=studioDock.getBoundingClientRect();if(rect.width&&rect.height)boxes.push([rect.left,rect.top,rect.right,rect.bottom]);}
  const overlap=([l,t,r,b])=>boxes.some(([x,y,u,z])=>l<u&&r>x&&t<z&&b>y);
  const marker=find('here');
  marker.hidden=true;
  if(spot){
   v.set(spot.x,spot.y,spot.z).project(camera);
   const x=(v.x+1)*w/2,y=(1-v.y)*h/2;
   if(v.z<1&&v.z> -1){
    marker.style.left=x+'px';marker.style.top=y+'px';marker.hidden=false;
    boxes.push([x-15,y-15,x+15,y+15]);
   }
  }
  if(overlay?.hidePins){find('pins').hidden=true;marker.hidden=true;return;}
  find('pins').hidden=false;
  const ordered=selected?[selected,...priority.filter(p=>p!==selected)]:priority;
  const pad=pose.d<155?6:narrow?6:16;
  for(const p of ordered){
   const pin=pins.get(p);
   const landing=atHome==='opening';
   const hide=landing?!['gate-1','arena-roof','library','dtar','rimba'].includes(p.arrival):
    pose.d>195&&!primary.has(p.arrival);
   if((hide||selected&&pose.d<160)&&p!==selected||selected===p&&!p.detail&&panel.dataset.section==='place'&&!panel.hidden){
    pin.hidden=true;continue;
   }
   const alpha=opacity(p);
   if((pose.t<.36&&selected?.arrival==='gate-1'&&p!==selected&&!flat)||alpha<.23||excluded.has(p.kind)&&p!==selected){pin.hidden=true;continue;}
   v.set(p.x,pinHeight(p)+p.h,p.z).project(camera);
   const x=Math.round((v.x+1)*w/2),y=Math.round((1-v.y)*h/2);
   const width=p.width/2;
   const box=[x-width-pad,y-61-pad*.6,x+width+pad,y+6];
   if(x-width<5||x+width>w-5||y<head+64||y>h-12||v.z>1||v.z< -1||(p!==selected&&overlap(box))){pin.hidden=true;continue;}
   pin.style.opacity=alpha.toFixed(2);pin.inert=alpha<.38;
   pin.hidden=false;pin.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-100%)';
   pin.classList.toggle('oa-chosen',p===selected);
   boxes.push(box);
  }
 }
 function placeCamera(){
  const {x,z,d,a,t}=pose,aspect=innerWidth/innerHeight;
  const y=ground(x,z)+(pose.height??5);
  if(flat){
   camera=ortho;
   Object.assign(camera,{left:-d*half*aspect,right:d*half*aspect,top:d*half,bottom:-d*half});
   camera.position.set(x,y+d,z);camera.up.set(Math.sin(a),0,-Math.cos(a));
  }else{
   camera=perspective;camera.aspect=aspect;
   const r=d*Math.cos(t);camera.position.set(x+r*Math.sin(a),y+d*Math.sin(t),z+r*Math.cos(a));
  }
  camera.far=Math.max(3000,d+1000);camera.near=Math.max(.4,d/340);
  camera.lookAt(x,y,z);camera.updateProjectionMatrix();camera.updateMatrixWorld();
  // Push ambient haze behind the focal point. Keep the explicit mist preset intact.
  const clear=1-model.haze;
  model.scene.fog.near=d*(.52+.49*clear);
  model.scene.fog.far=Math.max(d*(1.31+.54*clear),d+78);
  if(model.night&&!flat&&model.haze<.9){
   model.scene.fog.near=Math.max(32,d*.85);
   model.scene.fog.far=Math.max(model.scene.fog.far,d+450-270*model.haze);
  }
  // When the horizon is in view, let the distant blocks fade behind
  // campus. Orthographic and mist views retain the map's distance budget.
  if(!flat&&t<.42&&model.haze<.6&&!model.night)
   model.scene.fog.far=Math.max(model.scene.fog.far,d+335-220*model.haze);
  model.boundary.resize(d,innerHeight);
 }
 function mapFenceFailed(){
  if(mapGraphicsFailed)return;
  mapGraphicsFailed=true;held=true;clearTimeout(refresh);
  if(frame)cancelAnimationFrame(frame);frame=0;
  for(const {reject} of captures.splice(0))reject(new Error('Map graphics did not complete'));
  console.warn('Map fence completion:',gpu.failure);
  failed('Map graphics did not complete. Reopen to retry.');
 }
 function frameAvailable(){
  if(software&&renderer.getContext().isContextLost?.())return false;
  if(gpu.ready())return true;
  if(gpu.failure)mapFenceFailed();else queueFrame();
  return false;
 }
 function draw(){
  if(!active||held||contextLost||firstDrawPending||mapGraphicsFailed)return false;
  if(!frameAvailable())return false;
  if(fitPending){fitPending=false;fit();}
  placeCamera();
  const {a}=pose;
  model.life?.(reduce?0:performance.now()/1000,camera);
  renderer.info.reset();renderer.render(model.scene,camera);
  // Only copy while this real draw's WebGL back buffer is valid. Folding
  // photos into a scheduled frame removes the old extra synchronous draw.
  if(captures.length){
   const savedCamera=camera.clone(),terrain=model.terrain;
   savedCamera.updateMatrixWorld();
   const point=(u,v)=>{
    const pick=new T.Raycaster();pick.setFromCamera(new T.Vector2(2*u-1,1-2*v),savedCamera);
    const p=pick.intersectObject(terrain)[0]?.point;
    return p?{x:p.x,z:p.z}:null;
   };
   const context={source:renderer.domElement,view:{mode:flat?'2D':'3D',...pose},point};
   for(const {call,resolve,reject} of captures.splice(0)){
    try{resolve(call(context));}catch(error){reject(error);}
   }
  }
  overlay?.afterDraw?.();
  if(!firstDrawRequired&&!gpu.submitted()){if(gpu.failure)mapFenceFailed();return false;}
  compass.style.transform='rotate('+a+'rad)';
  if(!approaching&&(!lifeOnly||overlay||transition)){arrange();overlay?.paint?.(project,pose);}
  lifeOnly=false;
  if(firstDrawRequired){
   const gl=renderer.getContext(),epoch=contextEpoch;
   // Holding the overview stops new draws, not the fence for commands it
   // already submitted. A cancelled approach must never abandon this queue.
   const invalid=()=>disposed||contextLost||contextEpoch!==epoch||renderer.getContext()!==gl;
   firstDrawPending=retryStartupPreparation(async()=>({ready:await drainGpu(gl,{stopped:invalid,timeoutMs:STARTUP_FENCE_TIMEOUT_MS}),reason:'map-render-fence'}),{stopped:invalid,onRetry:()=>progress('Still preparing the first map frame…')})
    .then(result=>{
     if(invalid())return false;
     if(!result.ready){held=true;mapGraphicsFailed=true;failed('Map graphics did not complete. Reopen to retry.');return false;}
     if(active&&!held){firstDrawRequired=false;rendered();}
     return true;
    }).catch(error=>{
     if(!invalid()){held=true;mapGraphicsFailed=true;console.warn('Map frame completion:',error);failed('Map graphics did not complete. Reopen to retry.');}
     return false;
    }).finally(()=>{firstDrawPending=null;if(active&&!held&&!contextLost&&!mapGraphicsFailed)schedule();});
  }else rendered();
  clearTimeout(refresh);
  if(!firstDrawPending&&!reduce&&!document.hidden&&!frame&&!approaching){
   refresh=setTimeout(()=>{if(!frame&&!document.hidden){schedule();lifeOnly=true;}},software?240:21);
  }
  return true;
 }
 function tick(now){
  frame=0;
  if(!active||held||contextLost||firstDrawPending||mapGraphicsFailed)return;
  // Consume the latest pointer pose only when the previous actual draw has
  // retired. A skipped frame advances neither export nor approach capture.
  if(!frameAvailable())return;
  if(animate?.(now,pose))schedule();
  if(transition){
   const {from,to,start,duration}=transition,u=clamp((now-start)/duration,0,1),f=u*u*(3-2*u);
   for(const k of Object.keys(to))pose[k]=from[k]+(to[k]-from[k])*f;
   if(u===1)transition=null;else schedule();
  }
  if(draw()&&approaching?.done&&!transition){
   const ready=approaching.done;approaching.done=null;ready();
  }
 }
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule();});
 function queueFrame(){if(!frame&&active&&!held&&!contextLost&&!mapGraphicsFailed)frame=requestAnimationFrame(tick);}
 function schedule(){lifeOnly=false;queueFrame();}
 function fly(to,duration=640){
  if(reduce||software){Object.assign(pose,to);transition=null;}
  else transition={from:{...pose},to,start:performance.now(),duration};
  schedule();
 }
 function focus(p){
  atHome=false;selected=p;
  // Keep the chosen roof clear of the left inspector and mobile sheet.
  const mobile=innerWidth<680,dx=mobile?0:-12,dz=mobile?-3:0;
  if(p.detail){
   // Keep the numbered roof or shelter in view above the mobile sheet.
   const sheet=mobile&&innerHeight>520,u=sheet?0:-11,v=sheet?5:0;
   fly({x:p.x+u*Math.cos(pose.a)+v*Math.sin(pose.a),z:p.z-u*Math.sin(pose.a)+v*Math.cos(pose.a),t:.91,d:78,height:p.h});
   return;
  }
  if(p.arrival==='gate-1'){
   const a=plan.gates[0].bearing-(mobile?0:.079),offset=mobile?0:-4;
   flatten(false);
   fly({x:p.x+offset*Math.cos(a),z:p.z-offset*Math.sin(a),a,t:mobile?.22:.155,d:mobile?51:37,height:mobile?1.85:2.95},760);
   return;
  }
  if(!flat&&(p.arrival==='gate-2'||p.arrival==='gate-3')){
   const a=p.arrival==='gate-3'?-1.04:.14,u=mobile?0:-6,v=mobile?6:0;
   fly({x:p.x+u*Math.cos(a)+v*Math.sin(a),z:p.z-u*Math.sin(a)+v*Math.cos(a),a,t:.57,d:mobile?73:55,height:2.5});
   return;
  }
  fly({t:p.arrival==='arena-roof'?.435:.55,height:p.arrival==='arena-roof'?13:5,x:p.x+dx*Math.cos(pose.a)+dz*Math.sin(pose.a),z:p.z-dx*Math.sin(pose.a)+dz*Math.cos(pose.a),d:p.arrival==='arena-roof'?183:133});
 }
 function pan(dx,dy){
  const scale=pose.d*half*2/innerHeight;
  const u=-dx*scale,v=-dy*scale/(flat?1:Math.max(.38,Math.sin(pose.t)));
  pose.x=clamp(pose.x+u*Math.cos(pose.a)+v*Math.sin(pose.a),-300,370);
  pose.z=clamp(pose.z-u*Math.sin(pose.a)+v*Math.cos(pose.a),-167,183);
 }
 function zoom(scale,px=innerWidth/2,py=innerHeight/2){
  atHome=false;transition=null;
  const d=clamp(pose.d*scale,27,Math.max(pose.d,home().d*1.23));
  pan((px-innerWidth/2)*(d/pose.d-1),(py-innerHeight/2)*(d/pose.d-1));
  if(pose.t<.58&&d>pose.d){
   const rise=Math.min(1,(d-pose.d)/Math.max(1,89-pose.d));
   pose.t+=(.63-pose.t)*rise;pose.height+=(5-pose.height)*rise;
  }
  pose.d=d;schedule();
 }
 function at(x,y,precise=false){
  pointer.set(x/innerWidth*2-1,1-y/innerHeight*2);
  ray.setFromCamera(pointer,camera);
  const p=precise?ray.intersectObject(model.terrain)[0]?.point:ray.ray.intersectPlane(plane,v);
  return p?{x:p.x,z:p.z}:null;
 }
 let moved=false,spread=0,rotate=false;
 const dist=()=>{const [a,b]=pointerMap.values();return Math.hypot(a.x-b.x,a.y-b.y);};
 stage.oncontextmenu=e=>e.preventDefault();
 stage.onpointerdown=e=>{
  if(e.target.closest('button')||overlay?.locked||approaching)return;
  atHome=false;transition=null;stage.setPointerCapture(e.pointerId);
  pointerMap.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY});
  if(pointerMap.size===2){spread=dist();moved=true;return;}
  moved=false;rotate=e.button===2||e.shiftKey;
 };
 stage.onpointermove=e=>{
  const old=pointerMap.get(e.pointerId);if(!old)return;
  const dx=e.clientX-old.x,dy=e.clientY-old.y;
  if(!moved&&Math.hypot(e.clientX-old.sx,e.clientY-old.sy)<4)return;
  moved=true;old.x=e.clientX;old.y=e.clientY;
  if(pointerMap.size===2){
   const length=dist();
   if(length>0&&spread>0)zoom(spread/length);spread=length;
  }else if(rotate){
   pose.a-=dx*.006;pose.t=clamp(pose.t+dy*.005,.065,1.45);
  }else pan(dx,dy);
  schedule();
 };
 stage.onpointerup=e=>{
  if(!pointerMap.delete(e.pointerId)||moved||rotate||pointerMap.size)return;
  const pt=at(e.clientX,e.clientY);
  if(overlay?.tap){overlay.tap(at(e.clientX,e.clientY,true));return;}
  if(pt){
   let hit=null,closest=Infinity;
   for(const p of plan.places){
    if(excluded.has(p.kind)||opacity(p)<.38)continue;
    v.set(p.x,pinHeight(p)+p.h*.55,p.z).project(camera);
    const dist=Math.hypot((v.x-pointer.x)*innerWidth/2,(v.y-pointer.y)*innerHeight/2);
    if(dist<closest&&dist<clamp(7900/pose.d,16,72)){closest=dist;hit=p;}
   }
   if(hit){choose(hit);return;}
  }
  dismiss();
 };
 stage.onlostpointercapture=stage.onpointercancel=e=>pointerMap.delete(e.pointerId);
 stage.addEventListener('wheel',e=>{e.preventDefault();if(overlay?.locked)return;zoom(Math.exp(clamp(e.deltaY*.0017,-.55,.55)),e.clientX,e.clientY);},{passive:false});
 stage.onkeydown=e=>{
  if(overlay?.locked||!e.key.startsWith('Arrow'))return;
  e.preventDefault();atHome=false;transition=null;
  pan(e.key==='ArrowLeft'?70:e.key==='ArrowRight'?-70:0,e.key==='ArrowUp'?70:e.key==='ArrowDown'?-70:0);
  schedule();
 };
 function flatten(value){flat=value;mode.textContent=flat?'3D':'2D';mode.title=flat?'Switch to 3D map':'Switch to 2D map';mode.setAttribute('aria-label',mode.title);}
 mode.onclick=()=>{atHome=false;flatten(!flat);fly({a:0},360);};
 compass.onclick=()=>{atHome=false;fly({a:pose.a-Math.atan2(Math.sin(pose.a),Math.cos(pose.a))},400);};
 find('plus').onclick=()=>zoom(.79);find('minus').onclick=()=>zoom(1.26);
 function fit(){
  const cap=software?.78:1.75;
  fitCanvas(renderer,innerWidth,innerHeight,Math.min(cap,Math.max(1,devicePixelRatio),Math.sqrt(3250000/(innerWidth*innerHeight))));
 }
 function resize(){
  if(!active||held)return;
  if(atHome){pose=atHome==='opening'?opening():home();transition=null;}
  // Resizing also reallocates the shared drawing buffer. On software avoid
  // forcing that work through while a previous draw is still outstanding.
  if(software)fitPending=true;else fit();
  schedule();
 }
 addEventListener('resize',resize);
 renderer.domElement.addEventListener('webglcontextlost',()=>{
  contextLost=true;contextEpoch++;firstDrawRequired=true;gpu.clear(true);clearTimeout(refresh);
  if(frame)cancelAnimationFrame(frame);
  frame=0;lifeOnly=false;
  for(const {reject} of captures.splice(0))reject(new Error('Graphics context lost before capture'));
 });
 renderer.domElement.addEventListener('webglcontextrestored',()=>{contextLost=false;clearStartupWarmup(renderer);gpu.clear(true);schedule();});
 addEventListener('pagehide',()=>{
  disposed=true;active=false;held=true;gpu.clear();clearTimeout(refresh);
  if(frame)cancelAnimationFrame(frame);
  frame=0;
  for(const {reject} of captures.splice(0))reject(new Error('Map page left before capture'));
 });
 return {
  async prepare(){
   placeCamera();
   const lost=()=>contextLost||renderer.getContext().isContextLost();
   return retryStartupPreparation(async()=>{
    try{return await prepareStartupView(T,renderer,model.scene,camera,false,{software,textures:model.startupTextures});}
    catch(error){console.warn('Map warm-up:',error);return {ready:false,reason:'preparation-exception'};}
   },{lost,waitForRestore:()=>waitForStartupContext(renderer.domElement,lost),onRetry:()=>progress('Still preparing map graphics. Retrying…')});
  },
  show(position){spot=position;active=true;held=false;firstDrawRequired=true;resize();},
  hold(){
   const version=++holdVersion,epoch=contextEpoch;
   held=true;clearTimeout(refresh);
   if(frame)cancelAnimationFrame(frame);
   frame=0;lifeOnly=false;
   for(const {reject} of captures.splice(0))reject(new Error('Map view left before capture'));
   // Do not release the shared renderer to the walking scene while this
   // overview's draw still owns its queue. The caller awaits this promise.
   const current=()=>held&&version===holdVersion&&contextEpoch===epoch&&!contextLost&&!renderer.getContext().isContextLost?.()&&!mapGraphicsFailed&&!disposed;
   return waitForViewHandoff(firstDrawPending,current,async()=>{
    const ready=await gpu.drain(current);
    if(!ready&&gpu.failure&&current())mapFenceFailed();
    return ready;
   }).catch(error=>{
    if(current()){mapGraphicsFailed=true;console.warn('Map handoff completion:',error);failed('Map graphics did not complete. Reopen to retry.');}
    return false;
   });
  },
  hide(){this.hold();active=false;transition=approaching=null;pointerMap.clear();},
  opening(){atHome='opening';selected=null;flatten(false);fly(opening());},
  home(){atHome=true;selected=null;flatten(false);fly(home());},
  approach(point,done,heading){
   const {arrival,x,z}=point;
   approaching={done,pose:{...pose},flat,atHome};
   atHome=false;flatten(false);
   // The first visit can start before the walking world exists. The route
   // graph already has the entrance location, in the same horizontal datum.
   const pad=graph.rows[graph.stops[arrival]];
   if(arrival==='resume')heading=point.yaw;
   else if(arrival==='gate-1')heading=gateEntranceYaw;
   else if(arrival==='arena-roof')heading=roofStart.yaw;
   else if(heading==null&&pad&&Math.hypot(pad[0]-x,pad[1]-z)>3)
    heading=Math.atan2(pad[0]-x,pad[1]-z);
   const target=approachFrame(pose,point,heading??pose.a);
   fly(target,pose.d>160?880:540);
  },
  cancelApproach(){
   if(mapGraphicsFailed)return;
   held=false;
   if(approaching){
    ({pose,atHome}=approaching);flatten(approaching.flat);
    transition=approaching=null;
   }
   resize();
  },
  clear(){if(selected?.arrival==='gate-1'&&pose.t<.5)fly({d:106,t:.73,height:5});selected=null;schedule();},focus,excluded,schedule,draw,
  locate(x,z){atHome=false;flatten(false);fly({x,z,d:166,height:5,t:.75});},
  snapshot(){draw();return {mode:flat?'2D':'3D',...pose};},
  capture(call){
   if(!active||held||contextLost)return Promise.reject(new Error('Map view not active'));
   return new Promise((resolve,reject)=>{captures.push({call,resolve,reject});schedule();});
  },
  overlay(tool){overlay=tool;schedule();},
  animation(fn){animate=fn;transition=null;atHome=false;schedule();},
  view(changes,top=false){flatten(top);atHome=false;transition=null;Object.assign(pose,{height:5},changes);schedule();},
  pose:()=>({...pose,flat}),project,
  frame(points,top=true,maxDistance=1910){
   const xs=points.map(p=>p[0]),zs=points.map(p=>p[1]);
   const l=Math.min(...xs),r=Math.max(...xs),u=Math.min(...zs),b=Math.max(...zs);
   const mobile=innerWidth<680;
   const left=mobile?24:Math.min(374,innerWidth*.38),right=82;
   const bottom=mobile?innerHeight*.44+67:133,head=145;
   const scale=Math.max((r-l+24)/Math.max(120,innerWidth-left-right),(b-u+28)/Math.max(88,innerHeight-bottom-head));
   this.view({x:(l+r)/2-(left-right)*scale/2,z:(u+b)/2-(head-bottom)*scale/2,d:clamp(scale*innerHeight/(2*half),119,maxDistance),a:0},top);
  },
  point:(u,v)=>at(u*innerWidth,v*innerHeight,true)
 };
}
