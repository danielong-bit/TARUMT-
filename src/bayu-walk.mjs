import { materialPrng, skyReflection } from "./campus-materials.mjs";
import { marketStreet } from "./bayu-market.mjs";
import { bayuLights, bayuRadius, bayuDecay, bayuDayColor, bayuDuskColor } from "./bayu-lighting.mjs";
const { sin, cos, hypot, PI } = Math, E = 6.28, Z = 21, clearEnd = (i) => i >= 10 && i < 14 || i >= 42 && i < 46;
function bayuEdge(i, y) {
 if (i = (i % 64 + 64) % 64, i >= 10 && i <= 14) return [-E + (i - 10) * E * 0.5, y, Z]; if (i >= 42 && i <= 46) return [E - (i - 42) * E * 0.5, y, -Z];
 if (i > 14 && i < 42) { const j = i - 14; return [E - [0, 1.36, 2.72, 1.36][j % 4], y, Z - j * 1.5]; }
 return [-E, y, -Z + (i < 10 ? i + 18 : i - 46) * 1.5];
}
function buildBayuWalk(T, ctx) {
 const {
  root, growth, B, C, quad, panel, material, put, path, zinc, concrete, columnFinish, wood, shadow, plain, podiumClay, wild, H, dy, bottom, towerX, towerZ, api
 } = ctx, now = api.present || root, lite = !!api.lite, rng = materialPrng(41124), info = {
  version: 6, structuralSpan: E * 2, axialClearWidth: 5.44, upperDecks: 5, facetsPerDeck: 7, endBridgesPerDeck: 2, balusters: 0, lamps: 0, market: [], fans: []
 }, trim = material("Bayu \xB7 painted hardware", 16777215); trim.userData.bayuTrim = !0;
 const rod = (x, y, z, w, h, d, color, angle = 0, phase = root) => B(x, y, z, w, h, d, color, angle, 0, 0, phase, trim), connect = (a, b, w, h, color, phase = root, finish = trim) => {
  const dx = b[0] - a[0], dy2 = b[1] - a[1], dz = b[2] - a[2];
  B( (a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, (a[2] + b[2]) * 0.5, hypot(dx, dy2, dz), h, w, color, Math.atan2(-dz, dx), Math.atan2(dy2, hypot(dx, dz)), 0, phase, finish );
 }, warm = new T.MeshStandardMaterial({
  name: "Bayu \xB7 linear lamps", color: 15065301, roughness: 0.56, emissive: 16769468, emissiveIntensity: 1.25, side: T.DoubleSide
 }), strip = warm.clone(); strip.name = "Bayu \xB7 concealed edge uplights"; const signLight = warm.clone(); signLight.name = "Bayu \xB7 festoon lamps", signLight.emissiveIntensity = 2.6;
 for (const m of [warm, strip, signLight]) m.userData.bayuTrim = !0; const glass = new T.MeshStandardMaterial({
  name: "Bayu \xB7 clear laminated panels", color: 8626585, transparent: !0, opacity: 0.27, depthWrite: !1, metalness: 0.21, envMap: skyReflection(T), envMapIntensity: 0.28, roughness: 0.19,
  side: T.DoubleSide
 }); glass.forceSinglePass = !0; const upperGlass = new T.MeshStandardMaterial({
  name: "Bayu \xB7 recessed upper corridor", color: 4345934, roughness: 0.28, metalness: 0.17, envMap: skyReflection(T), envMapIntensity: 0.106, emissive: 5793121, emissiveIntensity: 0.25,
  side: T.DoubleSide
 }), nosing = concrete.clone(); nosing.name = "Bayu \xB7 raw board-marked beam", nosing.emissive.set(16769472);
 const rebated = material("Bayu \xB7 fluted steel soffit", 10391159, 128, 256, (g, w, h) => {
  const grad = g.createLinearGradient(0, 0, 0, h); grad.addColorStop(0, "#8f8477"), grad.addColorStop(0.4, "#c0ac92"), grad.addColorStop(1, "#e2dacc"), g.fillStyle = grad, g.fillRect(0, 0, w, h);
  for (let j = 0; j < w; j += 8)
   g.fillStyle = "#8f8778", g.fillRect(j, 0, 1, h), g.fillStyle = "rgba(249,229,209,.50)", g.fillRect(j + 1, 0, 1, h);
 }); rebated.emissive.set(16771279); const wall = material("Bayu \xB7 recessed wayfinding", 3292730, 1024, 192, (g, w, h) => {
  g.fillStyle = "#273233", g.fillRect(0, 0, w, h), g.fillStyle = "#d99142", g.fillRect(0, 0, 15, h), g.fillStyle = "#efe7d8", g.font = "bold 96px Arial,sans-serif", g.textBaseline = "middle", g.fillText("BAYU WALK", 60, 101, 710), g.fillStyle = "#d5d6c9", g.fillRect(791, 37, 2, 116), g.font = "600 40px Arial,sans-serif", g.textAlign = "center", g.fillText("ARENA", 903, 77, 170), g.fillStyle = "#f2ab5d", g.fillText("G", 903, 128);
 }); wall.emissive.set(3884352); const lamps = [], warmDusk = new T.Color(bayuDuskColor); for (const { position, day, dusk } of bayuLights) {
  const lamp = new T.PointLight(bayuDayColor, day, bayuRadius, bayuDecay);
  lamp.name = "Bayu \xB7 market cross-string", lamp.position.fromArray(position), root.add(lamp), lamps.push([lamp, day, dusk]);
 }
 info.lamps = lamps.length; const pad = new T.PlaneGeometry(), pc = new T.Object3D(), pads = [], shade = (x, z, w, d, y = 0.046, yaw = 0) => {
  pc.position.set(x, y, z), pc.scale.set(w, d, 1), pc.rotation.set(-PI / 2, yaw, 0, "YXZ"), pc.updateMatrix(), pads.push(pc.matrix.clone());
 }, EAVE = E - 0.06;
 function parapet(a, b, y, skip = 0) {
  const [x, , z] = a, [X, , Z2] = b, dx = X - x, dz = Z2 - z, len = hypot(dx, dz), nx = -dz / len, nz = dx / len, p = (t, r, v) => [x + t * dx + r * nx, y + v, z + t * dz + r * nz];
  quad(nosing, p(0, 0, -0.22), p(1, 0, -0.22), p(1, 0, 0.16), p(0, 0, 0.16), 0, len / 2, 0, 0.43), quad(rebated, p(0, -0.015, -0.215), p(1, -0.015, -0.215), p(1, -0.015, 0.046), p(0, -0.015, 0.046), 0, len / 1.15), connect(p(0, -0.013, 0.17), p(1, -0.013, 0.17), 0.098, 0.052, 9869717), connect(p(0, -0.018, 0.194), p(1, -0.018, 0.194), 0.057, 0.021, 5461842), connect(p(0, 0, 1.238), p(1, 0, 1.238), 0.053, 0.044, 15197915), connect(p(0, 0, 0.247), p(1, 0, 0.247), 0.035, 0.033, 10264729), skip || connect(p(0, -0.058, -0.245), p(1, -0.058, -0.245), 0.079, 0.039, 16777215, root, strip);
  const n = Math.max(3, Math.round(len / (lite ? 0.185 : 0.11))), k = (lite ? 0.014 : 95e-4) / len;
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; quad(zinc, p(t - k, 0, 0.246), p(t + k, 0, 0.246), p(t + k, 0, 1.24), p(t - k, 0, 1.24), 0, 1, 0, 1), info.balusters++; }
  rod(x, y + 0.73, z, 0.042, 1.014, 0.042, 11908522);
 }
 for (let row = 0; row < 5; row++) {
  const y = bottom + dy * row; for (let i = 0; i < 64; i++) {
   if (i === 10 || i === 42) parapet(bayuEdge(i, y), bayuEdge(i + 4, y), y);
   else if (i === 46) parapet(bayuEdge(46, y), bayuEdge(10, y), y, !0);
   else if (i >= 14 && i < 42) parapet(bayuEdge(i, y), bayuEdge(i + 1, y), y);
   else if (i < 10 || i > 46) { const [x2, , z2] = bayuEdge(i, y); rod(x2, y + 0.74, z2, 0.046, 1.02, 0.046, 12499892); }
   const [x, z, angle] = path(i + 0.5, 26.31); if (clearEnd(i) || i === 27 || i === 28 || i === 59 || i === 60) {
    const len = i >= 24 && i < 32 || i >= 56 ? 3.12 : 3.42; for (let j = -5; j <= 5; j++) {
     const d = len * j / 11, pt = (w, h) => [x + cos(angle) * (d + w), y + h, z - sin(angle) * (d + w)]; quad(zinc, pt(-0.013, 0.16), pt(0.013, 0.16), pt(0.013, 1.05), pt(-0.013, 1.05));
    }
   }
  }
  for (const side of [-1, 1]) {
   const x = side * (E + 0.12), back = side * 8.75; for (let j = 0; j <= 7; j++) {
    const z = Z - j * 6; if (B(x, y + 1.52, z, 0.57, 3.13, 0.5, 16184043, 0, 0, 0, root, columnFinish), rod(back, y + 1.52, z, 0.37, 2.8, 0.31, 11709084), j !== 7) {
     rod(x, y + 2.84, z - 3, 0.59, 0.31, 6.04, 12498858), rod(x + side * 0.44, y + 2.51, z - 3, 0.085, 0.075, 6.03, 9846060), panel(upperGlass, back, y + 1.43, z - 3, 5.98, 2.55, -side * PI * 0.5);
     for (let k = 1; k < 5; k++) rod(back - 0.055 * side, y + 1.45, z - 1.2 * k, 0.1, 2.58, 0.047, 6055526);
     if (rod(back - 0.04 * side, y + 2.54, z - 3, 0.11, 0.08, 5.96, 8882817), rod(back - 0.65 * side, y + 2.88, z - 3, 0.09, 0.037, 3.22, 16777215, 0, root), j % 2 === row % 2) {
      const x2 = x + side * 0.49; rod(x2, y + 0.54, z - 3, 0.14, 0.76, 1.35, 4936785), rod(x2 - 0.4 * side, y + 0.52, z - 3, 0.75, 0.075, 1.35, 10057304);
     }
    }
   }
  }
  if (row > 0) {
   for (let i = 0; i < 64; i++) if ((i * 11 + row * 3) % 23 < 5) {
    const [x, , z] = bayuEdge(i, y), [X, , zz] = bayuEdge(i + 1, y), over = 1.28 + rng() * 1.4;
    quad(wild, [x, y - over, z], [X, y - over, zz], [X, y + 0.18, zz], [x, y + 0.18, z], i * 0.092, (i + 1) * 0.092, 0, 1, growth);
   }
  }
  for (const sign of [-1, 1]) { for (const a of [-1, 1]) rod(a * 5.73, y + 1.56, sign * 24.1, 0.41, 2.78, 0.49, 12303025); rod(0, y + 2.77, sign * 23.61, 12.3, 0.26, 0.24, 12104617); }
 }
 for (let z = -21; z <= 21; z += 3) {
  rod(0, H - 0.82, z, 16.1, 0.47, 0.28, 12563880); for (const s of [-1, 1])
   rod(s * 5.46, H - 1.26, z, 0.023, 0.4, 0.023, 9211008), rod(s * 5.46, H - 1.49, z, 0.23, 0.062, 0.12, 6644829), B(s * 5.46, H - 1.545, z, 0.18, 0.029, 0.08, 16777215, 0, 0, 0, root, warm);
 }
 for (let i = 14; i < 42; i++) {
  const a = bayuEdge(i, H - 1.72), b = bayuEdge(i + 1, H - 1.72); connect(a, b, 0.059, 0.052, 16777215, root, warm), (i & 1) === 0 && rod(a[0], H - 1.34, a[2], 0.019, 0.79, 0.019, 9079427);
 }
 for (const side of [-1, 1]) for (const end of [-1, 1]) {
  const z = end * 15, front = side * 6.15; if (api.block(side * 10.65, z, 9, 12), side < 0)
   B(-10.65, 2.1, z, 9, 4.2, 12, 16774120, 0, 0, 0, root, podiumClay), rod(-6.11, 0.19, z, 0.09, 0.29, 11.91, 8944232);
  else {
   B(11.8, 2.1, z, 6.7, 4.2, 12, 15722716, 0, 0, 0, root, podiumClay), B(7.28, 0.13, z, 2.36, 0.19, 11.94, 12303280), B(7.28, 3.9, z, 2.36, 0.55, 11.94, 11111798), panel(glass, front, 1.93, z, 11.93, 3.49, -PI / 2);
   for (let i = 0; i <= 8; i++) {
    const q = z - 6 + 1.5 * i; if (rod(6.126, 1.87, q, 0.122, 3.67, 0.063, 3425347), i !== 8) {
     rod(7.72, 0.68, q + 0.75, 0.51, 0.97, 1.42, 8677198), rod(7.72, 1.2, q + 0.75, 0.58, 0.075, 1.48, 14276300), i % 3 === 1 && B(7.73, 2.95, q + 0.75, 0.23, 0.064, 1.07, 16777215, 0, 0, 0, root, warm);
     for (let j = 0; j < 3; j++) rod(7.68, 1.44 + j * 0.084, q + 0.36 + i * 0.06, 0.3, 0.076, 0.32, 9732708);
    }
   }
   for (const y of [0.19, 2.66, 3.6]) rod(6.102, y, z, 0.16, 0.092, 11.94, 4608592); for (const q of [z - 5.96, z + 5.96])
    panel(glass, 7.29, 1.91, q, 2.26, 3.46, q > z ? 0 : PI), rod(7.28, 2.66, q, 2.39, 0.087, 0.09, 4477006);
  }
  for (const edge of [9, 21]) {
   const face = end * (edge === 21 ? 21.027 : 8.973), out = end * (edge === 21 ? 1 : -1), center = side * (edge === 21 ? 10.86 : 11.43), width = side < 0 ? 5.11 : 4.63;
   panel(upperGlass, center, 1.79, face, width, 3.16, out > 0 ? 0 : PI); for (const h of [0.2, 2.59, 3.39]) rod(center, h, face + out * 0.034, width + 0.1, 0.072, 0.088, 8687755);
   for (let i = -2; i <= 2; i++) rod(center + width * i * 0.25, 1.8, face + out * 0.051, 0.062, 3.16, 0.066, 10857633);
   for (const k of [-1, 1]) rod(center + k * 0.105, 1.26, face + out * 0.123, 0.025, 0.53, 0.045, 14211017);
   for (const k of [-1, 1]) { const x2 = center + k * width * 0.348; rod(x2, 1.51, face + out * 0.078, width * 0.21, 0.14, 0.03, 11255221); }
   const x = side * 14.7; B(x, 2.1, face, 0.53, 4.13, 0.51, 14933974, 0, 0, 0, root, columnFinish), api.block(x, face, 0.52, 0.52);
  }
 }
 for (const side of [-1, 1]) for (let z = -21; z <= 21; z += 6) {
  const x = side * 6.28;
  B(x, 2.116, z, 0.58, 4.16, 0.58, 16118763, 0, 0, 0, root, columnFinish), api.block(x, z, 0.58, 0.58), B(x, 0.115, z, 0.62, 0.17, 0.62, 9407356), shade(x, z, 1.72, 1.72), z !== 21 && rod(x, 3.94, z + 3, 0.62, 0.45, 6.04, 13682616);
 }
 for (const s of [-1, 1]) {
  for (const z2 of [27.5, 34.2])
   for (const side of [-1, 1]) {
    const x = side * (z2 === 27.5 ? 6 : 5.91);
    B(x, 2.118, s * z2, 0.67, 4.16, 0.7, 16381934, 0, 0, 0, root, columnFinish), api.block(x, s * z2, 0.67, 0.7), shade(x, s * z2, 1.77, 1.8), rod(x, 0.236, s * z2, 0.72, 0.39, 0.75, 9801604), rod(x, 3.84, s * z2, 0.83, 0.51, 0.82, 13616565);
   }
  for (let j = 0; j < 6; j++) {
   const z2 = s * (21.45 + j * 3.31); rod(0, 3.962, z2, 14.25, 0.435, 0.29, 13419445); for (const x of [-4.96, 4.96])
    rod(x, 3.725, z2, 0.164, 0.073, 0.34, 5263435), B(x, 3.676, z2, 0.104, 0.033, 0.28, 16777215, 0, 0, 0, root, warm);
  }
  for (const x of [-5.58, 5.58]) rod(x, 3.626, s * 29.35, 0.075, 0.071, 16.25, 10373430); const z = s * 23.45; B(0, 3.283, z, 3.73, 0.728, 0.107, 3621952); for (const side of [-1, 1])
   panel(wall, 0, 3.283, z + side * 0.061, 3.71, 0.696, side > 0 ? 0 : PI), rod(1.45 * side, 3.9, z, 0.035, 0.571, 0.035, 3750199);
  for (const x of [-3.13, 3.13]) {
   s === 1 && rod(x, 0.043, 0, 0.029, 7e-3, 41.8, 10063740); for (let i = 0; i < 7; i++) {
    const zz = s * (22.65 + 2.25 * i), xx = x + Math.sign(x) * (i % 2 === 0 ? 0.88 : -0.88), next = x + Math.sign(x) * (i % 2 === 0 ? -0.88 : 0.88);
    rod(xx, 3.907, zz, 0.016, 0.49, 0.018, 7894121), i < 6 && connect([xx, 3.646, zz], [next, 3.646, zz + s * 2.25], 0.059, 0.063, 16777215, root, warm);
   }
  }
 }
 for (const side of [-1, 1]) {
  for (let k = 0; k < 7; k++) {
   const x = (6.28 + 3 * k) * side;
   if (rod(x, 3.96, 0, 0.28, 0.436, 17.8, 12432808), k < 6) { const z = k % 2 === 0 ? 1.57 : -1.57; connect([x, 3.622, z], [x + 3 * side, 3.622, -z], 0.056, 0.053, 16777215, root, warm); }
   const zz = k % 2 === 0 ? 1.57 : -1.57; rod(x, 3.71, zz, 0.028, 0.217, 0.028, 9323834);
  }
  for (const z of [-4.45, 4.45]) { rod(16.5 * side, 3.704, z, 19.92, 0.11, 0.086, 9653558); for (const i of [10, 15.84, 21.68]) rod(i * side, 3.83, z, 0.087, 0.23, 0.138, 6514529); }
 }
 addTower(T, ctx, rod, shade); const fans = addFans(T, ctx, info, connect, trim), market = marketStreet(T, { ...ctx, now, shade, rod, connect, trim, warm, signLight, glass, info, rng });
 if (typeof document < "u" && pads.length) {
  const c = document.createElement("canvas"); c.width = 128, c.height = 128; const g = c.getContext("2d"), grad = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  grad.addColorStop(0, "rgba(19,19,16,.86)"), grad.addColorStop(0.49, "rgba(19,19,16,.55)"), grad.addColorStop(0.8, "rgba(19,19,16,.10)"), grad.addColorStop(1, "rgba(19,19,16,0)"), g.fillStyle = grad, g.fillRect(0, 0, 128, 128);
  const m = new T.MeshBasicMaterial({
   name: "Bayu \xB7 contact", map: new T.CanvasTexture(c), transparent: !0, opacity: 0.49, depthWrite: !1, polygonOffset: !0, polygonOffsetFactor: -1, polygonOffsetUnits: -1
  }), obj = new T.InstancedMesh(pad, m, pads.length); pads.forEach((matrix, n) => obj.setMatrixAt(n, matrix)), obj.name = "Bayu \xB7 contact", obj.computeBoundingSphere(), root.add(obj);
 }
 let old = -1; return { info, update(blend, time = 0, active = !0) {
  if (blend !== old) {
   const on = 1 - blend;
   warm.emissiveIntensity = 1.68 * on, strip.emissiveIntensity = 1.22 * on, signLight.emissiveIntensity = 3.45 * on + 0.36 * blend, upperGlass.emissiveIntensity = 0.29 * on, wall.emissiveIntensity = 0.65 * on, nosing.emissiveIntensity = 0.022 * on, rebated.emissiveIntensity = 0.105 * on;
   for (const [lamp, day, dusk] of lamps)
    lamp.intensity = day * on + dusk * blend, lamp.color.set(bayuDayColor).lerp(warmDusk, blend);
   market?.update(blend), old = blend;
  }
  fans(blend, time, active);
 } };
}
function addTower(T, ctx, rod, shade) {
 const { root, growth, B, C, panel, material, towerX: x, towerZ: z, path, api, put, wild, wood } = ctx, mx = x + 2.126, mz = z + 2.576, vents = material("Bayu \xB7 perforated clay grille", 10248775, 160, 1024, (g, w, h) => {
  const r = materialPrng(7799); g.fillStyle = "#9c7663", g.fillRect(0, 0, w, h); for (let j = 0; j < 128; j++) for (let k = -1; k <= 8; k++) {
   const u = k * 20 + j % 2 * 10, v = j * 8;
   g.fillStyle = ["#ae7156", "#b47e64", "#ab7253", "#b47555", "#a2674e"][Math.floor(r() * 5)], g.fillRect(u + 0.55, v + 0.45, 19, 7.3), j % 2 === 1 && (g.fillStyle = "#5a3b30", g.fillRect(u + 6, v + 0.55, 7, 6.2), g.clearRect(u + 6.1, v + 1.7, 6, 5.2));
  }
 }, 0.34); for (const side of [-1, 1]) {
  const zz = z + side * 2.596; rod(x - 1.315, 10.42, zz, 1.28, 18.28, 0.043, 4730665), panel(vents, x - 1.315, 10.42, zz + side * 0.035, 1.29, 18.28, side > 0 ? 0 : PI);
 }
 rod(mx + 0.025, 10.15, z - 1.52, 0.064, 19.2, 1.41, 3614498), panel(vents, mx + 0.067, 10.15, z - 1.52, 1.434, 19.2, PI / 2), rod(mx + 0.032, 1.42, z + 0.72, 0.068, 2.76, 2.29, 3158059);
 for (const k of [-1, 1])
  rod(mx + 0.086, 1.36, z + 0.72 + k * 0.508, 0.062, 2.56, 0.979, 5660250), rod(mx + 0.129, 1.16, z + 0.72 + k * 0.508, 0.066, 0.076, 0.71, 11579297), rod(mx + 0.129, 2.08, z + 0.72 + k * 0.352, 0.038, 0.44, 0.21, 2307640), rod(mx + 0.139, 0.197, z + 0.72 + k * 0.508, 0.069, 0.246, 0.942, 7566446), rod(mx + 0.11, 1.423, z + 0.72 + k * 1.04, 0.103, 2.77, 0.086, 9540492);
 rod(mx + 0.109, 2.795, z + 0.72, 0.114, 0.092, 2.2, 10724248), B(mx + 0.288, 0.076, z + 0.72, 0.57, 0.071, 2.27, 8814449), rod(mx + 0.085, 3.156, z + 0.72, 0.18, 0.14, 0.646, 4805713), rod(mx + 0.18, 3.156, z + 0.72, 0.017, 0.079, 0.59, 11779736), shade(mx + 0.16, z + 0.72, 1.52, 3.9), C(mx + 0.123, 2.068, z + 2.15, 0.124, 4.08, 0.124, 7562580);
 for (const y of [0.32, 1.75, 3.22]) rod(mx + 0.105, y, z + 2.15, 0.197, 0.051, 0.16, 10196361); for (const i of [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 26, 30, 33, 37, 42, 45, 49, 54, 57, 61]) {
  const [px, pz, a] = path(i + 0.5, 28.7), dx = sin(a), dz = cos(a), base = ctx.apron?.delta(px, pz) ?? 0, contact = ctx.apron ? ctx.apron.groundShade(px, pz) : 0.046;
  contact !== null && shade(px, pz, 2.6, 2.6, contact), rod(px - dx * 0.454, 1.93 + base, pz - dz * 0.454, 0.197, 0.258, 0.104, 5527635, a), rod(px - dx * 0.51, 1.928 + base, pz - dz * 0.51, 0.146, 0.202, 0.036, 13421762, a), base < 1.8 && B(px - dx * 1.48, 4.135, pz - dz * 1.48, 0.244, 0.21, 2.95, 12433579, a), i % 4 === 0 && panel(wild, px - dx * 0.56, 2.39 + base, pz - dz * 0.56, 0.54, 2.29, a, growth);
 }
}
function addFans(T, ctx, info, connect, trim) {
 const { api, root, B, put } = ctx, frame = new T.TorusGeometry(0.776, 0.032, 5, api.lite ? 18 : 32), inner = new T.TorusGeometry(0.518, 9e-3, 3, api.lite ? 16 : 26), hub = new T.CylinderGeometry(0.125, 0.125, 0.32, 12), shaft = new T.Object3D(), temp = new T.Object3D(), basis = [], vec = new T.Vector3(), mat = new T.Matrix4(), p = [], idx = [];
 for (let j = 0; j < 8; j++) {
  const a = j * Math.PI / 4, k = p.length / 3; for (const [u, v, w] of [[0.08, -0.036, 0.046], [0.724, -0.083, 0.023], [0.693, 0.11, -0.04], [0.081, 0.036, -0.035]])
   p.push(u * cos(a) - v * sin(a), u * sin(a) + v * cos(a), w);
  idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
 }
 const rotor = new T.BufferGeometry(); rotor.setAttribute("position", new T.Float32BufferAttribute(p, 3)), rotor.setIndex(idx), rotor.computeVertexNormals();
 const fans = [[-5.65, 5.12, 15, 1.04], [-5.65, 5.12, 3, 1.07], [-5.65, 5.12, -9, 1.13], [-5.65, 5.12, -19, 2.06]]; for (const [x, y, z, a] of fans) {
  const yaw = a, tilt = 0.154; shaft.position.set(x, y, z), shaft.rotation.set(tilt, yaw, 0, "YXZ"), shaft.updateMatrix(), basis.push(shaft.matrix.clone());
  const world = (dx, dy, dz) => vec.set(dx, dy, dz).applyMatrix4(shaft.matrix).toArray(); for (const dz of [-0.112, 0.126]) put(frame, ...world(0, 0, dz), 1, 1, 1, 1645596, yaw, 0, tilt, root, trim);
  put(inner, ...world(0, 0, 0.126), 1, 1, 1, 3553074, yaw, 0, tilt, root, trim), put(hub, x, y, z, 1, 1, 1, 2436137, yaw, 0, tilt + PI / 2, root, trim); for (let j = 0; j < 16; j++) {
   const a2 = j * PI / 8, c = cos(a2), s = sin(a2);
   connect(world(0.095 * c, 0.095 * s, 0.126), world(0.766 * c, 0.766 * s, 0.126), 0.013, 0.014, 2830641), (j & 1) === 0 && connect(world(0.763 * c, 0.763 * s, -0.112), world(0.763 * c, 0.763 * s, 0.126), 0.024, 0.025, 1514781);
  }
  connect([-6.42, y - 0.41, z], world(0, 0, -0.168), 0.078, 0.081, 2830382), connect([-6.42, y + 0.33, z], world(0, 0, -0.168), 0.076, 0.074, 2830382), info.fans.push([x, y, z]);
 }
 const blades = new T.InstancedMesh(rotor, new T.MeshStandardMaterial({ name: "Bayu \xB7 axial fan blades", color: 1514521, roughness: 0.53, side: T.DoubleSide }), fans.length);
 blades.receiveShadow = !0, blades.name = "Bayu \xB7 axial fan blades"; let old = NaN, acc = 0, last = 0;
 function turn(blend, time, active = !0) {
  const dt = Math.max(0, Math.min(0.09, time - last)); last = time, acc += dt * (1 - blend);
  if (active && blades.layers.mask !== 0 && old !== acc) {
   old = acc; for (let i = 0; i < fans.length; i++)
    temp.rotation.z = acc * (1.38 + 0.082 * i) + 0.12 * i, temp.updateMatrix(), blades.setMatrixAt(i, mat.multiplyMatrices(basis[i], temp.matrix));
   blades.instanceMatrix.needsUpdate = !0;
  }
 }
 return turn(0, 0), blades.computeBoundingSphere(), root.add(blades), turn;
}
export { bayuEdge, buildBayuWalk, clearEnd };
