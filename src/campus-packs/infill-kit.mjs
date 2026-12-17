import { shadedGlazing, fernRosette } from "./infill-surface.mjs";
import { paintStudy, paintStall } from "./infill-print.mjs";
function infillKit(T, a, map) {
 const v = new T.Vector3(), q = new T.Quaternion(), scale = new T.Vector3(), e = new T.Euler(), m = new T.Matrix4(), up = new T.Vector3(0, 1, 0), dir = new T.Vector3(), colors = /* @__PURE__ */ new Map(), groups = /* @__PURE__ */ new Map(), plaques = [], color = (c) => (colors.has(c) || colors.set(c, new T.Color(c)), colors.get(c));
 let seed = 109131517; const rand = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0, seed / 4294967296), n = 128, buf = new Uint8Array(n * n * 4);
 for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
  const j = (y * n + x) * 4, t = 249 - Math.floor(rand() * 9 + Math.pow(Math.sin(x * 0.22 + Math.sin(y * 0.1) * 0.3), 2) * 3); buf[j] = buf[j + 1] = buf[j + 2] = t, buf[j + 3] = 255;
 }
 const patina = new T.DataTexture(buf, n, n, T.RGBAFormat);
 patina.needsUpdate = !0, patina.magFilter = T.LinearFilter, patina.minFilter = T.LinearMipmapLinearFilter, patina.generateMipmaps = !0, patina.wrapS = patina.wrapT = T.RepeatWrapping;
 const shell = new T.MeshStandardMaterial({ name: "Infill / mineral wash", map: patina, roughness: 0.83 }), glass = shadedGlazing(T), sash = new T.Color("#9fb5bb"), fern = fernRosette(T, a.lite), foliage = new T.MeshStandardMaterial({ name: "Infill / shaded fern", side: T.DoubleSide, roughness: 0.78, vertexColors: !0 }), box = new T.BoxGeometry(), disc = new T.CylinderGeometry(0.5, 0.5, 1, 12), rod = new T.CylinderGeometry(0.5, 0.5, 1, 7), hip = new T.BufferGeometry(), A = [-0.5, 0, -0.5], B = [0.5, 0, -0.5], C = [0.5, 0, 0.5], D = [-0.5, 0, 0.5], L = [-0.3, 1, 0], R = [0.3, 1, 0], faces = [A, L, B, L, R, B, D, C, L, L, C, R, D, L, A, C, B, R, A, B, D, B, C, D];
 hip.setAttribute("position", new T.Float32BufferAttribute(faces.flat(), 3)), hip.setAttribute("uv", new T.Float32BufferAttribute(faces.flatMap(([x, y, z]) => [x + 0.5, z + 0.5]), 2)), hip.computeVertexNormals();
 const push = (geometry, finish2, hex, label, anchor) => {
  const key = label; let bucket = groups.get(key);
  bucket || (bucket = { geometry, finish: finish2, items: [] }, groups.set(key, bucket)), bucket.items.push([m.clone(), label === "glass" ? color(hex).clone().lerp(sash, 0.61) : color(hex), anchor]);
 };
 function local(px, py, angle = 0, lift = 0, pin = !1) {
  const [cx, cz] = map(px, py), c = Math.cos(angle), s = Math.sin(angle), anchor = pin ? [cx, cz] : void 0, point = (u, z) => [cx + u * c + z * s, cz - u * s + z * c], block = (u, z, w, d, r = 0) => a.block(...point(u, z), w, d, angle + r), put = (u, y, z, w, h, d, hex, r = 0, rx = 0, rz = 0, kind = "box") => {
   if (!(w > 0 && h > 0 && d > 0)) throw Error("Nonpositive infill dimension " + [px, py, u, y, z, w, h, d]); const [x, k] = point(u, z);
   q.setFromEuler(e.set(rx, angle + r, rz, "YXZ")), m.compose(v.set(x, y + lift, k), q, scale.set(w, h, d)), push(kind === "disc" ? disc : kind === "hip" ? hip : kind === "fern" ? fern : box, kind === "glass" ? glass : kind === "fern" ? foliage : shell, hex, kind, anchor);
  }; return { point, point3: (x, y, z) => [point(x, z)[0], y + lift, point(x, z)[1]], block, put, wall: (x, y, z, w, h, d, hex, yaw = 0) => {
   put(x, y, z, w, h, d, hex, yaw), block(x, z, w, d, yaw);
  }, pane: (x, y, z, w, h, d, hex = "#334c55", yaw = 0) => put(x, y, z, w, h, d, hex, yaw, 0, 0, "glass"), cylinder: (x, y, z, w, h, d, hex) => put(x, y, z, w, h, d, hex, 0, 0, 0, "disc"), roof: (x, y, z, w, h, d, hex, ang = 0) => put(x, y, z, w, h, d, hex, ang, 0, 0, "hip"), beam: (p, t, d, hex) => {
   const [x, z] = point(p[0], p[2]), [xx, zz] = point(t[0], t[2]); dir.set(xx - x, t[1] - p[1], zz - z); const length = dir.length();
   length < 1e-6 || (q.setFromUnitVectors(up, dir.normalize()), m.compose(v.set((x + xx) / 2, lift + (p[1] + t[1]) / 2, (z + zz) / 2), q, scale.set(d, length, d)), push(rod, shell, hex, "rod", anchor));
  }, slab: (u, z, w, d, hex = "#b0a99f", top = 0.098) => {
   const [x, k] = point(u, z); a.box(x, lift + top - 0.052, k, w, 0.104, d, a.mat("Infill slab", hex), angle), put(u, top + 5e-3, z, w - 0.02, 0.01, d - 0.02, hex);
  }, word: (text, u, y, z, w, h, bg = "#215253", fg = "#faf4dd", r = 0, type = "name") => {
   const [x, k] = point(u, z); plaques.push({ x, y: y + lift, z: k, w, h, bg, fg, text, angle: angle + r, type, anchor });
  } };
 }
 function signage() {
  if (!plaques.length) return; if (typeof document > "u") { for (const p of plaques) a.sign(p.text, p.x, p.y, p.z, p.w, p.h, { background: p.bg, color: p.fg, yaw: p.angle }); return; }
  const cv = document.createElement("canvas"), cellW = 320, rowH = 104, cols = 5; plaques.sort((a2, b) => +(b.type === "crit") - +(a2.type === "crit"));
  const cut = Math.ceil(plaques.filter((p) => p.type === "crit").length / cols) * cols;
  if (cv.width = cols * cellW, cv.height = (cut / cols + Math.ceil(plaques.length / cols)) * rowH, cv.height > 2048) throw Error("Campus signage atlas exceeds 2048px; size or split before adding more");
  const ctx = cv.getContext("2d"), positions = [], uv = [], indices = []; plaques.forEach(({ x, y, z, w, h, bg, fg, text, angle, type }, i) => {
   const c = i % cols, r = Math.floor(i / cols), u0 = c * cellW, cellH = (i < cut ? 2 : 1) * rowH, v0 = (r + Math.min(r, cut / cols)) * rowH;
   if (ctx.save(), ctx.translate(u0, v0), ctx.fillStyle = bg, ctx.fillRect(0, 0, cellW, cellH), type === "crit")
    ctx.scale(cellW / 320, cellH / 200), paintStudy(ctx, i);
   else if (type === "stall")
    ctx.scale(cellW / 320, cellH / 104), paintStall(ctx, i);
   else if (type === "faculty") {
    const rows = text.split("|");
    ctx.fillStyle = fg, ctx.textAlign = "center", ctx.textBaseline = "middle", ctx.font = "600 24px sans-serif", rows.forEach((line, k) => ctx.fillText(line, cellW * 0.5, cellH * (0.295 + k * 0.41), cellW - 22));
   } else {
    ctx.fillStyle = fg, ctx.textAlign = "center", ctx.textBaseline = "middle"; const s = (type === "banner" ? 54 : 61) * cellH / 104;
    ctx.font = "600 " + s + "px Arial, sans-serif", ctx.fillText(text, cellW * 0.5, cellH * 0.52, cellW - 25), type === "banner" && (ctx.fillStyle = "#dda55f", ctx.fillRect(0, cellH - 8, cellW, 8));
   }
   ctx.restore(); for (const [dx, dy] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]])
    positions.push(x + Math.cos(angle) * w * dx, y + h * dy, z - Math.sin(angle) * w * dx), uv.push((u0 + 4 + (dx + 0.5) * (cellW - 8)) / cv.width, 1 - (v0 + 4 + (0.5 - dy) * (cellH - 8)) / cv.height);
   indices.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
  }); const texture = new T.CanvasTexture(cv); texture.colorSpace = T.SRGBColorSpace, texture.anisotropy = 4; const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(positions, 3)), g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)), g.setIndex(indices), g.computeVertexNormals();
  const signs = new T.Mesh(g, new T.MeshStandardMaterial({ name: "Infill / wayfinding and exhibits", map: texture, roughness: 0.79 }));
  if (signs.name = "Campus / directory and exhibition decals", signs.receiveShadow = !0, a.highRelief && typeof a.gradePlaque == "function") {
   const v2 = g.attributes.position; plaques.forEach(({ x, z, anchor }, i) => {
    const lift = anchor ? a.gradePlaque(...anchor) : a.gradePlaque(x, z); for (let j = i * 4; j < i * 4 + 4; j++) v2.setY(j, v2.getY(j) + lift);
   }), v2.needsUpdate = !0, g.computeBoundingSphere(), signs.userData.leaveUnchanged = !0;
  }
  a.scene.add(signs);
 }
 function finish() {
  let count = 0; for (const [name, { geometry, finish: finish2, items }] of groups) {
   const mesh = new T.InstancedMesh(geometry, finish2, items.length); items.forEach(([matrix, hex], i) => {
    mesh.setMatrixAt(i, matrix), mesh.setColorAt(i, hex);
   }), items.some((v2) => v2[2]) && (mesh.userData.instanceGradePads = items.map((v2) => v2[2])), mesh.name = "Campus / infill " + name, mesh.frustumCulled = !0, mesh.castShadow = name !== "rod" && name !== "fern" && name !== "glass", mesh.receiveShadow = !0, mesh.computeBoundingSphere(), a.scene.add(mesh), count += items.length;
  }
  return signage(), { count, labels: plaques.length };
 }
 return { local, finish, rand };
}
export { infillKit };
