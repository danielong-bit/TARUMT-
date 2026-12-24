import test from 'node:test';
import assert from 'node:assert/strict';
import {gateBoomAngle} from '../src/gate1-boom.mjs';
import {gateBoomFinalShadow} from '../src/gate1-boom-shadow.mjs';

test('dual boom terminal shadow is refreshed once at actual target, not near-open every frame',()=>{
 for(const side of [1,-1]){
  // Exercise slow enough real frame deltas that the old >1.25 condition
  // repeatedly rendered new shadow maps for the final few degrees.
  let angle=0,shadow=0,updates=0,nearOpen=0;
  for(let frame=0;frame<200;frame++){
   angle=gateBoomAngle(angle,true,1/120);
   if(angle>1.25&&angle<1.33){nearOpen++;assert(!gateBoomFinalShadow(angle,shadow,true));}
   if(Math.abs(angle-shadow)>.35||gateBoomFinalShadow(angle,shadow,true)){shadow=angle;updates++;}
  }
  assert(nearOpen>=3);
  assert.equal(shadow,1.33,side+' full-open shadow');assert(updates<=4);
  assert(!gateBoomFinalShadow(1.33,1.33,true));
  for(let frame=0;frame<200;frame++){
   angle=gateBoomAngle(angle,false,1/120);
   if(Math.abs(angle-shadow)>.35||gateBoomFinalShadow(angle,shadow,false))shadow=angle;
  }
  assert.equal(shadow,0,side+' closed shadow');
  assert(!gateBoomFinalShadow(0,0,false));
 }
 // Reduce motion directly sets endpoint; final shadow is still requested.
 assert(gateBoomFinalShadow(gateBoomAngle(0,true,.016,true),0,true));
});
