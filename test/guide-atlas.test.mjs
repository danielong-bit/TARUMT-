import test from 'node:test';
import assert from 'node:assert/strict';
import {clampView,zoomAt,layoutLabels,pinKind,cardPreviews,drawFootprints,drawSportCourts,poolCenter,officialMapLandmarks,LEGACY_MAP_BUILDINGS} from '../src/guide-atlas.mjs';
import {southCourtFootprints} from '../src/south-courts.mjs';
import {northWingPlan} from '../src/north-wing-plan.mjs';
import {redBricksFootprints} from '../src/teaching-courts/red-bricks-plan.mjs';
import {lectureFootprints} from '../src/teaching-courts/lecture-layout.mjs';
import {arenaEastCourtFootprints} from '../src/arena-east-courts.mjs';
import {ROAD_GATES,mapRoad} from '../src/campus-packs/campus-road-plan.mjs';
import {landmarks} from '../src/world.mjs';
import {poolCuts} from '../src/campus-packs/pool-layout.mjs';
import {SB_OUTLINE} from '../src/campus-packs/east-sb-shell.mjs';
import {eastLocation} from '../src/campus-packs/infill-east.mjs';
import {SKY,skyPath,uaRoofFootprints} from '../src/sports-plan.mjs';
import {LIBRARY_ANCHOR} from '../src/campus-library.mjs';
const frame=[-28,-23,492,375],v={cx:218,cy:164.5,k:1};
test('zoom is cursor-anchored and cannot pan/scale past the selected district',()=>{
 const p=[200,140],up=zoomAt(v,frame,2,...p),rel=(s,i)=>(p[i]-(i?s.cy:s.cx))*s.k;
 for(const i of [0,1])assert.equal(rel(up,i),rel(v,i));assert.deepEqual(zoomAt(up,frame,.5,...p),v);
 assert.equal(zoomAt(v,frame,40).k,5);assert.equal(zoomAt(v,frame,.02).k,1);
 const corner=clampView(frame,{k:5,cx:3000,cy:-1200});assert.equal(corner.cx+frame[2]/10,frame[0]+frame[2]);assert.equal(corner.cy-frame[3]/10,frame[1]);
});
test('category and capture semantics remain distinct; missing captures do not imply an in-game view',()=>{
 for(const [s,type] of [['Swimming Pool','pool'],['Bus Stops 1–5','bus'],['Gate 1','gate'],['Yum Yum','dining'],['Library','study'],['Bayu Walk','sport']])assert.equal(pinKind(s),type);
 const n={key:'pool-deck'},z={key:'pool-parking'},stop={label:'Swimming Pool',visits:[n,z]};
 assert.deepEqual(cardPreviews(stop,z,{'pool-deck':'deck.webp'}),[{url:'deck.webp',exact:false}]);
 assert.deepEqual(cardPreviews(stop,n,{'pool-deck':'deck.webp'}),[{url:'deck.webp',exact:true}]);assert.deepEqual(cardPreviews(stop,n),[]);
});
test('label placements are deterministic and hidden semantically minor names expand only with zoom',()=>{
 const pins=[{stop:{id:0,label:'Swimming Pool'},x:30,y:21},{stop:{id:1,label:'CITC'},x:75,y:21},{stop:{id:2,label:'Block A'},x:130,y:10}];
 const initial=layoutLabels(pins);assert(initial.has(0));assert(initial.has(1));assert(!initial.has(2));
 assert.deepEqual([...initial],[...layoutLabels([...pins].reverse())]);assert(layoutLabels(pins,.65,true).has(2));
});
test('footprints use both real basin cuts and actual Arena perimeter, library wings, hostel blocks and SA–SG models',()=>{
 const rows=[],draw=(_,p)=>rows.push(p),project=(x,z)=>[x,z];
 drawFootprints(draw,[{id:'club-pool',bounds:[55,-104,85,-80]},{id:'not-a-building',bounds:[0,0,100,100]}],project);
 const basins=poolCuts(),basinRect=rows.find(q=>q['data-map-basin']===basins[0].id);
 assert.equal(basinRect.width,basins[0].w);assert.equal(basinRect.y+basinRect.height/2,basins[0].z);
 assert.deepEqual(poolCenter(),[basins[0].x,basins[0].z]);assert.equal(rows.filter(q=>q['data-map-basin']).length,2);
 const oval=rows.find(q=>q['data-map-footprint']==='Arena').points.split(' ');assert.equal(oval.length,64);assert.equal(oval[1],skyPath(1,SKY.net).join(','));
 const library=rows.filter(q=>q['data-map-footprint']==='Library');assert.equal(library.length,3);assert.equal(library[0].y+library[0].height/2,LIBRARY_ANCHOR[1]);
 assert.equal(rows.filter(q=>String(q['data-map-footprint']).startsWith('hostel-')).length,10);assert.equal(rows.filter(q=>/^S[A-G]$/.test(q['data-map-footprint'])).length,7);assert(!rows.some(q=>q['data-map-footprint']==='not-a-building'));
 rows.length=0;drawFootprints(draw,[],project);assert(!rows.some(q=>q['data-map-basin']));
});
test('cartographic track and pool marks are derived from existing model, with no extra basin or footprint',()=>{
 const rows=[];drawFootprints((tag,p)=>rows.push({tag,...p}),[{id:'club-pool',bounds:[55,-104,85,-80]}],(x,z)=>[x,z]);
 assert.equal(rows.filter(p=>p.class==='atlas-lane').length,SKY.lanes);
 assert.equal(rows.filter(p=>p.class==='atlas-pool-lane').length,11);
 assert.equal(rows.filter(p=>p.class==='atlas-field').length,1);
 assert.equal(rows.filter(p=>p['data-map-basin']).length,2);
});

