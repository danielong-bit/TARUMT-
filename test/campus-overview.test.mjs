import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {mkdtemp,readdir,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {campusPlan,filterPlaces,categories} from '../src/overview/plan.mjs';
import {gateFrontageStrokes} from '../src/guide-paths.mjs';
import {streetPoint,gateLocal} from '../src/campus-packs/campus-road-plan.mjs';
import {markFor,validReport} from '../src/overview/reports.mjs';
import {campusServer} from '../scripts/serve-campus.mjs';

const plan=campusPlan();
test('overview covers both campuses with finite, searchable labels and distinct walk keys',()=>{
 const {places,wings,courts,gates}=plan;
 assert.ok(places.length>=65);
 assert.equal(new Set(places.map(p=>p.label)).size,places.length);
 assert.deepEqual(gates.map(g=>g.number),[1,2,3,4,5,6,7]);
 assert.equal(wings.filter(w=>w.name==='Hostel').length,10);
 assert.equal(courts.length,9);
 for(const p of places){
  assert.ok(categories[p.kind]);
  assert.doesNotMatch(p.title+p.label+categories[p.kind],/\p{Script=Han}/u);
  assert.ok([p.x,p.z,p.h].every(Number.isFinite));
 }
 for(const w of wings)assert.ok([w.x,w.z,w.yaw,w.w,w.d,w.h].every(Number.isFinite)&&w.w>0&&w.h>0&&w.d>0);
 const nodes=places.map(p=>p.arrival).filter(Boolean);
 assert.equal(nodes.length,32);assert.equal(new Set(nodes).size,nodes.length);
 for(const [q,k] of [['Library','library'],['Yum Yum Cafeteria','yum-yum'],['yumyum canteen','yum-yum'],['Juiceee','yum-yum'],['TAR Mini Mart','yum-yum'],['Swimming pool','swimming-pool'],['图书馆','library'],['Sky field','arena-roof'],['1号门','gate-1'],['gate 7','gate-7'],['SE004','se004'],['宿舍','hostel'],['block l','yum-yum']]){
  assert.equal(filterPlaces(places,q)[0].arrival,k);
 }
 assert.deepEqual(filterPlaces(places,'No such building'),[]);
});
test('aerial and guide entry paths meet the Gate 1 asphalt and keep the DTAR walk',()=>{
 const [street,entry]=gateFrontageStrokes();
 assert.deepEqual(street[1],[streetPoint(-91),streetPoint(38)]);
 assert.deepEqual(entry[1],[gateLocal(0,-7.3),gateLocal(0,0),streetPoint(0)]);
 const spine=plan.roads.find(r=>r[3]==='gate1-to-library');
 assert.deepEqual(spine[1][0],entry[1][0]);
 for(const r of [street,entry])assert.deepEqual(plan.roads.find(q=>q[3]===r[3]),r);
 assert.ok(plan.roads.some(([kind,,,id])=>kind==='walk'&&id==='arena-east'));
 assert.ok(plan.roads.every(([,pts,w])=>w>0&&pts.every(p=>p.length===2&&p.every(Number.isFinite))));
});
const view={mode:'walk',x:-11,z:76},report={version:1,id:'abcdef-42',time:123,place:'Gate 1',view,marks:[],note:'sign',scene:'data:image/jpeg;base64,/9j/2Q==',photo:''};
test('a tap makes a round mark, a drag makes a normalized ellipse, and malformed reports are rejected',()=>{
 const start={u:.1,v:.3};
 const tap=markFor(start,start,1200,600);
 assert.equal(tap.rx*1200,tap.ry*600);
 const drag=markFor(start,{u:.4,v:.55},1200,600);
 assert.ok(Math.abs(drag.rx-.3)<1e-9&&Math.abs(drag.ry-.25)<1e-9);
 assert.equal(validReport({...report,marks:[tap,drag],photo:report.scene}),true);
 for(const patch of [{note:' '},{scene:'https://invalid/'},{marks:[{...tap,u:-1}]},{marks:[{}]},{view:null},{version:2},{photo:'data:image/svg+xml,<svg/>'}]){
  assert.equal(validReport({...report,...patch}),false);
 }
});
test('the private inbox accepts a valid package and never serves saved photos',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'tarumt-inbox-'));
 const server=campusServer('<head></head>',dir).listen(0,'127.0.0.1');
 t.after(async()=>{server.close();await rm(dir,{recursive:true,force:true});});
 await once(server,'listening');
 const url='http://127.0.0.1:'+server.address().port;
 const submit=(obj,type='application/json')=>fetch(url+'/api/corrections',{method:'POST',body:JSON.stringify(obj),headers:{'Content-Type':type}});
 assert.match(await (await fetch(url)).text(),/campus-inbox/);
 assert.equal((await submit(report,'text/plain')).status,415);
 assert.equal((await submit({})).status,400);
 assert.deepEqual(await (await submit(report)).json(),{received:true});
 const files=await readdir(dir);
 assert.equal(files.length,1);
 assert.deepEqual(JSON.parse(await readFile(join(dir,files[0]),'utf8')),report);
 assert.equal((await fetch(url+'/'+files[0])).status,404);
});

