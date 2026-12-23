import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { readFileSync } from "node:fs";
import { installCampusLibrary, LIBRARY_ANCHOR } from "../src/campus-library.mjs";
import { libraryTreads } from "../src/library-entry-grade.mjs";
import { DK_LAYOUT } from "../src/campus-packs/infill-surround.mjs";
import { mapRoad, createRoadIndex } from "../src/campus-packs/campus-roads.mjs";
import { campusGroundHeight, campusProfile } from "../src/campus-height.mjs";
import { createSupportField, createVerticalMover } from "../src/vertical-motion.mjs";
import { guideArrivals } from "../src/guide-travel.mjs";
import { gradeLegacyScene } from "../src/grade-scene.mjs";
const roads = createRoadIndex().byId, transit = JSON.parse(readFileSync(new URL("gate-transits.json", import.meta.url))).walks, library = guideArrivals().find((n) => n.key === "library"), stop = [library.x, library.z];
function model(lite, capture) {
 const colliders = [], surfaces = [], scene = new T.Group(), datum = campusProfile(...LIBRARY_ANCHOR); installCampusLibrary(T, {
  scene, highRelief: !0, lite, support: (s) => surfaces.push({ ...s, y: s.y + campusProfile(...s.gradeAnchor) }),
  block(x, z, w, d, yaw = 0, range = {}) { colliders.push({ x, z, w, d, yaw, minY: (range.minY ?? -1 / 0) + datum, maxY: (range.maxY ?? 1 / 0) + datum }); }
 }); for (const [, mx, mz, yaw, w, d] of DK_LAYOUT) colliders.push({ x: mapRoad(mx, mz)[0], z: mapRoad(mx, mz)[1], yaw, w, d });
 return capture?.(scene), createVerticalMover({ field: createSupportField({ ground: campusGroundHeight, surfaces }), colliders });
}
function withReturn(m, pts, ids, stride = 0.075) {
 const p = {}; assert.ok(m.place(p, { x: pts[0][0], z: pts[0][1], id: "ground" }), "blocked start"); const start = { ...p }; for (const reverse of [!1, !0]) {
  const line = reverse ? [...pts].reverse() : pts, crossed = [p.supportId]; for (const [x, z] of line.slice(1)) {
   const x0 = p.x, z0 = p.z, n = Math.ceil(Math.hypot(x - x0, z - z0) / stride); for (let i = 1; i <= n; i++) {
    const a = x0 + (x - x0) * i / n, b = z0 + (z - z0) * i / n, prevY = p.y;
    m.move(p, a - p.x, b - p.z), assert.ok(Math.hypot(a - p.x, b - p.z) < 1e-5, "blocked at " + [a, b, p.supportId]), assert.ok(Math.abs(prevY - p.y) < 0.1, "unexpected drop at " + [a, b]), crossed.at(-1) !== p.supportId && crossed.push(p.supportId);
   }
  }
  assert.deepEqual(crossed, reverse ? [...ids].reverse() : ids);
 }
 assert.ok(Math.hypot(p.x - start.x, p.z - start.z, p.y - start.y) < 1e-5, "failed to retrace route");
}
test("Library through walk joins Block D to the lecture lane without mounting a step or crossing a planter", () => {
 const south = roads.get("library-south"), north = roads.get("library-centre"), spur = roads.get("dkwxyz-south");
 assert.deepEqual(south.p.at(-1), north.p[0]), assert.ok(roads.get("d-east").nearest(south.p[0]).distance < 0.01), assert.ok(roads.get("library-entry").nearest(north.p[0]).distance < 0.01), assert.ok(north.nearest(spur.p[0]).distance < 0.1);
 for (const lite of [!1, !0]) {
  const m = model(lite); for (const offset of [-0.7, 0, 0.7]) {
   const displaced = (q) => q.s.map((s) => q.at(s, offset)); withReturn(m, [...displaced(south), ...displaced(north).slice(1)], ["ground"]), withReturn(m, displaced(spur), ["ground"]);
  }
  for (const z of [-65.56, -78.6]) assert.equal(m.place({}, { x: -35.7, z, id: "ground" }), !1, "old planter cut must stay blocked");
 }
}), test("Gate transits: enter via both Library flights, but pass on the lower walk towards Q and R", () => {
 const m = model(!1), viaD = transit.find((t) => t.id === "gate-d-library").points, viaQR = transit.find((t) => t.id === "gate-qr-residence").points, entry = viaD.findIndex(([x, z]) => Math.hypot(x - stop[0], z - stop[1]) < 1e-3), south = roads.get("library-south").p[0], fromD = viaD.findIndex(([x, z]) => Math.hypot(x - south[0], z - south[1]) < 1e-3);
 assert.ok(entry > fromD && fromD >= 0), withReturn(m, viaD.slice(fromD, entry + 1), ["ground"]), withReturn(m, viaD.slice(entry), ["ground", ...libraryTreads().map((t) => t.id), "library-level-g"]);
 const begin = viaQR.findIndex(([x, z]) => Math.hypot(x + 17.25, z + 72.08) < 1e-3), end = viaQR.findIndex(([x, z]) => Math.hypot(x + 18.02, z + 94.18) < 1e-3);
 assert.ok(begin >= 0 && end > begin), withReturn(m, viaQR.slice(begin, end + 1), ["ground"]);
}), test("Library G \xB7 closed lift jamb stops the whole body, not the landing", () => {
 for (const lite of [!1, !0]) {
  let scene; const m = model(lite, (s) => {
   scene = s, gradeLegacyScene(T, { roots: [s], grade: campusProfile, makeGround: !1, lite }), s.updateMatrixWorld(!0);
  }), startV = -6.9, u = -3.802, [X, Z] = LIBRARY_ANCHOR, p = {}; assert(m.place(p, { x: X + startV, z: Z - u, id: "library-level-g" })); for (let i = 0; i < 30; i++) m.move(p, -0.07, 0);
  const hit = new T.Raycaster(new T.Vector3(p.x, p.y + 1.68, p.z), new T.Vector3(-1, 0, 0), 0, 1).intersectObject(scene, !0).find((o) => !o.object.material.transparent);
  assert(hit && hit.distance >= 0.31 && hit.distance < 0.45, "body overlaps the modeled lift or hits an invisible offset: " + hit?.distance), assert.equal(p.supportId, "library-level-g"), m.move(p, X + startV - p.x, 0), assert(Math.abs(p.x - X - startV) < 1e-5, "cannot retreat");
  for (const u2 of [-3.8, -3.4, -2.8]) {
   const side = {};
   assert(m.place(side, { x: X - 7.45, z: Z - u2, id: "library-level-g" }), "side of landing blocked"), m.move(side, 0.55, 0), m.move(side, -0.55, 0), assert(Math.abs(side.x - X + 7.45) < 1e-5);
  }
 }
});

test("Both north-apron walks use the real lower library path, not the stepped planter", () => {
 const fixture = JSON.parse(readFileSync(new URL("north-apron-walks.json", import.meta.url)));
 const ids = ["q-r-covered-through", "hall-c-d"];
 const line = roads.get("library-centre");
 for (const lite of [false,true]) {
  const m=model(lite);
  // Old isolated-infill fixtures accepted this straight cut. With the Library
  // installed it correctly collides with the final stepped brick planter.
  assert.equal(m.place({}, {x:-31.707,z:-78.82,id:"ground"}),false);
  for (const id of ids) {
   const route=fixture.walks.find(r=>r.id===id), idx=route.points.findIndex(p=>p[1]===-92.84);
   assert.deepEqual(route.points[0],stop);
   assert.ok(idx>2,id+" route missing the library-to-apron turn");
   const skirt=route.points.slice(0,idx+1);
   for(const point of skirt.slice(1))assert.ok(line.nearest(point).distance<.025,id+" departed the visible path");
   withReturn(m,skirt,["ground"]);
  }
 }
});
