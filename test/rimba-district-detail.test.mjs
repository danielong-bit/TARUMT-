import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { installRimbaDistrictDetail } from "../src/rimba-district-detail.mjs";
import { RIMBA_DK_PATH, DK_WALK_VIEW } from "../src/rimba-west-link.mjs";
import { guideArrivals } from "../src/guide-travel.mjs";
test("Sculta fan is bounded, quiet in reduced motion and inactive in the Aftermath", () => {
 const scene = new T.Group(), blocks = [], signs = [], update = installRimbaDistrictDetail(T, { scene, block: (...args) => blocks.push(args), sign: (...args) => signs.push(args) }, () => 0), rotor = scene.getObjectByName("Rimba \xB7 Sculta rotor");
 assert.equal(rotor.geometry.getAttribute("position").count, 540), assert(rotor.geometry.boundingSphere.radius < 1.3); for (const k of [1, 2, 3]) assert.equal(signs[k - 1].length, 7);
 update(0.04, 0, !1, -110, 11), assert(rotor.rotation.y > 0); const t = rotor.rotation.y;
 update(0.04, 1, !1, -110, 11), update(0.04, 0, !0, -110, 11), update(0.04, 0, !1, 0, 0), assert.equal(rotor.rotation.y, t), assert(blocks.every(([, z]) => z > 20));
}), test("DK Walkway is opt-in and matches the verified outdoor route, not a room", () => {
 const stop = guideArrivals({ dkWalk: DK_WALK_VIEW }).find((s) => s.key === "dk-walk");
 assert.deepEqual([stop.x, stop.z], RIMBA_DK_PATH.at(-2)), assert.equal(stop.supportId, "ground"), assert(!guideArrivals().some((s) => s.key === "dk-walk"));
});
