import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { prepareCampusRoads } from "../src/refine-road.mjs";
import { gradeLegacyScene } from "../src/grade-scene.mjs";
import { campusProfile, worldV7, terrainAvailable } from "../src/campus-height.mjs";
import { installCampusRoads } from "../src/campus-packs/campus-roads.mjs";
function cells(size = 8) {
 const root = new T.Group();
 function make(label, points, tint) {
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(points.flatMap(([x, z]) => [x, tint * 0.125, z]), 3)), g.setAttribute("uv", new T.Float32BufferAttribute(points.flatMap(([x, z]) => [x + tint, z - tint]), 2)), g.setAttribute("color", new T.Float32BufferAttribute(points.flatMap(([x, z]) => [tint, x / size, z / size]), 3)), g.setIndex([0, 1, 2]);
  const o = new T.Mesh(g); return o.name = "Campus streets / " + label, root.add(o), o;
 }
 const p = [[0, 0], [0, size], [size, size]], q = [[size, size], [size, 0], [0, 0]], a = make("0:0:0", p, 1), b = make("1:0:0", q, 0), post = make("1:1:1", p, 1); return { root, a, b, post };
}
function seam(g) {
 const { position: p } = g.attributes, I = g.index.array, lines = []; for (let i = 0; i < I.length; i += 3)
  for (let e = 0; e < 3; e++) { const a = I[i + e], b = I[i + (e + 1) % 3]; p.getX(a) === p.getZ(a) && p.getX(b) === p.getZ(b) && lines.push([p.getX(a), p.getX(b)].sort((x, y) => x - y)); }
 return lines.sort((a, b) => a[0] - b[0]);
}
test("adaptive road split matches a shared edge even when only one adjacent face is curved", () => {
 const { root, a, b, post } = cells(), stats = {}, out = prepareCampusRoads(T, { roots: [root], grade: (x, z) => 0.05 * Math.max(0, z - x) * x * (8 - z), maxSpan: 16, lite: !0, stats });
 assert.equal(stats.capped, !1), assert.equal(out.has(post), !1), assert.ok(out.has(a) && out.has(b)), assert.deepEqual(seam(out.get(a)), seam(out.get(b))), assert.ok(seam(out.get(a)).length > 1, "shared diagonal must actually be split"), assert.ok(out.get(a).index.count > out.get(b).index.count, "flat side should stay sparse");
 for (const [obj, tint] of [[a, 1], [b, 0]]) {
  assert.equal(obj.geometry.attributes.position.count, 3), assert.equal(obj.geometry.index.count, 3); const g = out.get(obj), I = g.index.array, { position: p, color: c, uv: u } = g.attributes;
  let sum = 0; for (let i = 0; i < p.count; i++)
   assert.deepEqual([p.getY(i), u.getX(i), u.getY(i), c.getX(i), c.getY(i), c.getZ(i)], [tint * 0.125, p.getX(i) + tint, p.getZ(i) - tint, tint, p.getX(i) / 8, p.getZ(i) / 8]);
  for (let k = 0; k < I.length; k += 3) {
   const i = I[k], j = I[k + 1], l = I[k + 2], area = (p.getX(j) - p.getX(i)) * (p.getZ(l) - p.getZ(i)) - (p.getX(l) - p.getX(i)) * (p.getZ(j) - p.getZ(i));
   assert.ok(area < 0, "inverted or collapsed child"), sum += area;
  }
  assert.equal(sum, -64);
 }
}), test("linear profile under span limit needs no refinement; reject non-finite grading", () => {
 const { root } = cells();
 assert.equal(prepareCampusRoads(T, { roots: [root], grade: (x, z) => x * 0.2 - z * 0.1, maxSpan: 16 }).size, 0), assert.throws(() => prepareCampusRoads(T, { roots: [root], grade: () => NaN }), /Non-finite/);
}), test("lite budget stops before the whole next round, never halfway through a shared border", () => {
 const { root, a, b } = cells(128), stats = {}, out = prepareCampusRoads(T, { roots: [root], grade: () => 0, maxSpan: 0.15, minSpan: 0.02, lite: !0, stats });
 assert.equal(stats.capped, !0), assert.ok(stats.rounds >= 3), assert.ok(stats.addedFaces <= 37e3 && stats.extraBytes <= 185e4); const ea = seam(out.get(a)), eb = seam(out.get(b));
 assert.deepEqual(ea, eb), assert.ok(ea.length > 1), assert.equal(ea[0][0], 0), assert.equal(ea.at(-1)[1], 128), assert.ok(ea.every((x, i) => i === 0 || x[0] === ea[i - 1][1]));
}); const probes = [[1 / 3, 1 / 3], [0.5, 0], [0, 0.5], [0.5, 0.5], [0.25, 0.25], [0.25, 0.5], [0.5, 0.25], [0.75, 0.125], [0.125, 0.75], [0.125, 0.125]]; for (const lite of [!0, !1])
 test("actual " + (lite ? "lite" : "full") + " campus road mesh follows gameplay grade without new cells or excessive buffers", (t) => {
  assert.equal(terrainAvailable, !0);
  const scene = new T.Group(), after = new T.Group(), present = new T.Group(), roots = [scene, present, after], { stats: base } = installCampusRoads(T, { scene, present, after, lite, highRelief: !0, block: () => {
  } }, { recurveMalinja: !0, arcade: !0 }), { roads } = gradeLegacyScene(T, { roots, grade: campusProfile, lite, makeGround: !1 });
  assert.equal(roads.capped, !1), assert.ok(roads.rounds > 0), assert.ok(roads.addedFaces > 0); const all = roots.flatMap((r) => r.children); assert.equal(all.length, base.drawables);
  let bytes = 0, faces = 0, samples = 0, otherSamples = 0, peak = 0, otherPeak = 0, invalid = 0, inverted = 0, collapsed = 0, worst = null, otherWorst = null; for (const o of all) {
   const g = o.geometry, I = g.index.array, v = g.attributes.position;
   if (bytes += I.byteLength + Object.values(g.attributes).reduce((n, a) => n + a.array.byteLength, 0), faces += I.length / 3, !o.name.endsWith(":0")) continue;
   for (const a of Object.values(g.attributes)) a.array.every(Number.isFinite) || invalid++; const h = Float64Array.from({ length: v.count }, (_, i) => campusProfile(v.getX(i), v.getZ(i)));
   for (let k = 0; k < I.length; k += 3) {
    const i = I[k], j = I[k + 1], l = I[k + 2], ax = v.getX(i), az = v.getZ(i), ay = v.getY(i), bx = v.getX(j), bz = v.getZ(j), by = v.getY(j), cx = v.getX(l), cz = v.getZ(l), cy = v.getY(l), norX = (by - ay) * (cz - az) - (bz - az) * (cy - ay), norY = (bz - az) * (cx - ax) - (bx - ax) * (cz - az), norZ = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    norX * norX + norY * norY + norZ * norZ < 1e-18 && collapsed++;
    const datum = ay - h[i], bed = (Math.abs(datum - 0.066) < 1e-4 || Math.abs(datum - 0.055) < 1e-4) && Math.abs(by - h[j] - datum) < 1e-4 && Math.abs(cy - h[l] - datum) < 1e-4;
    bed && norY <= 0 && inverted++; for (const [A, B] of probes) {
     const C = 1 - A - B, x = ax * A + bx * B + cx * C, z = az * A + bz * B + cz * C; if (x < worldV7.left || x > worldV7.right || z < worldV7.near || z > worldV7.far) continue;
     const dy = Math.abs((bed ? ay * A + by * B + cy * C - datum : h[i] * A + h[j] * B + h[l] * C) - campusProfile(x, z));
     bed ? (samples++, dy > peak && (peak = dy, worst = { x, z })) : (otherSamples++, dy > otherPeak && (otherPeak = dy, otherWorst = { x, z, datum }));
    }
   }
  }
  const details = { lite, drawables: all.length, faces, bytes, extraBytes: roads.extraBytes, rounds: roads.rounds, samples, peak, worst, otherSamples, otherPeak, otherWorst, collapsed, inverted, invalid };
  t.diagnostic(JSON.stringify(details)), assert.equal(bytes - base.bytes, roads.extraBytes), assert.equal(faces - base.triangles, roads.addedFaces), assert.ok(bytes < 8e6 && faces < (lite ? 1e5 : 115e3)), assert.equal(invalid + inverted + collapsed, 0), assert.ok(samples > 5e4 && otherSamples > 5e4), assert.ok(peak < 0.05 && otherPeak < 0.05);
 });

test("loading yields mid-refinement and reuses exact road heights",async()=>{
 const {gradeStages}=await import("../src/grade-scene.mjs");
 const {root,a,b,post}=cells(64);
 root.remove(post);
 root.position.set(3,0,-2);
 let calls=0,pauses=0,previous=0;
 const grade=(x,z)=>{calls++;return .125*x-.25*z;};
 const stages=gradeStages(T,{roots:[root],grade,makeGround:false});
 let step;
 while(!(step=stages.next()).done){
  if(calls>previous)pauses++;
  previous=calls;
 }
 assert(pauses>2);
 assert.equal(calls,step.value.roads.samples);
 for(const mesh of [a,b]){
  const p=mesh.geometry.attributes.position;
  for(let i=0;i<p.count;i++){
   const y=(mesh===a?.125:0)+grade(p.getX(i)+3,p.getZ(i)-2);
   assert.equal(p.getY(i),Math.fround(y));
  }
 }
});
