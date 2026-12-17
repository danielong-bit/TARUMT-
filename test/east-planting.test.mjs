import * as T from "three";
import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { buildEcology } from "../src/ecology.mjs";
import { EAST_PLANTING } from "../src/east-planting.mjs";
import { createRoadIndex } from "../src/campus-packs/campus-road-math.mjs";
import { mapRoad } from "../src/campus-packs/campus-road-plan.mjs";
import { LINKS, COURT_NODES } from "../src/campus-packs/infill-links.mjs";
import { RIDGES } from "../src/campus-packs/campus-ridges.mjs";
function scenario({ mode, shadows = !0, far = !0 } = {}) {
 const scene = new T.Group(), present = new T.Group(), after = new T.Group(), data = { palms: [[-130, 66, 0.88]], figs: [[-80, -33, 0.77]], groves: [[far ? 331 : 126, -64, 9, 9, 8]], beds: [[-128, 65, 4, 4]], debris: [[-130, 66, 2]], vines: [], shadows, sprays: !1 };
 mode !== void 0 && (data.eastPlanting = mode);
 const n = buildEcology(T, { scene, present, after, ecology: data }), added = [...scene.children, ...present.children, ...after.children].filter((m) => m.name.startsWith("Setapak \u2022 East court /"));
 return { n, added };
}
const digest = (meshes) => {
 const h = createHash("sha256"); for (const m of meshes) {
  h.update(m.name); for (const a of [m.instanceMatrix, m.instanceColor, ...Object.values(m.geometry.attributes)]) a && h.update(new Uint8Array(a.array.buffer, a.array.byteOffset, a.array.byteLength));
 }
 return h.digest("hex");
}; test("optional East infill preserves all original transforms, procedural vertex buffers and old trunk sequence in both tiers", () => {
 const count = Object.values(EAST_PLANTING).flat().length; assert.ok(count > 0 && count <= 30); let low = null; for (const shadows of [!1, !0]) {
  const old = scenario({ mode: !1, shadows }), full = scenario({ shadows }), again = scenario({ mode: !0, shadows });
  assert.equal(old.added.length, 0), assert.equal(old.n.east, void 0), assert.equal(full.n.east.instances, count), assert.equal(full.n.east.addedTrunks, count), assert.equal(full.n.east.extraDrawGroups, full.added.length), assert.ok(full.added.length >= 5 && full.added.length <= 9), assert.equal(digest(old.n.meshes), digest(full.n.meshes)), assert.equal(digest(full.added), digest(again.added)), assert.deepEqual(old.n.trunks, full.n.trunks.slice(0, old.n.trunks.length)), assert.deepEqual(old.n.roadPlantMoves, full.n.roadPlantMoves), low ? assert.deepEqual(full.n.trunks, low) : low = full.n.trunks;
  for (const clone of full.added) {
   const source = full.n.meshes.find((q) => q.geometry === clone.geometry && q.material === clone.material);
   assert.ok(source && source.parent === clone.parent), assert.equal(source.castShadow, clone.castShadow), assert.equal(source.receiveShadow, clone.receiveShadow), assert.ok([...clone.instanceMatrix.array].every(Number.isFinite)), assert.ok(clone.boundingSphere.radius > 0);
  }
  full.n.dispose(), old.n.dispose(), again.n.dispose(), assert.ok(full.added.every((m) => !m.parent));
 }
 const west = scenario({ far: !1 }); assert.equal(west.added.length, 0), west.n.dispose();
}); const segDistance = ([x, z], [a, b], [u, v]) => {
 const t = Math.min(1, Math.max(0, ((x - a) * (u - a) + (z - b) * (v - b)) / ((u - a) ** 2 + (v - b) ** 2))); return Math.hypot(x - a - t * (u - a), z - b - t * (v - b));
}; test("new roots clear both road alignments, shoulders, walkway roofposts and the fitted hills", () => {
 const links = LINKS.map(([a, b]) => [mapRoad(...COURT_NODES[a]), mapRoad(...COURT_NODES[b])]), { n } = scenario(), roots = n.trunks.slice(-n.east.addedTrunks), lines = [...createRoadIndex({ recurve: !0 }).lines, ...createRoadIndex({ recurve: !1 }).lines];
 let shoulder = 1 / 0, roof = 1 / 0; for (const { x, z, r } of roots) {
  for (const line of lines) {
   const gap = line.nearest([x, z]).distance - line.half - (line.shoulder ?? 0) - r;
   gap < shoulder && (shoulder = gap), assert.ok(gap > 0.1, "root overlaps " + line.id + " at " + [x, z] + " by " + gap);
  }
  for (const [a, b] of links) roof = Math.min(roof, segDistance([x, z], a, b) - r);
  for (const [a, b, w, d] of RIDGES) { const [cx, cz] = mapRoad(a, b); assert.ok(((x - cx) / (0.34 * w + r)) ** 2 + ((z - cz) / (0.34 * d + r)) ** 2 > 1); }
 }
 assert.ok(roof > 1.42, roof), console.log("roots", roots.length, "minimum road shoulder gap", shoulder.toFixed(3), "minimum shelter centreline gap", roof.toFixed(3)), n.dispose();
});
