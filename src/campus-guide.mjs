const RAD=180/Math.PI,ARRIVAL_RADIUS=3;
export const GUIDE_MINI={l:-302,r:127,n:-137,s:131};
const region=x=>x>=133?'east':'west';
export const guidingStops=[
 ['Gate 1','Gate 1','Main entrance'],
 ['Bayu Walk','TAR UMT Arena','Arena colonnade'],
 ['Yum Yum','Yum Yum · Block L','Block L cafeteria'],
 ['Library','Library','i CHILL · Sunnydae · Level G'],
 ['DTAR','DTAR · Block T','Main Hall'],
 ['Red Bricks','Red Bricks · Block G','Block G'],
 ['Gate 3','Gate 3 · Red Bricks','West entrance'],
 ['Taman Melati','Taman Melati covered approach','LRT-side walkway'],
 ['Hostels','TAR UMT Hostel','Exterior only'],
 ['Casuarina Café','Casuarina Café · SC','Block SC'],
 ['SE004','SE004 · Architecture Gallery','Architecture gallery'],
 ['FAFB','FAFB · SA','Block SA breezeway'],
 ['VTAR','VTAR Institute','South-east campus'],
 ['Gate 7','Gate 7','East entrance']
];
export function projectPoint(x,z){return [x-GUIDE_MINI.l,z-GUIDE_MINI.n];}
export function mapHeading(yaw){return -yaw*RAD;}
export function guideLandmarks(landmarks,places=guidingStops){
 const names=new Map(landmarks.map(({name,p})=>[name,p]));
 return places.flatMap(([label,name,detail],id)=>names.get(name)?.length===2?[{id,label,detail,p:names.get(name)}]:[]);
}
// A drawn building pin is schematic. Use its verified playable arrivals
// too, so a distant door/terrace doesn't get labeled as the next building.
export function nearestGuideStop(places,x,z,area=region(x),footY,supportId){
 let best=null,nearby=null;
 for(const stop of places){
  if(region(stop.p[0])!==area)continue;
  const dot=Math.hypot(x-stop.p[0],z-stop.p[1]);
  let visit=null,visitDistance=Infinity,siteDistance=dot;
  for(const node of stop.visits??[]){
   const d=Math.hypot(x-node.x,z-node.z);
   siteDistance=Math.min(siteDistance,d);
   // A floor directly overhead is not an arrival. Adjacent slabs can have
   // distinct support IDs, so allow a single walkable doorstep of difference.
   const level=node.guideY??node.y;
   if(Number.isFinite(footY)&&Number.isFinite(level)&&Math.abs(footY-level)>.26&&
      !(supportId&&supportId===node.supportId))continue;
   if(d<visitDistance){visitDistance=d;visit=node;}
  }
  // Keep the building's footprint when no same-level doorway is nearby.
  // Otherwise a walk just beneath the Arena can be mislabeled Yum Yum.
  if(!best||siteDistance<best.d)best={s:stop,d:siteDistance,visit,visitDistance};
  const distance=Math.min(dot,visitDistance);
  if(distance<ARRIVAL_RADIUS&&(!nearby||distance<nearby.d||
     (distance===nearby.d&&visitDistance<nearby.visitDistance)))
   nearby={s:stop,d:distance,visit,visitDistance};
 }
 return nearby??best;
}
// Switch to an outline near a pin so the player never covers its number.
export function closeToGuidePin(places,x,z,area=region(x)){
 return places.some(stop=>region(stop.p[0])===area&&Math.hypot(x-stop.p[0],z-stop.p[1])<14);
}
// The compass lives beneath the numbered pins. Keep its transform and the
// pin positions fixed. Only the visible arrowhead adapts in a crowded patch.
const frames={west:[-28,-23,492,375],east:[400,-23,292,375]};
const glyph='M 0 -12 L 8 8 L 0 4 L -8 8 Z',ring='M0 -15a15 15 0 1 1 0 30a15 15 0 1 1 0 -30';
const headings=[0,3,-3,6,-6,9,-9,12,-12,14,-14,16,-16].flatMap(u=>
 [16,18,20].map(r=>[u,+(6+Math.sqrt(r*r-u*u)).toFixed(2)]));
