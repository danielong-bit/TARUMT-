import {gateEntranceSpawn} from '../src/gate-alignment.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {campusPlan} from '../src/overview/plan.mjs';
import {control} from '../src/overview/icons.mjs';
import {allPlaces,builderCredits,findSpot} from '../src/contribute/landmarks.mjs';
import {blueprintLayer} from '../src/contribute/blueprint.mjs';
import {routeGroups} from '../src/overview/bus-schedule-panel.mjs';
import {resolveBusSchedule,scheduledDepartures} from '../src/overview/bus-schedule.mjs';
import {submitContribution,compressPhoto} from '../src/services/contributionService.js';

test('campus IDs include individual stops and rooms with matching map and walking targets',()=>{
 const places=allPlaces(campusPlan().places);
 assert.equal(new Set(places.map(p=>p.locationId)).size,places.length);
 for(const p of places)assert.ok(p.locationName&&p.locationId);
 const bay=findSpot('Bus Stop 3');
 assert.equal(bay.kind,'bus');
 assert.equal(findSpot(null,bay).locationId,bay.locationId);
 assert.equal(findSpot('Library').locationId,'library');
 assert.equal(findSpot(null,{x:2000,z:0}).locationId,'general');
 const [x,z]=gateEntranceSpawn;
 assert.equal(findSpot(null,{x,z}).locationId,'gate-1');
 const wall=builderCredits([{title:'Library',contributors:['@example'],details:[{title:'Hall',contributors:['@example']}]}]);
 assert.deepEqual([...wall.get('@example')],['Library','Hall']);
 for(const id of ['report','issue'])assert.match(control(id,'edit','old','old'),/Help Map Campus/);
});
test('a blueprint replaces its own geometry without changing the navigation plan, and is ray-pickable',()=>{
 const plan=campusPlan(),scene=new T.Scene(),clock={value:0};
 const {renderPlan,pickBlueprint}=blueprintLayer(T,scene,plan,clock);
 const block=plan.places.find(p=>p.status==='unmapped');
 const mesh=scene.children.find(m=>m.userData.spot===block);
 assert.equal(mesh.material.uniforms.clock,clock);
 assert.ok(mesh.material.transparent);
 assert.ok(plan.wings.length>renderPlan.wings.length);
 scene.updateMatrixWorld();
 const ray=new T.Raycaster(new T.Vector3(block.x,500,block.z),new T.Vector3(0,-1,0));
 assert.equal(pickBlueprint(ray),block);
});
test('unconfirmed routes never acquire template times, and scheduled closures are preserved',()=>{
 const group=id=>routeGroups(resolveBusSchedule(id),'outbound');
 const {confirmed,unknown}=group('holiday_oct');
 assert.ok(unknown.length&&confirmed.length);
 assert.ok(confirmed.every(r=>!unknown.includes(r)&&scheduledDepartures('holiday_oct',r,'outbound').length));
 assert.equal(group('exam_dec30_31').confirmed.length,0);
 assert.equal(group('exam_dec25').unknown.length,0);
});
test('validation, anonymous credit, configurable form endpoint and per-device cooldown',async t=>{
 const data={locationName:'Library',locationId:'library',category:'indoor',handle:'',note:'Test fixture'};
 for(const item of [{website:'spam'},{note:' '},{handle:'<bad>'},{category:'photo'},{category:'unknown'},{locationId:''}]){
  await assert.rejects(submitContribution({...data,...item}));
 }
 await assert.rejects(compressPhoto({type:'image/svg+xml',size:110}));
 await assert.rejects(compressPhoto({type:'image/jpeg',size:25000000}));
 globalThis.location={href:'https://example.test/'};
 globalThis.CONTRIBUTION_ENDPOINT='https://example.test/tips';
 t.after(()=>{delete globalThis.location;delete globalThis.CONTRIBUTION_ENDPOINT;});
 const request=t.mock.method(globalThis,'fetch',async()=>Response.json({ok:true}));
 assert.equal((await submitContribution(data)).status,'sent');
 const [url,init]=request.mock.calls[0].arguments;
 assert.equal(url.href,globalThis.CONTRIBUTION_ENDPOINT);
 assert.equal(init.body.get('locationId'),'library');
 assert.equal(init.body.get('handle'),'');
 await assert.rejects(submitContribution(data),/wait/);
 assert.equal(request.mock.calls.length,1);
});
