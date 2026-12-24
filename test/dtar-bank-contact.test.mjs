import test from 'node:test';
import assert from 'node:assert/strict';
import {replayDtar} from '../scripts/qa/dtar-replay.mjs';
for (const lite of [true,false])test(`DTAR east approach: 21×21 rendered triangle/motion probe in ${lite?'Lite':'Full'}`,()=>{
 const r=replayDtar(lite);
 assert.equal(r.total,441);assert.equal(r.missingTerrain,0);
 assert.equal(r.paired,436,'five survey rays are beyond the edge of the pavement');
 assert.equal(r.moverComparisons,436);assert.ok(r.meshes.road&&r.meshes.terrain);
 assert.equal(r.anyTerrainAboveRoad,0);assert.equal(r.soleTopOver3cm,0);
 assert.ok(r.maxAbsSoleTop<.012,'includes narrow mixed-height kerb bevels');
 assert.ok(r.groundStats.dtarRoadEdge.added>0&&r.groundStats.dtarRoadEdge.added<=640);
 assert.equal(r.groundStats.dtarRoadEdge.capped,false);
 assert.equal(r.groundStats.dtarRoadEdge.tolerance,.014);
 assert.ok(r.groundStats.initial+r.groundStats.added+r.groundStats.dtarRoadEdge.added<=(lite?65535:95640));
 const center=r.rows[220];assert.equal(center.x,24.45842);assert.equal(center.z,-32.12232);
 assert.ok(center.terrainY<center.roadY&&center.roadY>1.9&&center.roadY<1.95);
});
