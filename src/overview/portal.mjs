import {campusImage,paintLoading} from '../loading/loading.mjs';
import {handoff} from './handoff.mjs';
import {evening} from '../campus-evening.mjs';
import {openArrivalLane} from './frontage.mjs';
import {gatePlacement,loadCampusGate} from '../gate-model.mjs';
import gateFile from '../assets/gate1-blender.glb?inline';
import crestFile from '../assets/gate-tar-umt.webp?inline';
import {campusPlan,categories,filterPlaces} from './plan.mjs';
import {modelStages} from './model.mjs';
import {buildInFrames,framePause} from '../build-stages.mjs';
import {makeCamera} from './camera.mjs';
import {setupUI,icon,control,chip} from './ui.mjs';
import {checkMap} from './proof.mjs';
import {disposeModel} from './draft.mjs';
import {rebuildQueue} from './rebuild-queue.mjs';
import {prepareDraft,editorPanel} from './editor.mjs';
import {routePanel} from './route-panel.mjs';
import {klHour} from '../student-flow.mjs';
import {weatherPanel,periodAt} from './weather.mjs';
import {flightPanel} from './flight.mjs';
import {albumPanel} from './album.mjs';
import {button,sources,inspect} from './tools.mjs';
import './portal.css';
import './tools.css';

