import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import * as T from "three";
import { openAt, moveOnGrid } from "../src/motion.mjs";
import { map } from "../src/world.mjs";
import { POOL_ORIGIN, DECK_SIZE, BASINS, installClubPool } from "../src/campus-packs/club-pool.mjs";
const { walks, blocked } = JSON.parse(fs.readFileSync(new URL("./pool-walks.json", import.meta.url), "utf8"));
function build(lite) {
 const solids = [], scene = new T.Scene(), { zones, stats } = installClubPool(T, { scene, block: (x, z, w, d, yaw) => solids.push({ x, z, w, d, yaw }), rng() {
  throw Error("Pool must preserve ambient seed");
 } }, { map, lite }); return { scene, solids, zones, stats };
}
test("Pool deck leaves space to both existing shells and uses five drawables", () => {
 const [X, Z] = map(...POOL_ORIGIN), [W, D] = DECK_SIZE; for (const lite of [!1, !0]) {
  const { scene, zones: [{ bounds }], stats } = build(lite);
  assert.deepEqual(bounds, [X - W / 2, Z - D / 2, X + W / 2, Z + D / 2]), assert.equal(stats.basins, 2), assert.ok(bounds[0] < 55.29 && bounds[0] > 55.17, "deck meets the sports walk"), assert.ok(bounds[1] + 103.6 > 0.7 && -79.94 - bounds[3] > 0.7, "deck clipping facade"), assert.equal(scene.children.length, 5);
  for (const m of scene.children)
   assert.ok(m.geometry.getAttribute("position").array.every(Number.isFinite)), m.isInstancedMesh && (assert.ok(m.instanceMatrix.array.every(Number.isFinite)), assert.ok(m.instanceColor.array.every(Number.isFinite))), m.name.endsWith("basin") && assert.equal(!!m.material.normalMap, !lite);
 }
}), test("No walking through basins: all wet samples forbidden, dry circuits work forward and reverse on both tiers", () => {
 const [X, Z] = map(...POOL_ORIGIN), full = build(!1).solids; for (const lite of [!1, !0]) {
  const { solids } = build(lite); assert.deepEqual(solids, full, "tier changed collisions"); for (const [x, z] of blocked) assert.equal(openAt(x, z, solids), !1, "expected solid " + x + "," + z);
  for (const basin of BASINS) {
   for (let i = -12; i <= 12; i++) for (let j = -12; j <= 12; j++)
    assert.ok(!openAt(X + basin.x + i * basin.w / 24, Z + basin.z + j * basin.d / 24, solids));
   const x = X + basin.x - basin.w / 2 - 1, z = Z + basin.z, p = moveOnGrid({ x, z }, basin.w + 2, 0, solids); assert.ok(p.x < X + basin.x - basin.w / 2, "crossed water west\u2192east");
  }
  for (const walk of walks) {
   const [[x, z]] = walk.points, p = { x, z }; assert.ok(openAt(x, z, solids)); for (const [u, v] of [...walk.points, ...walk.points.slice().reverse()])
    moveOnGrid(p, u - p.x, v - p.z, solids), assert.ok(Math.hypot(u - p.x, v - p.z) < 1e-6, walk.id + " at " + u + "," + v);
  }
 }
});
