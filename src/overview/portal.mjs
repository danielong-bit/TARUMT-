import {ownerPanel,ownerWorkspace} from './owner.mjs';
import {campusImage,paintLoading} from '../loading/loading.mjs';
import {handoff} from './handoff.mjs';
import {lightPreset,lightMode} from './clock.mjs';
import {openArrivalLane} from './frontage.mjs';
import {gatePlacement} from '../gate-model.mjs';
import crestFile from '../assets/gate-tar-umt.webp?inline';
import {campusPlan,categories,filterPlaces} from './plan.mjs';
import {modelStages} from './model.mjs';
import {districtRoads} from './district.mjs';
import {prepareOverviewLandscape} from './landscape-preload.mjs';
import {buildInFrames,framePause} from '../build-stages.mjs';
import {makeCamera} from './camera.mjs';
import {setupUI,icon,control,chip} from './ui.mjs';
import {checkMap} from './proof.mjs';
import {disposeModel} from './draft.mjs';
import {rebuildQueue} from './rebuild-queue.mjs';
import {prepareDraft,editorPanel} from './editor.mjs';
import {routePanel} from './route-panel.mjs';
import {klHour} from '../student-flow.mjs';
import {weatherPanel} from './weather.mjs';
import {flightPanel} from './flight.mjs';
import {flightApproach,flightSelection} from '../flight-menu.mjs';
import {albumPanel} from './album.mjs';
import {busSchedulePanel} from './bus-schedule-panel.mjs';
import {button,sources,inspect} from './tools.mjs';
import {openCampusTours,openOverviewHelp,openPlayerMore,openStoryOverview} from './player-discovery.mjs';
import './portal.css';
import './tools.css';

