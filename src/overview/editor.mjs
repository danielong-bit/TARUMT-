import {nearbyModel} from './owner-review.mjs';
import {localLoading} from '../loading/loading.mjs';
import {button,lineLayer,selectOptions,saveFile,inspect} from './tools.mjs';
import {emptyDraft,readDraft,editGroups,applyDraft,validPosition} from './draft.mjs';
import {satelliteControls,satelliteLayer} from './satellite.mjs';
const key='tarumt-kl-model-v1';
const count=d=>Object.keys(d.buildings).length+Object.keys(d.roads).length+d.trees.length;
const round=v=>Math.round(v*10)/10;
const coord=([x,z])=>({x:round(x),z:round(z)});
export function prepareDraft(base,plan){
 const groups=editGroups(base);
 const load=()=>readDraft(JSON.parse(localStorage.getItem(key)),base,groups);
 let current=emptyDraft();
 const packaged=document.querySelector('meta[name="tarumt-draft"]');
 try{
  current=(packaged?readDraft(JSON.parse(decodeURIComponent(packaged.content)),base,groups):load())??current;
 }catch{}
 applyDraft(plan,base,groups,current);
 return {groups,load,changed:()=>!!count(current),read:()=>current,
  apply(next){current=next;applyDraft(plan,base,groups,next);}
 };
}
const extraNames=['Pool Parking','A ↔ B','B ↔ Rimba','Administration frontage','Yum Yum ↔ C','Rimba South','Rimba West','Rimba East','TTSS','Malinja South','Malinja','Tumbuhan','LRT Walkway'];
const roadName=(r,i)=>String(i+1).padStart(2,'0')+' · '+(r[3]?.replaceAll('-',' ')??extraNames[i-66])+(r[0]==='walk'?' · Footpath':'');
export function editorPanel(ctx,compare=false){
 const {panel,el,camera,plan,base,groups,load,read,apply,rebuild}=ctx;
 const memory=ctx.editorMemory??={undo:[],type:'build',building:'Library',road:0};
 const undo=memory.undo;
 const template=document.querySelector('meta[name="tarumt-template"]');
 panel('editor','Model editor',satelliteControls+
  '<div class="oa-choice">'+button('build','','Buildings')+button('road','','Roads')+button('tree','','Trees')+'</div>'+
  '<label>Select<select id="oa-part"></select></label>'+
  '<label id="oa-range"><span></span><input type="range"><output></output></label>'+
  '<div id="oa-nudge" class="oa-choice">'+['West','North','South','East'].map((s,i)=>button('n'+i,'',s+' 1 m')).join('')+'</div>'+
  '<p id="oa-tip"></p><div class="oa-choice">'+button('undo','undo','Undo')+button('save','check','Save locally')+button('load','','Load')+'</div>'+
  '<div class="oa-choice">'+button('export','','Export draft')+button('import','','Import draft')+button('reset','','Reset')+'</div>'+
  '<input type="file" hidden accept=".json,application/json" id="oa-file">'+
  (template?button('copy','download','Download draft HTML'):'')+
  '<small id="oa-edited" role="status"></small>'+button('proof','map','Check building names and positions'));
 const satellite=satelliteLayer(ctx),line=lineLayer(ctx),part=el('part'),range=el('range'),slider=range.querySelector('input'),value=range.querySelector('output');
 const status=el('edited');
 const marker=document.createElement('span');
 marker.className='oa-review-pin';marker.hidden=true;marker.textContent='Reported spot';
 el('stage').append(marker);
 let report=null;
 let type='',building=memory.building,road=memory.road,closed=false,editGeneration=0;
 function feedback(text){status.textContent=text||('Overview draft · '+count(read())+' edits · Walking map unchanged');}
 function applyChange(data,remember=true){
  const validated=readDraft(data,base,groups);
  if(!validated){feedback('Location outside campus or incompatible draft');refresh();return;}
  if(JSON.stringify(validated)===JSON.stringify(read()))return;
  if(remember){undo.push(read());if(undo.length>40)undo.shift();}
  apply(validated);refresh();feedback('Updating overview draft…');
  const generation=++editGeneration;
  rebuild().then(ok=>{if(!closed&&generation===editGeneration)feedback(ok?'':'Unable to update overview. Please try again.');})
   .catch(()=>{if(!closed&&generation===editGeneration)feedback('Unable to update overview. Please try again.');});
 }
 function edit(fn){
  const d=structuredClone(read());fn(d);applyChange(d);
 }
 function state(){
  const g=groups.get(building);return read().buildings[building]??{x:g.x,z:g.z,scale:1};
 }
 function adjust(values){edit(d=>d.buildings[building]={...state(),...values});}
 function changeRoad(values){
  const [,points,width]=plan.roads[road];
  edit(d=>d.roads[road]={width,points,...values});
 }
 function format(){
  const n=Number(slider.value);
  value.textContent=type==='build'?n+'%':n+' m';
 }
 function refresh(focus=false){
  el('undo').disabled=!undo.length;
  range.hidden=type==='tree';el('nudge').hidden=type!=='build';
  const tip=el('tip');
  if(type==='build'){
   const {x,z,scale}=state();
   range.firstChild.textContent='Building height';
   Object.assign(slider,{min:50,max:200,step:1,value:Math.round(scale*100)});
   const g=groups.get(building);
   const ns=g.z-z,ew=x-g.x;
   tip.textContent='Drag crosshair · '+(ew<0?'West':'East')+' '+round(Math.abs(ew))+' m · '+(ns<0?'South':'North')+' '+round(Math.abs(ns))+' m · Height '+round(g.h*scale)+' m';
   if(focus)camera.frame([[x-32,z-30],[x+32,z+30]]);
   line.set([[x,z]],()=>'✥',(_,p)=>adjust(coord(p)));
  }else if(type==='road'){
   const [,points,width]=plan.roads[road];
   range.firstChild.textContent='Road width';
   Object.assign(slider,{min:.5,max:24,step:.1,value:width});
   tip.textContent='Drag numbered points to edit the route. Zoom in for more points.';
   if(focus)camera.frame(points);
   const visible=new Set();
   const allowed=(i)=>{
    if(i===0||i===points.length-1)return true;
    const last=points[[...visible].at(-1)??0];
    return Math.hypot(points[i][0]-last[0],points[i][1]-last[1])>camera.pose().d*23/innerHeight;
   };
   line.set(points,i=>{if(allowed(i)){visible.add(i);return String(i+1);}},(i,p)=>changeRoad({points:points.map((q,j)=>i===j?p.map(round):q)}));
  }else{
   const trees=read().trees;
   tip.textContent='Click the map to plant a tree. Drag to move, or click a number to remove it.';
   if(focus&&trees.length)camera.frame(trees.map(t=>[t.x,t.z]));
   line.set(trees.map(t=>[t.x,t.z]),i=>String(i+1),(i,p)=>{
    const q=coord(p);
    edit(d=>{
     if(q.x===trees[i].x&&q.z===trees[i].z)d.trees.splice(i,1);
     else Object.assign(d.trees[i],q);
    });
   });
  }
  format();
 }
 function tap(point){
  if(!validPosition(point))return;
  if(type==='tree'){
   if(read().trees.length>=350){feedback('Limit of 350 trees reached');return;}
   return edit(d=>d.trees.push({...coord([point.x,point.z]),type:part.value}));
  }
  let best=Infinity,match;
  const near=(id,x,z)=>{
   const distance=Math.hypot(x-point.x,z-point.z);
   if(distance<best&&distance<14){best=distance;match=id;}
  };
  if(type==='build')for(const g of groups.values())for(const i of g.parts)near(g.key,plan.wings[i].x,plan.wings[i].z);
  else plan.roads.forEach((r,i)=>r[1].forEach(([x,z])=>near(i,x,z)));
  if(match!==undefined){part.value=match;select(false);}
 }
 function switchTab(mode,focus=true){
  type=memory.type=mode;
  for(const name of ['build','road','tree'])el(name).setAttribute('aria-pressed',name===mode);
  if(mode==='build')selectOptions(part,[...groups.keys()].sort().map(k=>[k,k.replace(/^宿舍 · /,'Hostel · ')]),building);
  else if(mode==='road')selectOptions(part,base.roads.map((r,i)=>[i,roadName(r,i)]),road);
  else selectOptions(part,[['green','Rain tree'],['pink','Pink trumpet tree'],['gold','Golden trumpet tree']]);
  refresh(focus);
 }
 function select(focus){
  if(type==='build')building=memory.building=part.value;
  if(type==='road')road=memory.road=Number(part.value);
  refresh(focus);
 }
 let prevZoom=0;
 camera.overlay({hidePins:true,tap,paint(project,pose){
  if(type==='road'&&Math.abs(prevZoom-pose.d)>1){prevZoom=pose.d;refresh();}
  satellite.paint(project);line.paint(project);
  if(report){
   const [x,y]=project(report.x,report.z);
   marker.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-100%)';
  }
 }});
 for(const mode of ['build','road','tree'])el(mode).onclick=()=>switchTab(mode);
 part.onchange=()=>select(true);
 slider.oninput=format;
 slider.onchange=()=>type==='build'?adjust({scale:slider.value/100}):changeRoad({width:Number(slider.value)});
 [[-1,0],[0,-1],[0,1],[1,0]].forEach(([dx,dz],i)=>el('n'+i).onclick=()=>{
  const {x,z}=state();adjust({x:x+dx,z:z+dz});
 });
 el('undo').onclick=()=>{if(undo.length)applyChange(undo.pop(),false);};
 el('save').onclick=()=>{
  try{localStorage.setItem(key,JSON.stringify(read()));feedback('Saved locally · '+count(read())+' edits');}
  catch{feedback('Local storage unavailable. Export the draft instead.');}
 };
 el('load').onclick=()=>{
  try{const data=load();if(!data)throw Error();applyChange(data);refresh(true);}
  catch{feedback('No compatible local draft found');}
 };
 if(template)el('copy').onclick=()=>{
  const draft=encodeURIComponent(JSON.stringify(read()));
  const markup=decodeURIComponent(template.content)
   .replace('</head>',()=>template.outerHTML+'<meta name="tarumt-draft" content="'+draft+'"></head>')
   .replace('<!--theme-->',()=>document.getElementById('tarumt-theme').outerHTML)
   .replace('<!--game-->',()=>document.querySelector('script[type=module]:not([src])').outerHTML);
  saveFile(new Blob([markup],{type:'text/html;charset=utf-8'}),'KL-draft.html');
 };
 el('export').onclick=()=>saveFile(new Blob([JSON.stringify(read(),null,2)],{type:'application/json'}),'KL-draft.json');
 const file=el('file');
 el('import').onclick=()=>file.click();
 file.onchange=async()=>{
  try{
   const source=file.files[0];if(!source||source.size>500000)throw Error();
   localLoading(status,'Loading draft…');
   const data=readDraft(JSON.parse(await source.text()),base,groups);
   if(!data)throw Error();
   if(!closed){applyChange(data);refresh(true);feedback();}
  }catch{if(!closed)feedback('Unable to import. Select a draft for this version.');}
  finally{file.value='';}
 };
 el('proof').onclick=()=>inspect(ctx);
 el('reset').title='Reset all aerial draft changes';
 el('reset').onclick=()=>{if(count(read())&&window.confirm('Reset the entire aerial draft? You can undo this before leaving the session.'))applyChange(emptyDraft());};
 switchTab(memory.type);feedback();
 if(compare===true)satellite.open();
 const close=()=>{closed=true;marker.remove();satellite.remove();line.remove();};
 close.review=point=>{
  if(!validPosition(point))return;
  const near=nearbyModel(plan,groups,point);
  if(near?.type==='build')building=memory.building=near.key;
  if(near?.type==='road')road=memory.road=near.key;
  // Never call tap() here. If the last tool was Trees, that would insert one.
  switchTab(near?.type??'build',false);
  const {x,z}=point;report={x,z};marker.hidden=false;
  camera.frame([[x-25,z-24],[x+25,z+24]]);
  feedback(near?'Nearby selection · No edits made':'No nearby model · Select a building or road');
 };
 close.comparison=on=>satellite.setOpen(on);
 close.comparisonOpen=()=>satellite.enabled;
 return close;
}
