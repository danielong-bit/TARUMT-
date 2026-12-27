import {campusProfile as ground} from '../campus-height.mjs';
import {arena} from './arena-plan.mjs';
import {librarySteps,libraryRamp,fitArenaAccess} from './arena-access.mjs';
import {fitApproaches} from './approaches.mjs';
import {gateTwo,gateThreeYaw} from './perimeter.mjs';
import {citcInset} from '../citc-setback.mjs';
import {POOL_PARKING_WALK,poolCuts} from '../campus-packs/pool-layout.mjs';
import {BLOCK_AB_LINK,BLOCK_B_TO_RIMBA} from '../block-b-walk.mjs';
import {BLOCK_A_PATH} from '../block-a-walk.mjs';
import {YUM_TO_C_PATH} from '../yum-rimba-route.mjs';
import {YUM_RIMBA_SIDE_PATH} from '../yum-rimba-side.mjs';
import {RIMBA_DK_PATH} from '../rimba-west-link.mjs';
import {RIMBA_EAST_PATH} from '../rimba-east-link.mjs';
import {TTSS_WALK,TTSS_ANCHOR,TTSS_ANGLE} from '../ttss-visit.mjs';
import {HOME_COUNT,HOME_PITCH,HOME_START} from '../campus-packs/malinja-homes.mjs';
import {MALINJA_WALKS,malinjaPoint} from '../campus-packs/malinja-profile.mjs';
// Keep the aerial model in the walking world's X/Z datum. Heights and details
// here describe distant silhouettes. Only guide-travel can place a player.
import {mapRoad, ROAD_GATES} from '../campus-packs/campus-road-plan.mjs';
import {createRoadIndex} from '../campus-packs/campus-road-math.mjs';
import {DK_LAYOUT,BLOCK_LAYOUT,HOUSING} from '../campus-packs/infill-surround.mjs';
import {VTAR_ORIGIN} from '../campus-packs/vtar-frontage.mjs';
import {EAST_LAYOUT} from '../campus-packs/infill-east.mjs';
import {officialMapLandmarks,LEGACY_MAP_BUILDINGS} from '../guide-atlas.mjs';
import {teachingWingFootprints} from '../teaching-courts/teaching-wing-plan.mjs';
import {lectureFootprints} from '../teaching-courts/lecture-layout.mjs';
import {redBricksFootprints} from '../teaching-courts/red-bricks-plan.mjs';
import {dtarSupports} from '../teaching-courts/dtar-porch.mjs';
import {northWingPlan} from '../north-wing-plan.mjs';
import {LIBRARY_ANCHOR} from '../campus-library.mjs';
import {SKY,uaRoofFootprints} from '../sports-plan.mjs';
import {MALINJA_ROAD,TUMBUHAN_LINK} from '../malinja-start.mjs';
import {MELATI_PATH} from '../melati.mjs';
import {guideStrokes,yumEntryStrokes,gateFrontageStrokes} from '../guide-paths.mjs';
import {arenaEastCourtFootprints} from '../arena-east-courts.mjs';
import {southCourtFootprints} from '../south-courts.mjs';
import {yumFloorParts} from '../block-l/building.mjs';
import {numberPlaces,numberedResult,searchKey,searchShortcuts} from './place-search.mjs';

// Legacy-language aliases are searchable; only the English titles are rendered.
const formerTitles={'Library':'图书馆','Dewan Tunku Abdul Rahman':'东姑阿都拉曼礼堂','Yum Yum Cafeteria':'Yum Yum 食堂','Swimming Pool':'游泳池','Administration Block A':'行政楼 A','Sports Complex':'体育中心','Basketball & Volleyball':'篮球与排球场','Red Bricks Cafeteria':'红砖食堂','Student Hostels':'学生宿舍','FAFB · Block SA':'商学院 SA','Tun Tan Siew Sin Building':'敦陈修信楼','CITC · Cyber Centre':'资讯中心','Pickleball & Futsal':'匹克球场','Gate 1 · Main Entrance':'1 号门 · 正门','Teaching Block M':'教学楼 M','Teaching Block C':'教学楼 C','Teaching Block D':'教学楼 D','Teaching Block B':'教学楼 B','Pre-University Block H':'预科楼 H','Lecture Halls 1–8':'阶梯教室 1–8','Lecture Hall A':'阶梯教室 A','Architecture Exhibition · SE':'建筑展厅 SE','VTAR College':'VTAR 学院','Club House':'会所','Fern House':'蕨园','Bus Stops 1–5':'巴士站 1–5','Taman Melati LRT Station':'美拉蒂轻快铁站','Taman Bunga Raya':'大红花花园','CECE Childcare Centre':'幼儿园 CECE'};

