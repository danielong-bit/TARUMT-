/**
 * Game-space arrivals only. The schematic pin is not a spawn, a real access
 * claim, or a coordinate input. In particular, do not substitute a building's
 * centre for its tested threshold. Heights are read from the actual support.
 */
import {threshold as yum} from './block-l/placement.mjs';
import {RIMBA_ARRIVAL} from './campus-packs/rimba.mjs';
const STAND=1.76, LOW=1.18, valid=Number.isFinite;
const TOL=1e-5;
const freezeList=rows=>Object.freeze(rows.map(item=>Object.freeze(item)));
export function guideArrivals({v9=false,gate,gateYaw,melati,roof=null,west=null,citc=null,d108=null,dk2=null,dk6=null,scTutorial=null,se108=null,yumCrossing=false,sports=null,malinja=null,streetStart=null,ttss=null,blockA=null,blockB=null,blockC=null,dkWalk=null,yumRimba=null,gate7=null,vtar=null,heritage=null}={}){
 const nodes=[];
 const add=(key,site,detail,x,z,yaw,pitch=0,supportId='ground',label=site,y=undefined)=>{
  nodes.push({key,site,detail,label,x,z,yaw,pitch,supportId,...(y===undefined?{}:{y})});
 };
 if(streetStart)add('malinja-start','Jalan Malinja','Junction · street start',streetStart.x,streetStart.z,streetStart.yaw,streetStart.pitch);
 if(blockC)add('block-c','Block C','West court · outdoor approach',...blockC.p,blockC.yaw,blockC.pitch);
 if(blockB)add('block-b','Block B','Covered west entrance · exterior',...blockB.p,blockB.yaw,blockB.pitch);
 if(blockA)add('block-a','Block A','Covered crossing · public forecourt',...blockA.p,blockA.yaw,blockA.pitch);
 if(ttss)add('ttss','Tun Tan Siew Sin','Forecourt · walk up to the entrance',...ttss.p,ttss.yaw,ttss.pitch);
 if(gate)add('gate-1','Gate 1','Main entrance',gate[0],gate[1],gateYaw,.058);
 if(v9&&roof){
   add('arena-sign','Bayu Walk','Arena · entrance & canopy',10.93,54.45,.218,.334,'ground','Arena · Entrance');
   add('arena-north','Bayu Walk','Arena · library approach',2.87,-57.25,3.023,.396,'ground','Arena · North');
   add('track-bend','Bayu Walk','Sky Field · home bend',8.78,29.41,-.621,.145,'arena.rim.s.12','Sky Field · Bend');
   add('round-tables','Yum Yum','Round tables · lower dining hall',-46.31,-3.75,Math.PI/2,-.273,'yum-hall','Yum Yum · Dining hall');
   add('coffee','Yum Yum','Coffee & shop · after the slope',-43.71,11.54,1.94,.03,'yum-foyer','Yum Yum · Coffee');
 }
 add('bayu','Bayu Walk','Arena colonnade',1.6,14.85,.18,.04);
 // Deliberately opt-in: no upper-level destination on a build with only a visual roof.
 if(roof && roof.id==='arena.sky-field')
  add('arena-roof','Bayu Walk','Rooftop track',roof.x,roof.z,roof.yaw,roof.pitch,roof.id,roof.label||'Sky Field · Arena L6',roof.y);
 add('yum-yum','Yum Yum','Café & mini-mart',yum.x,yum.z,yum.yaw,yum.pitch,yum.supportId);
 if(yumRimba?.supportId==='yum-south')
  add('yum-rimba','Yum Yum','West stairs · via Block C',...yumRimba.p,yumRimba.yaw,yumRimba.pitch,yumRimba.supportId,'Yum Yum · Rimba route');
 if(yumCrossing)add('yum-crossing','Yum Yum','Start before the slope; stairs are farther right',-38.95,7.33,Math.PI/2,-.09,'ground','Yum Yum · Before the slope');
 add('library','Library','East forecourt · stairs to Level G',-31.707,-72.08,Math.PI/2,.16);
 add('dtar','DTAR','Covered west entrance',32.6,-20.95,-1.458,.055,'dtar-porch-lower');
 add('red-bricks','Red Bricks','Block G entrance',-185.78,-21.22,-Math.PI,.095);
 if(west?.id==='west-g-garden')
  add('garden-stairs','Red Bricks','Garden steps & ramp',west.x,west.z,west.yaw,west.pitch,west.id,west.label);
 add('gate-3','Gate 3','West entrance',-213.18,-24.14,-1.40,.07);
 if(melati)add('melati','Taman Melati','Covered walkway',melati[0],melati[1],-2.402,.01);
 add('sc','Casuarina Café','Block SC entrance',284.954,-40.569,0,.04);
 if(scTutorial?.id==='sc-tutorial-room')
  add('sc-tutorial','Casuarina Café','Illustrative tutorial room',scTutorial.x,scTutorial.z,scTutorial.yaw,scTutorial.pitch,scTutorial.id,'SC · Tutorial example');
 add('se004','SE004','Architecture gallery',336.83184,-30.91641,.151,.055);
 if(se108?.id==='east-se108-left')
  add('se108','SE004','2021 studio interpretation',se108.x,se108.z,se108.yaw,se108.pitch,se108.id,'SE108 · Studio');
 add('sa','FAFB','Block SA breezeway',301.10447,1.15485,-.144,.035);
 if(gate7?.p)add('gate-7','Gate 7','East campus · exterior approach',...gate7.p,gate7.yaw,gate7.pitch,'ground');
 if(vtar?.supportId==='ground')add('vtar-front','VTAR','Exterior · forecourt',...vtar.p,vtar.yaw,vtar.pitch,vtar.supportId,'VTAR · Exterior');
 add('citc','CITC','Cyber Centre entrance',-99.8,120,Math.PI/2,.03);
 if(citc?.id==='citc-east-gallery'){
  add('citc-atrium','CITC','Ground floor · computer labs',-113.32,122.09,Math.PI/2,.042,'citc-ground','CITC · Atrium');
  }
 if(citc?.id==='citc-east-gallery')
  add('citc-gallery','CITC','Window gallery',citc.x,citc.z,citc.yaw,citc.pitch,citc.id,'CITC · Level 1');
 if(d108?.id==='d108-gallery')
  add('d108','Block D','BIM Centre gallery',d108.x,d108.z,d108.yaw,d108.pitch,d108.id,'D108 · BIM Centre');
 if(dkWalk)add('dk-walk','DK 1–8','Western teaching approach',...dkWalk.p,dkWalk.yaw,dkWalk.pitch,'ground','DK 1–8 · Walkway');
 if(dk2?.id==='dk2-front')
  add('dk2','DK 1–8','Representative lecture room',dk2.x,dk2.z,dk2.yaw,dk2.pitch,dk2.id,'DK 2 · Lecture room');
 if(dk6?.id==='dk6-front')
  add('dk6','DK 1–8','2023 interpretation',dk6.x,dk6.z,dk6.yaw,dk6.pitch,dk6.id,'DK 6 · 2023');
 if(heritage?.p)add('heritage','Heritage Kitchen','Club House · courtyard approach',...heritage.p,heritage.yaw,heritage.pitch,'ground');
 if(sports?.id==='ground')
  add('sports','Sports Complex','Block UA approach',sports.x,sports.z,sports.yaw,sports.pitch);
 if(malinja?.id==='taman-bunga-raya'&&malinja.p)
  add('malinja','Taman Bunga Raya','Jalan Malinja 2',malinja.p[0],malinja.p[1],malinja.yaw,malinja.pitch);
 const {x,z,yaw,pitch}=RIMBA_ARRIVAL;
 add('rimba','The Rimba','Garden walk',x,z,yaw,pitch);
 add('cpus','Block H','CPUS courtyard',-166.02,31.39,-1.461,.045);
 return freezeList(nodes);
}

