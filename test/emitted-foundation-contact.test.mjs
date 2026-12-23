import test from 'node:test';
import assert from 'node:assert/strict';
import {auditFoundations} from '../scripts/foundation-contact-audit.mjs';
test('Rendered Full and Lite terrain meets all 11 school/skyline footings, with no gap above the footing',()=>{
 for(const lite of [false,true]){
  const rows=auditFoundations(lite);
  assert.equal(rows.length,11);
  for(const r of rows){
   assert.ok(r.samples>=100,r.id+' / insufficient perimeter coverage');
   assert.ok(r.foot,r.id+' missing its emitted foundation');
   assert.ok(r.signedMax<=-.10,r.id+' insufficient embed: '+r.signedMax);
   assert.ok(r.bodyToFoundation<=-.05,r.id+' shell detached from its base');
   assert.ok(r.terrainInterpolation<.09,r.id+' / unexpected grade vs emitted terrain divergence '+r.terrainInterpolation);
  }
 }
});