test('official map adds only game-backed, non-teleport gates and names, with no fabricated location',()=>{
 const extra=officialMapLandmarks(landmarks);
 for(const number of [2,4,5,6]){
  const record=extra.find(p=>p.label==='Gate '+number);assert.deepEqual(record.p,ROAD_GATES.find(g=>g.number===number).p);
  assert.match(record.detail,/Map only/);assert.equal(record.visits,undefined);
 }
 for(const label of ['South courts','Pickleball & Futsal','Club House','DK A','Block M'])
  assert.deepEqual(extra.find(p=>p.label===label).p,landmarks.find(p=>p.name===label).p);
 const footprints=[];drawFootprints((tag,p)=>footprints.push({tag,...p}),[],(x,z)=>[x,z]);
 for(const [name,px,pz,w,d] of LEGACY_MAP_BUILDINGS){const parts=footprints.filter(p=>p['data-map-footprint']===name);assert(parts.length);const [cx,cz]=mapRoad(px,pz),x0=Math.min(...parts.map(p=>p.x)),z0=Math.min(...parts.map(p=>p.y)),x1=Math.max(...parts.map(p=>p.x+p.width)),z1=Math.max(...parts.map(p=>p.y+p.height));
  assert(Math.abs((x0+x1)/2-cx)<1e-8&&Math.abs((z0+z1)/2-cz)<1e-8);
  if(['Block M','Block V'].includes(name)){assert.equal(parts.length,4);assert(parts.reduce((a,p)=>a+p.width*p.height,0)<w*d);}
  else assert.equal(parts.length,1);}
});

