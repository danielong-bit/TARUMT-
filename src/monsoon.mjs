import { sampleBreeze } from './foliage-wind.mjs';
import treeAtlas from "./assets/rain-tree.webp?inline";
import { gatePoint, gateCenter } from "./gate-alignment.mjs";
function reclaim(T, scene, wood, grade, lite, reduce, preloadedAtlas = null) {
 const fresh = new T.Group(), wild = new T.Group(); scene.add(fresh, wild); const wind = { value: new T.Vector2(0,0) }, era = { value: 0 }, rand = /* @__PURE__ */ (() => {
  let u = 63619; return () => (u = Math.imul(u, 1664525) + 1013904223 >>> 0) / 4294967296;
 })(), tau = 2 * Math.PI, cos = Math.cos, sin = Math.sin, at = (x, z) => gatePoint(x + gateCenter[0], z + gateCenter[1]), atlas = preloadedAtlas ? (() => { const tx = new T.Texture(preloadedAtlas); tx.needsUpdate = !0; return tx; })() : new T.TextureLoader().load(treeAtlas);
 atlas.colorSpace = T.SRGBColorSpace, atlas.anisotropy = 4;
 const branch = new T.PlaneGeometry(1, 1, 3, 2), leaf = new T.BufferGeometry(), blade = new T.BufferGeometry(), pos = branch.attributes.position;
 for (let i = 0; i < pos.count; i++) pos.setZ(i, 0.2 * pos.getX(i) ** 2 - 0.28 * pos.getY(i) ** 2); branch.computeVertexNormals();
 function geo(g, v, i) { return g.setAttribute("position", new T.Float32BufferAttribute(v, 3)), g.setIndex(i), g.computeVertexNormals(), g; }
 geo(leaf, [0, 0.48, 0, -0.24, 0.57, 0.06, -0.44, 0.22, 0, -0.36, -0.12, 0.02, 0, -0.61, 0.15, 0.36, -0.12, 0.02, 0.44, 0.22, 0, 0.24, 0.57, 0.06, 0, 0.04, 0.11], [0, 1, 8, 1, 2, 8, 2, 3, 8, 3, 4, 8, 4, 5, 8, 5, 6, 8, 6, 7, 8, 7, 0, 8]), geo(blade, [-0.33, 0, 0, 0.33, 0, 0, -0.49, 0.49, 0.165, 0.46, 0.5, 0.14, -0.22, 0.81, 0.49, 0.21, 0.8, 0.5, 0, 0.92, 0.88], [0, 1, 2, 1, 3, 2, 2, 3, 4, 3, 5, 4, 4, 5, 6]);
 const stem = new T.CylinderGeometry(0.75, 1, 1, 4, 1, !0), buckets = /* @__PURE__ */ new Map(), temp = new T.Object3D(), mats = /* @__PURE__ */ new Map(), tint = new T.Color();
 function put(g, x, y, z, w, h2, d, a, b, c, color, phase = 1) {
  const id = [phase, g.id, Math.floor((x + 32) / 60), Math.floor((z + 8) / 60)].join("/"); buckets.has(id) || buckets.set(id, { g, phase, m: [], rgb: [] }); const bin = buckets.get(id);
  temp.position.set(x, y, z), temp.rotation.set(b, a, c, "YXZ"), temp.scale.set(w, h2, d), temp.updateMatrix(), bin.m.push(...temp.matrix.elements), tint.set(color), bin.rgb.push(tint.r, tint.g, tint.b);
 }
 function shrub(x, y, z, h2, phase = 1, N = 4) {
  for (let b = 0; b < N; b++) {
   const angle = b * 2.38 + rand(), s = h2 * (0.65 + rand() * 0.49);
   put(branch, x + 0.15 * s * sin(angle), y + s * 0.36, z + 0.15 * s * cos(angle), 1.55 * s, s, s, angle, rand() * 0.82, rand() * 0.36 - 0.18, [12108172, 14142355, 16182459, 11189426][b % 4], phase);
  }
 }
 for (const [phase, x, y, z, r] of wood.crowns)
  for (let j = 0; j < (lite ? 4 : 8); j++) {
   const a = j * 2.4 + rand(), s = r * (2.6 + rand() * 2.7);
   put(branch, x + 0.9 * sin(a), y + 0.35 + (rand() - 0.5) * 2.1, z + 0.9 * cos(a), s * 1.8, s, s, a, 0.52 + rand() * 0.98, rand() * 0.6 - 0.3, [14803898, 15588275, 12568216, 15327141][j % 4], phase);
  }
 const greens = [5730869, 8822854, 9676862, 3561262, 5931309, 3365170, 8031537, 4348199];
 function curtain(x, y, z, h2, yaw = 0, n = 5) {
  for (let j = 0; j < n; j++) {
   const r = rand() - 0.5, l = h2 * (0.2 + 0.8 * rand()), u = x + cos(yaw) * r * 0.86, v = z - sin(yaw) * r * 0.86, a = rand() * tau; put(stem, u, y - l / 2, v, 9e-3, l, 9e-3, 0, 0, 0, 4868140);
   for (let t = 0; t < l; t += 0.127 + rand() * 0.102) {
    const s = (0.095 + rand() * 0.16) * (1.12 - t / l * 0.42), rot = a + t * 16.6;
    put(leaf, u + sin(rot) * s * 0.32, y - t, v + cos(rot) * s * 0.32, s, s * 1.3, s, rot, -0.06 - rand() * 0.65, rand() - 0.5, greens[rand() * 8 | 0]);
   }
  }
 }
 function tuft(x, y, z, R, phase = 1) {
  const n = lite ? 10 : 17; for (let i = 0; i < n; i++) {
   const a = i * 2.399 + rand() * 0.71, s = R * (0.32 + 0.63 * rand()), d = i / n;
   put(blade, x + sin(a) * d * s * 0.46, y - 0.032, z + cos(a) * d * s * 0.46, s * (0.048 + rand() * 0.176), s, s * 0.45, a, 0.02 + d * 0.61, 0.3 * rand() - 0.15, greens[(i + 2) % 8], phase);
  }
 }
 for (const [x, y, z] of wood.anchors) curtain(x, y, z, 1.2 + rand() * 2, 0, 3); for (let i = 0; i < 54; i++) {
  const a = i * tau / 54, [x, z] = at(10.16 * cos(a), 3.71 * sin(a)); if (i % 13 > 7 && rand() < 0.77) continue; const h2 = 0.58 + 2.75 * rand() ** 2;
  curtain(x, 6.61, z, h2, 0.559 + Math.PI / 2 - a, 4), shrub(x, 6.52, z, 0.28 + rand() * 0.74, 1, 3);
 }
 for (const d of [-1, 1]) {
  const [x, z] = at(d * 8.71, 1.57); curtain(x, 5.93, z, 5.9, 0.559, 7), shrub(x, 0.11, z, 1.44);
  for (let i = 0; i < 34; i++) { const [u, v] = at(d * (12.85 + rand() * 1.85), 1.6 + rand() * 8.9); shrub(u, 0.22, v, 0.62 + rand() * 0.72, 0, 3), shrub(u, 0.32, v, 1.4 + rand() * 1.91); }
  for (let i = 0; i < 126; i++) { const depth = 3 + rand() * 11, [x2, z2] = at(d * (10.83 + rand() * 2.2), depth); tuft(x2, 0.09, z2, 0.32 + rand() * 0.88); }
  for (let i = 0; i < 35; i++) {
   const z1 = 4.15 + rand() * 9.25, [x2, z2] = at(d * (0.12 + 2.18 * Math.sqrt(Math.max(0, 1 - ((z1 - 8.9) / 4.62) ** 2)) * rand()), z1); tuft(x2, 0.107, z2, 0.18 + rand() * 0.66);
  }
  const [a, b] = at(d * 1.79, 1.26); curtain(a, 5.27, b, 4.9, 0.559, 5);
 }
 for (let i = 0; i < 710; i++) {
  const a = rand() * tau, r = 3 + rand() * 12, [x, z] = at(cos(a) * r, 6 + sin(a) * r * 0.74), s = 0.045 + rand() * 0.14;
  put(leaf, x, 0.115 + rand() * 6e-3, z, s * 0.76, s, s * 0.45, rand() * tau, -1.48, 0, [12945730, 7953204, 10390082, 6639927][i % 4]);
 }
 const h = grade(0, 0); for (const d of [-1, 1]) {
  for (let z = -21; z <= 21; z += 6) {
   curtain(6.28 * d, h + 4.12, z, 3.88, 1.57, 10);
   for (let j = 0; j < 6; j++) { const x = d * (5.7 - rand() * 0.87), v = z + rand() * 1.45 - 0.72; tuft(x, h + 0.04, v, 0.7 + rand() * 0.9), shrub(x, h + 0.055, v, 0.67 + rand() * 0.53); }
  }
  for (let v = -18; v <= 18; v += 3) {
   curtain(d * 4.6, h + 4.26, v, 1.4 + rand() * 1.72, 1.57, 6); for (let j = 0; j < 9; j++) tuft(d * (3.34 + rand() * 1.09), h + 0.04, v + rand() * 2, 0.28 + rand() * 0.41);
  }
  for (let i = 0; i < 26; i++) {
   const t = i * 0.12 + rand() * 0.08, x = d * 4.28 * cos(t) + 8.23, z = 43.39 - (x - 8.23) * 0.251 + sin(t) * 0.58; tuft(x, grade(8.23, 43.39) + 0.57, z, 0.33 + rand() * 0.54, 0);
  }
 }
 for (const [x, z, H, a] of [[-46.25, 4.71, 3.05, 0], [-46.21, -3.39, 3.08, 0], [-48.68, 16.8, 2.42, 0], [-54.35, 18.42, 3.08, 0], [-56.49, 9.53, 3.14, 0], [-51.59, 4.96, 3.04, 0], [-40.99, 4.02, 3.86, 1.57], [-44.97, 14.05, 2.75, 1.57], [-44.97, 11.39, 2.75, 1.57]])
  curtain(x, H - 0.718, z, H * 0.91, a, 11), shrub(x, -0.713, z, 1.21), tuft(x, -0.715, z, 0.86);
 for (const [x, z] of [[-42.67, 8.97], [-43.23, 14.59], [-51.5, 4.96], [-54.48, -2.04], [-55.31, 17.41], [-46.21, -5.25], [-44.76, 15.91]])
  for (let i = 0; i < 9; i++) tuft(x + rand() * 0.95 - 0.49, -0.72, z + rand() * 0.92 - 0.43, 0.33 + rand() * 0.52);
 for (let i = 0; i < 50; i++) { const t = rand() * 10.62 - 5.31, x = 8.23 + t * 0.97, z = 43.39 - t * 0.244 - 0.09; shrub(x, grade(8.23, 43.39) + 0.45, z, 0.36 + rand() * 0.29, 0, 3); }
 const top = grade(0, 0) + 20.53; for (let i = 0; i < 51; i++) {
  const z = rand() * 27 - 13.5;
  shrub(20.3, top + 0.93, z, 1.03 + 1.51 * rand()), tuft(20.11, top, z, 0.33 + rand() * 0.77), i % 3 === 0 && curtain(20.16, top + 6.13, z, 2.45 + rand() * 2.83, 1.57, 6);
 }
 for (let i = 0; i < (lite ? 140 : 320); i++) {
  const t = rand() * tau, r = 4 + 12.82 * rand(), x = r * cos(t), z = r * sin(t) * 1.58; tuft(x, top, z, 0.31 + rand() * 0.71), i % 6 === 0 && shrub(x, top, z, 0.7 + rand() * 0.65);
 }
 for (const { g, phase, m, rgb } of buckets.values()) {
  const id = phase + ":" + g.id; if (!mats.has(id)) {
   const mat = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.83, map: g === branch ? atlas : null, alphaTest: g === branch ? 0.33 : 0 });
   mat.name = "Monsoon / " + id, mat.shadowSide = T.DoubleSide, mat.onBeforeCompile = (shader) => {
        shader.uniforms.uWind = wind, shader.uniforms.uEpoch = era, shader.vertexShader = `uniform vec2 uWind;
uniform float uEpoch;
` + shader.vertexShader.replace("#include <begin_vertex>", `
    #include <begin_vertex>
    // Neighbouring crowns share a travelling wave. Smaller leaves flutter faster.
    float sway=sin(dot(instanceMatrix[3].xz,vec2(.23,.13))+
      uWind.x*${g === branch ? "1.0" : g === blade ? "1.57" : "1.83"}+
      instanceMatrix[3].y*.19)*uWind.y;
    transformed.x += ${g === stem ? "0.0" : g === branch ? "0.015*(position.y+.5)" : g === blade ? "0.15*position.y*position.y" : "0.072*(.6-position.y)"}*sway;
    ${phase ? "transformed *= smoothstep(.12,.93,uEpoch);" : ""}`);
   }, mat.customProgramCacheKey = () => "monsoon-v9/" + id, mats.set(id, mat);
  }
  const obj = new T.InstancedMesh(g, mats.get(id), m.length / 16);
  obj.instanceMatrix.array.set(m), obj.instanceColor = new T.InstancedBufferAttribute(new Float32Array(rgb), 3), obj.computeBoundingSphere(), obj.receiveShadow = !0, obj.castShadow = g === branch || !lite && g === leaf, obj.name = "Monsoon / " + id, (phase ? wild : fresh).add(obj);
 }
 const tick=(year, t) => { era.value = year, sampleBreeze(wind.value,t,reduce), wild.visible = year > 0.12; };
 tick.groups=[fresh,wild];return tick;
}
export { reclaim };
