import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import * as T from "three";
import { installRimba, RIMBA_ROOTS, RIMBA_TREE, RIMBA_SKYWELL, RIMBA_BOUNDS, RIMBA_BANK, RIMBA_ARRIVAL } from "../src/campus-packs/rimba.mjs";
import { RIMBA_ROUTES, RIMBA_VIEWS } from "./rimba-routes.mjs";
import { createSupportField, createVerticalMover } from "../src/vertical-motion.mjs";
import { moveOnGrid, openAt } from "../src/motion.mjs";
function build(lite) {
 const groups = { scene: new T.Group(), present: new T.Group(), after: new T.Group() }, solids = [], surfaces = [], meshes = [], lods = [], built = installRimba(T, { ...groups, lite, support: (s) => surfaces.push(s), block: (x, z, w, d, yaw, range) => solids.push({ x, z, w, d, yaw, ...range }), rng() {
  throw Error("Rimba attempted to consume the world RNG");
 } }); for (const group of Object.values(groups))
  group.updateMatrixWorld(!0), group.traverse((o) => { o.isMesh && meshes.push(o), o.isLOD && lods.push(o), assert(!o.isLight); });
 const ray = (p, d, far) => new T.Raycaster(new T.Vector3(...p), new T.Vector3(...d).normalize(), 0, far).intersectObjects(meshes, !1), mover = createVerticalMover({ field: createSupportField({ surfaces }), colliders: solids }), colliders = solids.filter((b) => (b.minY ?? -1 / 0) < 1.76);
 return { ...built, groups, meshes, colliders, solids, mover, ray, lods };
}
const models = [build(!1), build(!0)]; test("Rimba \xB7 open-air photo interpretation, no new tree or per-frame hook", () => {
 for (const m of models) {
  assert.deepEqual(m.zones, [{ id: "rimba", displayName: "The Rimba", status: "photo-exterior", bounds: [...RIMBA_BOUNDS] }]), assert.equal(m.colliders.length, 23), assert.equal(m.solids.length, 26), assert.equal(m.tick, void 0), assert.equal(m.lods.length, 3);
  const camera = new T.PerspectiveCamera(); for (const lod of m.lods)
   camera.position.set(-113, 1.68, 15), camera.updateMatrixWorld(!0), lod.update(camera), assert(lod.children[0].visible, "near layer invisible from inside"), camera.position.set(0, 1.68, 0), camera.updateMatrixWorld(!0), lod.update(camera), assert(!lod.children[0].visible), camera.position.set(-113, 1.68, 15), camera.updateMatrixWorld(!0), lod.update(camera), assert(lod.children[0].visible);
 }
 assert.deepEqual(models[0].solids, models[1].solids);
}), test("Rimba \xB7 roof opening and actual fig attachment at all three measured roots", () => {
 const [x, z] = RIMBA_TREE; for (const { ray, colliders } of models) {
  for (const px of [RIMBA_SKYWELL[0] + 0.45, x - 0.45, x + 0.66, RIMBA_SKYWELL[2] - 0.38]) for (const pz of [6.08, z, 10.13]) {
   const hits = ray([px, 1.68, pz], [0, 1, 0], 5); assert(!hits.length, "skywell filled at " + px + "," + pz);
  }
  for (const [px, pz] of [[-117, 12.5], [-111.99, 12.11], [-109.46, 14.6], [-116.78, 4.67]]) {
   const top = ray([px, 1.68, pz], [0, 1, 0], 6); assert(top.length && top[0].distance > 1.54, "missing/bad canopy above " + px + "," + pz);
  }
  for (const [dx, dz] of RIMBA_ROOTS) for (const u of [-0.037, 0, 0.037]) for (const v of [-0.037, 0, 0.037])
   assert.equal(ray([x + dx + u, 0.82, z + dz + v], [0, -1, 0], 0.536).length, 0, "root notch filled");
  const boards = ray([x + 0.055, 0.85, z + 1.139], [0, -1, 0], 0.536);
  assert(boards.length && Math.abs(boards[0].point.y - 0.493) < 0.014), assert(!openAt(x, z + 1.139, colliders)), assert(openAt(x, z + 2.23, colliders));
 }
}), test("Rimba \xB7 all seven rows face the two south steps; seating blocks only the ground beneath both stair breaks", () => {
 const { front, rows, tread, rise, breaks, west, east } = RIMBA_BANK, x = -110.18; for (const { ray, colliders } of models) {
  assert(openAt(x, front + 0.67, colliders), "south apron lost"), assert(openAt(-109.2, front - rows * tread - 0.69, colliders), "north aisle lost"); let last = 0.091; for (let i = 0; i < rows; i++) {
   const z = front - (i + 0.34) * tread, hits = ray([x, 2.956, z], [0, -1, 0], 3); assert(hits.length); const h = hits[0].point.y;
   assert(h > last + 0.265 && Math.abs(h - (0.091 + (i + 1) * rise)) < 0.014, [x, z, h]), last = h;
   const faceZ = front - i * tread, green = ray([x, h - 0.15, faceZ + 0.18], [0, 0, -1], 0.2).find((q) => q.object.material.name.endsWith("tier facing"));
   assert(green && green.normal.z > 0.99, "green face is not visible looking north from the apron"); for (const bx of breaks) {
    const stair = ray([bx, 2.956, z], [0, -1, 0], 3); assert(stair.length && stair[0].point.y < h - 0.13), assert(!openAt(bx, z, colliders), "ground beneath step is solid");
   }
   assert(!openAt(x, z, colliders));
  }
  for (const ex of [west - 0.01, east + 0.01]) {
   const highRay = ray([ex, 0.22, front + 0.5], [0, 0, -1], rows * tread + 1); assert(!highRay.some((o) => o.object.material.name.endsWith("tier facing")), "facing leaked out of the row span");
  }
 }
}), test("Rimba \xB7 both model detail levels can climb either aisle, cross above the north lane and descend", () => {
 const { breaks, front, rise, rows, tread } = RIMBA_BANK; for (const { mover, ray } of models) for (const [from, to] of [breaks, [...breaks].reverse()]) {
  const p = {}; assert(mover.place(p, { x: from, z: front + 0.6 })); for (let i = 0; i < rows * 2; i++) {
   const z = front - (i + 0.5) * tread / 2; mover.move(p, 0, z - p.z), assert(Math.abs(p.z - z) < 1e-6 && Math.abs(p.y - (0.091 + (i + 1) * rise / 2)) < 1e-6);
   const hit = ray([p.x, p.y + 0.1, z], [0, -1, 0], 0.12)[0]; assert(hit && Math.abs(hit.point.y - p.y) < 2e-3), assert(!ray([p.x, p.y + 0.01, z], [0, 1, 0], 1.79).length);
  }
  mover.move(p, 0, 4.2 - p.z), assert.equal(p.supportId, "rimba-gallery"), assert.equal(ray([p.x, p.y + 0.32, p.z], [to - from, 0, 0], Math.abs(to - from)).length, 0), mover.move(p, to - from, 0), assert(Math.abs(p.x - to) < 1e-6 && Math.abs(p.z - 4.2) < 1e-6), mover.move(p, 0, front + 0.6 - p.z), assert.equal(p.supportId, "ground"), assert(Math.abs(p.z - front - 0.6) < 1e-6);
 }
}), test("Rimba \xB7 Guide landing clears the fig, bank and roof with the front-facing view", () => {
 const { x, z, yaw } = RIMBA_ARRIVAL; for (const { ray, colliders } of models) {
  for (const ox of [-0.3, 0, 0.3]) for (const oz of [-0.3, 0, 0.3]) assert(openAt(x + ox, z + oz, colliders));
  assert.equal(yaw, 0), assert(ray([x + 1.2, 1.12, z], [0, 0, -1], 10).some((q) => q.object.material.name.endsWith("tier facing")));
 }
}), test("Rimba \xB7 six level journeys, nine offsets, both directions, no eye intersections", () => {
 assert.equal(Object.keys(RIMBA_ROUTES).length, 6); for (const { ray, colliders } of models) {
  for (const [, x, z] of RIMBA_VIEWS) assert(openAt(x, z, colliders), "blocked view " + x + "," + z); for (const [id, pts] of Object.entries(RIMBA_ROUTES))
   for (const dx of [-0.3, 0, 0.3]) for (const dz of [-0.3, 0, 0.3]) for (const reverse of [!1, !0]) {
    const path = reverse ? [...pts].reverse() : pts, p = { x: path[0][0] + dx, z: path[0][1] + dz }; assert(openAt(p.x, p.z, colliders)); for (let i = 1; i < path.length; i++) {
     const [x, z] = path[i - 1], [xx, zz] = path[i];
     if (moveOnGrid(p, xx - x, zz - z, colliders), assert(Math.hypot(p.x - xx - dx, p.z - zz - dz) < 1e-6, JSON.stringify({ id, dx, dz, reverse, i, p, expected: [xx + dx, zz + dz] })), dx === 0 && dz === 0 && !reverse) for (const y of [1.12, 1.44, 1.68, 1.83]) {
      const hit = ray([x, y, z], [xx - x, 0, zz - z], Math.hypot(xx - x, zz - z)); assert.equal(hit.length, 0, id + " clips " + hit[0]?.object?.name);
     }
    }
   }
 }
}), test("Rimba \xB7 batched geometry and mipmapped material data stay finite and deterministic", () => {
 function measure(m) {
  const h = createHash("sha256"), maps = /* @__PURE__ */ new Set(); let triangles = 0; for (const o of m.meshes) {
   const g = o.geometry; for (const { array } of Object.values(g.attributes))
    assert(array.every(Number.isFinite)), h.update(array);
   if (o.isInstancedMesh) {
    assert(o.instanceMatrix.array.every(Number.isFinite)), h.update(o.instanceMatrix.array), h.update(o.instanceColor.array); const mm = new T.Matrix4(); for (let i = 0; i < o.count; i++)
     o.getMatrixAt(i, mm), assert(mm.determinant() > 1e-11);
   }
   if (o.material.map) { const t = o.material.map; assert(t.generateMipmaps && t.image.width <= 128), h.update(t.image.data), maps.add(t); }
   triangles += g.index.count * o.count / 3;
  }
  return assert.equal(maps.size, 4), assert.equal(m.meshes.length, m.site.stats.draws), assert(m.meshes.length <= 11), assert.equal(triangles, m.site.stats.triangles), h.digest("hex");
 }
 assert(models[1].site.stats.triangles < models[0].site.stats.triangles * 0.8); for (const [idx, m] of models.entries()) assert.equal(measure(m), measure(build(!!idx)));
}), test("Rimba \xB7 marker plates stay within their own stepped bay", () => {
 const y = 0.091 + 4 * RIMBA_BANK.rise - 0.178, z = RIMBA_BANK.front - 3 * RIMBA_BANK.tread; for (const { ray, colliders } of models) {
  const start = RIMBA_BANK.breaks[0] + RIMBA_BANK.stairWidth / 2, end = RIMBA_BANK.breaks[1] - RIMBA_BANK.stairWidth / 2;
  assert(openAt(20.221 + RIMBA_BANK.west, z, colliders)), assert.equal(ray([start + 0.78 + 2 * 2.51, y, z + 0.045], [0, 0, -1], 0.021).length, 0, "floating marker outside its bay");
  const inBay = start + 0.78; assert(inBay < end), assert(ray([inBay, y, z + 0.045], [0, 0, -1], 0.021).length > 0, "the in-bay marker should remain");
 }
});
