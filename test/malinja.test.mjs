import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { installMalinja } from "../src/campus-packs/malinja.mjs";
import { MALINJA_ORIGIN, MALINJA_TURN, MALINJA_LANDING, MALINJA_WALKS, malinjaPoint, malinjaLocal, malinjaProfile, malinjaHeight, malinjaRise } from "../src/campus-packs/malinja-profile.mjs";
import { HOME_PITCH, HOME_COUNT, HOME_START, terracePad } from "../src/campus-packs/malinja-homes.mjs";
const close = (a, b, eps = 1e-7) => assert.ok(Math.abs(a - b) < eps, `${a} \u2260 ${b}`), baseY = -4.44149778400755, baseline = (x, z) => baseY + 0.043 * (x - MALINJA_ORIGIN[0]) + 0.02 * (z - MALINJA_ORIGIN[1]), grade = (x, z) => malinjaHeight(x, z, baseline(x, z), baseY);
function build(lite2 = !1, sprays = !0) {
 const scene = new T.Group(), after = new T.Group(), colliders = [], labels = []; if (sprays) {
  const map = new T.DataTexture(new Uint8Array([100, 190, 100, 255]), 1, 1); map.name = "Arrival \xB7 raintree sprays";
  const material = new T.MeshStandardMaterial({ map, vertexColors: !0, side: T.DoubleSide }); scene.add(new T.Mesh(new T.PlaneGeometry(), material));
 }
 const block = (x, z, w, d, yaw = 0) => colliders.push({ x, z, w, d, yaw });
 function sign(label, x, y, z, w, h, opts) { return labels.push(label), assert.ok([x, y, z, w, h, opts.yaw].every(Number.isFinite)), new T.Object3D(); }
 const result = installMalinja(T, { scene, after, block, sign, lite: lite2 }, { baseY, grade }); return scene.updateMatrixWorld(!0), after.updateMatrixWorld(!0), { ...result, colliders, labels };
}
const full = build(), lite = build(!0), simple = build(!0, !1);
function open(colliders, x, z, r = 0.31) {
 return !colliders.some((b) => {
  const c = Math.cos(b.yaw), s = Math.sin(b.yaw), u = x - b.x, v = z - b.z; return Math.hypot(Math.max(0, Math.abs(c * u - s * v) - b.w * 0.5), Math.max(0, Math.abs(s * u + c * v) - b.d * 0.5)) < r;
 });
}
test("Malinja: public wayfinding only, no residential details or network texture", () => {
 const { stats, labels, groups, zones } = full;
 assert.deepEqual(labels, ["TAMAN BUNGA RAYA", "AWAS", "KAWASAN PERUMAHAN", "KURANGKAN LAJU", "JALAN MALINJA 2"]), assert.equal(stats.homes, 30), assert.equal(stats.parked, 16), assert.equal(stats.barriers, full.colliders.length), assert.equal(stats.signs, labels.length), assert.equal(zones[0].status, "photo-exterior");
 const [x0, z0, x1, z1] = zones[0].bounds, [x, z] = MALINJA_LANDING.p; assert.ok(x >= x0 && x <= x1 && z >= z0 && z <= z1), assert.equal(z0, 144), assert.equal(z1, 196); for (const group of groups)
  assert.equal(group.userData.leaveUnchanged, !0), assert.equal(group.position.y, baseY), group.traverse((o) => { o.material?.map && assert.ok(o.material.map.isDataTexture); });
 assert.throws(() => installMalinja(T, { scene: new T.Group() }, { baseY: NaN }));
}), test("Malinja: invertible frame, bounded inflected rise, main street and exterior unaffected", () => {
 close(MALINJA_TURN, 0.736), assert.deepEqual(malinjaPoint(0, 0), MALINJA_ORIGIN); for (let s = -10; s <= 120; s += 0.5) for (let r = -25; r <= 25; r += 0.5) {
  const [x, z] = malinjaPoint(r, s), [u, v] = malinjaLocal(x, z); close(u, r), close(v, s); const p = malinjaProfile(x, z);
  p && assert.ok(p.weight >= 0 && p.weight <= 1), (s < 1 || s > 112 || Math.abs(r) > 20) && close(grade(x, z), baseline(x, z)), s > 5 && s < 100 && Math.abs(r) < 6.4 && close(grade(x, z), baseY + malinjaRise(s));
 }
 assert.equal(malinjaProfile(NaN, 152), null);
 for (const pos of [[-92.6, 134.24], [-105, 120], [-18.3, 53.1], [-123.4, 122.74], [0, 0], [-150, 76], [-36, -12]]) assert.equal(malinjaProfile(...pos), null);
 for (let s = 0; s < 112; s += 0.01) { const y = malinjaRise(s); assert.ok(y >= 0 && y <= 1.100001), assert.ok(Math.abs(y - malinjaRise(s + 0.01)) <= 401e-6); }
 close(malinjaRise(0), 0), close(malinjaRise(32.3), 0.72), close(malinjaRise(74.3), 1.1), close(malinjaRise(112), 0.93), close(grade(...MALINJA_LANDING.p), baseY + MALINJA_LANDING.groundOffset);
}), test("Malinja: both quality settings retain identical colliders, closed yards, open lane and footways", () => {
 const { colliders } = full; assert.deepEqual(colliders, lite.colliders), assert.deepEqual(colliders, simple.colliders), assert.equal(open(colliders, ...MALINJA_LANDING.p), !0);
 for (const b of colliders)
  assert.ok([b.x, b.z, b.w, b.d, b.yaw].every(Number.isFinite) && b.w > 0 && b.d > 0), assert.ok(!open(colliders, b.x, b.z));
 for (const side of [-1, 1]) for (let i = 0; i < HOME_COUNT; i++) {
  const s = HOME_START + (i + 0.5) * HOME_PITCH;
  for (const d of [-0.498, 0, 0.498]) for (const r of [6.6, 9, 13, 20.5]) assert.equal(open(colliders, ...malinjaPoint(side * r, s + d * HOME_PITCH)), !1);
  i < 5 && side < 0 && assert.ok(terracePad(side, i) > terracePad(-side, i));
 }
 let total = 0; for (const { name, points } of MALINJA_WALKS)
  for (const chain of [points, points.slice().reverse()]) for (let j = 1; j < chain.length; j++) {
   const [a, b] = chain[j - 1], [c, d] = chain[j], n = Math.ceil(Math.hypot(c - a, d - b) / 0.06); for (let i = 0; i <= n; i++) {
    const x = a + (c - a) * i / n, z = b + (d - b) * i / n;
    assert.ok(open(colliders, x, z), name + " blocked at " + [x, z]), assert.ok(x < 374.69 && x > -315.69 && z < 195.69 && z > -144.69), total++;
   }
  }
 assert.ok(total > 9600);
}), test("Malinja: triangle quality, finite normals and bins stay within mobile/desktop budgets", () => {
 let scanned = 0; for (const model of [full, lite, simple]) {
  const { stats } = model; let triangles = 0;
  assert.ok(stats.triangles < (model === full ? 48500 : 37e3), JSON.stringify(stats)), assert.ok(stats.drawables <= 15 && stats.bytes < (model === full ? 31e5 : 235e4));
  for (const group of model.groups) group.traverse((o) => {
   if (!o.isMesh) return; const geo = o.geometry, p = geo.attributes.position, v = geo.index.array; assert.ok(geo.boundingSphere.radius > 0 && Number.isFinite(geo.boundingSphere.radius));
   for (const attr of Object.values(geo.attributes)) assert.ok(attr.count === p.count && attr.array.every(Number.isFinite));
   for (const name of ["color", "normal"]) assert.ok(geo.attributes[name].normalized); const normals = geo.attributes.normal;
   for (let i = 0; i < normals.count; i++) close(Math.hypot(normals.getX(i), normals.getY(i), normals.getZ(i)), 1, 0.012); const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
   for (let i = 0; i < v.length; i += 3)
    a.fromBufferAttribute(p, v[i]), b.fromBufferAttribute(p, v[i + 1]), c.fromBufferAttribute(p, v[i + 2]), assert.ok(b.sub(a).cross(c.sub(a)).lengthSq() > 1e-16, o.name + " triangle " + i / 3), triangles++;
  }); assert.equal(triangles, stats.triangles), scanned += triangles;
 }
 assert.ok(scanned > 95e3);
}), test("Malinja: horizontal placement, actual road surface and camera headroom agree", () => {
 const ray = new T.Raycaster(); ray.ray.direction.set(0, -1, 0), ray.far = 2.08; for (const model of [full, lite]) for (const s of [10.15, 13.68, 20.8, 28.76, 45.76, 56.55, 64.85, 68.1])
  for (const r of [-5.65, -0.71, 0.71, 5.65]) {
   const [x, z] = malinjaPoint(r, s), h = grade(x, z), target = Math.abs(r) > 5 ? 0.16 : 0.072; ray.ray.origin.set(x, h + 2.02, z); const hit = ray.intersectObject(model.groups[0], !0)[0];
   assert.ok(hit, "missing support at " + [r, s]), assert.ok(hit.object.material.name.includes("paving"), "unexpected head obstruction at " + [r, s] + " " + hit.object.name), close(hit.point.y - h, target, 0.029);
  }
});
