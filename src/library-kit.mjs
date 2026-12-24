import { libraryPaint, libraryFloor, signageAtlas, installLibraryLighting } from "./library-art.mjs";
const PI = Math.PI, clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
function rounded(T, r = 0.18, corners = 3) {
 const p = [], uv = [], index = [], rings = [[0.02, -0.5], [1, -0.359], [1, 0.359], [0.02, 0.5]], n = (corners + 1) * 4; for (let q = 0; q < rings.length; q++) for (let i = 0; i < n; i++) {
  const corner = Math.floor(i / (corners + 1)), a = (corner + i % (corners + 1) / corners) * PI / 2, x = corner === 0 || corner === 3 ? 1 : -1, z = corner < 2 ? 1 : -1, radius = r * (0.6 + 0.4 * rings[q][0]);
  if (p.push(x * (0.5 - r) + Math.cos(a) * radius, rings[q][1], z * (0.5 - r) + Math.sin(a) * radius), uv.push(i / n, q / (rings.length - 1)), q) {
   const a2 = (q - 1) * n + i, b = (q - 1) * n + (i + 1) % n; index.push(a2, a2 + n, b, b, a2 + n, b + n);
  }
 }
 for (let i = 1; i < n - 1; i++) { const top = (rings.length - 1) * n; index.push(0, i, i + 1, top, top + i + 1, top + i); }
 const g = new T.BufferGeometry();
 return g.setAttribute("position", new T.Float32BufferAttribute(p, 3)), g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)), g.setIndex(index), g.computeVertexNormals(), g;
}
function seatBack(T, n) {
 const p = [], uv = [], idx = []; for (let j = 0; j < 3; j++) for (let i = 0; i <= n; i++) {
  const t = 2 * i / n - 1; if (p.push(t * (0.5 - Math.abs(j - 1) * 0.035), j * 0.5 - 0.5 - (j === 2 ? 0.125 * t * t : 0), t * t * 0.64 - j * 0.15), uv.push(i / n, j * 0.5), i && j) {
   const a = (j - 1) * (n + 1) + i - 1, b = a + n + 1; idx.push(a, a + 1, b, b, a + 1, b + 1);
  }
 }
 const g = new T.BufferGeometry();
 return g.setAttribute("position", new T.Float32BufferAttribute(p, 3)), g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)), g.setIndex(idx), g.computeVertexNormals(), g;
}
function makeLibraryKit(T, a, anchor, lift = 0) {
 const lite = !!a.lite, [X, Z] = anchor, contacts = [], collision = [], labels = [], color = new T.Color(), world = (u, v) => [X + v, Z - u], geometry = {
  box: new T.BoxGeometry(1, 1, 1), tube: new T.CylinderGeometry(0.5, 0.5, 1, lite ? 6 : 8), disc: new T.CylinderGeometry(0.5, 0.5, 1, lite ? 12 : 19),
  glow: new T.CylinderGeometry(0.5, 0.5, 1, lite ? 6 : 8), oval: rounded(T, 0.21, lite ? 1 : 2), shell: seatBack(T, lite ? 5 : 7), taper: new T.CylinderGeometry(0.29, 0.5, 1, lite ? 8 : 14),
  leaf: new T.IcosahedronGeometry(0.5, 0),
  shade: new T.LatheGeometry([[0.02, 0.5], [0.18, 0.41], [0.37, 0.16], [0.49, -0.16], [0.5, -0.46], [0.47, -0.5]].map(([x, y]) => new T.Vector2(x, y)), lite ? 10 : 16)
 }; for (const g of Object.values(geometry)) {
  const p2 = g.attributes.position, c = []; for (let i = 0; i < p2.count; i++) { const light = clamp(0.94 + p2.getY(i) * 0.13, 0.835, 1); c.push(light, light, light); }
  g.setAttribute("color", new T.Float32BufferAttribute(c, 3));
 }
 const r = libraryPaint(T, lite), { sheet, tiles } = signageAtlas(T, lite), standard = (name, options = {}) => new T.MeshStandardMaterial({ name: "Library \xB7 " + name, roughness: 0.82, vertexColors: !0, ...options }), materials = {
  plaster: standard("fine plaster", { map: r.plaster }), matte: standard("paint and upholstery", { side: T.DoubleSide }), parking: standard("east parking asphalt", {side:T.DoubleSide}), parkingPaint: standard("parking bay paint", {side:T.DoubleSide}), oak: standard("honey ash", { map: r.oak, roughness: 0.55 }),
  silver: standard("brushed aluminium", { metalness: 0.32, roughness: 0.44 }),
  glass: standard("upper blue glass", { map: r.glass, roughness: 0.25, metalness: 0.12, emissive: "#283a47", emissiveIntensity: 0.33 }),
  clear: standard("clear panels", { transparent: !0, depthWrite: !1, opacity: 0.21, roughness: 0.18, metalness: 0.12 }),
  frost: standard("frosted strip", { transparent: !0, depthWrite: !1, opacity: 0.42, roughness: 0.63 }), brick: standard("terracotta header bond", { map: r.brick }),
  green: standard("foliage", { side: T.DoubleSide, roughness: 0.86, emissive: "#283416", emissiveIntensity: 0.36 }), lamp: new T.MeshBasicMaterial({ name: "Library \xB7 downlights", toneMapped: !1 }),
  text: new T.MeshBasicMaterial({ name: "Library \xB7 public lettering", map: sheet, alphaTest: 0.24, toneMapped: !1, vertexColors: !0 }),
  inset: standard("walls and side panels", { side: T.DoubleSide })
 }, attach = (parent, name, range) => {
  const group = new T.Group(); group.name = "Library \xB7 " + name; const mount = range ? new T.LOD() : group;
  return range && (mount.name = group.name + " / distance", mount.addLevel(group, 0), mount.addLevel(new T.Group(), range, 0.1)), mount.position.set(X, lift, Z), lift && (mount.userData.gradeAnchor = anchor), mount.rotation.y = PI * 0.5, parent.add(mount), group;
 }, outer = attach(a.scene, "Bangunan Tan Sri Lee San Choon", 0), fit = attach(a.scene, "i CHILL / Sunnydae / Level G", lite ? 40 : 48), detail = attach(a.scene, "study objects", lite ? 25 : 38), now = attach(a.present || a.scene, "Present \xB7 lamps and table traces", lite ? 34 : 46), then = attach(a.after || a.scene, "After \xB7 rain and leaves", lite ? 40 : 57), groups = { outer, fit, detail, now, then };
 let layer = "outer", randState = 1373941767;
 function rng() { return randState ^= randState << 13, randState ^= randState >>> 17, randState ^= randState << 5, (randState >>> 0) / 4294967296; }
 function set(name) { if (!groups[name]) throw Error("Library: unknown group " + name); layer = name; }
 const bucket = /* @__PURE__ */ new Map(), surfaces = /* @__PURE__ */ new Map(), m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), scale = new T.Vector3(), axisY = new T.Vector3(0, 1, 0), stats = { shell: 0, fit: 0, detail: 0, now: 0, then: 0, instances: 0, triangles: 0, draws: 0 };
 function add(key, style, c) {
  const id = layer + ":" + style + ":" + key; bucket.has(id) || bucket.set(id, { key, style, layer, matrices: [], colors: [] }); const b = bucket.get(id);
  b.matrices.push(m.clone()), b.colors.push(c), stats.instances++;
 }
 function piece(key, u, y, v, w, h, d, c, yaw = 0, style = "matte", rx = 0, rz = 0) {
  q.setFromEuler(e.set(rx, yaw, rz, "YXZ")), m.compose(p.set(u, y, v), q, scale.set(w, h, d)), add(key, style, c);
 }
 const box = (u, y, v, w, h, d, c, angle = 0, style = "matte", rx = 0, rz = 0) => piece("box", u, y, v, w, h, d, c, angle, style, rx, rz), oval = (u, y, v, w, h, d, c, angle = 0, style = "matte") => piece("oval", u, y, v, w, h, d, c, angle, style), tube = (u, y, v, w, h, c, style = "matte", d = w) => piece("tube", u, y, v, w, h, d, c, 0, style), disc = (u, y, v, w, h, c, style = "matte", d = w) => piece(style === "lamp" ? "glow" : "disc", u, y, v, w, h, d, c, 0, style), vec = new T.Vector3();
 function pole(ax, ay, az, bx, by, bz, width, c, style = "matte", key = "tube", depth = width) {
  vec.set(bx - ax, by - ay, bz - az); const l = vec.length();
  l < 1e-4 || (q.setFromUnitVectors(axisY, vec.normalize()), m.compose(p.set((ax + bx) * 0.5, (ay + by) * 0.5, (az + bz) * 0.5), q, scale.set(width, l, depth)), add(key, style, c));
 }
 function surface(type, points, c = "#ffffff", uv = [0, 0, 1, 1]) {
  const id = layer + ":" + type; surfaces.has(id) || surfaces.set(id, { type, layer, p: [], uv: [], colors: [], index: [] }); const b = surfaces.get(id), i = b.p.length / 3, [x, y, w, h] = uv;
  color.set(c); for (const v of points)
   b.p.push(...v), b.colors.push(color.r, color.g, color.b);
  b.uv.push(x, y, x + w, y, x + w, y + h, x, y + h), b.index.push(i, i + 1, i + 2, i, i + 2, i + 3);
 }
 function face(type, u, y, v, w, h, angle, c, uv) {
  const dx = Math.cos(angle) * w * 0.5, dz = -Math.sin(angle) * w * 0.5, bot = y - h * 0.5, top = y + h * 0.5;
  surface(type, [[u - dx, bot, v - dz], [u + dx, bot, v + dz], [u + dx, top, v + dz], [u - dx, top, v - dz]], c, uv);
 }
 function sign(id, u, y, v, w, h, angle = 0) {
  const [x, a2, width, height] = tiles[id];
  labels.push({ id, u, y, v, w, h, angle }), face("text", u, y, v, w, h, angle, "#ffffff", [(x + 1) / 1024, 1 - (a2 + height - 1) / 1024, (width - 2) / 1024, (height - 2) / 1024]);
 }
 const ao = (u, v, w, d, strength = 1) => contacts.push([u, v, w, d, strength]);
 function block(u, v, w, d, why = "structure", yaw = 0) {
  const [x, z] = world(u, v), b = { x, z, w: d, d: w, yaw, why }; collision.push(b), a.block(b.x, b.z, b.w, b.d, b.yaw), ao(u, v, w, d, 0.71);
 }
 function addMesh(o, name, layer2, triangles, shadows) {
  o.name = "Library / " + name, o.castShadow = !!shadows, o.receiveShadow = !0, o.computeBoundingSphere?.(), groups[layer2].add(o), stats[layer2 === "outer" ? "shell" : layer2]++, stats.draws++, stats.triangles += triangles;
 }
 function finish() {
  const floor = libraryFloor(T, lite, contacts), pm = new T.MeshStandardMaterial({ map: floor, color: floor ? "#ffffff" : "#d9cebb", name: "Library \xB7 glazed tile and parquet", roughness: 0.58 }), plane = new T.Mesh(new T.PlaneGeometry(24, 33), pm);
  plane.position.y = 0.093, plane.rotation.x = -PI * 0.5, addMesh(plane, "contact floor", "outer", 2, !1); for (const { key, style, layer: target, matrices: xs, colors: cs } of bucket.values()) {
   const g = geometry[key], o = new T.InstancedMesh(g, materials[style], xs.length); for (let i = 0; i < xs.length; i++)
    o.setMatrixAt(i, xs[i]), o.setColorAt(i, color.set(cs[i]));
   const shadow = !["lamp", "frost", "clear"].includes(style) && (target === "outer" || target === "fit" && !lite && key === "box");
   addMesh(o, target + " / " + style + " / " + key, target, (g.index?.count ?? g.attributes.position.count) / 3 * xs.length, shadow);
  }
  for (const { type, layer: target, p: p2, uv, colors, index } of surfaces.values()) {
   const g = new T.BufferGeometry();
   g.setAttribute("position", new T.Float32BufferAttribute(p2, 3)), g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)), g.setAttribute("color", new T.Float32BufferAttribute(colors, 3)), g.setIndex(index), g.computeVertexNormals(), g.computeBoundingSphere(), addMesh(new T.Mesh(g, materials[type]), target + " / " + type, target, index.length / 3, type === "green" && target === "outer" && !lite);
  }
  return installLibraryLighting(T, materials, groups, anchor, pm, lite, () => outer.position.y), outer.userData.library = { anchor, stats, labels, collision }, { outer, groups, stats, labels, collision };
 }
 return { T, lite, set, world, box, oval, disc, tube, pole, piece, face, sign, surface, block, ao, rng, finish };
}
export { makeLibraryKit };
