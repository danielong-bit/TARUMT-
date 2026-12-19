import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { readFileSync } from "node:fs";
import { installCampusRoads, ROAD_NETWORK, ROAD_GATES, ROAD_CROSSINGS, mapRoad, gateLocal, createRoadIndex } from "../src/campus-packs/campus-roads.mjs";
import { streetPoint, STREET_CUT } from "../src/campus-packs/campus-road-plan.mjs";
import { createRoadPlantFit } from "../src/campus-packs/campus-road-ecology.mjs";
import { applyCampusPacks } from "../src/campus-packs/index.mjs";
import { buildWorld, map, landmarks } from "../src/world.mjs";
import { buildArena } from "../src/arena.mjs";
import { buildEcology } from "../src/ecology.mjs";
import { openAt, moveOnGrid, radius } from "../src/motion.mjs";
import { MELATI_PATH } from "../src/melati.mjs";
import { gatePoint } from "../src/gate-alignment.mjs";
import { campusGroundHeight, worldV7 } from "../src/campus-height.mjs";
import { createSupportField, createVerticalMover } from "../src/vertical-motion.mjs";
import { oppositeWalkPoint } from "../src/arena-public-street.mjs";
import { publicGateWalkPoint } from "../src/gate-bus-stop.mjs";
import { parseGate } from "../src/gate-model.mjs";
const raw = readFileSync(new URL("../src/assets/gate1-blender.glb", import.meta.url)), gateVisual = await parseGate(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength));
function measureRoutes(highRelief = !1) {
 const scene = new T.Group(), present = new T.Group(), after = new T.Group(), m = new T.MeshStandardMaterial(), g = new T.BoxGeometry(), p = new T.PlaneGeometry(), colliders = [];
 function box(x, y, z, w, h, d, material, angle = 0) { const o = new T.Mesh(g, material); return o.position.set(x, y, z), o.scale.set(w, h, d), o.rotation.y = angle, scene.add(o), o; }
 function flat(x, z, w, d, material, y = 0) { const o = new T.Mesh(p, material); return o.position.set(x, y, z), o.scale.set(w, d, 1), o.rotation.x = -Math.PI / 2, scene.add(o), o; }
 const api = {
  highRelief, scene, present, after, gateVisual, box, flat, mat: () => m, canvasMat: () => m, sign: () => { }, rng: () => 0.43, block: (x, z, w, d, yaw) => colliders.push({ x, z, w, d, yaw })
 }; buildWorld(T, api), buildArena(T, api), applyCampusPacks(T, api, { map, landmarks, lite: !1, dem: highRelief });
 const cfg = { contacts: !1, sprays: !1 }, main = readFileSync(new URL("../src/main.mjs", import.meta.url), "utf8");
 for (const [, key, list] of main.matchAll(/\b(palms|figs|groves|beds|debris|vines)\s*:\s*geo\((\[\[.*?\]\])\)/gs))
  cfg[key] = [...list.matchAll(/\[([^\[\]]+)\]/g)].map((q) => {
   const [x, y, ...opts] = q[1].split(",").map((s) => s.trim() === "Math.PI" ? Math.PI : s.trim() === "Math.PI/2" ? Math.PI / 2 : Number(s)); return [...map(x, y), ...opts];
  });
 const nature = buildEcology(T, { ...api, ecology: cfg }); for (const { x, z, r, type } of nature.trunks) r > 0.13 && colliders.push({ x, z, w: r * 1.15, d: r * 1.15, type });
 return { scene, colliders, nature, index: createRoadIndex({ recurve: !!scene.userData.campusMalinjaRecurve }) };
}
function clearanceSweep(index, colliders, { step = 0.1, offsets = [-0.3, 0, 0.3] } = {}) {
 const grid = /* @__PURE__ */ new Map(), key = (x, z) => Math.floor(x / 8) + 8192 * Math.floor(z / 8); for (const b of colliders) {
  const reach = Math.hypot(b.w, b.d) * 0.5 + radius + 1e-5; assert(Number.isFinite(reach) && Number.isFinite(b.x) && Number.isFinite(b.z), "non-finite collider");
  for (let x = Math.floor((b.x - reach) / 8); x <= Math.floor((b.x + reach) / 8); x++)
   for (let z = Math.floor((b.z - reach) / 8); z <= Math.floor((b.z + reach) / 8); z++) { const k = x + 8192 * z; grid.has(k) || grid.set(k, []), grid.get(k).push(b); }
 }
 let n = 0, metres = 0; for (const q of index.lines) {
  metres += q.length; for (const offset of offsets) {
   const count = Math.ceil(q.length / step); for (let j = 0; j <= count; j++) {
    const [x, z] = q.at(j * q.length / count, offset), near = grid.get(key(x, z)) || []; if (n++, !openAt(x, z, near)) {
     const b = colliders.find((b2) => !openAt(x, z, [b2])); assert.fail(q.id + " offset " + offset + " blocked at " + x.toFixed(2) + "," + z.toFixed(2) + " by " + JSON.stringify(b));
    }
   }
  }
 }
 return { n, metres, curves: index.lines.length };
}
function auditPath(path, colliders, info, step = 0.11) {
 let n = 0; for (let i = 1; i < path.length; i++) {
  const [x, z] = path[i - 1], [xx, zz] = path[i], k = Math.max(1, Math.ceil(Math.hypot(xx - x, zz - z) / step)); for (let j = 0; j <= k; j++) {
   const t = j / k, a = x + t * (xx - x), b = z + t * (zz - z); n++, assert(openAt(a, b, colliders), info + " blocked at (" + a.toFixed(2) + "," + b.toFixed(2) + ") in segment " + i);
  }
 }
 return n;
}
test("road plan: unique, complete, dimensions finite, no pavement through the seven courts", () => {
 assert.equal(ROAD_GATES.length, 7), assert.equal(new Set(ROAD_NETWORK.map((r2) => r2.id)).size, ROAD_NETWORK.length); for (const q of ROAD_NETWORK)
  assert(q.width > 1.1 && q.width < 20), assert(q.points.length >= 2 && q.points.flat().every(Number.isFinite));
 const r = createRoadIndex({ recurve: !0 }); for (const c of r.crossings) assert(c.distance < 0.3, c.id + " outside road");
 for (const [mx, my, w, d] of [ [623, 795, 13, 17], [535, 824, 11, 18], [576, 773, 11, 16], [576, 836, 11, 18], [527, 874, 9, 10], [841, 662, 12, 24], [882, 664, 14, 23] ]) {
  const [x, z] = mapRoad(mx, my); for (let a = 0; a <= w * 3; a++) for (let b = 0; b <= d * 3; b++)
   assert(!r.near([x - w / 2 + a / 3, z - d / 2 + b / 3], 0, null, "road"), "drive through " + mx + "," + my);
 }
}), test("road geometry: nondegenerate buffers, no external texture dependency and covered zebra under a true roof", () => {
 const scene = new T.Group(), after = new T.Group(), present = new T.Group(), { stats, routes } = installCampusRoads(T, { scene, present, after, block() {
 }, sign() {
 } }, { recurveMalinja: !0, arcade: !0 }); assert(stats.triangles > 1e3 && stats.triangles < 115e3), assert(stats.drawables < 150 && stats.bytes < 105e5);
 const u = new T.Vector3(), v = new T.Vector3(), w = new T.Vector3(); for (const group of [scene, after, present]) group.traverse((o) => {
  if (!o.name.startsWith("Campus streets /")) return; const g = o.geometry, idx = g.index.array, p = g.attributes.position;
  for (const a of Object.values(g.attributes)) assert(a.array.every(Number.isFinite)); for (let i = 0; i < idx.length; i += 3)
   u.fromBufferAttribute(p, idx[i]), v.fromBufferAttribute(p, idx[i + 1]), w.fromBufferAttribute(p, idx[i + 2]), assert(v.sub(u).cross(w.sub(u)).lengthSq() > 1e-16, "degenerate face in " + o.name);
 }); const ray = new T.Raycaster(), dir = new T.Vector3(0, -1, 0), from = new T.Vector3(); scene.updateMatrixWorld(!0);
 function hits([x, z]) { return ray.set(from.set(x, 8, z), dir), ray.intersectObjects(scene.children, !0).map((h) => h.point.y); }
 for (const c of routes.crossings) {
  const levels = hits(c.p); assert(levels.some((y) => y > 0.038 && y < 0.2), c.id + " unsupported strip"); if(c.id === "bayu-covered") {
   for(let x=-4;x<=4;x+=.5) for(let z=-1.5;z<=1.5;z+=.5){
    const sample=hits([c.p[0]+x,c.p[1]+z-x*Math.tan(.193)]);
    const roof=sample.filter(y=>y>.25);
    assert(roof.length && Math.min(...roof)>=5.15, "5m clear above the zebra and lanes");
   }
  }
 }
 for (let off = -5; off <= 5; off += 0.2) assert(hits(streetPoint(STREET_CUT + 0.33, off)).some((y) => y > 0.04 && y < 0.19));
}), test("road planting helper is deterministic and leaves a non-conflicting site intact", () => {
 const one = createRoadPlantFit({ recurve: !0 }), two = createRoadPlantFit({ recurve: !0 }); for (const p of [[-38.15, 4], [10, 60], [-72, 62], [-300, 122]]) {
  const a = one.fit("palm", ...p, 0.45), b = two.fit("palm", ...p, 0.45); assert.deepEqual(a, b), p[0] === -300 && assert.deepEqual(a, p);
 }
 assert(one.moved.length >= 1);
}), test("combined entrances: both gate lanes, covered walk, DK crossing, cafeteria, library and the bus route stay connected", (t) => {
 const { scene, colliders, index, nature } = measureRoutes(), curve = (id) => index.byId.get(id).p, lane = index.byId.get("student-parking"), poles = [], ridges = [];
 scene.updateMatrixWorld(!0), scene.traverseVisible((q) => {
  q.isMesh && (q.geometry.type === "BoxGeometry" && q.scale.x === 0.09 && q.scale.y === 5.3 && q.scale.z === 0.09 && poles.push(q), q.geometry.type === "SphereGeometry" && q.position.x < -200 && q.scale.x >= 30 && ridges.push(q));
 }), assert(poles.length >= 11 && ridges.length >= 1, "retain background terrain and streetlights"); for (const pole of poles) {
  const pos = pole.getWorldPosition(new T.Vector3()), { distance } = lane.nearest([pos.x, pos.z]);
  assert(distance > lane.half + lane.shoulder + radius, "streetlight protrudes into student parking: " + pos.toArray());
 }
 const [gx, gz] = gateLocal(0, 0), ax = gateLocal(1, 0).map((v, i) => v - [gx, gz][i]), ground = [], down = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0), 0, 0.63);
 scene.traverseVisible((q) => { q.isMesh && q.name.startsWith("Campus streets / ") && q.name.endsWith(":0") && ground.push(q); }), assert(ground.length > 0, "road meshes missing");
 for (const pole of poles) {
  const p = pole.getWorldPosition(new T.Vector3());
  for (const route of index.lines) { const d = route.nearest([p.x, p.z]).distance; assert(d > route.half + route.shoulder + radius, "lamp inside drive / shoulder " + route.id + ": " + p.toArray()); }
  for (const dx of [-0.06, 0, 0.06]) for (const dz of [-0.06, 0, 0.06]) {
   down.ray.origin.set(p.x + dx, 0.55, p.z + dz); for (const h of down.intersectObjects(ground, !1)) {
    const u = (h.point.x - gx) * ax[0] + (h.point.z - gz) * ax[1], v = (h.point.z - gz) * ax[0] - (h.point.x - gx) * ax[1], edge = Math.abs(h.point.y - 0.073) < 1e-5 && u > 8.26 + radius && v > -17.93 && v < -7.55;
    assert(edge, "lamp over a rendered lane, kerb or footway: " + p.toArray());
   }
  }
 }
 for (const ridge of ridges) {
  const bb = new T.Box3().setFromObject(ridge, !0), nearest = Math.min(...MELATI_PATH.map((p) => p[1])); assert(bb.max.z < nearest - 4, "Melati walkway inside background mesh");
 }
 {
  const [x, z] = mapRoad(806, 734), curb = mapRoad(816, 746), at = [x, z + 0.87], part = (u, v, w) => scene.children.find((o) => o.isMesh && Math.hypot(o.position.x - x - u, o.position.z - z - v) < 1e-3 && Math.abs(o.scale.x - w) < 1e-3), seat = part(0, 0, 3), roof = part(0, 0, 4.4);
  assert(seat && roof && !openAt(x, z, colliders)); for (const side of [-1, 1])
   for (const [u, v, w, supported] of [[side * 1.06, 0, 0.2, seat], [side * 1.93, -0.48, 0.1, roof]]) {
    const base = part(u, v, w);
    assert(base && base.position.y - base.scale.y * 0.5 <= -0.032), assert(base.position.y + base.scale.y * 0.5 >= supported.position.y - supported.scale.y * 0.5 - 1e-6), assert(!openAt(x + u, z + v, colliders));
   }
  const top = new T.Raycaster(new T.Vector3(curb[0], 0.95, curb[1]), new T.Vector3(0, -1, 0), 0, 1.02).intersectObjects(scene.children, !0)[0];
  assert(top && top.point.y < 0.18 && top.point.y > 0.04, "Wangsa curb still obstructed"), auditPath([curb, [32, 41.18], [31.9, at[1]], at], colliders, "Wangsa boarding point to seat");
 }
 let samples = 0; for (const x of [-24.23, -23.5, -15.38, -15.15, -14.94, -14.55]) {
  const initial = gatePoint(x, 80), last = gatePoint(x, 46); samples += auditPath([initial, last], colliders, "Gate 1 x=" + x, 0.11); const p = { x: initial[0], z: initial[1] };
  moveOnGrid(p, last[0] - p.x, last[1] - p.z, colliders), assert(Math.hypot(p.x - last[0], p.z - last[1]) < 0.01);
 }
 const loop = index.byId.get("bus-loop"), west = curve("tun-tan-citc")[0], turn = loop.nearest(west), fromBayu = curve("gate1-to-library").filter((p) => p[1] >= -0.471 && p[1] <= loop.p[0][1] + 1e-3).reverse();
 assert(Math.hypot(...fromBayu.at(-1).map((v, i) => v - loop.p[0][i])) < 2e-3), assert(turn.distance < 0.45 && turn.t > 65 && turn.t < 74, "detached parking loop");
 const throughBend = loop.p.filter((_, i) => i > 0 && loop.s[i] < turn.t); assert(throughBend.some(([x, z]) => x < -49 && x > -54 && z < 36), "must skirt the north end of the volleyball courts");
 const routes = {
  "Taman Melati to Gate 3 to Arena": [...MELATI_PATH.slice().reverse(), ...curve("red-bricks-avenue").slice(1), [-38.15, -0.47], [-34, 0], [-27, 0], [0, 0]],
  "Gate 1 to Library": [gateLocal(-5.19, 23.82), gateLocal(-5.19, -13.2), ...curve("gate1-to-library").slice(1), [1.02, -72.08], [-36.68, -72.08]],
  "Yum Yum covered crossing": [[-49.75, 6.16], [-46.29, 6.04], [-43.51, 7.51], [-40.78, 8.06], [-36.2, 7.33], [-31.54, 6.11], [-30.3, 6], [-30.3, 0], [-26.8, 0], [0, 0]],
  "DTAR public approach": [[-38.15, -0.47], ...curve("gate1-to-library").filter((p) => p[1] < -0.47), ...curve("arena-east").slice(1).filter((q) => q[1] < -24.82), [29.4, -24.82], [32, -24.82]],
  "Gate 1 to Gate 2 via stops": curve("bus-loop"), "Gate 4 to Library": curve("library-to-east").slice().reverse(),
  "Gate 1 to CITC across the bay exit": [gateLocal(-5.19, 23.82), gateLocal(-5.19, -13.2), ...curve("bus-loop").slice(1).filter((p) => p[1] < 119.8), [-92.6, 120], [-96.6, 120]],
  "Gate 2 to CITC across the forecourt": [[-92.6, 134.24], [-92.6, 124.4], [-92.6, 120], [-96.6, 120]], "All five queue approaches": curve("bus-stops"),
  "Arena via Bayu crossing, full bus-loop bend and Block A to parking": [[0, 0], [-26.8, 0], [-29.85, -0.14], ...fromBayu, ...throughBend, west, ...curve("a-dropoff")],
  "Arena to Block A and back to the parking loop": [...curve("bus-loop").slice(0, 9), [-83.6, 59.23], [-112.54, 59.5], ...curve("a-dropoff").slice(1)]
 }; for (const [name, path] of Object.entries(routes)) samples += auditPath(path, colliders, name); const report = clearanceSweep(index, colliders);
 if (assert(report.curves >= 54), assert(report.metres > 4500), assert(report.n > 135e3), t.diagnostic(report.curves + " independent route centrelines; " + report.metres.toFixed(1) + " game metres; " + report.n + " samples, centre and \xB10.30m, camera body radius " + radius), assert(nature.trunks.length > 100), nature.roadPlantMoves) for (const b of nature.trunks) assert(!index.near([b.x, b.z], 0.3), b.type + " in path at " + b.x + "," + b.z);
 t.diagnostic(samples + " intermediate walking samples; " + nature.trunks.length + " real generated trunks; " + ROAD_CROSSINGS.length + " road crossings.");
}), test("Gate 1 public walk: both planted verges clear to head height and KL162 remains reachable", () => {
 const { index, colliders, nature } = measureRoutes(!0), [gx, gz] = gateLocal(0, 0), ax = gateLocal(1, 0).map((v, i) => v - [gx, gz][i]), mover = createVerticalMover({ field: createSupportField({ ground: campusGroundHeight }), colliders, world: worldV7 }), bend = index.byId.get("malinja-bend"), checkWalk = (name, points) => {
  const p = {}; assert(mover.place(p, { x: points[0][0], z: points[0][1], id: "ground" })); for (const path of [points, [...points].reverse()]) for (let i = 1; i < path.length; i++) {
   const [a, b] = path[i - 1], [c, d] = path[i], n = Math.ceil(Math.hypot(c - a, d - b) / 0.065);
   for (let j = 1; j <= n; j++) { const x = a + (c - a) * j / n, z = b + (d - b) * j / n; mover.move(p, x - p.x, z - p.z), assert(Math.hypot(p.x - x, p.z - z) < 1e-3, name + " snag at " + [x, z]); }
  }
 }; checkWalk("Gate 1\u2013KL162 diagonal", [ gateLocal(10, 19), gateLocal(16, 13.96), gateLocal(36, 13.06), ...Array.from({ length: 97 }, (_, i) => publicGateWalkPoint(bend, i * 0.2)) ]);
 for (const [lo, hi] of [[-82, -14.03], [14.03, 38]]) for (const off of [-0.42, 0, 0.42])
  checkWalk("Gate 1 verge " + lo + " / " + off, [lo, hi].map((u) => gateLocal(u, 14.68 - 0.045 * u + off)));
 for (const lane of [0.2, 0.5, 0.8]) checkWalk( "KL162 opposite " + lane, Array.from({ length: 461 }, (_, i) => oppositeWalkPoint(bend, i * 0.1, lane)) );
 const moved = nature.roadPlantMoves.filter((m) => m.road === "existing-jalan-malinja" && m.type !== "bed"); assert.deepEqual(moved.map((m) => m.type).sort(), ["fig", "fig", "palm"]);
 const mat = new T.Matrix4(), vertex = new T.Vector3(); let inspected = 0; const pc = Math.cos(0.246), ps = Math.sin(0.246); for (const { to: [x, z] } of moved) {
  const u = (x - 8.23) * pc - (z - 43.39) * ps, v = (x - 8.23) * ps + (z - 43.39) * pc; assert(Math.abs(u) > 4.6 + 1.9 || v < 0.75 - 1.9 || v > 4.682 + 1.9, "tree on Arena parking apron");
 }
 for (const ob of nature.meshes)
  if (/strangler figs|royal palms/.test(ob.name))
   for (let i = 0; i < ob.count; i++) {
    if (ob.getMatrixAt(i, mat), vertex.setFromMatrixPosition(mat), !moved.some(({ to }) => Math.hypot(to[0] - vertex.x, to[1] - vertex.z) < 1e-3)) continue; inspected++;
    const pos = ob.geometry.attributes.position; for (let j = 0; j < pos.count; j += 3) {
     let low = 1 / 0, outer = -1 / 0; for (let k = j; k < j + 3; k++) {
      vertex.fromBufferAttribute(pos, k).applyMatrix4(mat); const x = vertex.x - gx, z = vertex.z - gz, u = x * ax[0] + z * ax[1], v = z * ax[0] - x * ax[1];
      low = Math.min(low, vertex.y), outer = Math.max(outer, v + 0.045 * u);
     }
     assert(low > 2.15 || outer < 14.68 - 1.06 - 0.1, ob.name + " over Gate 1 tiles");
    }
   }
 assert.equal(inspected, moved.length);
});
