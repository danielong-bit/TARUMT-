import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as T from "three";
import { map } from "../src/world.mjs";
import { gradeLegacyScene } from "../src/grade-scene.mjs";
import { campusGroundHeight, campusProfile, worldV7 } from "../src/campus-height.mjs";
import { createSupportField, createVerticalMover } from "../src/vertical-motion.mjs";
import { resolveCampusZone } from "../src/campus-pack-proof.mjs";
import { installCampusInfill } from "../src/campus-packs/campus-infill.mjs";
import { installClubPool } from "../src/campus-packs/club-pool.mjs";
import { installUaSports } from "../src/ua-sports.mjs";
const paths = JSON.parse(readFileSync(new URL("./fern-public-walks.json", import.meta.url), "utf8")), wings = [["Block Z", 126.48, -111.078, 11.54, 5.64], ["lower return", 100.402, -97.41, 6.02, 5.12]], near = (a, b) => Math.abs(a - b) < 1e-5;
function build(lite) {
 const scene = new T.Group(), present = new T.Group(), after = new T.Group(), cube = new T.BoxGeometry(), colliders = [], a = {
  scene, present, after, lite, highRelief: !0, mat: (name, color) => new T.MeshBasicMaterial({ name, color }), sign() { },
  block: (x, z, w, d, yaw = 0, r = {}) => colliders.push({ x, z, w, d, yaw, ...r }),
  box(x, y, z, w, h, d, m, r = 0) { const o = new T.Mesh(cube, m); return o.position.set(x, y, z), o.rotation.y = r, o.scale.set(w, h, d), scene.add(o), o; }
 }, { zones } = installCampusInfill(T, a, { map, lite, dem: !0 });
 installClubPool(T, a, { map, lite }), installUaSports(T, a, { map }), gradeLegacyScene(T, { roots: [scene, present, after], grade: campusProfile, makeGround: !1, lite });
 for (const b of colliders) for (const key of ["minY", "maxY"]) Number.isFinite(b[key]) && (b[key] += campusProfile(...b.gradeAnchor ?? [b.x, b.z]));
 return scene.updateMatrixWorld(!0), { mover: createVerticalMover({ field: createSupportField({ ground: campusGroundHeight }), colliders, world: worldV7 }), scene, colliders, zones };
}
const versions = [build(!1), build(!0)]; test("Fernhouse uses the existing two sealed boxes, independent of quality; the bend is not a guest room", () => {
 assert.deepEqual(versions[0].colliders, versions[1].colliders); for (const { scene, colliders, zones, mover } of versions) {
  const area = resolveCampusZone(zones, 126.48, -115.8), path = resolveCampusZone(zones, 111.9144, -104.686);
  assert.equal(area.id, "surround-z"), assert.equal(area.status, "photo-exterior"), assert.equal(path.id, "surround-fern"), assert.equal(path.status, "map-only");
  for (const [name, x, z, w, d] of wings) {
   const bodies = colliders.filter((q) => near(x, q.x) && near(z, q.z)); assert.equal(bodies.length, 1); const b = bodies[0]; assert(near(b.w, w) && near(b.d, d) && near(b.yaw, Math.PI));
   const g = scene.getObjectByName("Fernhouse \xB7 " + name);
   assert(g && g.children.length > 0 && g.children.length <= 8), assert(near(g.position.y, campusProfile(x, z))), assert(g.children.some((q) => q.material.name.includes("opaque curtained glass")));
   for (const q of g.children)
    assert(q.geometry.attributes.position.array.every(Number.isFinite)), assert(!q.material.transparent, "do not expose a fictitious interior"), q.isInstancedMesh && (assert(q.instanceMatrix.array.every(Number.isFinite)), assert(q.instanceColor.array.every(Number.isFinite)));
  }
  for (const [x, z] of paths.blocked) for (const bodyHeight of [1.18, 1.76]) assert(!mover.place({ bodyHeight }, { x, z, id: "ground" }), "entered wing or planter " + [x, z]);
 }
}), test("Footfall and rendered retaining skirts agree at the high and low sides, even near corners", (t) => {
 const ray = new T.Raycaster(), down = new T.Vector3(0, -1, 0), p = new T.Vector3(); let n = 0, lo = 1 / 0, hi = -1 / 0;
 for (const { scene, mover } of versions) for (const [name, x, z, w, d] of wings) {
  const deck = scene.children.find((q) => q.name === "Fernhouse \xB7 graded apron" && near(q.position.x, x));
  assert(deck?.userData.leaveUnchanged && deck.geometry.type === "BoxGeometry"), assert(near(deck.scale.x, w + 0.53) && near(deck.scale.z, d + 0.84));
  const group = scene.getObjectByName("Fernhouse \xB7 " + name); for (const side of [-1, 1]) for (const offset of [0.332, 0.386, 0.409]) for (let i = 0; i <= 40; i++) {
   const u = x + w * (i / 40 - 0.5), v = z + side * (d / 2 + offset), body = { bodyHeight: 1.76 };
   assert(mover.place(body, { x: u, z: v, id: "ground" }), "approach blocked: " + [u, v]), ray.set(p.set(u, body.y + 3, v), down); const hit = ray.intersectObject(deck, !1)[0];
   assert(hit, "missing apron"); const h = hit.point.y - body.y; assert(h > 0.025 && h < 0.056, "buried or suspended apron " + [u, v, h]), lo = Math.min(lo, h), hi = Math.max(hi, h), n++;
   for (const h2 of ray.intersectObject(group, !0)) { const above = h2.point.y - body.y; assert(above < 0.064 || above > 2.1, "walk-through facade " + [u, v, above]); }
  }
 }
 t.diagnostic(n + " apron rays, rendered tread above feet " + lo.toFixed(5) + "\u2013" + hi.toFixed(5));
}), test("Walk from Sports over both public approaches and return on the same grade", (t) => {
 let checks = 0; for (const { mover } of versions) for (const { id, points } of paths.walks) for (const [stride, bodyHeight] of [[0.074, 1.76], [0.18, 1.18], [0.032, 1.76]]) {
  const player = { bodyHeight }, [x, z] = points[0]; assert(mover.place(player, { x, z, id: "ground" })); const y = player.y;
  for (const list of [points, [...points].reverse()]) for (const [a, b] of list.slice(1)) {
   const { x: u, z: v } = player, n = Math.ceil(Math.hypot(a - u, b - v) / stride); for (let i = 1; i <= n; i++) {
    const px = u + (a - u) * i / n, pz = v + (b - v) * i / n, sy = player.y;
    mover.move(player, px - player.x, pz - player.z), assert(near(player.x, px) && near(player.z, pz), id + " collision " + [px, pz]), assert.equal(player.supportId, "ground"), assert(near(player.y, campusGroundHeight(px, pz)) && Math.abs(player.y - sy) < 0.12), checks++;
   }
  }
  assert(near(x, player.x) && near(z, player.z) && near(y, player.y), id + " did not return");
 }
 t.diagnostic(checks + " collision-resolved steps, both tiers, standing and crouched.");
});
test("Fernhouse photo-facing tower retains paired glazed lights around the solid center pier on both storeys",()=>{
 const tmp=new T.Matrix4(), at=new T.Vector3(), qt=new T.Quaternion(), scale=new T.Vector3();
 for(const {scene} of versions){
  const root=scene.getObjectByName("Fernhouse · Block Z"), solids=root.children.find(c=>c.isInstancedMesh&&c.material.name.endsWith("porcelain / painted steel")), glass=root.children.find(c=>c.material.name.includes("opaque curtained glass"));
  assert(solids&&glass);
  function rows(mesh,predicate) {
   const result=[];
   for(let i=0;i<mesh.count;i++){mesh.getMatrixAt(i,tmp);tmp.decompose(at,qt,scale);if(predicate(at,scale))result.push(at.clone());}
   return result;
  }
  const face=5.64/2, center=-11.54/2+3.409/2;
  const piers=rows(solids,(v,s)=>near(v.x,center)&&v.z>face&&near(s.x,.196)&&s.y>2);
  assert.equal(piers.length,2);piers.sort((a,b)=>a.y-b.y);assert(near(piers[1].y-piers[0].y,3.06));
  for(const c of piers){
   const pair=rows(glass,(v,s)=>near(v.y,c.y)&&v.z>face&&Math.abs(v.x-center)<1.7&&s.x>1);
   assert.equal(pair.length,2);assert(pair[0].x<c.x&&pair[1].x>c.x);
   assert(c.z>pair[0].z&&c.z>pair[1].z,"cream pier must read in front of the curtain layer");
  }
 }
});
