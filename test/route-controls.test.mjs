import {nearbyName,walkMap} from '../src/overview/walk-map.mjs';
import {campusPlan} from '../src/overview/plan.mjs';
import {gateEntranceSpawn} from '../src/gate-alignment.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {routeCompass} from '../src/malinja-route.mjs';

test('hiding the arrow preserves a selected destination until the player starts a new trip',()=>{
 const labels={i:{style:{}},span:{},b:{}},changes=[];
 const el={hidden:true,querySelector:name=>labels[name],classList:{add(){},remove(){}}};
 const arrow=routeCompass(el,(on,planned)=>changes.push([on,planned]));
 const at={x:-20,z:44};
 arrow.guide(()=>({angle:1,label:'Library',remaining:90}));
 arrow.update(at,0,1,false);
 assert.equal(labels.span.textContent,'Library');
 arrow.toggle();
 assert.equal(el.hidden,true);
 arrow.toggle();
 arrow.update(at,0,2,false);
 assert.equal(labels.span.textContent,'Library');
 assert.deepEqual(changes,[[true,true],[false,true],[true,true]]);
 arrow.show(false);
 arrow.toggle();
 arrow.update(at,0,3,false);
 assert.notEqual(labels.span.textContent,'Library');
 assert.deepEqual(changes.at(-1),[true,false]);
});

test('corner map identifies nearby entrances and keeps planned path coordinates',()=>{
 const {places}=campusPlan({walking:true});
 assert.equal(nearbyName(places,...gateEntranceSpawn),'Gate 1');
 assert.equal(nearbyName(places,-2.75,-3.2),'Arena');
 assert.equal(nearbyName(places,900,900),'');
 const points=[[1,2],[3,4]];
 assert.equal(walkMap({points}).points,points);
});
