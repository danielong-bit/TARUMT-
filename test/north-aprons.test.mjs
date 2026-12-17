import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as T from "three";
import { map } from "../src/world.mjs";
import { gradeLegacyScene } from "../src/grade-scene.mjs";
import { campusGroundHeight, campusProfile, worldV7 } from "../src/campus-height.mjs";
import { createSupportField, createVerticalMover } from "../src/vertical-motion.mjs";
import { installCampusInfill } from "../src/campus-packs/campus-infill.mjs";
import { BLOCK_LAYOUT, DK_LAYOUT } from "../src/campus-packs/infill-surround.mjs";
const fixtures = JSON.parse(readFileSync(new URL("./north-apron-walks.json", import.meta.url), "utf8")), same = (a, b) => Math.abs(a - b) < 2e-5, primary = [462.9, 570.5, 980.9, 1028, 1034.4, 1070.2, 1021.1], additional = [123.6, 118.9, 254.4, 297.9, 841.4, 648.4, 696.4], rows = [...BLOCK_LAYOUT, ...DK_LAYOUT].filter((r) => primary.includes(r[1]) || additional.includes(r[1]));
function build(lite) {
 const scene = new T.Group(), cube = new T.BoxGeometry(), colliders = [], a = {
  scene, after: new T.Group(), present: new T.Group(), lite, highRelief: !0, mat: (name, color) => new T.MeshBasicMaterial({ name, color }), sign() { },
  block: (x, z, w, d, yaw = 0) => colliders.push({ x, z, w, d, yaw }),
  box(x, y, z, w, h, d, m, r = 0) { const o = new T.Mesh(cube, m); return o.position.set(x, y, z), o.rotation.y = r, o.scale.set(w, h, d), scene.add(o), o; }
 }, { zones } = installCampusInfill(T, a, { map, lite, dem: !0 });
 return gradeLegacyScene(T, { roots: [scene], grade: campusProfile, makeGround: !1, lite }), scene.updateMatrixWorld(!0), { mover: createVerticalMover({ field: createSupportField({ ground: campusGroundHeight }), colliders, world: worldV7 }), scene, colliders, zones };
}
const versions = [build(!1), build(!0)]; test("The sealed northern wings keep their map rectangles and never become fake extra rooms", () => {
 const [a, b] = versions; assert.deepEqual(a.colliders, b.colliders), assert.deepEqual(a.zones, b.zones), assert.equal(rows.length, 16); for (const { scene, mover, colliders } of versions) {
  for (const [, x, z, angle, w, d] of rows) {
   const [u, v] = map(x, z), walls = colliders.filter((q) => same(u, q.x) && same(v, q.z)); assert.equal(walls.length, 1); const wall = walls[0];
   assert(same(wall.yaw, angle) && same(wall.w, w) && same(wall.d, d)); const deck = scene.children.find((o) => o.name.startsWith("North plinth /") && same(o.position.x, u) && same(o.position.z, v));
   assert(deck?.userData.leaveUnchanged && deck.geometry.type === "BoxGeometry"); const isHall = DK_LAYOUT.some((r) => r[1] === x);
   assert(same(deck.scale.x, w + (isHall ? 0.69 : 0.53)) && same(deck.scale.z, d + (isHall ? 0.64 : 0.84))), assert(same(deck.scale.y, 0.104) && same(deck.position.y, isHall ? 0.032 : 0.025));
   const g = deck.geometry; for (const attr of Object.values(g.attributes)) assert(attr.array.every(Number.isFinite)); assert(g.index.array.every((k) => k < g.attributes.position.count));
  }
  for (const [x, z] of fixtures.blocked) assert(!mover.place({ bodyHeight: 1.18 }, { x, z, id: "ground" }), "wall lost " + [x, z]);
 }
});
function pinnedParts(scene, x, z) {
 const parts = [], m = new T.Matrix4(); for (const mesh of scene.children) {
  const anchors = mesh.userData.instanceGradePads; !mesh.isInstancedMesh || !anchors || (mesh.geometry.boundingBox || mesh.geometry.computeBoundingBox(), anchors.forEach((a, i) => {
   !a || !same(a[0], x) || !same(a[1], z) || (mesh.getMatrixAt(i, m), m.premultiply(mesh.matrixWorld), parts.push(mesh.geometry.boundingBox.clone().applyMatrix4(m)));
  }));
 }
 return parts;
}
test("The rim follows the foot surface; no suspended blank foundations, low AC boxes or severed fa\xE7ades", (t) => {
 let n = 0, min = 1 / 0, max = -1 / 0;
 const cast = new T.Raycaster(), p = new T.Vector3(), down = new T.Vector3(0, -1, 0), hitXZ = (box, x, z) => box.min.x <= x && x <= box.max.x && box.min.z <= z && z <= box.max.z;
 for (const { scene, mover } of versions) for (const [name, x, z, theta, w, d] of rows) {
  const [cx, cz] = map(x, z), c = Math.cos(theta), s = Math.sin(theta), point = (a, b) => [cx + c * a + s * b, cz - s * a + c * b], deck = scene.children.find((o) => o.name.startsWith("North plinth /") && same(o.position.x, cx) && same(o.position.z, cz)), parts = pinnedParts(scene, cx, cz);
  assert(parts.length > 9, name + " not pinned"); const body = parts.filter((b) => hitXZ(b, cx, cz)).sort((u, v) => u.min.y - v.min.y); assert(body.length >= 2); let high = body[0].max.y;
  for (const b of body.slice(1))
   assert(b.min.y <= high + 0.025, name + " detached shell " + [b.min.y, high]), high = Math.max(high, b.max.y);
  for (const transverse of [!1, !0]) for (const side of [-1, 1]) {
   const span = transverse ? d : w, depth = transverse ? w : d, nx = Math.ceil(span / 0.19), margin = ((transverse ? deck.scale.x : deck.scale.z) - depth) / 2; for (let i = 0; i <= nx; i++) {
    const u = span * (i / nx - 0.5), edge = (depth / 2 - 0.018) * side, p0 = transverse ? point(edge, u) : point(u, edge), h = campusGroundHeight(...p0);
    if (assert(body[0].min.y < h && high > h + 2.2, "unsupported corner " + name + p0), !(margin < 0.31))
     for (const dist of [0.312, margin - 3e-3]) {
      const v = side * (depth / 2 + dist), [X, Z] = transverse ? point(v, u) : point(u, v), body2 = { bodyHeight: 1.76 }; if (!mover.place(body2, { x: X, z: Z, id: "ground" })) continue;
      cast.set(p.set(X, body2.y + 1.8, Z), down); const hit = cast.intersectObject(deck, !1)[0]; assert(hit, name + " missing edge " + [X, Z]); const gap = hit.point.y - body2.y;
      assert(gap > 0.012 && gap < 0.061, name + " apron mismatch " + [X, Z, gap]), assert(!parts.some((b) => hitXZ(b, X, Z) && b.min.y < body2.y + 2 && b.max.y > body2.y + 0.11), name + " walk-through trim " + [X, Z]), n++, min = Math.min(min, gap), max = Math.max(max, gap);
     }
   }
  }
 }
 assert(n > 1e4), t.diagnostic(n + " surface rays in both tiers; foot gap " + min.toFixed(4) + ".." + max.toFixed(4));
}), test("North approaches, including W\u2013DK E and both sides of X\u2013Y, still walk in both directions", (t) => {
 let n = 0; for (const { mover } of versions) for (const { id, points } of fixtures.walks) for (const [stride, bodyHeight] of [[0.074, 1.76], [0.18, 1.18]]) {
  const player = { bodyHeight }, [x, z] = points[0]; assert(mover.place(player, { x, z, id: "ground" }), id + " start"); const h = player.y;
  for (const path of [points, [...points].reverse()]) for (const [u, v] of path.slice(1)) {
   const [a, b] = [player.x, player.z], count = Math.ceil(Math.hypot(u - a, v - b) / stride); for (let i = 1; i <= count; i++) {
    const X = a + (u - a) * i / count, Z = b + (v - b) * i / count;
    mover.move(player, X - player.x, Z - player.z), assert(same(player.x, X) && same(player.z, Z) && same(player.y, campusGroundHeight(X, Z)), id + " blocked " + [X, Z]), assert.equal(player.supportId, "ground"), n++;
   }
  }
  assert(same(player.x, x) && same(player.z, z) && same(player.y, h));
 }
 t.diagnostic(n + " physical steps through the exterior fixtures; the DK6 internal approach is checked in the complete game.");
}), test("Each simplified rim remains outward facing; high retaining frontages read as fixed glass", (t) => {
 for (const { scene } of versions) {
  let actual = 0, uniform = 0; for (const [, x2, z2, theta, w, d2] of rows) {
   const [cx2, cz2] = map(x2, z2), deck = scene.children.find((o) => o.name.startsWith("North plinth /") && same(o.position.x, cx2) && same(o.position.z, cz2)), g = deck.geometry, positions = g.getAttribute("position"), indices = g.index;
   actual += indices.count / 3, uniform += 8 * (Math.ceil(deck.scale.x / 0.39) + Math.ceil(deck.scale.z / 0.39)); const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
   for (let j = 0; j < indices.count; j += 3) {
    a.fromBufferAttribute(positions, indices.getX(j)), b.fromBufferAttribute(positions, indices.getX(j + 1)), c.fromBufferAttribute(positions, indices.getX(j + 2));
    const normal = b.sub(a).cross(c.sub(a));
    assert(normal.lengthSq() > 1e-15, "collapsed rim triangle " + x2), j % 12 < 6 ? assert(normal.y > 0, "inside-out deck " + x2) : assert(normal.x * a.x + normal.z * a.z > 0, "inside-out return " + x2);
   }
  }
  assert(actual < uniform * 0.6, "adaptive rim regression " + actual + " / " + uniform), t.diagnostic(actual + " / " + uniform + " triangles on the original sixteen skirts");
  const [, x, z, , , d] = DK_LAYOUT.find((r) => r[0] === "DK E"), [cx, cz] = map(x, z), glass = scene.getObjectByName("Campus / infill glass"), m = new T.Matrix4(), candidates = [];
  glass.userData.instanceGradePads.forEach((p, i) => {
   !p || !same(p[0], cx) || !same(p[1], cz) || (glass.getMatrixAt(i, m), !(m.elements[14] < cz + d * 0.5) && candidates.push(m.clone()));
  }), assert.equal(candidates.length, 1); const pane = candidates[0], size = new T.Vector3().setFromMatrixScale(pane);
  assert(size.x > size.y * 2.7 && size.y < 1.4, "a full-height door sits on a suspended threshold");
 }
}), test("All six cross-lane soffits clear real Q, R and PA glass, condensers and the walking head", (t) => {
 const anchors = [[418, 285], [507, 285], [535, 285], [606, 285], [276, 327], [276, 387]], wings = rows.filter((r) => [462.9, 570.5, 254.4, 297.9].includes(r[1])).map((r) => map(r[1], r[2]));
 let minAir = 1 / 0, minHead = 1 / 0, total = 0; for (const { scene, mover } of versions) {
  const joins = anchors.map(([x, z]) => ({ at: map(x, z), pieces: [] })), glass = [], ac = [], m = new T.Matrix4(), c = new T.Vector3(), s = new T.Vector3(); for (const kind of ["glass", "box"]) {
   const o = scene.getObjectByName("Campus / infill " + kind); o.geometry.boundingBox || o.geometry.computeBoundingBox(); for (let i = 0; i < o.count; i++) {
    const pin = o.userData.instanceGradePads?.[i]; if (pin && !wings.some(([x, z]) => same(x, pin[0]) && same(z, pin[1]))) continue; o.getMatrixAt(i, m), m.premultiply(o.matrixWorld);
    const box = o.geometry.boundingBox.clone().applyMatrix4(m);
    box.getCenter(c), box.getSize(s), pin ? kind === "glass" ? glass.push(box) : same(s.y, 0.48) && same(Math.max(s.x, s.z), 0.64) && ac.push(box) : kind === "box" && (same(s.y, 0.131) || same(s.y, 0.18)) && joins.find(({ at: [x, z] }) => same(c.x, x) && same(c.z, z))?.pieces.push(box);
   }
  }
  assert.equal(glass.length, 336, "window removed"), assert.equal(ac.length, scene === versions[0].scene ? 112 : 0, "do not hide the AC boxes to pass"); for (const { at: [x, z], pieces } of joins) {
   assert.equal(pieces.length, 2, "both roof and soffit " + [x, z]);
   const b = pieces.reduce((u, v) => u.union(v), new T.Box3()), over = (o) => b.max.x > o.min.x && b.min.x < o.max.x && b.max.z > o.min.z && b.min.z < o.max.z;
   assert.equal(glass.filter(over).length, 6, "bridge no longer reaches both walls " + [x, z]); for (const part of [...glass, ...ac].filter(over)) {
    const gap = Math.max(part.min.y - b.max.y, b.min.y - part.max.y); assert(gap > 0.07, "crossing clips glass or equipment " + [x, z, gap]), minAir = Math.min(minAir, gap);
   }
   let n = 0; for (let j = 0; j <= 20; j++) for (let i = 0; i <= 20; i++) {
    const u = b.min.x + (b.max.x - b.min.x) * i / 20, v = b.min.z + (b.max.z - b.min.z) * j / 20, p = { bodyHeight: 1.76 }; if (!mover.place(p, { x: u, z: v, id: "ground" })) continue;
    const head = b.min.y - p.y; assert(head > 1.88, "low headroom " + [u, v, head]), n++, minHead = Math.min(minHead, head);
   }
   assert(n > 200, "crossing blocked " + [x, z]), total += n;
  }
 }
 t.diagnostic(total + " standing probes, min underside " + minHead.toFixed(4) + ", min join " + minAir.toFixed(4));
});
