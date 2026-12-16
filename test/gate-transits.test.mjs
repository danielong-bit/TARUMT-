import assert from 'node:assert/strict';
import test from 'node:test';
import {manifest,segmentDistanceSquared,clearPath,walkBack} from '../scripts/gate-transits.mjs';
import {radius} from '../src/motion.mjs';
test('all eight transits start at one registered Gate 1 point with ordered landmark checks',()=>{
 assert.equal(manifest.walks.length,8);
 const names=new Set();
 for(const q of manifest.walks){
  assert.ok(!names.has(q.id));names.add(q.id);
  assert.deepEqual(q.points[0],manifest.walks[0].points[0]);
  assert.ok(q.points.length>=20);let previous=-1;
  for(const p of q.points)assert.ok(p.length===2&&p.every(Number.isFinite));
  for(const mark of q.stops){assert.ok(mark.index>previous&&mark.index<q.points.length);previous=mark.index;}
 }
});
test('signed-distance checks reject thin obstacles and keep tangent paths',()=>{
 const slit={x:.013,yaw:0,z:0,w:.002,d:1};
 assert.equal(clearPath([[-2,0],[2,0]],[slit]).pass,false);
 assert.ok(clearPath([[-2,.5+radius+.0001],[2,.5+radius+.0001]],[slit]).pass);
 assert.ok(!walkBack([[-2,0],[2,0]],[slit]).pass);
 assert.ok(walkBack([[-2,.5+radius+.002],[2,.5+radius+.002]],[slit]).pass);
 assert.equal(segmentDistanceSquared(-2,-2,2,2,.02,.02),0);
 assert.equal(segmentDistanceSquared(-2,-2,-2,-2,1,1),2);
 assert.equal(segmentDistanceSquared(.4,.4,.4,.4,1,1),0);
 assert.equal(segmentDistanceSquared(2,-2,2,2,1,1),1);
 assert.equal(segmentDistanceSquared(-2,2,2,2,1,1),1);
 assert.equal(segmentDistanceSquared(-2,1,2,1,1,1),0);
 assert.equal(segmentDistanceSquared(-2,1,1,4,1,1),.5);
});
test('rotated collision footprints and world boundary are respected even on diagonals',()=>{
 const r={x:32,z:-15,w:7,d:.42,yaw:.718};
 const f=(u,v)=>[r.x+Math.cos(r.yaw)*u+Math.sin(r.yaw)*v,r.z-Math.sin(r.yaw)*u+Math.cos(r.yaw)*v];
 assert.ok(!clearPath([f(-15,.519),f(15,.519)],[r]).pass);
 const q=clearPath([f(-15,.522),f(15,.522)],[r]);assert.ok(q.pass);assert.ok(Math.abs(q.minExtraGap-.002)<1e-5);
 assert.ok(!clearPath([[0,0],[1000,0]],[]).pass);
});

