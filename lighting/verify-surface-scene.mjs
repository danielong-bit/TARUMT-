// One-pass (no C++ build) check for changes in generated geometry, lamp layout,
// active probe placement or the runtime lookup table.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {capture,charts,volumes,probePoints,crop,scenes} from './surface-scene.mjs';
import data from './surface-data.mjs';
const report=JSON.parse(readFileSync(new URL('./surface-report.json',import.meta.url)));
const sha=b=>createHash('sha256').update(b).digest('hex');
assert.deepEqual(data.charts,report.charts);
assert.deepEqual(data.volumes,report.directional.volumes);
assert.equal(sha(Buffer.from(data.rgba,'base64')),report.atlas.sha256);
assert.equal(sha(Buffer.from(data.lobes,'base64')),report.directional.atlas.sha256);
if(process.argv.includes('--assets-only')){
 console.log('PASS: checked packed bytes and metadata only, not the current scene geometry.');
 process.exit(0);
}
const groups=capture();
assert.deepEqual(charts,report.charts);
assert.deepEqual(volumes,report.directional.volumes);
assert.deepEqual(crop,report.crop);
assert.deepEqual({...scenes.present,lamps:groups.scene.lamps},report.scenes.present);
assert.deepEqual(scenes.after,report.scenes.after);
for(const [name,{buffer,blocked,...meta}] of Object.entries(groups)){
  const record=report.groups[name];
  assert.deepEqual({...meta,blocked:blocked.length,sha256:sha(buffer)},record,'Changed '+name+' geometry or material');
  console.log(name,record.count,'triangles;',record.sha256);
}
const hidden=[...new Set(Object.values(groups).flatMap(g=>g.blocked))].sort((a,b)=>a-b);
assert.deepEqual(hidden,report.directional.blocked);
assert.equal(probePoints.length-hidden.length,report.directional.active);
console.log('PASS: scene, fixtures, receiver charts, probe placement and both packed atlas hashes.');
