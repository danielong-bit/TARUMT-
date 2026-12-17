import { materialPrng } from "../campus-materials.mjs";
const tau = Math.PI * 2, plaster = 16774620;
function cafeSurfaces(k, lite) {
 const motif = materialPrng(8624037), paint = k.map("limewash", (g, w, h) => {
  g.fillStyle = "#faf8ef", g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1800; i++) { const x = motif() * w, y = motif() * h; g.fillStyle = i % 3 ? "#5943310a" : "#88705410", g.fillRect(x, y, 0.4 + motif() * 1.3, 1 + motif() * 4); }
 }, 128, 128); paint.userData.sportShadow = !0; const roof = k.map("channel tiles", (g, w, h) => {
  for (let j = 0; j < 8; j++) for (let i = 0; i < 12; i++) {
   const x = i * w / 12, y = j * h / 8, v = 0.87 + 0.12 * motif(), r = g.createLinearGradient(x, 0, x + w / 12, 0);
   for (const [u, c] of [[0, 125], [0.26, 175], [0.4, 225], [0.56, 254], [0.77, 218], [1, 127]]) { const q = Math.round(v * c); r.addColorStop(u, "rgb(" + q + "," + q + "," + q + ")"); }
   g.fillStyle = r, g.fillRect(x, y, w / 12 + 1, h / 8), g.fillStyle = "#2d180e66", g.fillRect(x, y, w / 12 + 1, 1.6), g.fillStyle = "#ffffff35", g.fillRect(x, y + 1.6, w / 12 + 1, 1.3);
  }
 }, 192, 192); roof.userData.sportShadow = !0; const timber = k.map("teak grain", (g, w, h) => {
  g.fillStyle = "#ead7b4", g.fillRect(0, 0, w, h); for (let j = 0; j < 175; j++) {
   const y = motif() * h, phase = tau * motif(); g.beginPath();
   for (let i = 0; i <= 32; i++) { const py = y + Math.sin(tau * i / 32 + phase) * (1.2 + Math.sin(y * 0.05)) + 0.5 * Math.sin(i * tau / 16); g.lineTo(i * w / 32, py); }
   g.strokeStyle = j % 2 ? "#5a382520" : "#fffbec44", g.lineWidth = 0.32 + motif() * 1.2, g.stroke();
  }
 }, 128, 64); timber.userData.sportShadow = !0; const windowTint = k.map("fluted green panes", (g, w, h) => {
  const light = g.createLinearGradient(0, 0, w * 0.28, h); for (const [u, c] of [[0, "#b7baa2"], [0.14, "#a9bda6"], [0.43, "#758d7c"], [0.58, "#617660"], [1, "#354638"]]) light.addColorStop(u, c);
  g.fillStyle = light, g.fillRect(0, 0, w, h);
  for (let i = 0; i < 12; i++) { const x = i * w / 12; g.fillStyle = "#50564925", g.fillRect(x, 0, w / 12 * 0.25, h), g.fillStyle = "#fff1c650", g.fillRect(x + w / 12 * 0.77, 0, 1, h); }
  g.fillStyle = "#fffce01d", g.beginPath(), g.moveTo(0, 0), g.lineTo(w * 0.8, 0), g.lineTo(0, h * 0.46), g.closePath(), g.fill();
 }, 96, 128, { emissive: 1517858, emissiveIntensity: 0.67, roughness: 0.36, metalness: 0.12 }); return { paint, roof, timber, windowTint, floor: (name, indoor, x0, z0, x1, z1, y, contacts) => {
  const W = x1 - x0, D = z1 - z0, mat = k.map(name, (g, w, h) => {
   const toX = (x) => (x - x0) * w / W, toY = (z) => (z - z0) * h / D; if (g.fillStyle = indoor ? "#978469" : "#8d7966", g.fillRect(0, 0, w, h), indoor) {
    const chipX = w / 14, chipY = h / 21; for (let i = 0; i < 14; i++) for (let j = 0; j < 21; j++) {
     const c = 192 + Math.floor(motif() * 18); g.fillStyle = "rgb(" + (c + 12) + "," + c + "," + (c - 24) + ")", g.fillRect(i * chipX + 0.65, j * chipY + 0.65, chipX - 1, chipY - 1);
    }
   } else {
    const a = 0.178 * w / W, d = a * Math.sqrt(3); for (let i = 0; i < w / a + 2; i++) for (let j = -1; j < h / a + 1; j++) {
     const x = d * (i + 0.5 * (j & 1)), z = j * a * 1.5, tone = motif(); g.fillStyle = tone < 0.16 ? "#b2866e" : tone < 0.44 ? "#c79577" : tone < 0.78 ? "#c9b08c" : "#c4a17f", g.beginPath();
     for (let n = 0; n < 6; n++) g.lineTo(x + (a - 0.55) * Math.sin(n * tau / 6), z + (a - 0.55) * Math.cos(n * tau / 6)); g.closePath(), g.fill();
    }
   }
   for (let j = 0; j < w * h / 12; j++)
    g.fillStyle = j % 2 ? "#57442818" : "#faf1d319", g.fillRect(motif() * w, motif() * h, 1, 1);
   for (const [x, z, rx, rz] of contacts) {
    if (x < x0 - rx || x > x1 + rx || z < z0 - rz || z > z1 + rz) continue; g.save(), g.translate(toX(x), toY(z)), g.scale(rx * w / W, rz * h / D);
    const grad = g.createRadialGradient(0, 0, 0.24, 0, 0, 1);
    grad.addColorStop(0, "#37230f83"), grad.addColorStop(0.6, "#40251256"), grad.addColorStop(1, "#36261800"), g.fillStyle = grad, g.fillRect(-1, -1, 2, 2), g.restore();
   }
   for (const [X, Y] of [[1, 0], [0, 1]]) {
    const r = g.createLinearGradient(0, 0, w * X, h * Y);
    r.addColorStop(0, "#4737236c"), r.addColorStop(0.084, "#44362400"), r.addColorStop(0.925, "#44352400"), r.addColorStop(1, "#47321979"), g.fillStyle = r, g.fillRect(0, 0, w, h);
   }
  }, lite ? 384 : 768, lite ? 320 : 640); k.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], plaster, mat);
 } };
}
function batch(T, parent, name, opts = {}) {
 const xyz = [], rgb = [], idx = [], cache = /* @__PURE__ */ new Map(), point = (p, tone, v = 1) => {
  cache.has(tone) || cache.set(tone, new T.Color(tone)); const c = cache.get(tone); return xyz.push(...p), rgb.push(c.r * v, c.g * v, c.b * v), xyz.length / 3 - 1;
 }, ring = (x, y, z, profile, n, tone) => {
  let prev; for (const [h, r, b = 1] of profile) {
   const curr = []; for (let i = 0; i < n; i++) curr.push(point([x + r * Math.cos(tau * i / n), y + h, z + r * Math.sin(tau * i / n)], tone, b));
   if (prev) for (let i = 0; i < n; i++) { const j = (i + 1) % n; idx.push(prev[i], curr[i], prev[j], prev[j], curr[i], curr[j]); }
   prev = curr;
  }
 }, fold = (A, B, C, D, E, tone, light = 1) => {
  const a = point(A, tone, 0.52 * light), b = point(B, tone, 0.88 * light), c = point(C, tone, 0.99 * light), d = point(D, tone, 0.69 * light), e = point(E, tone, light);
  idx.push(a, b, e, b, c, e, c, d, e, d, a, e);
 };
 function end() {
  if (!idx.length) return; const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(xyz, 3)), g.setAttribute("color", new T.Float32BufferAttribute(rgb, 3)), g.setIndex(idx), g.computeVertexNormals(), g.computeBoundingSphere();
  const mat = new T.MeshStandardMaterial({ name: "Heritage Kitchen / " + name, vertexColors: !0, side: T.DoubleSide, roughness: 0.78, ...opts }), mesh = new T.Mesh(g, mat);
  mesh.name = mat.name, mesh.castShadow = mesh.receiveShadow = !0, parent.add(mesh);
 }
 return { ring, fold, end };
}
function cafeCraft(T, k, after, lite) {
 const clay = batch(T, k.root, "terracotta and porcelain"), leaf = batch(T, k.root, "shaded courtyard"), lamps = batch(T, k.root, "ribbed silk", { emissive: 4073998, emissiveIntensity: 0.48 }), wild = batch(T, after.root, "volunteer creepers"), rand = materialPrng(520914), veins = [6326084, 8623688, 5533764, 5474134, 7704137, 4682319], blade = (mesh, p, yaw, len, rise, width, low, col) => {
  const dir = [Math.cos(yaw), Math.sin(yaw)], project = (u, y, r) => [p[0] + u * dir[0] - r * dir[1], p[1] + y, p[2] + u * dir[1] + r * dir[0]];
  mesh.fold(p, project(len * 0.45, rise * 0.68, width), project(len, rise - low, 0), project(len * 0.45, rise * 0.68, -width), project(len * 0.59, rise * 0.85, 0), col);
 }, potted = (x, z, tall = !1) => {
  const s = tall ? 1.3 : 0.91, r = tall ? 0.39 : 0.29, profile = [[0, 0.64], [0.026, 0.78], [0.051, 0.74], [0.33, 0.9], [0.346, 1], [0.409, 1], [0.414, 0.87], [0.37, 0.84]].map(([h, v]) => [h * s, v * r]);
  clay.ring(x, 0.058, z, profile, lite ? 8 : 13, tall ? 6912343 : 9658955), clay.ring(x, 0.058, z, [[0.369 * s, 0.84 * r], [0.369 * s, 9e-3]], 9, 4929832); for (let n = 0; n < (lite ? 12 : 23); n++) {
   const u = rand(), v = tall ? 1.25 : 0.74, a = tau * n * 0.618 + 0.06 * rand(), h = (0.29 + u * 0.76) * v, l = (0.19 + 0.25 * (1 - u)) * v;
   blade(leaf, [x, 0.057 + s * 0.369, z], a, l, h, 0.075 + rand() * 0.038, (1 - u) * 0.163, veins[n % veins.length]);
  }
  if (!lite) for (let j = 0; j < 3; j++) {
   const h = 0.41 * s + 0.48 + rand() * 0.13, a = tau * rand(), p = [x + 0.12 * Math.sin(a), h, z + 0.14 * Math.cos(a)]; k.beam([x, 0.28, z], p, 0.013, 4876085);
   for (let n = 0; n < 5; n++) blade(leaf, p, n * tau / 5, 0.076, 0.079, 0.026, 0.018, j % 2 ? 13985597 : 16756299);
  }
 };
 function silk(x, y, z, attach, size = 1, shade = 16102702) {
  const profile = [[-0.197, 0.079, 0.7], [-0.17, 0.128, 0.9], [-0.112, 0.164, 1], [-5e-3, 0.182, 1.1], [0.112, 0.161, 1], [0.17, 0.126, 0.93], [0.196, 0.075, 0.8]].map(([dy, r, v]) => [dy * size, r * size, v]);
  lamps.ring(x, y, z, profile, lite ? 8 : 12, shade); for (const h of [-0.199, 0.195]) k.box(x, y + h * size, z, 0.139 * size, 0.03 * size, 0.139 * size, 8544829);
  if (k.box(x, y - 0.269 * size, z, 0.027 * size, 0.13 * size, 0.027 * size, 11615779), attach > y + 0.196 * size && k.beam([x, attach, z], [x, y + 0.196 * size, z], 0.013, 5392693), !lite) for (const [v, r] of [[0.06, 0.175], [-0.06, 0.175]]) clay.ring(x, y, z, [[v * size, r * size], [(v + 9e-3) * size, r * size]], 12, 10642213);
 }
 function cup(x, y, z) {
  clay.ring(x, y, z, [[0, 0.041], [0.012, 0.044], [0.094, 0.05], [0.099, 0.045], [0.084, 0.044]], lite ? 6 : 9, 16050903), clay.ring(x, y, z, [[0.084, 0.0435], [0.084, 3e-3]], 8, 9262385);
 }
 function tree(x, z) {
  const canopy = materialPrng(715733), trunk = [[x, 0.01, z], [x + 0.028, 1.35, z - 0.03], [x - 0.22, 2.87, z + 0.21], [x - 0.21, 3.65, z + 0.24], [x - 0.52, 4.34, z + 0.17]];
  for (let i = 1; i < trunk.length; i++) k.beam(trunk[i - 1], trunk[i], 0.18 - i * 0.016, 6640190, void 0, k.solid); for (let j = 0; j < 12; j++) {
   const a = j * 2.4, u = 0.71 + rand() * 0.77, origin = trunk[2 + j % 2], tip = [x - 0.25 + Math.sin(a) * u, 3.81 + rand() * 1.28, z + 0.3 + Math.cos(a) * u];
   k.beam(origin, tip, 0.063, 6640190, void 0, k.solid);
   const r = 0.47 + canopy() * 0.223, h = r * (0.69 + canopy() * 0.24), mass = [[-0.64, 7e-3, 0.26], [-0.52, 0.61, 0.6], [-0.087, 0.935, 0.74], [0.25, 0.998, 0.81], [0.7, 0.719, 0.94], [0.88, 0.419, 1.1], [0.96, 4e-3, 1.1]];
   leaf.ring(...tip, mass.map(([a2, b, c]) => [a2 * h, b * r * 0.724, c]), lite ? 6 : 9, veins[j % 6]); const count = lite ? 7 : 12; for (let i = 0; i < count; i++) {
    const angle = i * tau / count + canopy() * 0.49, len = (0.84 + canopy() * 0.56) * r, p = [tip[0] + len * Math.cos(angle), tip[1] + (canopy() - 0.48) * h, tip[2] + len * Math.sin(angle)];
    k.beam(tip, p, lite ? 0.028 : 0.024, 6640190, void 0, k.solid); for (let q = 0; q < (lite ? 3 : 6); q++) {
     const phase = angle + tau * q / 6; blade(leaf, p, phase, 0.17 + canopy() * 0.24, 0.033 + canopy() * 0.18, 0.092 + canopy() * 0.078, canopy() * 0.18, veins[(i + q) % 6]);
    }
   }
  }
 }
 function vines(x, y, z, scale = 1) {
  let p = [x, y, z]; for (let i = 0; i < 9; i++) {
   const t = [p[0] + (rand() - 0.5) * 0.11, p[1] - 0.126 * scale, p[2] + (rand() - 0.5) * 0.08];
   after.beam(p, t, 0.013, 6056759), blade(wild, p, i * 2.4, 0.128 * scale, -0.029, 0.068 * scale, 0.083, veins[i % 6]), p = t;
  }
 }
 return { potted, cup, silk, tree, vines, end() { clay.end(), leaf.end(), lamps.end(), wild.end(); } };
}
export { cafeCraft, cafeSurfaces };