export function createGuideTravel({mover,player,readView,nodes}){
 if(!mover?.place || !mover.move || !mover.field?.at || !player || typeof readView!=='function' || !Array.isArray(nodes))
  throw new TypeError('Named game arrivals require a support-aware mover and a valid view');
 const registry=new Map();
 for(const raw of nodes){
  if(!raw || typeof raw.key!=='string' || !raw.key || registry.has(raw.key) ||
    !['site','detail','label','supportId'].every(k=>typeof raw[k]==='string'&&raw[k].length>0) ||
    ![raw.x,raw.z,raw.yaw,raw.pitch].every(valid) || Math.abs(raw.pitch)>1.43 ||
    (raw.y!==undefined&&!valid(raw.y)))throw new TypeError('Invalid or duplicate game arrival');
  registry.set(raw.key,Object.freeze({...raw}));
 }
 let previous=null;
 // All validation is against a throw-away player. A failed jump must not move
 // the live player or overwrite its previous spot, even momentarily.
 function resolve(node,checkPad){
  if(!node)return null;
  const {x,z,supportId:id,y,yaw,pitch,crouched=false}=node;
  if(![x,z,yaw,pitch].every(valid)||Math.abs(pitch)>1.43||typeof id!=='string'||!id)return null;
  const bodyHeight=crouched?LOW:STAND;
  const test={bodyHeight};
  if(!mover.place(test,{x,z,id,y,bodyHeight})||test.supportId!==id||!valid(test.y)||
     (y!==undefined&&Math.abs(test.y-y)>TOL))return null;
  if(checkPad){
   if(node.key==='arena-roof'){
    const base=mover.field.at(x,z).find(s=>s.id==='ground');
    if(id!=='arena.sky-field'||!base||test.y-base.y<2.5)return null;
   }
   // A legal centre alone is insufficient for a map landing. The footprint
   // needs support and the player must be able to take a full stride ahead.
   for(let k=0;k<8;k++){
    const angle=k*Math.PI/4;
    const foot=mover.field.at(x+.31*Math.cos(angle),z+.31*Math.sin(angle)).find(s=>s.id===id);
    if(!foot||!valid(foot.y)||Math.abs(foot.y-test.y)>.14)return null;
   }
   const probe={...test}, dx=-Math.sin(yaw)*.8,dz=-Math.cos(yaw)*.8;
   mover.move(probe,dx,dz);
   if(Math.hypot(probe.x-x-dx,probe.z-z-dz)>TOL || Math.abs(probe.y-test.y)>.25)return null;
   mover.move(probe,-dx,-dz);
   if(Math.hypot(probe.x-x,probe.z-z)>TOL||probe.supportId!==id||Math.abs(probe.y-test.y)>TOL)return null;
  }
  return {...test,yaw,pitch,crouched,label:node.label,key:node.key};
 }
 function remember(){
  const {yaw,pitch,crouched=false}=readView();
  const {x,y,z,supportId}=player;
  if(!valid(y))return null;
  return Object.freeze({key:'return',label:'Previous spot',x,y,z,supportId,yaw,pitch,crouched:Boolean(crouched)});
 }
 function commit(pose){
  const {x,y,z,supportId,bodyHeight}=pose;
  Object.assign(player,{x,y,z,supportId,bodyHeight});
  return Object.freeze(pose);
 }
 return Object.freeze({
  nodes:freezeList([...registry.values()]),
  ready:key=>!!resolve(registry.get(key),true),
  hasPrevious:()=>!!previous,
  jump(key){
   const pose=resolve(registry.get(key),true);
   if(!pose)return null;
   const saved=remember();
   if(!saved||!resolve(saved,false))return null;
   previous=saved;
   return commit(pose);
  },
  back(){
   const pose=resolve(previous,false);
   if(!pose)return null;
   previous=null;
   return commit(pose);
  }
 });
}
