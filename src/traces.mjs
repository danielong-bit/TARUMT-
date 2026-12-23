import { skyReflection, materialPrng } from "./campus-materials.mjs";
function campusCompact(T, api, x, z, orient = 0, kerb = null) {
 const { block, present, after } = api, rr = materialPrng(777), sky = skyReflection(T), Y = 0.11, W = 1.76, L = 4.15, simple = (color, p = {}) => new T.MeshStandardMaterial({ color, roughness: 0.72, ...p }), paintedStreetCar = kerb?.color !== void 0, paint = simple(kerb?.color ?? 7304307, { metalness: paintedStreetCar ? 0.44 : 0.57, roughness: paintedStreetCar ? 0.33 : 0.27, envMap: sky, envMapIntensity: paintedStreetCar ? 0.5 : 0.82 }), dark = simple(2435114, { roughness: 0.92 }), rubber = simple(2368291), rim = simple(7896444, { metalness: 0.71, roughness: 0.35, envMap: sky, envMapIntensity: 0.64 }), black = simple(2371637), alloy = simple(10923437, { metalness: 0.68, roughness: 0.27, envMap: sky, envMapIntensity: 0.62 }), rust = simple(7886153, { roughness: 0.95 }), dust = simple(8414042, { roughness: 0.68, metalness: 0.25, envMap: sky, envMapIntensity: 0.43 }), glass = simple(6388103, { metalness: 0.46, roughness: 0.15, envMap: sky, envMapIntensity: 0.93, side: T.DoubleSide }), dirty = simple(5270885, { metalness: 0.26, roughness: 0.42, envMap: sky, envMapIntensity: 0.59, side: T.DoubleSide }), front = simple(11843763, { metalness: 0.39, roughness: 0.24, envMap: sky }), rear = simple(8271665, { roughness: 0.32, metalness: 0.15 }), soft = new T.BoxGeometry(), tire = new T.CylinderGeometry(1, 1, 1, 28), drum = new T.CylinderGeometry(1, 1, 1, 20), profile = [
  [-2.02, 0.68, 0.37, 0.74], [-1.78, 0.8, 0.38, 0.84], [-1.34, 0.79, 0.38, 0.87], [-0.62, 0.86, 0.37, 0.88], [0.2, 0.91, 0.32, 0.88], [1.09, 0.87, 0.34, 0.86], [1.8, 0.68, 0.41, 0.83],
  [2.04, 0.64, 0.44, 0.73]
 ];
 function skin(rows, m) {
  const p = [], i = []; rows.forEach(([zz, top, bottom, w]) => {
   for (let j = 0; j < 12; j++) {
    const a = j / 12 * Math.PI * 2;
    let x2 = Math.pow(Math.abs(Math.cos(a)), 0.52) * w * Math.sign(Math.cos(a)), s = Math.sin(a), y = (top + bottom) / 2 + Math.sign(s) * Math.pow(Math.abs(s), 0.56) * (top - bottom) / 2;
    p.push(x2, Y + y, zz);
   }
  }); for (let j = 0; j < rows.length - 1; j++) for (let k = 0; k < 12; k++) { const a = j * 12 + k, b = j * 12 + (k + 1) % 12, c = b + 12, d = a + 12; i.push(a, b, c, a, c, d); }
  for (const j of [0, rows.length - 1]) for (let k = 1; k + 1 < 12; k++) { const h = j * 12; i.push(...j === 0 ? [h, h + k + 1, h + k] : [h, h + k, h + k + 1]); }
  const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.Float32BufferAttribute(p, 3)), geo.setIndex(i), geo.computeVertexNormals(); const o = new T.Mesh(geo, m);
  return o.castShadow = o.receiveShadow = !0, o;
 }
 function panel(q, m) {
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(q.flatMap(([x2, y, z2]) => [x2, y + Y, z2]), 3)), g.setIndex([0, 1, 2, 0, 2, 3]), g.computeVertexNormals();
  const a = new T.Mesh(g, m); return a.castShadow = a.receiveShadow = !0, a;
 }
 function build(g, late) {
  const shell = late ? dust : paint, glazing = late ? dirty : glass, b = (x2, y, z2, w, h, d, m, q = 0) => {
   const o = new T.Mesh(soft, m); return o.position.set(x2, y + Y, z2), o.rotation.y = q, o.scale.set(w, h, d), o.castShadow = o.receiveShadow = !0, g.add(o), o;
  }; g.add(skin(profile, shell)), g.add(skin([[-0.97, 1.37, 1.28, 0.61], [-0.53, 1.47, 1.32, 0.7], [0.3, 1.48, 1.33, 0.7], [0.7, 1.38, 1.29, 0.65]], shell)); for (const s of [-1, 1]) {
   const q = (w, y, z2) => [w * s, y, z2];
   g.add(panel([q(0.8, 0.855, -1.47), q(0.8, 0.892, 1.02), q(0.645, 1.33, 0.69), q(0.612, 1.35, -0.92)], glazing)), b(s * 0.735, 1.1, -0.04, 0.052, 0.46, 0.091, black).rotation.z = -s * 0.26, b(s * 0.81, 1.02, 0.83, 0.21, 0.11, 0.25, shell, -s * 0.14), b(s * 0.876, 0.826, 0.39, 0.035, 0.036, 0.13, alloy), b(s * 0.876, 0.81, -0.52, 0.035, 0.036, 0.13, alloy), b(s * 0.87, 0.47, 0, 0.055, 0.131, 2.42, dark);
   for (const f of [-1, 1]) {
    const tireMesh = new T.Mesh(tire, rubber);
    tireMesh.rotation.z = Math.PI / 2, tireMesh.scale.set(0.301, 0.212, 0.301), tireMesh.position.set(s * 0.8, 0.307 + Y, f * 1.33), tireMesh.castShadow = !0, g.add(tireMesh);
    const disc = new T.Mesh(drum, rim); disc.rotation.z = Math.PI / 2, disc.scale.set(0.203, 0.219, 0.203), disc.position.copy(tireMesh.position), disc.receiveShadow = !0, g.add(disc);
    for (let i = 0; i < 5; i++) { const a = i * 2 * Math.PI / 5; b(s * 0.91, 0.308 + Math.cos(a) * 0.107, f * 1.33 + Math.sin(a) * 0.107, 0.022, 0.152, 0.038, late ? rim : alloy).rotation.x = a; }
   }
   b(s * 0.565, 0.693, 1.947, 0.426, 0.106, 0.104, front, s * 0.19), b(s * 0.64, 0.704, -1.97, 0.285, 0.131, 0.072, rear, s * 0.11);
  }
  g.add(panel([[-0.76, 0.889, 1.04], [0.76, 0.889, 1.04], [0.64, 1.337, 0.67], [-0.64, 1.337, 0.67]], glazing)), g.add(panel([[0.77, 0.812, -1.47], [-0.77, 0.812, -1.47], [-0.613, 1.34, -0.922], [0.613, 1.34, -0.922]], glazing)), b(0, 0.546, 2.032, 0.87, 0.151, 0.059, dark), b(0, 0.508, -2.019, 1.4, 0.093, 0.035, dark);
  for (const dz of [-2.056, 2.062]) b(0, 0.601, dz, 0.263, 0.081, 0.021, late ? rust : alloy); if (late) for (let i = 0; i < 16; i++) {
   const ox = (rr() - 0.5) * 1.38, zz = (rr() - 0.5) * 2.83; Math.abs(zz) > 0.88 && b(ox, 0.854, zz, 0.044 + rr() * 0.2, 9e-3, 0.04 + rr() * 0.134, rust, rr() * 6.28);
  }
 }
 for (const [parent, late] of [[present, !1], [after, !0]]) {
  const g = new T.Group();
  g.position.set(x, kerb?.lift ?? 0, z), g.rotation.y = orient, kerb?.roadPose && (g.userData.gradeAnchor = [x, z], g.rotation.set(kerb.roadPose.pitch, orient, kerb.roadPose.roll, "YXZ")), parent.add(g), build(g, late);
 }
 // Street cars parallel angled Melati curbs; the two Gate display bays retain their
 // existing axis-aligned, route-tested collision boxes.
 block(x, z, W, L, kerb?.turnCollider ? orient : 0);
}
function bayuTraces(T, api) {
 const { after, present, box, mat } = api, dark = mat("forgotten belongings", "#4c4a42"), red = mat("oxidized canvas", "#775847"), paper = mat("discarded note", "#c1bca7"), green = mat("damp moss", "#56613c"), b = (g, ...args) => {
  const r = box(...args); return g.add(r), r;
 }; for (const q of [[4.75, 17.4], [-4.77, 10.6], [4.93, -7.3]]) {
  const [x, z] = q;
  b(present, x, 0.784, z, 0.37, 0.027, 0.24, dark, 0.21), b(present, x + 0.14, 0.809, z + 0.02, 0.274, 0.015, 0.165, paper, 0.29), b(after, x, 0.779, z + 0.05, 0.34, 9e-3, 0.229, paper, -0.29), b(after, x - 0.25, 0.133, z - 0.46, 0.4, 0.245, 0.226, red, -0.23), b(after, x - 0.31, 0.242, z - 0.498, 0.158, 0.033, 0.094, dark, -0.4);
 }
 const rnd = materialPrng(97831); for (const s of [-1, 1]) for (let i = 0; i < 26; i++) {
  const x = s * (4.04 + rnd() * 0.21), z = (rnd() - 0.5) * 28; b(after, x, 0.064, z, 0.03 + rnd() * 0.11, 0.015, 0.024 + rnd() * 0.09, i % 3 === 1 ? paper : green, rnd() * 6.283);
 }
}
function atriumAfterlife(T, api) {
 const { scene, present, after } = api, rng = materialPrng(1783), steel = new T.MeshStandardMaterial({ color: 4934980, roughness: 0.78 }), wire = (A, B, r) => {
  const start = new T.Vector3(...A), end = new T.Vector3(...B), q2 = new T.Mesh(new T.CylinderGeometry(r, r, start.distanceTo(end), 5), steel);
  q2.position.copy(start).lerp(end, 0.5), q2.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), end.sub(start).normalize()), scene.add(q2);
 }, palette = [8483149, 8077628, 5401971, 9204055, 9534547, 5400136];
 function cloth(x, y, z, i, ragged) {
  const p = [], uv = [], ind = []; for (let k = 0; k <= 5; k++) for (let j = 0; j <= 4; j++) {
   const u = j / 4, v = k / 5;
   if (p.push(x + (u - 0.5) * 0.35, y - v * 0.42 + (ragged && k === 5 ? j % 2 * 0.094 : 0), z + Math.sin(1.95 * u + v * 4.6 + i) * v * 0.089), uv.push(u, 1 - v), j < 4 && k < 5) {
    const a = k * 5 + j; ind.push(a, a + 4 + 1, a + 1, a + 1, a + 4 + 1, a + 4 + 2);
   }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(p, 3)), g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)), g.setIndex(ind), g.computeVertexNormals();
  const m = new T.MeshLambertMaterial({ color: palette[i % palette.length], side: T.DoubleSide }), q2 = new T.Mesh(g, m); q2.receiveShadow = !0, (ragged ? after : present).add(q2);
 }
 for (const [row, z] of [14.9, 2, -11.9].entries()) {
  const Y = (x) => 5.71 + 0.018 * x * x; for (let j = 0; j < 16; j++) {
   const x = -6 + j * 0.75;
   wire([x, Y(x), z], [x + 0.75, Y(x + 0.75), z], 9e-3), j % 2 === 1 && (cloth(x, Y(x), z, row * 11 + j, !1), (j + row) % 3 === 0 && cloth(x, Y(x), z - 0.021, row * 11 + j + 3, !0));
  }
 }
 const fanFrame = new T.TorusGeometry(0.39, 0.013, 6, 24), fanHub = new T.CylinderGeometry(0.067, 0.067, 0.15, 12), fin = new T.BoxGeometry(0.28, 0.054, 0.015);
 for (const x of [-6.28, 6.28]) for (const z of [-10.3, 8.1, 17.1]) {
  const g = new T.Group(); g.position.set(x, 3.12, z), g.rotation.y = Math.sign(x) * -Math.PI / 2; const grille = new T.Mesh(fanFrame, steel); g.add(grille); const hub = new T.Mesh(fanHub, steel);
  hub.rotation.x = Math.PI / 2, g.add(hub);
  for (let j = 0; j < 5; j++) { const a = j / 5 * Math.PI * 2, o = new T.Mesh(fin, steel); o.rotation.z = a - 0.2, o.position.set(Math.cos(a) * 0.198, Math.sin(a) * 0.198, -0.03), g.add(o); }
  scene.add(g);
 }
 const leaves = [], greens = [];
 function blade(x, y, z, theta, len, height, width) {
  const c = Math.cos(theta), s = Math.sin(theta), hx = c * len * 0.49, hz = s * len * 0.49, A = [x, y, z], B = [x + hx - s * width, y + height * 0.74, z + hz + c * width], C = [x + c * len, y + height, z + s * len], D = [x + hx + s * width, y + height * 0.75, z + hz - c * width], M = [x + hx, y + height * 0.87, z + hz], tone = new T.Color([6450757, 5728832, 4085560, 7108176][rng() * 4 | 0]);
  for (const [tri, m] of [[[A, B, M], 0.83], [[B, C, M], 1.06], [[M, C, D], 0.84], [[A, M, D], 0.92]])
   for (const p of tri)
    leaves.push(...p), greens.push(tone.r * m, tone.g * m, tone.b * m);
 }
 for (const [x, z, sz] of [[-5.3, 13.4, 1], [5.05, 16.9, 1.17], [5.02, 8.7, 0.58], [-4.8, 4.2, 0.65], [-5.7, -12.3, 0.88], [5.46, -8.2, 0.72], [-4.88, 21.5, 0.52]])
  for (let i = 0; i < 26; i++) {
   const r = 0.48 * Math.sqrt(rng()), d = rng() * 6.283, a = i * 2.39996;
   blade(x + Math.cos(d) * r, 0.043, z + Math.sin(d) * r, a, (0.25 + rng() * 0.64) * sz, (0.12 + rng() * 0.43) * sz, (0.03 + rng() * 0.07) * sz);
  }
 const geo = new T.BufferGeometry();
 geo.setAttribute("position", new T.Float32BufferAttribute(leaves, 3)), geo.setAttribute("color", new T.Float32BufferAttribute(greens, 3)), geo.computeVertexNormals();
 const q = new T.Mesh(geo, new T.MeshLambertMaterial({ vertexColors: !0, side: T.DoubleSide })); q.receiveShadow = !0, after.add(q);
}
export { atriumAfterlife, bayuTraces, campusCompact };
