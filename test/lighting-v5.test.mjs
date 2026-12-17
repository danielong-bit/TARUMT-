import { gatePoint } from "../src/gate-alignment.mjs";
import * as T from "three";
import assert from "node:assert/strict";
import test from "node:test";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { createSpatialFill } from "../src/lighting-v5.mjs";
import { isReceiver } from "../lighting/surface-receivers.mjs";
import { bayuPaving } from "../src/campus-materials.mjs";
import data from "../lighting/surface-data.mjs";
const report = JSON.parse(readFileSync(new URL("../lighting/surface-report.json", import.meta.url))), grid = JSON.parse(readFileSync(new URL("../src/irradiance.json", import.meta.url))), sha = (b) => createHash("sha256").update(b).digest("hex"), rgba = Buffer.from(data.rgba, "base64"), lobes = Buffer.from(data.lobes, "base64"), chartCount = data.charts.reduce((n, c) => n + c.size[0] * c.size[1], 0), bayuDatum = data.charts[1].floor ?? 0, { candidateCount, active, blocked } = report.directional, cube = (era, probe, lobe) => lobes.subarray(((era * candidateCount + probe) * 6 + lobe) * 4, ((era * candidateCount + probe) * 6 + lobe + 1) * 4);
test("V5: bake record, atlas hashes, 768 paths per texel/lobe, nonzero energy to diffuse depth five", () => {
 assert.equal(report.spp, 768), assert.equal(report.maxDiffuseBounces, 5), assert.equal(sha(rgba), report.atlas.sha256), assert.equal(sha(lobes), report.directional.atlas.sha256), assert.deepEqual(data.charts, report.charts), assert.deepEqual(data.volumes, report.directional.volumes), assert.equal(data.scale, report.atlas.scale), assert.equal(data.dirScale, report.directional.atlas.scale), assert.equal(rgba.length, chartCount * 4 * 2), assert.equal(lobes.length, candidateCount * 6 * 4 * 2), assert(active > 0.8 * candidateCount && active < candidateCount), assert.equal(active + blocked.length, candidateCount);
 for (const t of ["present", "after"]) {
  const f = report.stats[t], v = report.directional.stats[t];
  assert.equal(f.texels, chartCount), assert.equal(v.texels, active * 6), assert.equal(v.probes, active), assert(f.floorY[0] < 0 && f.floorY[1] > Math.max(0.18, bayuDatum) && f.floorY[1] < bayuDatum + 0.35);
  for (const r of [f, v])
   assert.equal(r.paths, r.texels * 768), assert.equal(r.pathsByDepth[0], r.paths), assert.equal(r.pathsByDepth.length, 6), assert.equal(r.meanLuminanceByDepth.length, 6), assert(r.pathsByDepth.every((v2, i, a) => v2 > 0 && (!i || v2 <= a[i - 1]))), assert(r.meanLuminanceByDepth.every((v2) => v2 > 0 && Number.isFinite(v2))), assert(r.triangles > 1e5 && r.shadowRays > 0), assert.equal(r.lamps, t === "present" ? 3 : 2), assert(r.meanIndirectLampLuminance > 0);
 }
}), test("V5: actual gate and terrazzo receivers; roof, open sky and interior lamps yield distinct spatial values", () => {
 assert(isReceiver({ name: "gate asphalt" })), assert(isReceiver({ name: "Gate 1 terracotta setts" })), assert(isReceiver(bayuPaving(T))); const cell = (era, chart, x, z) => {
  const { size: [w, h], bounds: [x0, z0, x1, z1] } = data.charts[chart], i = Math.floor((x - x0) * w / (x1 - x0)), j = Math.floor((z - z0) * h / (z1 - z0)), offset = chart ? data.charts[0].size[0] * data.charts[0].size[1] : 0, k = (era * chartCount + offset + j * w + i) * 4;
  return rgba.subarray(k, k + 4);
 }; for (const t of [0, 1]) {
  const open = cell(t, 0, ...gatePoint(-23, 66)), covered = cell(t, 0, ...gatePoint(-23, 53)), interior = cell(t, 1, 0, 18), edge = cell(t, 1, 0, data.charts[1].bounds[3] - 1);
  assert(open[3] > covered[3] + 50), assert(open[1] > covered[1]), assert(edge[3] > interior[3] + 10), assert(interior[0] > interior[2] + 3), assert(edge[2] >= edge[0]);
 }
 assert(cell(0, 1, 0, 18)[0] > cell(1, 1, 0, 18)[0]), assert(cell(0, 0, ...gatePoint(-23, 66))[1] > cell(1, 0, ...gatePoint(-23, 66))[1]);
}), test("V5: both timelines, six heights, six signed axes and rejected interior samples survive texture packing", () => {
 const group = new T.Group(), g = new T.BoxGeometry(), floor = new T.MeshStandardMaterial({ name: "gate asphalt" }), wall = new T.MeshStandardMaterial(), far = new T.MeshStandardMaterial(), old = [floor, wall, far].map((m) => [m.onBeforeCompile, m.customProgramCacheKey()]), mesh = new T.InstancedMesh(g, wall, 2);
 mesh.setMatrixAt(0, new T.Matrix4().makeTranslation(-18, 2, 55)), mesh.setMatrixAt(1, new T.Matrix4().makeTranslation(5, 2, 13)); const distant = new T.Mesh(g, far);
 distant.position.set(88, 5, 99), group.add(mesh, new T.Mesh(g, floor), distant); const fill = createSpatialFill(T, group, grid, 0.41);
 assert.equal(fill.materialCount, 3), assert.equal(fill.surfaceMaterialCount, 1), assert.equal(fill.volumeMaterialCount, 1);
 const shader = (m) => { const v2 = { fragmentShader: T.ShaderLib.standard.fragmentShader, uniforms: {} }; return m.onBeforeCompile(v2), v2; }, [f, v, r] = [floor, wall, far].map(shader);
 assert(f.fragmentShader.includes("walkFill + walkLight.rgb")), assert(v.fragmentShader.includes("walkDirectional(walkCell,walkN,uCourtyardBlend)")), assert(!r.uniforms.uWalkVolume && !r.uniforms.uWalkLightmap && r.uniforms.uCourtyardProbes);
 const tex = v.uniforms.uWalkVolume.value, light = f.uniforms.uWalkLightmap.value;
 assert(tex.isData3DTexture && tex.magFilter === T.LinearFilter && tex.minFilter === T.LinearFilter), assert(light.isDataTexture && light.magFilter === T.LinearFilter && !light.flipY);
 const skip = new Set(blocked), { width: w, height: h, data: payload } = tex.image; let directional = 0, heightVaries = 0, alive = 0; for (let era = 0; era < 2; era++) {
  let probe = 0, src = era * chartCount * 4, row = era * light.image.height / 2; for (const { size: [nx, nz] } of data.charts)
   for (let z = 0; z < nz; z++, row++) {
    const at = light.image.width * row * 4; assert(Buffer.from(light.image.data.subarray(at, at + nx * 4)).equals(rgba.subarray(src, src + nx * 4))), src += nx * 4;
   }
  for (let s = 0; s < 2; s++) {
   const [nx, ny, nz] = data.volumes[s].size; assert.equal(ny, 6); for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++, probe++) {
    for (let a = 0; a < 6; a++) {
     const yy = y + ny * ((era * 2 + s) * 6 + a), j = 4 * (x + w * (yy + h * z)), q = cube(era, probe, a); assert.equal(q[3], skip.has(probe) ? 0 : 255);
     for (let i = 0; i < 4; i++) assert.equal(payload[j + i], q[i]);
    }
    if (skip.has(probe)) continue; alive++; const up = cube(era, probe, 2)[1], down = cube(era, probe, 3)[1];
    Math.abs(up - down) > 2 && directional++, y > 0 && !skip.has(probe - nx) && Math.abs(up - cube(era, probe - nx, 2)[1]) > 1 && heightVaries++;
   }
  }
  assert.equal(probe, candidateCount);
 }
 assert(directional > alive * 0.2), assert(heightVaries > alive * 0.07), fill.update(0.57), assert.equal(v.uniforms.uCourtyardBlend.value, 0.57), assert.equal(v.uniforms.uCourtyardBlend, f.uniforms.uCourtyardBlend);
 let disposed = 0; for (const t of [tex, light]) t.addEventListener("dispose", () => disposed++); fill.dispose(), assert.equal(disposed, 2); for (const [i, m] of [floor, wall, far].entries())
  assert.equal(m.onBeforeCompile, old[i][0]), assert.equal(m.customProgramCacheKey(), old[i][1]);
}), test("Gate 1 new terracotta stripes stay in the finished diffuse floor chart", () => {
 const { size: [w, h], bounds: [x0, z0, x1, z1] } = data.charts[0], alpha = (x, z, era) => {
  const i = Math.floor((x - x0) * w / (x1 - x0)), j = Math.floor((z - z0) * h / (z1 - z0)); return rgba[(era * chartCount + j * w + i) * 4 + 3];
 }; for (const era of [0, 1]) for (const x of [-24.2, -23, -14.5])
  assert(alpha(...gatePoint(x, 66), era) > 160, "open-sky stripe failed to receive baked light"), assert(alpha(...gatePoint(x, 66), era) > alpha(...gatePoint(x, 53), era) + 50, "roof and open drive should remain distinct");
});
