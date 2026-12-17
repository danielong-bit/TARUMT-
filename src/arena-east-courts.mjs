import { sportKit } from "./sports-kit.mjs";
function installArenaEastCourts(T, a, map) {
 const [u, v] = map(841, 662), [x, z] = map(882, 664), K = sportKit(T, a.scene, "Arena east \xB7 courts"), { box, quad, beam, sign, root } = K, anchor = [46.91, 12.84];
 root.userData.gradeAnchor = anchor;
 const stop = (x2, z2, w, d, maxY) => a.block(x2, z2, w, d, 0, { minY: 0.02, maxY, gradeAnchor: anchor }), steel = 6519168, cream = 14868949, red = 11943986, white = 16774620, paint = K.map("acrylic", (g, W, H) => {
  g.scale(W / 28, H / 24), g.lineWidth = 0.073, g.strokeStyle = "#faf9e7", g.fillStyle = "#3869a2", g.fillRect(0, 0, 13, 24), g.fillStyle = "#437db8", g.fillRect(1.43, 2.03, 9.14, 19.94), g.fillStyle = "#213e6a", g.fillRect(1.43, 8.82, 9.14, 6.36), g.strokeRect(1.43, 2.03, 9.14, 19.94), g.strokeRect(1.43, 8.82, 9.14, 6.36), g.beginPath(), g.moveTo(6, 2.03), g.lineTo(6, 8.82), g.moveTo(6, 15.18), g.lineTo(6, 21.97), g.stroke(), g.fillStyle = "#397eb0", g.fillRect(13, 0, 15, 24), g.translate(21, 12), g.fillStyle = "#ddad49";
  for (const s of [-1, 1])
   g.save(), g.scale(1, s), g.beginPath(), g.arc(0, 10.1, 3.67, Math.PI, Math.PI * 2), g.fill(), g.stroke(), g.restore();
  g.strokeRect(-6.1, -10.1, 12.2, 20.2), g.beginPath(), g.arc(0, 0, 1.63, 0, Math.PI * 2), g.moveTo(-6.1, 0), g.lineTo(6.1, 0), g.stroke();
 }, a.lite ? 560 : 896, a.lite ? 480 : 768); box(46.91, -0.011, 12.67, 28.24, 0.092, 25.48, 12105642); const plate = (x2, z2, w, d, offset, tint) => {
  quad(
   [x2 - w / 2, 0.049, z2 + d / 2], [x2 + w / 2, 0.049, z2 + d / 2], [x2 + w / 2, 0.049, z2 - d / 2], [x2 - w / 2, 0.049, z2 - d / 2], paint.map ? 16777215 : tint, paint,
   [offset / 28, 0, (offset + w) / 28, 0, (offset + w) / 28, 1, offset / 28, 1]
  );
 }; plate(u, v, 12, 24, 0, 4951939), plate(x, z, 14, 23, 14, 3767984);
 const net = K.map("sports net", (g, W, H) => { g.fillStyle = "#304648"; for (let i = 0; i < 16; i++) g.fillRect(i * 4, 0, 1, W), g.fillRect(0, i * 4, H, 1); }, 64, 64, { alphaTest: 0.25 });
 function screen(cx, cz, dx, dz, h, repeat, tint = 16777215) {
  quad([cx - dx, 0.065, cz - dz], [cx + dx, 0.065, cz + dz], [cx + dx, h, cz + dz], [cx - dx, h, cz - dz], tint, net, [0, 0, repeat, 0, repeat, 1, 0, 1]);
 }
 screen(u, v, 5.04, 0, 1.17, 9, 7439008), box(u, 1.18, v, 10.08, 0.041, 0.039, white); for (const s of [-1, 1]) box(u + s * 5.04, 0.658, v, 0.097, 1.228, 0.097, steel);
 stop(u, v, 10.19, 0.104, 1.28), sign(u, 0.713, v + 0.045, 2.45, 0.385, 0, "PICKLEBALL", "", { bare: !0, bg: "#245656" }), box(x, 5.586, z, 14.47, 0.189, 23.48, cream), box(x, 5.723, z, 14.58, 0.11, 23.56, 15265005);
 for (const s of [-1, 1]) {
  const side = x + s * 6.78; for (let j = -2; j <= 2; j++) {
   const p = z + j * 5.58;
   box(side, 2.776, p, 0.23, 5.476, 0.234, cream), box(side, 0.278, p, 0.315, 0.457, 0.315, 9476238), stop(side, p, 0.315, 0.315, 5.533), beam([side, 4.63, p], [side - s * 1.03, 5.326, p], 0.107, steel), s === 1 && box(x, 5.349, p, 13.65, 0.293, 0.135, steel);
  }
  const end = z + s * 11.324; for (let j = 0; j < 9; j++) box(x, 2.63 + j * 0.301, end, 13.89, 0.204, 0.153, 7636105, 0, 0, 0.28); box(x, 5.354, end, 14.27, 0.287, 0.224, cream);
  for (const y of [2.51, 5.352]) box(side, y, z, 0.137, 0.124, 22.786, steel); if (!a.lite) for (let i = 0; i < 8; i++) box(side, 2.819 + i * 0.315, z, 0.098, 0.182, 22.694, 11188662);
  const mouth = z + s * 10.1 * 23 / 24, back = mouth + s * 0.844; for (const q of [-1, 1]) {
   const px = x + q * 1.527; for (let i = 0; i < 6; i++) box(px, 0.204 + i * 0.308, mouth, 0.091, 0.308, 0.091, i % 2 ? white : red);
   beam([px, 1.884, mouth], [px, 1.73, back], 0.071, white), box(px, 0.889, back, 0.055, 1.693, 0.055, white), screen(px, (mouth + back) / 2, 0, 0.422, 1.719, 1);
  }
  for (let i = 0; i < 9; i++) box(x + (i - 4) * 0.35, 1.923, mouth, 0.35, 0.093, 0.093, i % 2 ? white : red);
  box(x, 1.729, back, 3.099, 0.065, 0.07, white), screen(x, back, 1.527, 0, 1.722, 3), stop(x, (mouth + back) / 2, 3.15, 0.942, 1.975);
 }
 return sign(x, 3.414, z + 11.47, 5.85, 0.539, 0, "FUTSAL / NETBALL", "", { bare: !0, bg: "#284b5b" }), K.end();
}
export { installArenaEastCourts };
