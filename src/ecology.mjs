import { addEastPlanting } from "./east-planting.mjs";
import { mapRoad as eastMap } from "./campus-packs/campus-road-plan.mjs";
import { createRoadPlantFit } from "./campus-packs/campus-road-ecology.mjs";
function buildEcology(THREE, api) {
 const { scene, present, after } = api, cfg = api.ecology ?? {
  palms: [[-33, 34], [-33, 24], [-33, 14], [-33, 4], [33, -14], [33, -24], [33, -34]], figs: [[-113, 11, 1.1], [-121, 7, 0.84], [-123, 16, 0.9], [88, 2, 1.18], [98, -24, 1.1]],
  beds: [[-33, 23, 1.75, 28], [-119, 11, 6, 11], [86, 6, 12, 4]], groves: [[139, -79, 36, 62, 56], [123, -27, 26, 36, 30], [103, 9, 42, 23, 22]], debris: [[-32, 30, 2.1], [-113, 7, 2], [35, -26, 2.2]]
 }, tau = Math.PI * 2, { sin, cos } = Math, trunks = [], meshes = []; let state = (cfg.seed ?? 178408) >>> 0;
 const rand = () => (state = Math.imul(state, 1664525) + 1013904223 >>> 0) / 4294967296, between = (a, b) => a + (b - a) * rand(), pick = (a) => a[Math.floor(rand() * a.length)], at = (p, a, r, h = 0) => [p[0] + cos(a) * r, p[1] + h, p[2] + sin(a) * r], add = (a, b, m = 1) => [a[0] + b[0] * m, a[1] + b[1] * m, a[2] + b[2] * m], mix = (a, b, t) => [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]), a[2] + t * (b[2] - a[2])], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = (a) => {
  const n = Math.hypot(...a) || 1; return a.map((x) => x / n);
 }, O = [0, 0, 0], Y = [0, 1, 0], materials = /* @__PURE__ */ new Set(), palette = /* @__PURE__ */ new Map(), leafMaterial = new THREE.MeshLambertMaterial({ vertexColors: !0, side: THREE.DoubleSide });
 leafMaterial.name = "Setapak \u2022 hand-coloured foliage", leafMaterial.emissive.setHex(1185805), leafMaterial.emissiveIntensity = 0.42, materials.add(leafMaterial);
 const floors = [], hills = [], walls = []; let base = 0; for (const o of scene.children) {
  if (!o.isMesh || o.isInstancedMesh) continue; const { x, y, z } = o.position, g = o.geometry, p = g.parameters || {}, scale = o.scale;
  if (g.type === "SphereGeometry" && y < 0 && scale.x > 8 && scale.z > 8) { hills.push([x, y, z, scale.x * p.radius, scale.y * p.radius, scale.z * p.radius]); continue; }
  const plane = g.type === "PlaneGeometry" && Math.abs(Math.cos(o.rotation.x)) < 0.01; if (!plane && g.type !== "BoxGeometry") continue;
  const w = scale.x * p.width, d = plane ? scale.y * p.height : scale.z * p.depth, h = plane ? 0 : p.height * scale.y; if (w < 0.45 || d < 0.45) continue;
  const row = [x, z, w / 2, d / 2, cos(o.rotation.y), sin(o.rotation.y), y + h / 2];
  w > 65 && d > 65 && y < 0.1 ? base = y : y + h / 2 <= 0.115 && y + h / 2 >= -0.15 ? floors.push(row) : h > 2.2 && y - h / 2 < 0.2 && w > 2 && d > 2 && walls.push(row);
 }
 const covers = (x, z, [a, b, u, v, c, s], margin = 0) => Math.abs((x - a) * c - (z - b) * s) < u + margin && Math.abs((x - a) * s + (z - b) * c) < v + margin;
 function level(x, z, y) { if (y !== void 0) return y; let result = base; for (const f of floors) f[6] > result && covers(x, z, f) && (result = f[6]); return result; }
 function hillTop(x, z, y) {
  let height = y; for (const [a, b, c, rx, ry, rz] of hills) { const q = 1 - ((x - a) / rx) ** 2 - ((z - c) / rz) ** 2; q > 0 && (height = Math.max(height, b + Math.sqrt(q) * ry)); }
  return height;
 }
 function prototype(draw) {
  const pos = [], rgb = [];
  function tri(a, b, c, color, v = 1) {
   pos.push(...a, ...b, ...c), palette.has(color) || palette.set(color, new THREE.Color(color)); const { r, g, b: blue } = palette.get(color);
   for (let k = 0; k < 3; k++) rgb.push(r * v, g * v, blue * v);
  }
  function quad(a, b, c, d, col, v = 1) { tri(a, b, c, col, v), tri(c, d, a, col, v); }
  function rod(a, b, r0, r1, col, n = 5) {
   const axis = norm(add(b, a, -1)), i = norm(cross(axis, Math.abs(axis[1]) > 0.94 ? [1, 0, 0] : Y)), j = cross(axis, i), rim = (p, r, t) => add(add(p, i, r * cos(t)), j, r * sin(t));
   let A = rim(a, r0, 0), B = rim(b, r1, 0);
   for (let k = 1; k <= n; k++) { const angle = k * tau / n, C = rim(a, r0, angle), D = rim(b, r1, angle); quad(A, C, D, B, col, k % 3 === 0 ? 0.89 : 1), A = C, B = D; }
  }
  function crown(p, rx, ry, rz, col, n = 7, angular = !1) {
   const r = rand() * tau, rim = Array.from({ length: n }, (_, k) => {
    const a = r + k * tau / n, s = between(0.78, 1.22); return [p[0] + rx * s * cos(a), p[1] + ry * between(-0.32, 0.19), p[2] + rz * s * sin(a)];
   }), tip = [p[0] + rx * 0.16, p[1] + ry, p[2] - rz * 0.1], base2 = [p[0], p[1] - ry * 0.78, p[2]]; for (let k = 0; k < n; k++) {
    const a = rim[k], b = rim[(k + 1) % n]; if (tri(base2, a, b, col, between(0.48, 0.75)), angular) tri(tip, b, a, col, between(0.94, 1.13));
    else { const u = add(mix(a, tip, 0.26), Y, ry * 0.31), v = add(mix(b, tip, 0.26), Y, ry * 0.31); quad(a, b, v, u, col, between(0.78, 0.98)), tri(tip, v, u, col, between(0.96, 1.16)); }
   }
  }
  function blade(p, a, len, rise, arch, w, col) {
   const mid = at(p, a, len * 0.48, rise * 0.5 + arch), tip = at(p, a, len, rise), l = at(mid, a + tau * 0.25, w, -w * 0.37), r = at(mid, a - tau * 0.25, w, -w * 0.42);
   tri(p, l, mid, col, 0.83), tri(l, tip, mid, col, 1.05), tri(p, mid, r, col, 0.69), tri(mid, tip, r, col, 0.91);
  }
  function frond(p, a, len, rise, arch, w, col, n) {
   const center = (t) => at(p, a, len * t, rise * t + 4 * arch * t * (1 - t)); for (let j = 0; j < n; j++) {
    const t = j / n, q = (j + 1) / n, U = center(t), V = center(q), m = (t + q) * 0.5, side = a + tau * 0.25, s = w * (0.3 + 0.7 * sin(Math.PI * m)) * (1 - 0.38 * m), L = at(U, side, 0.032 * len * (1 - t)), R = at(V, side, 0.032 * len * (1 - q));
    j === n - 1 ? tri(U, L, V, col, 0.84) : quad(U, L, R, V, col, 0.84); for (const sign of [-1, 1]) {
     const offset = side + sign * 0.23, root = sign === 1 ? L : U, end = sign === 1 ? R : V, tip = at(at(center(Math.min(1, m + 0.046)), offset, sign * s), a, len * 0.045, -s * 0.56), elbow = at(at(U, offset, sign * s * 0.67), a, len * 0.047, -s * 0.27), colorScale = between(0.83, 1.13);
     tri(root, elbow, end, col, colorScale * 0.86), tri(elbow, tip, end, col, colorScale);
    }
   }
  }
  draw({ tri, quad, rod, crown, blade, frond }); const geometry = new THREE.BufferGeometry();
  return geometry.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)), geometry.setAttribute("color", new THREE.Float32BufferAttribute(rgb, 3)), geometry.computeVertexNormals(), geometry.computeBoundingSphere(), geometry;
 }
 const m4 = new THREE.Matrix4(), shade = new THREE.Color(), place = (x, y, z, s = 1, yaw = rand() * tau, sy = s, sz = s, tone = between(0.82, 1.12)) => [x, y, z, s, yaw, sy, sz, tone];
 function batch(group, name, locations, draw, casts = !1, material = leafMaterial) {
  if (!locations.length) return; const geo = typeof draw == "function" ? prototype(draw) : draw, mesh = new THREE.InstancedMesh(geo, material, locations.length);
  mesh.name = "Setapak \u2022 " + name, mesh.castShadow = casts && cfg.shadows !== !1, mesh.receiveShadow = cfg.shadows !== !1 && material === leafMaterial;
  for (let i = 0; i < locations.length; i++) {
   const [x, y, z, s, angle, sy, sz, v] = locations[i];
   m4.makeRotationY(angle), m4.scale(new THREE.Vector3(s, sy, sz)), m4.setPosition(x, y, z), mesh.setMatrixAt(i, m4), material === leafMaterial && mesh.setColorAt(i, shade.setRGB(v, v, v));
  }
  mesh.computeBoundingSphere?.(), group.add(mesh), meshes.push(mesh);
 }
 const roadFitter = createRoadPlantFit({
  recurve: scene.userData.campusMalinjaRecurve === !0, open: (x, z, r) => !walls.some((f) => covers(x, z, f, r)) && !floors.some((f) => covers(x, z, f, r))
 }), roadFit = roadFitter.fit, palms = [], figs = [], forest = [], beds = [], flowers = [], weeds = [], wild = [], dry = [], chips = [], paper = [], shadePads = [], wall = [], clearBoles = cfg.clearBoles === !0, figRadius = clearBoles ? 0.3 : 0.6, figFootprint = clearBoles ? 0.5 : 0.94;
 for (const [type, rows, locations] of [["palm", cfg.palms, palms], ["fig", cfg.figs, figs]])
  for (const [px, pz, s = 1, floor] of rows ?? []) {
   const [x, z] = roadFit(type, px, pz, (type === "fig" ? figFootprint : 0.46) * s), y = level(x, z, floor), fig = type === "fig", angle = rand() * tau;
   locations.push(place(x, y, z, s, angle, s * between(0.92, 1.08))), trunks.push({ x, y, z, r: (fig ? figRadius : 0.25) * s, type }), shadePads.push(place(x, y + 0.024, z, s * (fig ? 4.6 : 1.7), angle, 1, s * (fig ? 3.9 : 1.45)));
   const count = fig ? 5 : 2;
   for (let j = 0; j < count; j++) { const a = angle + j * tau / count, r = between(0.32, fig ? 1.26 : 0.67) * s; wild.push(place(x + cos(a) * r, y, z + sin(a) * r, between(0.65, 1.21) * s)); }
   fig || dry.push(place(x, y + 0.035, z, s * 0.87, angle));
  }
 for (const [x, z, w, d, count = 25, floor] of cfg.groves ?? []) {
  const nx = Math.max(1, Math.round(Math.sqrt(count * w / d))), nz = Math.ceil(count / nx); for (let j = 0; j < count; j++) {
   const u = x + w * ((j % nx + between(0.13, 0.87)) / nx - 0.5), v = z + d * ((Math.floor(j / nx) + between(0.13, 0.87)) / nz - 0.5), sy = between(0.72, 1.48), s = sy * between(0.8, 1.21), angle = rand() * tau, y0 = level(u, v, floor), top = floor === void 0 ? hillTop(u, v, y0) : floor, slope = top > y0 + 0.16, y = slope ? top - 0.46 : y0;
   if (!slope && (walls.some((b) => covers(u, v, b, 1.3)) || floors.some((b) => covers(u, v, b, 0.55)))) continue;
   const [tx, tz] = roadFit("canopy", u, v, 0.5 * s), ground = tx === u && tz === v ? y : level(tx, tz, floor), ty = tx === u && tz === v ? y : floor !== void 0 ? ground : Math.max(ground, hillTop(tx, tz, ground) - 0.46);
   forest.push(place(tx, ty, tz, s, angle, sy, s, between(0.61, 1.14))), trunks.push({ x: tx, y: ty, z: tz, r: 0.38 * s, type: "canopy" }), !slope && (shadePads.push(place(tx, ty + 0.022, tz, s * 3.8, angle, 1, s * 3.3)), j % 3 === 0 && wild.push(place(tx + 0.8, ty, tz, between(0.7, 1.3))));
  }
 }
 for (const [px, pz, w, d, floor, angle = 0, spacing = 1.65] of cfg.beds ?? []) {
  const [x, z] = roadFit("bed", px, pz, Math.hypot(w, d) * 0.5 + 0.25), cell = Number.isFinite(spacing) && spacing >= 1 ? spacing : 1.65, nx = Math.max(1, Math.ceil(w / cell)), nz = Math.max(1, Math.ceil(d / cell)), coord = (a, b) => [x + a * cos(angle) + b * sin(angle), floor, z - a * sin(angle) + b * cos(angle)];
  for (let j = 0; j < nx * nz; j++) {
   const u = (j % nx + 0.5) / nx - 0.5, v = (Math.floor(j / nx) + 0.5) / nz - 0.5, [a, , b] = coord(u * w + between(-0.08, 0.08), v * d + between(-0.08, 0.08)), y = level(a, b, floor), scale = Math.min(1.24, (w / nx + d / nz) * 0.41);
   beds.push(place(a, y, b, w / nx * 0.89, angle + between(-0.55, 0.55), between(0.74, 0.98) * scale, d / nz * 0.89)), j % 3 !== 2 && flowers.push(place(a, y, b, scale, rand() * tau, scale * 0.92));
   const [wx, , wz] = coord(u * w + between(-0.46, 0.46) * scale, v * d + between(-0.46, 0.46) * scale);
   (j % 3 === 1 ? wild : weeds).push(place(wx, level(wx, wz, floor), wz, between(0.94, 1.6) * scale));
  }
 }
 for (const [x, z, r = 2, floor] of cfg.debris ?? []) {
  const scatter = (s, layer, h) => { const a = tau * rand(), dist = Math.sqrt(rand()) * r, u = x + cos(a) * dist, v = z + sin(a) * dist; layer.push(place(u, level(u, v, floor) + h, v, s)); };
  for (let j = 0; j < 6; j++) scatter(between(0.54, 1.28), chips, 7e-3); for (let j = 0; j < 2; j++) scatter(between(0.93, 1.2), paper, 0.024 + rand() * 0.012);
  for (let j = 0; j < 3; j++) scatter(between(0.32, 0.78), weeds, 0);
 }
 for (const [x, z, top, w, drop, yaw = 0] of cfg.vines ?? []) {
  const count = Math.max(1, Math.ceil(w / 1.4)); for (let j = 0; j < count; j++) {
   const a = w * ((j + between(0.35, 0.65)) / count - 0.5), len = drop * between(0.4, 1), sz = between(0.85, 1.24);
   wall.push(place( x + a * cos(yaw) + sin(yaw) * 0.08, top, z - a * sin(yaw) + cos(yaw) * 0.08, w / count / 1.4, yaw, len / 3, sz, between(0.77, 1.07) ));
  }
 }
 const figSkirt = [], groveSkirt = [];
 function foliageEdge(list, p, rx, ry, rz, n, top = !1) {
  for (let j = 0; j < n; j++) {
   const a = tau * (j + 0.17) / n, t = top ? j % 2 ? -0.42 : -0.61 : j % 2 ? 0.53 : 0.24; list.push([[p[0] + rx * cos(a) * 0.81, p[1] - ry * t, p[2] + rz * sin(a) * 0.82], a, rx * 1.04, ry * 1.15]);
  }
 }
 // Keep the planted wall on its own spacing without advancing the grove RNG.
 for (const [i, [x, z]] of (scene.userData.dtarPalms ?? []).entries()) {
  const y = .72, scale = 1.12 + .04 * (i % 3);
  palms.push(place(x, y, z, scale, i * 2.4, scale, scale, .96));
  trunks.push({ x, y, z, r: .25 * scale, type: "palm" });
 }
 batch(scene, "royal palms", palms, ({ rod, frond, crown }) => {
  const stem = (t) => [0.53 * t * t - 0.17 * t, 7.35 * t, 0.2 * sin(3 * t)]; for (let j = 0; j < 10; j++) {
   const t = j / 10, r = 0.21 + 0.095 * Math.exp(-11 * t) - 0.074 * t, c = j >= 8 ? 8492115 : j % 3 ? 11706500 : 9734261;
   rod(stem(t), stem(t + 0.1), r, r - 8e-3, c, 7), j < 8 && rod(stem(t), stem(t + 9e-3), r + 5e-3, r + 5e-3, 7956819, 7);
  }
  const head = stem(1); for (let j = 0; j < 12; j++) {
   const a = j * 2.39996, h = j < 5 ? between(-1.92, -1.24) : j < 10 ? between(-0.63, 0.23) : between(1.14, 1.8), col = j < 5 ? pick([4221250, 5534784]) : pick([6523712, 8825164, 6659154]);
   frond(head, a, j < 10 ? between(2.78, 3.52) : 1.95, h, between(0.91, 1.31), between(0.44, 0.62), col, 12);
  }
  for (let j = 0; j < 5; j++) crown(at(head, j * 2.4, 0.18, -0.33 - j % 2 * 0.13), 0.14, 0.19, 0.14, 11639875, 5, !0);
 }, !0), batch(scene, "strangler figs", figs, ({ rod, crown, blade }) => {
  const fork = [0.27, 3.37, 0.08]; rod([0, -0.08, 0], fork, clearBoles ? 0.3 : 0.62, clearBoles ? 0.27 : 0.45, 7888195, 8); for (let k = 0; k < 7; k++) {
   const a = k * tau / 7, root = at(O, a, between(1.1, 1.8), 0.018), heel = at(O, a, 0.46, 0.86);
   clearBoles || (rod(root, heel, 0.053, 0.23, 8940624), rod(heel, at(fork, a + 0.48, 0.37, -0.34), 0.23, 0.106, 8676935));
   const knee = at(fork, a, between(1, 1.92), between(0.86, 1.38)), bough = at(knee, a + 0.24, between(1.23, 1.88), between(1.13, 1.9));
   rod(fork, knee, 0.32, 0.21, 7888195), rod(knee, bough, 0.21, 0.116, 7297094); const branch = at(knee, a - 0.75, 1.47, 1.41);
   rod(knee, branch, 0.127, 0.048, 7888195, 4), foliageEdge(figSkirt, bough, 2.61, 1.55, 2.07, 8), foliageEdge(figSkirt, bough, 2.84, 1.62, 2.26, 7, !0);
   for (let j = 0; j < 5; j++) { const tip = at(bough, a + j * 1.37, 0.64 + j * 0.28, 0.24 + j % 2 * 0.63); foliageEdge(figSkirt, tip, 0.62, 0.48, 0.59, 3, j % 2 === 0); }
   for (let j = 0; j < 13; j++) {
    const a2 = j * 2.399963 + k, radius = 0.39 + Math.sqrt(j / 12) * 1.72, bud = at(bough, a2, radius, 0.14 + between(-0.27, 0.84)), tone = pick([4943170, 5797702, 5729862, 6520649]);
    crown(bud, between(0.38, 0.75), between(0.34, 0.67), between(0.41, 0.71), tone, 9); for (let l = 0; l < 10; l++) {
     const ra = a2 + l * 2.4; blade(at(bud, ra, between(0.18, 0.64), between(-0.2, 0.39)), ra, between(0.11, 0.27), between(-0.1, 0.06), 0.031, between(0.045, 0.083), tone);
    }
   }
   for (let j = 0; j < 7; j++) crown(at(branch, j * 2.4, between(0.22, 0.78), between(-0.21, 0.56)), 0.51, 0.46, 0.57, 4679746, 8); for (let j = 0; j < 2; j++) {
    const p = mix(knee, bough, 0.19 + j * 0.17), floor = k % 3 === 0 && j === 0 ? 0 : between(2.11, 3.61);
    clearBoles || rod([p[0] + 0.086, floor, p[2]], p, floor === 0 ? 0.069 : 8e-3, 0.046, 7494211, 3);
   }
  }
  foliageEdge(figSkirt, [0.27, 7.55, 0.14], 3.62, 1.66, 3.06, 12, !0); for (let j = 0; j < 30; j++) {
   const a = j * 2.399963, f = Math.sqrt(j / 29), pt = at([0.27, 7.55, 0.14], a, f * 3.45, between(0.1, 0.92) - f * 0.59);
   crown(pt, between(0.49, 0.89), between(0.42, 0.86), between(0.45, 0.82), pick([6850123, 5994820, 7702859]), 10);
   for (let l = 0; l < 8; l++) { const ra = a + l * 2.4; blade(at(pt, ra, between(0.23, 0.61), between(0.08, 0.54)), ra, 0.21, -0.016, 0.025, 0.064, 7440199); }
  }
 }, !0), batch(scene, "hillside canopy", forest, ({ rod, crown }) => {
  rod(O, [0.65, 6.2, 0.19], 0.41, 0.16, 6510404, 5); for (let j = 0; j < 4; j++) {
   const p = at([0.48, 5.35, 0.12], j * 2.4, 1.8, between(0.4, 1.69));
   rod([0.38, 3.88, 0.11], p, 0.19, 0.081, 6510404, 3), foliageEdge(groveSkirt, p, 2.88, 1.74, 2.52, 5), crown(p, 2.92, 1.95, 2.54, pick([4484681, 5405259, 3958857]), 7, !0);
  }
  foliageEdge(groveSkirt, [0.51, 7.9, 0.1], 3.62, 2.17, 3.28, 9, !0), crown([0.51, 7.9, 0.1], 3.41, 1.82, 3.14, 7573836, 8);
 }); let sprays; if (typeof document < "u" && (forest.length || figs.length) && cfg.sprays !== !1) {
  const c = document.createElement("canvas"); c.width = 384, c.height = 256; const ctx = c.getContext("2d"); if (ctx) {
   let edgeGeom = function(list) {
    const pos = [], uv = []; for (const [p, a, w, h] of list) {
     const low = at(p, a, 0.18 * w, -0.46 * h), high = at(p, a, -0.06 * w, 0.54 * h), left = at(low, a + Math.PI / 2, -0.51 * w), right = at(low, a + Math.PI / 2, 0.51 * w), tl = at(high, a + Math.PI / 2, -0.53 * w), tr = at(high, a + Math.PI / 2, 0.53 * w);
     pos.push(...left, ...right, ...tr, ...left, ...tr, ...tl), uv.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1);
    }
    const g = new THREE.BufferGeometry();
    return g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)), g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)), g.computeVertexNormals(), g;
   }; const saved = state; state = 350024, ctx.lineCap = "round"; for (let j = 0; j < 31; j++) {
    const x = between(86, 302), y = between(30, 126), a = tau * j / 31, r = between(43, 98), tx = Math.max(26, Math.min(354, x + cos(a) * r)), ty = Math.max(21, Math.min(228, y + sin(a) * r + 37));
    ctx.strokeStyle = "#506238", ctx.lineWidth = 1.35, ctx.beginPath(), ctx.moveTo(x, y), ctx.quadraticCurveTo((tx + x) / 2, y + 20, tx, ty), ctx.stroke(); for (let k = 0; k < 13; k++) {
     const u = k / 12, px = x + (tx - x) * u, py = y + (ty - y) * u, dir = a + (k % 2 ? 1 : -1) * between(0.52, 1.19), w = between(3, 8), l = between(11, 27);
     ctx.save(), ctx.translate(px, py), ctx.rotate(dir), ctx.fillStyle = pick(["#597442", "#74894b", "#637d43", "#929950", "#657e3b", "#485f3e"]), ctx.beginPath(), ctx.moveTo(0, 0), ctx.bezierCurveTo(l * 0.3, -w, l * 0.7, -w, l, 0), ctx.bezierCurveTo(l * 0.72, w, l * 0.39, w, 0, 0), ctx.fill(), ctx.fillStyle = "rgba(30,64,30,.22)", ctx.beginPath(), ctx.moveTo(0, 0), ctx.lineTo(l, 0), ctx.bezierCurveTo(l * 0.72, w, l * 0.39, w, 0, 0), ctx.fill(), ctx.restore();
    }
   }
   state = saved, sprays = new THREE.CanvasTexture(c), sprays.colorSpace = THREE.SRGBColorSpace;
   const fringe = new THREE.MeshLambertMaterial({ map: sprays, side: THREE.DoubleSide, alphaTest: 0.41, emissive: 1385996, emissiveIntensity: 0.68 });
   materials.add(fringe), figs.length && batch(scene, "fig branchlets", figs, edgeGeom(figSkirt), !1, fringe), forest.length && batch(scene, "canopy branchlets", forest, edgeGeom(groveSkirt), !1, fringe);
  }
 }
 if (batch(scene, "bird\u2019s-nest ferns", beds, ({ blade }) => {
  for (let j = 0; j < 16; j++) {
   const inner = j > 10; blade(
    O, j * 2.39996, inner ? between(0.16, 0.47) : between(0.54, 0.91), inner ? between(0.61, 0.94) : between(0.13, 0.45), 0.21, between(0.1, 0.17), inner ? 9219665 : pick([4815953, 3763270, 6723908])
   );
  }
 }), batch(present, "scarlet ixora", flowers, ({ crown, blade, rod }) => {
  for (let j = 0; j < 3; j++) {
   const a = j * tau / 3, p = at(O, a, 0.31, between(0.76, 0.95)); rod(O, p, 0.018, 0.013, 5668933, 3), blade(mix(O, p, 0.7), a + 0.7, 0.26, 0.15, 0.06, 0.089, 4353344);
   for (let k = 0; k < 3; k++) crown( at(p, k * tau / 3, 0.062, k === 1 ? 0.05 : 0), 0.095, 0.086, 0.092, k === 1 ? 16751948 : 15487294, 5, !0 );
  }
 }), batch(after, "wild ginger and velvet ferns", wild, ({ frond, blade }) => {
  for (let j = 0; j < 7; j++) {
   const a = j * 2.4;
   j < 4 ? frond(O, a, between(0.85, 1.31), between(0.23, 0.49), 0.47, 0.236, 5403965, 5) : blade(O, a, between(0.31, 0.75), between(0.78, 1.29), 0.27, 0.157, pick([6718782, 9544011]));
  }
 }), batch(after, "lalang and seed heads", weeds, ({ tri, rod, blade }) => {
  for (let j = 0; j < 21; j++) {
   const a = j * 2.4, p = at(O, a, rand() * 0.27), size = between(0.24, 0.87), tip = at(p, a, size * 0.7, size), knee = at(p, a, size * 0.14, size * 0.57), rim = at(knee, a + 1.57, 0.04), col = pick([8753223, 7961410, 9611610, 5400629]);
   tri(p, knee, rim, col, 0.68), tri(knee, tip, rim, col), j < 3 && (rod(p, tip, 9e-3, 6e-3, 11116385, 3), blade(tip, a, 0.11, 0.17, 0.022, 0.024, 14731912));
  }
 }), batch(after, "fallen palm fronds", dry, ({ frond }) => {
  frond([0.07, 0.02, 0.02], 0.23, 2.47, 0.047, 0.145, 0.44, 9465915, 8);
 }), batch(after, "pothos on eaves", wall, ({ rod, tri }) => {
  const heart = (p, sign, s, col) => {
   const side = sign * s, a = add(p, [0.22 * side, 0.028 * s, 0.067]), b = add(p, [-0.092 * side, -0.17 * s, 0.04]), mid = add(p, [0.112 * side, -0.139 * s, 0.133]), tip = add(p, [0.168 * side, -0.37 * s, 0.085]);
   tri(p, a, mid, col, 0.91), tri(p, mid, b, col, 0.7), tri(a, tip, mid, col, 1.08), tri(b, mid, tip, col, 0.89);
  }; for (let j = 0; j < 3; j++) {
   const start = [(j - 1) * 0.46, 0, 0.08], len = j === 1 ? 3 : between(1.12, 2.62); let prev = start; for (let k = 1; k <= 10; k++) {
    const p = [start[0] + 0.103 * sin(k * 1.6 + j), -len * k / 10, 0.097 + 0.035 * cos(k)]; rod(prev, p, 0.019, 0.015, 4346673, 3);
    const sign = k % 2 ? 1 : -1, s = (1 - k * 0.048) * between(0.88, 1.21);
    heart(mix(prev, p, 0.21), sign, s, pick([6719041, 9346113, 5337921])), k <= 6 && heart(mix(prev, p, 0.63), -sign, s * 0.85, pick([4288826, 7639869])), prev = p;
   }
  }
 }), batch(after, "weathered concrete chips", chips, ({ crown }) => {
  for (let j = 0; j < 5; j++) { const s = between(0.054, 0.147); crown(at(O, j * 2.48, rand() * 0.4, s * 0.28), s, s * 0.51, s * 0.68, pick([10062707, 7499360, 12302246]), 5, !0); }
 }), batch(after, "rain-curled notices", paper, ({ quad, tri }) => {
  quad([-0.11, 0, -0.15], [-0.11, 0, 0.15], [0.11, 0, 0.15], [0.11, 0, -0.15], 13551527), tri([0.035, 0, 0.15], [0.11, 0.044, 0.175], [0.11, 0, 0.081], 15918524); for (let i = 0; i < 5; i++) {
   const z = -0.1 + 0.023 * i, w = i === 0 ? 0.061 : 0.085; quad([-0.084, 3e-3, z], [-0.084, 3e-3, z + 7e-3], [w, 3e-3, z + 7e-3], [w, 3e-3, z], i === 0 ? 10042420 : 7499104);
  }
 }), shadePads.length && cfg.contacts !== !1) {
  const geo = new THREE.BufferGeometry(), pos = [], rgba = []; for (let k = 0; k < 14; k++) {
   const a = k * tau / 14, b = (k + 1) * tau / 14; pos.push(0, 0, 0, cos(b), 0, sin(b), cos(a), 0, sin(a)), rgba.push(0.035, 0.058, 0.04, 0.51, 0.035, 0.058, 0.04, 0, 0.035, 0.058, 0.04, 0);
  }
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)), geo.setAttribute("color", new THREE.Float32BufferAttribute(rgba, 4));
  const shadeMat = new THREE.MeshBasicMaterial({ vertexColors: !0, transparent: !0, depthWrite: !1, polygonOffset: !0, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  materials.add(shadeMat), batch(scene, "soft contact shadows", shadePads, geo, !1, shadeMat);
 }
 const nature = { trunks, meshes, roadPlantMoves: roadFitter.moved, dispose() {
  for (const mesh of meshes)
   mesh.removeFromParent(), mesh.geometry.dispose(), mesh.dispose?.();
  for (const mat of materials) mat.dispose(); sprays?.dispose();
 } }, fullEast = cfg.groves?.some(([x]) => x > 224); return (cfg.eastPlanting ?? fullEast) && (nature.east = addEastPlanting(THREE, nature, eastMap)), nature;
}
export { buildEcology };
