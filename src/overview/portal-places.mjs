import {showLightMode} from '../light-picker.mjs';
import {fadeOverview} from './light-fade.mjs';
import {spotFooter,openBuilders} from '../contribute/dialog.mjs';
import {lightPreset,lightMode} from './clock.mjs';
import {campusImage} from '../loading/loading.mjs';
import {icon,control,chip} from './ui.mjs';
import {categories,filterPlaces} from './plan.mjs';
import {button,sources,inspect} from './tools.mjs';
import {openOverviewHelp,openPlayerMore,openStoryOverview} from './player-discovery.mjs';

export function portalPlaces(state){
 const {root,el,pins,previews,corrections,dismiss,tool,endTool,panel,start,report,admin}=state;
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
  const {plan,camera}=state;
  state.current=p;
  if(p.detail){const pin=addPin(p,el('pins'));p.width=pin.offsetWidth;pin.hidden=true;state.cleanup=()=>{pin.remove();pins.delete(p);state.current=null;camera.clear();};}
  camera.focus(p);
  if(p.status==='unmapped'){
   spotFooter(panel('place',chip(p)+p.title,''),p);
   return;
  }
  const img=previews[p.preview],nearest=p.start||p.arrival?null:plan.places.filter(q=>q.arrival&&q.arrival!=='arena-roof').sort((a,b)=>Math.hypot(p.x-a.x,p.z-a.z)-Math.hypot(p.x-b.x,p.z-b.z))[0];
  const walk=p.walk??(nearest?'Walk from nearby '+nearest.title:p.arrival==='arena-roof'?'Enter the rooftop sports field':'Walk from here'),dest=p.route||p.arrival;
  const box=panel('place',chip(p)+p.title,(img?'<img class="oa-view" alt="In-game view">':'')+
   '<p>'+(p.detail||p.label+' · '+categories[p.kind])+'</p>'+(p.details?'<div class="oa-choice" role="group" aria-label="Choose a number"></div>':'')+
   control('walk','walk',walk,walk)+(dest?button('nav-to','path',p.route?'Route to DK walkway':'Plan a route here'):'')+
   (p.kind==='bus'?button('bus-times','path','Published shuttle timetable'):''));
  spotFooter(box,p);
  if(p.details){
   const grp=box.querySelector('.oa-choice');
   p.details.forEach((pl,i)=>{const b=document.createElement('button');b.type='button';b.textContent=i+1;b.title=pl.title;b.setAttribute('aria-label',pl.title);b.onclick=()=>choose(pl);grp.append(b);});
  }
  if(img)campusImage(box.querySelector('.oa-view'),img);
  if(dest)el('nav-to').onclick=()=>tool('nav',dest);
  if(p.kind==='bus')el('bus-times').onclick=()=>tool('bus');
  el('walk').onclick=()=>start(p.start||p.arrival||nearest.arrival);
 }
 function search(){
  const {plan}=state;
  endTool();const q=el('query').value.trim();
  const results=q?filterPlaces(plan.places,q):['gate-1','yum-yum','citc','arena-roof','library','rimba','swimming-pool'].map(id=>plan.places.find(p=>p.arrival===id)).filter(Boolean);
  root.classList.toggle('oa-searching',!!q);
  const list=panel('search','',!results.length?'<p>No matching places found</p>':'');
  for(const p of results){
   const btn=document.createElement('button');btn.className='oa-result';
   btn.innerHTML=chip(p)+'<span>'+p.title+(p.label!==p.title?'<small>'+p.label+'</small>':'')+'</span>'+icon('arrow');
   btn.onclick=()=>choose(p);list.append(btn);
  }
 }
 function storyPanel(){
  state.leaveStudio();
  const {ctx,game,plan}=state;
  dismiss();
  openStoryOverview(ctx,{status:game?.storyStatus?.(),places:plan.places,onMap:choose,onDirections:a=>tool('nav',a),onBack:more});
 }
 function more(){
  const {ctx,section,lastSpot}=state;
  if(section==='more')return dismiss();dismiss();
  openPlayerMore(ctx,{reduced:state.motion.reduceMotion,owner:__OWNER__,protocol:location.protocol,online:navigator.onLine,resume:!!lastSpot,fullscreenEnabled:document.fullscreenEnabled,fullscreen:!!document.fullscreenElement,actions:{
   motion:()=>{state.setReduced(!state.motion.reduceMotion);state.camera.schedule();
    const button=el('motion'),label='Reduce Motion · '+(state.motion.reduceMotion?'On':'Off');
    button.lastChild.textContent=button.title=label;button.setAttribute('aria-label',label);},
   studio:admin,login:()=>{if(navigator.onLine!==false&&/^https?:$/.test(location.protocol))window.open('/admin','_top');else{dismiss();more();}},
   story:storyPanel,bus:()=>tool('bus'),directions:()=>tool('nav'),stats,fix:report,builders:()=>openBuilders(state.plan.places),'my-reports':()=>corrections.list(),
   'go-gate-1':()=>start('gate-1'),'go-arena-roof':()=>start('arena-roof'),'go-classic':()=>start('classic'),
   full:()=>(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).then(dismiss).catch(()=>{if(el('full'))el('full').disabled=true;}),
   help:()=>{dismiss();openOverviewHelp(ctx,more);}
  }});
 }
 function stats(){
  const {ctx,section,plan}=state;
  if(section==='stats')return dismiss();dismiss();
  const counts=[[plan.places.length,'Map locations'],[plan.gates.length,'Gates'],[plan.courts.length,'Sports facilities'],[plan.places.filter(p=>p.arrival).length,'Walking entrances']];
  panel('stats','Campus statistics','<div class="oa-counts">'+counts.map(([v,k])=>'<div><b>'+v+'</b>'+k+'</div>').join('')+'</div><p>Kuala Lumpur Main Campus · '+plan.roads.length+' roads and footpaths</p><div class="oa-bars">'+
   Object.entries(categories).map(([k,l])=>{const n=plan.places.filter(p=>p.kind===k).length;return '<div class="oa-'+k+'">'+l+'<b>'+n+'</b><i style="width:'+n*100/plan.places.length+'%"></i></div>';}).join('')+
   '</div>'+button('proof','map','Aerial building reference')+button('sources','book','Sources')+(__OWNER__?control('list','edit','My map reports','My map reports'+icon('arrow')):''));
  el('proof').onclick=()=>inspect(ctx);el('sources').onclick=()=>sources(ctx);if(__OWNER__)el('list').onclick=()=>corrections.list();
 }
 function layers(){
  const {camera,section}=state;
  if(section==='layers')return dismiss();dismiss();
  panel('layers','Map layers',(__OWNER__?button('compare','layers','Satellite comparison'):'')+'<label>All labels<input type="checkbox" id="oa-all"></label>'+
   Object.entries(categories).map(([k,l])=>'<label>'+chip({kind:k})+l+'<input type="checkbox" value="'+k+'"></label>').join(''));
  if(__OWNER__)el('compare').onclick=()=>tool('editor',true);
  const all=el('all'),items=[...el('panel').querySelectorAll('input:not(#oa-all)')];
  const upd=()=>{for(const i of items)i.checked=!camera.excluded.has(i.value);all.checked=!camera.excluded.size;all.indeterminate=!all.checked&&camera.excluded.size!==items.length;camera.layout();};
  for(const i of [...items,all])i.onchange=()=>{for(const x of i===all?items:[i])camera.excluded[i.checked?'delete':'add'](x.value);upd();};
  upd();
 }
 return {choose,addPin,search,stats,more,layers};
}

