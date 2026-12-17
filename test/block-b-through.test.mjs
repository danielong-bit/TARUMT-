import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { BLOCK_AB_LINK, BLOCK_B_VIEW, BLOCK_B_PORCH, BLOCK_B_TO_RIMBA, installBlockBWalk } from "../src/block-b-walk.mjs";
import { guideArrivals } from "../src/guide-travel.mjs";
import { campusProfile } from "../src/campus-height.mjs";
test("A\u2013B and B\u2013Rimba link by a shared west approach, with no jump to the building center", () => {
 const nodes = guideArrivals({ blockB: BLOCK_B_VIEW }), node = nodes.find((n) => n.key === "block-b");
 assert.deepEqual([node.x, node.z], BLOCK_AB_LINK.at(-1)), assert.deepEqual(BLOCK_B_PORCH[0], BLOCK_B_TO_RIMBA[0]), assert.equal(node.supportId, "ground"), assert.equal(node.yaw, -Math.PI / 2), assert(!guideArrivals().some((n) => n.key === "block-b")), assert(campusProfile(...BLOCK_B_TO_RIMBA.at(-1)) - campusProfile(...BLOCK_B_VIEW.p) > 1);
}), test("new pavement samples the terrain, adds no obstruction on the walking centerline", () => {
 const scene = new T.Group(), blocks = [], signs = [];
 installBlockBWalk(T, { scene, lite: !0, block: (...args) => blocks.push(args), sign: (...args) => signs.push(args) }, campusProfile), assert(scene.children.length > 0), assert.equal(blocks.length, 2), assert(blocks.every(([, , w, d, , o]) => w <= 0.23 && d <= 0.23 && o.maxY - o.minY < 0.67)), assert.equal(signs.length, 1), assert(signs[0][3] < 40.215, "placard remains outside the A wall"), assert.equal(signs[0][6].yaw, Math.PI);
 let fineMeshes = 0; scene.traverse((o) => {
  if (!o.isMesh || o.geometry.type !== "BufferGeometry") return; const p = o.geometry.getAttribute("position");
  for (let i = 0; i < p.count; i++) { const lift = p.getY(i) - campusProfile(p.getX(i), p.getZ(i)); assert(lift >= 0.064 && lift <= 0.086); }
  fineMeshes++;
 }), assert(fineMeshes > 0);
});
