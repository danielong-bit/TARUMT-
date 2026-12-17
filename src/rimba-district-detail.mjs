import { rotorPoints } from "./rimba-fan-part.mjs";
function installRimbaDistrictDetail(T, a, grade) {
 const group = new T.Group(); group.name = "Rimba \xB7 district fittings", a.scene.add(group);
 const iron = new T.MeshStandardMaterial({ color: 3424315, roughness: 0.61, metalness: 0.32 }), timber = new T.MeshStandardMaterial({ color: 7887682, roughness: 0.86 }), slate = new T.MeshStandardMaterial({ color: 6711389, roughness: 0.89 }), ivory = new T.MeshStandardMaterial({ color: 15261639, roughness: 0.78 }), beam = (x, y, z, w, h, d, m = iron) => {
  const q = new T.Mesh(new T.BoxGeometry(w, h, d), m); return q.position.set(x, y, z), group.add(q), q.receiveShadow = q.castShadow = !0, q;
 }, sx = -112.36, sz = 7.82, sy = grade(sx, sz) + 3.67; beam(sx, sy, sz, 1.38, 0.32, 0.078, ivory); for (const s of [-1, 1]) beam(sx + s * 0.55, sy + 0.557, sz, 0.033, 0.875, 0.038);
 a.sign("TAR UMT", sx, sy, sz + 0.04, 1.225, 0.261, { yaw: 0, background: "#e2ddcc", color: "#26383c" }); const rx = -110.5, rz = 10.91, ry = grade(rx, rz) + 4.57;
 beam(rx, ry + 0.397, rz, 0.046, 0.794, 0.046); const mount = beam(rx, ry + 0.789, rz, 0.164, 0.073, 0.164); mount.name = "Rimba \xB7 fan roof mount"; const g = new T.BufferGeometry();
 g.setAttribute("position", new T.Float32BufferAttribute(rotorPoints, 3)), g.computeVertexNormals(), g.computeBoundingSphere(); const rotor = new T.Mesh(g, iron);
 rotor.name = "Rimba \xB7 Sculta rotor", rotor.position.set(rx, ry, rz), group.add(rotor); const bx = -118.06, bz = 20.55, by = grade(bx, bz);
 beam(bx, by + 0.059, bz, 0.34, 0.118, 0.29, slate), beam(bx, by + 0.61, bz, 0.055, 1.12, 0.055), beam(bx, by + 1.11, bz, 0.97, 0.229, 0.054), beam(bx, by + 1.238, bz, 1.008, 0.038, 0.073, timber), a.sign("THE RIMBA  \u2191", bx, by + 1.11, bz + 0.029, 0.913, 0.179, { yaw: 0, background: "#394b42", color: "#eee6ce" }), a.sign("\u2191  BLOCK B", bx, by + 1.11, bz - 0.029, 0.913, 0.179, { yaw: Math.PI, background: "#394b42", color: "#eee6ce" }), a.block(bx, bz, 0.086, 0.086), a.block(bx, bz, 0.99, 0.071, 0, { minY: by + 1, maxY: by + 1.272 });
 const verts = [], colors = []; let seed = 67629;
 const rand = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0, seed / 4294967296), leaves = [5399607, 8226886, 8887367, 6714172, 10263383].map((c) => new T.Color(c));
 for (const [ax, az, width, depth] of [[-116.61, 20.76, 1.47, 0.55], [-108.84, 20.36, 1.38, 0.46]])
  for (let j = 0; j < 48; j++) {
   const s = (rand() - 0.5) * width, t = (rand() - 0.5) * depth; if ((2 * s / width) ** 2 + (2 * t / depth) ** 2 > 1) continue;
   const x = ax + s, z = az + t, y = grade(x, z) + 0.018, angle = rand() * 6.283, num = 3 + Math.floor(rand() * 3); for (let k = 0; k < num; k++) {
    const a0 = angle + k * 6.283 / num, dx = Math.cos(a0), dz = Math.sin(a0), h = 0.115 + rand() * 0.116, d = 0.07 + rand() * 0.09, w = 0.024 + rand() * 0.022, color = leaves[Math.floor(rand() * leaves.length)], p = [[x, y, z], [x + d * 0.54 * dx - w * dz, y + h * 0.64, z + d * 0.54 * dz + w * dx], [x + d * dx, y + h, z + d * dz], [x + d * 0.52 * dx + w * dz, y + h * 0.63, z + d * 0.52 * dz - w * dx]];
    for (const [i, f] of [[0, 0.48], [1, 0.8], [2, 1.02], [0, 0.48], [2, 1.02], [3, 0.72]])
     verts.push(...p[i]), colors.push(color.r * f, color.g * f, color.b * f);
   }
  }
 const shrubs = new T.BufferGeometry();
 shrubs.setAttribute("position", new T.Float32BufferAttribute(verts, 3)), shrubs.setAttribute("color", new T.Float32BufferAttribute(colors, 3)), shrubs.computeVertexNormals();
 const planting = new T.Mesh(shrubs, new T.MeshStandardMaterial({ vertexColors: !0, side: T.DoubleSide, roughness: 0.92 }));
 return planting.name = "Rimba \xB7 low lawn-border planting", planting.receiveShadow = !0, group.add(planting), (dt, blend, reduce, x, z) => {
  !reduce && Math.hypot(x - rx, z - rz) < 38 && (rotor.rotation.y = (rotor.rotation.y + dt * 1.8 * Math.max(0, 1 - 1.18 * blend)) % (2 * Math.PI));
 };
}
export { installRimbaDistrictDetail };
