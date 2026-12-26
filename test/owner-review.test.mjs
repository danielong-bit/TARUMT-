import test from 'node:test';
import assert from 'node:assert/strict';
import {nearbyModel,pendingStatuses} from '../src/overview/owner-review.mjs';
import {readDraft,emptyDraft,editGroups} from '../src/overview/draft.mjs';
import {campusPlan} from '../src/overview/plan.mjs';

test('owner report selects the nearest footprint or segment, including a rotated hall and a long road',()=>{
 const groups=new Map([['Hall',{key:'Hall',parts:[0]}]]);
 const plan={wings:[{x:0,z:0,w:60,d:8,yaw:Math.PI/2}],roads:[['road',[[-65,27],[65,27],[65,27]],5]]};
 assert.deepEqual(nearbyModel(plan,groups,{x:2,z:27}),{type:'build',key:'Hall'});
 assert.deepEqual(nearbyModel(plan,groups,{x:21,z:27}),{type:'road',key:0});
 assert.equal(nearbyModel(plan,groups,{x:30,z:5}),null);
 assert.equal(nearbyModel(plan,groups,{x:NaN,z:1}),null);
});

test('a pending report status blocks only its own reads and refresh; failures release the queue',async()=>{
 const writes=pendingStatuses();
 const gate=Promise.withResolvers(),order=[];
 const saved=writes.save('a',async()=>{await gate.promise;order.push('save');return 'In progress';});
 assert.equal(writes.save('a',()=>assert.fail()),saved);
 const reopened=writes.wait('a').then(()=>order.push('reopen'));
 const all=writes.wait().then(()=>order.push('refresh'));
 await writes.wait('b');assert.deepEqual(order,[]);
 gate.resolve();await Promise.all([saved,all,reopened]);
 assert.equal(order[0],'save');assert.equal(writes.wait('a'),undefined);
 const failed=writes.save('b',async()=>{throw Error('Temporarily offline');});
 const after=writes.wait('b');await assert.rejects(failed,/offline/);await after;
 assert.equal(await writes.save('b',async()=>'Resolved'),'Resolved');
});

test('the Gate 2 bend keeps both earlier road drafts, their exact knots and unrelated editor changes',()=>{
 const plan=campusPlan(),groups=editGroups(plan),id=plan.roads.findIndex(r=>r[3]==='bus-loop');
 const current=plan.roads[id][1];
 for(const length of [49,52]){
  const draft=emptyDraft();
  draft.buildings.Library={x:30,z:-15,scale:.95};draft.trees.push({x:-80,z:30,type:'gold'});
  const points=[...current.slice(0,length-2),[-92.23,127.09],[-92.7,138.6]];
  draft.roads[id]={width:6.5,points};
  const original=structuredClone(draft),restored=readDraft(draft,plan,groups);
  assert.deepEqual(draft,original);assert.deepEqual(restored.buildings,draft.buildings);assert.deepEqual(restored.trees,draft.trees);
  const road=restored.roads[id];assert.equal(road.width,6.5);assert.equal(road.points.length,current.length);
  let i=0;
  for(const [x,z] of road.points)if(points[i]?.[0]===x&&points[i][1]===z)i++;
  assert.equal(i,points.length);assert.deepEqual(readDraft(restored,plan,groups),restored);
  draft.roads[id].points[2]=[NaN,0];assert.equal(readDraft(draft,plan,groups),null);
  draft.roads[id].points=points.slice(4);assert.equal(readDraft(draft,plan,groups),null);
 }
});
