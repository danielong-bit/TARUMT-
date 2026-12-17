import assert from "node:assert/strict";
import test from "node:test";
import * as T from "three";
import { buildWorld } from "../src/world.mjs";
import { installRimba, RIMBA_BANK, RIMBA_GALLERY, RIMBA_ARRIVAL } from "../src/campus-packs/rimba.mjs";
import { RIMBA_ROUTES } from "./rimba-routes.mjs";
import { campusProfile as grade, campusGroundHeight as ground, worldV7 } from "../src/campus-height.mjs";
import { createSupportField, createVerticalMover } from "../src/vertical-motion.mjs";
import { createGuideTravel, guideArrivals } from "../src/guide-travel.mjs";
import { gradeLegacyScene } from "../src/grade-scene.mjs";
function fixture() {
 const scene = new T.Group(), present = new T.Group(), after = new T.Group(), mat = (name) => new T.MeshBasicMaterial({ name, side: T.DoubleSide }), unit = new T.BoxGeometry(), plane = new T.PlaneGeometry(), surfaces = [], colliders = [], a = {
  scene, present, after, highRelief: !0, lite: !1, mat, canvasMat: mat, rng: () => 0.47,
  box(x, y, z, w, h, d, m, r = 0) { const o = new T.Mesh(unit, m); return o.position.set(x, y, z), o.scale.set(w, h, d), o.rotation.y = r, scene.add(o), o; },
  flat(x, z, w, d, m, y = 0) { const o = new T.Mesh(plane, m); return o.position.set(x, y, z), o.scale.set(w, d, 1), o.rotation.x = -Math.PI / 2, scene.add(o), o; }, sign() { }, terrainCut() { },
  support: (s) => surfaces.push({ ...s, y: s.y + grade(...s.gradeAnchor ?? [s.x, s.z]) }),
  block: (x, z, w, d, yaw = 0, range = {}) => {
   const b = { x, z, w, d, yaw, ...range }; for (const key of ["minY", "maxY"]) b[key] !== void 0 && (b[key] += grade(...b.gradeAnchor ?? [x, z])); colliders.push(b);
  }
 }; buildWorld(T, a), installRimba(T, a); const local = new T.Group(); for (const o of scene.children.slice()) /^(Rimba walk|Arrival · rimba) /.test(o.name) && local.add(o);
 gradeLegacyScene(T, { roots: [local], grade, makeGround: !1 }), local.updateMatrixWorld(!0); const meshes2 = []; local.traverse((o) => { o.isMesh && meshes2.push(o); });
 const mover2 = createVerticalMover({ field: createSupportField({ ground, surfaces }), colliders, world: worldV7 }), ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0));
 function probe2(x, z, list = meshes2) { return ray.ray.origin.set(x, 12, z), ray.intersectObjects(list, !1); }
 return { meshes: meshes2, mover: mover2, probe: probe2 };
}
const { meshes, mover, probe } = fixture(); test("Rimba: G landing, tile, two broad steps, gravel and reverse, without entering the tier bank", (t) => {
 const node = guideArrivals().find((n) => n.key === "rimba"), player = {}; assert(mover.place(player, { x: -114, z: 18.3, id: "ground" }));
 const travel = createGuideTravel({ player, mover, nodes: [node], readView: () => ({ yaw: 0, pitch: 0 }) });
 assert(travel.ready("rimba") && travel.jump("rimba")), assert.equal(player.supportId, "ground"); const tile = probe(player.x, player.z).find((h) => h.object.name.endsWith("/ tile"));
 assert(tile && Math.abs(tile.point.y - player.y) < 1e-4), assert(travel.back() && Math.abs(player.z - 18.3) < 1e-8), assert(!mover.place({}, { x: -109.85, z: 6.35, id: "ground" }));
 const faces = meshes.filter((o) => o.name === "Arrival \xB7 rimba / shell / wall" || o.name === "Arrival \xB7 rimba / shell / tile"); let samples = 0, maxGap = 0;
 for (const x of [-117.2, -115.9, -114.53, -113.05, -111.53, -109.4, -107.55]) for (const sign of [-1, 1]) {
  const p = {}, levels = [], at = (i) => sign === 1 ? 17.23 + i * 0.02 : 18.61 - i * 0.02; assert(mover.place(p, { x, z: at(0), id: "ground" })); for (let i = 0; i <= 69; i++) {
   mover.move(p, 0, at(i) - p.z), assert(Math.abs(p.z - at(i)) < 1e-6, "blocked " + [x, at(i)]), (i === 0 || Math.abs(p.y - levels.at(-1)) > 0.04) && levels.push(p.y);
   const atEdge = Math.abs(p.z - 17.65) < 6e-5 || Math.abs(p.z - 18) < 6e-5, floor = probe(p.x, p.z, faces).find((h) => atEdge ? Math.abs(h.point.y - p.y) < 5e-3 : h.point.y < p.y + 0.6);
   assert(floor, "no physical deck " + [p.x, p.z]), maxGap = Math.max(maxGap, Math.abs(floor.point.y - p.y)), samples++;
  }
  assert.equal(levels.length, 3), assert(Math.abs(levels[0] - levels[2] - 0.25 * sign) < 1e-6);
 }
 assert(maxGap < 5e-3), t.diagnostic(JSON.stringify({ samples, maxGap }));
}), test("Rimba: fitted walk to B has pavement, no floating canopy posts, same landing datums", (t) => {
 const parts = (name) => meshes.filter((o) => o.name === "Rimba walk / " + name), paving = parts("paving"), posts = parts("post"), soffit = parts("soffit"); assert.equal(posts.length, 6);
 for (const post of posts) {
  const { x, z } = post.position, top = probe(x, z, [post])[0].point.y, h = probe(x, z, soffit);
  assert(h.length && top >= h.at(-1).point.y && top <= h[0].point.y + 0.03), assert(post.position.y - post.scale.y / 2 <= grade(x, z));
  for (const dx of [-0.114, 0.114]) for (const dz of [-0.114, 0.114]) {
   const underside = probe(x + dx, z + dz, soffit).at(-1), roof = probe(x + dx, z + dz, parts("roof"))[0];
   assert(underside?.point.y < top && roof?.point.y > top, "uncovered post corner " + [x + dx, z + dz]);
  }
 }
 let maxGap = 0, minClearance = 1 / 0, samples = 0; for (const x of [-120.66, -120.36, -120.06]) {
  const p = {}; assert(mover.place(p, { x, z: 3.25 })); for (let j = 0; j <= 440; j++) {
   const z = 3.25 + j * 0.05; mover.move(p, 0, z - p.z), assert(Math.abs(z - p.z) < 1e-6); const floor = probe(x, z, paving)[0], ceiling = probe(x, z, soffit).at(-1);
   assert(floor && ceiling), maxGap = Math.max(maxGap, Math.abs(floor.point.y - p.y)), minClearance = Math.min(minClearance, ceiling.point.y - p.y), samples++;
  }
 }
 assert(maxGap < 0.025), assert(minClearance > 2.5), assert(Math.abs(grade(-113, 19.1) - grade(-113, 10.6)) < 1e-6), assert(Math.abs(grade(-113, 23.1) - grade(-111.9, 31.6)) < 1e-6);
 for (let i = 0; i < 400; i++) { const z = 19.1 + i * 0.01; assert(Math.abs(grade(-113, z + 0.01) - grade(-113, z)) <= 45e-4); }
 t.diagnostic(JSON.stringify({ samples, maxGap, minClearance }));
}), test("Rimba: the west bypass and north approach still connect to the south lawn", (t) => {
 let samples = 0; for (const route of ["rimba-north-south", "rimba-south-link"]) {
  const span = RIMBA_ROUTES[route]; for (const offset of [-0.2, 0, 0.2]) for (const stride of [0.04, 0.16, 0.46]) for (const reverse of [!1, !0]) {
   const pts = (reverse ? [...span].reverse() : span).map(([x, z]) => [x + offset, z]), p = {};
   assert(mover.place(p, { x: pts[0][0], z: pts[0][1], id: "ground" }), "start blocked " + [route, offset, stride, reverse, ...pts[0]]); for (let i = 1; i < pts.length; i++) {
    const [x, z] = pts[i - 1], [tx, tz] = pts[i], n = Math.ceil(Math.hypot(tx - x, tz - z) / stride); for (let j = 1; j <= n; j++) {
     const u = x + (tx - x) * j / n, v = z + (tz - z) * j / n;
     mover.move(p, u - p.x, v - p.z), assert(Math.hypot(p.x - u, p.z - v) < 1e-6, "pavilion bypass failed " + [route, offset, stride, reverse, u, v]), samples++;
    }
   }
  }
 }
 t.diagnostic(JSON.stringify({ samples }));
}), test("Rimba: real graded aisle climbs, raised crossing, opposite descent and return to G", (t) => {
 const { breaks, rows, tread, front, rise } = RIMBA_BANK, legs = rows * 2, top = RIMBA_GALLERY.id; let samples = 0, maxGap = 0, minHeadroom = 1 / 0; const floorAt = (p) => {
  const hits = probe(p.x, p.z), floor = hits.find((h) => h.point.y < p.y + 0.06), ceiling = hits.filter((h) => h.point.y > p.y + 0.1).at(-1);
  assert(floor && ceiling, "missing gallery floor or roof: " + JSON.stringify(p)), minHeadroom = Math.min(minHeadroom, ceiling.point.y - p.y), maxGap = Math.max(maxGap, Math.abs(floor.point.y - p.y)), samples++;
 }, go = (p, x, z, stride) => {
  const n = Math.ceil(Math.hypot(x - p.x, z - p.z) / stride); for (let i = n; i > 0; i--) mover.move(p, (x - p.x) / i, (z - p.z) / i);
  assert(Math.hypot(p.x - x, p.z - z) < 1e-6, "blocked at " + JSON.stringify({ p, x, z, stride }));
 }; for (const dx of [-0.15, 0, 0.15]) for (const stride of [0.033, 0.19, 0.72]) for (const reverse of [!1, !0]) {
  const [from, to] = (reverse ? [...breaks].reverse() : breaks).map((x) => x + dx), p = {}; assert(mover.place(p, RIMBA_ARRIVAL)); const y = p.y; go(p, from, front + 0.55, stride);
  const step = (x, i) => {
   go(p, x, front - (i - 0.5) * tread / 2, stride), assert.equal(p.supportId, "rimba-" + (x < -111 ? "west" : "east") + "-" + i), assert(Math.abs(p.y - y - rise * i / 2) < 1e-6), stride === 0.19 && floorAt(p);
  }; for (let i = 1; i <= legs; i++) step(from, i); const z = 4.2 + dx; go(p, from, z, stride); for (let i = 0; i <= 16; i++)
   go(p, from + (to - from) * i / 16, z, stride), assert.equal(p.supportId, top), assert(Math.abs(p.y - y - rise * rows) < 1e-6), stride === 0.19 && floorAt(p);
  for (let i = legs; i >= 1; i--) step(to, i); go(p, to, front + 0.55, stride), go(p, RIMBA_ARRIVAL.x, RIMBA_ARRIVAL.z, stride), assert.equal(p.supportId, "ground"), assert(Math.abs(p.y - y) < 1e-6);
 }
 assert(minHeadroom > 1.8, "raised route collides with roof"), assert(maxGap < 5e-3, "walkable and rendered treads differ"), t.diagnostic(JSON.stringify({ samples, maxGap, minHeadroom }));
}), test("Rimba: upper rails prevent falls; no ground-level shortcut through stair cores", () => {
 const { west, east, breaks } = RIMBA_BANK, p = {}; for (const x of breaks)
  assert(!mover.place({}, { x, z: 6, id: "ground" })), assert(mover.place(p, { x, z: 4.2, id: "ground" })), assert(!mover.open(x, p.y, 5.1)), mover.move(p, 0, 1.2), assert(p.z < 4.6 && p.supportId === "ground"), assert(mover.place(p, { x, z: 4.2, id: RIMBA_GALLERY.id })), mover.move(p, 0, -2), assert(p.z > RIMBA_GALLERY.north + 0.36 && p.supportId === RIMBA_GALLERY.id), mover.move(p, x === breaks[0] ? -3 : 3, 0), assert(p.x > west + 0.36 && p.x < east - 0.36 && p.supportId === RIMBA_GALLERY.id);
});
