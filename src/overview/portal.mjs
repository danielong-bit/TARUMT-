import {openArrivalLane} from './frontage.mjs';
import {gatePlacement,loadCampusGate} from '../gate-model.mjs';
import gateFile from '../assets/gate1-blender.glb?inline';
import crestFile from '../assets/gate-tar-umt.webp?inline';
import {campusPlan,categories,filterPlaces} from './plan.mjs';
import {createModel} from './model.mjs';
import {makeCamera} from './camera.mjs';
import {setupUI,icon,control,chip} from './ui.mjs';
import {checkMap} from './proof.mjs';
import {disposeModel} from './draft.mjs';
import {prepareDraft,editorPanel} from './editor.mjs';
import {routePanel} from './route-panel.mjs';
import {klHour} from '../student-flow.mjs';
import {weatherPanel,periodAt} from './weather.mjs';
import {flightPanel} from './flight.mjs';
import {albumPanel} from './album.mjs';
import {button,sources,inspect} from './tools.mjs';
import './portal.css';
import './tools.css';

export function portalUI({T,renderer,previews,lite,touch,reduce,software,corrections,student,initial}){
 const root=document.getElementById('campus-portal');
 const el=id=>root.querySelector('#oa-'+id);
 let camera,plan,model,current=null,section='',game=null,waiting=null,bootStart,lastSpot=null,ctx,cleanup=null,previous=null;
 const env={hour:15,weather:'clear',manual:false,sync:false};
 const tools={nav:routePanel,weather:weatherPanel,flight:flightPanel,editor:editorPanel,album:albumPanel};
 const boot=new Promise(resolve=>{bootStart=resolve;});
 const pins=new Map();
 function tab(id='home'){
  for(const k of ['home','tour','stats'])el(k).setAttribute('aria-pressed',k===id);
 }
 function highlight(p){
  for(const btn of root.querySelectorAll('[data-stop]'))btn.setAttribute('aria-pressed',p?!!p.arrival&&btn.dataset.stop===p.arrival:!btn.dataset.stop);
 }
 function endTool(){
  cleanup?.();cleanup=null;
  camera.overlay(null);
  if(previous){const {flat,...pose}=previous;camera.view(pose,flat);previous=null;}
  el('dock').hidden=true;root.querySelector('.oa-strip').hidden=false;
  root.classList.remove('oa-tooling');
 }
 function dock(id){
  el('dock').hidden=false;root.querySelector('.oa-strip').hidden=true;
  root.classList.add('oa-tooling');tab('tour');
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
  root.classList.remove('oa-searching');el('panel').replaceChildren();tab();highlight();camera.clear();
 }
 function home(){
  if(waiting)el('cancel').click();
  dismiss();camera.home();el('stage').focus({preventScroll:true});
 }
 function panel(id,title,content){
  section=id;
  const p=el('panel');
  tab(id==='tour'||id==='stats'?id:'home');
  p.hidden=false;p.dataset.section=id;
  p.innerHTML=(title?'<div class="oa-title"><strong>'+title+'</strong>'+control('close','close','关闭')+'</div>':'')+content;
  if(title)el('close').onclick=home;
  p.scrollTop=0;
  return p;
 }
 function report(){
  const view=camera.snapshot();
  corrections.open({source:renderer.domElement,view,place:current?.label,point:camera.point});
 }
 function start(action){
  waiting=action;
  if(!game){
   el('wait').hidden=false;el('wait').firstChild.textContent='正在载入漫游场景…';
   bootStart();return;
  }
  if(!game.enter(action,env)){
   el('wait').hidden=false;el('wait').firstChild.textContent='此处暂时无法进入，请换一个入口';
   return;
  }
  waiting=null;el('wait').hidden=true;endTool();camera.hide();root.hidden=true;
  document.body.classList.remove('oa-open');document.getElementById('entry').inert=false;
  game.fit();
 }
 function choose(p){
  dismiss();current=p;highlight(p);camera.focus(p);
  const img=previews[p.preview];
  const walkable=!!p.arrival;
  const nearest=walkable?p:plan.places.filter(q=>q.arrival).sort((a,b)=>Math.hypot(p.x-a.x,p.z-a.z)-Math.hypot(p.x-b.x,p.z-b.z))[0];
  panel('place',chip(p)+p.title,
   (img?'<img class="oa-view" alt="游戏内场景">':'')+
   '<p>'+p.label+' · '+categories[p.kind]+'</p>'+
   control('walk','walk','进入漫游',walkable?'从这里步行':'从附近的'+nearest.title+'进入')+
   (walkable?button('nav-to','path','规划到这里的路线'):'')+
   control('mark','edit','反馈地图问题','地图纠错'));
  if(img)el('panel').querySelector('.oa-view').src=img;
  if(walkable)el('nav-to').onclick=()=>tool('nav',p.arrival);
  el('walk').onclick=()=>start(nearest.arrival);el('mark').onclick=report;
 }
 function search(){
  endTool();
  const q=el('query').value.trim(),results=filterPlaces(plan.places,q);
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
  if(value!==undefined){env.sync=false;env.manual=true;env.hour=value?21:15;}
  const night=periodAt(env.hour)==='night';
  root.classList.toggle('oa-dark',night);model.light(env);
  el('day').setAttribute('aria-pressed',!night);el('night').setAttribute('aria-pressed',night);
  camera.schedule();
 }
 function init(){
  setupUI(root,previews);
  plan=campusPlan();
  const base=campusPlan(),draft=prepareDraft(base,plan);
  const badge=()=>el('draft').hidden=!draft.changed();
  badge();
  for(const p of plan.places){
   const pin=document.createElement('button');
   pin.className='oa-pin oa-'+p.kind;pin.title=p.label;pin.dataset.place=p.label;
   pin.innerHTML=chip(p)+'<b>'+p.title+'</b>';pin.onclick=()=>choose(p);
   pins.set(p,pin);el('pins').append(pin);
  }
  for(const [p,pin] of pins)p.width=pin.offsetWidth;
  const assets={student:()=>student?.(camera.schedule)};
  model=createModel(T,plan,lite,assets);
  // Keep the map interactive while the embedded textures and GLB decode.
  const image=async url=>{const img=new Image();img.src=url;await img.decode();return img;};
  Promise.allSettled([loadCampusGate(gateFile),image(crestFile)]).then(([gate,crest])=>{
   if(gate.value){
    const entrance=openArrivalLane(T,gate.value);
    assets.entrance=()=>gatePlacement(entrance,0,0,lite,crest.value);
   }
   if(assets.entrance){model.upgrade(assets);camera.schedule();}
  });
  camera=makeCamera({T,root,renderer,model,plan,pins,reduce,software,choose,dismiss});
  function rebuild(){
   const next=createModel(T,plan,lite,assets);
   disposeModel(model);Object.assign(model,next);
   lighting();badge();
  }
  ctx={T,el,panel,plan,base,camera,renderer,root,env,start,previews,light:lighting,rebuild,checkMap,...draft};
  for(const b of el('dock').children)b.onclick=()=>tool(b.dataset.tool);
  el('brand').onclick=el('home').onclick=home;
  el('query').onfocus=el('query').oninput=search;
  el('query').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)el('panel').querySelector('button')?.click();};
  el('clear').onclick=()=>{dismiss();el('query').focus();};
  el('layers').onclick=layers;el('tour').onclick=tour;el('stats').onclick=stats;
  for(const id of ['night','day'])el(id).onclick=()=>{
   lighting(id==='night');
   if(section==='weather')el(id==='night'?'t3':'t1').click();
  };
  el('fix').onclick=report;
  el('locate').onclick=()=>{dismiss();lastSpot?camera.locate(lastSpot.x,lastSpot.z):camera.home();};
  el('full').hidden=!document.fullscreenEnabled;
  el('full').onclick=()=>{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{el('full').hidden=true;});};
  el('help').onclick=()=>{
   if(section==='help')return dismiss();
   dismiss();panel('help','操作帮助','<p>按 X 回到全校视角。拖动平移，滚轮或双指缩放。按住右键拖动可旋转视角。</p><p>点击标注进入步行。WASD 或摇杆可接管自动步行，N 关闭导航。G 地图，B 鸟瞰，F 纠错。</p><p>从「漫游导览」选择航拍或编辑。保存草稿仅更新本机总览，路线和碰撞沿用游戏地图。</p>');
  };
  for(const btn of root.querySelectorAll('[data-stop]')){
   const p=plan.places.find(p=>p.arrival===btn.dataset.stop&&p.arrival);
   btn.onclick=p?()=>choose(p):el('home').onclick;
  }
  el('cancel').onclick=()=>{waiting=null;el('wait').hidden=true;};
  document.addEventListener('keydown',e=>{
   if(root.hidden||corrections.active||document.querySelector('.oa-popup[open]')||e.altKey||e.metaKey||e.ctrlKey)return;
   if(e.key==='Escape'){if(waiting)el('cancel').click();else dismiss();}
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
 function show(spot){
  lastSpot=spot;root.hidden=false;document.body.classList.add('oa-open');document.getElementById('entry').inert=true;
  if(!camera)init();
  if(env.sync){env.hour=klHour();lighting();}
  dismiss();camera.show(spot);
  camera.home();
  el('stage').focus({preventScroll:true});
 }
 root.hidden=!initial;
 if(initial)show(null);else bootStart();
 return {show,boot,get active(){return !root.hidden;},
  progress(message){
   if(waiting)el('wait').firstChild.textContent=({'Loading buildings…':'正在载入建筑…','Loading streets…':'正在载入道路…','Preparing terrain…':'正在整理地形…','Loading Jalan Malinja…':'正在载入周边环境…','Preparing campus views…':'正在准备步行视角…'})[message]||message;
  },
  ready(api){game=api;if(waiting)start(waiting);}
 };
}
