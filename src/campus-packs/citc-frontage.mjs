import { PI, S2, mid, putAll } from "./pack-util.mjs";
const white = 0xf5f6f3, alloy = 0xb9c4c7, charcoal = 0x30383d, orange = 0xf16a22;
export function citcFrontage(k) {
 const sp = (x0, x1, y0, y1, z0, z1, c, f) => k.box(-mid(z0, z1), mid(y0, y1), mid(x0, x1), z1 - z0, y1 - y0, x1 - x0, c, 0, f);
 const back = 18.74, edge = 36.18, inner = 32.52, l = -11.5, r = 6.32, pitch = (.96 - l) / 10;
 putAll(sp, [[18.34, back, 5.15, 5.55, l, 2.09, 0x424a50], [18.61, back, 5.15, 5.55, 2.09, r, 0x424a50], [back, inner, 5.15, 5.55, .96, r, white], [28.78, inner, 5.15, 5.55, l, .96, white], [inner, edge, 5.34, 5.55, l, r, white], [back, 25.35, 5.15, 5.55, -15.36, l - .16, white], [edge, 36.36, 5.34, 5.97, l - .16, r + .16, white], [edge, 36.36, 5.28, 5.34, l - .16, r + .16, charcoal], [31.44, 31.84, -1.15, 5.15, 5.89, 6.29, charcoal]]);
 k.block(-6.09, 31.64, .4, .4, "CITC canopy end stile");
 for (let i = 0; i < 10; i++) { const z = l + i * pitch; sp(back, 28.78, 5.15, 5.55, z, z + .095, white); sp(back, 28.78, 5.49, 5.53, z + .095, z + pitch, 0xc3e0e6, "skylight"); }
 for (let j = 0; j <= 8; j++) { const x = back + j * 1.24; for (let i = 0; i < 10; i++) { const z = l + i * pitch; sp(x, x + .08, j % 4 ? 5.4 : 5.15, 5.49, z + .095, z + pitch, j % 4 ? alloy : white); } }
 for (const z of [l - .16, r]) sp(back, edge, 5.34, 5.97, z, z + .16, white), sp(back, edge, 5.28, 5.34, z, z + .16, charcoal);
 for (let i = 1; i < 12; i++) { const x = back + i * (edge - back) / 12; sp(x, x + .017, 5.34, 5.97, r + .16, r + .18, alloy); }
 for (const [u, v] of [[-5.58, 25.1], [14.94, 24.99]]) {
  k.block(u, v, .52, .52, "covered drive column"); const [z0, z1] = u < 0 ? [v + .325, inner] : [back - .02, v - .325];
  putAll(k.box, [[u, .135, v, .52, .27, .52, charcoal], [u, 2.61, v, .46, 4.68, .46, 0x888b89], [u, 5.05, v, .65, .2, .65, alloy], [u, 5.05, mid(z0, z1), .23, .2, z1 - z0, 0x71797c]]);
 }
 for (const u of [-.574, 6.59]) k.block(u, 19.11, .4, .4, "covered entrance pier"), k.box(u, 1.67, 19.11, .4, 3.34, .4, orange);
 for (const u of [-4.26, 1.57, 5.31, 7.74]) { const v = u < 0 ? 22.965 : 29.89; k.box(u, 5.12, v, .315, .06, 1.157, 0xced0ca); k.inLayer("now", () => k.box(u, 5.075, v, .279, .03, 1.061, 0xfff1cf, 0, "lamp")); }
 // entrance detail
 for (const u of [-5.51, -3.48, -1.45, .58, 2.61, 4.64, 6.17]) k.box(u, 5.055, 19.31, .24, .19, 1.14, white), k.box(u, 4.735, 18.89, .24, .45, .3, white);
 const sv = k.a?.support ? 18.591 : 18.57, m = -2.81, sl = 18.46, st = 0x3d4847, sg = 0x83a79c;
 for (const s of S2) for (const p of S2) { const u = 2.927 + s * 2.239 + p * .398; k.box(u, 1.255, sv, .584, .102, .012, charcoal); k.box(u, 1.182, sv, .584, .044, .012, orange); }
 for (let i = -2; i <= 2; i++) { const u = m + i * .58; putAll(k.box, [[u, 1.755, sl + .04, .54, 2.84, .08, 0xb6d9da, 0, "skylight"], [u - .29, 1.755, sl + .06, .04, 2.84, .12, alloy, 0, "metal"], [u, .546, 19.122, .54, .052, .444, sg], [u, .777, 18.929, .54, .41, .058, sg], [u, .484, 19.12, .053, .072, .398, st]]); }
 k.box(m + 1.45, 1.755, sl + .06, .04, 2.84, .12, alloy, 0, "metal"); k.box(m, .414, 19.12, 2.84, .068, .063, st);
 for (const i of [-1, 0, 1]) k.box(m + i * 1.16, .26, 19.12, .06, .24, .064, st), k.box(m + i * 1.16, .12, 19.12, .075, .04, .48, st);
 k.block(m, 18.91, 2.94, .9, "CITC foyer seats");
 // upper bay
 const lf = 19.14, rt = 32.28, sill = 5.82, head = 8.4;
 putAll(sp, [[lf, rt, 5.55, 9.46, -.95, 5.72, white], [lf - .16, rt + .08, 9.46, 9.57, -1.03, 5.97, 0xd9dedd], [lf - .14, lf, sill, head, -.95, 5.72, 0xb4c6c9, "glass"], [lf - .19, lf, head, 9.46, -.95, 5.72, white], [rt, 33.9, 5.55, 9.46, -1.1, 5.55, 0x62676b], [rt, 33.9, 5.55, 6.4, 5.55, 5.78, white], [lf, 28.48, 5.55, sill, 5.72, 5.92, alloy], [lf, 28.48, head, 9.46, 5.72, 5.92, white], [28.48, rt, 5.55, 9.46, 5.72, 5.85, white]]);
 for (let i = 0; i < 9; i++) { const z = -.94 + i * .82; sp(lf - .19, lf - .14, sill, head, z, z + .04, alloy, "metal"); }
 for (let i = 0; i <= 15; i++) {
  const x = lf + i * .62; sp(x, x + .04, sill, head, 5.72, 5.94, alloy, "metal");
  if (i < 15) sp(x + .04, x + .62, sill, 6.46, 5.72, 5.84, 0x738d87, "glass"), sp(x + .04, x + .62, 6.46, 6.5, 5.72, 5.94, alloy, "metal"), sp(x + .04, x + .62, 6.5, head, 5.72, 5.84, [0xa9bfc2, 0xb3c8c7, 0xb4c9d0, 0x9db3b6][i % 4], "glass");
 }
 for (let i = 0; i < 25; i++) { const y = 5.6 + i * .156; sp(28.48, rt, y, y + .028, 5.85, 5.9, 0xd2d8da); y > head && sp(lf, 28.48, y, y + .028, 5.92, 5.94, 0xe1e5e5); }
 k.label("cyber", -5.98, 8.93, 23.81, 8.05, .57, -PI / 2);
 // pavilion
 const x0 = 19.12, x1 = 24.64, z0 = 11.58, z1 = 14.12, mx = mid(x0, x1), mz = mid(z0, z1);
 putAll(sp, [[x0, x1, -1.2, .31, z0, z1, 0x50585b], [x0, x1, .31, 2.98, z0, z1, 0x273a41, "glass"], [x0 - .24, x1 + .24, 2.98, 4.94, z0 - .24, z1 + .24, 0x292f34], [x0 - .26, x1 + .26, 4.94, 5.04, z0 - .26, z1 + .26, 0x616970, "metal"], [x0 - .24, x1 + .24, 3.81, 5.04, 6.48, z0 - .26, charcoal], [x0 - .24, x1 + .24, 3.81, 4.94, z0 - .26, z0 - .24, charcoal], [x0 - .26, x1 + .26, 5.04, 5.15, 6.32, z1 + .26, 0x626a6c, "metal"]]);
 k.block(-mz, mx, z1 - z0 + .12, x1 - x0 + .12, "CITC corner pavilion");
 for (const s of S2) {
  const x = s > 0 ? x1 : x0 - .06, z = s > 0 ? z1 : z0 - .06;
  for (let i = -2; i <= 2; i++) sp(mx + i * 1.365 - .03, mx + i * 1.365 + .03, .31, 2.98, z, z + .06, charcoal), sp(x, x + .06, .31, 2.98, mz + i * .62 - .03, mz + i * .62 + .03, charcoal);
  sp(x0, x1, 2.43, 2.49, z + (s > 0 ? .06 : -.03), z + (s > 0 ? .09 : 0), charcoal); sp(x + (s > 0 ? .06 : -.03), x + (s > 0 ? .09 : 0), 2.43, 2.49, z0, z1, charcoal);
 }
 k.inLayer("now", () => { for (const x of [mx - 1, mx + 1]) sp(x - .33, x + .33, 2.96, 2.98, z1 + .12, z1 + .18, 0xffe2b5, "lamp"); });
 for (const z of [z0 + .13, z1 - .25]) k.vine(-z, 5.1, x1 + .31, 1.32);
}
