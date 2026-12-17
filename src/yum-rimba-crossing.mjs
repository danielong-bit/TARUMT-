import { roadWriter } from "./campus-packs/campus-road-geometry.mjs";
function installYumRimbaCrossing(T, a, grade) {
 const area = new T.Group(); area.name = "Block C \xB7 westbound crossing refuge", a.scene.add(area);
 const w = roadWriter(T, { scene: area, lite: a.lite }, { cell: 64 }), x = -74.19, lo = -0.27, hi = 3.2, W = 1.33, y = grade(x, 1.35), col = [11905946, 10985620, 11774362, 11380377];
 for (let j = 0; j < 13; j++) {
  const z = lo + j * (hi - lo) / 13, v = lo + (j + 1) * (hi - lo) / 13 - 7e-3; for (let i = 0; i < 4; i++) {
   const u = x - W / 2 + i * W / 4 + 7e-3, q = u + W / 4 - 0.013, pts = [[u, z], [u, v], [q, v], [q, z]].map(([px, pz]) => [px, grade(px, pz) + 0.121, pz]); w.face(pts, col[(j * 7 + i) % col.length]);
  }
 }
 const roof = new T.MeshStandardMaterial({ color: 8736829, roughness: 0.71, metalness: 0.23 }), ochre = new T.MeshStandardMaterial({ color: 10506299, roughness: 0.68, metalness: 0.2 }), galv = new T.MeshStandardMaterial({ color: 12105895, roughness: 0.79, metalness: 0.17 }), paver = new T.MeshStandardMaterial({ color: 8750453, roughness: 0.89 });
 function part(px, h, pz, sx, sy, sz, m) {
  const node = new T.Mesh(new T.BoxGeometry(sx, sy, sz), m); return node.position.set(px, h, pz), node.receiveShadow = node.castShadow = !0, area.add(node), node;
 }
 const cz = (lo + hi) / 2; part(x, y + 2.775, cz, 1.68, 0.091, hi - lo + 0.11, galv), part(x, y + 2.851, cz, 1.72, 0.081, hi - lo + 0.145, roof);
 for (const side of [-1, 1]) part(x + side * 0.83, y + 2.798, cz, 0.075, 0.175, hi - lo + 0.157, ochre); const ribs = new T.InstancedMesh(new T.BoxGeometry(0.026, 0.019, hi - lo + 0.1), ochre, 13);
 for (let i = 0; i < 13; i++) ribs.setMatrixAt(i, new T.Matrix4().makeTranslation(x + (i - 6) * 0.121, y + 2.9, cz)); ribs.receiveShadow = !0, area.add(ribs), ribs.computeBoundingSphere();
 for (const pz of [0.54, 2.85]) {
  const px = x - 0.685, ground = grade(px, pz), top = y + 2.74, h = top - ground;
  part(px, (top + ground) / 2 - 0.031, pz, 0.092, h + 0.064, 0.1, galv), part(px, ground + 0.1, pz, 0.182, 0.2, 0.182, paver);
  const bracket = part(x - 0.378, top - 0.064, pz, 0.62, 0.075, 0.101, galv); bracket.rotation.z = 0.23, a.block(px, pz, 0.185, 0.185);
 }
 return w.finish();
}
export { installYumRimbaCrossing };
