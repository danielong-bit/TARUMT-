import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectInfill } from '../scripts/infill-base-audit.mjs';
for(const lite of [false,true])test('Sealed campus infill contacts rendered terrain at all footprint edges / '+(lite?'Lite':'Full'),()=>{
 const {checked,unknown}=inspectInfill(lite);
 assert.deepEqual(unknown,[]);assert.equal(checked.length,38);
 assert.ok(checked.reduce((n,v)=>n+v.samples,0)>5300);
 for(const v of checked){
  assert.ok(v.maxAir<=.03,v.id+' has unsupported shell above rendered terrain by '+v.maxAir);
  if(v.id.startsWith('Hostel ')&&![4,5].includes(+v.id.split(' ')[1])||v.id.includes('CECE / wing'))
    assert.ok(v.signed<-.12,v.id+' lacks its retained downhill base');
 }
});
