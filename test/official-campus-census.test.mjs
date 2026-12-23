import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
const root=new URL('../docs/map-evidence/',import.meta.url);
const j=n=>JSON.parse(fs.readFileSync(new URL(n,root)));
const manifest=j('campus-schematic-features.json'), base=j('coverage-baseline-summary.json');
test('official sheet is registered once, independent of any mutable gameplay dataset',()=>{
 assert.deepEqual(manifest.pdfSize,[1496,963]);assert.equal(manifest.diagramWidth,1900);
 assert.equal(manifest.pdfSha256,'d4f6e2b31e245b97e5217b707bdc03bf9e4a9056f3de5c05348c02a3949c6c4a');
 assert.equal(createHash('sha256').update(fs.readFileSync(new URL('campus-schematic-mask.png',root))).digest('hex'),base.sourceMaskSha256);
 const ids=manifest.features.map(r=>r.id);assert.equal(ids.length,new Set(ids).size);assert.deepEqual(ids,Array.from({length:ids.length},(_,n)=>n+1));
 const p=manifest.features.flatMap(f=>f.kind==='parking'?f.pdfPaths:[]);assert.deepEqual(p.sort((a,b)=>a-b),[3,23,171,174,180,185,192,193,195,354,356,602,891,894,896]);
 assert.equal(manifest.features.filter(f=>f.kind==='court').length,9);assert.deepEqual(manifest.features.filter(f=>f.kind==='water').map(f=>f.pdfPaths),[[65],[66]]);
});
test('whole-sheet audit reports missing, open, and unknown separately from geometric overlap',()=>{
 for(const t of ['baseline','current']){
 const s=j('coverage-'+t+'-summary.json');assert.equal(s.totalCells,19*13);assert.equal(Object.values(s.cellStatus).reduce((a,b)=>a+b),s.totalCells);
 assert.equal(s.featureCount,manifest.features.length);assert.equal(s.featureCount,Object.values(s.featureStatus).reduce((a,b)=>a+b));
 assert.ok(s.cellStatus['no-mapped-feature']>0);assert.ok(s.featureStatus['intentionally-green']===1);assert.ok(s.featureStatus['symbol-only']>0);
 assert.ok(s.presentCommonMeshesSubmitted>1000);assert.ok(s.officialPixels>50000 && s.officialPixels<s.allPixels);
 assert.ok(s.uniqueMeshMaterialSignatures>100);assert.equal(s.additionalNongeographicSymbols,23);
 const csv=fs.readFileSync(new URL('coverage-'+t+'-grid.csv',root),'utf8').trim().split(/\r?\n/);
 assert.equal(csv.length,248);assert.equal(csv[1].split(',')[0],'A01');assert.equal(csv.at(-1).split(',')[0],'S13');
 }
});

test('the shipped optimized parking really exists on the visible ground, without deleting the terrain underneath',()=>{
 const current=j('coverage-current-summary.json');
 assert.ok(current.maskedParkingGroundMeshes>=1,'No real shader-masked lot material reached the full scene');
 assert.ok(current.parkingGroupsWithVisibleSpecificSurface>=8,'New lots did not appear in the unobstructed camera pass');
 assert.ok(current.officialSamplesWithTerrainBelowPercent>=base.officialSamplesWithTerrainBelowPercent-.5,'The terrain tiler dropped real ground');
});
