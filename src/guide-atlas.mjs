import {dtarSupports} from './teaching-courts/dtar-porch.mjs';
import {yumFloorParts} from './block-l/building.mjs';
import {frontageFrame, SECONDARY_GATES} from './campus-packs/secondary-gates.mjs';
import {busBayFrame, busBayOffsets} from './bus-bays.mjs';
// All drawing is in the existing game X/Z projection. No independent map origin.
import {parkingThroat} from './campus-packs/official-parking-layout.mjs';
import {northDriveEnd} from './campus-packs/north-drive-end.mjs';
import {teachingWingFootprints} from './teaching-courts/teaching-wing-plan.mjs';
import {SB_OUTLINE} from './campus-packs/east-sb-shell.mjs';
import { EAST_LAYOUT,eastLocation } from './campus-packs/infill-east.mjs';
import { mapRoad, ROAD_GATES } from './campus-packs/campus-road-plan.mjs';
import { OFFICIAL_PARKING,parkingRings } from './campus-packs/official-parking.mjs';
import { BLOCK_LAYOUT,DK_LAYOUT,HOUSING } from './campus-packs/infill-surround.mjs';
import {southCourtFootprints} from './south-courts.mjs';
import {northWingPlan} from './north-wing-plan.mjs';
import {redBricksFootprints} from './teaching-courts/red-bricks-plan.mjs';
import {lectureFootprints} from './teaching-courts/lecture-layout.mjs';
import {arenaEastCourtFootprints} from './arena-east-courts.mjs';
import { SKY,skyPath,uaRoofFootprints } from './sports-plan.mjs';
import {libraryParkingBands} from './library-parking.mjs';
import { LIBRARY_ANCHOR } from './campus-library.mjs';
import { poolCuts, BASINS } from "./campus-packs/pool-layout.mjs";
const icons = {
 bus:"M-3-3h6v5h-6zM-3 0h6M-2 2v1m4-1v1",gate:"M-3 3V-2h6v5M-4-2h8M-1-2v5", dining:"M-3-3v2q0 2 2 2v2M-1-3v3M3-3v6M3-3q-2 2-1 3h1",
 study:"M0-2q-2-1-4-1v5q2 0 4 1 2-1 4-1v-5q-2 0-4 1v5", hall:"M-4-1l4-3 4 3M-3 0v3m3-3v3m3-3v3M-4 3h8",
 pool:"M-4 2q1-1.4 2 0t2 0t2 0t2 0M-2 0l2-2 2 1M1-3h.1", park:"M-3 1l3-5 3 5H0v3",
 sport:"M-2-2a3.4 3.4 0 1 1 0 5a3.4 3.4 0 0 1 0-5M-2-2q2 1 4 4", place:"M-3-1l3-2 3 2v4h-6zM-1 3V1h2v2"
};
export function pinKind(label) {
 if (/swimming|pool/i.test(label)) return 'pool';
 if (/bus stop/i.test(label)) return 'bus';
 if (/gate|melati/i.test(label)) return 'gate';
 if (/yum|bricks|café|kitchen/i.test(label)) return 'dining';
 if (/library|citc|block|dk|FAFB|SE004/i.test(label)) return 'study';
 if (/arena|bayu|sports|courts|pickleball|futsal/i.test(label)) return 'sport';
 if (/rimba|garden/i.test(label)) return 'park';
 return /DTAR|VTAR|Siew/i.test(label)?'hall':'place';
}
const major = /^(Swimming Pool|Library|Gate [1-7]|South courts|Pickleball & Futsal|Yum Yum|The Rimba|Bayu Walk|CITC|DTAR|Sports Complex|Red Bricks|Taman Melati|SE004|Casuarina Caf|FAFB|VTAR|Hostels)/;
const labelRank = n=>n==='Swimming Pool'?-3:n==='Gate 1'?-2:n==='Bayu Walk'?-1:major.test(n)?0:1;
const sorted = x=>[...x].sort((a,b)=>labelRank(a.stop.label)-labelRank(b.stop.label));
const overlap=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
export function layoutLabels(pins,scale=1,expanded=false){
 const rad=6.15*scale, gap=7.8*scale, h=7.7*scale, width=s=>[...s].length*3.35*scale;
 const boxes=pins.map(({x,y})=>[x-rad,y-rad,x+rad,y+rad]),out=new Map();
 for(const {stop,x,y} of sorted(pins)){
  if(!major.test(stop.label)&&!expanded) continue;
  const w=width(stop.mapLabel??stop.label);
  for(const [x1,y1] of [[x+gap,y-h/2],[x-w-gap,y-h/2],[x-w/2,y-gap-h],[x-w/2,y+gap],[x+gap,y-h-gap],[x-w-gap,y+gap]]){
   const box=[x1-scale,y1-scale,x1+w+scale,y1+h+scale];if(boxes.some(b=>overlap(b,box)))continue;
   out.set(stop.id,[(x1-x)/scale,(y1+h*.81-y)/scale]);boxes.push(box);break;
  }
 }
 return out;
}
export function clampView(frame,v){
 const [x,y,w,h]=frame,k=Math.min(5,Math.max(1,v.k));
 return {k,cx:Math.min(x+w-w/(2*k),Math.max(x+w/(2*k),v.cx)),cy:Math.min(y+h-h/(2*k),Math.max(y+h/(2*k),v.cy))};
}
export function zoomAt(view,frame,factor,x=view.cx,y=view.cy){
 const k=Math.min(5,Math.max(1,view.k*factor)),ratio=view.k/k;
 return clampView(frame,{k,cx:x+(view.cx-x)*ratio,cy:y+(view.cy-y)*ratio});
}
// Names cross-checked against the user-provided July 2026 official campus PDF;
 // positions come from our actual 3D model and road gates, not page pixels.
