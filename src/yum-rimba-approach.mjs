import { anchor, riseWest, tile } from "./block-l/placement.mjs";
import { campusProfile, campusSiteHeight } from "./campus-height.mjs";
function installYumRimbaApproach(T, a, grade = campusProfile) {
 const root = new T.Group(); root.name = "Block L / west rain walk", a.scene.add(root);
 const { w, d, z } = riseWest, foot = riseWest.x - w / 2, high = grade(...anchor) + tile, low = campusSiteHeight("yum-c-landing") + tile, rise = (high - low) / 12, span = w / 5, rail = d / 2 - 0.069, boxes = [], q = new T.Quaternion(), axis = new T.Vector3(0, 1, 0);
 function box(x, y, z2, w2, h, d2, color2, rot = null) {
  const tr = new T.Matrix4().compose( new T.Vector3(x, y, z2), rot || new T.Quaternion(), new T.Vector3(w2, h, d2) ); boxes.push([tr, color2]);
 }
 function rod(A, B, r, c) {
  const v = new T.Vector3().fromArray(B).sub(new T.Vector3().fromArray(A)), length = v.length();
  q.setFromUnitVectors(axis, v.normalize()), box(...A.map((a2, i) => (a2 + B[i]) / 2), r, length, r, c, q);
 }
 const pale = 13225408, shadow = 8818049, olive = 3623747, cream = 14802641, roof = (i) => low + 3 + rise * Math.min(12, i * 3 + 1); for (const side of [-1, 1]) {
  const line = z + side * rail; for (let i = 0; i < 5; i++) {
   const x = foot + span * i, y = roof(i);
   if (box(x + span / 2, y - 0.204, line, span + 0.016, 0.116, 0.081, pale), i) { const gap = y - roof(i - 1); box(x, y - 0.21 - gap / 2, line, 0.081, gap + 0.065, 0.084, shadow); }
   box(x + span / 2, y - 0.158, z + side * 1.418, span + 0.035, 0.094, 0.081, 9782323), box(x + span / 2, y - 0.104, z + side * 1.45, span + 0.04, 0.023, 0.029, 12807252);
  }
 }
 const posts = [[0.61, 0, low], [0.68 + (w - 0.68 - 0.85 - 1.18) / 2 + 0.13, 2, low + 6 * rise], [w - 0.85, 4, high]]; for (const [u, i, floor] of posts) {
  const x = foot + u, y = roof(i) - 0.231; box(x, y, z, 0.111, 0.159, 2.54, pale); for (const side of [-1, 1]) {
   const line = z + side * rail;
   box(x, y - 0.115, line, 0.152, 0.073, 0.141, shadow), rod([x, y - 0.526, line], [x, y - 0.048, line - side * 0.464], 0.052, pale), box(x, floor + 0.219, line, 0.109, 0.058, 0.117, shadow), box(x, floor + 0.071, line, 0.177, 0.145, 0.163, 10263694);
  }
 }
 for (const postZ of [2.11, 5.84]) {
  const y = low + 2.686; box(-66.91, y, postZ, 2.401, 0.142, 0.086, pale); for (const side of [-1, 1]) {
   const x = -66.91 + side * 1.06;
   rod([x, y - 0.437, postZ], [x - side * 0.39, y - 0.018, postZ], 0.049, pale), box(x, low + 0.342, postZ, 0.166, 0.035, 0.167, shadow), box(x, low + 0.014, postZ, 0.18, 0.028, 0.18, 8159606);
  }
 }
 const dx = foot + 0.224; box(dx, low + 3e-3, z, 0.153, 5e-3, 1.986, 4344133); for (const side of [-1, 1]) box(dx + side * 0.08, low + 5e-3, z, 0.014, 6e-3, 2.005, 9212298);
 const slots = a.lite ? 30 : 50; for (let j = 0; j < slots; j++) box(dx, low + 7e-3, z - 0.988 + (j + 0.5) * 1.976 / slots, 0.148, 4e-3, 0.88 / slots, 9606280);
 const sx = foot + span * 3.5, sy = roof(3) - 0.456; box(sx, sy, z, 0.078, 0.368, 1.832, cream); for (const side of [-1, 1]) {
  box(sx, sy + 0.218, z + side * 0.64, 0.032, 0.076, 0.031, shadow);
  const board = a.sign?.( side > 0 ? "RIMBA" : "YUM YUM", sx + side * 0.043, sy, z, 1.784, 0.328, { yaw: side * Math.PI / 2, background: "#364b43", color: "#f9f3db", aspect: 1.784 / 0.328 } );
  board?.isMesh && (board.name = "Block L / west rain walk / wayfinding");
 }
 box(-67.937, low + 0.632, z, 0.034, 0.397, 0.523, olive); for (const sign of [-1, 1]) rod([-67.917, low + 0.632, z - 0.092], [-67.917, low + 0.632 + 0.124 * sign, z + 0.054], 0.047, cream);
 const steel = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshStandardMaterial({ roughness: 0.68, metalness: 0.13 }), boxes.length), color = new T.Color(); boxes.forEach(([m, c], i) => {
  steel.setMatrixAt(i, m), steel.setColorAt(i, color.set(c));
 }), steel.name = "Block L / west rain walk / bracing", steel.castShadow = steel.receiveShadow = !0, steel.computeBoundingSphere(), root.add(steel); let seed = 1701;
 const random = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296, vertices = [], colors = [], palette = [6848832, 5795897, 8164173, 8428373, 4876344], vertex = (pt, f) => {
  vertices.push(...pt), colors.push(color.r * f, color.g * f, color.b * f);
 }; for (const side of [-1, 1]) for (let j = 0; j < (a.lite ? 30 : 56); j++) {
  const t = random(), x = foot + 0.273 + t * (w - 0.72), c = z + side * (1.405 + 0.725 * random()); if (t > 0.26 && t < 0.44) continue;
  const y = grade(x, c) - 0.057, height = 0.157 + 0.248 * random(); for (let i = 0; i < 6; i++) {
   const b = random() * Math.PI * 2, h = height * (0.74 + 0.5 * random()), r = 0.082 + 0.14 * random(), u = Math.cos(b), v = Math.sin(b), s = 0.012 + random() * 0.024;
   color.set(palette[Math.floor(random() * palette.length)]);
   const base = [x, y, c], mid = [x + u * r * 0.38, y + h * 0.78, c + v * r * 0.38], L = [mid[0] - s * v, mid[1] - 0.028, mid[2] + s * u], R = [mid[0] + s * v, mid[1] - 0.028, mid[2] - s * u], tip = [x + r * u, y + h, c + r * v];
   for (const [a2, b2] of [[L, mid], [mid, R]])
    vertex(base, 0.26), vertex(a2, 0.71), vertex(b2, 0.82), vertex(b2, 0.82), vertex(a2, 0.71), vertex(tip, 1.21);
  }
 }
 const g = new T.BufferGeometry();
 g.setAttribute("position", new T.Float32BufferAttribute(vertices, 3)), g.setAttribute("color", new T.Float32BufferAttribute(colors, 3)), g.computeVertexNormals(), g.computeBoundingSphere();
 const bank = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: !0, roughness: 0.91, side: T.DoubleSide }));
 return bank.name = "Block L / west rain walk / planted bank", bank.receiveShadow = !0, root.add(bank), root;
}
export { installYumRimbaApproach };
