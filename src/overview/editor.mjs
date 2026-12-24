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
const extraNames=['泳池停车区','A ↔ B','B ↔ Rimba','行政楼前','Yum Yum ↔ C','Rimba 南','Rimba 西','Rimba 东','TTSS','Malinja 南','Malinja','Tumbuhan','LRT 步道'];
const roadName=(r,i)=>String(i+1).padStart(2,'0')+' · '+(r[3]?.replaceAll('-',' ')??extraNames[i-66])+(r[0]==='walk'?' · 步道':'');
export function editorPanel(ctx,compare=false){
 const {panel,el,camera,plan,base,groups,load,read,apply,rebuild}=ctx;
 const undo=[];
 const template=document.querySelector('meta[name="tarumt-template"]');
 panel('editor','模型编辑',satelliteControls+
  '<div class="oa-choice">'+button('build','','建筑')+button('road','','道路')+button('tree','','植树')+'</div>'+
  '<label>选择<select id="oa-part"></select></label>'+
  '<label id="oa-range"><span></span><input type="range"><output></output></label>'+
  '<div id="oa-nudge" class="oa-choice">'+['西','北','南','东'].map((s,i)=>button('n'+i,'',s+' 1 m')).join('')+'</div>'+
  '<p id="oa-tip"></p><div class="oa-choice">'+button('undo','undo','撤销')+button('save','check','保存本机')+button('load','','读取')+'</div>'+
  '<div class="oa-choice">'+button('export','','导出方案')+button('import','','导入方案')+button('reset','','重置')+'</div>'+
  '<input type="file" hidden accept=".json,application/json" id="oa-file">'+
  (template?button('copy','download','下载草稿网页'):'')+
  '<small id="oa-edited" role="status"></small>'+button('proof','map','核对楼名与位置'));
 const satellite=satelliteLayer(ctx),line=lineLayer(ctx),part=el('part'),range=el('range'),slider=range.querySelector('input'),value=range.querySelector('output');
 const status=el('edited');
 let type='',building='Library',road=0,closed=false,editGeneration=0;
 function feedback(text){status.textContent=text||('总览草稿 · '+count(read())+' 项改动 · 步行地图不变');}
 function applyChange(data,remember=true){
  const validated=readDraft(data,base,groups);
  if(!validated){feedback('位置超出校园或方案不兼容');refresh();return;}
  if(JSON.stringify(validated)===JSON.stringify(read()))return;
  if(remember){undo.push(read());if(undo.length>40)undo.shift();}
  apply(validated);refresh();feedback('正在更新总览草稿…');
  const generation=++editGeneration;
  rebuild().then(ok=>{if(!closed&&generation===editGeneration)feedback(ok?'':'无法更新总览，请重试');})
   .catch(()=>{if(!closed&&generation===editGeneration)feedback('无法更新总览，请重试');});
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
   range.firstChild.textContent='楼高';
   Object.assign(slider,{min:50,max:200,step:1,value:Math.round(scale*100)});
   const g=groups.get(building);
   const ns=g.z-z,ew=x-g.x;
   tip.textContent='拖动十字 · '+(ew<0?'西':'东')+' '+round(Math.abs(ew))+' m · '+(ns<0?'南':'北')+' '+round(Math.abs(ns))+' m · 高 '+round(g.h*scale)+' m';
   if(focus)camera.frame([[x-32,z-30],[x+32,z+30]]);
   line.set([[x,z]],()=>'✥',(_,p)=>adjust(coord(p)));
  }else if(type==='road'){
   const [,points,width]=plan.roads[road];
   range.firstChild.textContent='路宽';
   Object.assign(slider,{min:.5,max:24,step:.1,value:width});
   tip.textContent='拖动编号改线 · 放大可见更多节点';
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
   tip.textContent='点地图种树 · 拖动可移位，轻点编号移除';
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
   if(read().trees.length>=350){feedback('已达 350 棵上限');return;}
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
 function switchTab(mode){
  type=mode;
  for(const name of ['build','road','tree'])el(name).setAttribute('aria-pressed',name===mode);
  if(mode==='build')selectOptions(part,[...groups.keys()].sort().map(k=>[k,k]),building);
  else if(mode==='road')selectOptions(part,base.roads.map((r,i)=>[i,roadName(r,i)]),road);
  else selectOptions(part,[['green','雨树'],['pink','粉色风铃木'],['gold','黄花风铃木']]);
  refresh(true);
 }
 function select(focus){
  if(type==='build')building=part.value;
  if(type==='road')road=Number(part.value);
  refresh(focus);
 }
 let prevZoom=0;
 camera.overlay({hidePins:true,tap,paint(project,pose){
  if(type==='road'&&Math.abs(prevZoom-pose.d)>1){prevZoom=pose.d;refresh();}
  satellite.paint(project);line.paint(project);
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
  try{localStorage.setItem(key,JSON.stringify(read()));feedback('已保存到本机 · '+count(read())+' 项改动');}
  catch{feedback('本机存储不可用，请导出方案');}
 };
 el('load').onclick=()=>{
  try{const data=load();if(!data)throw Error();applyChange(data);refresh(true);}
  catch{feedback('未找到兼容的本机方案');}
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
   localLoading(status,'读取方案…');
   const data=readDraft(JSON.parse(await source.text()),base,groups);
   if(!data)throw Error();
   if(!closed){applyChange(data);refresh(true);feedback();}
  }catch{if(!closed)feedback('无法导入，请选择本版本的校园方案');}
  finally{file.value='';}
 };
 el('proof').onclick=()=>inspect(ctx);
 el('reset').onclick=()=>applyChange(emptyDraft());
 switchTab('build');feedback();
 if(compare===true)satellite.open();
 return ()=>{closed=true;satellite.remove();line.remove();};
}
