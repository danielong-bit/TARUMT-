import { roadWriter } from "./campus-packs/campus-road-geometry.mjs";
const freezePath = (points) => Object.freeze(points.map((p) => Object.freeze(p))), BLOCK_B_VIEW = Object.freeze({ p: Object.freeze([-120.36, 31.9]), yaw: -Math.PI / 2, pitch: 0.06 }), BLOCK_AB_LINK = freezePath([[-127.25, 50.4], [-134.31, 50.4], [-134.31, 39.402], [-120.36, 39.402], [-120.36, 31.9]]), BLOCK_B_PORCH = freezePath([BLOCK_B_VIEW.p, [-119.02, 31.9]]), BLOCK_B_TO_RIMBA = freezePath([BLOCK_B_VIEW.p, [-120.36, 25.46], [-120.36, 18.891], [-113.1, 18.891], [-113.1, 15.25]]);
function installBlockBWalk(T, a, grade) {
 const area = new T.Group(); area.name = "Block B \xB7 public through-walk details", a.scene.add(area);
 const w = roadWriter(T, { scene: area, lite: a.lite }, { cell: 32 }), colors = [12036761, 11707803, 11116177, 12563361, 12104096], face = (x2, z2, u, v, y2, color) => w.face([[x2, z2], [x2, v], [u, v], [u, z2]].map(([px, pz]) => [px, grade(px, pz) + y2, pz]), color), paving = (x0, z0, x1, z1) => {
  const rows = Math.ceil((z1 - z0) / 0.284), cols = Math.ceil((x1 - x0) / 0.408), dx = (x1 - x0) / cols, dz = (z1 - z0) / rows; for (let j = 0; j < rows; j++) {
   const z2 = z0 + j * dz; for (let i = 0; i < cols; i++) face(x0 + i * dx, z2, x0 + (i + 1) * dx, z2 + dz, 0.065, 8617071); for (let i = -1; i <= cols; i++) {
    const raw = x0 + (i + 0.5 * (j % 2)) * dx, a2 = Math.max(x0, raw + 9e-3), b = Math.min(x1, raw + dx - 9e-3);
    b - a2 > 0.014 && face(a2, z2 + 9e-3, b, z2 + dz - 8e-3, 0.078, colors[((i + 1) * 13 + j * 7) % colors.length]);
   }
  }
 }; paving(-135.12, 38.83, -119.5, 39.987), paving(-135.12, 39.987, -133.5, 49.84), paving(-135.12, 49.84, -128.45, 50.963), paving(-121.02, 38.58, -119.5, 38.83);
 for (let i = 0; i < 12; i++) { const z2 = 40.25 + i * 0.083; face(-135.1, z2, -135.017, z2 + 0.043, 0.085, 6446679); }
 const metal = new T.MeshStandardMaterial({ color: 3160117, roughness: 0.69, metalness: 0.22 }), lens = new T.MeshStandardMaterial({ color: 7499089, emissive: 9601879, emissiveIntensity: 0.3, roughness: 0.56 });
 function light(x2, z2) {
  const h = grade(x2, z2), mesh = (sx, sy, sz, dx, dy, dz, mat = metal) => {
   const m = new T.Mesh(new T.BoxGeometry(sx, sy, sz), mat); m.position.set(x2 + dx, h + dy, z2 + dz), m.castShadow = !0, area.add(m);
  }; mesh(0.226, 0.075, 0.226, 0, 0.037, 0), mesh(0.159, 0.407, 0.159, 0, 0.2515, 0), mesh(0.147, 0.12, 0.147, 0, 0.515, 0, lens);
  for (const y2 of [0.471, 0.511, 0.551]) mesh(0.198, 0.018, 0.198, 0, y2, 0); const cap = new T.Mesh(new T.ConeGeometry(0.139, 0.084, 4), metal);
  cap.position.set(x2, h + 0.612, z2), cap.rotation.y = Math.PI / 4, cap.castShadow = !0, area.add(cap), a.block(x2, z2, 0.23, 0.23, 0, { minY: h, maxY: h + 0.66 });
 }
 light(-122.1, 35.18), light(-115.55, 19.85); const [x, z] = [-123.22, 40.184], y = grade(x, z);
 return a.sign("\u2190  BLOCK B", x, y + 1.38, z, 0.91, 0.238, { yaw: Math.PI, background: "#394f50", color: "#f2ead8" }), w.finish();
}
export { BLOCK_AB_LINK, BLOCK_B_PORCH, BLOCK_B_TO_RIMBA, BLOCK_B_VIEW, installBlockBWalk };
