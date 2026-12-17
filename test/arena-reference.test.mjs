import { test } from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { buildArena } from "../src/arena.mjs";
import { SKY, SKY_ARRIVAL } from "../src/sports-plan.mjs";
import { framePose } from "../src/trailer-route.mjs";
import { guideArrivals } from "../src/guide-travel.mjs";
import { createSupportField, createVerticalMover } from "../src/vertical-motion.mjs";
import { sportsAt } from "../src/sports-state.mjs";
const scene = new T.Group(), present = new T.Group(), after = new T.Group(), colliders = [], surfaces = [], arena = buildArena(T, { scene, present, after, lite: !1, block(x, z, w, d, yaw = 0, range = {}) {
 colliders.push({ x, z, w, d, yaw, ...range });
}, support(q) {
 surfaces.push(q);
} }), field = createSupportField({ surfaces }), mover = createVerticalMover({ field, colliders }); test("Arena rooftop architecture has height-limited collision and an open bend", () => {
 for (const [x, z] of [[0, -23.47], [28.5, 0], [24, 17.28]])
  assert.equal(mover.open(x, SKY.roof, z), !1), assert(colliders.some((q) => Math.abs(x - q.x) < q.w / 2 && Math.abs(z - q.z) < q.d / 2 && q.minY >= 20.5));
 const bend = guideArrivals({ roof: SKY_ARRIVAL, v9: !0 }).find((n) => n.key === "track-bend"), p = {};
 assert(mover.place(p, { ...bend, id: bend.supportId })), assert.equal(sportsAt(p).sound.surface, "rubber-track"), assert.equal(p.y, SKY.roof); for (let i = 0; i < 93; i++) {
  const f = framePose((183 + i) / 24); assert.equal(f.cut, 1); const roof = field.at(f.x, f.z).find((s) => s.id.startsWith("arena.rim."));
  assert(roof && mover.place(p, { x: f.x, z: f.z, id: roof.id })), assert.equal(sportsAt(p).sound.surface, "rubber-track"), assert.equal(p.y, SKY.roof);
 }
}), test("Street-facing signs and glass awning are generated, with no street-level seat batches", () => {
 const materials = /* @__PURE__ */ new Set(); arena.traverse((o) => {
  o.material && materials.add(o.material.name);
 }), assert(materials.has("Arena / north elevation letters")), assert(materials.has("Arena / cool laminated glass")), assert(arena.getObjectByName("Arena / freestanding entrance letters"));
 const stand = arena.userData.standDetail;
 arena.userData.updateLighting(0, 0, { x: 0, y: 0, z: 0 }), assert(!stand.visible), arena.userData.updateLighting(0, 0, { x: 10, y: SKY.roof, z: 28 }), assert(stand.visible);
}), test("Arena exterior keeps the same fixtures, with Present canopy warmth and subdued plinth", () => {
 let lenses = null, plinth = null; arena.traverse((o) => {
  o.material?.name?.endsWith("/ drop-off canopy lens") && (lenses = o), o.material?.name === "Arena / entrance foreground kerb" && (plinth = o);
 }), assert(lenses?.isInstancedMesh), assert.equal(lenses.count, 3), assert(plinth?.isInstancedMesh), assert.equal(plinth.count, 1), arena.userData.updateLighting(0), assert.equal(lenses.material.emissiveIntensity, 0.42), assert.equal(plinth.material.color.getHex(), 9670528), arena.userData.updateLighting(0.5), assert.equal(lenses.material.emissiveIntensity, 0.21), arena.userData.updateLighting(1), assert.equal(lenses.material.emissiveIntensity, 0), assert.equal(plinth.material.color.getHex(), 14145231), arena.userData.updateLighting(0);
});
