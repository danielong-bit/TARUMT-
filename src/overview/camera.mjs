import {bindCameraInput} from './camera-input.mjs';
import {cameraLabels} from './camera-labels.mjs';
import {approachProgress,diveDuration,diveLens,diveTarget,overviewFov,placeCamera} from './camera-pose.mjs';
import {roofStart} from './handoff.mjs';
import {gateEntranceYaw} from '../gate-alignment.mjs';
import {graph} from './path-data.mjs';
import {campusFrame,entranceFrame} from './framing.mjs';
import {campusProfile as ground} from '../campus-height.mjs';
import {clearStartupWarmup,prepareStartupView,drainGpu} from '../startup-view.mjs';
import {retryStartupPreparation,waitForStartupContext,waitForViewHandoff,STARTUP_FENCE_TIMEOUT_MS} from '../startup-readiness.mjs';
import {overviewRatio} from '../smooth.mjs';
import {fitCanvas} from '../frame-budget.mjs';
import {overviewFence} from './gpu-fence.mjs';
import {bindTimeline} from './timeline-ui.mjs';

const clamp=(n,a,b)=>Math.min(b,Math.max(a,n)),half=Math.tan(17*Math.PI/180);

export function makeCamera({T,root,renderer,model,plan,pins,reduce=false,motion={reduceMotion:reduce},smooth,software,touch=false,choose,dismiss,rendered,failed=()=>{},progress=()=>{}}){
 const find=id=>root.querySelector('#oa-'+id),stage=find('stage'),compass=find('compass'),mode=find('flat'),header=root.querySelector('header');
 const panelEl=find('panel'),studioDockEl=find('owner-dock'),pinsEl=find('pins'),markerEl=find('here');
 const perspective=new T.PerspectiveCamera(34,1,.4,3000),ortho=new T.OrthographicCamera(-1,1,1,-1,.4,3000);
 let homeWidth,homeHeight,homePose;
 function home(){
  // The fence and terrain do not move. Wheel and pinch events can arrive
  // several times per frame, so fit the full perimeter once per viewport.
  if(homeWidth!==innerWidth||homeHeight!==innerHeight){
   homeWidth=innerWidth;homeHeight=innerHeight;homePose=campusFrame(homeWidth,homeHeight);
  }
  return homePose;
 }
 const opening=()=>entranceFrame(innerWidth,innerHeight);
 let approaching=null,held=false,spot=null,atHome='opening',pose=opening(),camera=perspective,flat=false,active=false,frame=0,transition=null,selected=null;
 let overlay=null,animate=null,lifeOnly=false,contextLost=false,fitPending=false,holdVersion=0,contextEpoch=0;
 let firstDrawRequired=true,firstDrawPending=null,mapGraphicsFailed=false,disposed=false;
 let interacting=false,settleTimer=0,appliedRatio=0,lastCompassA=NaN,layoutDirty=true,headH=0,panelBox=null,dockBox=null;
 const v=new T.Vector3(),ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),0),pointer=new T.Vector2();
 const pointerMap=new Map(),excluded=new Set(),captures=[];
 const readBox=el=>{if(!el||el.hidden)return null;const r=el.getBoundingClientRect?.();return r&&r.width&&r.height?[r.left,r.top,r.right,r.bottom]:null;};
 const syncLayout=()=>{headH=header?.offsetHeight??0;panelBox=readBox(panelEl);dockBox=readBox(studioDockEl);layoutDirty=false;};
 let layoutFrame=0;
 function markLayout(){
  // Panel and label changes never invalidate the WebGL buffer. Reposition
  // them even while the software renderer waits on an earlier GPU fence.
  layoutDirty=true;
  if(layoutFrame||!active||held||contextLost||firstDrawRequired||approaching||frame&&!software)return;
  layoutFrame=requestAnimationFrame(()=>{
   layoutFrame=0;
   if(layoutDirty&&active&&!held&&!contextLost&&!firstDrawRequired&&!approaching){
    arrange();overlay?.paint?.(project,pose);
   }
  });
 }
 if(typeof ResizeObserver==='function'){const ro=new ResizeObserver(markLayout);for(const n of [header,panelEl,studioDockEl])if(n)ro.observe(n);}
 if(typeof MutationObserver==='function'){const mo=new MutationObserver(markLayout);for(const n of [panelEl,studioDockEl])if(n)mo.observe(n,{attributes:true,attributeFilter:['hidden','data-section']});}
 const targetDpr=()=>overviewRatio(innerWidth,innerHeight,devicePixelRatio,{software,smooth,interacting});
 const applyFit=(force=false)=>{const r=targetDpr();if(!force&&!software&&Math.abs(r-appliedRatio)<.01)return;appliedRatio=r;fitCanvas(renderer,innerWidth,innerHeight,r,true);};
 const settle=()=>{clearTimeout(settleTimer);settleTimer=setTimeout(()=>{if(transition||pointerMap.size)return settle();interacting=false;if(active&&!held&&!contextLost){fitPending=true;schedule();}},smooth?300:150);};
 const beginInteract=()=>{
  if(software)return;
  if(!interacting){interacting=true;fitPending=true;}
  settle();
 };
 const gpu=overviewFence(()=>renderer.getContext(),software);
 const labels=cameraLabels({plan,pins,excluded,panelEl,pinsEl,markerEl,v});
 function arrange(){
  if(layoutDirty)syncLayout();
  labels.arrange({pose,flat,camera,selected,atHome,spot,overlay,headH,panelBox,dockBox});
 }
 const stopLoop=msg=>{
  clearTimeout(settleTimer);interacting=false;if(frame){cancelAnimationFrame(frame);frame=0;}lifeOnly=false;
  if(layoutFrame){cancelAnimationFrame(layoutFrame);layoutFrame=0;}
  if(msg)for(const {reject} of captures.splice(0))reject(new Error(msg));
 };
 const project=(x,z,h=.5)=>{v.set(x,ground(x,z)+h,z).project(camera);return [(v.x+1)*innerWidth/2,(1-v.y)*innerHeight/2];};
 const place=()=>{camera=placeCamera(pose,flat,perspective,ortho,model,half);};
 function mapFenceFailed(){
  if(mapGraphicsFailed)return;mapGraphicsFailed=true;held=true;stopLoop('Map graphics did not complete');
  console.warn('Map fence completion:',gpu.failure);failed('Map graphics did not complete. Reopen to retry.');
 }
 function frameAvailable(){
  if(software&&renderer.getContext().isContextLost?.())return false;
  if(gpu.ready())return true;
  if(gpu.failure)mapFenceFailed();else queueFrame();return false;
 }
 function draw(now=performance.now()){
  if(!active||held||contextLost||firstDrawPending||mapGraphicsFailed||!frameAvailable())return false;
  if(fitPending){fitPending=false;fit();}
  place();model.life?.(motion.reduceMotion?0:now/1000,camera);
  renderer.info.reset();renderer.render(model.scene,camera);
  if(captures.length){
   const saved=camera.clone(),pick=model.pick;saved.updateMatrixWorld();
   const point=(u,v2)=>{const pk=new T.Raycaster();pk.setFromCamera(new T.Vector2(2*u-1,1-2*v2),saved);return pick(pk);};
   const ctx={source:renderer.domElement,view:{mode:flat?'2D':'3D',...pose},point};
   for(const {call,resolve,reject} of captures.splice(0)){try{resolve(call(ctx));}catch(e){reject(e);}}
  }
  overlay?.afterDraw?.();
  if(!firstDrawRequired&&!gpu.submitted()){if(gpu.failure)mapFenceFailed();return false;}
  if(Math.abs(pose.a-lastCompassA)>=1e-3){compass.style.transform='rotate('+pose.a+'rad)';lastCompassA=pose.a;}
  if(!approaching&&(!lifeOnly||overlay||transition||layoutDirty)){arrange();overlay?.paint?.(project,pose);}
  lifeOnly=false;
  if(firstDrawRequired){
   const gl=renderer.getContext(),epoch=contextEpoch;
   const invalid=()=>disposed||contextLost||contextEpoch!==epoch||renderer.getContext()!==gl;
   firstDrawPending=retryStartupPreparation(async()=>({ready:await drainGpu(gl,{stopped:invalid,timeoutMs:STARTUP_FENCE_TIMEOUT_MS}),reason:'map-render-fence'}),{stopped:invalid,onRetry:()=>progress('Still preparing the first map frame…')})
    .then(r=>{if(invalid())return false;if(!r.ready){held=mapGraphicsFailed=true;failed('Map graphics did not complete. Reopen to retry.');return false;}if(active&&!held){firstDrawRequired=false;rendered();}return true;})
    .catch(e=>{if(!invalid()){held=mapGraphicsFailed=true;console.warn('Map frame completion:',e);failed('Map graphics did not complete. Reopen to retry.');}return false;})
    .finally(()=>{firstDrawPending=null;if(active&&!held&&!contextLost&&!mapGraphicsFailed)schedule();});
  }else rendered();
  // Keep traffic on the display clock even during a stationary drag. Input
  // upgrades this queued frame in place, and software still waits on its fence.
  if(!firstDrawPending&&!motion.reduceMotion&&!document.hidden&&!frame&&!approaching?.done){lifeOnly=true;queueFrame();}
  return true;
 }
 function tick(now){
  frame=0;if(!active||held||contextLost||firstDrawPending||mapGraphicsFailed||(lifeOnly&&document.hidden)||!frameAvailable())return;
  if(animate?.(now,pose))schedule();
  if(transition){
   const {from,to}=transition,u=approachProgress(transition,approaching?Math.max(now,performance.now()):now,approaching?.canLand),f=u*u*(3-2*u);
   for(const k of Object.keys(to))pose[k]=from[k]+(to[k]-from[k])*f;
   if(approaching){
    if(u>0&&!approaching.moved){approaching.moved=true;performance.mark('campus-dive-motion');}
    perspective.fov=diveLens(u,innerWidth,innerHeight,touch);
    pose.height+=Math.min(12,from.d*.055)*4*f*(1-f);
   }
   if(u===1){transition=null;if(!pointerMap.size)settle();}else schedule();
  }
  if(draw(now)&&approaching?.done&&!transition){const r=approaching.done;approaching.done=null;r();schedule();}
 }
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule();});
 const queueFrame=()=>{if(!frame&&active&&!held&&!contextLost&&!mapGraphicsFailed)frame=requestAnimationFrame(tick);};
 const schedule=()=>{lifeOnly=false;queueFrame();};
 const present=bindTimeline(root,model,schedule,motion);
 function fly(to,duration=640){
  if(motion.reduceMotion||Object.keys(to).every(k=>pose[k]===to[k])){Object.assign(pose,to);transition=null;}else{beginInteract();const start=performance.now();transition={from:{...pose},to,start,duration,lastDraw:approaching?start:null};}
  schedule();
 }
 const offsetXZ=(p,a,u,v2)=>({x:p.x+u*Math.cos(a)+v2*Math.sin(a),z:p.z-u*Math.sin(a)+v2*Math.cos(a)});
 function focus(p){
  atHome=false;selected=p;const mob=innerWidth<680;
  if(p.detail){const sh=mob&&innerHeight>520;fly({...offsetXZ(p,pose.a,sh?0:-11,sh?5:0),t:.91,d:78,height:p.h});return;}
  if(p.arrival==='gate-1'){const a=plan.gates[0].bearing-(mob?0:.079);flatten(false);fly({...offsetXZ(p,a,mob?0:-4,0),a,t:mob?.22:.155,d:mob?51:37,height:mob?1.85:2.95},760);return;}
  if(!flat&&(p.arrival==='gate-2'||p.arrival==='gate-3')){const a=p.arrival==='gate-3'?-1.04:.14;fly({...offsetXZ(p,a,mob?0:-6,mob?6:0),a,t:.57,d:mob?73:55,height:2.5});return;}
  const roof=p.arrival==='arena-roof';
  fly({t:roof?.435:.55,height:roof?13:5,...offsetXZ(p,pose.a,mob?0:-12,mob?-3:0),d:roof?183:133});
 }
 function pan(dx,dy){
  const sc=pose.d*half*2/innerHeight,u=-dx*sc,v2=-dy*sc/(flat?1:Math.max(.38,Math.sin(pose.t))),c=Math.cos(pose.a),s=Math.sin(pose.a);
  pose.x=clamp(pose.x+u*c+v2*s,-300,370);pose.z=clamp(pose.z-u*s+v2*c,-167,183);
 }
 function zoom(scale,px=innerWidth/2,py=innerHeight/2){
  atHome=false;transition=null;const d=clamp(pose.d*scale,27,Math.max(pose.d,home().d*1.23));
  pan((px-innerWidth/2)*(d/pose.d-1),(py-innerHeight/2)*(d/pose.d-1));
  if(pose.t<.58&&d>pose.d){const r=Math.min(1,(d-pose.d)/Math.max(1,89-pose.d));pose.t+=(.63-pose.t)*r;pose.height+=(5-pose.height)*r;}
  pose.d=d;schedule();
 }
 function at(x,y,precise=false){
  pointer.set(x/innerWidth*2-1,1-y/innerHeight*2);ray.setFromCamera(pointer,camera);
  if(precise)return model.pick(ray);
  const p=ray.ray.intersectPlane(plane,v);
  return p?{x:p.x,z:p.z}:null;
 }
 bindCameraInput({stage,pointerMap,zoom,pan,beginInteract,schedule,
  locked:()=>overlay?.locked||approaching||held,
  begin(){atHome=false;transition=null;},
  rotateBy(dx,dy){pose.a-=dx*.006;pose.t=clamp(pose.t+dy*.005,.065,1.45);},
  tap(e){
   const pt=at(e.clientX,e.clientY);if(overlay?.tap){overlay.tap(at(e.clientX,e.clientY,true));return;}
   const blueprint=model.pickBlueprint?.(ray);if(blueprint)return choose(blueprint);
   if(pt){
    let hit=null,best=Infinity;
    const w=innerWidth,h=innerHeight,scale=Math.min(1,w/h,810/pose.d);
    for(const p of plan.places){
     if(excluded.has(p.kind)||labels.opacity(p,scale,{pose,flat,camera,selected})<.38)continue;
     v.set(p.x,labels.pinHeight(p)+p.h*.55,p.z).project(camera);
     const d=Math.hypot((v.x-pointer.x)*w/2,(v.y-pointer.y)*h/2);
     if(d<best&&d<clamp(7900/pose.d,16,72)){best=d;hit=p;}
    }
    if(hit)return choose(hit);
   }
   dismiss();
  }
 });
 const flatten=val=>{flat=val;mode.textContent=flat?'3D':'2D';mode.title=flat?'Switch to 3D map':'Switch to 2D map';mode.setAttribute('aria-label',mode.title);};
 mode.onclick=()=>{atHome=false;flatten(!flat);fly({a:0},360);};
 compass.onclick=()=>{atHome=false;fly({a:pose.a-Math.atan2(Math.sin(pose.a),Math.cos(pose.a))},400);};
 find('plus').onclick=()=>zoom(.79);find('minus').onclick=()=>zoom(1.26);
 const fit=()=>applyFit(true);
 function resize(){
  if(!active||held)return;
  layoutDirty=true;
  if(atHome){pose=atHome==='opening'?opening():{...home()};transition=null;}
  fitPending=true;schedule();
 }
 addEventListener('resize',resize);
 renderer.domElement.addEventListener('webglcontextlost',()=>{contextLost=true;contextEpoch++;firstDrawRequired=true;gpu.clear(true);stopLoop('Graphics context lost before capture');});
 renderer.domElement.addEventListener('webglcontextrestored',()=>{contextLost=false;clearStartupWarmup(renderer);gpu.clear(true);schedule();});
 addEventListener('pagehide',()=>{disposed=true;active=false;held=true;gpu.clear();stopLoop('Map page left before capture');});
 return {
  async prepare(student){
   place();const lost=()=>contextLost||renderer.getContext().isContextLost();
   return retryStartupPreparation(async()=>{
    try{return await prepareStartupView(T,renderer,model.scene,camera,false,{software,student,textures:model.startupTextures});}
    catch(e){console.warn('Map warm-up:',e);return {ready:false,reason:'preparation-exception'};}
   },{lost,waitForRestore:()=>waitForStartupContext(renderer.domElement,lost),onRetry:()=>progress('Still preparing map graphics. Retrying…')});
  },
  show(pos){spot=pos;active=true;held=false;firstDrawRequired=true;markLayout();resize();},
  hold(){
   const version=++holdVersion,epoch=contextEpoch;held=true;stopLoop('Map view left before capture');
   const current=()=>held&&version===holdVersion&&contextEpoch===epoch&&!contextLost&&!renderer.getContext().isContextLost?.()&&!mapGraphicsFailed&&!disposed;
   return waitForViewHandoff(firstDrawPending,current,async()=>{const r=await gpu.drain(current);if(!r&&gpu.failure&&current())mapFenceFailed();return r;})
    .catch(e=>{if(current()){mapGraphicsFailed=true;console.warn('Map handoff completion:',e);failed('Map graphics did not complete. Reopen to retry.');}return false;});
  },
  hide(){
   present();
   this.hold();active=false;pointerMap.clear();
   if(approaching){({pose,atHome}=approaching);flatten(approaching.flat);}
   transition=approaching=null;perspective.fov=overviewFov;
  },
  opening(){atHome='opening';selected=null;flatten(false);fly(opening());},
  home(){atHome=true;selected=null;flatten(false);fly(home());},
  approach(point,done,heading,spawn,canLand){
   present();
   const {arrival,x,z}=point,pad=graph.rows[graph.stops[arrival]];
   approaching={done,canLand,pose:{...pose},flat,atHome};atHome=false;flatten(false);
   if(arrival==='resume')heading=point.yaw;else if(arrival==='gate-1')heading=gateEntranceYaw;
   else if(arrival==='arena-roof')heading=roofStart.yaw;else if(heading==null&&pad&&Math.hypot(pad[0]-x,pad[1]-z)>3)heading=Math.atan2(pad[0]-x,pad[1]-z);
   pointerMap.clear();
   fly(diveTarget(pose,point,heading??pose.a,spawn),diveDuration);
   if(!transition)perspective.fov=diveLens(1,innerWidth,innerHeight,touch);
  },
  resumeApproach(){held=false;fitPending=true;schedule();},
  cancelApproach(){if(mapGraphicsFailed)return;held=false;perspective.fov=overviewFov;if(approaching){({pose,atHome}=approaching);flatten(approaching.flat);transition=approaching=null;}resize();},
  clear(){if(selected?.arrival==='gate-1'&&pose.t<.5)fly({d:106,t:.73,height:5});selected=null;markLayout();},focus,excluded,schedule,draw,layout:markLayout,
  locate(x,z){atHome=false;flatten(false);fly({x,z,d:166,height:5,t:.75});},
  snapshot(){draw();return {mode:flat?'2D':'3D',...pose};},
  capture(call){return !active||held||contextLost?Promise.reject(new Error('Map view not active')):new Promise((resolve,reject)=>{captures.push({call,resolve,reject});schedule();});},
  overlay(t){overlay=t;markLayout();},animation(fn){animate=fn;transition=null;atHome=false;schedule();},
  get idle(){return active&&!held&&!contextLost&&!firstDrawPending&&!interacting&&!pointerMap.size&&!transition&&!approaching;},
  view(ch,top=false){flatten(top);atHome=false;transition=null;Object.assign(pose,{height:5},ch);schedule();},
  pose:()=>({...pose,flat}),project,
  frame(pts,top=true,maxD=1910){
   const xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]),l=Math.min(...xs),r=Math.max(...xs),u=Math.min(...zs),b=Math.max(...zs),mob=innerWidth<680;
   const left=mob?24:Math.min(374,innerWidth*.38),right=82,bot=mob?innerHeight*.44+67:133,head=145;
   const sc=Math.max((r-l+24)/Math.max(120,innerWidth-left-right),(b-u+28)/Math.max(88,innerHeight-bot-head));
   this.view({x:(l+r)/2-(left-right)*sc/2,z:(u+b)/2-(head-bot)*sc/2,d:clamp(sc*innerHeight/(2*half),119,maxD),a:0},top);
  },
  point:(u,v2)=>at(u*innerWidth,v2*innerHeight,true)
 };
}
