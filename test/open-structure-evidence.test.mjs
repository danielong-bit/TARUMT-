import test from 'node:test';
import assert from 'node:assert/strict';
import {auditOpen} from '../scripts/open-structure-evidence.mjs';
for(const lite of [false,true])test('East irregular sections and covered-link posts meet actual emitted contact surfaces / '+(lite?'Lite':'Full'),()=>{
 const audit=auditOpen(lite);assert.equal(audit['SB lower enclosure'].members,1);
 assert.equal(audit['SG segmented lower enclosure'].members,4);assert.equal(audit['East covered-link post'].members,29);
 for(const group of Object.values(audit)){assert.ok(group.samples>200);assert.equal(group.missing,0);assert.equal(group.maxAir,0);}
});
