const { sin, cos, PI, pow } = Math;
function botany(T, parent, name) {
 const pos = [], rgb = [], colour = new T.Color(), face = (a, b, c, tone, k, l = k, m = k) => {
  pos.push(...a, ...b, ...c), colour.set(tone); for (const f of [k, l, m]) rgb.push(colour.r * f, colour.g * f, colour.b * f);
 };
 function leaf(x, y, z, a, L, W, H, droop, tone, k, steps) {
  const c = cos(a), s = sin(a), f = (t, j) => {
   const d = L * t, side = j * W * pow(Math.max(0, sin(PI * t)), 0.67) * (0.91 + 0.22 * t), bend = 0.127 * H * sin(t * 5.1 + a) * t + 0.52 * side * t * sin(1.3 * a + t);
   return [x + d * c - (side + bend) * s, y + H * t - droop * t * t - Math.abs(side) * 0.29, z + d * s + (side + bend) * c];
  }; for (let i = 0; i < steps; i++) {
   const t = i / steps, v = (i + 1) / steps, gain = (0.42 + 0.58 * v) * k, light = k * (0.39 + t * 0.52), b = f(t, 0), e = f(v, 0); for (const j of [-1, 1]) {
    const rim = f(t, j), lip = f(v, j), edge = j === 1 ? 0.69 : 0.87;
    i > 0 && face(b, rim, e, tone, light, light * edge, gain), i + 1 < steps && face(e, rim, lip, tone, gain, light * edge, gain * edge);
   }
  }
 }
 function flush() {
  if (!pos.length) return; const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)), g.setAttribute("color", new T.Float32BufferAttribute(rgb, 3)), g.computeVertexNormals(), g.computeBoundingSphere();
  const m = new T.MeshStandardMaterial({ name, vertexColors: !0, roughness: 0.73, side: T.DoubleSide }); m.emissive.set(1383181), m.emissiveIntensity = 0.075; const q = new T.Mesh(g, m);
  q.name = name, q.receiveShadow = !0, parent.add(q);
 }
 return { leaf, face, flush };
}
function bayuPlanting(T, ctx) {
 const { root, growth, C, put, material, api, info, shade, rng, rod, connect, wild, panel } = ctx, lite = !!api.lite, steady = botany(T, root, "Bayu \xB7 arcade planting"), late = botany(T, growth, "Bayu \xB7 post-monsoon runners"), pot = new T.CylinderGeometry(0.502, 0.388, 1, lite ? 12 : 21), rim = new T.CylinderGeometry(0.5, 0.5, 1, lite ? 12 : 21), greens = [6913602, 6650165, 5795634, 7307830, 4744239, 7967800, 4089672], dark = [4282674, 4941101, 6782774, 6386737, 4084261, 5139773], pots = [
  [4.78, 20.07, 1.06], [-4.65, 20.1, 1.04], [5.42, 7.49, 0.82], [-4.52, -20.14, 0.97], [4.68, -20.07, 1.04], [-5.43, -7.65, 0.88], [5.39, -7.38, 0.77], [-16.19, 5.14, 0.9], [16.15, -5.03, 0.91]
 ]; info.pots = pots.length; for (const [x, z, s] of pots) {
  const w = 0.812 * s, h = 0.721 * s;
  put(pot, x, 0.043 + h * 0.5, z, w, h, w, 9399895), put(rim, x, 0.043 + h - 0.028, z, w + 0.026, 0.072, w + 0.026, 11702896), put(rim, x, 0.043 + h + 0.012, z, w - 0.071, 0.014, w - 0.071, 5129773), put(rim, x, 0.043 + 0.056, z, w * 0.814, 0.096, w * 0.814, 5852737), shade(x, z, 1.765 * s, 1.692 * s), api.block(x, z, w, w);
  for (let k = 0; k < (lite ? 12 : 23); k++) {
   const a = k * 2.39996 + (x + z) * 0.13, f = k / (lite ? 12 : 23), L = s * (0.21 + 0.68 * f + rng() * 0.139), H = s * (1.6 - 0.82 * f + 0.4 * rng()), W = L * (0.128 + rng() * 0.092);
   steady.leaf(x + 0.069 * cos(a), h + 0.061, z + 0.063 * sin(a), a, L, W, H, H * (0.243 + 0.69 * f), greens[k % greens.length], 0.86 + 0.44 * rng(), lite ? 3 : 5);
  }
  for (let n = 0; n < (lite ? 6 : 10); n++) {
   const a = rng() * 2 * PI; late.leaf(x, h + 0.062, z, a, 1.25 * s, 0.105 * s, 0.87 * s, 1.57 * s, dark[n % dark.length], 0.7 + rng() * 0.24, lite ? 3 : 5);
  }
 }
 const tufts = [
  [-3.31, 14.37], [-3.86, 11.97], [3.33, 12.2], [3.53, 17.72], [3.45, 5.43], [-3.38, 5.96], [3.55, -14.7], [-3.61, -18.8], [-4.7, -7.9], [3.35, -6.19], [5.1, -8.18], [4.04, 18.43], [5.38, 25.79],
  [-6.06, 26.76], [-5.98, 33.61], [-6.46, 13.59], [5.32, -20.17], [3.38, -10.59], [-20.96, 27.37], [-21.93, 29.81], [-18.96, 7.38], [18.63, 6.14], [14.22, -8.235], [-15.25, -8.51], [6.07, 35.1],
  [-7.83, 25.2]
 ]; info.tufts = tufts.length; for (const [x, z] of tufts) {
  const s = 0.45 + rng() * 0.68; for (let k = 0; k < (lite ? 7 : 16); k++) {
   const a = k * 2.39996, x0 = x + 0.47 * (rng() - 0.5), z0 = z + 0.47 * (rng() - 0.5), h = (0.21 + rng() * 0.52) * s, long = (0.24 + rng() * 0.5) * s, safe = Math.max(0.095, (Math.abs(x0) - 2.915) / Math.max(0.01, -Math.sign(x0) * cos(a)));
   late.leaf(x0, 0.044, z0, a, Math.min(long, safe), 0.028 + rng() * 0.091, h * 1.36, h * 0.84, dark[k % dark.length], 0.82 + rng() * 0.4, lite ? 3 : 4);
  }
  for (let i = 0; i < (lite ? 3 : 7); i++) {
   const a = rng() * 2 * PI, b = rng() * 0.81, x0 = x + cos(a) * b, z0 = z + sin(a) * b;
   late.leaf(x0, 0.054, z0, a, 0.11 + rng() * 0.189, 0.036 + rng() * 0.037, 0.066, 0.063, i % 2 ? 7756843 : 5064492, 0.85, lite ? 2 : 3);
  }
 }
 let cords = 0; for (const [x, z, drop, seed] of [
  [-5.91, 14.15, 3.61, 1], [3.59, 18, 2.28, 2], [3.71, 11.83, 1.78, 3], [-5.94, 2.36, 3.13, 4], [3.55, -6, 1.42, 5], [-5.91, -12.48, 3.62, 6], [3.61, -18.07, 2.62, 7], [5.61, 22.5, 2.85, 8],
  [-4.92, -21.1, 1.54, 9], [5.71, 34.03, 2.06, 10]
 ])
  for (let r = 0; r < (lite ? 2 : 4); r++) {
   const x0 = x + Math.sign(x) * (r * 0.09 - 0.04), h = drop * (1 - r * 0.148), z0 = z + (r - 1.5) * 0.143, pos = (t) => [x0 + 0.118 * sin(t * 7.2 + seed + r) * t, 4.198 - t * h, z0 + 0.14 * sin(t * 4.92 + seed + 0.6 * r) * t], n = lite ? 6 : 11;
   for (let i = 0; i < n; i++) {
    const a = pos(i / n), b = pos((i + 1) / n); connect(a, b, 0.012, 0.016, 4344365, growth); const dir = i * 2.39996 + r * 1.34;
    late.leaf(...a, dir, 0.11 + 0.17 * rng(), 0.057 + rng() * 0.043, 0.047, 0.136 + rng() * 0.054, dark[(seed + i) % dark.length], 0.99 + rng() * 0.38, 3);
   }
   cords++;
  }
 info.runners = cords, steady.flush(), late.flush();
}
export { bayuPlanting };