export function campusPlan({walking=false}={}){
 const index=createRoadIndex({recurve:true});
 const roads=[...index.lines.flatMap(q=>guideStrokes(q,true)),...yumEntryStrokes(),...gateFrontageStrokes(),
  ...[POOL_PARKING_WALK,BLOCK_AB_LINK,BLOCK_B_TO_RIMBA,BLOCK_A_PATH,YUM_TO_C_PATH,YUM_RIMBA_SIDE_PATH,
   RIMBA_DK_PATH,RIMBA_EAST_PATH,TTSS_WALK].map(points=>['walk',points,1.83]),
  ['road',[...MALINJA_WALKS[0].points.slice(2),malinjaPoint(0,HOME_START+HOME_PITCH*HOME_COUNT)],7.5,'malinja-2'],
  ['road',MALINJA_ROAD,8,'malinja-west'],['road',TUMBUHAN_LINK,6,'tumbuhan-link'],['walk',MELATI_PATH,3]];
 const portals=officialMapLandmarks([],index);
 const gates=ROAD_GATES.map(g=>({...g,p:portals.find(s=>s.label==='Gate '+g.number)?.p??g.p}));
 // The map pins point to the checkpoint structures. Walking and navigation
 // retain their registered arrival IDs and the original road network.
 gates[1].p=gateTwo;gates[2].bearing=gateThreeYaw;
 if(!walking){
  fitApproaches(roads,gates);fitArenaAccess(roads);
  roads.push(['walk',librarySteps.map(p=>p.slice()),1.9,'library-steps'],['walk',libraryRamp.map(p=>p.slice()),1.94,'library-ramp']);
 }
 const wings=[],places=[];
 function wing(name,x,z,w,d,h,roof='tile',yaw=0){wings.push({name,x,z,w,d,h,roof,yaw});}
 function place(label,title,kind,x,z,h,arrival='',preview=arrival,keywords=''){
  places.push({label,title,kind,x,z,h,arrival,preview,keywords:[formerTitles[title]??'',keywords].filter(Boolean).join(' ')});
 }
 for(const [name,px,pz,yaw,w,d,floors] of [...BLOCK_LAYOUT,...DK_LAYOUT,...EAST_LAYOUT]){
  const [x,z]=mapRoad(px,pz),east=/^S[A-G]$/.test(name),dk=name.startsWith('DK');
  const h=east?14:dk?5:(Number(floors)||2)*3.4;
  wing(name,x,z,w,d,h,east||name==='BLOCK Z'?'solar':dk&&!/^DK [WXYZ]$/.test(name)?'metal':'tile',yaw);
 }
 for(const p of HOUSING)wing('Hostel',...mapRoad(...p),18.29,7.36,14.5,'hostel');
 for(const {x,z,w,d,letter} of teachingWingFootprints(mapRoad))wing('Block '+letter,x,z,w,d,10.6);
 for(const {x,z,w,d,label} of lectureFootprints(mapRoad))wing(label,x,z,w,d,5,'metal');
 for(const {x,z,w,d} of redBricksFootprints(mapRoad))wing('Red Bricks',x,z,w,d,6,'solar');
 const heights={'DK A':5.8,'Block M':11.5,'Block N':10,'Block P':10,'DK B':5,'Club House':7,'Block V':8.4};
 for(const [name,px,pz,w,d] of LEGACY_MAP_BUILDINGS){
  const [x,z]=mapRoad(px,pz);
  for(const part of northWingPlan(name==='Block M'?'M':name==='Block V'?'V':'',w,d)??[{x:0,z:0,w,d}]){
   // Registered roof centres from the two red east-west wings.
   const m=!walking&&name==='Block M';
   const X=m?-54.9+part.x*26/27:x+part.x,Z=m?-42.65+part.z*17.6/19:z+part.z;
   const height=m?10.82-ground(X,Z):heights[name];
   wing(name,X,Z,m?part.w*26/27:part.w,m?part.d*17.6/19:part.d,height,name==='Block V'?'solar':name==='DK A'||name==='DK B'?'metal':name==='Club House'?'brown':'tile');
  }
 }
 for(const [u,v,w,d] of [[0,-1.08,7.68,25.5],[-8.01,-.62,8.32,31.9],[8.01,-.62,8.32,31.9]]){
  wing('Library',LIBRARY_ANCHOR[0]+v,LIBRARY_ANCHOR[1]-u,d,w,u?11.24:10.02,'library');
  if(!walking)wings.at(-1).facade=-Math.sign(u);
 }
 for(const {x,z,w,d,kind} of uaRoofFootprints())wing('Sports Complex',x,z,w,d,10.2,kind==='main'?'tennis':'flat');
 for(const [id,a,b,c,d] of yumFloorParts(false)){
  const veranda=id==='yum-east'||id==='yum-foyer';
  wing('Yum Yum',(a+b)/2,(c+d)/2,b-a,d-c,veranda?3.7:4.15,veranda?'metal':'tile');
 }
 const hall=dtarSupports(mapRoad(876,552)).find(s=>s.id==='dtar-hall-floor');
 wing('DTAR',hall.x,hall.z,hall.w,hall.d,8.74,'hall');
 // Entry landmarks with internal courts, deliberately leave their walk-throughs open.
 wing('DTAR porch',36.8,-24.82,4,25.7,5,'flat');
 wing('The Rimba',-112.9,10.6,12.1,14,6,'skylight');
 wing('Block B',-113,33,17.5,9.8,9.8);
 wing('Block A',-117.4,47.9,32.6,10.2,12.6,'brown');
 for(const z of [30.5,39.1])wing('Block H',-157.4,z,29,6,8.7,'brown');
 wing('TTSS',...TTSS_ANCHOR,20,15,17.46,'glass',TTSS_ANGLE);
 wing('CITC',...citcInset(-124.5,118.8),40.6,21.1,11,'solar');
 wing('CITC',...citcInset(-122.7,105.8),24,5.1,8,'flat');
 wing('CITC',...citcInset(-122.7,132.1),24,5,8,'flat');
 const [vx,vz]=mapRoad(...VTAR_ORIGIN);
 wing('VTAR',vx,vz,32.47,6.41,4.05,'flat');
 wing('VTAR',vx-13.41,vz+7.84,5.61,9.27,3.83,'flat');
 wing('Heritage Kitchen',83.5,-73,8,12.3,5,'brown');
 wing('Fern House',114,-105,12,7,4,'metal');
 const pools=poolCuts(),courts=[...arenaEastCourtFootprints(mapRoad),...southCourtFootprints(mapRoad)];
 place('Bayu Walk','TAR UMT Arena','sport',walking?0:arena.x,walking?0:arena.z,SKY.roof,'arena-roof','track-bend','体育馆 屋顶跑道 空中球场 Sky Field');
 place('Library','Library','book',...LIBRARY_ANCHOR,13,'library','library','Main Library 圖書館 Perpustakaan Lee San Choon');
 place('DTAR','Dewan Tunku Abdul Rahman','hall',hall.x,hall.z,9,'dtar','dtar','Dewan Tunku Abdul Rahman Block T 大礼堂');
 place('Yum Yum','Yum Yum Cafeteria','food',-53.38,-3.06,5,'yum-yum','yum-yum','Block L 餐厅 Yum Yum Canteen Juiceee TAR Mini Mart');
 place('The Rimba','The Rimba','park',-112.9,10.6,6,'rimba','rimba','花园 雨林');
 place('Swimming Pool','Swimming Pool','sport',pools[0].x,pools[0].z,7,'swimming-pool');
 place('Block A','Administration Block A','office',-117.4,47.9,13,'block-a','','DSA FOAS FOCS 办公楼');
 place('Sports Complex','Sports Complex','sport',75.48,-117.9,10.2,'sports','sports','Block UA 网球场');
 place('South courts','Basketball & Volleyball','sport',-54.06,68.34,7,'','','篮球场 Volleyball');
 place('Red Bricks','Red Bricks Cafeteria','food',-184.62,-6.46,7,'red-bricks','red-bricks','Block G 餐厅');
 place('Hostels','Student Hostels','home',256.36,-128.86,15,'hostel','hostel','Hostel 住宿');
 place('FAFB','FAFB · Block SA','study',302.26,-7.75,14,'sa','','Block SA Faculty of Accountancy Finance and Business 会计 金融');
 place('Tun Tan Siew Sin','Tun Tan Siew Sin Building','office',...TTSS_ANCHOR,17.5,'ttss','','TTSS DACE DISO');
 place('CITC','CITC · Cyber Centre','office',...citcInset(-124.5,118.8),11,'citc','citc','电脑中心 Centre for Information and Communications Technology Cyber Centre');
 place('Pickleball & Futsal','Pickleball & Futsal','sport',47.6,12.58,7,'','','五人足球');
 place('Gate 1','Gate 1 · Main Entrance','gate',...gates[0].p,6.7,'gate-1','gate-1','正门 Main Entrance Main Gate Pintu Utama');
 const se=wings.find(w=>w.name==='SE');
 for(const [label,title,x,z,h,key] of [
  ['Block M','Teaching Block M',walking?-54:-54.9,walking?-44:-42.65,walking?12:10.4,''],['Block C','Teaching Block C',-88.5,-.3,11,'block-c'],
  ['Block D','Teaching Block D',-114.6,-40,11,'d108'],['Block B','Teaching Block B',-113,33,10,'block-b'],
  ['Block H','Pre-University Block H',-157,35,9,'cpus'],['DK 1–8','Lecture Halls 1–8',-152,-35,5,'dk-walk'],
  ['DK A','Lecture Hall A',-84,-39,7,''],['SE004','Architecture Exhibition · SE',se.x,se.z,14,'se004'],
  ['VTAR','VTAR College',vx,vz,4.2,'vtar-front']
 ])place(label,title,'study',x,z,h,key,key,'教学楼 '+(label==='Block M'?'FOET FOBE':label==='Block H'?'CPUS':''));
 for(const {number:n,p} of gates.slice(1))place('Gate '+n,'Gate '+n,'gate',...p,n<4?4.75:4,'gate-'+n,'gate-'+n,n+' 号门');
 place('Heritage Kitchen','Heritage Kitchen','food',83.5,-73,6,'heritage');
 place('Casuarina Café','Casuarina Café','food',284.95,-48.57,14,'sc','sc','食堂 Block SC');
 place('Club House','Club House','home',62.7,-73.4,7);
 place('Fern House','Fern House','park',114,-105,5);
 place('Bus Stops 1–5','Bus Stops 1–5','bus',-77.52,80.58,3);
 place('Taman Melati','Taman Melati LRT Station','bus',-286.1,-115.3,6,'melati','','LRT');
 place('Jalan Malinja','Jalan Malinja','gate',-158,168,2,'malinja-start');
 place('Taman Bunga Raya','Taman Bunga Raya','home',-86.92,148.25,4,'malinja','','TBR');
 for(const {name,x,z,h} of wings){
  if(!/^(BLOCK |DK [A-Z]|S[BDFG]$|TASKA)/.test(name))continue;
  const label=name.replace('BLOCK','Block');
  if(!places.some(p=>p.label===label))place(label,label.startsWith('TASKA')?'CECE Childcare Centre':label,'study',x,z,h,'','','教学楼');
 }
 for(const [label,px,pz] of LEGACY_MAP_BUILDINGS){
  if(!places.some(p=>p.label===label))place(label,'Teaching Block '+label.slice(-1),'study',...mapRoad(px,pz),heights[label]);
 }
 numberPlaces(places,wings);
 return {index,roads,wings,pools,courts,places,gates};
}


export const categories={study:'Teaching buildings',book:'Library',office:'Administration & services',hall:'Halls',sport:'Sports facilities',food:'Food & dining',park:'Gardens',gate:'Entrances',bus:'Transport',home:'Residential areas'};
const categorySearchAliases={study:'教学楼',book:'图书馆',office:'行政与服务',hall:'礼堂',sport:'运动设施',food:'餐饮',park:'花园',gate:'出入口',bus:'交通',home:'生活区'};
export function filterPlaces(places,query){
 const k=searchKey(query);
 const numbered=numberedResult(places,k);
 if(numbered)return [numbered];
 const score=p=>[p.label,p.title,p.keywords,categories[p.kind],p.arrival,categorySearchAliases[p.kind]].reduce((best,s,i)=>{
  const name=searchKey(s);
  return Math.min(best,name===k?0:name.startsWith(k)?1+i:name.includes(k)?8+i:99);
 },99);
 const ranked=places.map(p=>({p,rank:score(p)})).filter(row=>row.rank<99).sort((a,b)=>a.rank-b.rank);
 return [...ranked.map(row=>row.p),...searchShortcuts(k)];
}
