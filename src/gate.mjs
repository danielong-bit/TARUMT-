import { makeNightMask, nightSign } from "./campus-night-signs.mjs";
import { BOOM_ANCHOR, buildGateBoom } from "./gate1-boom.mjs";
import { gateAngle, gatePoint } from "./gate-alignment.mjs";
import { buildGateApronMotif } from "./gate-apron-motif.mjs";
import { buildGateNotices, drawGateNotices } from "./gate-notices.mjs";
import { gatePlacement } from "./gate-model.mjs";
import { gateGlass, galvanisedRail } from "./campus-materials.mjs";
const apronWidth = 28.1, apronDepth = 23.1, bandWidth = 27.9, bandDepth = 1.58, apronRepeat = [7, 5.75], neutralPatternSize = 240, settCanvasSize = 256, bandRepeat = [
 apronRepeat[0] * neutralPatternSize * bandWidth / (apronWidth * settCanvasSize), apronRepeat[1] * neutralPatternSize * bandDepth / (apronDepth * settCanvasSize)
];
function finishApronInset(T, motif, stone, lite) {
 if (typeof document > "u") return; const canvas = document.createElement("canvas"), w = canvas.width = 336, h = canvas.height = 592, c = canvas.getContext("2d");
 c.fillStyle = "#a1a39e", c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 10) for (let x = y % 20 ? -6 : 0; x < w; x += 13) {
  const n = (Math.imul(x + 73, 73244475) ^ Math.imul(y + 17, 295559667)) >>> 0; c.fillStyle = "hsl(44,3%," + (67 + n % 5) + "%)", c.fillRect(x + 0.5, y + 0.5, 12, 9);
 }
 const uv = motif.geometry.attributes.uv, trace = () => {
  c.beginPath(); for (let i = 0; i < uv.count; i++) { const x = uv.getX(i) * w, y = (1 - uv.getY(i)) * h; i ? c.lineTo(x, y) : c.moveTo(x, y); }
  c.closePath();
 };
 c.save(), trace(), c.clip(), c.strokeStyle = "#d0cec5", c.lineWidth = 12, c.save(), c.beginPath(), c.rect(0, h * 0.185, w, h * 0.62), c.clip(), trace(), c.stroke(), c.restore(), c.lineWidth = 6, c.beginPath();
 for (const [west, east] of [[0.2, 0.18], [0.32, 0.25], [0.45, 0.36], [0.6, 0.49], [0.72, 0.64], [0.82, 0.81]])
  c.moveTo(0, (1 - west) * h), c.lineTo(w, (1 - east) * h);
 c.stroke(), c.restore(); const t = new T.CanvasTexture(canvas); t.colorSpace = T.SRGBColorSpace, t.anisotropy = lite ? 2 : 8, motif.material = stone.clone(), motif.material.map = t;
}
function buildGate(T, a, gx, gz) {
 const { scene, present, after, flat, box, mat, block, sign, rng } = a, steel = new T.MeshStandardMaterial({ color: "#282c2b", metalness: 0.43, roughness: 0.51 }), roof = new T.MeshStandardMaterial({ color: "#727f82", metalness: 0.5, roughness: 0.44 }), wood = mat("gate soffit", "#a09285"), foot = mat("gate curb concrete", "#b0aea2"), white = mat("gate road paint", "#d3d0c0"), whiteboard = mat("gate gray metal", "#c2c3ba"), rubber = mat("black asphalt paint", "#414643"), asphalt = mat("gate asphalt", "#575951"), brick = a.canvasMat("Gate 1 terracotta setts", "#a08b7f", (ctx, w, h) => {
  const hex = [[0, 6], [3.6, 0], [10.9, 0], [14.5, 6], [10.9, 12], [3.6, 12]]; for (let y = 0; y < h; y += 12) for (let x = -18; x < w; x += 24) {
   const v = 49.5 + rng() * 8.5; for (let j = 0; j < 2; j++) {
    const ox = x + j * 12 + (y % 24 ? 6 : 0), oy = y + (j ? 6 : 0); for (const wrap of [-h, 0, h]) {
     ctx.fillStyle = "hsl(17,38%," + (v + j * 1.3) + "%)", ctx.beginPath();
     for (const [i, [u, k]] of hex.entries()) { const xx = ox + 0.5 + u * 0.92, yy = oy + wrap + 0.45 + k * 0.925; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
     ctx.closePath(), ctx.fill();
    }
   }
  }
 }, bandRepeat); let apron = asphalt; if (typeof document < "u") {
  const canvas = document.createElement("canvas"); canvas.width = canvas.height = settCanvasSize; const c = canvas.getContext("2d"), w = neutralPatternSize, h = w;
  c.scale(settCanvasSize / w, settCanvasSize / h), c.fillStyle = "#676863", c.fillRect(0, 0, w, h); const hex = [[0, 6], [3.6, 0], [10.9, 0], [14.5, 6], [10.9, 12], [3.6, 12]];
  for (let y = 0; y < h; y += 12) for (let x = -18; x < w; x += 24)
   for (let j = 0; j < 2; j++) {
    const ox = x + j * 12 + (y % 24 ? 6 : 0), oy = y + (j ? 6 : 0), code = (Math.imul(x + 319, 73244475) ^ Math.imul(y + j + 23, 295559667)) >>> 0; c.fillStyle = "hsl(40,3%," + (45 + code % 5) + "%)";
    for (const wrap of [-h, 0, h]) {
     c.beginPath(); for (const [i, [u, k]] of hex.entries()) { const xx = ox + 0.5 + u * 0.92, yy = oy + wrap + 0.45 + k * 0.925; i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); }
     c.closePath(), c.fill();
    }
   }
  const t = new T.CanvasTexture(canvas);
  t.colorSpace = T.SRGBColorSpace, t.wrapS = t.wrapT = T.RepeatWrapping, t.repeat.set(...apronRepeat), t.anisotropy = a.lite ? 2 : 8, apron = asphalt.clone(), apron.map = t;
 }
 const rust = mat("gate stain rust", "#64483a"), moss = mat("oxide moss", "#4c5536"), darkGlass = gateGlass(T), broken = gateGlass(T, !0), galvanised = galvanisedRail(T), rimY = 6.2, rx = 10.1, rz = 3.65, n = 88, fittedLeaf = { start: 7.4, pitch: 0.39, tips: 12, z: 1.72 }, fittedEnd = fittedLeaf.start + fittedLeaf.pitch * (fittedLeaf.tips - 1);
 function ellipse(x, y, z, rx2, rz2, h, m, group = scene) {
  const q = new T.Mesh(new T.CylinderGeometry(1, 1, h, 64), m); return q.scale.set(rx2, 1, rz2), q.position.set(x, y, z), q.castShadow = h > 0.1, q.receiveShadow = !0, group.add(q), q;
 }
 const rodGeo = new T.CylinderGeometry(1, 1, 1, 12), rods = /* @__PURE__ */ new Map();
 function pole(x, y, z, r, h, m, group = scene) {
  const q = new T.Mesh(rodGeo, m); q.position.set(x, y, z), q.scale.set(r, h, r), q.castShadow = !0, q.receiveShadow = !0, group.add(q); const key = m.uuid + ":" + group.uuid;
  return rods.has(key) || rods.set(key, { m, group, list: [] }), rods.get(key).list.push(q), q;
 }
 function rod(A, B, r, m, group = scene) {
  const va = new T.Vector3(...A), vb = new T.Vector3(...B), h = va.distanceTo(vb), q = pole(0, 0, 0, r, h, m, group);
  return q.position.copy(va).lerp(vb, 0.5), q.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), vb.sub(va).normalize()), q;
 }
 flat(gx, gz + 3.8, apronWidth, apronDepth, apron, 0.089); for (let j = -1; j <= 3; j++) flat(gx, gz + 1.9 + j * 3.65, bandWidth, bandDepth, brick, 0.095);
 flat(gx, gz - 5.4, bandWidth, bandDepth, brick, 0.095); const stone = a.canvasMat("pale entrance herringbone", "#beb8a3", (c, w, h) => {
  for (let y = 0; y < h; y += 12) for (let x = -28; x < w; x += 27)
   c.fillStyle = "hsl(41,11%," + (65 + rng() * 9) + "%)", c.fillRect(x + (y % 24 ? 13 : 0), y, 26, 11);
 }, [3, 3]), apronInset = buildGateApronMotif(T, stone, gx, gz); finishApronInset(T, apronInset, stone, a.lite), scene.add(apronInset); for (const d of [-1, 1]) {
  for (const offset of [4.65, 8.35]) for (const start of [9.85, 12.7]) flat(gx + d * offset, gz + start, 0.105, 2.25, white, 0.108);
  for (let j = 0; j < 4; j++) flat(gx + d * 6.2, gz + 1.8 + j * 2.6, 0.1, 1.39, white, 0.107);
 }
 for (const s of [-1, 1]) {
  const clip = gx + s * 6.51; flat(clip, gz + 4.69, 7.45, 0.151, white, 0.111); for (const x of [clip - 1.71, clip + 1.71]) {
   const shaft = flat(x, gz + 7.3, 0.2, 1.72, white, 0.111); shaft?.isObject3D && (shaft.name = "Gate 1 / lane arrow shaft"); for (const side of [-1, 1]) {
    const arm = flat(x + side * 0.299, gz + 7.3 + s * 0.625, 0.179, 0.852, white, 0.113); arm?.rotation && (arm.rotation.z = -side * s * Math.PI / 4, arm.name = "Gate 1 / lane arrow head");
   }
  }
 }
 const originalScene = new Set(scene.children), originalPresent = new Set(present.children); ellipse(gx, 0.155, gz, 2.74, 3.35, 0.24, foot), ellipse(gx, 0.283, gz, 2.47, 3.09, 0.07, stone);
 for (const d of [-1, 1])
  for (const end of [-1, 1]) { const xx = gx + d * (a.gateVisual ? 8.71 : 8.87), zz = gz + end * (a.gateVisual ? 1.57 : 1.82); pole(xx, 3.115, zz, 0.092, 6.23, steel), block(xx, zz, 0.22, 0.22); }
 ellipse(gx, rimY - 0.21, gz, rx, rz, 0.2, wood), ellipse(gx, rimY - 0.08, gz, rx + 0.06, rz + 0.04, 0.13, roof), ellipse(gx, rimY + 0.02, gz, rx - 0.08, rz - 0.04, 0.12, roof);
 const ringPos = [], ringUv = [], ringIDs = []; for (let i = 0; i <= n; i++) {
  const th = i / n * 2 * Math.PI - Math.PI * 0.5, x = gx + rx * Math.cos(th), z = gz + rz * Math.sin(th);
  if (ringPos.push(x, rimY - 0.035, z, x, rimY + 0.495, z), ringUv.push(i / n, 0, i / n, 1), i < n) { let j = 2 * i; ringIDs.push(j, j + 1, j + 3, j, j + 3, j + 2); }
 }
 const fasciaGeo = new T.BufferGeometry();
 fasciaGeo.setAttribute("position", new T.Float32BufferAttribute(ringPos, 3)), fasciaGeo.setAttribute("uv", new T.Float32BufferAttribute(ringUv, 2)), fasciaGeo.setIndex(ringIDs), fasciaGeo.computeVertexNormals();
 const fasciaMat = new T.MeshStandardMaterial({ color: "#343940", side: T.DoubleSide, roughness: 0.76 });
 function atlas(w, h, paint) {
  if (typeof document > "u") return null; const c = document.createElement("canvas"); c.width = w, c.height = h, paint(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c);
  return t.colorSpace = T.SRGBColorSpace, t.anisotropy = 8, t;
 }
 const f = atlas(4096, 128, (c, w, h) => {
  c.fillStyle = "#343940", c.fillRect(0, 0, w, h), c.fillStyle = "#697075", c.fillRect(0, 94, w, 34), c.fillStyle = "#8a908e", c.fillRect(0, 94, w, 2), c.save(), c.translate(w * 0.5, 0), c.scale(-1, 1), c.fillStyle = "#ece8dc", c.font = "bold 60px Arial,sans-serif", c.textAlign = "center", c.textBaseline = "middle", c.fillText("UNIVERSITI PENGURUSAN DAN TEKNOLOGI TUNKU ABDUL RAHMAN", 0, 54, w * 0.365), c.restore();
 }); f && (fasciaMat.map = f, fasciaMat.color.set("#ffffff")); const fas = new T.Mesh(fasciaGeo, fasciaMat);
 fas.receiveShadow = !0, scene.add(fas), ellipse(gx, rimY + 0.475, gz, rx - 0.035, rz - 0.04, 0.075, roof);
 for (let j = -6; j <= 6; j++) { const depth = rz * Math.sqrt(Math.max(0, 1 - Math.pow(j * 1.31 / rx, 2))) * 1.94; box(gx + j * 1.31, rimY - 0.327, gz, 0.027, 0.012, depth, wood); }
 const bx = gx, bz = gz + 0.15, rr = 2.42, rrLower = 1.55, guardZ = 1.42, panels = 20, mullion = mat("tower glass mullions", "#313b37"), sill = mat("brushed metal", "#939d98");
 for (const [y, h] of [[0.36, 0.19], [2.64, 0.24], [5.25, 0.18], [5.76, 0.36]]) ellipse(bx, y, bz, (y < 0.5 ? rrLower : rr) + 0.11, (y < 0.5 ? guardZ * 0.92 : guardZ) + 0.09, h, y === 2.64 ? sill : y > 5.4 ? wood : steel);
 for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const o = box(bx + sx * 2.04, 1.52, bz + sz * 0.68, 0.087, 2.32, 0.11, mullion); o.castShadow = !0; }
 const center = box(bx, 1.61, bz - 0.28, 0.98, 2.45, 0.72, mat("guard interior", "#60796f"));
 center.castShadow = !1, box(bx, 1.1, bz + 0.52, 1.58, 0.12, 0.46, wood), box(bx, 3.31, bz + 0.18, 1.62, 0.1, 0.68, wood);
 const desk = mat("guard laminate", "#aaa18c"), monitor = mat("guard electronics", "#303335"), paper = mat("guard paper", "#cac5b6"); box(bx, 2.68, bz + 0.05, 3.61, 0.07, 2.62, sill);
 for (const floor of [0, 2.62]) {
  box(bx - 0.62, 1.08 + floor, bz + 0.41, 1.07, 0.06, 0.61, desk), box(bx - 0.62, 0.72 + floor, bz + 0.39, 1.02, 0.65, 0.52, mullion);
  const display = box(bx - 0.72, 1.35 + floor, bz + 0.35, 0.48, 0.32, 0.065, monitor, -0.15);
  display.rotation.x = -0.05, box(bx - 0.72, 1.16 + floor, bz + 0.37, 0.11, 0.15, 0.12, monitor), box(bx - 0.29, 1.122 + floor, bz + 0.53, 0.24, 8e-3, 0.18, paper, 0.23), box(bx + 0.36, 0.79 + floor, bz - 0.39, 0.48, 0.47, 0.16, monitor), box(bx + 0.36, 0.54 + floor, bz - 0.35, 0.53, 0.075, 0.51, mullion), box(bx + 0.36, 0.4 + floor, bz - 0.36, 0.057, 0.32, 0.06, galvanised);
 }
 for (let i = 0; i < panels; i++) {
  const ang = (j) => 2 * Math.PI * j / panels; for (const [lo, hi] of [[0.48, 2.52], [2.78, 5.17]]) {
   const narrow = lo < 1, at = (j, y) => [bx + (narrow ? rrLower : rr) * Math.cos(ang(j)), y, bz + guardZ * (narrow ? 0.92 : 1) * Math.sin(ang(j))], p = at(i, (hi + lo) / 2);
   pole(p[0], p[1], p[2], i % 5 === 0 ? 0.057 : 0.024, hi - lo, mullion); const v = [...at(i, lo), ...at(i + 1, lo), ...at(i + 1, hi), ...at(i, hi)], geo = new T.BufferGeometry();
   if (geo.setAttribute("position", new T.Float32BufferAttribute(v, 3)), geo.setIndex([0, 1, 2, 0, 2, 3]), geo.setAttribute("uv", new T.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)), geo.computeVertexNormals(), present.add(new T.Mesh(geo, darkGlass)), (i + +(lo > 2)) % 4 !== 0) after.add(new T.Mesh(geo, broken));
   else {
    const a0 = at(i, lo), a1 = at(i + 1, lo), b1 = at(i + 1, hi), b0 = at(i, hi), sh = new T.BufferGeometry(), pp = [
     ...a0, ...a1, a0[0] * 0.53 + a1[0] * 0.47, lo + (hi - lo) * 0.36, a0[2] * 0.53 + a1[2] * 0.47, ...b0, ...b1, b0[0] * 0.64 + b1[0] * 0.36, hi - (hi - lo) * 0.24, b0[2] * 0.64 + b1[2] * 0.36
    ];
    sh.setAttribute("position", new T.Float32BufferAttribute(pp, 3)), sh.setAttribute("uv", new T.Float32BufferAttribute([0, 1, 1, 1, 0.47, 0.64, 0, 0, 1, 0, 0.36, 0.24], 2)), sh.computeVertexNormals(), after.add(new T.Mesh(sh, broken));
   }
  }
 }
 block(gx, gz, 4.62, 4.35); for (const dx of [-1.06, 0, 1.06])
  box(bx + dx, 1.73, bz + 1.3, 0.036, 1.64, 0.038, mullion), box(bx + dx, 3.96, bz + 1.46, 0.033, 2.25, 0.038, mullion);
 box(bx, 1.14, bz + 1.32, 2.09, 0.043, 0.044, galvanised); for (const side of [-1, 1])
  box(bx + side * 0.112, 1.13, bz + 1.37, 0.035, 0.32, 0.12, galvanised), box(bx + side * 0.112, 1.29, bz + 1.35, 0.073, 0.046, 0.09, mullion);
 for (let i = 0; i < 3; i++) { const h = 0.012 + i * 0.019; box(bx, h + 0.27, bz + 1.97 + i * 0.13, 2.23 - i * 0.09, 0.017, 0.12, galvanised); }
 box(bx, 2.63, bz + 1.47, 2.58, 0.11, 0.035, sill); const board = atlas(1024, 256, (c, w, h) => {
  if (c.fillStyle = "#e8e4d7", c.fillRect(0, 0, w, h), a.gateMark) {
   const im = a.gateMark, sc = Math.min((w - 38) / im.width, (h - 25) / im.height); c.drawImage(im, (w - im.width * sc) / 2, (h - im.height * sc) / 2, im.width * sc, im.height * sc); return;
  }
  c.textAlign = "center", c.textBaseline = "middle", c.font = "bold 138px Arial,sans-serif", c.fillStyle = "#a23939", c.fillText("TAR", w * 0.351, 95), c.fillStyle = "#266785", c.fillText("UMT", w * 0.651, 95), c.fillStyle = "#32362f", c.font = "bold 34px Arial,sans-serif", c.fillText("TUNKU ABDUL RAHMAN UNIVERSITY", w / 2, 182, 965), c.fillText("OF MANAGEMENT AND TECHNOLOGY", w / 2, 221, 965);
 }), word = new T.Mesh(new T.PlaneGeometry(3.56, 0.97), new T.MeshStandardMaterial({ color: "#e0dad0", map: board, roughness: 0.78 })); word.position.set(bx, 5.28, bz + 1.53), scene.add(word);
 const gatePlate = { background: "#2d4250" };
 if (!a.gateVisual) { const normalPlate = sign("GATE 1", gx - 7.35, 1.77, gz + 1.93, 1.4, 0.45, gatePlate); normalPlate?.isObject3D && present.add(normalPlate); }
 const plateX = gx - (a.gateVisual ? 8.71 : 8.87), plateZ = gz + (a.gateVisual ? 1.57 : 1.82), plateY = 2.43, weatheredPlate = sign("GATE 1", plateX, plateY, plateZ + 0.129, 1.4, 0.45, gatePlate);
 weatheredPlate?.isObject3D && after.add(weatheredPlate);
 for (const y of [plateY - 0.135, plateY + 0.135]) { const clamp = box(plateX, y, plateZ + 0.046, 0.264, 0.065, 0.16, steel); clamp.name = "Gate 1 / weathered plate clamp", after.add(clamp); }
 const noticeTexture = atlas(640, 144, drawGateNotices), legacyNotice = buildGateNotices(T, noticeTexture); legacyNotice.position.set(gx, 0, gz), scene.add(legacyNotice);
 for (const dx of [-6, -3, 3, 6]) { const lit = box(gx + dx, rimY - 0.322, gz + 0.11, 0.52, 0.025, 0.17, whiteboard); lit.castShadow = !1; }
 const weatheredLeaves = a.gateVisual ? new T.Group() : scene; a.gateVisual && (weatheredLeaves.name = "Gate 1 / aligned weathered stowed leaves", scene.add(weatheredLeaves));
 for (const s of [-1, 1]) {
  const bays = a.gateVisual ? fittedLeaf.tips - 1 : 20, start = a.gateVisual ? fittedLeaf.start : 7.55, span = a.gateVisual ? fittedLeaf.pitch : 0.32, z = gz + (a.gateVisual ? fittedLeaf.z : 2.1);
  for (let k = 0; k < bays; k++) {
   const x = gx + s * (start + k * span), nx = x + s * span; for (const y of [0.09, 0.48, 0.86])
    rod([x, y, z], [nx, y + 0.35, z], 0.015, steel, weatheredLeaves), rod([x, y + 0.35, z], [nx, y, z], 0.015, steel, weatheredLeaves);
   const upright = pole(x, 0.66, z, 0.019, 1.25, steel, weatheredLeaves); upright.rotation.z = s * 0.06;
  }
  a.gateVisual ? (pole(gx + s * fittedEnd, 0.66, z, 0.019, 1.25, steel, weatheredLeaves), block(gx + s * (fittedLeaf.start + fittedEnd) * 0.5, z, fittedEnd - fittedLeaf.start + 0.1, 0.1)) : block(gx + s * 10.72, z, 6.34, 0.16);
  for (let k = 0; k < 4; k++) {
   const x = gx + s * (2.85 + k * 1.07), z2 = gz + 2.95 + (k % 2 === 0 ? 0.42 : -0.16), base = box(x, 0.1, z2, 0.3, 0.048, 0.3, rubber); present.add(base);
   const cone = new T.Mesh(new T.CylinderGeometry(0.045, 0.135, 0.48, 11), mat("orange cone", "#ab4c2c")); cone.position.set(x, 0.354, z2), present.add(cone);
   const tape = new T.Mesh(new T.CylinderGeometry(0.075, 0.09, 0.1, 11), white); tape.position.set(x, 0.39, z2), present.add(tape);
  }
  const pivot = [gx + s * 4.6, 0.97, gz - 2.83];
  pole(pivot[0], 0.56, pivot[2], 0.082, 0.96, steel), rod(pivot, [pivot[0] + s * 0.38, 3.22, pivot[2] - 0.79], 0.044, white, present), rod([pivot[0], 0.134, pivot[2]], [pivot[0] + s * 1.44, 0.128, pivot[2] - 0.21], 0.039, rust, after);
 }
 for (const s of [-1, 1])
  for (let j = 0; j < 6; j++) {
   const z = gz + 5.1 + j * 0.53, x = gx + s * 10.87; box(x, 0.101, z, 0.27, 0.032, 0.478, steel); for (let n2 = 0; n2 < 3; n2++) box(x, 0.12, z + (n2 - 1) * 0.105, 0.243, 0.012, 0.031, foot);
  }
 for (let i = 0; i < 31; i++) {
  const x = gx + (rng() - 0.5) * 21, z = gz + 2 + rng() * 14, o = box(x, 0.126, z, 0.075 + rng() * 0.22, 0.022, 0.055 + rng() * 0.12, rng() < 0.42 ? rust : moss, rng() * 6.28); after.add(o);
 }
 for (const { m, group, list } of rods.values()) {
  if (list.length < 3) continue; const mesh = new T.InstancedMesh(rodGeo, m, list.length);
  mesh.castShadow = !0, mesh.receiveShadow = !0, list.forEach((q, i) => { q.updateMatrix(), mesh.setMatrixAt(i, q.matrix), q.removeFromParent(); }), mesh.computeBoundingSphere(), group.add(mesh);
 }
 if (a.gateVisual) {
  for (const o of [...scene.children]) originalScene.has(o) || after.add(o); for (const o of [...present.children]) originalPresent.has(o) || o.removeFromParent();
  const current = gatePlacement(a.gateVisual, gx, gz, a.lite, a.gateMark), boom = buildGateBoom(T);
  boom.userData.gradeAnchor = gatePoint(gx + BOOM_ANCHOR.u, gz + BOOM_ANCHOR.v, gateAngle, [gx, gz]), current.add(buildGateNotices(T, noticeTexture, !0), boom);
  const caps = new T.InstancedMesh( new T.ConeGeometry(0.036, 0.075, 4), mat("Gate 1 folded steel tips", "#727976"), 2 * fittedLeaf.tips ), tip = new T.Matrix4(); let i = 0;
  for (const side of [-1, 1]) for (let j = 0; j < fittedLeaf.tips; j++)
   caps.setMatrixAt(i++, tip.makeTranslation(side * (fittedLeaf.start + fittedLeaf.pitch * j), 1.27, fittedLeaf.z));
  caps.name = "Gate 1 / stowed leaf tips", caps.receiveShadow = !0, caps.computeBoundingSphere(), current.add(caps);
  const points = [[4.25, 5.837, -1.19], [6.53, 5.837, -0.81], [5.69, 5.837, 1.21]], housing = new T.MeshStandardMaterial({ color: "#555450", roughness: 0.6 }), lens = new T.MeshStandardMaterial({ color: "#fff6df", emissive: "#ffe8b4", emissiveIntensity: 0, roughness: 0.4 });
  nightSign(lens, 3.2, { colour: "#ffe8b4" });
  const triHalo = new T.MeshBasicMaterial({ color: "#ffe2a6", transparent: !0, opacity: 0, depthWrite: !1, blending: T.AdditiveBlending });
  nightSign(triHalo, 0, { opacityBase: 0, opacityMax: 0.20 });
  const light = new T.Group(); light.name = "Gate 1 / triangular canopy fixture"; const unit = new T.BoxGeometry(1, 1, 1);
  for (let i2 = 0; i2 < 3; i2++) {
   const a2 = new T.Vector3(...points[i2]), b = new T.Vector3(...points[(i2 + 1) % 3]), axis = b.clone().sub(a2);
   for (const [m, y, w, h] of [[housing, 0.015, 0.076, 0.031], [lens, -6e-3, 0.048, 0.018], [triHalo, -0.014, 0.11, 0.006]]) {
    const strip = new T.Mesh(unit, m);
    strip.position.copy(a2).lerp(b, 0.5), strip.position.y += y, strip.scale.set(axis.length() + 0.038, h, w), strip.rotation.y = -Math.atan2(axis.z, axis.x), light.add(strip);
   }
  }
  current.add(light); const rearBrick = a.canvasMat("Gate 1 rear pier brick", "#936755", (c, w, h) => {
   c.fillStyle = "#646055", c.fillRect(0, 0, w, h); for (let j = 0; j < 32; j++) for (let i2 = -1; i2 < 4; i2++) {
    const x = w / 4 * (i2 + j % 2 * 0.5), y = h * j / 32; c.fillStyle = ["#a17059", "#99674f", "#a67964", "#936856"][(i2 + 1 + j * 3) % 4], c.fillRect(x + 0.6, y + 0.6, w / 4 - 1.2, h / 32 - 1.2);
   }
  }, [1, 1]), spine = new T.Mesh(new T.BoxGeometry(0.94, 5.6, 0.57), rearBrick);
  spine.name = "Gate 1 / campus-facing brick spine", spine.position.set(0, 3.04, -1.345), spine.castShadow = spine.receiveShadow = !0, current.add(spine); const drawFascia = (c, w, h) => {
   c.fillStyle = "#f8f6ee", c.textBaseline = "middle", c.textAlign = "center", c.font = "bold 80px Arial, sans-serif", c.fillText("UNIVERSITI PENGURUSAN DAN TEKNOLOGI TUNKU ABDUL RAHMAN", w / 2, h * 0.54, w * 0.97);
  }, title = atlas(3072, 128, (c, w, h) => {
   c.fillStyle = "#2b2e31", c.fillRect(0, 0, w, h), drawFascia(c, w, h);
  }); if (title) {
   const p = [], uv = [], tri = []; for (let i2 = 0; i2 <= 48; i2++) {
    const t = i2 / 48, k = (t - 0.5) * 2.11, x = 10.105 * Math.sin(k), z = 3.676 * Math.cos(k);
    if (p.push(x, 6.17, z, x, 6.555, z), uv.push(t, 0, t, 1), i2 < 48) { const j = i2 * 2; tri.push(j, j + 2, j + 1, j + 1, j + 2, j + 3); }
   }
   const g = new T.BufferGeometry();
   g.setAttribute("position", new T.Float32BufferAttribute(p, 3)), g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)), g.setIndex(tri), g.computeVertexNormals();
   const m = new T.MeshStandardMaterial({ map: title, roughness: 0.72, emissive: "#161613" }), ink = makeNightMask(T, 3072, 128, (c, w, h) => {
    c.save();
    c.shadowColor = "#dceeff";
    c.shadowBlur = 8;
    drawFascia(c, w, h);
    c.restore();
    drawFascia(c, w, h);
   });
   ink && nightSign(m, 2.75, { mask: ink, colour: "#f4f8ff" }); const print = new T.Mesh(g, m); print.name = "Gate 1 / curved Malay fascia lettering", print.receiveShadow = !0, current.add(print);
  }
  present.add(current);
 }
 return { center: [gx, gz], radius: [rx, rz], booth: [rr, guardZ] };
}
export { buildGate };
