import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {campusPlan,filterPlaces} from '../src/overview/plan.mjs';
import {destinations,planWalk,directions,follow} from '../src/overview/navigate.mjs';
import {editGroups,emptyDraft,applyDraft,readDraft,draftFingerprint} from '../src/overview/draft.mjs';
import {fadeLabel,checkMap} from '../src/overview/proof.mjs';
import {aerialPath} from '../src/overview/aerial-path.mjs';
import {periodAt} from '../src/overview/weather.mjs';

test('32 named ground entrances connect both ways and exclude the track above the parking decks',()=>{
 const plan=campusPlan();
 assert.deepEqual([...destinations].sort(),plan.places.filter(p=>p.arrival).map(p=>p.arrival==='arena-roof'?'arena-sign':p.arrival).sort());
 for(const a of destinations){
  for(const b of destinations){
   const route=planWalk(a,b,b);
   if(a===b){assert.equal(route,null);continue;}
   assert.ok(Number.isFinite(route.length)&&route.length>0&&route.length<1100);
   assert.ok(route.remaining.at(-1)===0);
   assert.ok(directions(route,...route.points.at(-1),0).arrived);
  }
 }
 assert.equal(planWalk('gate-1','arena-roof'),null);
 const w=planWalk('gate-1','library','Library');
 assert.ok(w.length<215&&w.length>150);
 assert.ok(w.points.every(([x])=>x<5));
 assert.equal(directions(w,310,310,0).label,'Return to route');
 assert.ok(planWalk('gate-1','malinja-start').length<200);
});
test('auto walking respects the live mover, including immediate obstruction',()=>{
 const w=planWalk('gate-1','yum-yum','Canteen'),[x,z]=w.points[0];
 const p={x,z},blocked=follow(w,{move(){}});
 assert.equal(blocked(p,.03,0),null);assert.deepEqual(p,{x,z});
 const walk=follow(w,{move(p,dx,dz){p.x+=dx;p.z+=dz;}});
 let yaw=0;for(let i=0;i<2000&&yaw!==null;i++)yaw=walk(p,.03,yaw);
 assert.equal(yaw,null);
 assert.ok(directions(w,p.x,p.z,0).arrived);
});
test('a draft moves all wings and the pin together, preserves the base and supports exact undo',()=>{
 const base=campusPlan(),plan=campusPlan(),groups=editGroups(base),d=emptyDraft(),g=groups.get('Library');
 assert.equal(g.parts.length,3);
 assert.equal(groups.get('Block V').parts.length,4);
 assert.equal(groups.get('宿舍 · 8').parts.length,1);
 d.buildings.Library={x:g.x+1,z:g.z,scale:1.25};
 d.roads[0]={points:structuredClone(base.roads[0][1]),width:6};
 d.roads[0].points[0][0]+=.25;
 d.trees.push({x:1,z:1,type:'green'});
 const patch=readDraft(JSON.parse(JSON.stringify(d)),base,groups);
 assert.deepEqual(patch,d);
 applyDraft(plan,base,groups,patch);
 for(const i of g.parts){
  assert.equal(plan.wings[i].x,base.wings[i].x+1);
  assert.equal(plan.wings[i].h,base.wings[i].h*1.25);
 }
 assert.equal(plan.places[g.pin].x,g.x+1);
 assert.equal(plan.roads[0][2],6);
 assert.notEqual(plan.roads[0][2],base.roads[0][2]);
 applyDraft(plan,base,groups,emptyDraft());
 assert.deepEqual(plan.wings,base.wings);assert.deepEqual(plan.roads,base.roads);
 assert.equal(plan.places[g.pin].x,g.x);
});
test('draft leave protection compares effective edits rather than key order or no-op entries',()=>{
 const base=campusPlan(),groups=editGroups(base),original=emptyDraft(),same=emptyDraft();
 const library=groups.get('Library'),other=groups.get('Block V');
 same.buildings.Library={x:library.x,z:library.z,scale:1};
 same.roads[0]={points:structuredClone(base.roads[0][1]),width:base.roads[0][2]};
 assert.equal(draftFingerprint(same,base,groups),draftFingerprint(original,base,groups));
 const a=emptyDraft(),b=emptyDraft();
 a.buildings.Library={x:library.x+1,z:library.z,scale:1};a.buildings['Block V']={x:other.x,z:other.z,scale:1.1};
 b.buildings['Block V']=a.buildings['Block V'];b.buildings.Library=a.buildings.Library;
 assert.equal(draftFingerprint(a,base,groups),draftFingerprint(b,base,groups));
 assert.notEqual(draftFingerprint(a,base,groups),draftFingerprint(original,base,groups));
 b.roads[0]=same.roads[0];assert.equal(draftFingerprint(a,base,groups),draftFingerprint(b,base,groups));
 b.roads[0]={...same.roads[0],width:same.roads[0].width+.1};assert.notEqual(draftFingerprint(a,base,groups),draftFingerprint(b,base,groups));
 b.roads={};b.trees.push({x:1,z:1,type:'green'});assert.notEqual(draftFingerprint(a,base,groups),draftFingerprint(b,base,groups));
});
test('malformed, oversized and foreign draft values are rejected',()=>{
 const base=campusPlan(),g=editGroups(base);
 for(const patch of [{revision:'old'},{buildings:{missing:{x:0,z:0,scale:1}}},{buildings:{Library:{x:0,z:0,scale:Infinity}}},{roads:{0:{points:[[1,2]],width:5}}},{trees:[null]},{trees:[{x:1,z:4,type:'unknown'}]},{trees:Array(351).fill({x:0,z:0,type:'gold'})}])assert.equal(readDraft({...emptyDraft(),...patch},base,g),null);
 for(const [id,[,points,width]] of base.roads.entries())assert.ok(readDraft({...emptyDraft(),roads:{[id]:{points,width}}},base,g),'road '+id);
});
test('north-up proof includes N P V and all reference numbers with progressive distance fading',()=>{
 const p=campusPlan(),s=checkMap(p);
 assert.doesNotMatch(s,/\p{Script=Han}/u);
 for(const k of ['N','P','V'])assert.equal(filterPlaces(p.places,'Block '+k)[0].label,'Block '+k);
 assert.equal((s.match(/<circle /g)??[]).length,p.places.length*2);
 assert.equal(fadeLabel(150,0),1);
 assert.ok(fadeLabel(350,0)>fadeLabel(414,0));
 assert.equal(fadeLabel(500,0),0);
 assert.equal(fadeLabel(500,2),1);
});
test('survey flight follows user endpoints and maintains height with KL light periods',()=>{
 assert.deepEqual([4,7,12,19,21].map(periodAt),['night','dusk','day','dusk','night']);
 assert.equal(aerialPath(THREE,'custom',[],100),null);
 const path=aerialPath(THREE,'custom',[[20,4],[15,65],[-4,17]],100);
 assert.ok(Math.abs(path(1).x+4)<1e-6&&path(0).x===20);
 for(let i=0;i<=100;i++){
  const q=path(i/100);assert.ok(Object.values(q).every(Number.isFinite));assert.ok(Math.abs(q.d*Math.sin(q.t)-100)<1e-6);
 }
});
