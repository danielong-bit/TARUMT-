import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {campusGroundHeight as ground, campusProfile} from '../src/campus-height.mjs';
import {createSupportField, createVerticalMover} from '../src/vertical-motion.mjs';

const routes=JSON.parse(readFileSync(new URL('./south-routes.json',import.meta.url),'utf8')).walks;
test('Gate 1 courts and bus bays connect over the actual terrain in both directions',()=>{
 const mover=createVerticalMover({field:createSupportField({ground})});
 for(const id of ['court-to-bus','bus-to-half']){
  const points=routes.find(r=>r.id===id)?.points;
  assert(points?.length>2,id);
  const [x,z]=points[0],p={};
  assert(mover.place(p,{x,z,id:'ground'}));
  for(const [u,v] of [...points.slice(1),...points.slice(0,-1).reverse()]){
   mover.move(p,u-p.x,v-p.z);
   assert(Math.hypot(p.x-u,p.z-v)<.0001,id+' blocked toward '+[u,v]);
  }
 }
});
test('Approach retains a slope margin and does not regrade bus fittings or court bank away from the two paths',()=>{
 for(const z0 of [66.72,68.34,78.4,83.3]) for(const dz of [-.31,0,.31]){
  const z=z0+dz;
  for(let x=-76.1;x<-72.08;x+=.04){
   const g=campusProfile(x,z),k=campusProfile(x+.04,z);
   assert(Math.abs(k-g)/.04<.75,'abrupt grade at '+[x,z]);
  }
  assert.equal(campusProfile(-76.47,z),-2.56,'seat/post platform');
 }
 // The existing fixed bank between both pedestrian links remains unchanged.
 assert(Math.abs(campusProfile(-74,73.5)-(-1.6378793194374495))<.01);
});
