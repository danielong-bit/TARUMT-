import test from 'node:test';
import assert from 'node:assert/strict';
import {CAT_SPOTS,selectCatSpots,catVisible,updateCatAttention} from '../src/campus-cats.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';
test('at most two stable cats, on supported unblocked ground, never in 2126 or beyond range',()=>{
 const field=createSupportField({ground:()=>2}),world={left:-300,right:300,near:-300,far:300};
 const clear=createVerticalMover({field,world});const a=selectCatSpots(clear);
 assert.equal(a.length,2);assert(a.every(c=>c.y===2&&c.supportId==='ground'));
 const blocked=createVerticalMover({field,world,colliders:CAT_SPOTS.flatMap(s=>s.candidates.map(([x,z])=>({x,z,w:1.5,d:1.5})))});
 assert.equal(selectCatSpots(blocked).length,0);
 assert(catVisible(true,0,1,0));assert(!catVisible(true,1,1,0));assert(!catVisible(false,0,1,0));assert(!catVisible(true,0,26,0,true));assert(!catVisible(true,0,1,6));
});
test('cat paws land on a finished walk slab rather than the raw earth under it',()=>{
 const [x,z]=CAT_SPOTS[0].candidates[0];
 const field=createSupportField({ground:()=>2,surfaces:[{id:'library-apron',x,z,w:2,d:2,y:2.132}]});
 const mover=createVerticalMover({field,world:{left:-300,right:300,near:-300,far:300}});
 const spot=selectCatSpots(mover)[0];assert.equal(spot.supportId,'library-apron');assert.equal(spot.y,2.132);
});

test('approach slows grooming once, then the seated cat settles even with a visitor nearby',()=>{
 for(const hz of [10,30,60]){
  const cat={near:false,notice:0,action:{timeScale:1}};
  const approach=(d,dy=0,frames=1)=>{for(let i=0;i<frames;i++)updateCatAttention(cat,d,dy,1/hz);};
  approach(1,2);
  assert.equal(cat.near,false,'ignore people upstairs');
  updateCatAttention(cat,1,0,0);
  assert.equal(cat.near,false,'no reaction during a zero-time tick');
  approach(2,0,hz/2);
  assert.ok(cat.action.timeScale<.15&&cat.action.timeScale>=.12);
  approach(2.8,0,hz);
  approach(2,0,hz*2);
  assert.equal(cat.notice,0,'hovering near the threshold cannot repeat the response');
  assert.ok(cat.action.timeScale>.99);
  approach(4);
  approach(2);
  assert.ok(cat.notice>1,'a new visit attracts attention again');
 }
});
