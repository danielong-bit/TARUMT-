function buildArenaMark(T, host, x, y, z, yaw) {
 const g = new T.Group(); g.name = "Arena / freestanding entrance letters", g.position.set(x, y, z), g.rotation.y = yaw, host.add(g);
 const red = new T.MeshStandardMaterial({ color: 15546396, roughness: 0.38, metalness: 0.18 }), orange = red.clone(); orange.name = "Arena / orange entrance letters";
 const presentOrange = new T.Color(15691801), afterRed = red.color.clone();
 orange.color.copy(presentOrange), g.userData.updateFinish = (blend) => orange.color.copy(presentOrange).lerp(afterRed, blend);
 const blue = new T.MeshStandardMaterial({ color: 1274292, roughness: 0.4, metalness: 0.18 }), steel = new T.MeshStandardMaterial({ color: 5264465, roughness: 0.57, metalness: 0.45 });
 function part(geo, m, X, Y, Z) { const o = new T.Mesh(geo, m); return o.position.set(X, Y, Z), o.castShadow = o.receiveShadow = !0, g.add(o), o; }
 function round(s, a, b, r, start, end, cw = !1) { s.absarc(a, b, r, start, end, cw); }
 const pi = Math.PI;
 function letter(k) {
  const s = new T.Shape(); if (k === "a") {
   s.moveTo(0.46, -0.84), s.lineTo(0.89, -0.84), s.lineTo(0.89, 0), round(s, 0, 0, 0.89, 0, pi * 1.674), s.lineTo(0.46, -0.69), s.closePath(); const hole = new T.Path();
   round(hole, 0, 0, 0.443, 0, 2 * pi, !0), s.holes.push(hole);
  } else if (k === "e") {
   s.moveTo(-0.37, -0.137), s.lineTo(0.86, -0.137), round(s, 0, 0, 0.87, -0.158, 1.8 * pi), s.lineTo(0.33, -0.29), round(s, 0, 0, 0.445, 1.8 * pi, 1.1 * pi, !0), s.closePath();
   const hole = new T.Path(); round(hole, 0, 0, 0.442, 0.865 * pi, 0.135 * pi, !0), hole.closePath(), s.holes.push(hole);
  } else k === "r" ? (s.moveTo(-0.58, -0.84), s.lineTo(-0.58, 0.02), round(s, 0.27, 0.02, 0.85, pi, pi / 2, !0), s.lineTo(0.53, 0.87), s.lineTo(0.53, 0.414), round(s, 0.27, 0.02, 0.394, pi / 2, pi), s.lineTo(-0.124, -0.84), s.closePath()) : (s.moveTo(-0.83, -0.84), s.lineTo(-0.83, 0.05), round(s, 0, 0.05, 0.83, pi, 0, !0), s.lineTo(0.83, -0.84), s.lineTo(0.38, -0.84), round(s, 0, 0.05, 0.38, 0, pi), s.lineTo(-0.38, -0.84), s.closePath());
  return new T.ExtrudeGeometry(s, { depth: 0.29, bevelSegments: 2, bevelThickness: 0.019, bevelSize: 0.013, curveSegments: 18 });
 }
 const box = (x2, y2, z2, w, h, d, m) => part(new T.BoxGeometry(w, h, d), m, x2, y2, z2); box(0, 0.84, -0.06, 8.72, 0.09, 0.29, steel);
 for (const [i, k] of [..."arena"].entries()) { const x2 = [-3.42, -1.86, -0.33, 1.49, 3.36][i]; part(letter(k), orange, x2, 1.78, -0.11), box(x2, 0.79, -0.08, 0.092, 0.44, 0.092, steel); }
 const glyphs = {
  T: [[0, 1], [0.8, 1], [0.8, 0.78], [0.52, 0.78], [0.52, 0], [0.28, 0], [0.28, 0.78], [0, 0.78]], A: [[0, 0], [0.33, 1], [0.62, 1], [0.94, 0], [0.68, 0], [0.62, 0.18], [0.31, 0.18], [0.25, 0]],
  R: [[0, 0], [0, 1], [0.56, 1], [0.78, 0.88], [0.78, 0.5], [0.62, 0.39], [0.85, 0], [0.55, 0], [0.34, 0.35], [0.25, 0.35], [0.25, 0]],
  U: [[0, 1], [0.24, 1], [0.24, 0.29], [0.32, 0.21], [0.53, 0.21], [0.61, 0.29], [0.61, 1], [0.85, 1], [0.85, 0.18], [0.65, 0], [0.19, 0], [0, 0.18]],
  M: [[0, 0], [0, 1], [0.28, 1], [0.51, 0.44], [0.75, 1], [1.03, 1], [1.03, 0], [0.79, 0], [0.79, 0.54], [0.59, 0.05], [0.44, 0.05], [0.24, 0.54], [0.24, 0]]
 };
 function outline(points, H = T.Shape) { return new H(points.map(([a, b]) => new T.Vector2(a * 0.48, b * 0.48))); }
 let offset = -1.37; for (const [i, k] of [..."TARUMT"].entries()) {
  const a = glyphs[k], s = outline(a);
  k === "A" && s.holes.push(outline([[0.365, 0.38], [0.57, 0.38], [0.46, 0.73]], T.Path)), k === "R" && s.holes.push(outline([[0.25, 0.56], [0.54, 0.56], [0.54, 0.79], [0.25, 0.79]], T.Path)), part(new T.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: !1 }), i < 3 ? red : blue, offset, 2.75, -0.12), offset += 0.48 * Math.max(...a.map((p) => p[0])) + (i === 2 ? 0.075 : 0.034);
 }
 box(0, 2.72, -0.092, 2.86, 0.043, 0.11, steel); for (const k of [-1, 0.9]) box(k, 2.42, -0.16, 0.05, 0.64, 0.06, steel); return g;
}
export { buildArenaMark };
