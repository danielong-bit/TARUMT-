import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import * as T from "three";
import { canInstallCumulus, hasCumulus, installCumulus, removeCumulus, weatherCells } from "../src/v7-cumulus.mjs";
import { installCampusHorizon } from "../src/horizon.mjs";
import { duskNearRoute } from "../src/campus-dusk.mjs";
const code = readFileSync(new URL("../src/main.mjs", import.meta.url), "utf8"), start = code.indexOf("const sky=new T.Mesh"), slice = code.slice(start, code.indexOf("sky.renderOrder", start)), raw = slice.split("fragmentShader:`")[1].split("`")[0], changes = code.slice(code.indexOf("sky.material.fragmentShader=sky.material.fragmentShader"), code.indexOf("const updateHorizon=")), pairs = Array.from(changes.matchAll(/\.replace\('([^']*)', *'([^']*)'\)/g), (m) => m.slice(1)), shader = pairs.reduce((s, [k, v]) => s.replace(k, v), raw);
function fixture(terrain = !0) {
 const m = new T.ShaderMaterial({ fragmentShader: shader, uniforms: { dusk: { value: 0 }, sun: { value: new T.Vector3(-74, 54, 23).normalize() } } }); return terrain && installCampusHorizon(T, m), m;
}
test("Seeded weather is local, reproducible, 256 KiB and entirely below the discard plane", () => {
 const { data, width, height } = weatherCells();
 assert.deepEqual([width, height, data.byteLength], [256, 256, 262144]), assert.equal(createHash("sha256").update(data).digest("hex"), "4c281a7672a6206271d139861e38370b434055cd36633d456e3e520ec02ed6a1"), assert.deepEqual(weatherCells().data, data), assert.notDeepEqual(weatherCells(47).data, data);
 let filled = 0, max = 0; for (let i = 0; i < data.length; i += 4) {
  const n = data[i + 3] / 255 - 0.5, high = data[i] / 255 + 0.026 * n, low = data[i + 1] / 255 + 9e-3 * n; high > low && filled++, max = Math.max(max, high);
 }
 assert.ok(max < 0.55 && max > 0.4), assert.ok(filled > width * height * 0.32 && filled < width * height * 0.45);
}), test("No change if disabled, reduced motion, lite/touch, no float film, no DEM or shader anchor changed", () => {
 for (const opts of [{}, { enabled: !0 }, { enabled: !1, film: !0 }, { enabled: !0, film: !0, lite: !0 }, { enabled: !0, film: !0, reduce: !0 }, { enabled: !0, film: !1 }, { enabled: !0, film: !0, terrain: !1 }, { enabled: !0, film: !0, incompatible: !0 }]) {
  const m = fixture(opts.terrain !== !1); opts.incompatible && (m.fragmentShader = m.fragmentShader.replace("cloud*.76", "cloud*.8"));
  const src = m.fragmentShader, version = m.version, uniforms = { ...m.uniforms }; let allocs = 0;
  class Tracking extends T.DataTexture { constructor(...a) { super(...a), allocs++; } }
  assert.equal(installCumulus({ DataTexture: Tracking }, m, opts), !1), assert.equal(allocs, 0), assert.equal(m.fragmentShader, src), assert.equal(m.version, version), assert.deepEqual(m.uniforms, uniforms), m.dispose();
 }
}), test("Installed stage changes only the cloud block; the original sun, DEM, tone map and local dusk controls survive", () => {
 const m = fixture(), s = m.fragmentShader, prior = { ...m.uniforms }, ver = m.version;
 assert.equal(pairs.length, 3), assert.ok(installCumulus(T, m, { enabled: !0, film: !0 })), assert.equal(m.version, ver + 1); const split = "float s=max(0.,dot(d,sun));";
 assert.equal(m.fragmentShader.slice(m.fragmentShader.indexOf(split)), s.slice(s.indexOf(split))), assert.ok(m.fragmentShader.includes(s.slice(0, s.indexOf("vec2 p=d.xz/"))));
 for (const [k, u] of Object.entries(prior)) assert.equal(m.uniforms[k], u);
 assert.equal(duskNearRoute(1, 10), 1), assert.equal(duskNearRoute(-44, -91), 0), m.userData.campusHorizon(0.6), assert.equal(m.uniforms.uEarthWeather.value, 0.6), assert.match(m.fragmentShader, /for\(int j=0;j<6;j\+\+\)/), assert.equal(m.fragmentShader.match(/textureLod\(uV7Cumulus/g)?.length, 5), assert.match(m.fragmentShader, /d\.y>\.53&&j>=4/), assert.doesNotMatch(m.fragmentShader, /sin\(time|gl_FragCoord|texture3D/);
 const grid = m.uniforms.uV7Cumulus.value;
 assert.ok(grid.isDataTexture), assert.equal(grid.generateMipmaps, !1), assert.equal(grid.colorSpace, T.NoColorSpace), assert.equal(grid.wrapS, T.RepeatWrapping), assert.equal(grid.wrapT, T.RepeatWrapping), assert.equal(grid.minFilter, T.LinearFilter), assert.equal(grid.magFilter, T.LinearFilter), assert.ok(installCumulus(T, m, { enabled: !0, film: !0 })), assert.equal(m.version, ver + 1), assert.equal(grid, m.uniforms.uV7Cumulus.value);
 const releases = [];
 grid.addEventListener("dispose", () => releases.push("cloud")), prior.uEarthBands.value.addEventListener("dispose", () => releases.push("terrain")), m.dispose(), assert.deepEqual(releases, ["terrain", "cloud"]);
}); const on = { enabled: !0, film: !0 }; test("Capability is read-only and bypasses unavailable paths, incompatible materials and occupied slots", () => {
 const m = fixture(), src = m.fragmentShader, v = m.version, u = m.uniforms; let allocs = 0;
 class Tracker extends T.DataTexture { constructor(...args) { super(...args), allocs++; } }
 for (const opts of [{}, { lite: !0, film: !0 }, { reduce: !0, film: !0 }, { film: !1 }])
  assert.equal(canInstallCumulus(T, m, opts), !1);
 assert.equal(hasCumulus(m), !1), assert.equal(canInstallCumulus({ DataTexture: Tracker }, m, { film: !0 }), !0), assert.equal(allocs, 0), assert.equal(m.fragmentShader, src), assert.equal(m.version, v), assert.equal(m.uniforms, u);
 const foreign = { value: "not ours" };
 u.uV7Cumulus = foreign, assert.equal(canInstallCumulus(T, m, on), !1), assert.equal(installCumulus(T, m, on), !1), assert.equal(removeCumulus(m), !1), assert.equal(u.uV7Cumulus, foreign), delete u.uV7Cumulus, Object.preventExtensions(u), assert.equal(canInstallCumulus(T, m, on), !1), assert.equal(canInstallCumulus(T, null, on), !1), assert.equal(canInstallCumulus(null, m, on), !1), m.dispose();
}), test("Repeated off/on cycles restore exact shader and live uniform identities, and retire one texture per activation", () => {
 const m = fixture(), id = m.uuid, src = m.fragmentShader, dict = m.uniforms, bindings = { ...dict }, v = m.version, signatures = /* @__PURE__ */ new Set([src]), textures = /* @__PURE__ */ new Set();
 let cloudDisposals = 0, ridgeDisposals = 0; dict.uEarthBands.value.addEventListener("dispose", () => ridgeDisposals++); for (let i = 0; i < 12; i++) {
  assert.equal(removeCumulus(m), !1), assert.equal(canInstallCumulus(T, m, on), !0), assert.equal(installCumulus(T, m, on), !0), assert.equal(hasCumulus(m), !0), assert.equal(canInstallCumulus(T, m, on), !0), assert.equal(installCumulus(T, m, on), !0), assert.equal(m.version, v + 2 * i + 1);
  const grid = dict.uV7Cumulus.value;
  assert.ok(!textures.has(grid)), textures.add(grid), signatures.add(m.fragmentShader), grid.addEventListener("dispose", () => cloudDisposals++), dict.dusk.value = (i + 1) / 12, m.userData.campusHorizon(i / 12), assert.equal(removeCumulus(m), !0), assert.equal(hasCumulus(m), !1), assert.equal(removeCumulus(m), !1), assert.equal(m.version, v + 2 * i + 2), assert.equal(m.uuid, id), assert.equal(m.fragmentShader, src), assert.equal(m.uniforms, dict), assert.deepEqual(Object.keys(dict), Object.keys(bindings));
  for (const [k, u] of Object.entries(bindings)) assert.equal(dict[k], u);
  assert.equal(dict.dusk.value, (i + 1) / 12), assert.equal(dict.uEarthWeather.value, i / 12), assert.equal(cloudDisposals, i + 1), assert.equal(ridgeDisposals, 0);
 }
 assert.equal(signatures.size, 2), assert.equal(textures.size, 12), m.dispose(), assert.equal(ridgeDisposals, 1), assert.equal(cloudDisposals, 12);
}), test("Material disposal also releases once; independent sky materials do not share weather lifetime", () => {
 const a = fixture(), b = fixture(); assert.equal(installCumulus(T, a, on), !0), assert.equal(installCumulus(T, b, on), !0);
 const grids = [a, b].map((m) => m.uniforms.uV7Cumulus.value), disposed = [0, 0];
 assert.notEqual(grids[0], grids[1]), grids.forEach((g, i) => g.addEventListener("dispose", () => disposed[i]++)), a.dispose(), assert.equal(hasCumulus(a), !1), assert.equal(removeCumulus(a), !1), assert.equal(hasCumulus(b), !0), assert.deepEqual(disposed, [1, 0]), removeCumulus(b), b.dispose(), assert.deepEqual(disposed, [1, 1]);
});
