import assert from "node:assert/strict";
import test from "node:test";
import * as T from "three";
import { makeCampusGround } from "../src/grade-scene.mjs";
import { campusProfile, worldV7, groundGradeRefinements } from "../src/campus-height.mjs";
import { WEST_CUT } from "../src/west-grade.mjs";
const widthOf = (geom) => geom.index.array.byteLength + Object.values(geom.attributes).reduce((n, a) => n + a.array.byteLength, 0), bounds = [-16, -12, 16, 12], cut = { x: 1.5, z: 1, w: 3, d: 4 };
function make(grade, opts) {
 const stats = {}; return { geom: makeCampusGround(T, grade, { bounds, near: bounds, step: 4, cutRects: [cut], material: new T.MeshBasicMaterial(), ...opts, groundStats: stats }).geometry, stats };
}
const wave = (x, z) => 0.44 * Math.sin(0.98 * x) + 0.63 * Math.cos(1.18 * z) + 0.034 * x * z;
function auditSeams(g, area, hole = null) {
 const [l, n, r, s] = area, v = g.attributes.position, I = g.index.array, edges = /* @__PURE__ */ new Map(); let sum = 0, collapsed = 0; for (let k = 0; k < I.length; k += 3) {
  const i = I[k], j = I[k + 1], m = I[k + 2], y = (v.getZ(j) - v.getZ(i)) * (v.getX(m) - v.getX(i)) - (v.getX(j) - v.getX(i)) * (v.getZ(m) - v.getZ(i)); sum += y * 0.5, y > 0 || collapsed++;
  for (let u = 0; u < 3; u++) { const a = I[k + u], b = I[k + (u + 1) % 3], key = Math.min(a, b) * 1048576 + Math.max(a, b); edges.set(key, 1 + (edges.get(key) || 0)); }
 }
 const on = (i, j, x0, z0, x1, z1) => {
  const ax = v.getX(i), bx = v.getX(j), az = v.getZ(i), bz = v.getZ(j);
  return ax === bx && (ax === x0 || ax === x1) && Math.min(az, bz) >= z0 && Math.max(az, bz) <= z1 || az === bz && (az === z0 || az === z1) && Math.min(ax, bx) >= x0 && Math.max(ax, bx) <= x1;
 }; let breaks = 0; for (const [code, count] of edges) {
  if (count === 2) continue; const i = Math.floor(code / 1048576), j = code - i * 1048576;
  (count !== 1 || !(on(i, j, l, n, r, s) || hole && on(i, j, hole.x - hole.w / 2, hole.z - hole.d / 2, hole.x + hole.w / 2, hole.z + hole.d / 2))) && breaks++;
 }
 assert.equal(collapsed, 0), assert.equal(breaks, 0, "all internal edges must pair, including the seam at the refinement boundary"), assert.ok(Math.abs(sum - (r - l) * (s - n) + (hole ? hole.w * hole.d : 0)) < 1e-5, "terrain area changed");
}
test("curvature adds local detail without cracks, inverted triangles or filling an authored cut", () => {
 const { geom: g, stats } = make(wave, {}); assert.ok(stats.added > 10), assert.equal(stats.capped, !1), auditSeams(g, bounds, cut); const p = g.attributes.position;
 for (let i = 0; i < p.count; i++) assert.ok(Math.abs(p.getY(i) + 0.032 - wave(p.getX(i), p.getZ(i))) < 3e-6); for (const a of Object.values(g.attributes)) assert.ok(a.array.every(Number.isFinite));
 const { stats: flat } = make((x, z) => 0.2 * x - 0.13 * z, {}); assert.equal(flat.added, 0);
}), test("a rough synthetic profile stops on a complete refinement round, under the 16-bit mobile cap", () => {
 const b = [-105, -105, 105, 105], { geom: g, stats } = make(wave, { bounds: b, near: b, step: 5, cutRects: [] });
 assert.equal(stats.capped, !0), assert.ok(stats.added > 0), assert.ok(g.attributes.position.count <= 65500), assert.ok(g.index.array instanceof Uint16Array), auditSeams(g, b);
}); for (const step of [5, 3.5]) test("actual " + (step === 5 ? "lite" : "full") + " terrain keeps grade, one draw, authored hole and budget", (t) => {
 const b = [-750, -750, 750, 750], { geom: g, stats } = make(campusProfile, { bounds: b, near: [-410, -290, 480, 312], step, refineRects: groundGradeRefinements, cutRects: [WEST_CUT] }), p = g.attributes.position, I = g.index.array, bytes = widthOf(g);
 assert.ok(stats.added > 0), assert.equal(stats.capped, !1), assert.equal(g.groups.length, 0), assert.ok(p.count <= (step === 5 ? 65500 : 95e3)), assert.ok(bytes < (step === 5 ? 37e5 : 66e5)), step === 5 && assert.ok(I instanceof Uint16Array), auditSeams(g, b, WEST_CUT);
 const probes = [[1 / 3, 1 / 3], [0.5, 0], [0, 0.5], [0.5, 0.5], [0.6, 0.2], [0.2, 0.6], [0.2, 0.2]]; let total = 0, max = 0, worst = null, above = 0, below = 0;
 for (let k = 0; k < I.length; k += 3) {
  const i = I[k], j = I[k + 1], m = I[k + 2], ax = p.getX(i), az = p.getZ(i), ay = p.getY(i), bx = p.getX(j), bz = p.getZ(j), by = p.getY(j), cx = p.getX(m), cz = p.getZ(m), cy = p.getY(m);
  for (const [u, v] of probes) {
   const r = 1 - u - v, x = ax * u + bx * v + cx * r, z = az * u + bz * v + cz * r; if (x < worldV7.left || x > worldV7.right || z < worldV7.near || z > worldV7.far) continue;
   const dy = ay * u + by * v + cy * r + 0.032 - campusProfile(x, z); total++, above = Math.max(above, dy), below = Math.min(below, dy), Math.abs(dy) > max && (max = Math.abs(dy), worst = [x, z]);
  }
 }
 t.diagnostic(JSON.stringify({ step, total, max, worst, above, below, vertices: p.count, triangles: I.length / 3, bytes, stats })), assert.ok(total > 1e5 && max < 0.08);
});
