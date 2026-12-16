import {test} from 'node:test';
import assert from 'node:assert/strict';
import {addEast} from '../src/campus-packs/infill-east.mjs';
const map=(x,y)=>[(x-725)*.34,(y-625)*.34];
function sample(lite){
 const labels=[],chairs=[],tables=[],blockers=[],disc=[];
 function local(x,y,angle=0){
  const [cx,cz]=map(x,y),c=Math.cos(angle),s=Math.sin(angle);
  const active=x===1563.1&&y===482.15;
  const nop=()=>{};
  return {point:(u,z)=>[cx+u*c+z*s,cz-u*s+z*c],slab:nop,wall:nop,beam:nop,roof:nop,pane:nop,
   put:(x,y,z,w,h,d,k)=>{
    if(!active)return;
    if(k==='#2c5586'||k==='#285f99'){if(y===.527)chairs.push({x,y,z,w,h,d,k});}
    if(y===.886&&d>1.9)tables.push({x,y,z,w,h,d,k});
   },
   word:(t)=>{if(active&&t)labels.push(t);},block:(...q)=>{if(active)blockers.push(q);},
   cylinder:(x,y,z,w)=>{if(active&&w>1.1)disc.push([x,y,z,w]);}};
 }
 addEast({local},{lite},map,[]);
 return {labels,chairs,tables,blockers,disc};
}
test('SC: historical serving-bay cues, separate blue chairs and long laminate tables retain route footprints',()=>{
 const a=sample(true),b=sample(false);
 assert.deepEqual(a,b);
 for(const k of ['CASUARINA   /   SC','MASAKAN MALAYSIA','MIXED RICE','CHICKEN RICE & NOODLES','CONVENIENCE STORE'])assert.ok(a.labels.includes(k));
 assert.equal(a.chairs.length,80);assert.equal(a.tables.length,20);assert.equal(a.disc.length,0);
 for(const t of a.tables){
  assert.equal(a.chairs.filter(q=>Math.abs(q.x-t.x)<1.05&&Math.abs(q.z-t.z)<1.004).length,4);
  assert.ok(a.blockers.some(([x,z,w,d])=>t.x===x&&t.z===z&&w===2.17&&d===2.01));
 }
});