// An inward chevron at the tail still points in the actual direction of travel.
headings.push([0,-15],[0,-12],[6,-13],[-6,-13],[12,-10],[-12,-10]);
export function guideMarker(places,x,z,yaw,area=region(x)){
 const c=Math.cos(yaw),s=Math.sin(yaw),pins=[],clear=10.5; // active pin radius 9.1 + stroke allowance
 for(const {p} of places){
  const dx=p[0]-x,dz=p[1]-z;
  if(region(p[0])!==area||dx*dx+dz*dz>40*40)continue;
  pins.push([c*dx-s*dz,-s*dx-c*dz]); // local right and forward
 }
 if(!closeToGuidePin(places,x,z,area)){
  let tip=12;
  for(const [u,v] of pins)if(v>0&&Math.abs(u)<clear)
   tip=Math.min(tip,v-Math.sqrt(clear*clear-u*u));
  if(tip===12)return {halo:false,d:glyph};
  const cut=12-tip,back=+(8+cut*.55).toFixed(2);
  return {halo:false,d:`M 0 ${-tip.toFixed(2)} L 8 ${back} L 0 ${+(4+cut*.25).toFixed(2)} L -8 ${back} Z`};
 }
 const [l,t,w,h]=frames[area],[mx,my]=projectPoint(x,z);
 function inside(u,v){
  const a=mx+c*u-s*v,b=my-s*u-c*v;
  return a>l+1.2&&a<l+w-1.2&&b>t+1.2&&b<t+h-1.2;
 }
 const [u,v]=headings.find(([u,v])=>inside(u,v)&&inside(u-4,v-6)&&inside(u+4,v-6)&&
  pins.every(([a,b])=>{
   // Closest point on either arm from the tip to (+/-4, -6).
   const dx=Math.abs(a-u),dy=b-v,f=Math.min(1,Math.max(0,(4*dx-6*dy)/52));
   return Math.hypot(dx-4*f,dy+6*f)>=clear;
  }))??headings[0];
 return {halo:true,d:`${ring} M ${u-4} ${6-v} L ${u} ${-v} L ${u+4} ${6-v}`};
}
export function escapePath(points){return points.map(([x,z],i)=>[i?'L':'M',...projectPoint(x,z).map(v=>v.toFixed(1))].join(' ')).join(' ');}

