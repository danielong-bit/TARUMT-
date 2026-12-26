import { solarBay } from "./solar-bay.mjs";
import {buildNow} from "./build-stages.mjs";
import { makeNightMask, nightSign } from "./campus-night-signs.mjs";
import { crown, portico } from "./arena-2026.mjs";
import { buildArenaMark } from "./arena-mark.mjs";
import { bayuEdge, clearEnd, buildBayuWalk } from "./bayu-walk.mjs";
import { fairConcrete, runningBrick, galvanisedRail, dampRind, bayuPaving } from "./campus-materials.mjs";
import { arenaHeightAPI, clipCore, corePost } from "./arena-vertical.mjs";
import { buildSkyField, stipple, skyPaint } from "./sky-field.mjs";
import { buildArenaApron } from "./arena-apron.mjs";
import { campusProfile } from "./campus-height.mjs";
function buildArena(...args){return buildNow(buildArenaStages(...args));}
export function* buildArenaStages(THREE, host) {
 const api = arenaHeightAPI(host), T = THREE, { sin, cos, PI } = Math, root = new T.Group(), growth = new T.Group();
 root.name = "Arena \xB7 colonnade, Bayu Walk & roof athletics", growth.name = "Arena \xB7 monsoon growth", api.scene.add(root), api.after && api.after.add(growth);
 const H = 20.5, L = 12.5, N = 64, dy = 3.22, bottom = 4.4; let seed = 952631; const rnd = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
 function material(name, color, w, h, paint, cut = 0) {
  const p = { color, roughness: 0.93, side: T.DoubleSide }; if (paint && typeof document < "u") {
   const c = document.createElement("canvas"); c.width = w, c.height = h; const g = c.getContext("2d", { willReadFrequently: !0 }); if (g) {
    paint(g, w, h); const tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace, tex.wrapS = tex.wrapT = T.RepeatWrapping, tex.anisotropy = 4, p.map = tex, p.color = 16777215, p.alphaTest = cut;
   }
  }
  cut > 0 && (p.alphaTest = cut); const m = new T.MeshStandardMaterial(p); return m.name = "Arena / " + name, m;
 }
 const plain = material("stone, aluminium and paint", 16777215), damp = dampRind(T), timber = material("terracotta screen", 12088150, 512, 256, (g, w, h) => {
  g.fillStyle = "#6c4135", g.fillRect(0, 0, w, h); const colors = ["#aa5b40", "#b06747", "#be6c4c", "#9d523e", "#b55c46", "#a25a41", "#bb714d"];
  for (let j = 0; j < 16; j++) for (let i = -1; i < 16; i++) {
   const x = i * 32 + 16 * (j % 2), y = 16 * j;
   g.fillStyle = colors[Math.floor(rnd() * colors.length)], g.fillRect(x + 1, y + 1, 30, 14), j % 2 === 1 && (g.fillStyle = "#502b20", g.fillRect(x + 7, y + 1, 18, 13), g.clearRect(x + 8, y + 2, 16, 9));
  }
 }, 0.5), concrete = fairConcrete(T), columnFinish = fairConcrete(T, { column: !0 }), zinc = galvanisedRail(T), firedClay = runningBrick(T, { x: 2.2, y: 10.9 }), podiumClay = firedClay.clone();
 for (const key of ["map", "bumpMap", "roughnessMap"])
  podiumClay[key] = firedClay[key].clone(), podiumClay[key].repeat.set(4.5, 2.4);
 yield;
 function vineMap(over) {
  return material(over ? "wild creepers" : "curtains of vines", 6850359, 1024, 256, (g, w, h) => {
   const palette = over ? ["#465227", "#58612d", "#333f1d", "#81913a", "#94a342", "#768b33"] : ["#496530", "#647e38", "#829a40", "#97ae49", "#aec659", "#c3d469", "#d9e78d"];
   for (let k = 0; k < 320; k++) {
    const start = rnd() * w, s = rnd() * 7, max = over ? 0.18 + 0.55 * rnd() + 0.13 * sin(start * 0.025) + 0.13 * cos(start * 0.07) : 0.58 + 0.31 * rnd() + 0.08 * sin(start * 0.036) + 0.093 * cos(start * 0.087), end = Math.min(0.995, max) * h;
    g.strokeStyle = "#354722", g.lineWidth = 1.4, g.beginPath(), g.moveTo(start, 0), g.lineTo(start + 3 * sin(s + end * 0.06), end), g.stroke(); const tone = Math.floor(rnd() * (palette.length - 2));
    for (let y = 0; y < end; y += 6 + rnd() * 5) {
     const x = start + 4 * sin(s + y * 0.052), side = rnd() < 0.5 ? -1 : 1;
     g.fillStyle = palette[tone + (rnd() * 3 | 0)], g.beginPath(), g.ellipse(x + side * 3, y, 2.8 + 1.8 * rnd(), 4 + rnd() * 3, -side * 0.67, 0, PI * 2), g.fill();
    }
   }
  }, 0.32);
 }
 const vines = vineMap(!1), wild = vineMap(!0), meshNet = material("roof ball-stop net", 9607828, 128, 128, (g, w, h) => {
  g.fillStyle = "rgba(71,86,86,.85)"; for (let i = 0; i < 8; i++)
   g.fillRect(i * 16, 0, 1, w), g.fillRect(0, i * 16, h, 1);
 }, 0.32), floor = bayuPaving(T); floor.color.set("#e4e3e1"), floor.roughness = 0.555;
 // Fine balusters behind the trailing plants share one cutout surface.
 const rails=material("balcony balusters",0x495255,512,128,(g,w,h)=>{
  for(let x=0;x<w;x+=16){
   g.fillStyle="#3c4445";g.fillRect(x,0,4,h);
   g.fillStyle="#879190";g.fillRect(x,0,1,h);
  }
 },.38);
 rails.userData.bayuTrim=true;
 const shadow = material("recesses", 4474691), slab = material("balcony slab", 12236460), soffit = fairConcrete(T), steel = zinc; soffit.color.set("#eae6de");
 yield;
 const surfaces = /* @__PURE__ */ new Map(), instances = /* @__PURE__ */ new Map(), temp = new T.Object3D(), cuboid = new T.BoxGeometry(), column = new T.CylinderGeometry(0.5, 0.5, 1, 14), bush = new T.IcosahedronGeometry(0.5, 0), sleeve = new T.CylinderGeometry(0.5, 0.5, 1, 14, 1, !0);
 function put(geo, x, y, z, w, h, d, color, ry = 0, rz = 0, rx = 0, group = root, finish = plain) {
  const key = geo.uuid + group.uuid + finish.uuid;
  instances.has(key) || instances.set(key, { geo, group, rows: [], finish }), temp.position.set(x, y, z), temp.scale.set(w, h, d), temp.rotation.set(rx, ry, rz, "YXZ"), temp.updateMatrix(), instances.get(key).rows.push([temp.matrix.clone(), new T.Color(color)]);
 }
 const B = (...a) => put(cuboid, ...a), C = (...a) => put(column, ...a), towerZ = 28, towerX = -24.6;
 B(towerX, 10.2, towerZ, 4.25, 20.4, 5.15, 16777215, 0, 0, 0, root, firedClay), B(towerX, 20.45, towerZ, 4.69, 0.3, 5.46, 11576986);
 for (let i = 0; i < 6; i++) B(towerX - 2.15, 2 + i * 3.21, towerZ, 0.063, 0.93, 2.38, 5459267); api.block(towerX, towerZ, 4.25, 5.15);
 function quad(m, A, B2, C2, D, u0 = 0, u1 = 1, v0 = 0, v1 = 1, group = root) {
  const key = m.uuid + group.uuid; surfaces.has(key) || surfaces.set(key, { m, group, p: [], uv: [], idx: [] }); const a = surfaces.get(key), i = a.p.length / 3;
  clipCore(a, [A, B2, C2, D], [u0, v0, u1, v0, u1, v1, u0, v1]) || (a.p.push(...A, ...B2, ...C2, ...D), a.uv.push(u0, v0, u1, v0, u1, v1, u0, v1), a.idx.push(i, i + 1, i + 2, i, i + 2, i + 3));
 }
 function triangle(m, A, B2, C2, uv = [0, 0, 0.5, 1, 1, 0], group = root) {
  const key = m.uuid + group.uuid; surfaces.has(key) || surfaces.set(key, { m, group, p: [], uv: [], idx: [] }); const a = surfaces.get(key), i = a.p.length / 3;
  clipCore(a, [A, B2, C2], uv) || (a.p.push(...A, ...B2, ...C2), a.uv.push(...uv), a.idx.push(i, i + 1, i + 2));
 }
 function path(i, r, l = L) {
  if (i = (i + 64) % 64, i < 24) { const a = PI * (i / 24 - 0.5); return [sin(a) * r, l + cos(a) * r, a]; }
  if (i < 32) return [r, l * (1 - (i - 24) / 4), PI / 2]; if (i < 56) { const a = PI * (0.5 + (i - 32) / 24); return [sin(a) * r, -l + cos(a) * r, a]; }
  return [-r, l * ((i - 56) / 4 - 1), -PI / 2];
 }
 function pt(i, r, y) {
  if (r === -1) { const edge = bayuEdge(i, y); return i >= 14 && i <= 42 && (edge[0] = bayuEdge(14, y)[0]), edge; }
  const [x, z] = path(i, apron ? apron.rim(i, r, y) : r); return [x, y, z];
 }
 function skin(m, r0, y0, r1, y1, repeat = 1, offset = 0, group = root, show = () => !0) {
  for (let i = 0; i < N; i++) show(i) && quad( m, pt(i, r0, y0), pt(i + 1, r0, y0), pt(i + 1, r1, y1), pt(i, r1, y1), i * repeat + offset, (i + 1) * repeat + offset, 0, 1, group );
 }
 function plate(m, r, y, grid = 0) {
  for (let i = 0; i < N; i++) { const p = pt(i, r, y), q = pt(i + 1, r, y); triangle(m, [0, y, 0], p, q, grid ? [0, 0, p[0] / grid, p[2] / grid, q[0] / grid, q[2] / grid] : void 0); }
 }
 function panel(m, x, y, z, w, h, a = 0, group = root) {
  const u = cos(a) * w / 2, v = -sin(a) * w / 2; quad(m, [x - u, y - h / 2, z - v], [x + u, y - h / 2, z + v], [x + u, y + h / 2, z + v], [x - u, y + h / 2, z - v], 0, 1, 0, 1, group);
 }
 yield;
 const apron = api.highRelief ? buildArenaApron(T, root, campusProfile, [floor, steel, soffit], api.lite) : null;
 apron || (plate(floor, 30.28, 0.039, 4.6), skin(steel, 29.83, 0.043, 30.26, 0.043), skin(soffit, 26, 0.044, 26.14, 0.044)), plate(soffit, 30.5, H - 0.59), skin(concrete, 30.5, H - 0.59, 30.5, H, 0.65), skin(slab, 29.91, H - 0.73, 30.5, H - 0.59), skin(steel, 30.53, H - 0.11, 30.53, H + 0.04);
 for (let i = 0; i < N; i++) {
  const [x, z, a] = path(i + 0.5, 28.7), foot = apron?.footing(x, z) ?? { y: 0, low: 0 };
  C(x, (H - 0.45 + foot.low) / 2, z, 0.88, H - 0.45 - foot.low, 0.88, 16316663, 0, 0, 0, root, columnFinish), api.block(x, z, 0.81, 0.81, 0, apron ? { minY: Math.min(-0.24, foot.low - 0.08), maxY: H - 0.45 } : void 0);
  for (const y of [3.3, 7.62, 11.88, 16.15]) put(sleeve, x, y, z, 0.889, 0.025, 0.889, 9868685, 0, 0, 0, root, columnFinish);
  C(x, 0.21 + (foot.y + foot.low) / 2, z, 1.03, 0.4 + foot.y - foot.low, 1.03, 14605264, 0, 0, 0, root, columnFinish), (i < 24 || i % 4 === 0) && C(x, 0.42 + foot.y, z, 1.037, 0.81, 1.037, 16777215, i * 0.78, 0, 0, growth, damp), i * 7 % 13 < 9 && C(x, 1.02 + foot.y, z, 0.886, 1.14, 0.886, 16777215, i * 0.43, 0, 0, growth, damp), C(x, H - 0.75, z, 1.08, 0.42, 1.08, 15789801, 0, 0, 0, root, columnFinish);
  const [u, v] = path(i + 0.5, 26.95); u < -24 && v > 8.5 && v < 15.5 || B(u, H - 0.77, v, 0.36, 0.44, 5.75, 11842474, a); const [j, k] = path(i + 0.5, 22.55);
  corePost(j, k) || B(j, (H + bottom) / 2, k, 0.39, H - bottom, 0.52, 10788752, a);
 }
 skin(shadow, 20.76, bottom, 20.76, H - 0.61, 1, 0, root, (i) => !clearEnd(i)); for (let row = 0; row < 5; row++) {
  const y = bottom + dy * row; skin(soffit, -1, y - 0.22, 26.35, y - 0.22), skin(slab, 26.35, y - 0.22, 26.35, y + 0.16), skin(slab, 26.35, y + 0.16, -1, y + 0.16); for (let i = 14; i < 42; i += 4) {
   const a = y - 0.22, b = y + 0.16; triangle(soffit, bayuEdge(i, a), bayuEdge(i + 2, a), bayuEdge(i + 4, a)), triangle(slab, bayuEdge(i + 4, b), bayuEdge(i + 2, b), bayuEdge(i, b));
  }
  skin(rails,26.31,y+.16,26.31,y+1.03);
  skin(timber, 21, y + 0.17, 21, y + 2.84, 0.84, row * 0.37, root, (i) => !clearEnd(i)), skin(shadow, 26.2, y + 0.15, 26.2, y + 0.67), skin(steel, 26.28, y + 0.98, 26.28, y + 1.053), skin(steel, 26.28, y + 0.77, 26.28, y + 0.809), skin(steel, 26.28, y + 0.85, 26.28, y + 0.888);
  for (let i = 0; i < N; i++) { const [x, z, a] = path(i, apron ? apron.rim(i, 26.28, y) : 26.28); B(x, y + 0.76, z, 0.058, 0.58, 0.06, 14475739, a, 0, 0, root, zinc); }
  if (row > 0) for (let i = 0; i < 64; i++) {
   if (i === 12 || i >= 40 && i <= 48 || i > 23 && i < 31 && i % 3 === 0) continue; const [x, z, a] = path(i, 26.62), w = i >= 56 || i >= 24 && i <= 32 ? 2.44 : 2.82;
   B(x, y + 0.57, z, w, 0.235, 0.365, 4081713, a), panel(vines, x + 0.19 * sin(a), y - 0.469, z + 0.19 * cos(a), w, 2.42, a), panel(vines, x + 0.26 * sin(a), y - 0.339, z + 0.26 * cos(a), w * 0.965, 2.14 + .21*sin(i*2.1+row*3.8), a + 0.036);
  }
  skin( wild, 26.96, y - (row === 0 ? 4.13 : 2.57), 26.71, y + 0.74, 0.185, row * 0.3, growth, (i) => (i * 19 + row * 5) % 13 < 10 && !clearEnd(i) && !(row === 0 && [27, 28, 59, 60].includes(i)) );
 }
 for (const sx2 of [-1, 1]) for (const sz2 of [-1, 1]) {
  const tx = 23 * sx2, tz = 12 * sz2;
  (tx !== -23 || tz !== 12) && (api.block(tx, tz, 4, 5), B(tx, H * 0.5, tz, 4, H, 5, 16248548, 0, 0, 0, root, firedClay)), B(tx + sx2 * 2.01, H * 0.5, tz, 0.08, H - 0.67, 0.63, 3554875);
  for (let j = 0; j < 5; j++) { const y = bottom + dy * j; panel(timber, tx + sx2 * 2.05, y + 1.48, tz, 4.86, 2.93, sx2 * PI / 2), B(tx + sx2 * 2.14, y, tz, 0.36, 0.21, 5.12, 11839896); }
 }
 const drainSteel = material("recessed drainage / dark casting", 3817789); for (const z of [18.2, 22.65, 27.1, 31.5]) {
  B(2.78, 0.055, z, 0.28, 0.016, 1.58, 13158591, 0, 0, 0, root, drainSteel); for (let j = 0; j < 15; j++) B(2.78, 0.065, z - 0.7 + j * 0.1, 0.24, 8e-3, 0.024, 10329753, 0, 0, 0, root, zinc);
 }
 for (const idx of [3, 5, 7, 9, 11, 13, 15, 17, 19, 21]) {
  const [x, z, a] = path(idx + 0.5, 28.7); for (const side of [-1, 1]) {
   const px = x + side * 0.48 * cos(a), pz = z - side * 0.48 * sin(a); B(px, 0.043 + (apron?.delta(px, pz) ?? 0), pz, 0.105, 0.062, 0.093, 13224121, a, 0, 0, root, zinc);
  }
 }
 yield;
 const wood = material("cafe table hardwood", 12161120, 128, 256, (g, w, h) => {
  g.fillStyle = "#a88660", g.fillRect(0, 0, w, h); for (let i = 0; i < 480; i++)
   g.globalAlpha = 0.1 + rnd() * 0.16, g.fillStyle = i % 2 ? "#5a422f" : "#e5c49f", g.fillRect(rnd() * w, rnd() * h, 0.28 + rnd() * 1.27, 8 + rnd() * 110);
  g.globalAlpha = 1;
 }), bayu = buildBayuWalk(THREE, {
  api, root, growth, B, C, quad, panel, material, put, path, slab, zinc, apron, concrete, columnFinish, soffit, wood, shadow, plain, cut: timber, podiumClay, firedClay, wild, H, dy, bottom, towerX,
  towerZ
 }); root.userData.bayu = bayu.info, apron?.groundLeaves(growth); const terrace = material("sky terrace", 10134690, 192, 192, (g, w, h) => stipple(g, w, h, "#96a5a1", 0.19));
 plate(terrace, 30.5, H + 6e-3, 3.5), plate(skyPaint(material, api.lite), 21.33, H + 0.016, 1); const Y = H + 0.024;
 for (const s of [-1, 1]) { for (const j of [-1, 1]) B(j * 1.33, Y + 0.51, s * 18.75, 0.073, 0.99, 0.074, 15264482); B(0, Y + 1, s * 18.75, 2.72, 0.074, 0.074, 15264482); }
 skin(meshNet, 30.13, H + 0.03, 30.13, H + 3.11, 1.6); for (let i = 0; i < 64; i++) { const [x, z] = path(i, 30.13); C(x, H + 1.62, z, 0.072, 3.24, 0.072, 7765888); }
 for (let i = 0; i < 4; i++) skin(steel, 30.14, H + 0.11 + i, 30.14, H + 0.145 + i);
 for (let n = 0; n < 7; n++) { const x = 20.65 + n * 0.9, y = Y + 1.181 + n * 0.291; B(x, (Y + y) * 0.5, 0, 0.894, y - Y, 27.89, 6316900); }
 for (let j = -3; j <= 3; j++) {
  const z = j * 4.85; B(27.19, Y + 2.83, z, 0.19, 5.66, 0.19, 3160640), B(24.85, Y + 5.59, z, 8.8, 0.21, 0.16, 2568763, 0, -0.08), B(25.57, Y + 5.03, z, 3.52, 0.14, 0.14, 3686988, 0, -0.45);
 }
 B(24.85, Y + 5.79, 0, 8.97, 0.18, 30.4, 2305076, 0, -0.08);
 // The sky field stays playable. Split the canopy array at the tall
 // grandstand wall so no modules are buried inside the upper roof.
 const standPanel = (z,y,x,d,h,w,tint,pitch = 0) => B(x,y,z,w,h,d,tint,0,-pitch);
 for (const side of [-1, 1]) {
  const lower = Y + 5.79 + .09 / Math.cos(.08) + (24.85 - 23.45) * Math.tan(.08);
  solarBay(standPanel, side * 7.28, lower, 23.45, 13.92, 5.48, .08, api.lite, .08);
  solarBay(standPanel, 2.05 + side * 6.77, H + 8.65, 28.45, 12.82, 2.95, .1, api.lite);
 }
 const newKit = { root, H, B, C, material, path, panel, growth, wild, api, brick: podiumClay, quad, apron }; crown(T, newKit), portico(T, newKit);
 yield;
 const sky = buildSkyField(T, api, root, { firedClay, concrete, path }); root.userData.skyField = sky;
 const metal = material("night fixture housings", 3817796), cool = nightSign(material("cool corridor lenses", 12963280), 2.4, { colour: "#d9edff" }), warm = nightSign(material("warm lower recess lenses", 10588264), 1.28, { colour: "#ffcb73" });
 for (const i of [6, 10, 14, 18, 22, 27, 30]) {
  const [x, z, a] = path(i, 30.04), y = H + 2.12;
  B(x, y, z, 0.29, 0.14, 0.125, 16777215, a, 0, 0, root, metal), B(x + 0.083 * sin(a), y - 0.063, z + 0.083 * cos(a), 0.23, 0.041, 0.071, 16777215, a, 0, 0, root, cool);
 }
 for (const i of [5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27, 29]) {
  const [x, z, a] = path(i + 0.3, 27.9); B(x, H - 0.632, z, 0.16, 0.08, 0.17, 16777215, a, 0, 0, root, metal), B(x, H - 0.685, z, 0.092, 0.027, 0.1, 16777215, a, 0, 0, root, cool);
 }
 for (let row = 1; row < 5; row++) for (const i of [4, 7, 10, 13, 16, 19, 22, 25, 28]) {
  if ((row + i) % 5 === 0) continue; const y = bottom + dy * row - 0.26, [x, z, a] = path(i + 0.65, 24.8); B(x, y, z, 0.1, 0.046, 0.13, 16777215, a, 0, 0, root, cool);
 }
 for (const i of [6, 8, 10, 12, 14, 16, 18, 20, 22, 24]) { const [x, z, a] = path(i + 0.42, 23.95); B(x, bottom - 0.354, z, 0.34, 0.035, 0.064, 16777215, a, 0, 0, root, warm); }
 const letters = (g, w, colour) => {
  g.fillStyle = colour, g.textAlign = "center", g.textBaseline = "middle", g.font = 'bold 141px "Noto Sans CJK SC","Microsoft YaHei","PingFang SC",sans-serif';
  for (const [i, char] of [..."\u62C9\u66FC\u7406\u5DE5\u5927\u5B66"].entries()) g.fillText(char, w / 2, 134 + 253 * i);
 }, banner = material("ribbed entrance column sign", 8620945, 192, 1536, (g, w, h) => {
  g.fillStyle = "#7e8992", g.fillRect(0, 0, w, h), g.fillStyle = "#53626c"; for (let y = 0; y < h; y += 15) g.fillRect(0, y, w, 3); g.fillStyle = "#54616a";
  for (let i = 1; i < 6; i++) g.fillRect(1, 253 * i - 4, w - 2, 5); letters(g, w, "#154283");
 }), bannerInk = makeNightMask(T, 192, 1536, (g, w) => letters(g, w, "#327eff")); bannerInk && nightSign(banner, 3.25, { mask: bannerInk }); const [sx, sz, sa] = path(13.5, 29.23);
 panel(banner, sx, H * 0.529, sz, 1.18, 9.44, sa);
 yield;
 const angle = 0.246, xm = 8.23, zm = 43.39, entry = apron?.delta(xm, zm) ?? 0, frontage = material("street-side parking apron", 5658967, 768, 320, (g, w, h) => {
  g.fillStyle = "#4b4f4e", g.fillRect(0, 0, w, h); for (let j = 0; j < 17e3; j++)
   g.fillStyle = j % 2 ? "#575b58" : "#444845", g.fillRect(j * 223 % w, (j * 67 + (j / w | 0) * 13) % h, j % 4 === 0 ? 2 : 1, 1);
  // The apron now feeds the one-way lane. Its markings follow the kerb in gate coordinates.
 }), parkPoint = (u, v) => {
  const x = xm + u * cos(angle) + v * sin(angle), z = zm - u * sin(angle) + v * cos(angle); return [x, (apron?.delta(x, z) ?? 0) + 0.065, z];
 }; for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) {
  const u = -4.6 + i * 1.15, v = 0.75 + j * 0.983;
  quad( frontage, parkPoint(u, v + 0.983), parkPoint(u + 1.15, v + 0.983), parkPoint(u + 1.15, v), parkPoint(u, v), i / 8, (i + 1) / 8, 1 - (j + 1) / 4, 1 - j / 4 );
 }
 const plinth = material("entrance foreground kerb", 9670528), presentPlinth = new T.Color(9670528), formerPlinth = new T.Color(14145231);
 B(xm, 0.25 + entry, zm, 10.63, 0.49, 1.49, 16777215, angle, 0, 0, root, plinth);
 for (let i = -4; i <= 4; i++) { const d = i * 1.17; api.block( xm + d * cos(angle), zm - d * sin(angle), 1.29, 1.46, 0, apron ? { minY: entry - 0.24, maxY: entry + 1.06 } : void 0 ); }
 const maintained = new T.Group(), overgrown = new T.Group();
 maintained.name = "Arena / entrance planting", overgrown.name = "Arena / reclaimed entrance planting", maintained.userData.gradeAnchor = [0, 0], (api.present ?? root).add(maintained), growth.add(overgrown);
 const gravel = material( "white gravel", 15395298, 512, 68, (g, w, h) => stipple(g, w, h, "#f4f3ee", 0.72) ); B(xm, 0.535 + entry, zm, 10.51, 0.11, 1.41, 16777215, angle, 0, 0, maintained, gravel);
 const greens = [5599017, 7901489, 8824381, 4414755]; B(xm, 0.59 + entry, zm, 10.51, 0.28, 1.41, 4217649, angle, 0, 0, overgrown); for (let i = 0; i < 76; i++) {
  const d = (rnd() - 0.5) * 10.36, k = (rnd() - 0.5) * 1.44, y = 0.67 + entry + rnd() * 0.14, w = 0.63 + rnd() * 0.6, h = 0.4 + rnd() * 0.42, depth = 0.58 + rnd() * 0.48;
  if (put( bush, xm + d * cos(angle) + k * sin(angle), y, zm - d * sin(angle) + k * cos(angle), w, h, depth, greens[i % 4], 0, 0, 0, overgrown ), i >= 33) continue;
  const rear = i < 23, u = rear ? (i - 11) * 0.396 + d * 0.012 : (i < 28 ? -4.78 : 4.78) + d * 0.015, v = rear ? -0.46 + k * 0.03 : ((i - 23) % 5 - 2) * 0.2; put(
   bush, xm + u * cos(angle) + v * sin(angle), entry + 0.59 + 0.28 * h, zm - u * sin(angle) + v * cos(angle), w * 0.65, h * (rear ? 1 : 1.35), depth * 0.44, greens[i % 4], angle, 0, 0, maintained
  );
 }
 const entryLetters = buildArenaMark(T, root, xm, entry, zm, angle); skin(wild, 30.75, H - 4.33, 30.53, H - 0.19, 0.18, 0.1, growth, (i) => i % 17 < 8);
 for (let i = 0; i < N; i++) if (i % 5 < 3 && !clearEnd(i)) {
  const [x, z, a] = path(i + 0.5, 29.22); panel(wild, x, 13.89, z, 1.72, 12.3, a, growth); for (let j = 0; j < 4; j++) {
   const px = x + (rnd() - 0.5) * 1.2, pz = z + (rnd() - 0.5) * 1.2, w = 0.78 + rnd(), h = 0.39 + 0.36 * rnd(), d = 0.93 + rnd();
   apron && Math.abs(px + 30.3) < 1.25 && pz > -1.15 && pz < 7.15 || put(bush, px, 0.19 + (apron?.delta(px, pz) ?? 0), pz, w, h, d, j % 2 ? 4874281 : 6847799, a, 0, 0, growth);
  }
 }
 yield;
 for (const { m, group, p, uv, idx } of surfaces.values()) {
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(p, 3)), g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)), g.setIndex(idx), g.computeVertexNormals(), g.computeBoundingSphere();
  const mtl = group === root ? m : m.clone(), mesh = new T.Mesh(g, mtl);
  mesh.name = m.name, mesh.receiveShadow = !0, mesh.castShadow = group === root && (m === soffit || m === concrete || m === slab), group.add(mesh);
 }
 for (const { geo, group, rows, finish } of instances.values()) {
  const mesh = new T.InstancedMesh(geo, group === root ? finish : finish.clone(), rows.length); finish === damp && (mesh.renderOrder = 2), rows.forEach(([mat, col], i) => {
   mesh.setMatrixAt(i, mat), mesh.setColorAt(i, col);
  }), mesh.computeBoundingSphere(), mesh.castShadow = (group === root || group === maintained || group === overgrown) && !finish.userData.bayuTrim, mesh.receiveShadow = !0, mesh.name = "Arena / " + geo.type, group.add(mesh);
 }
 const pockets = []; for (const layer of new Set([root, growth, api.present].filter(Boolean))) {
  const detail = new T.Group(); detail.name = "Bayu \xB7 near fixtures";
  for (const obj of layer.children.slice()) obj.isMesh && (obj.material.userData.bayuTrim || /^Bayu · /.test(obj.material.name)) && detail.add(obj);
  detail.children.length && (pockets.push(detail), layer.add(detail));
 }
 let visible = !0, lastBlend = -1; return root.userData.updateLighting = (blend, time = 0, player) => {
  const distance = player ? Math.hypot(player.x, player.z) : 0, next = visible ? distance < 97 : distance < 83;
  if (next !== visible) { for (const group of pockets) group.visible = next; visible = next; }
  entryLetters.visible = root.userData.entranceDetail.visible = visible, root.userData.standDetail.visible = !player || player.y > 14 && distance < 91, sky.update(player), bayu.update(blend, time, visible);
  if (blend !== lastBlend) { lastBlend = blend; entryLetters.userData.updateFinish(blend), root.userData.updatePorticoLenses(blend), plinth.color.copy(presentPlinth).lerp(formerPlinth, blend); }
 }, root;
}
export { buildArena };
