import test from 'node:test';
import assert from 'node:assert/strict';
import {DTAR_LIFT,dtarLevels,dtarSupports} from '../src/teaching-courts/dtar-porch.mjs';
import {createVerticalMover,createSupportField} from '../src/vertical-motion.mjs';
test('photo-supported DTAR porch offers one lower and one upper landing with four walkable risers',()=>{
 const model=dtarLevels();assert.equal(model.length,6);
 assert.equal(model.filter(d=>d.name.includes('step')).length,4);
 for(let i=1;i<model.length;i++)assert(Math.abs(model[i].from-model[i-1].to)<.003&&model[i].height-model[i-1].height<.17);
 const f=createSupportField({ground:()=>0,surfaces:dtarSupports([51.34,-24.82])});
 const m=createVerticalMover({field:f}),p={};
 assert(m.place(p,{x:30,z:-21.62,id:'ground'}));
 const height=[];for(let i=0;i<110;i++){m.move(p,.1,0);height.push(p.y);}
 assert.equal(p.supportId,'dtar-hall-floor');assert.equal(p.y,.135+DTAR_LIFT);
 assert(height.some(y=>y>.1&&y<.16));assert(height.some(y=>Math.abs(y-.278)<.004));
 for(let i=0;i<110;i++)m.move(p,-.1,0);
 assert.equal(p.supportId,'ground');assert.equal(p.y,0);assert(Math.abs(p.x-30)<.02);
});
test('DTAR modeled side thresholds connect to the shared ground with no cliff',()=>{
 const field=createSupportField({surfaces:dtarSupports([51.34,-24.82])});
 const mover=createVerticalMover({field}),p={};
 for(const sign of [-1,1]){
  assert(mover.place(p,{x:59.97,z:-24.82+sign*11,id:'dtar-hall-floor'}));
  for(let n=0;n<46;n++)mover.move(p,0,sign*.1);
  assert.equal(p.supportId,'ground');assert.equal(p.y,0);
  for(let n=0;n<46;n++)mover.move(p,0,-sign*.1);
  assert.equal(p.supportId,'dtar-hall-floor');
 }
});
