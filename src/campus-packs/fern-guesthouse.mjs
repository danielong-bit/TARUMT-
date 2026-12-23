import { sportKit } from "../sports-kit.mjs";
import { campusProfile } from "../campus-height.mjs";
import { materialPrng } from "../campus-materials.mjs";
const wall = 14795170, light = 15984845, frame = 4602934, drip = 16380900, steel = 7370872, slab = 9339766, leaf = 3500363, rust = 12283988, clay = 9654851, turn = Math.PI;
function apron(T, a, b, width, depth) {
 const [x, z] = b.point(0, 0), W = width + 0.53, D = depth + 0.84, H = 0.104, cy = 0.025, deck = a.box(x, cy, z, W, H, D, a.mat("Infill slab", "#aaa49b"), turn); if (!deck?.isMesh) return;
 deck.name = "Fernhouse \xB7 graded apron"; const g = new T.BoxGeometry(1, 1, 1, Math.ceil(W * 2.5), 1, Math.ceil(D * 2.5)), p = g.attributes.position;
 for (let i = 0; i < p.count; i++) { const h = campusProfile(...b.point(p.getX(i) * W, p.getZ(i) * D)); p.setY(i, p.getY(i) + (h + 0.037 - (cy + H * 0.5)) / H); }
 g.computeVertexNormals(), g.computeBoundingSphere(), g.computeBoundingBox(), deck.geometry = g, deck.userData.leaveUnchanged = !0;
}
function surfaces(k, lite) {
 const rand = materialPrng(194477), brick = k.map("sienna spandrels", (g, w, h) => {
  g.fillStyle = "#dabba0", g.fillRect(0, 0, w, h); const W = w / 10, D = h / 12; for (let j = 0; j < 12; j++) for (let i = -1; i < 10; i++) {
   const x = i * W + j % 2 * W / 2, value = rand();
   g.fillStyle = "rgb(" + [161 + value * 44, 91 + value * 33, 72 + value * 24].map(Math.round).join(",") + ")", g.fillRect(x + 0.53, j * D + 0.41, W - 0.91, D - 0.69), g.fillStyle = "#fff2d530", g.fillRect(x + 0.58, j * D + 0.57, W - 0.98, 0.92);
  }
  for (let n = 0; n < 2304; n++)
   g.fillStyle = n % 2 ? "#45241413" : "#eeecd01d", g.fillRect(w * rand(), h * rand(), 0.6 + rand(), 1);
 }, lite ? 126 : 232, lite ? 94 : 164), shade = k.map("opaque curtained glass", (g, w, h) => {
  let x = 0; for (; x < w; ) {
   const d = 4 + rand() * 10, v = rand() * 15, grad = g.createLinearGradient(x, 0, x + d, 0);
   for (const [u, l] of [[0, 133], [0.18, 169], [0.52, 211], [0.73, 192], [1, 125]]) { const b = Math.floor(l + v); grad.addColorStop(u, "rgb(" + [b - 4, b, b + 3] + ")"); }
   g.fillStyle = grad, g.fillRect(x, 0, d + 1, h), x += d;
  }
  const sky = g.createLinearGradient(0, 0, w * 0.27, h);
  sky.addColorStop(0, "#dde9edbc"), sky.addColorStop(0.48, "#a8b7af35"), sky.addColorStop(1, "#2437309b"), g.fillStyle = sky, g.fillRect(0, 0, w, h);
 }, 144, 96, { roughness: 0.47, metalness: 0.08, emissive: 1054739, emissiveIntensity: 0.47 }), tiles = k.map("clay roof ridges", (g, w, h) => {
  const step = w / 24; for (let i = 0; i < 24; i++) {
   const x = i * step, grad = g.createLinearGradient(x, 0, x + step, 0);
   for (const [u, c] of [[0, "#60352d"], [0.22, "#7d4536"], [0.47, "#ab6951"], [0.71, "#9a5a4c"], [1, "#572f28"]]) grad.addColorStop(u, c); g.fillStyle = grad, g.fillRect(x, 0, step + 1, h);
  }
  for (let j = 0; j < 9; j++)
   g.fillStyle = "#48262270", g.fillRect(0, j * h / 9, w, 1.1);
 }, 192, 96); for (const mat of [brick, shade, tiles]) mat.userData.sportShadow = !0; return { brick, shade, tiles };
}
function raisedLetters(T, k, left, top, d) {
 const { box, beam } = k, y = top + 0.96, z = d / 2 - 0.67; for (let j = -2; j <= 2; j++) box(left + j * 0.719, y, z - 0.068, 0.033, 1.91, 0.051, steel);
 for (const dy of [-0.835, -0.148, 0.834]) box(left, y + dy, z - 0.062, 2.9, 0.029, 0.044, steel);
 for (const j of [-1, 1]) beam([left + 1.328 * j, top + 0.15, z - 1.05], [left + 1.328 * j, top + 1.681, z - 0.066], 0.042, steel); // In the official front elevation the fern is an arch with tapered, swept
 // leaflets. Its spine starts above the F and drops toward the right; it is
 // not the straight diagonal comb of the earlier sign.
 const spine=t=>[left-.91+1.84*t,y+.35+.25*Math.sin(Math.PI*t)-.28*t,z];
 for (let i=0;i<16;i++) {
  const t=i/16, next=(i+1)/16, start=spine(t), end=spine(next);
  beam(start,end,.028,leaf);
  const length=.04+.21*Math.pow(Math.sin(Math.PI*(t+.03)),.67);
  for(const side of [-1,1]) {
   const mid=[start[0]+.055,start[1]+side*length*.62,z+.008];
   const tip=[start[0]+.14,start[1]+side*length,z+.009];
   beam(start,mid,.044,leaf);beam(mid,tip,.027,leaf);
  }
 }
 const m = k.map("roofline type", (g, w, h) => {
  g.textAlign = "center", g.textBaseline = "middle", g.font = "italic 100px Georgia, 'Times New Roman', serif";
  // The real uppercase letters have dark-green faces, a pale bevel and open sky behind them.
  g.lineJoin="round", g.lineWidth=3.4, g.strokeStyle="#d7d5b0", g.strokeText("FERNHOUSE",w/2,h*.52,w*.965);
  g.fillStyle="#2b5438",g.fillText("FERNHOUSE",w/2,h*.52,w*.965);
 }, 718, 136, { side: T.FrontSide, transparent: !1, alphaTest: 0.49, roughness: 0.71, emissive: 1060121, emissiveIntensity: 0.29 }); typeof document > "u" && (m.visible = !1);
 const x = left - 1.388, X = left + 1.388; k.quad([x, y - 0.721, z], [X, y - 0.721, z], [X, y - 0.126, z], [x, y - 0.126, z], 16777215, m);
}
function installFernExterior(T, a, b, { width: w, depth: d, tall }) {
 const [x, z] = b.point(0, 0), name = tall ? "Fernhouse \xB7 Block Z" : "Fernhouse \xB7 lower return", k = sportKit(T, a.scene, name), { box } = k;
 k.root.position.set(x, 0, z), k.root.rotation.y = turn, k.root.userData.gradeAnchor = [x, z], apron(T, a, b, w, d), b.block(0, 0, w, d); const ref = campusProfile(x, z); let low = 0, high = 0;
 for (let i = -6; i <= 6; i++) for (let j = -4; j <= 4; j++) { const y = campusProfile(...b.point(w * i / 12, d * j / 8)) - ref; low = Math.min(low, y), high = Math.max(high, y); }
 const base = low - 0.213, datum = high - 0.38, roof = datum + (tall ? 6.31 : 3.42), { brick, shade, tiles } = surfaces(k, a.lite), white = typeof document > "u" ? rust : 16777215, lift = (h, z0, w0, d0, tone) => box(0, (h + base) * 0.5, z0, w0, h - base, d0, tone);
 lift(datum - 0.13, 0, w + 0.074, d + 0.08, slab), lift(datum + 2.99, 0, w + 0.011, d + 0.012, wall), tall && box(0, datum + 4.612, 0, w, 3.25, d, light);
 const span = tall ? 3.409 : 0, left = -w / 2 + span / 2, cap = roof + 1.373;
 tall && (box(left, (cap + base) * 0.5, 0, span, cap - base, d + 0.106, wall), box(left, cap + 0.064, 0, span + 0.439, 0.2, d + 0.496, drip), box(left, cap - 0.124, 0, span + 0.354, 0.134, d + 0.387, wall), raisedLetters(T, k, left, cap + 0.178, d));
 function window(x2, y, z2, angle, width, h, c) {
  const C = Math.cos(angle), S = Math.sin(angle), panel = (dx, dy, dz, W, H, D, col, m) => box(x2 + dx * C + dz * S, y + dy, z2 + dz * C - dx * S, W, H, D, col, angle, 0, 0, m);
  panel(0, 0, 0.036, width, h, 0.072, frame), panel(0, 0, 0.077, width - 0.095, h - 0.095, 0.033, c, shade), panel(0, h * 0.279, 0.114, width - 0.07, 0.052, 0.052, frame);
  for (let j = -1; j <= 1; j++) panel(j * width * 0.242, 0, 0.113, 0.04, h - 0.046, 0.034, frame); if (panel(0, -h * 0.5 - 0.027, 0.065, width + 0.076, 0.06, 0.188, wall), !a.lite) {
   panel(0, h * 0.5 + 0.054, 0.074, width + 0.123, 0.078, 0.172, light); for (const s of [-1, 1]) panel(s * (width * 0.5 + 0.036), 0, 0.055, 0.075, h + 0.116, 0.123, wall);
  }
 }
 // CPE front and three-quarter photographs both show two twin lights with
 // a wide cream pier, bronze joinery and a separate transom. Keep the
 // opaque curtain backing; this is the guesthouse exterior, not an entry.
 function towerFront(y, cy) {
  const z=d/2, W=span-.317, H=2.205, pier=.196, reveal=.069;
  const lightW=(W-pier)/2;
  for(const side of [-1,1]){
   const px=left+side*(lightW+pier)/2;
   box(px,y,z+.069,lightW,H,.086,0x8e7960);
   box(px,y,z+.121,lightW-2*reveal,H-2*reveal,.03,cy,0,0,0,shade);
   box(px,y,z+.151,.042,H-.08,.035,0xa79370);
   box(px,y+H*.26,z+.152,lightW-.054,.058,.035,0x9b896c);
  }
  box(left,y,z+.136,pier,H+.083,.133,0xe4dac2);
  box(left,y+H/2+.041,z+.114,W+.093,.075,.224,0xefe4cd);
  box(left,y-H/2-.039,z+.115,W+.102,.075,.244,0xd5c8ac);
 }
 for (const side of [-1, 1]) {
  const angle = side > 0 ? 0 : turn, z0 = d / 2 * side; if (tall) {
   box(left, roof + 0.591, z0 + 0.07 * side, span - 0.327, 1.082, 0.063, white, 0, 0, 0, brick), box(left, roof + 0.591, z0 + 0.111 * side, 0.083, 1.174, 0.084, wall);
   for (const y of [datum + 1.61, datum + 4.67]) { if(side>0)towerFront(y,y>datum+3?0xd9d1b8:0xc1bab0); else window(left, y, z0 + 0.061 * side, angle, span - 0.311, 2.241, 7967129); } box(left, datum + 3.128, z0 + 0.086 * side, span + 0.04, 0.164, 0.118, wall);
  }
  const count = tall ? 4 : 3, unit = (w - span - 0.215) / count; for (let i = 0; i < count; i++) {
   const x2 = -w / 2 + span + 0.107 + (i + 0.5) * unit; for (let j = 0; j < (tall ? 2 : 1); j++) {
    const y = datum + 1.767 + 3.01 * j, tone = [13809843, 11120569, 9746596, 12104642][(i + 3 * j) % 4];
    window(x2, y, z0, angle, unit - 0.272, 1.527, tone), box(x2, y - 1.114, z0 + 0.036 * side, unit - 0.242, 0.6, 0.075, white, 0, 0, 0, brick);
   }
   i !== 0 && box(x2 - unit / 2, (roof + base) * 0.5, z0 + 0.051 * side, 0.122, roof - base, 0.148, light);
  }
  const rx = span * 0.5, run = w - span + 0.251; box(rx, roof - 0.06, z0 + 0.163 * side, run, 0.232, 0.479, drip);
  for (const xx of [-w / 2 + 0.048, w / 2 - 0.048]) box(xx, (roof + base) * 0.5, z0 + 0.09 * side, 0.115, roof - base, 0.121, wall);
 }
 for (const side of [-1, 1]) {
  const sideX = (w / 2 + 9e-3) * side; for (const y of tall ? [datum + 1.63, datum + 4.689] : [datum + 1.63])
   for (const zz of [-1.315, 1.315]) window(sideX, y, zz, side * turn / 2, 1.976, 1.652, 9940667);
  tall && side < 0 && box(sideX - 0.042, roof + 0.587, 0, 0.084, 1.082, d - 0.42, white, 0, 0, 0, brick);
 }
 const pitch = 0.227, spanRoof = d / 2 + 0.36; for (const side of [-1, 1]) {
  const y = roof + Math.tan(pitch) * spanRoof * 0.5;
  box(span * 0.5, y, spanRoof * 0.5 * side, w - span + 0.379, 0.133, spanRoof / Math.cos(pitch), typeof document > "u" ? clay : 16777215, 0, 0, side * pitch, tiles), box(span * 0.5, roof - 0.014, side * spanRoof, w - span + 0.469, 0.172, 0.124, drip);
 }
 return box(span * 0.5, roof + Math.tan(pitch) * spanRoof + 0.041, 0, w - span + 0.43, 0.131, 0.18, clay), tall && k.sign(w / 2 + 0.118, datum + 3.247, 0, 2.204, 0.51, Math.PI / 2, "BLOCK Z", "", { bare: !0, bg: "#3c5b52", ink: "#faf3d5" }), k.end(), { root: k.root, low, high, datum };
}
export { installFernExterior };
