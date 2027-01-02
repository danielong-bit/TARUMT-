import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import * as T from "three";
import { buildYumYum, YUM_YUM_ROUTES, YUM_YUM_VIEWS } from "../src/yum-yum.mjs";
import { anchor, forecourt, riseWest, riseYard, top, tile, threshold } from "../src/block-l/placement.mjs";
import { drop, ramp, flight, entryCuts, pocketRoutes } from "../src/block-l/front-pocket.mjs";
import { campusProfile, campusGroundHeight, configureCampusCuts, worldV7, campusSiteHeight as datum } from "../src/campus-height.mjs";
import { gradeLegacyScene } from "../src/grade-scene.mjs";
import { createVerticalMover, createSupportField } from "../src/vertical-motion.mjs";
import { createGuideTravel, guideArrivals } from "../src/guide-travel.mjs";
const near = (a, b, m, eps = 1e-5) => assert(Math.abs(a - b) < eps, (m ?? "precision") + ": " + a + " vs " + b), hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
function build(lite = !1, options = {}) {
 const groups = { scene: new T.Group(), present: new T.Group(), after: new T.Group() }, colliders = [], surfaces = [], cuts = [], meshes = []; let calls = 0; const m = buildYumYum(T, {
  ...groups, lite, highRelief: !0, rng: () => calls++, block: (x, z, w, d, yaw) => colliders.push({ x, z, w, d, yaw }),
  support: (s) => surfaces.push({ ...s, y: s.y + campusProfile(...s.gradeAnchor) }), terrainCut: (r) => cuts.push({ ...r, delta: null, feather: 0.1 })
 }, options); configureCampusCuts(cuts), gradeLegacyScene(T, { roots: Object.values(groups), grade: campusProfile, makeGround: !1 }); for (const q of Object.values(groups))
  q.updateMatrixWorld(!0), q.traverse((o) => { assert(!o.isLight), o.isMesh && meshes.push(o); });
 const field = createSupportField({ surfaces, ground: campusGroundHeight }), mover = createVerticalMover({ field, colliders, world: worldV7 });
 return { ...groups, ...m, calls, colliders, meshes, surfaces, cuts, field, mover };
}
const models = [build(), build(!0)]; test("Block L \xB7 original procedural seed budget survives a new hall + five bounded ground cuts", () => {
 const [full, lite] = models;
 assert.deepEqual(full.colliders, lite.colliders), assert.deepEqual(full.surfaces, lite.surfaces), assert.deepEqual(full.routes, YUM_YUM_ROUTES), assert.equal(full.zones[0].id, "yum-yum"), assert.notEqual(hash(JSON.stringify(full.colliders)), "13ad27fa9d9f62ea07f1d6868152b23f78fcee165409e4641f5228334fe1cf52");
 for (const m of models) {
  assert.equal(m.calls, 3), assert.equal(m.cuts.length, 5), assert(m.surfaces.every((s) => s.gradeAnchor[0] === anchor[0] && s.gradeAnchor[1] === anchor[1])), assert.equal(m.surfaces.filter((s) => s.stair).length, 29);
  for (const { x, z } of [riseWest, riseYard]) assert.equal(campusGroundHeight(x, z), null);
  assert.equal(m.meshes.length, m.counts.draws), assert(m.counts.draws < 72), assert(m.counts.triangles < 14e4), assert(m.counts.tables >= 30 && m.counts.chairs >= 126), assert(m.counts.fans >= 15 && m.counts.stalls >= 6 && m.counts.shopItems >= 110);
  for (const q of m.meshes) {
   for (const attr of Object.values(q.geometry.attributes)) assert(attr.array.every(Number.isFinite), q.name); q.isInstancedMesh && assert(q.instanceMatrix.array.every(Number.isFinite), q.name);
  }
 }
 assert(lite.counts.triangles < 98e3), assert(lite.counts.triangles < 0.8 * full.counts.triangles), assert.equal(build(!0, { preserveLegacySeed: !1 }).calls, 0);
});
function walk(m, path, label, step = 0.085, body = 1.76, visit = () => {
}) {
 const [x, z] = path[0], p = { bodyHeight: body }, id = m.field.at(x, z).at(-1)?.id; assert(m.mover.place(p, { x, z, id, bodyHeight: body }), label + " start blocked");
 const ids = /* @__PURE__ */ new Set(); let n = 0; visit(p), ids.add(p.supportId); for (let i = 1; i < path.length; i++) {
  const [a, b] = path[i - 1], [c, d] = path[i], k = Math.ceil(Math.hypot(c - a, d - b) / step); for (let j = 1; j <= k; j++) {
   const y0 = p.y, x2 = a + (c - a) * j / k, z2 = b + (d - b) * j / k;
   m.mover.move(p, (c - a) / k, (d - b) / k), near(p.x, x2, label + " x at leg " + i), near(p.z, z2, label + " z at leg " + i), step <= 0.1 && assert(p.y - y0 <= 0.235001 && y0 - p.y <= 0.255001, label + " unsupported rise");
   const foot = m.field.at(p.x, p.z).find((f) => f.id === p.supportId); assert(foot), near(p.y, foot.y, "foot height"), assert(m.mover.open(p.x, p.y, p.z, body)), visit(p), ids.add(p.supportId), n++;
  }
 }
 return { n, ids, final: p };
}
test("Block L \xB7 public axes, food queue, Arena link, C dogleg, lawn and end aprons in both directions", (t) => {
 let count = 0; for (const m of models) {
  for (const [key, line] of Object.entries(m.routes)) for (const path of [line, line.slice().reverse()])
   for (const [step, body] of [[0.069, 1.18], [0.087, 1.76], [0.262, 1.76]]) {
    const { ids, n } = walk(m, path, key, step, body);
    count += n, key === "arena-to-c" && (assert(ids.has("yum-west-landing")), assert.equal([...ids].filter((x) => /^yum-west-\d\d$/.test(x)).length, 12)), key === "west-frontage" && assert.equal([...ids].filter((x) => /^yum-yard-\d\d$/.test(x)).length, 10);
   }
  for (const [name, x, z, yaw, pitch, id] of YUM_YUM_VIEWS)
   assert(Number.isFinite(yaw) && Number.isFinite(pitch)), assert(m.mover.place({}, { x, z, id }), name + " view not on " + id);
  for (const shift of [-0.42, 0.42])
   walk(m, [[-66.64, 8.11 + shift], [-56.25, 8.11 + shift]], "C upper/outer clearance"), walk(m, [[-55.77 + shift, 19.15], [-55.77 + shift, 25.07]], "south lateral clearance");
 }
 t.diagnostic(count + " commanded movement samples; no discontinuous travel");
}), test("Block L \xB7 distinct descents connect directly to dining and shops without climbing again", (t) => {
 const ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0)); let checks = 0, maxGap = 0; for (const m of models) {
  const floor = m.meshes.filter((q) => q.name.startsWith("Block L / shell/")), pathOnly = {
   "roadside-stairs": pocketRoutes["roadside-stairs"], "crossing to shops, restaurant and Yum Yum": [...pocketRoutes["roadside-ramp"], ...pocketRoutes["coffee-store-to-yum"].slice(1)]
  }; for (const [key, line] of Object.entries(pathOnly)) for (const dir of [-1, 1]) {
   const path = dir === 1 ? line : line.slice().reverse(); for (const offset of [-0.18, 0, 0.18]) {
    const heights = [], { ids, final } = walk(m, path.map(([x, z]) => [x, z + offset]), key, 0.047, 1.76, (p) => {
     ray.ray.origin.set(p.x, p.y + 0.22, p.z); const hit = ray.intersectObjects(floor, !1)[0]; assert(hit, "missing visible floor: " + [p.x, p.z]); const gap = Math.abs(hit.point.y - p.y);
     maxGap = Math.max(maxGap, gap), checks++, assert(gap < 0.02, "drawn floor and support differ: " + [p.x, p.z, gap]), heights.push(p.y);
    }); assert(Math.abs(Math.max(...heights) - Math.min(...heights) - drop) < 1e-6);
    for (let i = 1; i < heights.length; i++) assert((heights[i] - heights[i - 1]) * dir <= 1e-4, "destination requires a climb after descending");
    key === "roadside-stairs" ? (assert.equal([...ids].filter((x) => x.startsWith("yum-front-stair-")).length, flight.count), assert(ids.has("yum-hall")), dir === 1 && assert(final.x < flight.west - 3)) : (assert(ids.has("yum-front-slope")), assert(ids.has("yum-foyer") && ids.has("yum-south")), dir === 1 && assert(final.z > ramp.south + 6));
   }
  }
  for (const { x, z } of entryCuts) assert.equal(campusGroundHeight(x, z), null);
 }
 t.diagnostic(JSON.stringify({ checks, maxGap }));
}), test("Block L \xB7 two directional slopes and upper and lower landings respect the fitted datums", () => {
 for (const [x, z] of forecourt.slice(3)) near(campusProfile(x, z), top, "lower dining level"); const hi = datum("yum-yum"), lo = datum("yum-c-landing"), yard = datum("yum-yard-landing");
 assert(hi - lo > 0.7 && hi - lo < 1.1), assert(hi - yard > 0.4 && hi - yard < 0.85), near(datum("teaching-c"), lo, "C apron to stairs");
 const m = models[0], y = (id) => m.surfaces.find((q) => q.id === id).y;
 near(y("yum-west-landing"), tile + (hi + lo) * 0.5, "half landing"), near(y("yum-c-foot"), lo + tile), near(y("yum-west-12"), hi + tile), near(y("yum-yard-foot"), yard + tile), near(y("yum-yard-10"), hi + tile);
 for (const [x, z] of [[-46.11, 9.65], [-59.5, -15.62], [-48.82, 12.18], [-65.02, -7.36], [-59.42, -21.24], [-53.41, -12.36]])
  assert(!m.mover.open(x, hi + tile, z), "private service or physical pier must be closed: " + [x, z]);
}), test("Block L \xB7 named Map arrival uses the lower foyer tile, full first stride and exact Previous", () => {
 for (const m of models) {
  const player = { bodyHeight: 1.76 }; assert(m.mover.place(player, { x: -70.91, z: 2.65, id: "ground" }));
  const prev = { ...player }, travel = createGuideTravel({ mover: m.mover, player, nodes: guideArrivals(), readView: () => ({ yaw: 0.44, pitch: 0.12 }) });
  assert(travel.ready("yum-yum")), assert(travel.jump("yum-yum")); for (const key of ["x", "z", "supportId"]) assert.equal(player[key], threshold[key]); near(player.y, top + tile);
  for (let i = 0; i < 8; i++) {
   const p = threshold, a = Math.PI * i / 4; assert(m.field.at(p.x + 0.31 * Math.cos(a), p.z + 0.31 * Math.sin(a)).some((q) => q.id === p.supportId && Math.abs(q.y - player.y) < 0.14));
  }
  const dx = -0.8 * Math.sin(threshold.yaw), dz = -0.8 * Math.cos(threshold.yaw);
  m.mover.move(player, dx, dz), near(player.x, threshold.x + dx), near(player.z, threshold.z + dz), m.mover.move(player, -dx, -dz), near(player.x, threshold.x), near(player.z, threshold.z), assert(travel.back()), assert.deepEqual(player, prev);
 }
}), test("Block L \xB7 light injection is local and fan movement respects reduced motion, hidden years and invalid time", () => {
 for (const reducedMotion of [!0, !1]) {
  const m = build(!0, { reducedMotion }), q = m.meshes.find((o) => o.name.endsWith("fan rotors")), f = () => hash(q.instanceMatrix.array), pre = f(); m.tick(1.21); const next = f();
  assert.equal(next === pre, reducedMotion), m.tick(1 / 0), assert.equal(next, f()); const shader = { fragmentShader: T.ShaderLib.standard.fragmentShader, uniforms: {} };
  q.material.onBeforeCompile(shader), assert.match(shader.fragmentShader, /yyPower/), m.present.visible = !1, m.tick(2.32), assert.equal(next, f()), assert.equal(shader.uniforms.yyPower.value, 0), m.present.visible = !0, m.tick(2.32), assert.equal(f() === next, reducedMotion), assert.equal(shader.uniforms.yyPower.value, 1);
 }
}), test("Block L \xB7 working and abandoned tray settings sit on actual tables or return stations", () => {
 for (const m of models) {
  let instances = function(name) {
   const mesh = m.meshes.find((mesh2) => mesh2.name === "Block L / " + name); assert(mesh?.isInstancedMesh, name);
   const mat = new T.Matrix4(), pos = new T.Vector3(), rot = new T.Quaternion(), size = new T.Vector3();
   return Array.from({ length: mesh.count }, (_, i) => (mesh.getMatrixAt(i, mat), mat.decompose(pos, rot, size), { x: pos.x, y: pos.y, z: pos.z, w: size.x, h: size.y, d: size.z }));
  }, supported = function(tray) {
   return tables.some((t) => Math.abs(tray.z - t.z) < 0.025 && Math.abs(tray.x - t.x) + tray.w * 0.5 < t.w * 0.5 + 1e-3);
  }; const tables = instances("salon/poly/round").filter((q) => Math.abs(q.y - 0.755) < 1e-3 && Math.abs(q.d - 0.74) < 1e-3); assert(tables.length >= 30);
  const occupied = instances("present/poly/round").filter((p) => Math.abs(p.y - 0.794) < 1e-3 && Math.abs(p.d - 0.305) < 1e-3), abandoned = instances("after/poly/round").filter((p) => Math.abs(p.y - 0.795) < 1e-3 && Math.abs(p.d - 0.305) < 1e-3);
  assert.equal(occupied.length, 9), assert.equal(abandoned.length, 3); for (const tray of [...occupied, ...abandoned]) assert(supported(tray), "float in dining aisle at " + [tray.x, tray.z]);
  assert(!occupied.some((t) => t.x > -48 && Math.abs(t.z + 5.44) < 0.1), "objects left in the open stair aisle");
  assert(!m.colliders.some(q=>Math.abs(q.x+53.75)<.001&&Math.abs(q.z-7.601)<.001));
  const top2 = m.colliders.find((q) => Math.abs(q.x + 56.04) < 1e-3 && Math.abs(q.z + 5.57) < 1e-3);
  assert(top2, "usable return fixture missing"), assert(top2.x - top2.w / 2 > -56.67, "return still intersects the old service wall");
  const { n } = walk(m, [[-55.07, -5.9], [-55.07, -4.93], [-55.98, -4.86]], "public aisle to tray return"); assert(n > 15);
 }
}), test("Block L \xB7 2126 hanging traces stay above or outside the straight stair exit", () => {
 for (const m of models) {
  const batch = m.meshes.find((mesh) => mesh.name === "Block L / after/paint/leaf"); assert(batch?.isInstancedMesh);
  const vertices = batch.geometry.attributes.position, mat = new T.Matrix4(), v = new T.Vector3(), foot = top + tile; for (let i = 0; i < batch.count; i++) {
   batch.getMatrixAt(i, mat), mat.premultiply(batch.matrixWorld); for (let j = 0; j < vertices.count; j++)
    v.fromBufferAttribute(vertices, j).applyMatrix4(mat), !(v.x < -46.75 || v.x > -45.51 || Math.abs(v.z + 3.75) > 0.49) && assert(v.y < foot + 0.1 || v.y >= foot + 1.942, "low vine in walking band: " + v.toArray());
  }
 }
});

test("Estates deck connects to the roadside, with seating and parked bikes off the walking line", () => {
 for (const m of models) {
  for (const [name,z] of [["parking",-5.48],["seats",-.23]]) {
   const path=[[-40.42,z],[-41.51,z]];
   const {ids,final}=walk(m,path,name);
   assert(ids.has("estates-"+name));
   near(final.y,top+tile+drop,"terrace datum");
   walk(m,path.reverse(),name+" return");
  }
  for(const [x,z] of [[-42,1.4],[-41.57,-7.04],[-42,5.37],[-42.4,3.1]]) {
   assert(!m.mover.open(x,top+tile+drop,z,1.76),"fixture must block passage");
  }
 }
});