export function officialMapLandmarks(landmarks, roads){
 // Use the constructed portal axis when the road index is available.
 const portals = new Map();
 if (roads) for (const gate of SECONDARY_GATES) {
  portals.set(gate.n, frontageFrame(gate, roads).f(0, gate.v));
 }
 const sites=ROAD_GATES.filter(g=>![1,3,7].includes(g.number)).map(g=>({
  label:'Gate '+g.number,p:portals.get(g.number) ?? [...g.p],detail:({2:'CITC / Taman Bunga Raya',4:'CECE · Basketball & volleyball courts',5:'Taman Bunga Raya · Hostel entrance',6:'Arena drop-off · DTAR east loop'})[g.number]+' · Map only'
 }));
 for(const name of ['South courts','Pickleball & Futsal','Club House','DK A','Block M']){
  const l=landmarks.find(o=>o.name===name&&o.p?.every(Number.isFinite));if(l)sites.push({label:name,p:[...l.p],detail:'Official campus landmark · Map only'});
 }
 return sites;
}
 // These footprints are the otherwise unlisted basic buildings in world.mjs
 // bld() calls (same game mapRoad transform and ground width/depth).
export const LEGACY_MAP_BUILDINGS=Object.freeze([
 ['DK A',477,510,14,15],['Block M',565,493,27,19],['Block N',475,407,17,22],
 ['Block P',356,329,16,26],['DK B',205,487,10,10],['Club House',936-9/.34,409,14,13],['Block V',990,524,29,15]
].map(Object.freeze));
export const poolCenter=()=>{const p=poolCuts()[0];return [p.x,p.z];};
const zoneFilter=/^(teaching-(dtar|c|d|e|f)|block-ua|club-pool|heritage-dining|arrival-(block-a|ttss|citc)|yum-yum|cpus-court|block-b|rimba)$/;
export function drawFootprints(add,zones,project,highRelief=true){
 const seen=new Set(),annotations=[];
 const drawRing=ring=>ring.map(p=>project(...p).join(',')).join(' ');
 add('polygon',{points:drawRing(northDriveEnd),fill:'#c5bd9d',class:'atlas-drive-apron','data-map-road-end':'p-q-drive','aria-hidden':true});
 for(const {letter,id,x,z,w,d} of teachingWingFootprints(mapRoad)){
  const [l,t]=project(x-w/2,z-d/2);add('rect',{x:l,y:t,width:w,height:d,class:'atlas-building','data-map-footprint':'Block '+letter,'data-map-wing':id,'aria-hidden':true});
 }

 // Same registered polygons used by the physical parking surface builder.
 for(const lot of OFFICIAL_PARKING.filter(l=>l.handling==='registered')){
  const d=[...parkingRings(lot),...lot.holes].map(ring=>'M'+ring.map(p=>project(...p).join(',')).join('L')+'Z').join(' ');
  add('path',{d,'fill-rule':'evenodd',class:'atlas-parking '+lot.kind,'data-map-parking':lot.sourceSeq,'aria-hidden':true});
  const throat=parkingThroat(lot);if(throat.length)add('polygon',{points:drawRing(throat),class:'atlas-parking '+lot.kind,'data-map-parking-throat':lot.sourceSeq,'aria-hidden':true});
 }
 for(const {side,polygon} of libraryParkingBands(LIBRARY_ANCHOR))add('polygon',{points:drawRing(polygon),class:'atlas-parking staff','data-map-library-parking':side,'aria-hidden':true});
 const annotate=(code,x,z)=>{if(!code)return;const [tx,ty]=project(x,z);annotations.push([String(code).replace('BLOCK ','Block '),tx,ty]);};
 for(const {id,bounds} of zones||[]){
  if(id==='teaching-c'||id==='teaching-d'||!zoneFilter.test(id)||seen.has(id)||!Array.isArray(bounds)||bounds.length!==4||!bounds.every(Number.isFinite))continue;
  const [l,t,r,b]=bounds;if(r<=l||b<=t)continue;seen.add(id);const [x,y]=project(l,t);
  if(id==='teaching-dtar'){
   // Same hall, west portico steps and side exits used by installTeachingCourts.
   for(const floor of dtarSupports(mapRoad(876,552))){
    const [left,top]=project(floor.x-floor.w/2,floor.z-floor.d/2);
    add('rect',{x:left,y:top,width:floor.w,height:floor.d,
     class:floor.id==='dtar-hall-floor'?'atlas-facility-area':'atlas-drive-apron',
     fill:'#c5bd9d','data-map-zone':id,'data-map-footprint':floor.id,'aria-hidden':true});
   }
   continue;
  }
  if(id==='yum-yum'){
   for(const [part,x0,x1,z0,z1] of yumFloorParts(highRelief)){
    const [left,top]=project(x0,z0);
    add('rect',{x:left,y:top,width:x1-x0,height:z1-z0,class:'atlas-facility-area',
     'data-map-zone':id,'data-map-footprint':part,'aria-hidden':true});
   }
   continue;
  }
  add('rect',{x,y,width:r-l,height:b-t,class:id==='rimba'?'atlas-garden-area':'atlas-facility-area','data-map-zone':id,'aria-hidden':true});
 }
 // The actual rendered SA–SG diagram centres, angles and dimensions from the 3D wing builder.
 const allBlocks=[...EAST_LAYOUT,...DK_LAYOUT,...BLOCK_LAYOUT,...HOUSING.map(([x,z],i)=>['hostel-'+(i+1),x,z,0,18.29,7.36])];
 for(const [index,[code,px,pz,yaw,w,d]] of allBlocks.entries()){
  const [x,z]=mapRoad(px,pz),c=Math.cos(yaw),s=Math.sin(yaw);
  const points=(code==='SB'
    ? SB_OUTLINE.map(([u,v])=>project(...eastLocation('SB',u,v,mapRoad)))
    : [[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>project(x+u*w*c/2+v*d*s/2,z-u*w*s/2+v*d*c/2))
   ).map(p=>p.join(',')).join(' ');
  add('polygon',{points,class:'atlas-building','data-map-footprint':code||('wing-'+index),'aria-hidden':true});
  if(code&&!code.startsWith('hostel-'))annotate(code,x,z);
 }
 for(const [name,px,pz,w,d] of LEGACY_MAP_BUILDINGS){
  const [x,z]=mapRoad(px,pz),parts=northWingPlan(name==='Block M'?'M':name==='Block V'?'V':'',w,d)??[{x:0,z:0,w,d}];
  for(const part of parts){
   const [left,top]=project(x+part.x-part.w/2,z+part.z-part.d/2);
   add('rect',{x:left,y:top,width:part.w,height:part.d,class:'atlas-building','data-map-footprint':name,'aria-hidden':true});
  }
  if(!['Club House','DK A','Block M'].includes(name))annotate(name,x,z);
 }
 for(const {kind,x,z,w,d} of uaRoofFootprints()){
  const [left,top]=project(x-w/2,z-d/2);
  add('rect',{x:left,y:top,width:w,height:d,class:'atlas-building','data-map-footprint':'Block UA '+kind,'aria-hidden':true});
 }
 for(const {id,x,z,w,d} of redBricksFootprints(mapRoad)){
  const [left,top]=project(x-w/2,z-d/2);
  add('rect',{x:left,y:top,width:w,height:d,class:'atlas-building','data-map-footprint':id,'aria-hidden':true});
 }
 for(const {label,x,z,w,d} of lectureFootprints(mapRoad)){
  const [left,top]=project(x-w/2,z-d/2);
  add('rect',{x:left,y:top,width:w,height:d,class:'atlas-building','data-map-footprint':label,'aria-hidden':true});
  annotate(label,x,z);
 }
 for(const [name,x,y] of annotations){
  add('text',{x,y,class:'atlas-footprint-name','text-anchor':'middle','dominant-baseline':'middle','aria-hidden':true},name);
 }
 // Ring from the same 64-vertex track geometry as the 3D Arena.
 const oval=Array.from({length:64},(_,i)=>project(...skyPath(i,SKY.net)).join(',')).join(' ');
 add('polygon',{points:oval,class:'atlas-building arena-body','data-map-footprint':'Arena','aria-hidden':true});
 const inner=Array.from({length:64},(_,i)=>project(...skyPath(i,SKY.inner)).join(',')).join(' ');
 add('polygon',{points:inner,class:'atlas-track','aria-hidden':true});
 // Roof track rings and field from the existing Skyfield plan, never extra buildings.
 for(let lane=1;lane<=SKY.lanes;lane++){
  const points=Array.from({length:64},(_,i)=>project(...skyPath(i,SKY.inner+lane*SKY.laneWidth)).join(',')).join(' ');
  add('polygon',{points,class:'atlas-lane','aria-hidden':true});
 }
 const [fx,fy]=project(-SKY.pitchW/2,-SKY.pitchD/2),[cx,cy]=project(0,0);
 add('rect',{x:fx,y:fy,width:SKY.pitchW,height:SKY.pitchD,rx:.6,class:'atlas-field','aria-hidden':true});
 add('path',{d:'M'+fx+' '+cy+'H'+(fx+SKY.pitchW),class:'atlas-field-mark','aria-hidden':true});
 add('circle',{cx,cy,r:3.35,class:'atlas-field-mark','aria-hidden':true});
 // The three separate physical roof bays in library-exterior.mjs; library-kit maps local (u,v) -> (+v,-u).
 const [lx,lz]=LIBRARY_ANCHOR;for(const [u,v,w,d] of [[0,-1.08,7.68,25.5],[-8.01,-.62,8.32,31.9],[8.01,-.62,8.32,31.9]]){
  const [x,y]=project(lx+v-d/2,lz-u-w/2);add('rect',{x,y,width:d,height:w,class:'atlas-building','data-map-footprint':'Library','aria-hidden':true});
 }
 drawSportCourts(add,[...southCourtFootprints(mapRoad),...arenaEastCourtFootprints(mapRoad)],project);
 if(!zones?.some(z=>z.id==='club-pool'))return;
 for(const basin of poolCuts()){
  const [x,y]=project(basin.x-basin.w/2,basin.z-basin.d/2);
  add('rect',{x,y,width:basin.w,height:basin.d,class:'atlas-water','data-map-basin':basin.id,'aria-hidden':true});
  const count=BASINS.find(b=>basin.id.endsWith(b.name))?.floorLanes??0;
  for(let i=0;i<count;i++){
   const lx=x+(i+.5)*basin.w/count;
   add('path',{d:'M'+lx+' '+(y+.8)+'V'+(y+basin.d-.8),class:'atlas-pool-lane','aria-hidden':true});
  }
 }
}
// The map uses the renderer's actual playing rectangles, never decorative copies.
export function drawSportCourts(add,courts,project){
 for(const {id,sport,x,z,width,depth,yaw=0} of courts){
  const c=Math.cos(yaw),s=Math.sin(yaw),pt=(u,v)=>project(x+u*c+v*s,z-u*s+v*c),
   points=[[-width/2,-depth/2],[width/2,-depth/2],[width/2,depth/2],[-width/2,depth/2]].map(([u,v])=>pt(u,v).join(',')).join(' ');
  add('polygon',{points,class:'atlas-court '+sport,'data-map-court':id,'aria-hidden':true});
  const [labelX,labelY]=project(x,z);
  const short=sport==='pickleball'?'PB '+({north:1,middle:2,south:3}[id.split('-').at(-1)]??''):sport==='volleyball'?'VB':sport==='basketball-3x3'?'3×3':sport==='futsal-netball'?'FUTSAL':'BB';
  add('text',{x:labelX,y:labelY,class:'atlas-court-name','text-anchor':'middle','dominant-baseline':'middle','aria-hidden':true},short);
  // A simple centre divider along the actual short dimension, with no fictitious markings on half courts.
  if(!/half|3x3/.test(sport)){
   const ends=width>depth?[pt(0,-depth/2),pt(0,depth/2)]:[pt(-width/2,0),pt(width/2,0)];
   add('path',{d:'M'+ends[0].join(' ')+'L'+ends[1].join(' '),class:'atlas-court-mark','aria-hidden':true});
  }
 }
}
export function drawPin(add,create,stop,x,y){
 const kind=pinKind(stop.label), pin=add('g',{class:'atlas-pin '+kind,tabindex:0,role:'button','aria-label':stop.label,'aria-haspopup':'dialog','aria-expanded':'false','data-guide-pin':stop.label,transform:'translate('+x+' '+y+')'});
 const dot=create('circle',{cx:0,cy:0,r:5.1,class:'guide-stop'}),icon=create('path',{d:icons[kind],class:'atlas-glyph'}),label=create('text',{x:7,y:1.7,class:'atlas-label'}),target=create('circle',{cx:0,cy:0,r:6.7,fill:'transparent'});
 label.textContent=stop.mapLabel??stop.label;pin.append(target,dot,icon,label);
 return {pin,dot,icon,label,x,y};
}
const previewKeys=new Set('gate-1 arena-sign track-bend round-tables yum-yum library rimba block-c red-bricks dtar sports gate-7 citc heritage sc hostel swimming-pool'.split(' '));
export function cardPreviews(stop,node,previews={},base=''){
 const keys=[node?.key,stop.label,...stop.visits.map(n=>n.key)].filter(Boolean),found=[];
 for(const key of keys){
  const url=previews[key] || (base&&previewKeys.has(key)?base+key+'.webp':'');
  if(url&&!found.some(r=>r.url===url))found.push({url,exact:key===node?.key});
 }
 return found;
}

// Numbering follows the physical signs from the courts south towards CITC.
export function drawBusBays(add, project) {
 busBayOffsets.forEach((v,i)=>{
  const [x,y] = project(...busBayFrame(.65,v));
  add('rect',{x:x-1.5,y:y-3.47,width:3,height:6.94,rx:.45,fill:'#214259',
   'data-map-bay':i+1,'aria-hidden':true});
  add('text',{x,y:y+.75,'font-size':2.2,'font-weight':700,'text-anchor':'middle',
   fill:'#fff9e4','aria-hidden':true},String(i+1));
 });
}
