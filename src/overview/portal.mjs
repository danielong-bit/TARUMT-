import {ownerPanel,ownerWorkspace} from './owner.mjs';
import {focusOwnerTool} from './owner-keyboard.mjs';
import {campusImage,paintLoading} from '../loading/loading.mjs';
import {handoff} from './handoff.mjs';
import {lightPreset,lightMode} from './clock.mjs';
import {openArrivalLane} from './frontage.mjs';
import {gatePlacement,loadCampusGate} from '../gate-model.mjs';
import gateFile from '../assets/gate1-blender.glb?inline';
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
import {flightMenu,flightApproach,flightSelection} from '../flight-menu.mjs';
import {albumPanel} from './album.mjs';
import {busSchedulePanel} from './bus-schedule-panel.mjs';
import {button,sources,inspect} from './tools.mjs';
import {openPlayerMore,openStoryOverview,openVisitJournal,restoreExplorerFocus} from './player-discovery.mjs';
import './portal.css';
import './tools.css';

export function portalUI({T,renderer,loading,previews,lite,touch,reduce,software,corrections,student,initial,preload=false,journal}){
 const root=document.getElementById('campus-portal');
 const el=id=>root.querySelector('#oa-'+id);
 let camera,plan,model,current=null,section='',game=null,curtain=null,curtainScene=null,bootStart,lastSpot=null,ctx,cleanup=null,previous=null;
 let studio=null,studioDock=null,studioActive=false,studioTool='inbox';
 const env=lightPreset('auto');
 const tools={nav:routePanel,weather:weatherPanel,flight:flightPanel,...(__OWNER__?{editor:editorPanel}:{}),album:albumPanel,bus:busSchedulePanel};
 const boot=new Promise(resolve=>{bootStart=resolve;});
 const pins=new Map();
 function endTool(){
  cleanup?.();cleanup=null;
  camera.overlay(null);
  if(previous){const {flat,...pose}=previous;camera.view(pose,flat);previous=null;}
  el('dock').hidden=true;
  root.classList.remove('oa-tooling');
  if(__OWNER__)updateStudioDock();
 }
 function dock(id){
  el('dock').hidden=false;
  root.classList.add('oa-tooling');
  for(const b of el('dock').children)b.setAttribute('aria-pressed',b.dataset.tool===id);
 }
 function tool(id,target){
  if(id==='tour')return tour();
  if(__OWNER__&&id==='admin')return admin();
  if(!tools[id])return;
  if(__OWNER__&&id==='editor'&&section==='editor'&&target===true){cleanup?.comparison?.(true);return;}
  if(id===section)return dismiss();
  if(__OWNER__&&studioActive&&id!=='editor'){studioActive=false;updateStudioDock();}
  dismiss();previous=camera.pose();
  cleanup=tools[id](ctx,target);dock(id);
  if(__OWNER__&&id==='editor'&&studioActive){studioTool=target===true?'align':'models';updateStudioDock();}
 }
 function dismiss(){
  endTool();
  section='';current=null;
  if(__OWNER__&&studioActive&&(studioTool==='models'||studioTool==='align'||studioTool==='metrics')){studioTool='inbox';updateStudioDock();}
  el('panel').hidden=true;el('query').value='';el('query').blur();
  root.classList.remove('oa-searching');el('panel').replaceChildren();camera.clear();
 }
 function dismissKeyboardPanel(){
  const oldSection=section;dismiss();
  return restoreExplorerFocus(oldSection,el('stage'));
 }
 function home(){
  if(transfer.busy)transfer.cancel();
  dismiss();camera.home();el('stage').focus({preventScroll:true});
 }
 function panel(id,title,content){
  section=id;
  const p=el('panel');
  camera.schedule();
  p.hidden=false;p.dataset.section=id;
  p.innerHTML=(title?'<div class="oa-title"><strong>'+title+'</strong>'+control('close','close','Close')+'</div>':'')+content;
  if(title)el('close').onclick=e=>e?.detail===0?dismissKeyboardPanel():dismiss();
  p.scrollTop=0;
  return p;
 }
 function report(){
  corrections.open({capture:camera.capture,place:current?.label});
 }
 let phase='Entering campus…';
 function discardCurtain(){
  curtain?.remove();curtain=null;curtainScene=null;
 }
 function showCurtain(scene,label){
  discardCurtain();
  if(loading.visible)return;
  curtain=document.createElement('div');
  curtain.className='oa-curtain';curtain.setAttribute('role','status');
  curtain.setAttribute('aria-label',label);curtainScene=scene;
  document.body.append(curtain);
 }
 function finishCurtain(scene){
  if(!curtain||curtainScene!==scene)return;
  const captured=curtain;
  curtain=null;curtainScene=null;
  captured.classList.add('oa-arrived');
  if(!captured.animate||reduce)return captured.remove();
  const fade=captured.animate([{opacity:1},{opacity:0}],{duration:180,easing:'ease-out',fill:'forwards'});
  fade.onfinish=fade.oncancel=()=>captured.remove();
 }
 let pendingFlight=null;
 const transfer=handoff({
  prepare(action,done,currentRequest){
   // A tool may have been displaying the route in plan view. Its 2D
   // projection and line overlay must not carry into the approach.
   const key=typeof action==='object'?action.start:action;
   pendingFlight=flightSelection(key);
   const approachKey=flightApproach(key);
   const point=key==='resume'&&lastSpot?{...lastSpot,arrival:key}:plan.places.find(p=>p.arrival===approachKey);
   const heading=game?.arrivals.find(p=>p.key===approachKey)?.yaw;
   // Give the descent its own frames. Starting the walking build in the
   // click handler used to starve both the approach and the loading dialog.
   async function arrived(){
    if(!currentRequest())return;
    const drained=camera.hold();
    if(!game)loading.begin('world',phase,{onCancel:transfer.cancel});
    await paintLoading();
    const ready=await drained;
    if(!currentRequest())return;
    if(!ready){transfer.cancel();return;}
    done();
    bootStart(true);
   }
   if(cleanup)dismiss();
   if(point&&!software&&!reduce)camera.approach(point,arrived,heading);
   else arrived();
  },
  enter(action){
   if(!game.enter(action,env))return false;
   // Keep the last presented frame in the shared canvas. Copying it to a
   // second canvas required another map render and a synchronous GPU readback.
   loading.begin('world','Preparing graphics…',{delay:200});
   showCurtain('world','Preparing graphics');
   endTool();camera.hide();root.hidden=true;
   document.body.classList.remove('oa-open');document.getElementById('entry').inert=false;
   game.fit();return true;
  },
  change(state){
   const waiting=state==='loading',failed=state==='unavailable';
   if(failed||state==='idle'){loading.cancel();camera.cancelApproach();}
   const box=el('wait');
   box.hidden=!(waiting||failed);
   root.classList.toggle('oa-waiting',!box.hidden);
   for(const child of root.children)if(child!==box)child.inert=!box.hidden;
   if(!box.hidden){
    box.firstChild.textContent=failed?(pendingFlight?'Flight unavailable · Open tours to retry':'Choose another entrance'):'';
    box.firstChild.hidden=!failed;
    el('cancel').focus({preventScroll:true});
   }else if(state==='idle'){
    el('stage').focus({preventScroll:true});
   }
  }
 });
 const start=transfer.start;
 function reveal(){
  loading.rendered('world');
  finishCurtain('world');
 }
 function choose(p,focusWalk=false){
  dismiss();current=p;camera.focus(p);
  const img=previews[p.preview];
  const walkable=!!p.arrival;
  const nearest=walkable?p:plan.places.filter(q=>q.arrival&&q.arrival!=='arena-roof').sort((a,b)=>Math.hypot(p.x-a.x,p.z-a.z)-Math.hypot(p.x-b.x,p.z-b.z))[0];
  panel('place',chip(p)+p.title,
   (img?'<img class="oa-view" alt="In-game view">':'')+
   '<p>'+p.label+' · '+categories[p.kind]+'</p>'+
   control('walk','walk','Enter walking mode',walkable?p.arrival==='arena-roof'?'Enter the rooftop sports field':'Walk from here':'Walk from nearby '+nearest.title)+
   (walkable?button('nav-to','path','Plan a route here'):'')+
   (p.kind==='bus'?button('bus-times','path','Published shuttle timetable'):'')+
   control('mark','edit','Report a map issue','Report map issue'));
  if(img)campusImage(el('panel').querySelector('.oa-view'),img);
  if(walkable)el('nav-to').onclick=e=>{
   tool('nav',p.arrival);
   if(e?.detail===0&&section==='nav')el('from')?.focus({preventScroll:true});
  };
  if(p.kind==='bus')el('bus-times').onclick=()=>tool('bus',p.title.includes('Wangsa Maju')?'wangsaMaju':undefined);
  const walk=el('walk');
  walk.setAttribute('aria-label',p.arrival==='arena-roof'?'Enter the rooftop sports field':(walkable?'Walk from ':'Walk from nearby ')+nearest.title);
  walk.onclick=()=>start(nearest.arrival);el('mark').onclick=report;
  if(focusWalk)walk.focus({preventScroll:true});
 }
 function search(){
  endTool();
  const q=el('query').value.trim();
  const favorites=['gate-1','arena-roof','library','rimba','yum-yum','swimming-pool'];
  const results=q?filterPlaces(plan.places,q):favorites.map(id=>plan.places.find(p=>p.arrival===id)).filter(Boolean);
  root.classList.toggle('oa-searching',!!q);
  const list=panel('search','',!results.length?'<p>No matching places found</p>':'');
  for(const p of results){
   const btn=document.createElement('button');btn.className='oa-result';
   btn.innerHTML=chip(p)+'<span>'+p.title+(p.label!==p.title?'<small>'+p.label+'</small>':'')+'</span>'+icon('arrow');
   btn.onclick=e=>choose(p,e?.detail===0);list.append(btn);
  }
 }
 function tour(){
  if(section==='tour')return dismiss();
  if(__OWNER__&&studioActive){studioActive=false;updateStudioDock();}
  dismiss();
  const entries=[
   ...(lastSpot?[['resume','walk','Resume walking']]:[]),
   ['gate-1','walk','Walk from Main Gate'],['arena-roof','sport','Start at Sky Field'],
   ...flightMenu.map(({action,icon,label})=>[action,icon,label]),
   ['classic','layers','Classic menu · 2026 / 2126']
  ];
  panel('tour','Campus tours',button('story-tour','book','First Lunch · Optional campus story')+button('visits-tour','target','Campus visit journal')+entries.map(([id,k,label])=>control('go-'+id,k,label,label+icon('arrow'))).join(''));
  dock('tour');
  el('story-tour').onclick=()=>storyPanel('tour');
  el('visits-tour').onclick=()=>visitsPanel('tour');
  for(const [id] of entries)el('go-'+id).onclick=()=>start(id);
 }
 let firstAdmin=__OWNER__&&location.pathname==='/admin';
 function updateStudioDock(){
  if(!__OWNER__||!studioDock)return;
  studioDock.show(studioActive,studioTool);camera?.schedule();
 }
 function studioAction(id,keyboard=false){
  if(!__OWNER__)return;
  if(id==='explore'){
   studioActive=false;studioTool='inbox';dismiss();updateStudioDock();if(keyboard)focusOwnerTool(el,id);return;
  }
  studioActive=true;studioTool=id;updateStudioDock();
  if(id==='inbox')return admin();
  if(id==='models'||id==='align'){
   // Switch the existing editor between modes without losing its undo
   // history, selection, camera pose or active draft.
   const compare=id==='align';
   if(section==='editor')cleanup?.comparison?.(compare);
   else tool('editor',compare);
   if(keyboard)focusOwnerTool(el,id);
   return;
  }
  const returnToTool=()=>{restoreStudioTool();if(keyboard)studioDock?.focus(id);};
  if(id==='review'){const dialog=inspect(ctx);dialog.addEventListener('close',returnToTool,{once:true});return;}
  if(id==='metrics'){if(section!=='stats')stats();studioTool='metrics';updateStudioDock();if(keyboard)focusOwnerTool(el,id);return;}
  if(id==='local')return corrections.list(returnToTool);
 }
 function restoreStudioTool(){
  if(!studioActive)return;
  studioTool=section==='editor'?(cleanup?.comparisonOpen?.()?'align':'models'):section==='stats'?'metrics':'inbox';updateStudioDock();
 }
 function admin(){
  if(!__OWNER__)return;
  studioActive=true;studioTool='inbox';updateStudioDock();
  studio??=ownerPanel({
   models:keyboard=>studioAction('models',keyboard),align:keyboard=>studioAction('align',keyboard),
   review:keyboard=>studioAction('review',keyboard),metrics:keyboard=>studioAction('metrics',keyboard),local:keyboard=>studioAction('local',keyboard),
   explore:keyboard=>studioAction('explore',keyboard),
   locate:({x,z})=>{if(section!=='editor')dismiss();camera.locate(x,z);},
   logout:()=>window.open('/signout-with-chatgpt?returnTo=%2F','_top'),
   closed:()=>{if(studioTool==='inbox')restoreStudioTool();}
  });
  studio.show();
 }
 function storyPanel(from='more'){
  if(__OWNER__&&studioActive){studioActive=false;updateStudioDock();}
  dismiss();
  openStoryOverview(ctx,{status:game?.storyStatus?.(),places:plan.places,from,
   onMap:choose,onDirections:arrival=>tool('nav',arrival),
   onBack:from==='tour'?tour:more});
 }
 function visitsPanel(from='more'){
  if(__OWNER__&&studioActive){studioActive=false;updateStudioDock();}
  dismiss();
  openVisitJournal(ctx,{journal,places:plan.places,from,onDirections:arrival=>tool('nav',arrival),onBack:from==='tour'?tour:more});
 }
 function more(){
  if(section==='more')return dismiss();
  dismiss();
  openPlayerMore(ctx,{owner:__OWNER__,protocol:location.protocol,online:navigator.onLine,
   fullscreenEnabled:document.fullscreenEnabled,fullscreen:!!document.fullscreenElement,
   actions:{
    studio:admin,login:()=>{if(navigator.onLine!==false&&['http:','https:'].includes(location.protocol))window.open('/admin','_top');else{dismiss();more();}},
    story:()=>storyPanel('more'),visits:()=>visitsPanel('more'),album:event=>{tool('album');if(event?.detail===0){const shoot=el('shoot');if(shoot&&!shoot.disabled&&shoot.getClientRects().length)shoot.focus({preventScroll:true});}},bus:()=>tool('bus'),stats,fix:report,'my-reports':()=>corrections.list(),
    full:()=>{
     const op=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
     op.then(dismiss).catch(()=>{if(el('full'))el('full').disabled=true;});
    },
    help:()=>{
     dismiss();panel('help','Controls and help','<p>Drag to pan, right-click and drag to rotate, scroll or pinch to zoom. X opens the full campus view.</p><p>Choose a place to start walking. Use WASD or the joystick to move and drag to turn. G opens the map, B returns, and L changes lighting.</p>');
    }
   }});
 }
 function stats(){
  if(section==='stats')return dismiss();
  dismiss();
  const counts=[[plan.places.length,'Map locations'],[plan.gates.length,'Gates'],[plan.courts.length,'Sports facilities'],[plan.places.filter(p=>p.arrival).length,'Walking entrances']];
  panel('stats','Campus statistics','<div class="oa-counts">'+counts.map(([v,k])=>'<div><b>'+v+'</b>'+k+'</div>').join('')+'</div>'+
   '<p>Kuala Lumpur Main Campus · '+plan.roads.length+' roads and footpaths</p>'+
   '<div class="oa-bars">'+Object.entries(categories).map(([k,label])=>{
    const n=plan.places.filter(p=>p.kind===k).length;
    return '<div class="oa-'+k+'">'+label+'<b>'+n+'</b><i style="width:'+n*100/plan.places.length+'%"></i></div>';
   }).join('')+'</div>'+button('proof','map','Aerial building reference')+button('sources','book','Sources')+(__OWNER__?control('list','edit','My map reports','My map reports'+icon('arrow')):''));
  el('proof').onclick=()=>inspect(ctx);
  el('sources').onclick=()=>sources(ctx);
  if(__OWNER__)el('list').onclick=()=>corrections.list();
 }
 function layers(){
  if(section==='layers')return dismiss();
  dismiss();
  panel('layers','Map layers',(__OWNER__?button('compare','layers','Satellite comparison'):'')+'<label>All labels<input type="checkbox" id="oa-all"></label>'+
   Object.entries(categories).map(([kind,label])=>'<label>'+chip({kind})+label+'<input type="checkbox" value="'+kind+'"></label>').join(''));
  if(__OWNER__)el('compare').onclick=()=>tool('editor',true);
  const all=el('all'),items=[...el('panel').querySelectorAll('input:not(#oa-all)')];
  function update(){
   for(const input of items)input.checked=!camera.excluded.has(input.value);
   all.checked=!camera.excluded.size;all.indeterminate=!all.checked&&camera.excluded.size!==items.length;camera.schedule();
  }
  for(const input of [...items,all])input.onchange=()=>{
   for(const item of input===all?items:[input])camera.excluded[input.checked?'delete':'add'](item.value);
   update();
  };
  update();
 }
 function lighting(value){
  if(typeof value==='string')Object.assign(env,lightPreset(value));
  model.light(env);
  for(const id of ['auto','day','dusk','night'])el(id).setAttribute('aria-pressed',String(id===lightMode(env)));
  el('auto').title='Malaysia time · '+String(Math.floor(env.hour)).padStart(2,'0')+':'+String(Math.round(env.hour%1*60)).padStart(2,'0');
  camera.schedule();
 }
 async function init(){
  setupUI(root);
  if(__OWNER__)studioDock=ownerWorkspace(root,studioAction);
  const pause=framePause();
  plan=campusPlan();
  await pause();
  const base=__OWNER__?campusPlan():null,draft=__OWNER__?prepareDraft(base,plan,()=>badge()):{changed:()=>false};
  const badge=()=>{
   const chip=el('draft');
   if(__OWNER__){
    const dirty=draft.dirty();
    chip.hidden=!draft.changed()&&!dirty;
    chip.textContent=dirty?'Unsaved draft':draft.origin()==='imported'?'Imported draft':'Local draft';
   }else chip.hidden=true;
  };
  badge();
  const group=document.createDocumentFragment();
  for(const p of plan.places){
   const pin=document.createElement('button');
   pin.className='oa-pin oa-'+p.kind;pin.title=p.label;pin.dataset.place=p.label;
   pin.innerHTML=chip(p)+'<b>'+p.title+'</b>';pin.onclick=e=>choose(p,e?.detail===0);
   pins.set(p,pin);group.append(pin);
  }
  el('pins').append(group);
  await pause();
  for(const [p,pin] of pins)p.width=pin.offsetWidth;
  const assets={student:()=>student?.(camera.schedule)};
  // Decode in parallel with the map. Warm the final gate in the same
  // pass so the first interaction never has to compile its materials.
  const image=async url=>{const img=new Image();img.src=url;await img.decode();return img;};
  const entranceReady=Promise.allSettled([loadCampusGate(gateFile),image(crestFile)]);
  loading.progress('Preparing campus terrain map…','map');
  let prepared=await prepareOverviewLandscape(plan,lite,districtRoads());
  loading.progress('Building campus overview…','map');
  model=await buildInFrames(modelStages(T,plan,lite,assets,prepared,renderer.capabilities.maxTextureSize),pause);prepared=null;
  const [gate,crest]=await entranceReady;
  if(gate.value){
   const entrance=openArrivalLane(T,gate.value);
   assets.entrance=()=>gatePlacement(entrance,0,0,lite,crest.value);
   model.upgrade(assets);
  }
  await pause();
  camera=makeCamera({T,root,renderer,model,plan,pins,reduce,software,choose,dismiss,failed:message=>loading.fail(message),progress:message=>loading.progress(message,'map'),rendered:()=>{
   loading.rendered('map');finishCurtain('map');
  }});
  const requestRebuild=rebuildQueue({
   pause:paintLoading,
   build:async snapshot=>buildInFrames(modelStages(T,snapshot,lite,assets,await prepareOverviewLandscape(snapshot,lite,districtRoads()),renderer.capabilities.maxTextureSize),framePause()),
   publish(next){
    // Some imported geometry/texture buffers are shared with the cached
    // entrance asset. Retain anything used by the new scene before disposal.
    const old={...model};Object.assign(model,next);
    disposeModel(old,next.scene);lighting();badge();
   },
   discard(next){disposeModel(next,model.scene);},
   busy(value){root.setAttribute('aria-busy',value?'true':'false');},
   failed(error){console.warn('Map draft rebuild failed',error);badge();}
  });
  function rebuild(){
   // applyDraft replaces the roads/wings/trees arrays, but mutates each
   // place in place to keep its existing pin. Snapshot the latter as well.
   return requestRebuild({...plan,places:plan.places.map(place=>({...place}))});
  }
  ctx={T,el,panel,plan,base,camera,renderer,root,env,start,previews,light:lighting,rebuild,checkMap,...draft};
  for(const b of el('dock').children)b.onclick=()=>tool(b.dataset.tool);
  el('home').onclick=home;
  el('brand').onclick=()=>{dismiss();camera.opening();};
  el('start').onclick=()=>start(lastSpot?'resume':'gate-1');
  el('query').onfocus=el('query').oninput=search;
  el('query').onkeydown=e=>{
   if(e.key!=='Enter'||e.isComposing||section!=='search')return;
   const first=el('panel').querySelector('.oa-result');
   if(first){e.preventDefault();first.click();}
  };
  el('clear').onclick=()=>{dismiss();el('query').focus();};
  el('layers').onclick=layers;el('tour').onclick=tour;el('more').onclick=more;
  for(const id of ['auto','day','dusk','night'])el(id).onclick=()=>{
   if(section==='weather')dismiss();
   lighting(id);
  };
  if(__OWNER__){
   el('brand').classList.add('oa-owner-brand');
   el('brand').querySelector('span').textContent='STUDIO';
   el('brand').title='Owner dashboard';
   el('brand').setAttribute('aria-label','Owner dashboard');
   el('brand').onclick=admin;
  }
  el('locate').onclick=()=>{dismiss();lastSpot?camera.locate(lastSpot.x,lastSpot.z):camera.home();};
  el('cancel').onclick=()=>{
   const returnToFlights=pendingFlight&&!transfer.busy;
   transfer.cancel();
   if(returnToFlights){dismiss();tour();}
  };
  document.addEventListener('keydown',e=>{
   if(root.hidden||corrections.active||document.querySelector('.oa-popup[open]')||e.altKey||e.metaKey||e.ctrlKey)return;
   if(!el('wait').hidden){
    if(e.key==='Escape')transfer.cancel();
    return;
   }
   if(e.key==='Escape'){if(dismissKeyboardPanel())e.preventDefault();return;}
   if(e.target.closest?.('input,select,textarea'))return;
   if(e.code==='KeyX'&&!e.repeat&&!root.classList.contains('oa-recording')){e.preventDefault();home();}
   if(e.key==='/'){e.preventDefault();el('query').focus();}
   if(e.code==='KeyF'&&!e.repeat&&!root.classList.contains('oa-recording'))report();
   if(e.key==='+'||e.key==='=')el('plus').click();
   if(e.key==='-')el('minus').click();
  });
  lighting();
 }
 // Continue local-time sync after closing the weather sheet.
 setInterval(()=>{
  if(!camera||root.hidden||!env.sync||section==='weather'||env.hour===klHour())return;
  lighting('auto');
 },30000);
 async function show(spot,all=false,holdForPreload=false,beforeDraw=null){
  discardCurtain();
  lastSpot=spot;root.hidden=false;document.body.classList.add('oa-open');document.getElementById('entry').inert=true;
  loading.begin('map','Opening campus…',{delay:camera?200:0});
  // The shared renderer may need to upload or relink on the first map
  // frame. Paint the existing curtain before that GPU call can run.
  // It is only removed when the actual map frame is presented.
  showCurtain('map','Opening campus');
  await paintLoading();
  if(beforeDraw&&!await beforeDraw()){
   loading.cancel();discardCurtain();root.hidden=true;document.body.classList.remove('oa-open');document.getElementById('entry').inert=false;return;
  }
  if(!camera){
   await init();
   loading.progress('Preparing map graphics…','map');
   const result=await camera.prepare();
   if(!result.ready)throw Error('Map graphics preparation: '+result.reason);
  }
  if(holdForPreload){
   // No gameplay or map rendering competes with startup preparation.
   // Keep the original opening dialog over the fully constructed world.
   loading.begin('world','Loading walking scene…');
   bootStart(true);
   return;
  }
  if(env.sync){lighting('auto');}
  el('locate').hidden=!spot;
  const label=spot?'Resume walking':'Walk from Gate 1';
  el('start').querySelector('span').textContent=label;
  el('start').title=label;el('start').setAttribute('aria-label',label);
  dismiss();camera.show(spot);
  if(all)camera.home();else if(spot)camera.locate(spot.x,spot.z);else camera.opening();
  el('stage').focus({preventScroll:true});
  if(firstAdmin){
   firstAdmin=false;
   const openStudio=()=>{if(!root.hidden&&!loading.failed)admin();};
   // Let the actual map frame retire and the opening modal close before
   // moving focus into the private dashboard.
   if(loading.visible)document.getElementById('loading-view').addEventListener('close',openStudio,{once:true});
   else openStudio();
  }
 }
 root.hidden=!initial;
 if(initial)show(null,false,preload).catch(error=>{console.error(error);loading.fail('Campus failed to load. Reopen to retry.');bootStart(false);});else bootStart(true);
 return {show,boot,reveal,
  initialEnvironment:()=>({...env}),
  async finishPreload(){
   await show(null);
  },
  setLight(hour,weather,sync=false){
   Object.assign(env,{hour,weather,manual:!sync,sync});
   if(model)lighting();
  },
  get active(){return !root.hidden;},
  progress(message){
   phase=({'Loading Jalan Malinja…':'Loading surrounding area…','Preparing campus views…':'Preparing walking views…'})[message]||message;
   loading.progress(transfer.busy||preload&&!game?phase:message);
  },
  ready(api){game=api;transfer.ready();}
 };
}
