import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import * as T from "three";
import { installCampusLibrary, LIBRARY_ANCHOR } from "../src/campus-library.mjs";
import { libraryBake } from "../src/library-art.mjs";
import { openAt, moveOnGrid } from "../src/motion.mjs";
function fixture(lite = !1, legacy = !1) {
 const scene = new T.Group(), present = new T.Group(), after = new T.Group(), bounds = []; let draws = 0; return { ...installCampusLibrary(T, {
  lite, scene, present, after, rng() { return draws++, 0.2; }, block: (x, z, w, d, yaw) => bounds.push({ x, z, w, d, yaw })
 }, { preserveV5Seed: legacy }), groups: [scene, present, after], bounds, draws };
}
const route = [
 [-31, -72.08], [-37.22, -72.08], [-40.4, -72.08], [-44, -72.08], [-44, -76.08], [-44, -79], [-44, -72.08], [-44, -65.17], [-44, -72.08], [-49, -72.08], [-54, -72.08], [-56, -72.08], [-56, -76.08],
 [-60.5, -76.08], [-60.5, -79.48], [-56, -79.48], [-56, -76.08], [-56, -72.08], [-55.88, -66.18], [-56, -72.08], [-54, -72.08], [-49, -72.08], [-44, -72.08], [-40.4, -72.08], [-37.22, -72.08],
 [-31, -72.08]
], libraryRoute = (path, limits, dx = 0, dz = 0) => {
 const p = { x: path[0][0] + dx, z: path[0][1] + dz }; let steps = 0; for (let i = 1; i < path.length; i++) {
  const [sx, sz] = path[i - 1], [x, z] = path[i], length = Math.hypot(x - sx, z - sz), n = Math.ceil(length / 0.084); for (let j = 1; j <= n; j++) {
   const u = sx + (x - sx) * j / n + dx, v = sz + (z - sz) * j / n + dz;
   assert(openAt(u, v, limits), "blocked " + i + " at " + [u, v]), moveOnGrid(p, (x - sx) / n, (z - sz) / n, limits), steps++, assert(Math.hypot(p.x - u, p.z - v) < 1e-5, "unexpected slide at " + [u, v]);
  }
 }
 return assert(Math.hypot(p.x - path.at(-1)[0] - dx, p.z - path.at(-1)[1] - dz) < 1e-5), steps;
}; test("Library east access, caf\xE9 branches, service desk and reading loop are reversible on both geometry tiers", () => {
 for (const lite of [!0, !1]) {
  const { bounds } = fixture(lite); for (const path of [route, [...route].reverse()]) {
   assert.equal(libraryRoute(path, bounds), 1360); for (const [dx, dz] of [[0.18, 0], [-0.18, 0], [0, 0.18], [0, -0.18]]) libraryRoute(path, bounds, dx, dz);
  }
  for (const dz of [-0.78, -0.4, 0, 0.4, 0.78]) libraryRoute([route[0], [-56, -72.08]], bounds, 0, dz);
 }
}), test("Photo-backed waiting lounge is on the same side of the entry axis as the service counter", () => {
 for (const lite of [!1, !0]) {
  const { collision } = fixture(lite), panel = collision.find((x) => x.why === "waiting lounge"), counter = collision.find((x) => x.why === "service counter");
  assert.ok(panel.z > LIBRARY_ANCHOR[1] && counter.z > LIBRARY_ANCHOR[1]), assert.ok(collision.find((x) => x.why === "G open study table").z < LIBRARY_ANCHOR[1]);
 }
}), test("Original 33\xD724 blocker is gone but walls, glazed panels and furniture remain solid", () => {
 const { bounds, collision } = fixture(), [x, z] = LIBRARY_ANCHOR; assert.equal(openAt(x, z, bounds), !0);
 for (const [u, v] of [[3.29, 13.5], [-3.2, 13.5], [11.58, 0], [-11.58, -7.4], [0, -15.62], [-7, 5.7], [-6.45, -4.89], [6.8, 3.39], [-6.8, 3.39], [9.357, -4.65], [7.4, -14.89], [0, -10]]) assert.equal(openAt(x + v, z - u, bounds), !1);
 assert.equal(bounds.length, collision.length); for (const b of bounds)
  assert.ok(b.w > 0 && b.d > 0 && [b.x, b.z, b.w, b.d, b.yaw].every(Number.isFinite));
 const p = { x: -56, z: -72.08 }; moveOnGrid(p, 0, -26, bounds), assert.ok(p.z > -84 && p.z < -80, "no sprint through glass"), assert.ok(!bounds.some((b) => b.w >= 32 && b.d >= 23));
}), test("Procedural assets retain documented seat mix and are finite, instanced and bounded", () => {
 const signature = []; for (const lite of [!1, !0]) {
  const f = fixture(lite);
  signature.push(JSON.stringify(f.bounds)), assert.equal(f.spaces.cafeSeats, 57), assert.equal(f.spaces.books, 0), assert.equal(f.spaces.exhibits, 5), assert.ok(f.labels.some((x) => x.id === "entrance") && f.labels.some((x) => x.id === "tower")), assert.ok(f.stats.draws <= 44), assert.ok(f.stats.triangles < (lite ? 7e4 : 86e3)), assert.ok(f.stats.now && f.stats.then && f.stats.fit && f.stats.shell);
  let meshes = 0; for (const parent of f.groups)
   parent.updateMatrixWorld(!0), parent.traverse((o) => {
    if (!o.isMesh) return; meshes++; const g = o.geometry; for (const attr of Object.values(g.attributes)) assert.ok(attr.array.every(Number.isFinite), o.name);
    o.isInstancedMesh && (assert.ok(o.instanceMatrix.array.every(Number.isFinite)), assert.ok(o.instanceColor.array.every(Number.isFinite)));
   });
  assert.equal(meshes, f.stats.draws);
 }
 assert.equal(signature[0], signature[1], "lite mode must preserve exact movement");
}), test("Upgrade has deterministic seed use and the optional two-era local light payload is internally consistent", () => {
 if (assert.equal(fixture().draws, 0), assert.equal(fixture(!1, !0).draws, 60), !libraryBake) return;
 const { sw, sh, nw, nh, probe, floor, scale } = libraryBake, f = Buffer.from(floor, "base64"), p = Buffer.from(probe, "base64");
 assert.equal(f.length, sw * sh * 4 * 2), assert.equal(p.length, nw * nh * 6 * 4 * 2), assert.ok(scale > 0 && Number.isFinite(scale)), assert.notEqual(Buffer.compare(f.subarray(0, f.length / 2), f.subarray(f.length / 2)), 0), assert.notEqual(Buffer.compare(p.subarray(0, p.length / 2), p.subarray(p.length / 2)), 0);
 const fingerprint = createHash("sha256").update(f).update(p).digest("hex"); assert.equal(fingerprint, "e07a774b14d5a9b438dea0fdf6ee1ad14d228478ae6c6c912766d432a34b9e6d");
}), test("No detached standing pockets at 16cm pitch or walk-through chair backs", () => {
 for (const lite of [!1, !0]) {
  const { groups, bounds } = fixture(lite), [X, Z] = LIBRARY_ANCHOR, spacing = 0.16, w = Math.floor(34 / spacing), d = Math.floor(25 / spacing), cell = (x, z) => z * w + x, free = new Uint8Array(w * d);
  for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) free[cell(i, j)] = Number(openAt(X - 17 + i * spacing, Z - 12.5 + j * spacing, bounds));
  const start = cell(Math.round((16.96 + 17) / spacing), Math.round(12.5 / spacing)); assert.ok(free[start]), free[start] = 0; const queue = [start]; for (let k = 0; k < queue.length; k++) {
   const i = queue[k], x = i % w, z = Math.floor(i / w); for (const [u, v] of [[x - 1, z], [x + 1, z], [x, z - 1], [x, z + 1]])
    u >= 0 && u < w && v >= 0 && v < d && free[cell(u, v)] && (free[cell(u, v)] = 0, queue.push(cell(u, v)));
  }
  assert.ok(queue.length > 15e3), assert.ok(!free.some(Boolean), "isolated floor pockets"); const matrix = new T.Matrix4(), part = new T.Matrix4(), box = new T.Box3(), point = new T.Vector3();
  for (const group of groups)
   group.updateMatrixWorld(!0), group.traverse((o) => {
    if (o.isInstancedMesh) {
     o.geometry.boundingBox || o.geometry.computeBoundingBox(); for (let i = 0; i < o.count; i++)
      o.getMatrixAt(i, part), matrix.multiplyMatrices(o.matrixWorld, part), box.copy(o.geometry.boundingBox).applyMatrix4(matrix), !(box.min.y > 1.86 || box.max.y < 0.31) && (box.getCenter(point), assert.ok(!openAt(point.x, point.z, bounds), "fixture centre inside a walking aisle: " + o.name));
    }
   });
 }
});

test("Library service counter: stacked gold lettering stays within the photo-fit end fascia", () => {
 for (const lite of [false, true]) {
  const f = fixture(lite);
  const lines = ["counter", "counterSub"].map(id => f.labels.find(label => label.id === id));
  assert(lines.every(Boolean));
  const [top, bottom] = lines;
  assert.equal(top.u, bottom.u);
  assert.equal(top.v, bottom.v);
  assert(top.y - top.h / 2 > bottom.y + bottom.h / 2);
  assert(top.u - top.w / 2 > -9.928 && top.u + top.w / 2 < -8.79 + .1);
  assert(top.v > -4.3);
  const counter = f.collision.find(c => c.why === "service counter");
  assert.equal(counter.w, 1.284);
  assert.equal(counter.d, 7.034);
 }
});
