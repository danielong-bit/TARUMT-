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
  assert.ok([p.x,p.z,p.h].every(Number.isFinite));
 }
 for(const w of wings)assert.ok([w.x,w.z,w.yaw,w.w,w.d,w.h].every(Number.isFinite)&&w.w>0&&w.h>0&&w.d>0);
 const nodes=places.map(p=>p.arrival).filter(Boolean);
 assert.equal(nodes.length,32);assert.equal(new Set(nodes).size,nodes.length);
 for(const [q,k] of [['图书馆','library'],['Sky field','arena-roof'],['1号门','gate-1'],['gate 7','gate-7'],['SE004','se004'],['宿舍','hostel'],['block l','yum-yum']]){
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
