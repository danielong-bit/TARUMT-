import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { installCampusRoads } from "../src/campus-packs/campus-roads.mjs";
import { libraryEntryGrade, LIBRARY_FORECOURT as apron, LIBRARY_STAIR as stairs } from "../src/library-entry-grade.mjs";
import { campusProfile as grade } from "../src/campus-height.mjs";
import { gradeLegacyScene } from "../src/grade-scene.mjs";
const [x, z] = [-53.72, -72.08];
function sample(lite, withDeck) {
 const scene = new T.Group(), api = { scene, present: new T.Group(), after: new T.Group(), lite, highRelief: !0, block() {
 }, support() {
 }, sign() {
 } }, deck = withDeck ? libraryEntryGrade(T, api, [x, z]) : null; installCampusRoads(T, api, { recurveMalinja: !0, arcade: !0 });
 const local = new T.Group(), area = new T.Box3(new T.Vector3(x + stairs.upper - 1, -1, z - 7), new T.Vector3(x + apron.far + 1, 1, z + 7)), streets = scene.children.filter((o) => o.name.startsWith("Campus streets /") && o.name.endsWith(":0") && area.intersectsBox(new T.Box3().setFromObject(o)));
 assert(streets.length > 0), local.add(...streets), deck && local.add(deck), gradeLegacyScene(T, { roots: [local], grade, lite, makeGround: !1 }), local.updateMatrixWorld(!0);
 const ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0), 0, 3);
 return (X, Z, ceramic = !1) => (ray.ray.origin.set(X, grade(x, z) + 2, Z), ray.intersectObjects(ceramic ? deck.children : streets, !1));
}
for (const lite of [!1, !0]) test("Library: no concrete edge or slab seam through the ceramic forecourt, lite=" + lite, () => {
 const hit = sample(lite, !0); for (const X of [-31.45, -31.39, -30.99, -30.45, -30.03]) for (const Z of [-78.21, -76.1, -74.75, -72.5, -70.88, -69.52, -66.01])
  assert(hit(X, Z, !0).length, "missing tile at " + [X, Z]), assert.equal(hit(X, Z).length, 0, "street under/through tile at " + [X, Z]);
 for (let X = x + stairs.upper + 0.03; X < x + apron.near; X += 0.17)
  assert(hit(X, z + 0.19, !0).length), assert.equal(hit(X, z + 0.19).length, 0);
 for (const sign of [-1, 1]) for (const X of [-31.38, -30.45, -30.03]) assert(hit(X, z + sign * (apron.width / 2 + 0.01)).length);
 for (const dz of [-0.8, 0, 0.8]) assert(hit(x + apron.far + 0.01, z + dz).length);
}); test("Library: a roads-only preview keeps its paving when no raised deck was installed", () => {
 const hit = sample(!0, !1); assert(hit(-31.39, -74.75).length), assert(hit(-36.25, z + 0.19).length);
});
