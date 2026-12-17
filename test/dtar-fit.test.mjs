import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { workshop } from "../src/teaching-courts/bay-kit.mjs";
import { installHall } from "../src/teaching-courts/hall.mjs";
import { DTAR_PORCH as P, DTAR_LIFT, dtarLevels, dtarSupports } from "../src/teaching-courts/dtar-porch.mjs";
import { createSupportField, createVerticalMover } from "../src/vertical-motion.mjs";
const near = (a, b) => Math.abs(a - b) < 1e-4, levels = dtarLevels();
function fixture(lite) {
 const scene = new T.Group(), after = new T.Group(), kit = workshop(T, { scene, present: new T.Group(), after, lite, block() { } }); installHall(kit, [0, 0], { gradePorch: !0 });
 const { solids } = kit.finish(), field = createSupportField({ surfaces: dtarSupports([0, 0]) });
 function vertices(group, suffix) {
  const { position: p, uv } = group.children.find((o) => o.name.endsWith("/ " + suffix)).geometry.attributes, out = [];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); x > -18 && x < -15 && y < 1.4 && out.push({ x, y, z: p.getZ(i), u: uv.getX(i) }); }
  return out;
 }
 return {
  mover: createVerticalMover({ field, colliders: solids }), metal: vertices(scene, "metal"), stone: vertices(scene, "stone"), shadows: vertices(scene, "shadow"),
  leaves: vertices(after, "leaf / after").filter((p) => Math.abs(p.z) < 5)
 };
}
for (const lite of [!1, !0]) {
 const { mover, metal, stone, shadows, leaves } = fixture(lite); test("DTAR: the two planter beds and front posts reach their own paving, lite=" + lite, () => {
  for (const s of [-1, 1]) {
   const bed = stone.filter((p) => near(p.x, -17) && near(p.z, s * 9.295));
   assert(Math.min(...bed.map((p) => p.y)) <= levels[1].height, "planter floats above first tread"), assert(near(Math.max(...bed.map((p) => p.y)), 0.604)); for (const offset of [-1.75, 1.75]) {
    const post = metal.filter((p) => near(p.x, -17.281) && near(p.z, s * (10.83 + offset) + 0.03));
    assert(near(Math.min(...post.map((p) => p.y)), levels[0].height), "front post floats above lower landing"), assert(near(Math.max(...post.map((p) => p.y)), 1.09));
   }
  }
 }), test("DTAR: sloping rails meet each post on the aisle side, inside the existing collision margin, lite=" + lite, () => {
  for (const s of [-1, 1]) {
   for (const step of levels.slice(1, 5)) {
    const x = (step.from + step.to) * 0.5, post = metal.filter((p2) => near(Math.abs(p2.x - x), 0.0225) && p2.z * s > 8.8 && p2.z * s < 10);
    assert(post.length > 0 && post.every((p2) => p2.z * s < 9.295), "handrail buried in planter");
    const z = post.reduce((v, p2) => v + p2.z, 0) / post.length, top = P.upper - DTAR_LIFT + 1.03 + DTAR_LIFT * (x - P.lowerEnd + 0.1) / (P.upperStart - P.lowerEnd + 0.22);
    assert(near(Math.min(...post.map((p2) => p2.y)), step.height)), assert(near(Math.max(...post.map((p2) => p2.y)), top), "post protrudes through sloped handrail"), assert(!mover.open(x, step.height + DTAR_LIFT + 2e-3, z));
   }
   const p = {}; assert(mover.place(p, { x: -17.9, z: s * 8.59, id: "dtar-porch-lower" })); for (const dx of [2.13, -2.13])
    mover.move(p, dx, 0), assert(near(p.x, dx > 0 ? -15.77 : -17.9));
  }
 }), test("DTAR: contact shadows follow the six porch surfaces, with one continuous UV footprint per side, lite=" + lite, () => {
  for (const s of [-1, 1]) {
   const side = shadows.filter((p) => p.z * s > 8); assert.equal(side.length, levels.length * 4); for (let i = 0; i < side.length; i += 4) {
    const quad = side.slice(i, i + 4); assert(levels.some((r) => quad.every((p) => p.x >= r.from - 1e-4 && p.x <= r.to + 1e-4 && p.y > r.height + 5e-3 && p.y < r.height + 0.02)));
    for (const p of quad) assert(Math.abs(p.z) <= P.half && near(p.u, (p.x + 17.9) / 2.5));
   }
  }
 }), test("DTAR: every Aftermath leaf rests on one landing or tread, not across a riser, lite=" + lite, () => {
  assert.equal(leaves.length, lite ? 88 : 144); for (let i = 0; i < leaves.length; i += 4) {
   const leaf = leaves.slice(i, i + 4); assert(levels.some((r) => leaf.every((p) => p.x > r.from + 0.01 && p.x < r.to - 0.01 && p.y > r.height + 2e-3 && p.y < r.height + 0.02)));
  }
 });
}
