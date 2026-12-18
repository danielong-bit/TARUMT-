import { labelRect } from "./arrival-materials.mjs";
const TAU = Math.PI * 2, up = 0.089;
function arrivalKit(T, a, materials, zone, anchor, angle, seed) {
 const [X, Z] = anchor, C = Math.cos(angle), S = Math.sin(angle), lite = !!a.lite, world = (u, v) => [X + C * u + S * v, Z + C * v - S * u], ground = (x, z) => [C * (x - X) - S * (z - Z), S * (x - X) + C * (z - Z)], rng = () => (seed = Math.imul(seed, 1103515245) + 12345 >>> 0) / 4294967296, makeLayer = (target, id, far = 0) => {
  const g = new T.Group(); g.name = "Arrival \xB7 " + zone + " / " + id; const mount = far ? new T.LOD() : g;
  return far && (mount.name = g.name + " \xB7 LOD", mount.addLevel(g, 0), mount.addLevel(new T.Group(), far, 0.14)), mount.position.set(X, 0, Z), mount.rotation.y = angle, target.add(mount), g;
 }, layers = {
  shell: makeLayer(a.scene, "structure"), close: makeLayer(a.scene, "approach", lite ? 46 : 62), now: makeLayer(a.present || a.scene, "present day", lite ? 49 : 61),
  after: makeLayer(a.after || a.scene, "overgrowth", lite ? 56 : 72)
 }; let layer = "shell", elevatedPad = null, padThreshold = 2.6;
 function onPad(point, fn, minHeight = 2.6) {
  const prev = elevatedPad, threshold = padThreshold;
  elevatedPad = point; padThreshold = minHeight;
  try { return fn(); } finally { elevatedPad = prev; padThreshold = threshold; }
 }
 function set(v) { if (!layers[v]) throw Error("Unknown layer " + v); layer = v; }
 function inLayer(name, fn) { const prev = layer; layer = name, fn(), layer = prev; }
 const shape = {
  box: new T.BoxGeometry(), pole: new T.CylinderGeometry(0.5, 0.5, 1, lite ? 6 : 8), coin: new T.CylinderGeometry(0.5, 0.5, 1, lite ? 16 : 28),
  taper: new T.CylinderGeometry(0.5, 0.345, 1, lite ? 8 : 11), bud: new T.IcosahedronGeometry(0.5, 0)
 }; for (const g of Object.values(shape)) {
  const p = g.attributes.position, c = []; for (let j = 0; j < p.count; j++) { const v = Math.min(1, 0.947 + 0.12 * p.getY(j)); c.push(v, v, v); }
  g.setAttribute("color", new T.Float32BufferAttribute(c, 3));
 }
 const V = new T.Vector3(), rot = new T.Quaternion(), E = new T.Euler(), M = new T.Matrix4(), scale = new T.Vector3(), dir = new T.Vector3(), upV = new T.Vector3(0, 1, 0), color = new T.Color(), batches = /* @__PURE__ */ new Map(), faces = /* @__PURE__ */ new Map(), labels = [], collision = [], stats = { draws: 0, triangles: 0, instances: 0, levels: {} };
 function queue(shape2, finish2, col) {
  const id = [layer, finish2, shape2].join(" / ");
  batches.has(id) || batches.set(id, { id, layer, shape: shape2, finish: finish2, items: [] }), batches.get(id).items.push([M.clone(), col, M.elements[13] > padThreshold ? elevatedPad : null]), stats.instances++;
 }
 function part(shape2, u, y, v, w, h, d, col, yaw = 0, finish2 = "wall", rx = 0, rz = 0) {
  if (!(w > 0 && d > 0 && h > 0)) throw Error("Invalid " + zone + " dimensions: " + [u, y, v, w, h, d]);
  rot.setFromEuler(E.set(rx, yaw, rz, "YXZ")), M.compose(V.set(u, y, v), rot, scale.set(w, h, d)), queue(shape2, finish2, col);
 }
 const box = (...args) => part("box", ...args);
 function beam(p, t, d, col, kind = "pole", style = "wall", flat = d) {
  dir.set(t[0] - p[0], t[1] - p[1], t[2] - p[2]); const l = dir.length();
  l < 1e-4 || (rot.setFromUnitVectors(upV, dir.normalize()), M.compose(V.set((p[0] + t[0]) / 2, (p[1] + t[1]) / 2, (p[2] + t[2]) / 2), rot, scale.set(d, l, flat)), queue(lite && kind === "pole" && d < 0.176 ? "box" : kind, style, col));
 }
 function block(u, v, w, d, why, yaw = 0) { const [x, z] = world(u, v), b = { x, z, w, d, yaw: yaw + angle, why }; a.block(x, z, w, d, b.yaw), collision.push(b); }
 function solid(u, y, v, w, h, d, col, why, yaw = 0, style = "wall") { box(u, y, v, w, h, d, col, yaw, style), block(u, v, w, d, why, yaw); }
 function surface(style, points, col, rect = [0, 0, 1, 1], shades = null) {
  const id = layer + " / " + style; faces.has(id) || faces.set(id, { id, layer, finish: style, p: [], uv: [], c: [], index: [] }); const b = faces.get(id), base = b.p.length / 3, [x, y, w, h] = rect;
  color.set(col); for (let i = 0; i < points.length; i++) {
   const k = shades ? shades[i] : 1; b.p.push(...points[i]), b.c.push(color.r * k, color.g * k, color.b * k), b.uv.push(x + (i === 1 || i === 2 ? w : 0), y + (i > 1 ? h : 0));
  }
  b.index.push(base, base + 1, base + 2), points.length === 4 && b.index.push(base, base + 2, base + 3);
 }
 function face(style, u, y, v, w, h, col, yaw = 0, rect = [0, 0, 1, 1], shading = null) {
  const dx = w * 0.5 * Math.cos(yaw), dz = -w * 0.5 * Math.sin(yaw), b = y - h / 2, t = y + h / 2;
  surface(style, [[u - dx, b, v - dz], [u + dx, b, v + dz], [u + dx, t, v + dz], [u - dx, t, v - dz]], col, rect, shading);
 }
 function top(u, v, w, d, col, y = up, style = "wall", rect = [0, 0, 1, 1], shades = null) {
  const l = u - w * 0.5, r = u + w * 0.5, b = v - d * 0.5, f = v + d * 0.5; surface(style, [[l, y, f], [r, y, f], [r, y, b], [l, y, b]], col, rect, shades);
 }
 function label(id, u, y, v, w, h, yaw = 0) { labels.push({ id, u, y, v, w, h, yaw }), face("text", u, y, v, w, h, 16777215, yaw, labelRect(id)); }
 function tiles(u, v, w, d, cols, rows, palette, base = 7367008, y = up) {
  top(u, v, w, d, base, y), inLayer("close", () => {
   const dx = w / cols, dz = d / rows; for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const c = palette[Math.floor(rng() * palette.length)], s = 1 - (j === 0 ? 0.13 : 0) - (i === 0 || i === cols - 1 ? 0.05 : 0);
    top(u - w / 2 + (i + 0.5) * dx, v - d / 2 + (j + 0.5) * dz, dx - 0.012, dz - 0.012, c, y + 9e-3, "wall", [0, 0, 1, 1], [s, s, s * 0.96, s * 0.96]);
   }
  });
 }
 function pillar(u, v, w, d, height, col, why = "pier") {
  solid(u, height * 0.5, v, w, height, d, col, why), box(u, 0.136, v, w + 0.047, 0.135, d + 0.047, 7828330), box(u, height - 0.055, v, w + 0.095, 0.11, d + 0.095, 11381149);
 }
 function bar(a2, b, h, r, c) { beam([a2[0], h, a2[1]], [b[0], h, b[1]], r, c, "pole", "metal"); }
 function rail(ax, az, bx, bz, h, steps, c = 13685190, why = "rail", horizontal = [0.31, 0.62, 0.95]) {
  const l = Math.hypot(bx - ax, bz - az); block((ax + bx) / 2, (az + bz) / 2, l + 0.05, 0.064, why, Math.atan2(az - bz, bx - ax));
  for (let i = 0; i <= steps; i++) box(ax + (bx - ax) * i / steps, h / 2 + 0.055, az + (bz - az) * i / steps, 0.053, h, 0.053, c, 0, "metal");
  for (const q of horizontal) bar([ax, az], [bx, bz], h * q + 0.06, 0.038, c);
 }
 function doors(u, v, w, h, n, color2 = 5336689, trim = 11646636) {
  const dx = w / n; box(u, h / 2 + 0.07, v, w, h, 0.106, 2440003); for (let i = 0; i < n; i++) {
   const x = u - w * 0.5 + dx * (i + 0.5);
   box(x, h / 2 + 0.075, v + 0.067, dx - 0.044, h - 0.12, 0.032, i % 3 ? color2 : 4414557, 0, "glass"), box(x - dx * 0.5, h / 2 + 0.07, v + 0.094, 0.04, h, 0.069, trim, 0, "metal");
  }
  for (const y of [0.13, h * 0.86, h + 0.048]) box(u, y, v + 0.095, w, 0.069, 0.074, trim, 0, "metal"); box(u + w * 0.5, h * 0.5 + 0.07, v + 0.094, 0.044, h, 0.07, trim, 0, "metal");
  for (const s of [-1, 1]) {
   beam([u + 0.105 * s, 0.91, v + 0.189], [u + 0.105 * s, 1.48, v + 0.189], 0.031, trim, "pole", "metal");
   for (const y of [0.93, 1.46]) box(u + 0.105 * s, y, v + 0.145, 0.029, 0.031, 0.093, trim, 0, "metal");
  }
  box(u, 0.098, v + 0.106, w + 0.04, 0.037, 0.26, trim, 0, "metal");
 }
 function crown(x, y, z, w, h, d, c = 5731134, t = 0, core = !0) {
  core && part("bud", x, y, z, w * 0.66, h * 0.52, d * 0.61, 3954734, t, "leaf"); const count = lite ? 3 : 5; for (let i = 0; i < count; i++) {
   const a2 = t + Math.PI * i / count, dx = Math.cos(a2), dz = -Math.sin(a2), span = Math.hypot(w * dx, d * dz) * 0.705, dy = h * (0.66 + 0.12 * Math.sin(i * 4.1 + t)), u = x - 0.15 * w * dz * Math.cos(i * 2.58), v = z + 0.15 * d * dx * Math.sin(i * 1.91), slant = 0.21 * Math.cos(t + i * 2.175), y0 = y - dy * 0.87, y1 = y + dy * 1.13, p = (s, Y, skew) => [u + dx * s * span + skew * dz * w, Y, v + dz * s * span - skew * dx * d];
   surface( "spray", [p(-1, y0, -slant), p(1, y0, -slant), p(1, y1, slant), p(-1, y1, slant)], c, [0, 0, 1, 1], [0.47, 0.55, 1.24, 1.12] );
  }
 }
 function flankBush(x, y, z, w, h, d, c = 5667380, t = 0) {
  crown(x, y, z, w, h, d, c, t), inLayer("close", () => {
   const n = lite ? 4 : 10; for (let j = 0; j < n; j++) {
    const a2 = j * TAU / n + t, dx = Math.cos(a2), dz = Math.sin(a2), dy = 0.17 * Math.cos(j * 2.58 + t);
    face( "spray", x + dx * w * 0.338, y + dy * h, z + dz * d * 0.327, w * 0.71, h * 0.85, c, Math.PI * 0.5 - a2, [0, 0, 1, 1], [0.56, 0.68, 1.12, 1.24] );
   }
  });
 }
 function pot(u, v, scale2 = 1, base = up) {
  const s = scale2;
  part("taper", u, base + 0.217 * s, v, 0.502 * s, 0.434 * s, 0.502 * s, 12023376), part("pole", u, base + 0.425 * s, v, 0.516 * s, 0.059 * s, 0.516 * s, 14853758), part("pole", u, base + 0.455 * s, v, 0.456 * s, 0.02 * s, 0.456 * s, 5259310), block(u, v, 0.45 * s, 0.45 * s, "palm tub");
  const leaves = lite ? 13 : 23; for (let i = 0; i < leaves; i++) {
   const a2 = i * 2.3999, dx = Math.cos(a2), dz = Math.sin(a2), h = 0.72 + rng() * 0.81, r = 0.21 + rng() * 0.27, col = [7443537, 4415025, 8955221, 3692598, 5666106][i % 5], mid = [u + dx * 0.45 * r * s, base + (h + 0.05) * s, v + dz * r * 0.45 * s], p = [u + dx * 0.077 * s, base + 0.407 * s, v + dz * 0.077 * s], t = [u + dx * r * s, base + (h - 0.11 + rng() * 0.32) * s, v + dz * r * s], l = [mid[0] + dz * 0.045 * s, mid[1], mid[2] - dx * 0.045 * s], b = [mid[0] - dz * 0.041 * s, mid[1] + 0.027 * s, mid[2] + dx * 0.041 * s], tip = [t[0] + dx * 0.087 * s, t[1] - 0.071 * s, t[2] + dz * 0.087 * s];
   if (surface("leaf", [p, l, tip, b], col, [0, 0, 1, 1], [0.53, 0.84, 1.18, 0.94]), i % 3 === 1)
    for (let j = -2; j <= 2; j++) {
     const phi = a2 + 0.278 * j, fx = Math.cos(phi), fz = Math.sin(phi), len = s * (0.26 + 0.071 * Math.cos(3 * i + j)), F = [mid[0] + len * fx, mid[1] - 0.098 * s, mid[2] + len * fz]; surface(
      "leaf",
      [
       mid, [mid[0] + len * 0.5 * fx + 0.026 * fz, mid[1] + 0.077 * s, mid[2] + len * 0.5 * fz - 0.026 * fx], F,
       [mid[0] + len * 0.5 * fx - 0.026 * fz, mid[1] + 0.069 * s, mid[2] + len * 0.5 * fz + 0.026 * fx]
      ], i % 2 ? 8824656 : 6194240, [0, 0, 1, 1], [0.66, 1.15, 0.72, 1]
     );
    }
  }
 }
 function hedge(u, v, w, d, h, c = 5400117) {
  box(u, 0.145, v, w, 0.238, d, 11906720), block(u, v, w, d, "boundary planting"), box(u, 0.24 + h * 0.37, v, w - 0.04, h * 0.73, d - 0.04, c, 0, "leaf"); const n = Math.ceil(w / 0.38);
  inLayer("close", () => {
   for (let j = 0; j < Math.ceil(0.76 * n); j++) {
    const x = u - w / 2 + (j + 0.5) * w / Math.ceil(0.76 * n), a2 = 0.2 * Math.sin(3.6 * j);
    face("spray", x, 0.24 + h * 0.614, v + d * 0.5, 0.917, h * 1.188, j % 3 ? 7376446 : 6520369, a2, [0, 0, 1, 1], [0.46, 0.55, 1.23, 1.1]);
   }
  });
  for (let i = 0; i < n; i++) part("bud", u - w / 2 + (i + 0.5) * w / n, 0.24 + h * 0.72, v + (rng() - 0.5) * 0.09, w / n * 1.71, h * (0.54 + rng() * 0.28), d * 0.96, [6783044, c, 4547128, 7636544][i % 4], rng(), "leaf");
 }
 function vine(u, y, v, length, side = 1) {
  inLayer("after", () => {
   let p = [u, y, v]; for (let i = 0; i < Math.ceil(length / 0.22); i++) {
    const x = u + Math.sin(i * 0.74) * 0.065 + side * i * 0.01, k = y - i * 0.22 - 0.18, z = v + Math.sin(i * 2) * 0.025;
    beam(p, [x, k, z], 0.017, 6975294, "box"), p = [x, k, z], i % 3 === 1 && face("spray", x, k - 0.071, z + 0.036, 0.379, 0.541, 6651697, 0.36 * Math.cos(i * 2), [0, 0, 1, 1], [0.54, 0.63, 1.03, 1.2]);
    for (const dir2 of [-1, 1]) {
     const w = dir2 * (0.093 + rng() * 0.12), d = 0.089 + rng() * 0.1; surface(
      "leaf", [[x, k, z], [x + w * 0.7, k - 9e-3, z + 0.076], [x + w, k - d, z + 0.107], [x + w * 0.18, k - d * 0.72, z + 0.05]], [5662254, 8097083, 3559724, 5993521][Math.floor(rng() * 4)],
      [0, 0, 1, 1], [0.56, 1, 0.85, 0.74]
     );
    }
   }
  });
 }
 function emit(o, id, group, finish2, triangles) {
  o.name = "Arrival \xB7 " + zone + " / " + id, o.receiveShadow = finish2 !== "text" && finish2 !== "lamp", o.castShadow = group === "shell" && !["text", "skylight", "lamp"].includes(finish2), o.computeBoundingSphere?.(), layers[group].add(o), stats.draws++, stats.triangles += triangles, stats.levels[group] = (stats.levels[group] || 0) + triangles;
 }
 function finish() {
  for (const b of batches.values()) {
   const g = shape[b.shape], o = new T.InstancedMesh(g, materials[b.finish], b.items.length); b.items.forEach(([m, t], i) => {
    o.setMatrixAt(i, m), o.setColorAt(i, color.set(t));
   }), b.items.some(([, , pad]) => pad) && (o.userData.instanceGradePads = b.items.map(([, , pad]) => pad)), emit(o, b.id, b.layer, b.finish, (g.index?.count ?? g.attributes.position.count) * b.items.length / 3);
  }
  for (const b of faces.values()) {
   const g = new T.BufferGeometry();
   g.setAttribute("position", new T.Float32BufferAttribute(b.p, 3)), g.setAttribute("uv", new T.Float32BufferAttribute(b.uv, 2)), g.setAttribute("color", new T.Float32BufferAttribute(b.c, 3)), g.setIndex(b.index), g.computeVertexNormals(), g.computeBoundingSphere(), emit(new T.Mesh(g, materials[b.finish]), b.id, b.layer, b.finish, b.index.length / 3);
  }
  return { zone, anchor, angle, stats, labels, collision, world, ground };
 }
 return {
  T, a, zone, anchor, angle, world, ground, lite, rng, set, inLayer, onPad, part, box, beam, block, solid, surface, face, top, label, tiles, pillar, bar, rail, doors, pot, hedge, vine, crown,
  flankBush, finish, TAU
 };
}
export { arrivalKit };
