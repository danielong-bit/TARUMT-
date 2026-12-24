import test from "node:test";
import assert from "node:assert/strict";
import { DTAR_LIFT, dtarLevels, dtarSupports } from "../src/teaching-courts/dtar-porch.mjs";
import { createVerticalMover, createSupportField } from "../src/vertical-motion.mjs";
test("photo-supported DTAR porch offers one lower and one upper landing with four walkable risers", () => {
 const model = dtarLevels(); assert.equal(model.length, 6), assert.equal(model.filter((d) => d.name.includes("step")).length, 4);
 for (let i = 1; i < model.length; i++) assert(Math.abs(model[i].from - model[i - 1].to) < 3e-3 && model[i].height - model[i - 1].height < 0.17);
 const f = createSupportField({ ground: () => 0, surfaces: dtarSupports([51.34, -24.82]) }), m = createVerticalMover({ field: f }), p = {}; assert(m.place(p, { x: 30, z: -21.62, id: "ground" }));
 const height = []; for (let i = 0; i < 110; i++)
  m.move(p, 0.1, 0), height.push(p.y);
 assert.equal(p.supportId, "dtar-hall-floor"), assert.equal(p.y, 0.135 + DTAR_LIFT), assert(height.some((y) => y > 0.1 && y < 0.16)), assert(height.some((y) => Math.abs(y - 0.278) < 4e-3));
 for (let i = 0; i < 110; i++) m.move(p, -0.1, 0); assert.equal(p.supportId, "ground"), assert.equal(p.y, 0), assert(Math.abs(p.x - 30) < 0.02);
}), test("DTAR modeled side thresholds connect to the shared ground with no cliff", () => {
 const field = createSupportField({ surfaces: dtarSupports([51.34, -24.82]) }), mover = createVerticalMover({ field }), p = {}; for (const sign of [-1, 1]) {
  assert(mover.place(p, { x: 59.97, z: -24.82 + sign * 11, id: "dtar-hall-floor" })); for (let n = 0; n < 46; n++) mover.move(p, 0, sign * 0.1);
  assert.equal(p.supportId, "ground"), assert.equal(p.y, 0); for (let n = 0; n < 46; n++) mover.move(p, 0, -sign * 0.1); assert.equal(p.supportId, "dtar-hall-floor");
 }
});

test('the DTAR south exit reaches the graded campus path in both directions',async()=>{
 const {campusGroundHeight,campusProfile}=await import('../src/campus-height.mjs');
 const origin=[51.34,-24.82],base=campusProfile(...origin),x=59.97;
 const surfaces=dtarSupports(origin).map(s=>({...s,y:s.y+base}));
 const field=createSupportField({ground:campusGroundHeight,surfaces}),mover=createVerticalMover({field}),p={};
 assert(mover.place(p,{x,z:-13.82,id:'dtar-hall-floor'}));
 for(const [target,sign] of [[-7.82,1],[-13.82,-1]]){
  for(let i=0;i<75;i++){
   const expected=p.z+sign*.08;
   mover.move(p,0,sign*.08);
   assert.ok(Math.abs(p.z-expected)<.002,`south exit blocked at ${expected} from ${p.supportId}`);
  }
  assert.ok(Math.abs(p.z-target)<.002);
  assert.equal(p.supportId,sign===1?'ground':'dtar-hall-floor');
 }
});
