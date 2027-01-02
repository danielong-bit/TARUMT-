import test from 'node:test';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createManualLookTime,lockedLook} from '../src/manual-look-time.mjs';
const base=(dt)=>1-Math.exp(-dt*18);
const sample=(clock,now,dt=.055,allowed=true,yaw=.5,pitch=.2,viewYaw=0,viewPitch=0)=>clock.sample({now,dt,allowed,yaw,pitch,viewYaw,viewPitch});
test('normal cadence and first draw preserve exact original smoothing',()=>{
 const c=createManualLookTime();c.input(.5,.2);
 for(const [t,dt] of [[0,.016],[16,.016],[32,.016],[87,.055]]){
  const a=sample(c,t,dt);assert.equal(a.alpha,base(dt));assert.equal(a.elapsed,false);
 }
});
test('manual ground view catches latest held heading after actual long draw gap, world dt unchanged',()=>{
 const c=createManualLookTime();sample(c,0,.016);c.input(.5,.2);
 const a=sample(c,4000,.055);
 assert.equal(a.seconds,.5);assert.equal(a.elapsed,true);
 assert(Math.abs(.5-(.5*a.alpha))<.0001);assert(Math.abs(.2-(.2*a.alpha))<.0001);
 assert.equal(base(.055),1-Math.exp(-.055*18));
});
test('controller/mode changes and reset do not inherit stale elapsed time',()=>{
 const c=createManualLookTime();sample(c,0,.016);c.input(.5,.2);
 assert.equal(sample(c,3000,.055,false).alpha,base(.055));
 c.input(.5,.2);assert.equal(sample(c,4000).alpha,base(.055));
 c.input(.5,.2);assert.equal(sample(c,8000,.055,true,1,.2).alpha,base(.055),'external heading invalidates manual ownership');
 c.input(.5,.2);c.reset();assert.equal(sample(c,9000).alpha,base(.055));
 c.input(.5,.2);assert.equal(sample(c,8000).alpha,base(.055),'monotonicity fail closed');
});
test('without pending manual input or when already settled no special angular clock',()=>{
 const c=createManualLookTime();sample(c,0,.016);
 assert.equal(sample(c,4000).alpha,base(.055));
 c.input(.5,.2);assert.equal(sample(c,8000,.055,true,.5,.2,.5,.2).elapsed,false);
});
test('reverse held manual input gets a fresh bounded correction while simulation cadence remains separate',()=>{
 const c=createManualLookTime();sample(c,0,.016);c.input(.5,.2);
 const a=sample(c,3000),y=.5*a.alpha,p=.2*a.alpha;
 c.input(-.5,-.2);const b=sample(c,6000,.055,true,-.5,-.2,y,p);
 assert(Math.abs(-.5-(y+(-.5-y)*b.alpha))<.001);
 assert.equal(b.seconds,.5);
});

test('locked turns keep normal sensitivity and bound large mouse samples without losing their direction',()=>{
 const inputs=[],apply=(x,y)=>inputs.push([x,y]);
 for(const [x,y] of [[1,-9],[0,0],[155,155],[-310,62],[62,310],[Infinity,1],[7,NaN]])lockedLook(x,y,apply);
 assert.deepEqual(inputs,[[1,-9],[155,155],[-155,31],[31,155]]);
});
test('production integration confines elapsed smoothing to manual ground view',()=>{
 const source=readFileSync(new URL('../src/main.mjs',import.meta.url),'utf8');
 assert.match(source,/manualLookTime=!native&&!qa\?createManualLookTime\(\):null/);
 assert.match(source,/allowed:!prepare&&!preloading&&!paused&&!reel&&!trailer&&!airborne&&!autoWalk&&!studentDialogue.isOpen\(\)/);
 assert.match(source,/vyaw\+=\(yaw-vyaw\)\*lookK;vpitch\+=\(pitch-vpitch\)\*lookK;ey\+=\(\(crouch\?1.12:eye\)-ey\)\*k/);
 assert.match(source,/const ms=Math.min\(50,frameElapsed\);const dt=ms\/1000/);
 assert.match(source,/function clearWalkInput\(\)\{\s*manualLookTime\?\.reset\(\)/);
 assert.match(source,/pointerlockchange',\(\)=>\{manualLookTime\?\.reset\(\)/);
 assert.match(source,/function teleport[\s\S]{0,150}manualLookTime\?\.reset\(\)/);
 assert.match(source,/function onArrive\(pose\)\{\s*manualLookTime\?\.reset\(\)/);
 assert.doesNotMatch(source,/__lookElapsedProbe|lookElapsedQuery/);
});
