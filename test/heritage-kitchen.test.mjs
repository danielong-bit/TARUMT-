import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as T from "three";
import { installHeritageKitchen, HERITAGE_GATE } from "../src/campus-packs/heritage-kitchen.mjs";
import { installClubPool } from "../src/campus-packs/club-pool.mjs";
import { installUaSports } from "../src/ua-sports.mjs";
import { createSupportField, createVerticalMover } from "../src/vertical-motion.mjs";
import { createGuideTravel } from "../src/guide-travel.mjs";
import { map } from "../src/world.mjs";
import { gradeLegacyScene } from "../src/grade-scene.mjs";
import { campusGroundHeight, campusProfile, campusSiteHeight, worldV7 } from "../src/campus-height.mjs";
import { resolveCampusZone } from "../src/campus-pack-proof.mjs";
const fixture = (file) => JSON.parse(readFileSync(new URL(file, import.meta.url), "utf8")), cafe = fixture("./heritage-walks.json"), deck = fixture("./pool-walks.json"), ua = fixture("./sports-ground.json"), walks = [...cafe.walks, ...deck.walks, ...ua.walks.filter((w) => w.id.startsWith("ua-"))];
function build(lite) {
 const scene = new T.Group(), present = new T.Group(), after = new T.Group(), colliders = [], a = { scene, present, after, lite, block: (x, z, w, d, yaw = 0, r = {}) => colliders.push({ x, z, w, d, yaw, ...r }), rng() {
  throw Error("Do not advance the campus seed in this module");
 } }; a.block(62.74, -73.44, 14, 13), installClubPool(T, a, { map, lite }), installUaSports(T, a, { map }); const gate = installHeritageKitchen(T, a);
 gradeLegacyScene(T, { roots: [scene, present, after], grade: campusProfile, makeGround: !1, lite });
 for (const b of colliders) for (const key of ["minY", "maxY"]) Number.isFinite(b[key]) && (b[key] += campusProfile(...b.gradeAnchor ?? [b.x, b.z]));
 const field = createSupportField({ ground: campusGroundHeight }), mover = createVerticalMover({ field, colliders, world: worldV7 }); return { scene, present, after, colliders, mover, ...gate };
}
test("Heritage Kitchen stays on the old pad and does not consume the world seed or block the pool deck", () => {
 const ref = build(!1); for (const model of [ref, build(!0)]) {
  assert.deepEqual(model.bodies, ref.bodies, "LOD affects player collisions"), assert.deepEqual(model.zones, ref.zones); const { bodies, zones, root, after, light } = model;
  assert.equal(resolveCampusZone(zones, 77.42, -81.77), null), assert.equal(resolveCampusZone(zones, 77.42, -74.54).id, "heritage-court"), assert.equal(resolveCampusZone(zones, 83.66, -74.54).id, "heritage-dining"), assert.equal(resolveCampusZone(zones, 62.74, -73.44), null), assert.deepEqual(root.userData.gradeAnchor, HERITAGE_GATE), assert.ok(bodies.length >= 30);
  for (const { x, z, w, d, kind } of bodies)
   assert(x - w / 2 >= 69.74 - 1e-4 && x + w / 2 <= 87.74 + 1e-4 && z - d / 2 >= -79.94 - 1e-4 && z + d / 2 <= -66.94 + 1e-4, "overspill " + kind);
  for (const part of [root, after, light]) {
   assert(Math.abs(part.position.y - campusSiteHeight("clubhouse")) < 1e-7); for (const q of part.children)
    assert(q.geometry.attributes.position.array.every(Number.isFinite)), q.isInstancedMesh && (assert(q.instanceMatrix.array.every(Number.isFinite)), assert(q.instanceColor.array.every(Number.isFinite)));
   assert(new T.Box3().setFromObject(part).max.y - campusSiteHeight("clubhouse") < 6.6);
  }
  assert(root.children.length + after.children.length + light.children.length <= 20, "too many caf\xE9 draws");
 }
}), test("Sports Complex to dining, both covered courtyards and pool laps: two-way, alternate strides and standing/crouched", (t) => {
 let checks = 0; for (const lite of [!1, !0]) {
  const { mover } = build(lite); for (const [x, z] of [...cafe.blocked, ...deck.blocked]) for (const bodyHeight of [1.18, 1.76])
   assert(!mover.place({ bodyHeight }, { x, z, id: "ground" }), "walked into closed space " + [x, z]);
  for (const { id, points } of walks) for (const [stride, bodyHeight] of [[0.041, 1.76], [0.23, 1.18]]) {
   const p = { bodyHeight }, [sx, sz] = points[0]; assert(mover.place(p, { x: sx, z: sz, id: "ground" }), id + " origin blocked"); const sy = p.y;
   for (const reverse of [!1, !0]) for (const [x, z] of (reverse ? [...points].reverse() : points).slice(1)) {
    const { x: a, z: b } = p, n = Math.ceil(Math.hypot(x - a, z - b) / stride); for (let i = 1; i <= n; i++) {
     const u = a + (x - a) * i / n, v = b + (z - b) * i / n;
     mover.move(p, u - p.x, v - p.z), assert(Math.hypot(u - p.x, v - p.z) < 1e-5, id + " blocked " + [u, v]), assert(mover.open(p.x, p.y, p.z, p.bodyHeight)), assert.equal(p.supportId, "ground"), assert(Math.abs(p.y - campusGroundHeight(u, v)) < 1e-5), u >= 69.74 && u <= 87.74 && v >= -80.82 && v <= -66.94 && assert(Math.abs(p.y - campusSiteHeight("pool-apron")) < 1e-4), checks++;
    }
   }
   assert(Math.hypot(p.x - sx, p.y - sy, p.z - sz) < 1e-5, id + " did not return");
  }
 }
 t.diagnostic(checks + " checked physical steps; negative probes for water, furniture, tree, walls, counter and closed western wing.");
}), test("The near entrance and the wider-view dry-deck arrival allow an .8 step and exact return", () => {
 for (const lite of [!1, !0]) {
  const { mover } = build(lite), player = { bodyHeight: 1.76 }; assert(mover.place(player, { x: 47.3, z: -115.6, id: "ground" })); const old = { ...player };
  for (const [x, z, yaw, pitch] of [[77.42, -81.77, Math.PI, 0], [77.42, -88.8, Math.PI, 0.054], [77.42, -88.8, -2.85, 0.054]]) {
   const travel = createGuideTravel({ mover, player, nodes: [{ key: "heritage", site: "Heritage Kitchen", detail: "Pool-side court", label: "Heritage Kitchen", supportId: "ground", x, z, yaw, pitch }], readView: () => ({ yaw: -Math.PI / 2, pitch: 0.098 }) });
   assert(travel.ready("heritage")), assert(travel.jump("heritage")), assert.equal(player.x, x), assert.equal(player.z, z); const h = player.y, u = -Math.sin(yaw) * 0.8, v = -Math.cos(yaw) * 0.8;
   mover.move(player, u, v), assert(Math.hypot(player.x - x - u, player.z - z - v, player.y - h) < 1e-6), mover.move(player, -u, -v), assert(Math.hypot(player.x - x, player.z - z, player.y - h) < 1e-6), assert(travel.back()), assert.deepEqual(player, old);
  }
 }
}), test("The dry deck, crossing, court and indoor tiles have a continuous rendered tread, not an invisible floor", (t) => {
 let samples = 0; for (const lite of [!1, !0]) {
  const { root, scene } = build(lite); scene.updateWorldMatrix(!0, !0);
  const floors = [], down = new T.Raycaster(), vector = new T.Vector3(0, -1, 0), above = new T.Raycaster(), up = new T.Vector3(0, 1, 0);
  scene.traverse((a) => { a.isMesh && /club deck|interlocking ochre pavers|dining tile/.test(a.name) && floors.push(a); }), assert.equal(floors.length, 3);
  const origin = new T.Vector3(), materials = /* @__PURE__ */ new Set(); for (const path of [cafe.walks[0].points.slice(5), cafe.walks[1].points]) {
   let previous; for (let i = 1; i < path.length; i++) {
    const [x, z] = path[i - 1], [u, v] = path[i], n = Math.ceil(Math.hypot(u - x, v - z) / 0.02); for (let j = 0; j <= n; j++) {
     const a = x + (u - x) * j / n, b = z + (v - z) * j / n, physical = campusGroundHeight(a, b); down.set(origin.set(a, physical + 0.17, b), vector); const hit = down.intersectObjects(floors, !1)[0];
     assert(hit, "No rendered tread at " + [a, b]), assert(hit.point.y - physical < 0.076 && hit.point.y > physical + 0.048, "Tread too high or below player"), previous != null && assert(Math.abs(previous - hit.point.y) < 0.021, "Apparent tread spike"), previous = hit.point.y, materials.add(hit.object.name), samples++;
    }
   }
  }
  assert.equal(materials.size, 3); for (const [x, z, under] of [[72.51, -76.02, !0], [74.48, -72.02, !0], [83.66, -74.54, !0], [77.42, -74.54, !1]]) {
   const y = campusGroundHeight(x, z); above.set(origin.set(x, y + 1.68, z), up);
   const hit = above.intersectObjects(root.children, !1).find((e) => /channel tiles|painted steel/.test(e.object.name) && e.point.y - y > 2.8); assert.equal(!!hit, under, "Roof state " + [x, z]);
  }
 }
 t.diagnostic(samples + " downcasts, all three visible surfaces, maximum 2cm surface seam.");
});
test("DSA frontage: the main restaurant name hangs beneath the open shelter on the fenced side, not on the yellow dining gable",()=>{
 for(const lite of [false,true]){
  const {root,bodies}=build(lite);
  const plaque=root.getObjectByName("Heritage Kitchen / signboard");assert(plaque);
  const bb=new T.Box3().setFromObject(plaque), mid=bb.getCenter(new T.Vector3()), [x,z]=HERITAGE_GATE;
  const localX=mid.x-x, localZ=mid.z-z;
  assert(localX>-7.148&&localX<-2.648);
  assert(localZ>.50&&localZ<1.05);
  assert(bb.min.y-root.position.y>1.6&&bb.max.y-root.position.y<2.883);
  assert(bodies.some(c=>c.kind==="railing"&&Math.abs(c.x-mid.x)<c.w/2&&c.z<mid.z));
  assert(bb.max.x<x-1.508, "should not project across the guest entrance");
 }
});
