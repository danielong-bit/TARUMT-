import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { campusGroundHeight, campusProfile, worldV7 } from "../src/campus-height.mjs";
import { createSupportField, createVerticalMover } from "../src/vertical-motion.mjs";
import { ttssWorld, TTSS_ANGLE, TTSS_THRESHOLD_ID, TTSS_VIEW, TTSS_STEPS, TTSS_SHORT, installTTSSVisit } from "../src/ttss-visit.mjs";
import { createGuideTravel, guideArrivals } from "../src/guide-travel.mjs";
test("TTSS walk climbs both flights and reverses precisely, including side offsets", () => {
 for (const lite of [!1, !0]) {
  const colliders = [], surfaces = [], a = { scene: new T.Group(), lite, block: (x, z, w, d, yaw) => colliders.push({ x, z, w, d, yaw }), support: (s) => surfaces.push(s), sign() { } };
  installTTSSVisit(T, a, campusProfile); const door = ttssWorld(0, 2.403); colliders.push({ x: door[0], z: door[1], w: 5.879, d: 0.257, yaw: TTSS_ANGLE });
  const field = createSupportField({ ground: campusGroundHeight, surfaces }), mover = createVerticalMover({ field, colliders, world: worldV7 }); for (const u of [-0.27, 0, 0.27]) {
   let walk = function(a2, b) {
    const seen = /* @__PURE__ */ new Set(); for (let i = 1; i <= total; i++) {
     const T2 = ttssWorld(u, a2 + (b - a2) * i / total); mover.move(p, T2[0] - p.x, T2[1] - p.z), assert(Math.hypot(p.x - T2[0], p.z - T2[1]) < 5e-3), seen.add(p.supportId);
    }
    return seen;
   }; const [x, z] = ttssWorld(u, 10.4), p = { x, z, y: 0, bodyHeight: 1.76 }; assert(mover.place(p, { x, z, id: "ground" })); const total = 90, climb = walk(10.4, 2.994);
   assert.equal(p.supportId, TTSS_THRESHOLD_ID), assert.equal([...climb].filter((x2) => /^ttss-step-/.test(x2)).length, TTSS_STEPS), assert.equal([...climb].filter((x2) => /^ttss-threshold-step-/.test(x2)).length, TTSS_SHORT.num), walk(2.994, 10.4), assert.equal(p.supportId, "ground"), assert(Math.hypot(p.x - x, p.z - z) < 5e-3);
  }
  const [railX, railZ] = ttssWorld(5.48 * 0.5 - 0.047, 8.54); assert.equal(mover.open(railX, campusGroundHeight(railX, railZ), railZ, 1.76), !1, "outside rail at the stair toe is solid");
  const player = { x: TTSS_VIEW.p[0], z: TTSS_VIEW.p[1], y: 0, bodyHeight: 1.76 }, travel = createGuideTravel({ mover, player, nodes: guideArrivals({ ttss: TTSS_VIEW }), readView: () => ({ yaw: TTSS_VIEW.yaw, pitch: TTSS_VIEW.pitch }) });
  assert.equal(travel.ready("ttss"), !0);
 }
});
