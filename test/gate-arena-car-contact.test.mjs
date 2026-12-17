import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as T from "three";
import { buildWorld, map, landmarks } from "../src/world.mjs";
import { buildArena } from "../src/arena.mjs";
import { applyCampusPacks } from "../src/campus-packs/index.mjs";
import { installWestGrade } from "../src/west-grade.mjs";
import { gradeLegacyScene } from "../src/grade-scene.mjs";
import { campusGroundHeight, campusProfile, configureCampusCuts, groundGradeRefinements, worldV7 } from "../src/campus-height.mjs";
import { createSupportField, createVerticalMover } from "../src/vertical-motion.mjs";
import { parseGate } from "../src/gate-model.mjs";
import { clearPath, manifest } from "../scripts/gate-transits.mjs";
const raw = readFileSync(new URL("../src/assets/gate1-blender.glb", import.meta.url)), gateVisual = await parseGate(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)), sites = [[-13.46, 46.5], [-28.55, 32]], near = (p, [x, z]) => Math.hypot(p.x - x, p.z - z) < 0.35, tires = (g) => g.children.filter((o) => o.geometry?.type === "CylinderGeometry" && o.geometry.parameters.radialSegments === 28);
function fixture(lite) {
 const scene = new T.Group(), present = new T.Group(), after = new T.Group(), colliders = [], cuts = [], cube = new T.BoxGeometry(), plane = new T.PlaneGeometry(), mat = (name, color) => new T.MeshStandardMaterial({ name, color }), mesh = (geo, x, y, z, m) => {
  const o = new T.Mesh(geo, m); return o.position.set(x, y, z), scene.add(o), o;
 }, a = {
  scene, present, after, gateVisual, lite, highRelief: !0, mat, canvasMat: mat, rng: () => 0.43, sign() { }, block: (x, z, w, d, yaw = 0, r = {}) => colliders.push({ x, z, w, d, yaw, ...r }),
  terrainCut: (q) => cuts.push({ ...q, feather: q.feather ?? 0.1, delta: null }), support() { },
  box(x, y, z, w, h, d, m, yaw = 0) { const o = mesh(cube, x, y, z, m); return o.rotation.y = yaw, o.scale.set(w, h, d), o; },
  flat(x, z, w, d, m, y = 0) { const o = mesh(plane, x, y, z, m); return o.rotation.x = -Math.PI / 2, o.scale.set(w, d, 1), o; }
 }; try {
  buildWorld(T, a), buildArena(T, a), applyCampusPacks(T, a, { map, landmarks, lite, dem: !0 }), installWestGrade(T, a), configureCampusCuts(cuts), gradeLegacyScene(T, { roots: [scene, present, after], grade: campusProfile, lite, cutRects: cuts, refineRects: groundGradeRefinements, pads: [{ x: 0, z: 0, names: ["Arena \xB7 colonnade", "Arena \xB7 monsoon"] }] });
  for (const b of colliders) if (b.minY !== void 0 || b.maxY !== void 0) {
   const y = campusProfile(...b.gradeAnchor ?? [b.x, b.z]); b.minY !== void 0 && (b.minY += y), b.maxY !== void 0 && (b.maxY += y);
  }
  for (const root of [scene, present, after]) root.updateMatrixWorld(!0);
 } catch (error) {
  throw configureCampusCuts([]), error;
 }
 return { scene, present, after, colliders };
}
function contactField(scene, x, z) {
 const region = new T.Box3(new T.Vector3(x - 1.6, -2, z - 2.31), new T.Vector3(x + 1.6, 1.73, z + 2.31)), box = new T.Box3(), matrix = new T.Matrix4(), local = new T.Matrix4(), triangles = [], a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
 scene.traverse((o) => {
  if (!o.isMesh || !o.visible) return; const g = o.geometry, p = g.attributes.position, j = g.index; g.boundingBox || g.computeBoundingBox(); const count = o.isInstancedMesh ? o.count : 1;
  for (let idx = 0; idx < count; idx++)
   if (matrix.copy(o.matrixWorld), o.isInstancedMesh && (o.getMatrixAt(idx, local), matrix.multiply(local)), !!box.copy(g.boundingBox).applyMatrix4(matrix).intersectsBox(region))
    for (let i = 0; i < (j?.count ?? p.count); i += 3) {
     const group = Array.isArray(o.material) ? g.groups.find((q) => i >= q.start && i < q.start + q.count) : null, m = group ? o.material[group.materialIndex] : o.material;
     if (!m || Array.isArray(m) || m.transparent || m.alphaTest > 0.1) continue; const v = (vec, k) => vec.fromBufferAttribute(p, j ? j.getX(i + k) : i + k).applyMatrix4(matrix);
     if (v(a, 0), v(b, 1), v(c, 2), box.makeEmpty(), box.expandByPoint(a).expandByPoint(b).expandByPoint(c), !box.intersectsBox(region)) continue;
     const name = o.name || m.name, up = (b.z - a.z) * (c.x - a.x) - (b.x - a.x) * (c.z - a.z);
     if (Math.abs(up) < 1e-8 || m.side === T.FrontSide && up < 0 || m.side === T.BackSide && up > 0) continue;
     const base = name.startsWith("Campus streets / ") ? [a, b, c].map((p2) => p2.y - campusProfile(p2.x, p2.z)) : null, kind = base?.some((y) => y > 0.146) ? "kerb" : base?.every((y) => y > 0.06 && y < 0.074) || m.name === "gate asphalt" ? "asphalt" : base?.every((y) => y > 0.074 && y < 0.094) ? "marking" : m.name === "Gate 1 terracotta setts" ? "setts" : name;
     triangles.push({ a: a.clone(), b: b.clone(), c: c.clone(), kind });
    }
 }); const ray = new T.Ray(new T.Vector3(), new T.Vector3(0, -1, 0)), hit = new T.Vector3(); return (x2, z2, top) => {
  ray.origin.set(x2, top, z2); let best = null, bed = -1 / 0;
  for (const { a: a2, b: b2, c: c2, kind } of triangles) ray.intersectTriangle(a2, b2, c2, !1, hit) && ((!best || best.y < hit.y) && (best = { y: hit.y, kind }), kind === "asphalt" && (bed = Math.max(bed, hit.y)));
  return best?.kind === "marking" && best.y - bed < 0.028 && (best.kind = "asphalt"), best;
 };
}
function contact(tire, field) {
 const p = tire.geometry.attributes.position, n = tire.geometry.parameters.radialSegments + 1, box = new T.Box3().setFromObject(tire, !0), v = (i) => new T.Vector3().fromBufferAttribute(p, i).applyMatrix4(tire.matrixWorld);
 let seat = { gap: 1 / 0 }, kerb = 1 / 0, samples = 0; for (let i = 0; i < n - 1; i++) for (const t of [0, 1 / 3, 2 / 3]) {
  const a = v(i).lerp(v(i + 1), t), b = v(i + n).lerp(v(i + n + 1), t); if (!(Math.min(a.y, b.y) > box.min.y + 0.118))
   for (let k = 0; k <= 20; k++) {
    const q = a.clone().lerp(b, k / 20), h = field(q.x, q.z, q.y + 0.24); assert(h, "no solid surface beneath tire"); const gap = q.y - h.y;
    samples++, gap < seat.gap && (seat = { gap, kind: h.kind }), h.kind === "kerb" && (kerb = Math.min(kerb, gap));
   }
 }
 return assert(samples >= 100, "did not sample real tire tread"), { ...seat, kerb, samples };
}
for (const lite of [!0, !1]) test("Gate 1/Arena display cars meet pavement without crossing the real kerb; lite=" + lite, (t) => {
 const { scene, present, after, colliders } = fixture(lite); try {
  const bumper = [], mover = createVerticalMover({ field: createSupportField({ ground: campusGroundHeight }), colliders, world: worldV7 }); for (const [i, site] of sites.entries()) {
   const [x, z] = site, field = contactField(scene, x, z); if (i === 1) {
    const curb = field(-27.585, 30.725, 2), lane = field(-27.83, 30.715, 2);
    assert.equal(curb?.kind, "kerb"), assert.equal(lane?.kind, "asphalt"), assert(curb.y - lane.y > 0.09, "original raised edge was flattened or removed");
   }
   let prior = null; for (const root of [present, after]) {
    const matches = root.children.filter((g) => near(g.position, site) && tires(g).length === 4); assert.equal(matches.length, 1, "one existing compact per era and site");
    const car = matches[0], p = car.position, bounds = tires(car).map((w) => contact(w, field));
    if (assert(bounds.every(({ kind, gap, kerb }) => (kind === "asphalt" || !i && kind === "setts") && gap >= -4e-3 && gap <= (i === 0 ? 5e-3 : 0.02) && kerb > 0.03), JSON.stringify({ site, bounds })), prior) assert.deepEqual(bounds, prior, "both eras must share contact");
    else {
     const carBlocks = colliders.filter((b2) => near(b2, site) && b2.w === 1.76 && b2.d === 4.15); assert.equal(carBlocks.length, 1, "one shared collision extent, not a second invisible car");
     const b = carBlocks[0];
     assert.deepEqual([b.x, b.z, b.yaw], [p.x, p.z, 0]), assert(!mover.open(p.x, campusGroundHeight(p.x, p.z), p.z), "car centre still obstructs passage"), bumper.push(b), prior = bounds;
    }
   }
   t.diagnostic("wheel gaps " + prior.map((p) => p.gap.toFixed(5)).join(", "));
  }
  for (const { id, points } of manifest.walks)
   assert(clearPath(points.slice(0, 8), colliders).pass, id + " gate approach blocked"), assert(clearPath(points, bumper).minExtraGap > 0.15, id + " decorative car intrudes");
 } finally {
  configureCampusCuts([]);
 }
});
