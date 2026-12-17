import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { installCampusRoads } from "../src/campus-packs/campus-roads.mjs";
import { rimbaWalk } from "../src/rimba-walk.mjs";
import { campusProfile as grade } from "../src/campus-height.mjs";
import { gradeLegacyScene } from "../src/grade-scene.mjs";
test("Rimba \xB7 DK slabbing stops at both fitted walks and closes the rounded B junction", (t) => {
 const scene = new T.Group(), present = new T.Group(), after = new T.Group(), plates = [], mat = () => new T.MeshBasicMaterial({ side: T.DoubleSide }), api = {
  scene, present, after, lite: !0, highRelief: !0, mat, block() { },
  box(x, y, z, w, h, d, m) { const obj = new T.Mesh(new T.BoxGeometry(w, h, d), m); return obj.position.set(x, y, z), scene.add(obj), obj; },
  sign(label, x, y, z, w, h, opts) {
   if (!label.includes("DK 1\u20138") && !label.includes("THE RIMBA")) return; const q = new T.Mesh(new T.PlaneGeometry(w, h), mat());
   return q.position.set(x, y, z), q.rotation.y = opts.yaw, plates.push(q), scene.add(q), q;
  }
 };
 rimbaWalk(T, api, { roof: mat(), concrete: mat(), steel: mat() }), installCampusRoads(T, api, { recurveMalinja: !0, arcade: !0 }), gradeLegacyScene(T, { roots: [scene], grade, lite: !0, makeGround: !1 }), scene.updateMatrixWorld(!0);
 const only = (name) => scene.children.filter((o) => o.name === "Rimba walk / " + name), streets = scene.children.filter((o) => o.name.startsWith("Campus streets /") && o.name.endsWith(":0")), paving = only("paving"), ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0), 0, 0.4);
 let probes = 0;
 function trips(x, z, meshes) { return ray.ray.origin.set(x, grade(x, z) + 0.25, z), probes++, ray.intersectObjects(meshes, !1).length; }
 for (const z of [1.72, 1.84, 3.57, 10, 11.91, 12, 18.5, 20, 22.3, 24.9, 25.46])
  for (const x of [-121.51, -121.45, -121, -120.36, -119.61])
   assert(trips(x, z, paving), "missing west paving " + [x, z]), assert.equal(trips(x, z, streets), 0, "older DK slab on top of paving " + [x, z]);
 for (const x of [-119.37, -117.26, -110.78, -108.41, -105.08, -103.3])
  for (const z of [1.27, 1.48, 1.79, 2.31, 2.91])
   assert.equal(trips(x, z, streets), 0, "old roadway across east junction " + [x, z]);
 for (let x = -122.48; x < -121.54; x += 0.032)
  assert(trips(x, 25.46, streets), "uncovered corner toward Block B " + x);
 for (let z = -19; z <= 24.9; z += 0.41)
  assert(trips(-122.4, z, streets), "lost DK connection " + z);
 assert.equal(plates.length, 2), assert(Math.cos(plates[0].rotation.y - plates[1].rotation.y) < -0.999); for (const plate of plates) {
  const { x, y, z } = plate.position; assert(y - grade(x, z) - plate.geometry.parameters.height / 2 > 2.4), ray.ray.origin.set(x, y + 0.25, z), assert(ray.intersectObjects(only("soffit"), !1).length);
 }
 t.diagnostic(probes + " pavement probes and both sign faces");
});