test('main entrance is discoverable by gate number or 正门 and retains the walk handoff',()=>{
 const main=plan.gates.find(g=>g.number===1);
 for(const q of ['Gate 1','1号门','正门','Main Entrance']){
  const [entry]=filterPlaces(plan.places,q);
  assert.equal(entry.arrival,'gate-1');
  assert.deepEqual([entry.x,entry.z],main.p);
  assert.ok(entry.title.includes('Main Entrance'));
 }
});

test('the Malinja and Tumbuhan streets continue across the campus map boundary',async()=>{
 const {districtRoads}=await import('../src/overview/district.mjs');
 const {lots}=await import('../src/overview/district-map.mjs');
 const roads=districtRoads();
 for(const [id,way] of [['malinja-2',241417051],['tumbuhan-link',776309684]]){
  const [x,z]=plan.roads.find(r=>r[3]===id)[1].at(-1);
  const street=roads.find(r=>r[0]===way)[2];
  assert.ok(street.some(([a,b])=>Math.hypot(x-a,z-b)<.05));
 }
 assert.ok(!plan.wings.some(w=>w.name==='Malinja'));
 assert.ok(lots.length>1000);
 for(const [,h,pts] of lots){
  assert.ok(h>0&&pts.length>=3&&pts.flat().every(Number.isFinite));
 }
});

test('tree canopies are closed shaded geometry with no cutout textures',async()=>{
 const T=await import('three'),{crownGeometry}=await import('../src/overview/grove.mjs');
 for(const lite of [true,false]){
  const g=crownGeometry(T,lite),{position,normal,color}=g.attributes;
  assert.equal(position.count,color.count);
  assert.ok(position.count>=240&&normal.array.every(Number.isFinite));
  const edges=new Map();
  const key=i=>[position.getX(i),position.getY(i),position.getZ(i)].map(x=>Math.round(x*1e5)).join(',');
  for(let i=0;i<position.count;i+=3)for(let j=0;j<3;j++){
   const edge=[key(i+j),key(i+(j+1)%3)].sort().join('/');
   edges.set(edge,(edges.get(edge)??0)+1);
  }
  assert.ok([...edges.values()].every(n=>n===2));g.dispose();
 }
});

test('Gate 2 sits on the campus side of Malinja and Gate 3 spans its approach',async()=>{
 const {distanceToLine,gateTwo,gateThree}=await import('../src/overview/perimeter.mjs');
 for(const [id,point] of [[2,gateTwo],[3,gateThree]]){
  const gate=plan.gates.find(g=>g.number===id);
  const pin=plan.places.find(p=>p.arrival===gate.id);
  assert.deepEqual([pin.x,pin.z],point);
  const [,road,width]=plan.roads.find(r=>r[3]===(id===2?'gate1-to-gate2':'melati-return'));
  assert.ok(distanceToLine(...point,road)>width/2+1.4);
  const [,approach]=plan.roads.find(r=>r[3]===(id===2?'bus-loop':'gate3-spur'));
  assert.ok(distanceToLine(...point,approach)<.1);
 }
 const g=plan.gates[2],entry=plan.roads.find(r=>r[3]==='gate3-spur')[1][0];
 const direction=Math.atan2(entry[0]-g.p[0],entry[1]-g.p[1]);
 assert.ok(Math.cos(direction-g.bearing)>.99);
});

test('blue boundary closes around campus, follows terrain and scales with zoom',async()=>{
 const T=await import('three');
 const {boundaryMesh,perimeter}=await import('../src/overview/perimeter.mjs');
 assert.deepEqual(perimeter[0],perimeter.at(-1));
 for(const [nx,nz] of [[248,164],[368,244]]){
  const geometry=new T.PlaneGeometry(1060,704,nx,nz).rotateX(-Math.PI/2).translate(30,0,0);
  const plane=geometry.attributes.position;
  for(let i=0;i<plane.count;i++)plane.setY(i,.03*plane.getX(i)-.05*plane.getZ(i));
  const {mesh,resize,setGlow}=boundaryMesh(T,{geometry},plan),p=mesh.geometry.attributes.position;
  const color=mesh.geometry.attributes.color;
  const daylight=color.array.slice();
  setGlow(1);
  const alpha=color.array.filter((_,i)=>i%4===3);
  assert.ok(alpha.every(a=>a<=.65));
  assert.ok(alpha.some(a=>a>.5)&&alpha.some(a=>a>0&&a<=.1));
  setGlow(0);
  assert.deepEqual(color.array,daylight);
  const thickness=()=>Math.hypot(p.getX(0)-p.getX(1),p.getZ(0)-p.getZ(1));
  resize(660,800);const wide=thickness();resize(55,800);
  assert.ok(thickness()<wide/3&&p.count>5000);
  for(let i=0;i<p.count;i++){
   const lift=p.getY(i)-.03*p.getX(i)+.05*p.getZ(i);
   assert.ok(lift>.03&&lift<.06);
  }
  geometry.dispose();mesh.geometry.dispose();mesh.material.dispose();
 }
});