/** Destinations are on explicit buttons, never inferred from an SVG click. */
export function mountGuide({dialog,svg,list,reader,field,stops,paths,onClose,onResume,regionButtons=[],travel,onArrive}){
 const ns='http://www.w3.org/2000/svg',groups=[];
 const dom=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;};
 const add=(tag,attrs)=>{const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));svg.append(e);return e;};
 const permitted=travel?.nodes.filter(node=>travel.ready(node.key))??[];
 const places=stops.map(s=>({...s,visits:[]}));
 let next=places.reduce((n,s)=>Math.max(n,s.id+1),0);
 for(const node of permitted){
  let stop=places.find(s=>s.label===node.site);
  if(!stop){
   stop={id:next++,label:node.site,detail:node.detail,p:[node.x,node.z],visits:[]};
   places.push(stop);
  }
  // Cache actual foot heights once, without changing the travel registry.
  const guideY=field?.at(node.x,node.z).find(s=>s.id===node.supportId)?.y;
  stop.visits.push(Number.isFinite(guideY)?{...node,guideY}:node);
 }
 // Keep region numbers contiguous even when optional public stops are added.
 places.sort((a,b)=>Number(region(a.p[0])==='east')-Number(region(b.p[0])==='east'));
 places.forEach((s,i)=>s.id=i);
 const hasEast=places.some(s=>region(s.p[0])==='east');
 const head=dialog.querySelector('header'),regions=dialog.querySelector('.guide-regions'),note=dialog.querySelector('.guide-note');
 const top=dom('div','guide-top'),body=dom('div','guide-body'),mapPane=dom('div','guide-map-pane');
 const notice=dom('p','guide-notice'),last=dom('button','guide-return','Return to last spot');
 last.type='button';last.hidden=true;last.dataset.guideReturn='';notice.hidden=true;
 notice.setAttribute('role','status');notice.setAttribute('aria-live','polite');
 const relief=note.textContent.includes('Faint lines')?' · Faint lines: game terrain':'';
 for(const btn of regionButtons){
  btn.setAttribute('aria-label',btn.textContent);
  btn.textContent=btn.dataset.guideRegion==='west'?'West':'East';
  btn.append(dom('span','guide-campus-word',' Campus'));
 }
 const disclaimer=dom('p','guide-disclaimer','Game map only. Not for real-world directions.');
 disclaimer.id='guide-disclaimer';dialog.setAttribute('aria-describedby',disclaimer.id);
 dialog.querySelector('.guide-kicker').textContent='TAR UMT · SETAPAK';
 dialog.querySelector('h2').textContent='Campus map';
 const playerNote=dom('p','guide-location');
 const bottom=dom('div','guide-actions');
 bottom.append(last,notice);
 top.append(head,regions,bottom);
 mapPane.append(svg,playerNote,note,disclaimer);
 const credits=dialog.querySelector('.guide-credits');
 if(credits)mapPane.append(credits);
 body.append(mapPane,list);
 dialog.append(top,body);
 let jumped=false,shown='west';
 function arrive(node){
  if(!dialog.open||jumped||!travel)return;
  const pose=node?travel.jump(node.key):travel.back();
  if(!pose){
   notice.hidden=false;
   notice.textContent='That spot is unavailable. You’re still in the same place.';
   return;
  }
  jumped=true;
  dialog.close('travel');
  // Run in this click to retain browser user activation for pointer lock.
  onArrive?.(pose);
 }
 last.addEventListener('click',()=>arrive(null));
 // A real button activation can re-acquire desktop pointer lock; Escape
 // leaves an intentional pause instead of trying to grab the mouse back.
 head.querySelector('form')?.addEventListener('submit',e=>{
  if(!onResume||!dialog.open)return;
  e.preventDefault();jumped=true;dialog.close('resume');onResume();
 });
 for(const [kind,points] of paths)add('path',{d:escapePath(points),class:'guide-path '+kind});
 for(const stop of places){
  const [x,y]=projectPoint(...stop.p),n=stop.id+1;
  const dot=add('circle',{cx:x,cy:y,r:8.1,class:'guide-stop','aria-hidden':true});
  const t=add('text',{x,y:y+.5,'text-anchor':'middle','dominant-baseline':'central',class:'guide-mark','aria-hidden':true});t.textContent=n;
  const li=dom('li'),chip=dom('span','guide-chip',String(n));
  const label=dom('b',null,stop.label),detail=dom('span',null,stop.visits[0]?.detail??stop.detail),text=dom('div','guide-info');
  const visitRows=new Map();
  text.append(label,detail);li.append(chip,text);
  if(stop.visits.length===0)li.append(dom('span','guide-readonly','Map only'));
  for(let i=0;i<stop.visits.length;i++){
   const node=stop.visits[i],btn=dom('button','guide-go','Teleport');
   btn.type='button';btn.setAttribute('aria-label','Teleport to '+node.label);btn.dataset.guideTravel=node.key;
   btn.addEventListener('click',()=>arrive(node));
   const highlight=on=>{dot.classList.toggle('active',on);t.classList.toggle('active',on);};
   btn.addEventListener('focus',()=>highlight(true));btn.addEventListener('blur',()=>highlight(false));
   btn.addEventListener('mouseenter',()=>highlight(true));btn.addEventListener('mouseleave',()=>highlight(btn===document.activeElement));
   let visitText=text;
   if(i>0){
    const extra=dom('div','guide-info guide-upper');
    extra.append(dom('b',null,node.label),dom('span',null,node.detail));li.append(extra);
    visitText=extra;
   }
   visitRows.set(node.key,{text:visitText,button:btn});li.append(btn);
  }
  list.append(li);groups.push({stop,li,dot,t,visitRows});
 }
 const arrow=add('path',{d:glyph,class:'guide-you','aria-hidden':true});
 if(groups.length)svg.insertBefore(arrow,groups[0].dot);
 function render(){
  const [x,z,yaw,footY,supportId]=reader(),[mx,my]=projectPoint(x,z),area=region(x);
  arrow.setAttribute('transform','translate('+mx+' '+my+') rotate('+mapHeading(yaw)+')');
  arrow.style.display=area===shown?'':'none';
  const marker=guideMarker(places,x,z,yaw,area);
  arrow.classList.toggle('guide-you-halo',marker.halo);
  arrow.setAttribute('d',marker.d);
  const nearest=nearestGuideStop(places,x,z,area,footY,supportId);
  const side=area==='east'?'East':'West';
  const visit=nearest?.visitDistance<ARRIVAL_RADIUS?nearest.visit?.label:null;
  const prefix=(nearest?.s.label??'')+' · ';
  const detail=visit&&visit!==nearest.s.label?' · '+(visit.startsWith(prefix)?visit.slice(prefix.length):visit):'';
  const text=area!==shown?'You’re in '+side+' Campus · Off this map':nearest&&nearest.d<45?'Near '+nearest.s.label+detail+' · '+side+' Campus':'You’re in '+side+' Campus';
  note.textContent=(area===shown?'Gold arrow: you · ':'')+'N ↑ · Solid: roads · Dashed: walks'+relief;
  playerNote.textContent=text;svg.setAttribute('aria-label','Schematic game map. '+text+'.');
  return area===shown&&nearest?.visitDistance<ARRIVAL_RADIUS?nearest:null;
 }
 function revealArrival(nearest){
  const group=nearest&&groups.find(g=>g.stop===nearest.s);
  if(!group||group.li.hidden||!list.clientHeight||list.scrollHeight<=list.clientHeight)return;
  // Only the independent desktop list scrolls. Never scroll the stacked
  // map away, or focus a Teleport button that Enter might trigger.
  const view=list.ownerDocument.defaultView;
  if(!['auto','scroll'].includes(view?.getComputedStyle(list).overflowY))return;
  const innerTop=list.getBoundingClientRect().top+list.clientTop;
  const gap=5,top=innerTop+gap,bottom=innerTop+list.clientHeight-gap;
  const row=group.visitRows.get(nearest.visit.key);
  const action=row?.button.getBoundingClientRect();
  const label=(row?.text??group.li).getBoundingClientRect();
  let first=Math.min(label.top,action?.top??label.top),last=Math.max(label.bottom,action?.bottom??label.bottom);
  if(row&&last-first>bottom-top){first=action.top;last=action.bottom;}
  const delta=first<top?first-top:last>bottom?Math.min(first-top,last-bottom):0;
  if(delta)list.scrollTop=Math.max(0,Math.min(list.scrollHeight-list.clientHeight,list.scrollTop+delta));
 }
 function setRegion(want){
  shown=want==='east'&&hasEast?'east':'west';
  svg.setAttribute('viewBox',frames[shown].join(' '));
  for(const btn of regionButtons){btn.hidden=!hasEast;btn.setAttribute('aria-pressed',String(btn.dataset.guideRegion===shown));}
  for(const {stop,li,dot,t} of groups){li.hidden=region(stop.p[0])!==shown;dot.style.display=t.style.display=li.hidden?'none':'';}
  list.scrollTop=0;dialog.scrollTop=0;body.scrollTop=0;return render();
 }
 for(const btn of regionButtons)btn.addEventListener('click',()=>{
  const want=btn.dataset.guideRegion;
  if(want!==shown)revealArrival(setRegion(want));
 });
 dialog.addEventListener('close',()=>{if(!jumped&&!dialog.open)onClose?.();});
 return {open(){
  if(dialog.open)return;
  jumped=false;notice.hidden=true;notice.textContent='';last.hidden=!travel?.hasPrevious();
  const nearest=setRegion(region(reader()[0]));dialog.showModal();dialog.scrollTop=list.scrollTop=body.scrollTop=0;
  revealArrival(nearest);
 },render};
}
