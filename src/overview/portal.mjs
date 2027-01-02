import {glassTime} from '../glass-time.mjs';
import {campusExposure} from '../daylight.mjs';
import {expectGate,beginGate,endGate} from '../startup-idle.mjs';
import {walkEntry} from './walk-entry.mjs';
import {ownerPanel,ownerWorkspace} from './owner.mjs';
import {paintLoading} from '../loading/loading.mjs';
import {handoff} from './handoff.mjs';
import {lightPreset} from './clock.mjs';
import {campusPlan} from './plan.mjs';
import {portalPlaces,wirePortal,applyLighting} from './portal-places.mjs';
import {prepareMap,mapRebuild} from './portal-model.mjs';
import {gateStartup} from './gate-startup.mjs';
import {viewSwap,warmWhenIdle} from './view-swap.mjs';
import {makeCamera} from './camera.mjs';
import {setupUI,control} from './ui.mjs';
import {checkMap} from './proof.mjs';
import {prepareDraft,editorPanel} from './editor.mjs';
import {routePanel} from './route-panel.mjs';
import {klHour} from '../student-flow.mjs';
import {weatherPanel} from './weather.mjs';
import {flightPanel} from './flight.mjs';
import {flightApproach,flightSelection} from '../flight-menu.mjs';
import {albumPanel} from './album.mjs';
import {busSchedulePanel} from './bus-schedule-panel.mjs';
import {inspect} from './tools.mjs';
import {openCampusTours} from './player-discovery.mjs';
import './portal.css';import './tools.css';
export function portalUI({T,getGate,renderer,loading,previews,lite,touch,motion,setReduced,smooth,software,corrections,student,initial,preload=false,ownerHome=false,onWalkRequest}){
 const root=document.getElementById('campus-portal'),el=id=>root.querySelector('#oa-'+id);
 let camera,plan,model,current=null,section='',game=null,bootStart,lastSpot=null,ctx,cleanup=null,previous=null;
 let studio=null,studioDock=null,studioActive=false,studioTool='inbox',phase='Entering campus…',pendingFlight=null;
 const env=lightPreset('auto'),boot=new Promise(r=>{bootStart=r;}),pins=new Map();
 const tools={nav:routePanel,weather:weatherPanel,flight:flightPanel,...(__OWNER__?{editor:editorPanel}:{}),album:albumPanel,bus:busSchedulePanel};
 const setOpen=on=>{if(on)glassTime(env.hour);root.hidden=!on;document.body.classList.toggle('oa-open',on);document.getElementById('entry').inert=on;};
 function endTool(){
  cleanup?.();cleanup=null;camera.overlay(null);
  if(previous){const {flat,...pose}=previous;camera.view(pose,flat);previous=null;}
  el('dock').hidden=true;root.classList.remove('oa-tooling');
  if(__OWNER__)updateStudioDock();
 }
 function dock(id){
  el('dock').hidden=false;root.classList.add('oa-tooling');
  for(const b of el('dock').children)b.setAttribute('aria-pressed',b.dataset.tool===id);
 }
 function tool(id,target){
  if(id==='tour')return tour();
  if(__OWNER__&&id==='admin')return admin();
  if(!tools[id])return;
  if(__OWNER__&&id==='editor'&&section==='editor'&&target===true){cleanup?.comparison?.(true);return;}
  if(id===section)return dismiss();
  if(__OWNER__&&studioActive&&id!=='editor'){studioActive=false;updateStudioDock();}
  dismiss();previous=camera.pose();cleanup=tools[id](ctx,target);dock(id);
  if(__OWNER__&&id==='editor'&&studioActive){studioTool=target===true?'align':'models';updateStudioDock();}
 }
 function setSection(id){
  if(section===id)return;
  if(section==='more'||section==='tour')el(section).setAttribute('aria-expanded','false');
  section=id;
  if(id==='more'||id==='tour')el(id).setAttribute('aria-expanded','true');
 }
 function dismiss(){
  endTool();setSection('');current=null;
  if(__OWNER__&&studioActive&&['models','align','metrics'].includes(studioTool)){studioTool='inbox';updateStudioDock();}
  el('panel').hidden=true;el('query').value='';el('query').blur();
  root.classList.remove('oa-searching');el('panel').replaceChildren();camera.clear();
 }
 function closePanel(){
  const trigger=section==='tour'?'tour':['more','help','story'].includes(section)?'more':null;
  dismiss();if(trigger)el(trigger).focus({preventScroll:true});
 }
 const home=()=>{if(transfer.busy)transfer.cancel();dismiss();camera.home();el('stage').focus({preventScroll:true});};
 function panel(id,title,content){
  setSection(id);const p=el('panel');camera.layout();p.hidden=false;p.dataset.section=id;
  p.innerHTML=(title?'<div class="oa-title"><strong>'+title+'</strong>'+control('close','close','Close')+'</div>':'')+content;
  if(title)el('close').onclick=closePanel;p.scrollTop=0;return p;
 }
 const report=()=>corrections.open({capture:camera.capture,place:current?.label});
 const prepareWalk=()=>warmWhenIdle(onWalkRequest,()=>!game&&!root.hidden&&!transfer.busy&&!loading.failed);
 const swap=viewSwap(renderer.domElement);
 const entry=walkEntry({renderer,el,swap,motion,software,fail:error=>failStartup(error),finish(){
  setOpen(false);root.classList.remove('oa-waiting');el('wait').hidden=true;
  for(const ch of root.children)ch.inert=false;
 }});
 let resolveWalk,step,destination,groundTask;
 const walkReady=new Promise(resolve=>{resolveWalk=resolve;});
 const startup=gateStartup({enabled:initial&&!ownerHome&&!preload&&!__QA__,background:true,renderer,loading,boot:bootStart,request:onWalkRequest});
 let walkFraction=0;
 const transfer=handoff({
  async prepare(action,done,currentRequest){
   const key=typeof action==='object'?action.start:action,approachKey=flightApproach(key);
   pendingFlight=flightSelection(key);
   const point=key==='resume'&&lastSpot?{...lastSpot,arrival:key}:plan.places.find(p=>p.arrival===approachKey);
   if(cleanup)dismiss();
   entry.begin(key,camera,point);
   if(!game){
    onWalkRequest?.(true);
    await walkReady;
   }else if(key==='gate-1'&&!motion.reduceMotion)await paintLoading();
   if(groundTask)await groundTask;
   if(!currentRequest())return;
   destination={point,spawn:game.arrivals.find(p=>p.key===approachKey)};
   const drained=camera.hold();
   const ready=await drained;
   if(!currentRequest())return;
   if(!ready){transfer.cancel();return;}
   done();bootStart(true);
  },
  enter(action){
   if(!game.enter(action,env))return false;
   endTool();entry.launch(game,camera,destination.point,destination.spawn);return true;
  },
  change(state){
   if(state==='entered')return;
   const waiting=state==='loading',failed=state==='unavailable',box=el('wait');
   if(failed||state==='idle'){
    if(!game)onWalkRequest?.(false);
    entry.cancel();swap.clear();loading.cancel();camera.cancelApproach();
   }
   box.hidden=!(waiting||failed);root.classList.toggle('oa-waiting',!box.hidden);
   for(const ch of root.children)if(ch!==box)ch.inert=!box.hidden;
   if(!box.hidden){
    box.firstChild.textContent=failed?(pendingFlight?'Flight unavailable · Open tours to retry':'Choose another entrance'):phase;
    box.firstChild.hidden=!failed&&!!game;el('cancel').focus({preventScroll:true});
   }else if(state==='idle')el('stage').focus({preventScroll:true});
  }
 });
 const start=a=>{if(!entry.committed)transfer.start(a);},reveal=()=>{if(startup.reveal())return;entry.reveal();loading.rendered('world');swap.reveal();};
 const {addPin,choose,search,stats,more,layers}=portalPlaces({
  root,el,pins,previews,corrections,dismiss,tool,endTool,panel,start,report,admin,motion,setReduced,
  get camera(){return camera;},get ctx(){return ctx;},get plan(){return plan;},
  get section(){return section;},get game(){return game;},get lastSpot(){return lastSpot;},
  set current(value){current=value;},set cleanup(value){cleanup=value;},
  leaveStudio(){if(__OWNER__&&studioActive){studioActive=false;updateStudioDock();}}
 });
 function tour(){
  if(section==='tour')return dismiss();
  if(__OWNER__&&studioActive){studioActive=false;updateStudioDock();}
  dismiss();
  openCampusTours(ctx);dock('tour');
 }
 let firstAdmin=__OWNER__&&!ownerHome&&location.pathname==='/admin',inboxOnly=__OWNER__&&ownerHome;
 const afterLoad=fn=>{const run=()=>{if(!root.hidden&&!loading.failed)fn();};if(loading.visible)document.getElementById('loading-view').addEventListener('close',run,{once:true});else run();};
 function withCampus(action){
  if(!inboxOnly)return action();inboxOnly=false;root.classList.remove('oa-owner-landing');
  show().then(()=>{updateStudioDock();afterLoad(action);}).catch(failStartup);
 }
 const openStudio=()=>{if(__OWNER__)afterLoad(admin);};
 const updateStudioDock=()=>{if(__OWNER__&&studioDock){studioDock.show(studioActive,studioTool);camera?.layout();}};
 const restoreStudioTool=()=>{if(studioActive){studioTool=section==='editor'?(cleanup?.comparisonOpen?.()?'align':'models'):section==='stats'?'metrics':'inbox';updateStudioDock();}};
 function studioAction(id){
  if(!__OWNER__)return;if(inboxOnly)return withCampus(()=>studioAction(id));
  if(id==='explore'){studioActive=false;studioTool='inbox';dismiss();updateStudioDock();return;}
  studioActive=true;studioTool=id;updateStudioDock();
  if(id==='inbox')return admin();
  if(id==='models'||id==='align'){const cmp=id==='align';if(section==='editor'){cleanup?.comparison?.(cmp);return;}return tool('editor',cmp);}
  if(id==='review'){inspect(ctx).addEventListener('close',restoreStudioTool,{once:true});return;}
  if(id==='metrics'){if(section!=='stats')stats();studioTool='metrics';updateStudioDock();return;}
  if(id==='local')return corrections.list(restoreStudioTool);
 }
 function admin(){
  if(!__OWNER__)return;studioActive=true;studioTool='inbox';updateStudioDock();
  studio??=ownerPanel({
   models:()=>studioAction('models'),align:()=>studioAction('align'),review:()=>studioAction('review'),
   metrics:()=>studioAction('metrics'),local:()=>studioAction('local'),explore:()=>studioAction('explore'),
   locate:({x,z})=>withCampus(()=>{if(section!=='editor')dismiss();camera.locate(x,z);}),
   edit:view=>withCampus(()=>{studioAction('models');cleanup?.review?.(view);}),
   logout:()=>{inboxOnly=false;window.open('/signout-with-chatgpt?returnTo=%2F','_top');},
   closed:()=>{if(inboxOnly)return withCampus(restoreStudioTool);if(camera&&studioTool==='inbox')restoreStudioTool();}
  });
  studio.show();
 }
 const expose=()=>{glassTime(env.hour);renderer.toneMappingExposure=campusExposure(env.hour);};
 const lighting=value=>{applyLighting({env,model,el,camera,renderer,motion,active:()=>!root.hidden},value);glassTime(env.hour);};
 async function init(){
  plan=campusPlan();step=startup.start();
  if(initial&&!ownerHome&&!preload)expectGate(renderer);
  let base,draft,badge;
  const result=await prepareMap({T,plan,lite,renderer,getGate,step,loading,student:()=>student?.(camera.schedule),
   async buildPanel(pause){
    setupUI(root);if(__OWNER__)studioDock=ownerWorkspace(root,studioAction);
    await pause();
    base=__OWNER__?campusPlan():null;draft=__OWNER__?prepareDraft(base,plan):{changed:()=>false};badge=()=>el('draft').hidden=!draft.changed();badge();
    const group=document.createDocumentFragment();for(const p of plan.places)addPin(p,group);el('pins').append(group);await pause();
    for(const [p,pin] of pins)p.width=pin.offsetWidth;
   }
  });
  model=result.model;
  camera=makeCamera({T,root,renderer,model,plan,pins,motion,smooth,software,touch,choose,dismiss,failed:m=>loading.fail(m),progress:m=>loading.progress(m,'map'),
   rendered(){
    if(el('query').disabled)el('query').disabled=false;
    if(step){
     step('frame');step=null;
     if(!game&&!ownerHome&&!preload&&!transfer.busy)prepareWalk();
    }
    loading.rendered('map');
   }});
  const rebuild=mapRebuild({...result,T,root,plan,lite,renderer,lighting,badge});
  ctx={T,el,panel,plan,base,camera,renderer,root,env,start,canRide:()=>game?.storyStatus?.().living??true,previews,light:lighting,rebuild,checkMap,...draft};
  wirePortal({root,el,corrections,tool,home,dismiss,camera,start,search,layers,tour,more,lighting,admin,transfer,closePanel,report,
   get section(){return section;},get lastSpot(){return lastSpot;},get pendingFlight(){return pendingFlight;}});
  lighting();
 }
 setInterval(()=>{if(camera&&!root.hidden&&env.sync&&section!=='weather'&&env.hour!==klHour())lighting('auto');},30000);
 async function show(spot,all=false,holdForPreload=false,beforeDraw=null){
  if(beforeDraw&&!await beforeDraw())return;
  swap.clear();lastSpot=spot;
  const returning=!!camera&&root.hidden;
  if(!camera){
   setOpen(true);loading.begin('map','Opening campus…');await paintLoading();
   await init();step('camera');loading.progress('Drawing the map…','map');
   const rig=software?null:student?.(camera.schedule)?.model;
   const r=await camera.prepare(rig);
   if(!r.ready)throw Error('Map graphics preparation: '+r.reason);
   step('graphics');await startup.prepare(walkReady);
  }
  if(holdForPreload){loading.begin('world','Loading walking scene…');bootStart(true);return;}
  function present(){
   setOpen(true);el('query').disabled=true;
   loading.progress('Opening campus…','map');
   if(env.sync)lighting('auto');
   el('locate').hidden=!spot;
   const label=spot?'Resume walking':'Walk from Gate 1',st=el('start');
   st.querySelector('span').textContent=label;st.title=label;st.setAttribute('aria-label',label);
   dismiss();camera.show(spot);
   if(all)camera.home();else if(spot)camera.locate(spot.x,spot.z);else camera.opening();
   el('stage').focus({preventScroll:true});
   if(firstAdmin){firstAdmin=false;openStudio();}
   if(returning)camera.draw();
  }
  if(returning)await swap.toMap(present);else present();
 }
 const failStartup=e=>{console.error(e);loading.fail('Campus failed to load. Reopen to retry.');bootStart(false);};
 root.hidden=!initial;
 if(__OWNER__&&inboxOnly){setOpen(true);root.classList.add('oa-owner-landing');loading.begin('studio','Opening Owner Studio…');admin();loading.rendered('studio');}
 else if(initial)show(null,false,preload).catch(failStartup);else bootStart(true);
 return {show,boot,reveal,beginWalk(a){if(entry.committed)return;dismiss();start(a);},...(__OWNER__?{openStudio}:{}),
  async finishPreload(){await show(null);},
  setLight(hour,weather,sync=false){Object.assign(env,{hour,weather,manual:!sync,sync});if(model)lighting();else expose();},
  get active(){return !root.hidden&&!entry.committed&&!startup.drawing;},
  get cameraIdle(){return !!step||!camera||camera.idle;},
  progress(m,fraction){
   if(Number.isFinite(fraction))walkFraction=fraction;
   if(m)phase=({'Loading Jalan Malinja…':'Loading surrounding area…','Preparing campus views…':'Preparing walking views…'})[m]||m;
   if(transfer.busy&&!game&&m&&!el('wait').firstChild.hidden)el('wait').firstChild.textContent=phase;
   startup.progress(m&&phase,fraction);
   loading.progress(transfer.busy||preload&&!game?phase:m,'world',walkFraction);
  },
  prepareGround(){
   if(!initial||ownerHome||preload||__QA__||software)return;
   const idle=()=>{
    if(root.hidden||transfer.busy||entry.committed||loading.failed)return;
    if(!camera?.idle||document.hidden){setTimeout(idle,220);return;}
    beginGate(renderer,{primeTurn:true});
    groundTask=game.prepareGround().finally(()=>{endGate(renderer);groundTask=null;});
   };
   setTimeout(idle,300);
  },
  ready(api){game=api;resolveWalk(api);transfer.ready();}
 };
}
