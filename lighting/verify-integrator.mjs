// Independent physical/numerical controls for the C++ surface + ambient cube tracer.
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {integrate,withSurfaceBaker} from './surface-bake.mjs';

const testChart=[{bounds:[-1,-1,1,1],size:[4,4]}];
const lights={sun:[0,1,0],sunRGB:[2,2,2],sky:[.2,.31,.4]};
const slab=(y,rho,receiver=false)=>{
  const a=[-10000,y,-10000],b=[10000,y,-10000],c=[10000,y,10000],d=[-10000,y,10000];
  return [...a,...b,...c,...rho,+receiver,...c,...d,...a,...rho,+receiver];
};
const rows=(...tris)=>Buffer.from(new Float32Array(tris.flat()).buffer);
const ground=slab(.057,[.35,.35,.35],true);
const check=(a,b,eps=1e-6)=>assert(Math.abs(a-b)<eps,a+' != '+b);
withSurfaceBaker(exe=>{
  const sky=integrate(exe,rows(ground),lights,testChart,768,1);
  const threaded=integrate(exe,rows(ground),lights,testChart,768,3);
  assert.deepEqual(sky,threaded);
  assert.equal(sky.stats.paths,16*768);
  assert.equal(sky.stats.pathsByDepth[1],0);assert.equal(sky.stats.shadowRays,0);
  assert.deepEqual(sky.stats.floorY,[.057,.057]);
  for(let i=0;i<sky.rgba.length;i++)check(sky.rgba[i],[.2,.31,.4,1][i%4]);
  // No primary direct sun term is ever added to the open floor.
  const noSun=integrate(exe,rows(ground),{...lights,sunRGB:[0,0,0]},testChart,768,1);
  assert.deepEqual(noSun,sky);
  const roof=slab(2,[.60,.55,.50]);
  const dark=integrate(exe,rows(ground,roof),lights,testChart,768,1);
  assert(dark.stats.pathsByDepth[5]>=dark.stats.paths*.99);
  assert(Math.max(...dark.rgba)<.003);
  const lit=integrate(exe,rows(ground,roof),{...lights,lamps:[[0,1,0,4,3,1,5,2]]},testChart,768,2);
  assert(lit.stats.meanIndirectLampLuminance>.01);
  assert(lit.rgba[0]>lit.rgba[1]&&lit.rgba[1]>lit.rgba[2]);
  assert.deepEqual(lit,integrate(exe,rows(ground,roof),{...lights,lamps:[[0,1,0,4,3,1,5,2]]},testChart,768,1));
  // A white Lambertian ground yields known -Y colour; +Y sees only the sky.
  const black=rows(slab(0,[0,0,0],true));
  const cube=integrate(exe,black,lights,[],768,2,[new Vector3(0,1,0)]);
  assert.equal(cube.stats.paths,6*768);assert.equal(cube.stats.probes,1);
  for(let i=0;i<4;i++)check(cube.rgba[8+i],[.2,.31,.4,1][i]);
  assert.deepEqual(cube.rgba.slice(12,16),[0,0,0,0]);
  for(let i of [0,1,4,5])check(cube.rgba[4*i+3],.5,.004);
  const white=rows(slab(0,[1,1,1],true));
  const bounce=integrate(exe,white,lights,[],768,1,[new Vector3(0,1,0)]);
  for(let c=0;c<3;c++)check(bounce.rgba[12+c],lights.sky[c]+2/Math.PI);
  console.log('PASS: 768/cell open sky, primary-sun exclusion, real floor height, occlusion, 5 bounces, finite point lights, ±XYZ and exact thread independence.');
});
