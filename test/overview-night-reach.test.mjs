import test from 'node:test';
import assert from 'node:assert/strict';
import {campusLightWeight} from '../src/overview/night-reach.mjs';
import {campusPlan} from '../src/overview/plan.mjs';
import {districtRoads} from '../src/overview/district.mjs';
import {lightPlan} from '../src/campus-evening.mjs';
import {campusProfile} from '../src/campus-height.mjs';

test('overview retains campus and immediate gate lighting but not the far urban context',()=>{
 const plan=campusPlan();
 assert.equal(campusLightWeight(0,0),1);
 for(const {p} of plan.gates)assert.equal(campusLightWeight(...p),1);
 assert.equal(campusLightWeight(-420,300),0);
 assert.equal(campusLightWeight(490,270),0);
 const streets=districtRoads(),base=lightPlan(plan,campusProfile,streets),local=lightPlan(plan,campusProfile,streets,campusLightWeight);
 assert.ok(local.pools.length<base.pools.length);
 assert.deepEqual(local.posts,base.posts);
 assert.ok(local.pools.every(p=>campusLightWeight(p.x,p.z)>0));
 for(const pool of base.pools.filter(p=>campusLightWeight(p.x,p.z)===1)){
  assert.ok(local.pools.some(p=>p.x===pool.x&&p.z===pool.z&&p.strength===pool.strength));
 }
});
