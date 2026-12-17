import test from "node:test";
import assert from "node:assert/strict";
import { GATE7_VIEW } from "../src/east-gate7-entry.mjs";
import { guideArrivals, createGuideTravel } from "../src/guide-travel.mjs";
import { campusGroundHeight, worldV7 } from "../src/campus-height.mjs";
import { createSupportField, createVerticalMover } from "../src/vertical-motion.mjs";
test("Gate 7 \xB7 east-campus map stop is opt-in, gives a full first stride and returns exactly", () => {
 assert(!guideArrivals().some((g) => g.key === "gate-7")); const nodes = guideArrivals({ gate7: GATE7_VIEW }), n = nodes.find((g) => g.key === "gate-7");
 assert.equal(n.site, "Gate 7"), assert.equal(n.supportId, "ground"), assert.deepEqual([n.x, n.z], GATE7_VIEW.p);
 const field = createSupportField({ ground: campusGroundHeight, surfaces: [] }), mover = createVerticalMover({ field, colliders: [], world: worldV7 }), player = { bodyHeight: 1.76 }, start = { x: 20, z: 66, id: "ground" };
 assert(mover.place(player, start));
 const previous = { x: player.x, y: player.y, z: player.z, id: player.supportId }, travel = createGuideTravel({ mover, player, readView: () => ({ yaw: 0.2, pitch: 0 }), nodes });
 assert(travel.ready("gate-7")), assert(travel.jump("gate-7")), assert.notEqual(player.x, previous.x); const back = travel.back();
 assert.deepEqual({ x: back.x, y: back.y, z: back.z, id: back.supportId }, previous);
});
