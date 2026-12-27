import { campusProfile } from "../campus-height.mjs";
import { HOUSING } from "./infill-surround.mjs";
import { PI, S2, mid, local2, putAll, geoCache, makeGeo, makeCanvasTex, instancer } from "./pack-util.mjs";
const HOSTEL_ZONE_ID = "student-hostel", HOSTEL_DISPLAY_NAME = "TAR UMT Hostel \xB7 Gate 5", HOSTEL_MAP = (x, y) => [(x - 725) * .34, (y - 625) * .34];
const HOSTEL_ENTRY = Object.freeze({ gate5Portal: Object.freeze([196.49, -130]), courtyard: Object.freeze([255.6, -104.5]), southMonument: Object.freeze([230.5, -83.5]), bikeShelter: Object.freeze([262.2, -119.8]), parcelKiosk: Object.freeze([249.2, -122.05]) });
const HOSTEL_BOUNDS = Object.freeze([192, -140, 316, -78]);
function buildSignMesh(T, plaques) {
 const p = [], uv = [], idx = [];
 plaques.forEach(({ x, y, z, w, h, yaw, cell }, i) => {
  const cx = cell % 2 * .5, cy = (cell >> 1) * .5, u0 = cx + .008, u1 = cx + .492, v0 = 1 - (cy + .492), v1 = 1 - (cy + .008), cs = Math.cos(yaw), sn = Math.sin(yaw);
  for (const [dx, dy, u, v] of [[-.5, -.5, u0, v0], [.5, -.5, u1, v0], [.5, .5, u1, v1], [-.5, .5, u0, v1]]) p.push(x + cs * w * dx, y + h * dy, z - sn * w * dx), uv.push(u, v);
  const b = i * 4; idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
 });
 const tex = makeCanvasTex(T, 1024, 512, (ctx) => {
  [["HOSTEL", "#1b3556", "#c0392b", 4.9 / .58], ["TAR UMT HOSTEL", "#1b3556", "#c0392b", 2.1 / 1.26], ["COURTYARD", "#2b4250", "#b8553b", 3.55 / .42], ["PARCELS", "#2b4250", "#b8553b", 2.35 / .3]].forEach(([t, bg, ac, wa], i) => {
   const x0 = i % 2 * 512, y0 = (i >> 1) * 256, sx = 2 / wa;
   ctx.fillStyle = bg; ctx.fillRect(x0, y0, 512, 256); ctx.fillStyle = ac; ctx.fillRect(x0, y0 + 224, 512, 32);
   ctx.fillStyle = "#f4f1ea"; ctx.fillRect(x0 + 28, y0 + 24, 456, 3); ctx.textAlign = "center"; ctx.textBaseline = "middle";
   ctx.save(); ctx.translate(x0 + 256, y0 + 124); ctx.scale(sx, 1); ctx.font = "700 " + (wa > 4 ? 132 : 52) + "px Arial, sans-serif"; ctx.fillText(t, 0, 0, Math.round(456 / sx)); ctx.restore();
  });
 }, { aniso: 4 });
 const m = new T.Mesh(makeGeo(T, { p, uv, idx, sphere: !1 }), new T.MeshStandardMaterial({ name: "Hostel / signage atlas", color: tex ? "#ffffff" : "#1b3556", ...(tex ? { map: tex } : {}), roughness: .72 }));
 return m.name = "Campus / student hostel signage", m.receiveShadow = m.frustumCulled = m.userData.leaveUnchanged = !0, m.matrixAutoUpdate = !1, m.updateMatrix(), m;
}
export function installStudentHostel(T, a, context = {}) {
 const map = context.map ?? HOSTEL_MAP, lite = !!a.lite, grade = typeof context.grade == "function" ? context.grade : campusProfile, gc = geoCache(T), inst = instancer(T);
 const boxes = [], hips = [], cyls = [], leaves = [], plaques = [];
 const push = (b, x, y, z, w, h, d, hex, yaw = 0, rx = 0, rz = 0) => b.push([inst.compose(x, y, z, w, h, d, yaw, rx, rz), inst.col(hex)]);
 const B = (...r) => push(boxes, ...r), H = (...r) => push(hips, ...r), C = (...r) => push(cyls, ...r), L = (...r) => push(leaves, ...r);
 const dbl = (cx, y, cz, w, h, dOff, yaw, cell) => { const sn = Math.sin(yaw), cs = Math.cos(yaw); plaques.push({ x: cx + sn * dOff, y, z: cz + cs * dOff, w, h, yaw, cell }, { x: cx - sn * dOff, y, z: cz - cs * dOff, w, h, yaw: yaw + PI, cell }); };
 const cream = "#e4ddd0", concrete = "#cbc4b8", plinth = "#a8a298", navy = "#243b4d", steel = "#3b454b", terra = "#a34e3f", roofTile = "#8f4a3c", roofSlate = "#5c676c", teak = "#845439", ochre = "#e4c96a", vent = "#bfc4c2", lampGlow = "#f7eccb", greens = ["#4c6f3d", "#5c7f47", "#3f5f35", "#698a4f"];
 // 1. Gate 5 portal arch
 {
  const [gx, gz] = HOSTEL_ENTRY.gate5Portal, yaw = .049, pt = local2(gx, gz, yaw), yDeck = Math.max(grade(...pt(-2.4, 0)), grade(...pt(2.4, 0)), grade(gx, gz)), headY = yDeck + 4.56;
  for (const s of S2) {
   const [px, pz] = pt(s * 2.4, 0), st = yDeck + .95, sb = Math.min(grade(px, pz), yDeck) - 1.1;
   putAll(B, [[px, mid(st, sb), pz, .72, st - sb, .72, plinth, yaw], [px, yDeck + 2.65, pz, .58, 3.4, .58, cream, yaw], [px, yDeck + 3.9, pz, .66, .24, .66, terra, yaw]]);
   a.block(px, pz, .72, .72, yaw);
   const [tx, tz] = pt(s * 3.85, .2), ty = grade(tx, tz);
   C(tx, ty + .8, tz, .24, 1.9, .24, teak); L(tx, ty + 2.25, tz, 2.35, 1.9, 2.25, greens[s > 0 ? 0 : 1], s * .9);
   if (!lite) L(tx + s * .45, ty + 2.65, tz - .3, 1.65, 1.45, 1.6, greens[2], 1.7);
  }
  putAll(B, [[gx, headY, gz, 5.75, .68, .62, navy, yaw], [gx, headY + .38, gz, 5.95, .14, .88, concrete, yaw], [gx, headY - .35, gz, 5.55, .09, .54, terra, yaw]]);
  H(gx, headY + .44, gz, 6.2, .86, 1.32, roofTile, yaw); dbl(gx, headY, gz, 4.9, .58, .325, yaw, 0);
 }
 // 2. South monument
 {
  const [mx, mz] = HOSTEL_ENTRY.southMonument, yaw = -.35, my = grade(mx, mz), pt = local2(mx, mz, yaw);
  putAll(B, [[mx, my - .35, mz, 2.75, 1.05, .92, plinth, yaw], [mx, my + .22, mz, 2.55, .16, .78, concrete, yaw], [mx, my + 1.46, mz, 2.32, 2.35, .48, cream, yaw], [mx, my + 2.72, mz, 2.52, .18, .68, navy, yaw], [mx, my + .46, mz, 2.38, .24, .54, terra, yaw]]);
  H(mx, my + 2.8, mz, 2.68, .36, .84, roofTile, yaw);
  for (const s of S2) { const [fx, fz] = pt(s * 1.24, 0); B(fx, my + 1.45, fz, .14, 2.42, .62, ochre, yaw); }
  dbl(mx, my + 1.56, mz, 2.1, 1.26, .255, yaw, 1); a.block(mx, mz, 2.75, .92, yaw);
  const [tx, tz] = pt(2.25, -.45), ty = grade(tx, tz); C(tx, ty + .75, tz, .2, 1.7, .2, teak); L(tx, ty + 2.05, tz, 2.1, 1.65, 2, greens[1], .5);
 }
 // 3. Courtyard plaza + 4. Pavilion
 {
  const [cx, cz] = HOSTEL_ENTRY.courtyard, rows = lite ? 3 : 6, pY = grade(cx, cz);
  for (let i = 0; i < rows; i++) { const z = -122.2 + (i + .5) * (31.6 / rows); B(cx, grade(cx, z) - .14, z, 5.2, .34, 31.6 / rows - .18, concrete); }
  for (const s of S2) {
   const wx = cx + s * 5.2; B(wx, grade(wx, cz) - .14, cz, 5.4, .34, 2.8, concrete);
   if (!lite) for (const zo of [-10.8, 10.6]) B(cx + s * 2.82, grade(cx + s * 2.82, cz + zo) + .04, cz + zo, .22, .18, 6.4, plinth);
  }
  putAll(B, [[cx, pY - .24, cz, 7.8, .68, 5.8, plinth], [cx, pY + .12, cz, 7.9, .08, 5.9, concrete], [cx, pY + 3.46, cz, 7.75, .28, 5.75, navy], [cx, pY + 3.63, cz, 8.2, .12, 6.2, concrete]]);
  H(cx, pY + 3.68, cz, 8.9, 1.48, 6.9, roofTile); dbl(cx, pY + 3.46, cz, 3.55, .42, 2.89, 0, 2);
  if (!lite) for (let i = -2; i <= 2; i++) B(cx + i * 1.45, pY + 3.38, cz, .09, .14, 5.2, steel);
  for (const sx of S2) for (const sz of S2) {
   const x = cx + sx * 3.42, z = cz + sz * 2.42, bot = Math.min(grade(x, z), pY) - .5;
   B(x, mid(pY + .38, bot), z, .52, pY + .38 - bot, .52, terra); B(x, pY + 1.85, z, .28, 3, .28, cream); C(x, pY + 3.36, z, .38, .14, .38, steel); a.block(x, z, .52, .52);
  }
  for (const s of S2) {
   const tx = cx + s * 2.05; B(tx, pY + .84, cz, 1.38, .09, 1.86, teak);
   for (const lz of [-.72, .72]) B(tx, pY + .47, cz + lz, .16, .68, .16, steel);
   for (const bx of [-.62, .62]) { B(tx + bx, pY + .56, cz, .34, .08, 1.66, teak); if (!lite) for (const lz of [-.64, .64]) B(tx + bx, pY + .34, cz + lz, .12, .42, .12, steel); }
   a.block(tx, cz, 1.56, 1.9);
  }
 }
 // 5. Parcel kiosk & bicycle shelter
 for (const [kind, [x, z]] of [[0, HOSTEL_ENTRY.parcelKiosk], [1, HOSTEL_ENTRY.bikeShelter]]) {
  const y = grade(x, z), top = kind ? 2.44 : 2.48;
  B(x, y - .25, z, 3, .7, 2, plinth); B(x, y + top, z, 3.24, kind ? .2 : .22, 2.26, navy); H(x, y + top + .1, z, 3.56, .52, 2.6, roofSlate);
  for (const sx of S2) for (const sz of S2) B(x + sx * 1.3, y + (kind ? 1.22 : 1.25), z + (kind ? sz * .78 : sz > 0 ? .78 : -.68), kind ? .16 : .18, kind ? 2.3 : 2.36, kind ? .16 : .18, steel);
  if (!kind) { B(x, y + 1.25, z - .74, 2.82, 2.32, .28, cream); for (let j = 0; j < 3; j++) B(x - .8 + j * .8, y + 1.22, z - .52, .68, 1.35, .22, j === 1 ? terra : navy); }
  else { const n = lite ? 3 : 5; for (let j = 0; j < n; j++) C(x - 1 + (n === 1 ? 0 : j * 2 / (n - 1)), y + .52, z, .08, .78, .62, steel, PI / 2, PI / 2); }
  plaques.push({ x, y: y + top, z: z + 1.145, w: 2.35, h: .3, yaw: 0, cell: 3 }); a.block(x, z, 3, 2);
 }
 // 6. Planters, 7. Bollards, 8. Rooftop vents
 [[250.6, -96.5], [260.6, -96.5], [250.6, -112.5], [260.6, -112.5]].forEach(([x, z], i) => {
  const y = grade(x, z); putAll(B, [[x, y + .08, z, 1.82, .86, 1.82, plinth], [x, y + .54, z, 1.98, .12, 1.98, cream], [x, y + .5, z, 1.48, .12, 1.48, "#564938"]]);
  L(x, y + 1.05, z, 1.38, .92, 1.38, greens[i % 4], i * .7);
  if (!lite) C(x, y + 1.68, z, .16, 1.45, .16, teak), L(x, y + 2.52, z, 2.05, 1.35, 1.95, greens[(i + 1) % 4], i * 1.1);
  a.block(x, z, 1.86, 1.86);
 });
 for (const [x, z] of lite ? [[199.4, -122.4], [220.4, -121.4], [252.2, -117], [259, -91.5]] : [[199.4, -122.4], [208.5, -122], [218.5, -121.5], [221.4, -108], [221.6, -93], [252.2, -117], [259, -117], [252.2, -92], [259, -92], [233.6, -84.2]]) {
  const y = grade(x, z); putAll(C, [[x, y + .44, z, .16, .96, .16, steel], [x, y + .96, z, .2, .14, .2, lampGlow], [x, y + 1.06, z, .26, .06, .26, navy]]);
 }
 if (!lite) HOUSING.forEach(([mx, my], i) => {
  const [x, z] = map(mx, my), ry = grade(x, z) + 15.96;
  for (const dx of [-1.9, 1.9]) B(x + dx, ry + .18, z, .88, .36, .62, vent), C(x + dx, ry + .44, z, .42, .16, .42, i % 2 ? roofSlate : concrete);
 });
 const M = (n, p) => new T.MeshStandardMaterial({ name: "Hostel / " + n, ...p }), opt = { frozen: !0, unchanged: !0 };
 const meshes = [
  inst.emit(a.scene, gc.box, M("concrete and trim", { roughness: .84, metalness: .05 }), boxes, { ...opt, name: "Campus / student hostel masonry" }),
  inst.emit(a.scene, gc.hip, M("terracotta roofs", { roughness: .88, metalness: .03 }), hips, { ...opt, name: "Campus / student hostel roofs" }),
  inst.emit(a.scene, gc.cyl(10), M("metalwork and vents", { roughness: .56, metalness: .32 }), cyls, { ...opt, name: "Campus / student hostel fixtures", cast: !1 }),
  inst.emit(a.scene, gc.dodec(.5, 0), M("courtyard foliage", { roughness: .9, flatShading: !0 }), leaves, { ...opt, name: "Campus / student hostel foliage" }),
 ].filter(Boolean);
 const signMesh = buildSignMesh(T, plaques); a.scene.add(signMesh); meshes.push(signMesh);
 let triangles = 0; for (const m of meshes) triangles += ((m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3) * (m.isInstancedMesh ? m.count : 1);
 return { zones: [{ id: HOSTEL_ZONE_ID, displayName: HOSTEL_DISPLAY_NAME, status: "photo-exterior", bounds: [...HOSTEL_BOUNDS] }], stats: { draws: meshes.length, instances: boxes.length + hips.length + cyls.length + leaves.length, triangles: Math.round(triangles), labels: plaques.length, lite } };
}
export { HOSTEL_BOUNDS, HOSTEL_DISPLAY_NAME, HOSTEL_ENTRY, HOSTEL_ZONE_ID };
