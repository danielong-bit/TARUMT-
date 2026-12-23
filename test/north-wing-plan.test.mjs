import test from 'node:test';
import assert from 'node:assert/strict';
import {northWingPlan,drawNorthWings} from '../src/north-wing-plan.mjs';
const close=(a,b)=>Math.abs(a-b)<1e-7;
for(const [code,w,d,h,roofFraction] of [['M',27,19,11.5,.715],['V',29,15,8.4,.742]]){
 test('Official Block '+code+': paired roof bars, two narrower links, unchanged ground envelope',()=>{
  const parts=northWingPlan(code,w,d);
  const [a,b,c,e]=parts;
  assert.deepEqual(parts.map(p=>p.kind),['wing','wing','link','link']);
  assert.ok(close(a.z-a.d/2,-d/2) && close(b.z+b.d/2,d/2));
  for(const p of [a,b])assert.equal(p.w,w);
  assert.ok(c.x+c.w/2<0 && e.x-e.w/2>0);
  for(const p of [c,e])assert.ok(close(a.z+a.d/2,p.z-p.d/2)&&close(b.z-b.d/2,p.z+p.d/2));
  // Verify what is actually submitted to the shared 3D geometry API.
  const boxes=[], x=13,z=-59;
  drawNorthWings(parts,{box:(...args)=>boxes.push(args),x,z,w,d,h,body:'wall',concrete:'cap',curb:'podium'});
  const topAt=(px,pz)=>Math.max(...boxes.filter(([ox,,oz,sw,,sd])=>Math.abs(x+px-ox)<sw/2&&Math.abs(z+pz-oz)<sd/2).map(([,y,,,sh])=>y+sh/2));
  for(const p of parts)assert.ok(topAt(p.x,p.z)>h-.1);
  for(const px of [0,-.46*w,.46*w])assert.ok(topAt(px,0)>3 && topAt(px,0)<h/2);
  assert.equal(boxes[0][3],w);assert.equal(boxes[0][5],d);
  const frac=parts.reduce((s,p)=>s+p.w*p.d,0)/(w*d);
  assert.ok(Math.abs(frac-roofFraction)<.02,frac.toString());
 });
}
