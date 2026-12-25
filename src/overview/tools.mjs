import {control,icon} from './icons.mjs';

export const button=(id,k,text)=>control(id,k,text,text);
export function saveFile(file,name){
 const a=document.createElement('a'),url=URL.createObjectURL(file);
 a.href=url;a.download='TAR-UMT-'+name;a.click();
 setTimeout(()=>URL.revokeObjectURL(url),60000);
}
export function selectOptions(select,pairs,value){
 select.replaceChildren(...pairs.map(([key,label])=>new Option(label,key)));
 if(value!==undefined)select.value=value;
}
export function lineLayer(ctx){
 const {camera,el}=ctx;
 const layer=document.createElement('div');
 layer.className='oa-path';
 layer.innerHTML='<svg><polyline/><polyline/></svg>';
 const lines=layer.querySelectorAll('polyline');
 el('stage').append(layer);
 let coords=[],markers=[];
 function move(i,point){
  coords[i]=point;
  paint(camera.project);
 }
 function paint(project){
  const screen=coords.map(([x,z])=>project(x,z));
  const line=screen.map(pair=>pair.join(',')).join(' ');
  for(const l of lines)l.setAttribute('points',line);
  for(const [i,b] of markers){
   const [x,y]=screen[i];b.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%)';
  }
 }
 function set(points,labels,drag){
  coords=points.map(p=>p.slice());
  for(const [,b] of markers)b.remove();
  markers=[];
  coords.forEach((p,i)=>{
   const title=labels(i);if(!title)return;
   const b=document.createElement('button');b.type='button';b.className='oa-knot';
   b.textContent=title;b.dataset.index=i;
   if(!drag)b.disabled=true;
   else{
    b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);};
    b.onpointermove=e=>{
     if(!b.hasPointerCapture(e.pointerId))return;
     const q=camera.point(e.clientX/innerWidth,e.clientY/innerHeight);
     if(q)move(i,[q.x,q.z]);
    };
    b.onpointerup=e=>{
     if(!b.hasPointerCapture(e.pointerId))return;
     b.releasePointerCapture(e.pointerId);drag(i,coords[i],coords);
    };
    b.onpointercancel=()=>move(i,p);
   }
   markers.push([i,b]);layer.append(b);
  });
  paint(camera.project);
 }
 return {set,paint,layer,remove:()=>layer.remove()};
}
export function disclosure(ctx,title,html){
 const d=document.createElement('dialog');d.className='oa-dialog oa-popup';d.lang='en';
 d.innerHTML='<div class="oa-feedback-head"><h2>'+title+'</h2>'+control('dismiss','close','Close')+'</div>'+html;
 document.body.append(d);d.querySelector('#oa-dismiss').onclick=()=>d.close();
 d.onclose=()=>d.remove();d.showModal();
 return d;
}
export function inspect(ctx){
 const {checkMap,plan,changed}=ctx;
 const svg=checkMap(plan,changed());
 const dialog=disclosure(ctx,'Building names and locations','<div class="oa-proof" id="oa-proof-map">'+svg+'</div><footer>'+button('expand','full','Zoom in')+button('svg','download','Download reference plan')+'</footer>');
 const zoom=dialog.querySelector('#oa-expand');
 zoom.onclick=()=>{zoom.innerHTML=icon('full')+(dialog.classList.toggle('expanded')?'Fit window':'Zoom in');};
 dialog.querySelector('#oa-svg').onclick=()=>saveFile(new Blob([svg],{type:'image/svg+xml'}),'KL-Plan.svg');
 return dialog;
}
export function sources(ctx){
 const refs=[
 ['Surrounding streets and buildings · © OpenStreetMap contributors (ODbL)','https://www.openstreetmap.org/copyright'],
 ['Main campus plan · Gates and block numbers','https://www.tarc.edu.my/kl/KLCampusMap.pdf'],
 ['TAR UMT virtual tour','https://www.tarc.edu.my/kl/virtual-tour/'],
 ['Department of Student Affairs · Food and beverage','https://www.tarc.edu.my/dsa/food-and-beverage/'],
 ['Taman Melati covered walkway','https://www.tarc.edu.my/news/highlights/highlights-news/covered-walkway-links-tar-umt-to-lrt-station/'],
 ['Student hostels · Exterior','https://www.tarc.edu.my/files/international/6CF45115-EB99-41EE-B68E-E06734BA3631.png'],
 ['East Campus · Gate 7','https://www.vtar.edu.my/wp-content/uploads/2018/07/Gate7.jpg']
 ];
 disclosure(ctx,'Sources','<div class="oa-links"><p>Kuala Lumpur Main Campus · 2026 model</p>'+refs.map(([name,url])=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+name+icon('arrow')+'</a>').join('')+
 '<p>Based on satellite imagery and site photographs in the V14 campus references. Building heights, facades, vegetation and surrounding roads include estimates; distances use game coordinates.</p></div>');
}
