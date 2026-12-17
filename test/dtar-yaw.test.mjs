import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { guideArrivals, createGuideTravel } from "../src/guide-travel.mjs";
import { workshop } from "../src/teaching-courts/bay-kit.mjs";
import { installHall } from "../src/teaching-courts/hall.mjs";
import { dtarSupports } from "../src/teaching-courts/dtar-porch.mjs";
import { createSupportField, createVerticalMover } from "../src/vertical-motion.mjs";
for (const lite of [!1, !0]) test("G \u2192 DTAR: W up four steps, through the open bay and S back with \xB16\xB0 drift, lite=" + lite, () => {
 const at = [51.34, -24.82], kit = workshop(T, { scene: new T.Group(), present: new T.Group(), after: new T.Group(), lite, block() { } }); installHall(kit, at, { gradePorch: !0 });
 const { solids } = kit.finish(), field = createSupportField({ surfaces: dtarSupports(at) }), mover = createVerticalMover({ field, colliders: solids }), player = {};
 assert(mover.place(player, { x: 29, z: -20.95, id: "ground" }));
 const travel = createGuideTravel({ mover, player, nodes: guideArrivals(), readView: () => ({ yaw: 0, pitch: 0 }) }), arrival = travel.jump("dtar");
 assert.equal(arrival.supportId, "dtar-porch-lower"); for (const bodyHeight of [1.18, 1.76]) for (const stride of [0.036, 0.074, 0.155]) for (const deg of [-6, 0, 6]) {
  player.bodyHeight = bodyHeight; const yaw = arrival.yaw + deg * Math.PI / 180, dx = at[0] - 10.5 - arrival.x, dz = dx / Math.tan(yaw), steps = Math.ceil(Math.hypot(dx, dz) / stride);
  for (const direction of [1, -1]) {
   const seen = /* @__PURE__ */ new Set(); for (let j = 0; j < steps; j++) {
    const x = player.x + direction * dx / steps, z = player.z + direction * dz / steps;
    mover.move(player, direction * dx / steps, direction * dz / steps), assert(Math.hypot(player.x - x, player.z - z) < 1e-5, "door collision, drift " + deg + "\xB0, stride " + stride), player.supportId.startsWith("dtar-porch-step-") && seen.add(player.supportId);
   }
   assert.equal(seen.size, 4), assert.equal(player.supportId, direction > 0 ? "dtar-hall-floor" : arrival.supportId);
  }
  assert(Math.hypot(player.x - arrival.x, player.z - arrival.z, player.y - arrival.y) < 1e-5);
 }
 assert.equal(travel.back().supportId, "ground"), assert.equal(player.x, 29);
});
