import test from "node:test";
import assert from "node:assert/strict";
import { sportsAt } from "../src/sports-state.mjs";
import { skySurfaces, trackLap, SKY_ARRIVAL } from "../src/sports-plan.mjs";
import { createSupportField } from "../src/vertical-motion.mjs";
import { campusPositionSound } from "../src/campus-listener.mjs";
test("Sports sound: the same X/Z distinguishes a dry rooftop pitch from the tiled street below", () => {
 for (const [x, z] of [[0, 0], [1.35, 14.5], [-2.4, 6.15], [1.74, 18.4]]) {
  const ground = sportsAt({ x, z, supportId: "ground" }), below = campusPositionSound(x, z, 0, 0, -280, -88), above = sportsAt({ x, z, supportId: "arena.sky-field" });
  assert.equal(ground, null), assert.equal(below.surface, "bayu-tile"), assert.equal(above.above, !0), assert.equal(above.sound.surface, "turf"), assert.equal(above.sound.bayu, 0), assert.equal(above.sound.roof, 0), assert.equal(above.sound.train, 0);
 }
}), test("Sports sound: all eight lanes at all 64 chords and both sprint extensions", () => {
 const surfaces = skySurfaces(), field = createSupportField({ surfaces }); for (let lane = 1; lane <= 8; lane++) for (const [x, z] of trackLap(lane, 256)) {
  const high = field.at(x, z).find((r) => r.y > 20.52); assert(high), assert.equal(sportsAt({ x, z, supportId: high.id }).sound.surface, "rubber-track");
 }
 for (const s of [-1, 1])
  assert.equal(sportsAt({ x: 17, z: s * 19.3, supportId: "arena.rim.s.2" }).sound.surface, "rubber-track"), assert.equal(sportsAt({ x: 0, z: s * 39, supportId: "arena.rim.n.31" }).sound.surface, "concrete");
 assert.equal(sportsAt({ ...SKY_ARRIVAL, supportId: SKY_ARRIVAL.id }).sound.surface, "rubber-track"), assert.equal(sportsAt({ x: 28, z: 3, supportId: "arena.sky-field" }).sound.surface, "roofed-concrete");
 for (const s of surfaces) { const where = sportsAt({ ...s, supportId: s.id }); assert(where && where.above && Object.isFrozen(where)), s.stair && assert.equal(where.sound.surface, "stairs"); }
}), test("Sports sound: only the actual porch and viewing threshold are sheltered at Block UA", () => {
 for (const [x, z] of [[54, -115.65], [59.94, -119], [60.08, -108.81]]) {
  const q = sportsAt({ x, z, supportId: "ground" }); assert.equal(q.zone.id, "ua-concourse"), assert(!q.above), assert(q.sound.roof > 0.8);
 }
 for (const [x, z] of [[47.3, -115.6], [60.08, -102.93], [0, 0], [66, -90], [-15, 65]])
  assert.equal(sportsAt({ x, z, supportId: "ground" }), null);
 assert.equal(sportsAt({ x: 0, z: 0, supportId: "citc-east-gallery" }), null), assert.equal(sportsAt({ x: 0, z: 0, supportId: "arena.unknown" }), null);
});