test('atlas sport polygons are actual model rectangles, including three separate pickleball courts',()=>{
 const actual=arenaEastCourtFootprints(mapRoad),rows=[];
 drawSportCourts((tag,p)=>rows.push({tag,...p}),actual,(x,z)=>[x,z]);
 assert.equal(rows.filter(p=>p['data-map-court']).length,actual.length);
 for(const c of actual){const poly=rows.find(p=>p['data-map-court']===c.id),points=poly.points.split(' ').map(t=>t.split(',').map(Number));
  assert(Math.abs(Math.max(...points.map(v=>v[0]))-Math.min(...points.map(v=>v[0]))-c.width)<1e-8);
  assert(Math.abs(Math.max(...points.map(v=>v[1]))-Math.min(...points.map(v=>v[1]))-c.depth)<1e-8);
 }
 assert.equal(actual.filter(c=>c.sport==='pickleball').length,3);
});

test('full map draws all five southern and four eastern actual courts, and the eight real DK roof shells',()=>{
 const rows=[],courts=[...southCourtFootprints(mapRoad),...arenaEastCourtFootprints(mapRoad)];
 drawFootprints((tag,p)=>rows.push({tag,...p}),[],(x,z)=>[x,z]);
 assert.equal(rows.filter(p=>p['data-map-court']).length,9);
 for(const court of courts){const p=rows.find(p=>p['data-map-court']===court.id);assert(p);const pts=p.points.split(' ').map(q=>q.split(',').map(Number));
  assert(Math.abs(pts.reduce((s,q)=>s+q[0],0)/4-court.x)<1e-8);
  assert(Math.abs(pts.reduce((s,q)=>s+q[1],0)/4-court.z)<1e-8);}
 for(const c of lectureFootprints(mapRoad)){const p=rows.find(r=>r['data-map-footprint']===c.label);assert(p);assert.equal(p.width,c.w);assert.equal(p.height,c.d);}
});

test('atlas reuses the actual joined Block SB roof outline and the two UA roof caps, not duplicate AABBs',()=>{
 const rows=[];drawFootprints((tag,p)=>rows.push({tag,...p}),[{id:'block-ua',bounds:[58,-127,93,-103]},{id:'east-sb',bounds:[0,0,4,4]}],(x,z)=>[x,z]);
 const sb=rows.find(p=>p['data-map-footprint']==='SB');assert.deepEqual(sb.points.split(' '),SB_OUTLINE.map(([u,v])=>eastLocation('SB',u,v,mapRoad).join(',')));
 assert(!rows.some(r=>r['data-map-zone']==='east-sb'));
 for(const {kind,x,z,w,d} of uaRoofFootprints()){const p=rows.find(r=>r['data-map-footprint']==='Block UA '+kind);assert.deepEqual([p.x,p.y,p.width,p.height],[x-w/2,z-d/2,w,d]);}
});

test('Red Bricks atlas uses real hall roof and connected west wing instead of the old visit-zone AABB',()=>{
 const rows=[];drawFootprints((tag,p)=>rows.push({tag,...p}),[{id:'teaching-red-bricks',bounds:[-200,-10,-170,10]}],(x,z)=>[x,z]);
 assert(!rows.some(r=>r['data-map-zone']==='teaching-red-bricks'));
 for(const {id,x,z,w,d} of redBricksFootprints(mapRoad)){const r=rows.find(p=>p['data-map-footprint']===id);assert.deepEqual([r.x,r.y,r.width,r.height],[x-w/2,z-d/2,w,d]);}
});

test('atlas parking exactly matches physical registered polygons, excludes unresolved footprints',async()=>{
 const {OFFICIAL_PARKING,parkingRings}=await import('../src/campus-packs/official-parking.mjs');
 const rows=[];drawFootprints((tag,p)=>rows.push({tag,...p}),[],(x,z)=>[x,z]);
 const physical=OFFICIAL_PARKING.filter(l=>l.handling==='registered');
 assert.equal(rows.filter(p=>p['data-map-parking']).length,physical.length);
 for(const lot of physical)assert.equal(rows.find(p=>p['data-map-parking']===lot.sourceSeq).d,[...parkingRings(lot),...lot.holes].map(ring=>'M'+ring.map(p=>p.join(',')).join('L')+'Z').join(' '));
});
