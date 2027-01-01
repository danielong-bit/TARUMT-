import test from 'node:test';
import assert from 'node:assert/strict';
import {mapProgress} from '../src/loading/map-progress.mjs';
import {diveTarget,diveLens,diveDuration} from '../src/overview/camera-pose.mjs';
import {campusCameraFov} from '../src/camera-view.mjs';
import {gateEntranceSpawn,gateEntranceYaw} from '../src/gate-alignment.mjs';
import {campusProfile} from '../src/campus-height.mjs';
import {beforeWalkFrame,wantsFrame} from '../src/frame-policy.mjs';
import {deferWalkFit,fitCanvas} from '../src/frame-budget.mjs';

test('loading manager counts actual completions once even for late gate assets',()=>{
 const ratios=[];
 const step=mapProgress({progress(_,scene,n){assert.equal(scene,'map');ratios.push(n);}});
 for(const task of ['plan','labels','landscape','terrain','buildings','arena','batches','gate','gate','entrance','camera','graphics'])step(task);
 assert.equal(ratios.length,11);
 step('frame');step('frame');
 assert.deepEqual(ratios,Array.from({length:12},(_,i)=>(i+1)/12));
});

test('Gate 1 orbit ends at the eye position with the walking pitch and shortest yaw',()=>{
 for(const angle of [-20,0,7,40]){
  const {x,z,d,a,t,height}=diveTarget({a:angle},{arrival:'gate-1'},gateEntranceYaw);
  const [sx,sz]=gateEntranceSpawn;
  assert.ok(Math.abs(a-angle)<=Math.PI);
  assert.ok(Math.abs(x+d*Math.cos(t)*Math.sin(a)-sx)<1e-9);
  assert.ok(Math.abs(z+d*Math.cos(t)*Math.cos(a)-sz)<1e-9);
  assert.ok(Math.abs(campusProfile(x,z)+height+d*Math.sin(t)-campusProfile(sx,sz)-1.68)<1e-9);
  assert.equal(-t,.058);
 }
});

test('lens widens during the approach then settles to the walking lens',()=>{
 assert.ok(diveDuration>=1400&&diveDuration<=1800);
 for(const [w,h,touch] of [[390,844,true],[3440,1440,false],[720,600,false]]){
  const lens=campusCameraFov(w,h,{touch});
  assert.equal(diveLens(0,w,h,touch),34);
  assert.equal(diveLens(1,w,h,touch),lens);
  assert.ok(diveLens(.8,w,h,touch)>lens);
  assert.ok(diveLens(.99,w,h,touch)-lens<.01);
 }
});

test('first eligible frame starts one dive, blocks walk draws until release, ignores stale release',()=>{
 const draw=()=>wantsFrame({hidden:false,paused:false});
 let starts=0;
 const old=beforeWalkFrame(()=>assert.fail('stale'));
 const release=beforeWalkFrame(()=>starts++);
 old();
 assert.equal(wantsFrame({hidden:true}),false);
 assert.equal(starts,0);
 assert.equal(draw(),false);assert.equal(draw(),false);
 assert.equal(starts,1);
 release();assert.equal(draw(),true);
});

test('warming never clears the aerial buffer, cancellation discards queued resizes',()=>{
 const sizes=[];
 const renderer={domElement:{style:{}},getPixelRatio:()=>1,setDrawingBufferSize:(...size)=>sizes.push(size)};
 const cancel=deferWalkFit(renderer);
 fitCanvas(renderer,1280,720,1);
 cancel(false);
 const commit=deferWalkFit(renderer);
 fitCanvas(renderer,1440,900,1);
 fitCanvas(renderer,800,600,.9,true);
 fitCanvas(renderer,1920,1080,1);
 assert.deepEqual(sizes,[[800,600,.9]]);
 commit();commit();
 assert.deepEqual(sizes,[[800,600,.9],[1920,1080,1]]);
});
