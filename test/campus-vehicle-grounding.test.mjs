import test from 'node:test';
import assert from 'node:assert/strict';
import {vehicleGroundAudit,shuttleGroundAudit} from '../scripts/qa/vehicle-ground-audit.mjs';
import {groundedCompact} from '../src/campus-packs/parked-compact-pose.mjs';

test('parked compact body follows longitudinal and transverse grade at any heading',()=>{
 const X=-18,Z=10,fn=(x,z)=>2+.081*(x-X)-.047*(z-Z);
 for(const yaw of [0,.63,2.28]){
  const faces=f=>{const a=[];groundedCompact({face(v){a.push(v);}},null,X,Z,yaw,1,4,f);return a;};
  const flat=faces(()=>0),slope=faces(fn);
  // The first 6 × 7 panels are the six sections of the emitted shell, excluding wheels.
  const samples=flat.slice(0,42).flatMap((arr,i)=>arr.map((p,j)=>[p,slope[i][j]]));
  assert(samples.some(([p])=>p[0]<X)&&samples.some(([p])=>p[0]>X));
  for(const [[x,h,z],p] of samples)assert(Math.abs(p[1]-h-fn(x,z))<1e-8);
 }
});
for(const lite of [true,false]){
 test('actual emitted static tread against parking/driving surface, lite='+lite,()=>{
  const rows=vehicleGroundAudit(lite),gaps=rows.flatMap(r=>r.gaps);
  const isNew=r=>r.group.startsWith('parcel-'),old=rows.filter(r=>!isNew(r));assert.equal(old.length,75);assert.equal(old.flatMap(r=>r.gaps).length,284);assert.equal(rows.filter(r=>r.group==='parcel-car').length,39);assert.equal(rows.filter(r=>r.group==='parcel-motorcycle').length,4);assert.equal(gaps.length,448);
  for(const row of rows){
   const tol=['Gate2-streetview','Rimba-cars'].includes(row.group)?.001:.020;
   assert(row.gaps.every(h=>Number.isFinite(h)&&Math.abs(h)<tol),JSON.stringify(row));
  }
 });
 test('actual rolling shuttle tread vs rendered road for full circuit, lite='+lite,()=>{
  const report=shuttleGroundAudit(lite);
  assert(report.verticesPerTire>=24&&report.samples.length>=395);
  assert(Math.max(...report.samples.map(p=>p.metres))>report.circumference-1&&Math.min(...report.samples.map(p=>p.metres))<1);
  for(const row of report.samples)assert(row.gaps.length===4&&row.gaps.every(h=>Number.isFinite(h)&&Math.abs(h)<.002),JSON.stringify(row));
 });
}