export function wirePortal(state){
 const {root,el,corrections,tool,home,dismiss,camera,start,search,layers,tour,more,lighting,admin,transfer,closePanel,report}=state;
  for(const b of el('dock').children)b.onclick=()=>tool(b.dataset.tool);
  el('home').onclick=home;el('brand').onclick=()=>{dismiss();camera.opening();};
  el('start').onclick=()=>start(state.lastSpot?'resume':'gate-1');
  el('query').onfocus=el('query').oninput=search;
  el('query').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();el('panel').querySelector('button.oa-result')?.click();}};
  el('clear').onclick=()=>{dismiss();el('query').focus();};
  el('layers').onclick=layers;el('tour').onclick=tour;el('more').onclick=more;
  for(const id of ['auto','day','dusk','night'])el(id).onclick=()=>{if(state.section==='weather')dismiss();lighting(id);};
  if(__OWNER__){const br=el('brand');br.classList.add('oa-owner-brand');br.querySelector('span').textContent='STUDIO';br.title='Owner dashboard';br.setAttribute('aria-label','Owner dashboard');br.onclick=admin;}
  el('locate').onclick=()=>{dismiss();state.lastSpot?camera.locate(state.lastSpot.x,state.lastSpot.z):camera.home();};
  el('cancel').onclick=()=>{const ret=state.pendingFlight&&!transfer.busy;transfer.cancel();if(ret){dismiss();tour();}};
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
}

export function applyLighting(ctx,value){
 const {env,el}=ctx;
 if(typeof value==='string')Object.assign(env,lightPreset(value));
 showLightMode(lightMode(env));
 el('auto').title='Follow Malaysia time';
 fadeOverview(ctx);
}
