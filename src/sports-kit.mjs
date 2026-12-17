function sportKit(T, parent, name) {
 const root = new T.Group(); root.name = name, parent.add(root);
 const unit = new T.BoxGeometry(), p = new T.Vector3(), n = new T.Vector3(), m = new T.Matrix4(), q = new T.Quaternion(), scale = new T.Vector3(), up = new T.Vector3(0, 1, 0), rows = /* @__PURE__ */ new Map(), planes = /* @__PURE__ */ new Map(), metals = /* @__PURE__ */ new Map(), signRows = [], finish = (tag, options = {}) => new T.MeshStandardMaterial({ name: name + " / " + tag, roughness: 0.77, ...options }), solid = finish("porcelain / painted steel"), dark = finish("anodised rail", { metalness: 0.26, roughness: 0.47 }), glowing = finish("sealed stair luminaires", { emissive: 16771263, emissiveIntensity: 0.84 }), inst = (v, s, quat, color, mat) => {
  rows.has(mat) || rows.set(mat, []), rows.get(mat).push([m.compose(v, quat, s).clone(), color]);
 };
 function box(x, y, z, w, h, d, color, ry = 0, rz = 0, rx = 0, mat = solid) { q.setFromEuler(new T.Euler(rx, ry, rz, "YXZ")), inst(p.set(x, y, z), scale.set(w, h, d), q, color, mat); }
 function beam(a, b, thick, color, depth = thick, mat = dark) {
  p.fromArray(a), n.fromArray(b).sub(p); const l = n.length(); l <= 1e-6 || (p.addScaledVector(n, 0.5), q.setFromUnitVectors(up, n.normalize()), inst(p, scale.set(thick, l, depth), q, color, mat));
 }
 function quad(A, B, C, D, color, mat = solid, uv = [0, 0, 1, 0, 1, 1, 0, 1]) {
  planes.has(mat) || planes.set(mat, { v: [], uv: [], c: [], idx: [] }); const r = planes.get(mat), i = r.v.length / 3; r.v.push(...A, ...B, ...C, ...D), r.uv.push(...uv);
  const c = new T.Color(color); for (let j = 0; j < 4; j++) r.c.push(c.r, c.g, c.b); r.idx.push(i, i + 1, i + 2, i, i + 2, i + 3);
 }
 function floor(x, z, w, d, y, color, ry = 0, mat = solid) {
  const dx = Math.cos(ry) * w * 0.5, dz = -Math.sin(ry) * w * 0.5, tx = Math.sin(ry) * d * 0.5, tz = Math.cos(ry) * d * 0.5;
  quad([x - dx + tx, y, z - dz + tz], [x + dx + tx, y, z + dz + tz], [x + dx - tx, y, z + dz - tz], [x - dx - tx, y, z - dz - tz], color, mat);
 }
 function sign(x, y, z, w, h, yaw, title, subtitle = "", options = {}) {
  const bg = options.bg ?? "#213941", ink = options.ink ?? "#faf8e9", accent = options.accent ?? "#ec963b", o = Math.sin(yaw), k = Math.cos(yaw);
  options.back !== !1 && box(x - 0.023 * o, y, z - 0.023 * k, w + 0.035, h + 0.034, 0.035, bg, yaw), signRows.push({ x, y, z, w, h, yaw, title, subtitle, bg, ink, accent, ...options });
 }
 function map(name2, draw, w = 128, h = 128, opts = {}) {
  const mat = finish(name2, { side: T.DoubleSide, ...opts }); if (typeof document > "u") return mat; const c = document.createElement("canvas"); c.width = w, c.height = h;
  const g = c.getContext("2d"); if (!g) return mat; draw(g, w, h); const tex = new T.CanvasTexture(c);
  return tex.colorSpace = T.SRGBColorSpace, tex.anisotropy = 4, tex.wrapS = tex.wrapT = T.RepeatWrapping, mat.map = tex, mat;
 }
 function signs() {
  if (!signRows.length) return; const count = signRows.length, cols = 2, rows2 = Math.ceil(count / 2), sh = 112, sw = 640, mat = map("wayfinding", (g) => {
   signRows.forEach((row, i) => {
    const { title, subtitle, bg, ink, accent, bare = !1, number = !1 } = row, x = i % cols * sw, y = Math.floor(i / cols) * sh, pad = 6; g.save(), g.translate(x + pad, y + pad);
    const w = sw - pad * 2, h = sh - pad * 2;
    g.fillStyle = bg, g.fillRect(-pad, -pad, sw, sh), bare || (g.fillStyle = accent, g.fillRect(4, 5, 10, h - 10)), g.textBaseline = "middle", g.fillStyle = ink, g.textAlign = bare || number ? "center" : "left";
    const tx = bare || number ? w / 2 : 37;
    g.font = "bold " + (subtitle ? 52 : number ? 90 : 71) + "px Arial, sans-serif", number && title.length === 1 ? (g.save(), g.translate(w / 2, h / 2), g.scale(6.9, 1), g.fillText(title, 0, 5, 80), g.restore()) : g.fillText(title, tx, subtitle ? 32 : 55, w - (bare ? 20 : 52)), subtitle && (g.fillStyle = accent, g.font = "bold 28px Arial, sans-serif", g.fillText(subtitle, tx, 81, w - (bare ? 18 : 52))), g.restore();
   });
  }, sw * cols, sh * rows2, { emissive: 1250841, emissiveIntensity: 0.38, side: T.FrontSide }); signRows.forEach(({ x, y, z, w, h, yaw, bg, number }, i) => {
   const dx = Math.cos(yaw) * w / 2, dz = -Math.sin(yaw) * w / 2, u = (i % cols + 0.011) / cols, U = (i % cols + 0.989) / cols, v = 1 - (Math.floor(i / cols) + 0.95) / rows2, V = 1 - (Math.floor(i / cols) + 0.05) / rows2;
   quad([x - dx, y - h / 2, z - dz], [x + dx, y - h / 2, z + dz], [x + dx, y + h / 2, z + dz], [x - dx, y + h / 2, z - dz], mat.map ? 16777215 : bg, mat, [u, v, U, v, U, V, u, V]);
  });
 }
 function end() {
  signs(); for (const [mat, group] of rows) {
   const o = new T.InstancedMesh(unit, mat, group.length); o.name = mat.name, group.forEach(([matrix, color], i) => {
    o.setMatrixAt(i, matrix), o.setColorAt(i, new T.Color(color));
   }), o.computeBoundingSphere(), o.receiveShadow = !0, o.castShadow = mat === solid || mat.userData.sportShadow === !0, root.add(o);
  }
  for (const [mat, { v, uv, c, idx }] of planes) {
   const g = new T.BufferGeometry();
   g.setAttribute("position", new T.Float32BufferAttribute(v, 3)), g.setAttribute("color", new T.Float32BufferAttribute(c, 3)), g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)), g.setIndex(idx), g.computeVertexNormals(), g.computeBoundingSphere();
   const skin = mat.clone(); skin.vertexColors = !0; const o = new T.Mesh(g, skin); o.name = mat.name, o.receiveShadow = !0, root.add(o);
  }
  return root;
 }
 return { root, box, beam, quad, floor, sign, map, finish, end, dark, glowing, solid };
}
function stipple(g, w, h, bg, amount = 0.15) {
 let seed = 8341; const next = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296; g.fillStyle = bg, g.fillRect(0, 0, w, h); for (let k = 0; k < w * h * 0.42; k++)
  g.fillStyle = next() > 0.39 ? "#f1dfbe" : "#182b28", g.globalAlpha = next() * amount, g.fillRect(next() * w, next() * h, 0.55 + next(), 0.55 + next());
 g.globalAlpha = 1;
}
export { sportKit, stipple };
