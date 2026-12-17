import { roadWriter } from "./campus-packs/campus-road-geometry.mjs";
const BLOCK_A_PATH = Object.freeze([[-137.561, 85.4], [-135.355, 80.469], [-132.26, 73.78], [-127.32, 69.71], [-127.25, 65.25], [-127.25, 62.24], [-127.25, 59.9], [-127.25, 56.52], [-127.25, 53.04], [-127.25, 49.55], [-127.25, 47.58]]), BLOCK_A_VIEW = Object.freeze({ p: [-127.25, 59.4], yaw: 0, pitch: 0.104 });
function installBlockAWalk(T, a, grade) {
 const root = new T.Group(); root.name = "Block A \xB7 sheltered crossing details", a.scene.add(root);
 const w = roadWriter(T, { scene: root, lite: a.lite }, { cell: 64 }), x = -127.25, rect = (ax, z, sx, sz, y, col, f = 1) => {
  const q = [[ax, z], [ax, z + sz], [ax + sx, z + sz], [ax + sx, z]]; w.face(q.map(([u, v]) => [u, grade(u, v) + y, v]), col, 0, f);
 }; for (let n = 0; n < 23; n++) {
  const z = 50.31 + n * 0.242; rect(x - 1.23, z, 2.46, 0.242, 0.092, 7630953); const offset = n % 2 ? 0.143 : 0; for (let j = -1; j < 9; j++) {
   let u = Math.max(x - 1.225, x - 1.23 + j * 0.285 + offset + 9e-3); const r = Math.min(x + 1.223, x - 1.23 + (j + 1) * 0.285 + offset - 8e-3);
   r - u > 0.01 && rect(u, z + 8e-3, r - u, 0.221, 0.102, [11434849, 10580828, 11767414, 10385513, 12490878][((j + 17) * 13 + n * 11) % 5], [0.92, 1, 0.97, 0.9]);
  }
 }
 for (let z = 51.2; z < 55.3; z += 0.42)
  for (const u of [x - 1.36, x + 1.25]) rect(u, z, 0.125, 0.397, 0.101, 11841699);
 const slab = (a2, b, c, d, h, col) => rect(a2, b, c, d, h, col); for (let j = 0; j < 7; j++) for (let i = -2; i <= 2; i++)
  slab(x + i * 0.46 - 0.23, 56.16 + j * 0.205, 0.444, 0.186, 0.093, [12103840, 11511705, 10985105][(i + 9 + j) % 3]);
 for (let j = 0; j < 20; j++) {
  const z = 62.79 + 0.236 * j; rect(x - 1.026, z, 2.052, 0.236, 0.104, 7829358);
  for (let i = 0; i < 4; i++) rect( x - 0.995 + i * 0.499, z + 6e-3, 0.484, 0.223, 0.116, [10657168, 10986132, 11183256, 10722700][(i + 2 * j) % 4], [0.95, 1, 0.98, 0.95] );
 }
 rect(x - 1.23, 55.87, 2.46, 0.29, 0.091, 11314582);
 const stats = w.finish(), signBase = [-129.04, 60.92], gy = grade(...signBase), mat = new T.MeshStandardMaterial({ color: 6647657, metalness: 0.27, roughness: 0.43 }), signpost = new T.Mesh(new T.CylinderGeometry(0.032, 0.036, 1.55, 8), mat);
 return signpost.position.set(signBase[0], gy + 0.785, signBase[1]), signpost.castShadow = !0, root.add(signpost), a.block(signBase[0], signBase[1], 0.1, 0.1), a.block(signBase[0], signBase[1] + 0.035, 1.28, 0.041, 0, { minY: gy + 1.45, maxY: gy + 1.72 }), a.sign("\u2191  BLOCK A", signBase[0], gy + 1.585, signBase[1] + 0.035, 1.28, 0.27, { yaw: 0, background: "#3b5357", color: "#ede5d4" }), stats;
}
export { BLOCK_A_PATH, BLOCK_A_VIEW, installBlockAWalk };