export function portalUI({T,getGate,renderer,loading,previews,lite,touch,reduce,smooth,software,corrections,student,initial,preload=false,ownerHome=false,onWalkRequest}){
 const root=document.getElementById('campus-portal'),el=id=>root.querySelector('#oa-'+id);
 let camera,plan,model,current=null,section='',game=null,curtain=null,curtainScene=null,bootStart,lastSpot=null,ctx,cleanup=null,previous=null;
 let studio=null,studioDock=null,studioActive=false,studioTool='inbox',phase='Entering campus…',pendingFlight=null;
 const env=lightPreset('auto'),boot=new Promise(r=>{bootStart=r;}),pins=new Map();
 const tools={nav:routePanel,weather:weatherPanel,flight:flightPanel,...(__OWNER__?{editor:editorPanel}:{}),album:albumPanel,bus:busSchedulePanel};
 const setOpen=on=>{root.hidden=!on;document.body.classList.toggle('oa-open',on);document.getElementById('entry').inert=on;};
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
 const discardCurtain=()=>{curtain?.remove();curtain=curtainScene=null;};
 function finishCurtain(scene){
  if(!curtain||curtainScene!==scene)return;
  const cap=curtain;curtain=curtainScene=null;cap.classList.add('oa-arrived');
  if(!cap.animate||reduce)return cap.remove();
  const fade=cap.animate([{opacity:1},{opacity:0}],{duration:180,easing:'ease-out',fill:'forwards'});
  fade.onfinish=fade.oncancel=()=>cap.remove();
 }
 let walkFraction=0;
 const transfer=handoff({
  prepare(action,done,currentRequest){
   const key=typeof action==='object'?action.start:action,approachKey=flightApproach(key);
   pendingFlight=flightSelection(key);
   const point=key==='resume'&&lastSpot?{...lastSpot,arrival:key}:plan.places.find(p=>p.arrival===approachKey);
   const heading=game?.arrivals.find(p=>p.key===approachKey)?.yaw;
   async function arrived(){
    if(!currentRequest())return;
    const drained=camera.hold();
    if(!game)loading.begin('world',phase,{onCancel:transfer.cancel,fraction:walkFraction});
    await paintLoading();const ready=await drained;
    if(!currentRequest())return;
    if(!ready){transfer.cancel();return;}
    if(!game)onWalkRequest?.(true);
    done();bootStart(true);
   }
   if(cleanup)dismiss();
   if(point&&!software&&!reduce&&!smooth)camera.approach(point,arrived,heading);else arrived();
  },
  enter(action){
   if(!game.enter(action,env))return false;
   discardCurtain();loading.begin('world','Preparing graphics…',{delay:0,fraction:walkFraction});
   endTool();camera.hide();setOpen(false);game.fit();return true;
  },
  change(state){
   const waiting=state==='loading',failed=state==='unavailable',box=el('wait');
   if(failed||state==='idle'){
    if(!game)onWalkRequest?.(false);
    loading.cancel();camera.cancelApproach();
   }
   box.hidden=!(waiting||failed);root.classList.toggle('oa-waiting',!box.hidden);
   for(const ch of root.children)if(ch!==box)ch.inert=!box.hidden;
   if(!box.hidden){
    box.firstChild.textContent=failed?(pendingFlight?'Flight unavailable · Open tours to retry':'Choose another entrance'):'';
    box.firstChild.hidden=!failed;el('cancel').focus({preventScroll:true});
   }else if(state==='idle')el('stage').focus({preventScroll:true});
  }
 });
 const start=transfer.start,reveal=()=>{loading.rendered('world');finishCurtain('world');};
 function addPin(p,group){
  const pin=document.createElement('button');pin.className='oa-pin oa-'+p.kind;pin.title=pin.dataset.place=p.label;
  pin.innerHTML=chip(p)+'<b>'+p.title+'</b>';pin.onclick=()=>choose(p);pins.set(p,pin);group.append(pin);return pin;
 }
 function choose(p){
  if(p.action==='shuttle')return tool('bus',p.route);
  dismiss();
  if(p.action==='student'){
   panel('student','Orientation & class timetable',
    '<p>Registered KL students can check the orientation schedule in Student Intranet one week before orientation. Class timetables are published 1–3 days before programmes start.</p>'+
    '<p>Check your venue and room number there, then search this map for the building.</p>'+
    '<div class="oa-links"><a href="https://www.tarc.edu.my/loginSelect.jsp" target="_blank" rel="noopener noreferrer">Student Intranet Login ↗</a>'+
    '<a href="https://www.tarc.edu.my/admissions/new-student/general-information/" target="_blank" rel="noopener noreferrer">Official new student information ↗</a></div>'+
    button('student-bus','bus','Campus shuttle timetable'));
   el('student-bus').onclick=()=>tool('bus');return;
  }
  current=p;
  if(p.detail){const pin=addPin(p,el('pins'));p.width=pin.offsetWidth;pin.hidden=true;cleanup=()=>{pin.remove();pins.delete(p);current=null;camera.clear();};}
  camera.focus(p);
  const img=previews[p.preview],nearest=p.start||p.arrival?null:plan.places.filter(q=>q.arrival&&q.arrival!=='arena-roof').sort((a,b)=>Math.hypot(p.x-a.x,p.z-a.z)-Math.hypot(p.x-b.x,p.z-b.z))[0];
  const walk=p.walk??(nearest?'Walk from nearby '+nearest.title:p.arrival==='arena-roof'?'Enter the rooftop sports field':'Walk from here'),dest=p.route||p.arrival;
  const box=panel('place',chip(p)+p.title,(img?'<img class="oa-view" alt="In-game view">':'')+
   '<p>'+(p.detail||p.label+' · '+categories[p.kind])+'</p>'+(p.details?'<div class="oa-choice" role="group" aria-label="Choose a number"></div>':'')+
   control('walk','walk',walk,walk)+(dest?button('nav-to','path',p.route?'Route to DK walkway':'Plan a route here'):'')+
   (p.kind==='bus'?button('bus-times','path','Published shuttle timetable'):'')+control('mark','edit','Report a map issue','Report map issue'));
  if(p.details){
   const grp=box.querySelector('.oa-choice');
   p.details.forEach((pl,i)=>{const b=document.createElement('button');b.type='button';b.textContent=i+1;b.title=pl.title;b.setAttribute('aria-label',pl.title);b.onclick=()=>choose(pl);grp.append(b);});
  }
  if(img)campusImage(box.querySelector('.oa-view'),img);
  if(dest)el('nav-to').onclick=()=>tool('nav',dest);
  if(p.kind==='bus')el('bus-times').onclick=()=>tool('bus');
  el('walk').onclick=()=>start(p.start||p.arrival||nearest.arrival);el('mark').onclick=report;
 }
 function search(){
  endTool();const q=el('query').value.trim();
  const results=q?filterPlaces(plan.places,q):['gate-1','arena-roof','library','rimba','yum-yum','swimming-pool'].map(id=>plan.places.find(p=>p.arrival===id)).filter(Boolean);
  root.classList.toggle('oa-searching',!!q);
  const list=panel('search','',!results.length?'<p>No matching places found</p>':'');
  for(const p of results){
   const btn=document.createElement('button');btn.className='oa-result';
   btn.innerHTML=chip(p)+'<span>'+p.title+(p.label!==p.title?'<small>'+p.label+'</small>':'')+'</span>'+icon('arrow');
   btn.onclick=()=>choose(p);list.append(btn);
  }
 }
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
 function storyPanel(){
  if(__OWNER__&&studioActive){studioActive=false;updateStudioDock();}
  dismiss();
  openStoryOverview(ctx,{status:game?.storyStatus?.(),places:plan.places,onMap:choose,onDirections:a=>tool('nav',a),onBack:more});
 }
 function more(){
  if(section==='more')return dismiss();dismiss();
  openPlayerMore(ctx,{owner:__OWNER__,protocol:location.protocol,online:navigator.onLine,resume:!!lastSpot,fullscreenEnabled:document.fullscreenEnabled,fullscreen:!!document.fullscreenElement,actions:{
   studio:admin,login:()=>{if(navigator.onLine!==false&&/^https?:$/.test(location.protocol))window.open('/admin','_top');else{dismiss();more();}},
   story:storyPanel,bus:()=>tool('bus'),directions:()=>tool('nav'),stats,fix:report,'my-reports':()=>corrections.list(),
   'go-gate-1':()=>start('gate-1'),'go-arena-roof':()=>start('arena-roof'),'go-classic':()=>start('classic'),
   full:()=>(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).then(dismiss).catch(()=>{if(el('full'))el('full').disabled=true;}),
   help:()=>{dismiss();openOverviewHelp(ctx,more);}
  }});
 }
 function stats(){
  if(section==='stats')return dismiss();dismiss();
  const counts=[[plan.places.length,'Map locations'],[plan.gates.length,'Gates'],[plan.courts.length,'Sports facilities'],[plan.places.filter(p=>p.arrival).length,'Walking entrances']];
  panel('stats','Campus statistics','<div class="oa-counts">'+counts.map(([v,k])=>'<div><b>'+v+'</b>'+k+'</div>').join('')+'</div><p>Kuala Lumpur Main Campus · '+plan.roads.length+' roads and footpaths</p><div class="oa-bars">'+
   Object.entries(categories).map(([k,l])=>{const n=plan.places.filter(p=>p.kind===k).length;return '<div class="oa-'+k+'">'+l+'<b>'+n+'</b><i style="width:'+n*100/plan.places.length+'%"></i></div>';}).join('')+
   '</div>'+button('proof','map','Aerial building reference')+button('sources','book','Sources')+(__OWNER__?control('list','edit','My map reports','My map reports'+icon('arrow')):''));
  el('proof').onclick=()=>inspect(ctx);el('sources').onclick=()=>sources(ctx);if(__OWNER__)el('list').onclick=()=>corrections.list();
 }
 function layers(){
  if(section==='layers')return dismiss();dismiss();
  panel('layers','Map layers',(__OWNER__?button('compare','layers','Satellite comparison'):'')+'<label>All labels<input type="checkbox" id="oa-all"></label>'+
   Object.entries(categories).map(([k,l])=>'<label>'+chip({kind:k})+l+'<input type="checkbox" value="'+k+'"></label>').join(''));
  if(__OWNER__)el('compare').onclick=()=>tool('editor',true);
  const all=el('all'),items=[...el('panel').querySelectorAll('input:not(#oa-all)')];
  const upd=()=>{for(const i of items)i.checked=!camera.excluded.has(i.value);all.checked=!camera.excluded.size;all.indeterminate=!all.checked&&camera.excluded.size!==items.length;camera.layout();};
  for(const i of [...items,all])i.onchange=()=>{for(const x of i===all?items:[i])camera.excluded[i.checked?'delete':'add'](x.value);upd();};
  upd();
 }
 function lighting(value){
  if(typeof value==='string')Object.assign(env,lightPreset(value));
  model.light(env);
  for(const id of ['auto','day','dusk','night'])el(id).setAttribute('aria-pressed',String(id===lightMode(env)));
  const mode=lightMode(env);
  el('lighting').innerHTML=icon(({auto:'clock',night:'moon',day:'sun',dusk:'sunset'})[mode]);
  el('lighting').title='Time of day · '+el(mode).textContent;
  el('auto').title='Malaysia time · '+String(Math.floor(env.hour)).padStart(2,'0')+':'+String(Math.round(env.hour%1*60)).padStart(2,'0');
  camera.schedule();
 }
 async function init(){
  // Twelve completed tasks including GPU preparation and the first visible
  // frame. The gate and terrain can finish in either order.
  let completed=0;
  const step=()=>loading.progress(null,'map',++completed/12);
  const pause=framePause();plan=campusPlan();
  const streets=districtRoads(),landscape=prepareOverviewLandscape(plan,lite,streets);
  step();
  // Decode and isolate the map's Gate 1 vertices while the landscape cooks.
  // The walking scene keeps the unmodified shared gate.
  const imgLoad=async url=>{const i=new Image();i.src=url;await i.decode();return i;};
  const entranceReady=Promise.allSettled([getGate(),imgLoad(crestFile)]).then(([gate,crest])=>{
   if(!gate.value)return;
   const copy=gate.value.clone();copy.traverse(o=>{if(o.isMesh)o.geometry=o.geometry.clone();});
   const entrance=openArrivalLane(T,copy);
   return ()=>gatePlacement(entrance,0,0,lite,crest.value);
  });
  entranceReady.then(step,()=>{});
  setupUI(root);if(__OWNER__)studioDock=ownerWorkspace(root,studioAction);
  await pause();
  const base=__OWNER__?campusPlan():null,draft=__OWNER__?prepareDraft(base,plan):{changed:()=>false},badge=()=>el('draft').hidden=!draft.changed();badge();
  const group=document.createDocumentFragment();for(const p of plan.places)addPin(p,group);el('pins').append(group);await pause();
  for(const [p,pin] of pins)p.width=pin.offsetWidth;
  const assets={student:()=>student?.(camera.schedule),streets};
  step();
  loading.progress('Loading campus terrain…','map');let prepared=await landscape;
  step();
  loading.progress('Building the campus map…','map');
  const [built,entrance]=await Promise.all([
   buildInFrames(modelStages(T,plan,lite,assets,prepared,renderer.capabilities.maxTextureSize,step),pause),entranceReady
  ]);
  model=built;prepared=null;
  if(entrance){assets.entrance=entrance;model.upgrade(assets);}
  step();
  await pause();
  camera=makeCamera({T,root,renderer,model,plan,pins,reduce,smooth,software,choose,dismiss,failed:m=>loading.fail(m),progress:m=>loading.progress(m,'map'),
   rendered:()=>{if(el('query').disabled)el('query').disabled=false;loading.rendered('map');finishCurtain('map');}});
  const requestRebuild=rebuildQueue({
   pause:paintLoading,
   build:async snap=>buildInFrames(modelStages(T,snap,lite,assets,await prepareOverviewLandscape(snap,lite,streets),renderer.capabilities.maxTextureSize),framePause()),
   publish(next){const old={...model};Object.assign(model,next);disposeModel(old,next.scene);lighting();badge();},
   discard(next){disposeModel(next,model.scene);},busy(v){root.setAttribute('aria-busy',v?'true':'false');},failed(e){console.warn('Map draft rebuild failed',e);badge();}
  });
  const rebuild=()=>requestRebuild({...plan,places:plan.places.map(p=>({...p}))});
  ctx={T,el,panel,plan,base,camera,renderer,root,env,start,canRide:()=>game?.storyStatus?.().living??true,previews,light:lighting,rebuild,checkMap,...draft};
  for(const b of el('dock').children)b.onclick=()=>tool(b.dataset.tool);
  el('home').onclick=home;el('brand').onclick=()=>{dismiss();camera.opening();};
  el('start').onclick=()=>start(lastSpot?'resume':'gate-1');
  el('query').onfocus=el('query').oninput=search;
  el('query').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();el('panel').querySelector('button.oa-result')?.click();}};
  el('clear').onclick=()=>{dismiss();el('query').focus();};
  el('layers').onclick=layers;el('tour').onclick=tour;el('more').onclick=more;
  for(const id of ['auto','day','dusk','night'])el(id).onclick=()=>{if(section==='weather')dismiss();lighting(id);};
  if(__OWNER__){const br=el('brand');br.classList.add('oa-owner-brand');br.querySelector('span').textContent='STUDIO';br.title='Owner dashboard';br.setAttribute('aria-label','Owner dashboard');br.onclick=admin;}
  el('locate').onclick=()=>{dismiss();lastSpot?camera.locate(lastSpot.x,lastSpot.z):camera.home();};
  el('cancel').onclick=()=>{const ret=pendingFlight&&!transfer.busy;transfer.cancel();if(ret){dismiss();tour();}};
  document.addEventListener('keydown',e=>{
   if(root.hidden||corrections.active||document.querySelector('.oa-popup[open]')||e.altKey||e.metaKey||e.ctrlKey)return;
   if(!el('wait').hidden){if(e.key==='Escape')transfer.cancel();return;}
   if(e.key==='Escape')return closePanel();
   if(e.target.closest?.('input,select,textarea'))return;
   if(e.code==='KeyX'&&!e.repeat&&!root.classList.contains('oa-recording')){e.preventDefault();home();}
   else if(e.key==='/'){e.preventDefault();el('query').focus();}
   else if(e.code==='KeyF'&&!e.repeat&&!root.classList.contains('oa-recording'))report();
   else if(e.key==='+'||e.key==='=')el('plus').click();
   else if(e.key==='-')el('minus').click();
  });
  lighting();
 }
 setInterval(()=>{if(camera&&!root.hidden&&env.sync&&section!=='weather'&&env.hour!==klHour())lighting('auto');},30000);
 async function show(spot,all=false,holdForPreload=false,beforeDraw=null){
  discardCurtain();if(camera)el('query').disabled=true;lastSpot=spot;setOpen(true);
  loading.begin('map','Opening campus…',{delay:0});await paintLoading();
  if(beforeDraw&&!await beforeDraw()){loading.cancel();discardCurtain();setOpen(false);return;}
  if(!camera){
   await init();loading.progress('Drawing the map…','map',10/12);
   const rig=software?null:student?.(camera.schedule)?.model;
   const r=await camera.prepare(rig);
   if(!r.ready)throw Error('Map graphics preparation: '+r.reason);
  }
  if(holdForPreload){loading.begin('world','Loading walking scene…');bootStart(true);return;}
  loading.progress('Opening campus…','map',11/12);
  if(env.sync)lighting('auto');
  el('locate').hidden=!spot;
  const label=spot?'Resume walking':'Walk from Gate 1',st=el('start');
  st.querySelector('span').textContent=label;st.title=label;st.setAttribute('aria-label',label);
  dismiss();camera.show(spot);
  if(all)camera.home();else if(spot)camera.locate(spot.x,spot.z);else camera.opening();
  el('stage').focus({preventScroll:true});
  if(firstAdmin){firstAdmin=false;openStudio();}
 }
 const failStartup=e=>{console.error(e);loading.fail('Campus failed to load. Reopen to retry.');bootStart(false);};
 root.hidden=!initial;
 if(__OWNER__&&inboxOnly){setOpen(true);root.classList.add('oa-owner-landing');loading.begin('studio','Opening Owner Studio…');admin();loading.rendered('studio');}
 else if(initial)show(null,false,preload).catch(failStartup);else bootStart(true);
 return {show,boot,reveal,beginWalk(a){dismiss();start(a);},...(__OWNER__?{openStudio}:{}),
  async finishPreload(){await show(null);},
  setLight(hour,weather,sync=false){Object.assign(env,{hour,weather,manual:!sync,sync});if(model)lighting();},
  get active(){return !root.hidden;},
  get cameraIdle(){return !camera||camera.idle;},
  progress(m,fraction){
   if(Number.isFinite(fraction))walkFraction=fraction;
   if(m)phase=({'Loading Jalan Malinja…':'Loading surrounding area…','Preparing campus views…':'Preparing walking views…'})[m]||m;
   loading.progress(transfer.busy||preload&&!game?phase:m,'world',walkFraction);
  },
  ready(api){game=api;transfer.ready();}
 };
}
