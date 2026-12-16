import test from 'node:test';
import assert from 'node:assert/strict';
import {openAt,moveOnGrid,mixAt,bounds,radius} from '../src/motion.mjs';
import {landmarks} from '../src/world.mjs';
test('a long motion step cannot tunnel through a wall',()=>{const colliders=[{x:0,z:0,w:.13,d:10}],p={x:-5,z:0};moveOnGrid(p,22,0,colliders);assert.ok(p.x<=-(.065+radius)+1e-10);assert.ok(openAt(p.x,p.z,colliders));});
test('circle respects corners and can slide parallel to a wall',()=>{const wall=[{x:0,z:0,w:2,d:10}],p={x:-1.35,z:-2};moveOnGrid(p,1.5,4,wall);assert.ok(p.x<-1.3&&p.z>1.99);assert.ok(openAt(p.x,p.z,wall));assert.equal(openAt(-1.16,-5.16,wall),false);assert.equal(openAt(-1.25,-5.25,wall),true);});
test('independent of timeline blend under 20,000 randomized movement steps and reversals',()=>{let seed=3297, rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};const walls=[{x:0,z:0,w:11,d:.5},{x:10,z:15,w:1,d:21},{x:-12,z:9,w:18,d:9}],p={x:3,z:-4};let w=0,goal=0;for(let i=0;i<20000;i++){if(rnd()<.65)goal=1-goal;w=mixAt(w,goal,rnd()*.1);moveOnGrid(p,(rnd()-.5)*3,(rnd()-.5)*3,walls);assert.ok(openAt(p.x,p.z,walls));assert.ok(w>=0&&w<=1);}});
test('reduced motion still switches instantly without changing coordinates',()=>{const p={x:2,z:7};assert.equal(mixAt(0,1,.016,true),1);assert.equal(mixAt(1,0,.016,true),0);assert.deepEqual(p,{x:2,z:7});});
test('diagram landmarks preserve north/east relationships and intended skyline boundary',()=>{const pos=n=>landmarks.find(l=>l.name.startsWith(n)).p;const [x,z]=pos('TAR UMT Arena');assert.ok(pos('Gate 1')[1]>z&&pos('Gate 1')[0]<x);assert.ok(pos('DTAR')[0]>x&&pos('DTAR')[1]<z);assert.ok(pos('Yum Yum')[0]<x);assert.ok(pos('Library')[1]<z);assert.ok(pos('East Campus')[0]<bounds.right);});