export function portalUI({T,renderer,loading,previews,lite,touch,reduce,software,corrections,student,initial}){
 const root=document.getElementById('campus-portal');
 const el=id=>root.querySelector('#oa-'+id);
 let camera,plan,model,current=null,section='',game=null,curtain=null,curtainScene=null,bootStart,lastSpot=null,ctx,cleanup=null,previous=null;
 const env={hour:evening.hour,weather:evening.weather,manual:false,sync:false};
 const tools={nav:routePanel,weather:weatherPanel,flight:flightPanel,editor:editorPanel,album:albumPanel};
 const boot=new Promise(resolve=>{bootStart=resolve;});
 const pins=new Map();
 function endTool(){
  cleanup?.();cleanup=null;
  camera.overlay(null);
  if(previous){const {flat,...pose}=previous;camera.view(pose,flat);previous=null;}
  el('dock').hidden=true;
  root.classList.remove('oa-tooling');
 }
 function dock(id){
  el('dock').hidden=false;
  root.classList.add('oa-tooling');
  for(const b of el('dock').children)b.setAttribute('aria-pressed',b.dataset.tool===id);
 }
 function tool(id,target){
  if(id==='tour')return tour();
  if(id===section)return dismiss();
  dismiss();previous=camera.pose();
  cleanup=tools[id](ctx,target);dock(id);
 }
 function dismiss(){
  endTool();
  section='';current=null;el('panel').hidden=true;el('query').value='';el('query').blur();
  root.classList.remove('oa-searching');el('panel').replaceChildren();camera.clear();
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
  p.innerHTML=(title?'<div class="oa-title"><strong>'+title+'</strong>'+control('close','close','关闭')+'</div>':'')+content;
  if(title)el('close').onclick=dismiss;
  p.scrollTop=0;
  return p;
 }
 function report(){
  corrections.open({capture:camera.capture,place:current?.label});
 }
 let phase='正在进入校园…';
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
 const transfer=handoff({
  prepare(action,done,currentRequest){
   // A tool may have been displaying the route in plan view. Its 2D
   // projection and line overlay must not carry into the approach.
   const key=typeof action==='object'?action.start:action;
   const point=key==='resume'&&lastSpot?{...lastSpot,arrival:key}:plan.places.find(p=>p.arrival===key);
   const heading=game?.arrivals.find(p=>p.key===key)?.yaw;
   // Give the descent its own frames. Starting the walking build in the
   // click handler used to starve both the approach and the loading dialog.
   async function arrived(){
    if(!currentRequest())return;
    camera.hold();
    if(!game)loading.begin('world',phase,{onCancel:transfer.cancel});
    await paintLoading();
    if(!currentRequest())return;
    done();
    bootStart();
   }
   if(cleanup)dismiss();
   if(point&&!software&&!reduce)camera.approach(point,arrived,heading);
   else arrived();
  },
  enter(action){
   if(!game.enter(action,env))return false;
   // Keep the last presented frame in the shared canvas. Copying it to a
   // second canvas required another map render and a synchronous GPU readback.
   loading.begin('world','正在准备画面…',{delay:200});
   showCurtain('world','正在准备画面');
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
    box.firstChild.textContent=failed?'请换一个入口':'';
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
 function choose(p){
  dismiss();current=p;camera.focus(p);
  const img=previews[p.preview];
  const walkable=!!p.arrival;
  const nearest=walkable?p:plan.places.filter(q=>q.arrival&&q.arrival!=='arena-roof').sort((a,b)=>Math.hypot(p.x-a.x,p.z-a.z)-Math.hypot(p.x-b.x,p.z-b.z))[0];
  panel('place',chip(p)+p.title,
   (img?'<img class="oa-view" alt="游戏内场景">':'')+
   '<p>'+p.label+' · '+categories[p.kind]+'</p>'+
   control('walk','walk','进入漫游',walkable?p.arrival==='arena-roof'?'进入屋顶球场':'从这里步行':'从附近的'+nearest.title+'进入')+
   (walkable?button('nav-to','path','规划到这里的路线'):'')+
   control('mark','edit','反馈地图问题','地图纠错'));
  if(img)campusImage(el('panel').querySelector('.oa-view'),img);
  if(walkable)el('nav-to').onclick=()=>tool('nav',p.arrival);
  el('walk').onclick=()=>start(nearest.arrival);el('mark').onclick=report;
 }
 function search(){
  endTool();
  const q=el('query').value.trim();
  const favorites=['gate-1','arena-roof','library','rimba','yum-yum','swimming-pool'];
  const results=q?filterPlaces(plan.places,q):favorites.map(id=>plan.places.find(p=>p.arrival===id)).filter(Boolean);
  root.classList.toggle('oa-searching',!!q);
  const list=panel('search','',!results.length?'<p>未找到相关地点</p>':'');
  for(const p of results){
   const btn=document.createElement('button');btn.className='oa-result';
   btn.innerHTML=chip(p)+'<span>'+p.title+(p.label!==p.title?'<small>'+p.label+'</small>':'')+'</span>'+icon('arrow');
   btn.onclick=()=>choose(p);list.append(btn);
  }
 }
 function tour(){
  if(section==='tour')return dismiss();
  dismiss();
  const entries=[
   ...(lastSpot?[['resume','walk','继续漫游']]:[]),
   ['gate-1','walk','从正门步行'],['arena-roof','sport','从空中球场出发'],
   ...(!touch?[['flight-start','flight','自动飞行导览'],['manual-flight','path','自由飞行']]:[]),
   ['classic','layers','原版菜单 · 2026 / 2126']
  ];
  panel('tour','漫游导览',entries.map(([id,k,label])=>control('go-'+id,k,label,label+icon('arrow'))).join(''));
  dock('tour');
  for(const [id] of entries)el('go-'+id).onclick=()=>start(id);
 }
 function more(){
  if(section==='more')return dismiss();
  dismiss();
  panel('more','更多选项',button('stats','stats','校园数据')+button('fix','edit','地图纠错')+
   button('help','help','操作帮助')+(document.fullscreenEnabled?button('full','full',document.fullscreenElement?'退出全屏':'全屏'):''));
  el('stats').onclick=stats;el('fix').onclick=report;
  if(el('full'))el('full').onclick=()=>{
   const op=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
   op.then(dismiss).catch(()=>{if(el('full'))el('full').disabled=true;});
  };
  el('help').onclick=()=>{
   dismiss();panel('help','操作帮助','<p>拖动平移，右键旋转，滚轮或双指缩放。X 查看全校。</p><p>点击地点进入步行。WASD 或摇杆移动，拖动转向。G 地图，B 返回，L 切换光线。</p>');
  };
 }
 function stats(){
  if(section==='stats')return dismiss();
  dismiss();
  const counts=[[plan.places.length,'地图地点'],[plan.gates.length,'校门'],[plan.courts.length,'场地'],[plan.places.filter(p=>p.arrival).length,'步行起点']];
  panel('stats','校园数据','<div class="oa-counts">'+counts.map(([v,k])=>'<div><b>'+v+'</b>'+k+'</div>').join('')+'</div>'+
   '<p>吉隆坡主校区 · '+plan.roads.length+' 段道路与步道</p>'+
   '<div class="oa-bars">'+Object.entries(categories).map(([k,label])=>{
    const n=plan.places.filter(p=>p.kind===k).length;
    return '<div class="oa-'+k+'">'+label+'<b>'+n+'</b><i style="width:'+n*100/plan.places.length+'%"></i></div>';
   }).join('')+'</div>'+button('proof','map','楼名俯视核对图')+button('sources','book','资料来源')+control('list','edit','我的纠错','我的纠错'+icon('arrow')));
  el('proof').onclick=()=>inspect(ctx);
  el('sources').onclick=()=>sources(ctx);
  el('list').onclick=()=>corrections.list();
 }
 function layers(){
  if(section==='layers')return dismiss();
  dismiss();
  panel('layers','地图图层',button('compare','layers','卫星对照')+'<label>全部标注<input type="checkbox" id="oa-all"></label>'+
   Object.entries(categories).map(([kind,label])=>'<label>'+chip({kind})+label+'<input type="checkbox" value="'+kind+'"></label>').join(''));
  el('compare').onclick=()=>tool('editor',true);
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
  if(value!==undefined){env.sync=false;env.manual=true;env.hour=value?evening.hour:14;env.weather=value?evening.weather:'clear';}
  const night=periodAt(env.hour)==='night';
  root.classList.toggle('oa-dark',night);model.light(env);
  el('day').setAttribute('aria-pressed',!night);el('night').setAttribute('aria-pressed',night);
  camera.schedule();
 }
 async function init(){
  setupUI(root);
  const pause=framePause();
  plan=campusPlan();
  await pause();
  const base=campusPlan(),draft=prepareDraft(base,plan);
  const badge=()=>el('draft').hidden=!draft.changed();
  badge();
  const group=document.createDocumentFragment();
  for(const p of plan.places){
   const pin=document.createElement('button');
   pin.className='oa-pin oa-'+p.kind;pin.title=p.label;pin.dataset.place=p.label;
   pin.innerHTML=chip(p)+'<b>'+p.title+'</b>';pin.onclick=()=>choose(p);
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
  model=await buildInFrames(modelStages(T,plan,lite,assets),pause);
  const [gate,crest]=await entranceReady;
  if(gate.value){
   const entrance=openArrivalLane(T,gate.value);
   assets.entrance=()=>gatePlacement(entrance,0,0,lite,crest.value);
   model.upgrade(assets);
  }
  await pause();
  camera=makeCamera({T,root,renderer,model,plan,pins,reduce,software,choose,dismiss,rendered:()=>{
   loading.rendered('map');finishCurtain('map');
  }});
  const requestRebuild=rebuildQueue({
   pause:paintLoading,
   build:snapshot=>buildInFrames(modelStages(T,snapshot,lite,assets),framePause()),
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
  el('query').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)el('panel').querySelector('button')?.click();};
  el('clear').onclick=()=>{dismiss();el('query').focus();};
  el('layers').onclick=layers;el('tour').onclick=tour;el('more').onclick=more;
  for(const id of ['night','day'])el(id).onclick=()=>{
   lighting(id==='night');
   if(section==='weather')el(id==='night'?'t3':'t1').click();
  };
  el('locate').onclick=()=>{dismiss();lastSpot?camera.locate(lastSpot.x,lastSpot.z):camera.home();};
  el('cancel').onclick=transfer.cancel;
  document.addEventListener('keydown',e=>{
   if(root.hidden||corrections.active||document.querySelector('.oa-popup[open]')||e.altKey||e.metaKey||e.ctrlKey)return;
   if(!el('wait').hidden){
    if(e.key==='Escape')transfer.cancel();
    return;
   }
   if(e.key==='Escape'){dismiss();return;}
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
  if(root.hidden||!env.sync||section==='weather'||env.hour===klHour())return;
  env.hour=klHour();lighting();
 },30000);
 async function show(spot,all=false){
  discardCurtain();
  lastSpot=spot;root.hidden=false;document.body.classList.add('oa-open');document.getElementById('entry').inert=true;
  loading.begin('map','正在打开校园…',{delay:camera?200:0});
  // The shared renderer may need to upload or relink on the first map
  // frame. Paint the existing curtain before that GPU call can run.
  // It is only removed when the actual map frame is presented.
  showCurtain('map','正在打开校园');
  await paintLoading();
  if(!camera){
   await init();
   await camera.prepare();
  }
  if(env.sync){env.hour=klHour();lighting();}
  el('locate').hidden=!spot;
  const label=spot?'继续步行':'从正门步行';
  el('start').querySelector('span').textContent=label;
  el('start').title=label;el('start').setAttribute('aria-label',label);
  dismiss();camera.show(spot);
  if(all)camera.home();else if(spot)camera.locate(spot.x,spot.z);else camera.opening();
  el('stage').focus({preventScroll:true});
 }
 root.hidden=!initial;
 if(initial)show(null);else bootStart();
 return {show,boot,reveal,
  setLight(hour,weather){
   Object.assign(env,{hour,weather,manual:true,sync:false});
   if(model)lighting();
  },
  get active(){return !root.hidden;},
  progress(message){
   phase=({'Loading buildings…':'正在载入建筑…','Loading streets…':'正在载入道路…','Preparing terrain…':'正在整理地形…','Loading Jalan Malinja…':'正在载入周边环境…','Preparing campus views…':'正在准备步行视角…','Preparing graphics…':'正在准备画面…'})[message]||message;
   loading.progress(transfer.busy?phase:message);
  },
  ready(api){game=api;transfer.ready();}
 };
}
