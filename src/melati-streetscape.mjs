import { campusCompact } from "./traces.mjs";
import { materialPrng } from "./campus-materials.mjs";
const radians = Math.PI / 180;
function melatiStreetscape(T, a, band = null) {
 const { scene, box, mat, block } = a, rnd = materialPrng(61783), soil = mat("walkway curb concrete", "#9e9c8f"), dark = mat("street drain cover", "#353d36"), cream = mat("depot wall plaster", "#b6b5aa"), dorm = mat("slate blue louvre", "#56646b"), roof = mat("slate roof charcoal", "#616769"), tile = mat("terracotta roof", "#95665d"), stripe = mat("street pale road paint", "#c4c2a9"), grey = mat("support catchwater metal", "#777d76"), lampMaterial = new T.MeshStandardMaterial({ color: "#d6d7cc", roughness: 0.67 }), pink = mat("depot masonry", "#9a6d57"), verge = mat("campus grass verge", "#687641"), trunk = new T.CylinderGeometry(0.49, 0.64, 1, 9), crown = new T.IcosahedronGeometry(1, 1), hsv = ["#3f542f", "#59683b", "#53663b", "#607746", "#445a3a", "#889153"].map((c) => new T.Color(c)), g = new T.MeshStandardMaterial({ color: 16777215, roughness: 0.94 }), bark = new T.MeshStandardMaterial({ color: "#5b6150", roughness: 0.94 }), grass = new T.MeshLambertMaterial({ vertexColors: !0, side: T.DoubleSide }), clumpRows = [], trunkRows = [], grassPos = [], grassCol = [], set = (rows, pos, rot, sc, col) => {
  rows.push({ pos, rot, sc, col });
 }, o = new T.Object3D(), canopyGroups = /* @__PURE__ */ new Map();
 function branch(x, y, z, xx, yy, zz, r, m) {
  const p = new T.Vector3(x, y, z), q = new T.Vector3(xx, yy, zz), d = q.clone().sub(p);
  set(trunkRows, p.lerp(q, 0.5).toArray(), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize()), [r, d.length(), r]);
 }
 function blend(a2, b, k) { return a2 + (b - a2) * k; }
 function tree(x, z, h, w) {
  const T0 = Math.round(x / 32) + ":" + Math.round(z / 32); canopyGroups.has(T0) || canopyGroups.set(T0, []);
  const spec = canopyGroups.get(T0), bow = (rnd() - 0.5) * h * 0.22, center = [x + bow, h * 0.61, z]; branch(x, 0, z, ...center, h * 0.051, bark); for (let k = 0; k < 6; k++) {
   const th = (k + rnd() * 0.57) * Math.PI * 0.333, R = w * (0.37 + rnd() * 0.28), xx = center[0] + Math.cos(th) * R, zz = z + Math.sin(th) * R, yy = h * (0.72 + rnd() * 0.12);
   branch(...center, xx, yy, zz, h * (0.015 + rnd() * 0.012), bark); for (let j = 0; j < 13; j++) {
    const th2 = rnd() * Math.PI * 2, rad = Math.sqrt(rnd()) * w * 0.48, sx = (0.22 + rnd() * 0.14) * w, sy = (0.105 + rnd() * 0.116) * h;
    spec.push({ pos: [xx + Math.cos(th2) * rad, yy + (rnd() - 0.26) * h * 0.22, zz + Math.sin(th2) * rad], rot: new T.Quaternion().setFromEuler(new T.Euler(rnd(), th2, rnd())), sc: [sx, sy, sx * (0.76 + rnd() * 0.42)], col: hsv[Math.floor(rnd() * hsv.length)] });
   }
  }
 }
 function blade(x, z, y, h, k) {
  const th = rnd() * Math.PI * 2, d = 0.014 + rnd() * 0.024, l = 0.047 + rnd() * 0.108, dx = Math.cos(th) * d, dz = Math.sin(th) * d, bx = Math.sin(th) * l, bz = -Math.cos(th) * l, A = [x - dx, y, z - dz], B = [x + dx, y, z + dz], C = [x + bx * 0.16 + dx * 0.59, y + h * 0.57, z + bz * 0.16 + dz * 0.59], D = [x + bx * 0.16 - dx * 0.59, y + h * 0.57, z + bz * 0.16 - dz * 0.59], E = [x + bx, y + h, z + bz], c = hsv[k % hsv.length];
  for (const [P, t] of [[A, 0.52], [B, 0.56], [C, 0.75], [A, 0.52], [C, 0.75], [D, 0.72], [D, 0.72], [C, 0.75], [E, 1]])
   grassPos.push(...P), grassCol.push(c.r * t, c.g * t, c.b * t);
 }
 const channels = [[6.1, 0.09, 0.14, soil], [6.28, 0.036, 0.31, dark], [12.72, 0.078, 0.2, soil]]; if (band) {
  band("grass verge", verge, 3.78, 4.42, (u) => 0.175 - 0.055 * Math.abs(u - 3.73), 0.19); for (const [v, h, w, m] of channels) band("channel " + v, m, v, w, h + 0.033, 0.11, { extension: 0.125 });
 }
 function section({ A, B, L, ang, ct, st, around, unit, index }) {
  if (!(L < 7)) {
   if (!band) {
    const t = []; for (const [u, v, y] of [[0, 1.57, 8e-3], [1, 1.57, 0.01], [1, 3.73, 0.19], [0, 3.73, 0.16], [1, 5.99, 0.062], [0, 5.99, 0.051]]) { const [x, z] = around(u, v); t.push(x, y, z); }
    const vergeGeom = new T.BufferGeometry();
    vergeGeom.setAttribute("position", new T.Float32BufferAttribute(t, 3)), vergeGeom.setAttribute("uv", new T.Float32BufferAttribute([0, 0, 1, 0, 1, 0.5, 0, 0.5, 1, 1, 0, 1], 2)), vergeGeom.setIndex([0, 1, 2, 0, 2, 3, 3, 2, 4, 3, 4, 5]), vergeGeom.computeVertexNormals();
    const gg = new T.Mesh(vergeGeom, verge); gg.receiveShadow = !0, scene.add(gg); for (const [v, h, w, m] of channels) unit(0.5, v, h, w, 0.066, L + 0.25, m);
   }
   for (let j = 0; j < Math.floor(L / 2.8); j++) unit((j + 0.55) / Math.floor(L / 2.8), 6.61, 0.069, 0.07, 6e-3, 1.84, stripe); for (let j = 0; j < Math.floor(L / 5.2); j++) {
    const f = (j + 0.44) / Math.floor(L / 5.2), [x, z] = around(f, 6.21), panel = box(x, 0.072, z, 0.23, 0.028, 0.47, dark, ang); panel.castShadow = !1;
    for (const e of [-1, 0, 1]) { const [xx, zz] = around(f + e * 0.102 / L, 6.21); box(xx, 0.095, zz, 0.22, 8e-3, 0.023, grey, ang); }
   }
   for (let j = 0; j < Math.ceil(L * 29); j++) {
    const t = 0.025 + rnd() * 0.95, off = rnd() < 0.31 ? -2.34 - rnd() * 0.72 : 1.63 + rnd() * 3.96, [x, z] = around(t, off), y = off < 0 ? 0.021 : blend(0.025, 0.16, 1 - Math.min(1, Math.abs(off - 3.73) / 2.3)), h = 0.075 + rnd() * 0.173;
    blade(x, z, y, h, j), j % 3 === 1 && blade(x + 0.054, z - 0.022, y, h * 0.72, j + 3);
   }
   for (let j = 0; j < Math.ceil(L / 2.43); j++) {
    const f = (j + 0.58) / Math.ceil(L / 2.43), off = -(2.28 + rnd() * 0.74), [x, z] = around(f, off); for (let k = 0; k < 16; k++) {
     const p = rnd() * 0.57, q = rnd() * 6.28; set(
      clumpRows, [x + Math.cos(q) * p, 0.26 + rnd() * 1.3, z + Math.sin(q) * p], new T.Quaternion().setFromEuler(new T.Euler(rnd(), q, rnd())),
      [0.23 + rnd() * 0.31, 0.2 + rnd() * 0.31, 0.24 + rnd() * 0.3], hsv[(j + k + index) % hsv.length]
     );
    }
   }
   for (let j = 0; j < Math.ceil(L / 12); j++) {
    const f = (j + 0.63) / Math.ceil(L / 12), [x, z] = around(f, -4.2 - rnd() * 2.9); tree(x, z, 5.7 + rnd() * 3.65, 1.7 + rnd() * 1.18); const [xx, zz] = around(f - 0.08, 17.6 + rnd() * 4.56);
    tree(xx, zz, 4.8 + rnd() * 3.1, 1.46 + rnd() * 1.35);
   }
   if (index % 2 === 0) {
    const [x, z] = around(0.57, 8.06); if (campusCompact(T, a, x, z, ang + Math.PI, { turnCollider: true, color: index === 4 ? 13224124 : 6436916, lift: -0.061 }), L > 21) {
     const [xx, zz] = around(0.82, 8.02); campusCompact(T, a, xx, zz, ang, { turnCollider: true, color: 6974319, lift: -0.061 });
    }
   }
   if (index === 3 || index === 5) {
    const [x, z] = around(0.61, 6), pole = box(x, 3.1, z, 0.062, 6.11, 0.067, grey, ang); pole.castShadow = !0;
    const [xx, zz] = around(0.61, 6.62), arm = box(xx, 6.09, zz, 1.31, 0.05, 0.053, grey, ang); arm.rotation.z = -8 * radians; const [ax, az] = around(0.61, 7.2);
    box(ax, 6.1, az, 0.49, 0.09, 0.19, grey, ang), box(ax, 6.049, az, 0.349, 0.024, 0.158, lampMaterial, ang);
   }
   for (let j = 0; j < Math.floor(L / 7.4); j++) {
    const t = (j + 0.5) / Math.floor(L / 7.4), off = 27.9 + index % 2 * 2, hh = 3.5 + rnd() * 1.8, d = 4.92, w = 4.85, [x, z] = around(t, off);
    // The modeled depots sit across a sloping verge. Embed the same solid
    // shell downwards in the relief build; keep its roof/door datum and
    // footprint fixed, and do not change the street collision or grade.
    // The .45 skirt is a game-mesh contact allowance, not a surveyed footing.
    const footing = a.highRelief ? .45 : 0;
    box(x, (hh - footing) * 0.5, z, d, hh + footing, w, j % 3 ? cream : pink, ang), block(x, z, 5.8, 5.8);
    for (const f of [-1, 1]) { const [xx, zz] = around(t, off + f * 1.2); box(xx, hh + 0.36, zz, 2.63, 0.13, w + 0.38, j % 2 ? tile : roof, ang).rotateZ(f * 0.225); }
    const [faceX, faceZ] = around(t, off - 2.49); box(faceX, 1.19, faceZ, 0.052, 2.15, 1.23, dorm, ang); const [tx, tz] = around(t, off - 2.61);
    box(tx, hh - 0.76, tz, 0.36, 0.14, w - 0.33, grey, ang);
   }
  }
 }
 function flush(rows, geo, ma, group, casts = !0) {
  if (!rows.length) return; const m = new T.InstancedMesh(geo, ma, rows.length); for (let i = 0; i < rows.length; i++) {
   const { pos, rot, sc, col } = rows[i]; o.position.fromArray(pos), o.quaternion.copy(rot), o.scale.fromArray(sc), o.updateMatrix(), m.setMatrixAt(i, o.matrix), col && m.setColorAt(i, col);
  }
  m.name = "Melati verge", m.castShadow = casts, m.receiveShadow = !0, m.computeBoundingSphere(), group.add(m);
 }
 function finish() {
  for (const group of canopyGroups.values()) flush(group, crown, g, scene, !0); flush(clumpRows, crown, g, scene, !1), flush(trunkRows, trunk, bark, scene, !0); const meshG = new T.BufferGeometry();
  meshG.setAttribute("position", new T.Float32BufferAttribute(grassPos, 3)), meshG.setAttribute("color", new T.Float32BufferAttribute(grassCol, 3)), meshG.computeVertexNormals();
  const grassMesh = new T.Mesh(meshG, grass); grassMesh.receiveShadow = !0, band && (grassMesh.userData.gradeSurface = !0), scene.add(grassMesh);
 }
 return { section, finish };
}
export { melatiStreetscape };
