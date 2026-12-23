import { sportKit } from "../sports-kit.mjs";
import { cafeSurfaces, cafeCraft } from "./heritage-craft.mjs";
const HERITAGE_GATE = Object.freeze([77.42, -79.94]), [X, Z] = HERITAGE_GATE, PI = Math.PI, ink = 3552553, brass = 13012809, trim = 16770220, sun = 15311422, brick = 10961193, orange = 13790517, reed = 11696973, oak = 8936247, glass = 12506571, cream = 15721929, iron = 2439218, tea = 8602407, wood = 5058594, court = { id: "heritage-court", displayName: "Heritage Kitchen  \xB7  Courtyard", bounds: [69.74, -79.94, 79.55, -66.94], status: "photo-exterior" }, dining = { id: "heritage-dining", displayName: "Heritage Kitchen  \xB7  Dining Room", bounds: [79.55, -79.39, 87.74, -66.94], status: "photo-interior" };
function wordmark(k) {
 const m = k.map("signboard", (g, w, h) => {
  g.fillStyle = "#24271c", g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2; i++) { const v = 5 + 5 * i; g.lineWidth = i ? 1.8 : 3, g.strokeStyle = i ? "#b69a52" : "#ac7b36", g.strokeRect(v, v, w - 2 * v, h - 2 * v); }
  for (const x of [65, w - 65]) {
   g.save(), g.translate(x, h * 0.5); for (let n = 0; n < 8; n++)
    g.beginPath(), g.moveTo(0, -8), g.quadraticCurveTo(-20, -27, 0, -43), g.quadraticCurveTo(20, -27, 0, -8), g.closePath(), g.fillStyle = n % 2 ? "#b9953a" : "#6e9459", g.fill(), g.rotate(PI / 4);
   g.restore();
  }
  g.textAlign = "center", g.textBaseline = "middle", g.font = "italic bold 81px Georgia, serif", g.lineJoin = "round", g.lineWidth = 4, g.strokeStyle = "#ae4f3e", g.strokeText("Heritage Kitchen", w * 0.5+1.5, h * 0.52+2, w - 229), g.fillStyle = "#f1e3c6", g.fillText("Heritage Kitchen", w * 0.5, h * 0.52, w - 229);
 }, 768, 144, { roughness: 0.59, emissive: 985861, emissiveIntensity: 0.72 }), { box, quad } = k;
 // The DSA exterior shows the name hanging under the open shelter,
 // behind the fence; it is not attached to the yellow dining-room gable.
 const cx=-4.898, front=.904, y=2.19, halfW=2.04, halfH=.356;
 box(cx,y,front,halfW*2+.10,halfH*2+.075,.097,wood);
 for(const side of [-1,1]) box(cx+side*1.65,2.577,front,.035,.273,.036,iron);
 const face=front-.052;
 quad([cx+halfW,y-halfH,face],[cx-halfW,y-halfH,face],
      [cx-halfW,y+halfH,face],[cx+halfW,y+halfH,face],typeof document > "u" ? ink : 16777215,m);
}
function building(k, mat, lite, block) {
 const { box, quad, beam } = k;
 function wall(x, z, w, d, c, y = 1.765, h = 3.45) { box(x, y, z, w, h, d, c, 0, 0, 0, mat.paint), block(x, z, w, d, "wall"); }
 wall(10.21, 6.756, 0.19, 12.39, cream), wall(6.218, 12.898, 8.135, 0.19, cream), wall(6.218, 0.65, 8.14, 0.19, sun), wall(2.238, 2.36, 0.2, 3.596, cream), wall(2.238, 9.9, 0.2, 6.154, cream), box(2.237, 3.025, 5.49, 0.2, 0.92, 2.69, sun);
 for (const z of [4.165, 6.82])
  box(2.238, 1.344, z, 0.317, 2.586, 0.09, wood), box(2.091, 1.336, z, 0.04, 2.568, 0.215, oak), block(2.238, z, 0.32, 0.22, "jamb");
 box(2.228, 2.55, 5.49, 0.33, 0.14, 2.82, wood); for (const h of [0.2, 1.03, 2.56, 3.28]) box(10.087, h, 6.75, 0.058, 0.068, 12.25, wood);
 for (const z of [2.36, 9.78]) { const w = z < 4 ? 3.54 : 6.02; box(2.106, 1.383, z, 0.068, 2.62, w, sun); for (const h of [0.22, 1.05, 2.56]) box(2.38, h, z, 0.058, 0.068, w, wood); }
 const pitch = 0.29, span = 4.56, sy = 3.37, apex = sy + Math.tan(pitch) * span; for (const s of [-1, 1]) {
  const x = 6.218 + s * span * 0.5; box(x, (sy + apex) * 0.5, 6.6, span / Math.cos(pitch), 0.114, 13.12, 12539184, 0, -s * pitch, 0, mat.roof);
  for (const z of [0.041, 13.135]) box(x, (sy + apex) * 0.5 - 0.055, z, span / Math.cos(pitch) + 0.025, 0.17, 0.12, cream, 0, -s * pitch);
  box(6.218 + s * span, sy - 0.066, 6.58, 0.092, 0.149, 13.14, wood);
 }
 for (const z of [0.583, 12.88]) {
  quad([2.05, 3.18, z], [10.388, 3.18, z], [6.229, apex - 0.05, z], [6.207, apex - 0.05, z], sun, mat.paint);
  for (let n = -4; n <= 4; n++) box(6.22 + n * 0.154, 3.795, z + (z < 1 ? -0.024 : 0.024), 0.074, 0.34, 0.048, ink);
 }
 box(6.218, apex + 0.045, 6.602, 0.172, 0.112, 13.16, brick), box(6.22, 3.275, 6.762, 8.23, 0.126, 12.4, 16051158);
 for (let i = 0; i < 10; i++) box(2.34 + i * 0.864, 3.201, 6.72, 0.021, 0.022, 12.24, 12367007); for (let i = 0; i < 15; i++) box(6.22, 3.199, 0.89 + i * 0.84, 7.83, 0.021, 0.022, 12367007);
 function window(x, z, yaw, w, h = 1.32) {
  const c = Math.cos(yaw), s = Math.sin(yaw), add = (dx, y, dz, W, H, D, col, m) => box(x + dx * c + dz * s, y, z + dz * c - dx * s, W, H, D, col, yaw, 0, 0, m); add(0, 1.614, 0, w, h, 0.065, wood);
  for (const d of [-1, 1]) add(d * w * 0.249, 1.613, 0.036, w * 0.451, h - 0.15, 0.022, glass, mat.windowTint); add(0, 1.597, 0.078, w - 0.04, 0.034, 0.036, iron);
  for (let n = -3; n <= 3; n++) add(n * w * 0.125, 1.626, 0.075, 0.023, h - 0.12, 0.027, iron); if (add(0, 1.62 - h / 2, 0.071, w + 0.072, 0.079, 0.192, trim), !lite) for (const y of [1.165, 1.985])
   for (const t of [-1, 1]) add(t * w * 0.25, y, 0.071, 0.318, 0.017, 0.032, 8287832);
 }
 for (const x of [3.716, 6.218, 8.722])
  window(x, 0.513, PI, 2.19, 1.316), window(x, 0.784, 0, 2.146, 1.276);
 for (const z of [2.35, 4.76, 7.17, 9.58])
  window(10.072, z, -PI / 2, 1.92), window(10.342, z, PI / 2, 1.92);
 for (const z of [2.406, 8.314, 10.82])
  window(2.028, z, -PI / 2, 1.827), window(2.424, z, PI / 2, 1.83);
 for (const z of [1.19, 3.58, 5.966, 8.381, 10.72]) box(10.044, 1.75, z, 0.059, 2.812, 0.068, tea); for (const z of [2.34, 4.77, 7.17, 9.58]) {
  if (box(10.025, 0.593, z, 0.041, 0.601, 1.976, wood), box(9.994, 0.593, z, 0.039, 0.542, 1.88, 10842688, 0, 0, 0, mat.timber), !lite) for (let i = -6; i <= 6; i++)
   box(9.969, 0.592, z + 0.139 * i, 0.024, 0.523, 0.023, tea);
  box(10.018, 2.641, z, 0.074, 0.24, 2.03, tea), box(9.968, 2.641, z, 0.044, 0.156, 1.881, 12881243, 0, 0, 0, mat.timber), box(9.944, 2.646, z, 0.038, 0.048, 0.702, brass);
 }
 wordmark(k), box(2.044, 2.846, 5.487, 0.126, 0.476, 2.577, wood), k.sign(1.962, 2.844, 5.487, 2.523, 0.415, -PI / 2, "Heritage Kitchen", "", { bare: !0, bg: "#2d3426", ink: "#ffe2a0" }), box(1.581, 3.071, 5.49, 1.18, 0.076, 3.242, brick, 0, 0.189, 0, mat.roof), box(1.007, 2.944, 5.49, 0.081, 0.117, 3.25, tea);
 for (const z of [4.043, 6.94]) beam([2.08, 2.43, z], [1.068, 2.895, z], 0.07, wood);
 block(6.218, 11.781, 7.93, 2.314, "counter"), box(6.218, 0.492, 11.122, 7.88, 0.881, 0.815, wood, 0, 0, 0, mat.timber), box(6.218, 0.984, 11.09, 7.92, 0.11, 0.924, 12622960, 0, 0, 0, mat.timber);
 for (let j = 0; j < 18; j++) box(2.596 + j * 0.426, 0.507, 10.706, 0.383, 0.62, 0.042, j % 2 ? tea : oak, 0, 0, 0, mat.timber); box(6.218, 1.942, 11.601, 7.89, 1.96, 0.15, wood, 0, 0, 0, mat.timber);
 for (let j = 0; j < 12; j++) box(6.218, 1.174 + j * 0.092, 11.479, 7.616, 0.076, 0.056, j % 2 ? 11841184 : 12433581); box(6.218, 2.83, 11.173, 7.9, 0.326, 1.316, wood, 0, 0, 0, mat.timber);
 for (const x of [2.723, 4.228, 8.328, 9.782]) box(x, 1.79, 11.168, 0.162, 1.73, 0.16, wood); for (let j = 0; j < 6; j++) {
  const x = 3.076 + j * 1.26;
  if (box(x, 2.432, 11.382, 1.17, 0.435, 0.081, 15390903), box(x, 2.434, 11.334, 0.888, 0.284, 0.027, [11889467, 13084511, 11102525][j % 3]), !lite) for (let u = 0; u < 3; u++) box(x + 0.185, 2.501 - u * 0.067, 11.316, 0.37 - 0.028 * u, 0.017, 9e-3, 16247757);
 }
 if (box(4.875, 1.135, 10.962, 0.398, 0.182, 0.305, iron), box(4.856, 1.316, 10.966, 0.344, 0.228, 0.065, ink, 0, 0, -0.12), box(4.856, 1.316, 10.929, 0.306, 0.194, 0.01, 3427139, 0, 0, -0.12), box(6.218, 2.731, 10.488, 7.846, 0.066, 0.066, 11897673), !lite)
  for (const x of [3.451, 3.82, 8.83, 9.191])
   box(x, 1.195, 10.98, 0.221, 0.304, 0.196, 10787719, 0, 0, 0, k.dark), box(x, 1.355, 10.98, 0.253, 0.035, 0.22, iron), box(x, 1.391, 10.981, 0.072, 0.067, 0.069, iron), box(x + 0.137, 1.225, 10.985, 0.071, 0.121, 0.085, iron);
}
function westWall(k, mat, lite) {
 const { box } = k; box(-7.659, 3.241, 6.493, 0.06, 6.43, 12.96, 15718048, 0, 0, 0, mat.paint), box(-7.622, 0.52, 6.493, 0.031, 0.955, 12.94, 5797218);
 for (const y of [0.199, 0.99, 2.586, 3.49, 6.381]) box(-7.588, y, 6.49, 0.109, 0.087, 12.971, wood); for (let i = 0; i < 4; i++) {
  const z = 1.621 + i * 3.238; box(-7.574, 1.824, z, 0.077, 1.308, 2.493, wood), box(-7.537, 1.815, z, 0.031, 1.223, 2.341, iron); for (const dir of [-1, 1]) {
   const zz = z + 0.565 * dir; if (box(-7.5, 1.811, zz, 0.051, 1.166, 1.023, 5399113), !lite) for (let n = 0; n < 8; n++) box(-7.462, 1.314 + n * 0.14, zz, 0.042, 0.097, 0.943, 7569511, 0, 0.265);
  }
  box(-7.522, 1.137, z, 0.176, 0.066, 2.559, trim), box(-7.556, 2.558, z, 0.122, 0.099, 2.618, trim);
 }
 for (let i = 0; i <= 4; i++) box(-7.593, 1.864, 0.06 + i * 3.215, 0.103, 3.67, 0.12, 9196334);
}
function fence(k, x0, x1, z, block, lite, front = !0) {
 const { box, beam } = k, w = x1 - x0, bays = Math.ceil(w / 3.37), face = front ? -1 : 1; block(x0 + w / 2, z, w, 0.224, "railing"), box(x0 + w / 2, 0.171, z, w, 0.268, 0.22, 13941638);
 for (let n = 0; n <= bays; n++) { const x = x0 + n * w / bays; box(x, 0.846, z, 0.21, 1.61, 0.203, sun), box(x, 1.65, z, 0.248, 0.103, 0.228, cream), box(x, 0.34, z, 0.24, 0.19, 0.233, 10051652); }
 for (const y of [0.383, 1.205, 1.377]) box(x0 + w / 2, y, z + face * 0.013, w, 0.041, 0.058, iron); const count = bays * (lite ? 9 : 14), step = w / count; for (let n = 0; n < count; n++) {
  const x = x0 + (n + 0.5) * step;
  box(x, 0.963, z, 0.025, 1.22, 0.031, iron), !lite && n % 3 === 1 && (beam([x - step * 0.5, 1.216, z], [x, 1.315, z], 0.019, iron), beam([x, 1.315, z], [x + step * 0.5, 1.216, z], 0.019, iron), box(x, 1.57, z, 0.072, 0.088, 0.034, brass, 0, 0.785));
 }
}
function roofedTables(k, mat, block, contacts, { x, z, w, d, h, c, post }) {
 const { box, beam } = k, slope = 0.226; for (const side of [-1, 1]) {
  const roofW = w / 2 / Math.cos(slope);
  box(x + side * w * 0.25, h + Math.tan(slope) * w * 0.25, z, roofW, 0.098, d, c, 0, -side * slope, 0, mat.roof), box(x + side * (w / 2 - 0.044), h - 0.083, z, 0.124, 0.158, d, wood), box(x + side * (w / 2 + 0.021), h - 0.047, z, 0.121, 0.106, d, 7951928);
  for (const q of [1, 2]) box(x + side * q * w / 6, h + Math.tan(slope) * (w / 2 - q * w / 6) - 0.109, z, 0.08, 0.126, d - 0.157, 9459251);
  for (const q of [-1, 1]) box(x + side * w * 0.25, h + Math.tan(slope) * w * 0.25 - 0.061, z + q * d * 0.5, roofW, 0.186, 0.069, trim, 0, -side * slope);
 }
 box(x, h + Math.tan(slope) * w * 0.5 + 0.071, z, 0.16, 0.124, d + 0.058, c); for (const s of [-1, 1]) {
  const Z2 = z + s * (d / 2 - 0.394); box(x, h - 0.211, Z2, w - 0.382, 0.189, 0.192, wood); for (const t of [-1, 1]) {
   const X2 = x + t * (w / 2 - 0.426);
   block(X2, Z2, 0.317, 0.317, "post"), contacts.push([X2, Z2, 0.543, 0.543]), box(X2, h * 0.5, Z2, 0.221, h, 0.221, post), box(X2, 0.235, Z2, 0.317, 0.437, 0.317, 11892557), box(X2, h - 0.358, Z2, 0.318, 0.146, 0.318, cream), beam([X2, h - 0.831, Z2], [X2 - t * 0.621, h - 0.244, Z2], 0.091, tea);
  }
 }
}
function tables(k, mat, craft, x, z, inside, block, contacts, lite) {
 const { box } = k, deck = inside ? 0.061 : 0.054, t = inside ? reed : oak, plank = (a, h, b, w, d, l, c = t) => box(x + a, deck + h, z + b, w, d, l, c, 0, 0, 0, mat.timber), width = inside ? 1.455 : 1.821;
 contacts.push([x, z, width * 0.842, 1.583]), block(x, z, width + 0.081, inside ? 2.03 : 1.861, inside ? "table and chairs" : "bench pair"), plank(0, 0.742, 0, width, 0.081, 0.792, inside ? 14855279 : 11567183);
 for (const side of [-1, 1]) {
  const a = (width / 2 - 0.117) * side; if (plank(a, 0.343, 0, 0.093, 0.714, 0.626, tea), plank(0, 0.641, 0.308 * side, width - 0.063, 0.129, 0.084), inside)
   for (const q of [-1, 1]) {
    const xx = q * 0.356, b = 0.714 * side; plank(xx, 0.442, b, 0.404, 0.069, 0.413); for (const p of [-1, 1])
     plank(xx + p * 0.169, 0.454, b + 0.171 * side, 0.046, 0.913, 0.052, oak), plank(xx + p * 0.169, 0.205, b - 0.163 * side, 0.046, 0.42, 0.052, oak);
    if (plank(xx, 0.833, b + 0.171 * side, 0.405, 0.128, 0.062), !lite) for (let d = -1; d <= 1; d++) plank(xx + d * 0.09, 0.626, b + 0.17 * side, 0.033, 0.325, 0.029);
   }
  else { plank(0, 0.429, 0.73 * side, width, 0.095, 0.36, 12091984); for (const q of [-1, 1]) plank(a * q, 0.21, 0.73 * side, 0.114, 0.412, 0.318); }
 }
 const dx = x < 0 ? 0.51 : -0.444;
 box(x + dx, deck + 0.887, z, 0.151, 0.208, 0.107, 9521970), box(x + dx, deck + 1.013, z, 0.12, 0.046, 0.039, 15986393), (!lite || inside) && craft.cup(x - dx, deck + 0.784, z + 0.15);
}
function installHeritageKitchen(T, a) {
 const lite = !!a.lite, k = sportKit(T, a.scene, "Heritage Kitchen"), after = sportKit(T, a.after, "Heritage Kitchen \xB7 monsoon"), light = sportKit(T, a.present ?? a.scene, "Heritage Kitchen \xB7 lights"), { box, beam } = k;
 for (const group of [k.root, after.root, light.root])
  group.position.set(X, 0, Z), group.userData.gradeAnchor = [X, Z];
 const mat = cafeSurfaces(k, lite), craft = cafeCraft(T, k, after, lite), contacts = [], bodies = [], block = (x, z, w, d, kind) => {
  bodies.push({ kind, x: X + x, z: Z + z, w, d }), a.block(X + x, Z + z, w, d, 0);
 }; box(1.316, -0.026, 6.075, 17.982, 0.154, 13.918, 11112568);
 const pot = (x, z, tall = !1) => { const d = tall ? 0.771 : 0.574; block(x, z, d, d, "planter"), contacts.push([x, z, d, d]), craft.potted(x, z, tall); };
 building(k, mat, lite, block), westWall(k, mat, lite), fence(k, -7.55, -1.508, 0.173, block, lite), fence(k, 1.508, 10.206, 0.173, block, lite), fence(k, -7.565, 2.144, 12.869, block, lite, !1);
 for (const side of [-1, 1]) {
  const x = 1.544 * side; block(x, 0.9, 0.118, 1.485, "gate leaf"); for (const h of [0.237, 1.637]) box(x, h, 0.89, 0.058, 0.064, 1.491, iron);
  for (let n = 0; n < 9; n++) box(x, 0.916, 0.21 + n * 0.174, 0.036, 1.426, 0.029, iron);
 }
 roofedTables(k, mat, block, contacts, { x: -4.898, z: 3.622, w: 5.352, d: 6.203, h: 2.883, c: 5478003, post: sun }), roofedTables(k, mat, block, contacts, { x: -2.93, z: 9.807, w: 9.151, d: 5.864, h: 2.808, c: 13788210, post: orange });
 for (const [x, z] of [[-4.93, 2.199], [-4.93, 5.282], [-5.16, 9.71], [-0.725, 9.71]]) tables(k, mat, craft, x, z, !1, block, contacts, lite);
 for (const x of [4.228, 8.342]) for (const z of [2.551, 8.234]) tables(k, mat, craft, x, z, !0, block, contacts, lite);
 for (const [x, z] of [[-1.976, 1.064], [-1.878, 5.873], [1.37, 3.087], [-6.66, 11.712], [1.121, 11.876], [9.523, 1.298]])
  pot(x, z, z > 4);
 block(-1.638, 3.178, 0.707, 0.707, "shade tree"), contacts.push([-1.638, 3.178, 1.23, 1.115]), box(-1.638, 0.227, 3.178, 0.703, 0.371, 0.702, 9790269), box(-1.638, 0.42, 3.178, 0.681, 0.042, 0.68, 5390631), craft.tree(-1.638, 3.178);
 for (const [x, z, w, h, shade] of [[-4.878, 3.675, 4.7, 2.76, 5023104], [-3.135, 9.817, 8.28, 2.73, 15707962], [0.019, 1.974, 4.61, 3.03, 15973701]]) {
  const n = x < 0 ? 3 : 4, dz = x < 0 ? 0.1 : 0.7, pos = (u) => [x + w * (u - 0.5), h - 0.173 * Math.sin(PI * u), z + dz * (u - 0.5)]; for (const p of [pos(0), pos(1)])
   x < 0 ? beam(p, [p[0], h + (x < -4 ? 0.26 : 0.38), p[2]], 0.027, iron) : beam(p, [p[0] < 0 ? -2.273 : 2.206, p[0] < 0 ? 2.816 : 3.136, p[2]], 0.032, iron);
  for (let j = 0; j < n; j++) {
   const a2 = pos(j / n), b = pos((j + 1) / n), c = pos((j + 0.5) / n); beam(a2, c, 0.013, iron), beam(c, b, 0.013, iron), craft.silk(c[0], c[1] - 0.298, c[2], c[1], 0.794, j % 2 ? 5217144 : shade);
  }
 }
 for (const x of [4.167, 6.29, 8.417]) for (const z of [2.434, 5.104, 8.069])
  craft.silk(x, 2.594, z, 3.198, x < 5 ? 0.93 : 1.08);
 for (const x of [3.34, 6.277, 9.186]) for (const z of [3.784, 7.012, 10.262])
  box(x, 3.156, z, 0.674, 0.041, 0.196, cream), light.box(x, 3.123, z, 0.586, 0.026, 0.123, cream, 0, 0, 0, light.glowing);
 for (const z of [4.24, 7.18]) {
  box(5.263, 3.003, z, 0.076, 0.391, 0.076, iron), box(5.263, 2.844, z, 0.273, 0.138, 0.243, ink);
  for (let n = 0; n < 3; n++) { const u = n * PI * 2 / 3 + 0.14 * z; box(5.263 + 0.355 * Math.sin(u), 2.816, z + 0.355 * Math.cos(u), 0.128, 0.036, 0.588, 7099197, u, 0, 0.045); }
 }
 mat.floor("interlocking ochre pavers", !1, -7.67, -0.89, 10.316, 13, 0.054, contacts), mat.floor("dining tile", !0, 2.216, 0.719, 10.21, 12.866, 0.061, contacts);
 for (const x of [3.065, 3.341, 5.052, 7.479, 7.722, 9.412]) craft.vines(x, 3.324, 0.264, 0.78); for (const x of [-7.17, -6.711, -4.976, -3.021, -2.891]) craft.vines(x, 1.373, 12.826, 0.92);
 for (const z of [1.48, 1.788, 3.458, 8.149, 9.28, 10.791]) craft.vines(2.037, 3.308, z, 0.93);
 return craft.end(), k.end(), after.end(), light.end(), { zones: [court, dining].map((o) => ({ ...o, bounds: o.bounds.slice() })), bodies, root: k.root, after: after.root, light: light.root };
}
export { HERITAGE_GATE, installHeritageKitchen };
