import { citcFrontage } from "./citc-frontage.mjs";
import { campusProfile } from "../campus-height.mjs";
import { CITC, citcSteps } from "./citc-coordinates.mjs";
import { SKY, roofAt, reflection, citcGlass } from "./citc-optics.mjs";
import { PI, TAU, S2, mid, geoCache, makeGeo, makeTex, makeCanvasTex, instancer, putAll } from "./pack-util.mjs";
const HALF = PI / 2, { floor: G, first: F, centre: U, east: E, west: W, inner: I, glazing: R } = CITC;
const artDefs = {
 open: [0, 0, 512, 72, "OPEN LAB", "Makmal Terbuka"], training: [512, 0, 512, 72, "TRAINING ROOM", "Bilik Latihan"], discuss: [0, 72, 512, 72, "GROUP STUDY", "Bilik Perbincangan"],
 hall: [512, 72, 512, 72, "CITC", "Cyber Centre"], service: [0, 144, 512, 72, "INFORMATION", "Maklumat"], stairs: [512, 144, 512, 72, "\u2190  1   /   TRAINING ROOMS", "Bilik Latihan"],
 exit: [0, 216, 220, 72, "KELUAR"], upper: [220, 216, 292, 72, "LEVEL  1"], entry: [512, 216, 232, 72, "MASUK"], data: [0, 288, 512, 288], desktop: [512, 288, 512, 288], slides: [0, 576, 512, 288],
 slide: [512, 576, 512, 288], note: [0, 864, 512, 160], lettering: [512, 864, 512, 160]
};
const rectFor = (k) => { if (!artDefs[k]) throw Error("Unknown CITC art " + k); const [x, y, w, h] = artDefs[k]; return [(x + 1) / 1024, 1 - (y + h - 1) / 1024, (w - 2) / 1024, (h - 2) / 1024]; };
function citcAtlas(T, lite) {
 const q = lite ? .75 : 1;
 return makeCanvasTex(T, 1024 * q, 1024 * q, (c) => {
  c.scale(q, q);
  const rc = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); }, dk = (x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  const lb = (s, x, y, h, col, w = 500, wt = 700, al = "center") => { c.font = `${wt} ${h}px Arial, sans-serif`; c.textAlign = al; c.textBaseline = "middle"; c.fillStyle = col; c.fillText(s, x, y, w); };
  const paper = "#f4f7f4", night = "#283238", orange = "#ef612d";
  for (const [key, [x, y, w, h, str, sub]] of Object.entries(artDefs)) {
   c.save(); c.translate(x, y); c.beginPath(); c.rect(0, 0, w, h); c.clip();
   if (str) rc(0, 0, w, h, key === "exit" ? "#138265" : night), key !== "exit" && rc(6, 7, 8, h - 14, orange), lb(str, w / 2, sub ? 25 : 37, sub ? 36 : 41, paper, w - 42), sub && lb(sub, w / 2, 55, 19, "#ced5d2", w - 45, 500);
   else if (key === "note") { rc(0, 0, w, h, "#902e38"); for (let j = 0; j < 5; j++) { const u = 14 + j * 99, v = 10 + 10 * Math.sin(j * 3.2); rc(u, v, 87, 128, paper); rc(u + 6, v + 12, 66, 9, ["#ef7845", "#386173", "#8c5e39"][j % 3]); for (let m = 0; m < 9; m++) rc(u + 6, v + 30 + m * 9, 50 + 12 * Math.sin((m + 5) * j), 3, "#b1babb"); dk(u + 44, v + 7, 3.7, "#ac9a47"); } }
   else if (key === "lettering") { c.scale(w / 176, h / 272); rc(0, 0, 176, 272, "#375f54"); rc(14, 14, 148, 2, "#b0ccac"); lb("C I T C", 16, 39, 23, paper, 146, 700, "left"); lb("people", 16, 74, 17, "#d2e4cd", 144, 400, "left"); lb("& technology", 16, 94, 17, paper, 144, 700, "left"); for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) i + j > 1 && dk(27 + 30 * i, 122 + 28 * j, 4 + (i + 2 * j) % 8, ["#9eba72", "#91beaa", "#b7c7aa", "#638b81"][(2 * i + j) % 4]); }
   else {
    const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, "#164983"); gr.addColorStop(1, "#55a2b6"); rc(0, 0, w, h, gr); dk(370, 105, 124, "#327bb7"); dk(399, 146, 118, "#398cc1");
    if (key === "desktop") { lb("C I T C", 265, 136, 31, "#d7edfe"); for (let i = 0; i < 6; i++) rc(12, 12 + 37 * i, 15, 16, i % 2 ? "#e4f5fc" : "#aeddbb"); }
    else {
     const xp = key === "slide" ? 0 : 40, yp = key === "slide" ? 0 : 21; rc(xp, yp, w - 2 * xp, h - 2 * yp, paper); rc(xp, yp, w - 2 * xp, 22, key === "data" ? "#2c8262" : "#265684");
     if (key === "data") { for (let j = 0; j < 15; j++) { rc(46, 52 + j * 13, 414, 1, "#b3c4c7"); for (let i = 0; i < 9; i++) rc(46 + i * 46, 53, 1, 187, "#b3c4c7"), rc(52 + i * 46, 55 + j * 13, 19 + 5 * Math.sin((i + 1) * j), 3, j % 6 ? "#c3d1d3" : "#859da2"); } rc(173, 72, 257, 151, "#f4f8fa"); }
     if (key === "slides") { rc(42, 50, 82, 219, "#c6d3df"); for (let j = 0; j < 4; j++) rc(50, 56 + j * 49, 65, 39, "#f9faf9"); }
     if (key === "slide") { lb("Visualising data", 32, 60, 25, "#253746", 370, 700, "left"); lb("01    /    COMPARING VALUES", 32, 89, 12, "#607c87", 335, 600, "left"); for (let i = 0; i < 6; i++) rc(32, 126 + i * 15, 112 + 16 * Math.sin(i), 6, "#a4b8bc"); }
     for (let j = 0; j < 7; j++) { const h2 = 37 + 43 * Math.sin(j * 1.8 + 1) + 8 * j; rc(192 + j * 32, 210 - h2, 20, h2, j === 4 ? orange : "#2c8987"); }
     rc(183, 211, 235, 2, "#495e66");
    }
    if (key !== "slide") { rc(0, 274, 512, 14, "#143963"); for (let j = 0; j < 9; j++) rc(10 + 17 * j, 277, 9, 8, "#9ac2db"); }
   }
   c.restore();
  }
 }, { name: "CITC \xB7 offline screens and signs", aniso: lite ? 2 : 4 });
}
function makeCitcKit(k) {
 const { T, a, lite, anchor, angle, world } = k, gc = geoCache(T), inst = instancer(T), gradeAnchor = Object.freeze([...anchor]), stats = { draws: 0, triangles: 0, instances: 0, stations: 0, levels: {}, glassPanels: 0 }, collision = [], surfaces = [], labels = [], atlas = citcAtlas(T, lite);
 const grp = (tg, n, rg) => { const o = new T.LOD(), inn = new T.Group(); o.name = "CITC \xB7 " + n; inn.name = o.name + " / detail"; o.position.set(anchor[0], 0, anchor[1]); o.rotation.y = angle; o.addLevel(inn, 0); o.addLevel(new T.Group(), rg, .11); tg.add(o); return inn; };
 const layers = { room: grp(a.scene, "interiors", lite ? 44 : 62), lamp: grp(a.present || a.scene, "active displays", lite ? 42 : 57), aged: grp(a.after || a.scene, "after the rains", lite ? 43 : 58) };
 const bodyM = new T.MeshStandardMaterial({ name: "CITC \xB7 painted plaster and furniture", roughness: .67, metalness: .025, vertexColors: !0 });
 bodyM.customProgramCacheKey = () => "citc-roof-bounce-3";
 bodyM.onBeforeCompile = (s) => { s.vertexShader = "varying vec3 vCitcLocal;\n" + s.vertexShader.replace("#include <project_vertex>", "#ifdef USE_INSTANCING\nvCitcLocal=(instanceMatrix*vec4(transformed,1.)).xyz;\n#else\nvCitcLocal=transformed;\n#endif\n#include <project_vertex>"); s.fragmentShader = "varying vec3 vCitcLocal;\n" + s.fragmentShader.replace("#include <opaque_fragment>", "float skylit=(1.-smoothstep(2.,10.,abs(vCitcLocal.x-.65)))*(1.-smoothstep(9.,16.,abs(vCitcLocal.z)));vec3 nw=inverseTransformDirection(normal,viewMatrix);float bounce=(.058+skylit*.185)*(.23+.77*smoothstep(-.56,.62,nw.y))*(.74+.26*smoothstep(.07,.63,vCitcLocal.y));outgoingLight*=mix(.92,1.,smoothstep(-.8,.32,nw.y));outgoingLight+=diffuseColor.rgb*bounce*vec3(.89,.95,1.);\n#include <opaque_fragment>"); };
 const tileM = new T.MeshStandardMaterial({ name: "CITC \xB7 polished jointed tile", color: 0xffffff, roughness: .43, metalness: .026, vertexColors: !0 });
 tileM.customProgramCacheKey = () => "citc-reflected-tiles-4-" + lite;
 tileM.onBeforeCompile = (s) => { s.vertexShader = "varying vec3 vCitcTile;\n" + s.vertexShader.replace("#include <project_vertex>", "vCitcTile=transformed;\n#include <project_vertex>"); s.fragmentShader = "varying vec3 vCitcTile;\n" + s.fragmentShader.replace("#include <opaque_fragment>", `vec2 kmp=(vCitcTile.xz-vec2(.65,0.))/.81,kp=abs(fract(kmp+.5)-.5),ka=max(vec2(.002),fwidth(kmp)),ki=vec2(1.)-smoothstep(vec2(.001),ka*.75+.005,kp),kl=floor(kmp+.5);float kj=max(ki.x*min(1.,.009/ka.x),ki.y*min(1.,.009/ka.y)),kt=(1.-smoothstep(2.55,6.3,abs(vCitcTile.x-.65)))*(1.-smoothstep(10.,14.,abs(vCitcTile.z))),kn=fract(sin(mod(dot(kl,vec2(12.9898,78.233)),6.2831853))*43758.5453),wear=.5+.5*sin(vCitcTile.x*.91+sin(vCitcTile.z*.63));outgoingLight*=.925+.066*kn+.032*wear;outgoingLight+=diffuseColor.rgb*(.061+.122*kt)*vec3(.91,.96,1.);\n${lite ? "" : reflection}\noutgoingLight*=1.-.23*kj;\n#include <opaque_fragment>`); };
 const cData = new Uint8Array(16384); for (let j = 0; j < 64; j++) for (let i = 0; i < 64; i++) { const idx = 4 * (j * 64 + i), fd = Math.max(0, 1 - (Math.abs((i + .5) / 64 - .5) * 2) ** 3.35 - (Math.abs((j + .5) / 64 - .5) * 2) ** 3.35); cData[idx] = cData[idx + 1] = cData[idx + 2] = 255; cData[idx + 3] = Math.round(115 * fd * fd); }
 const mat = {
  body: bodyM, tile: tileM, glass: citcGlass(T), glow: new T.MeshBasicMaterial({ name: "CITC \xB7 diffuse lighting panels", vertexColors: !0, toneMapped: !1 }),
  print: new T.MeshBasicMaterial({ name: "CITC \xB7 hand-authored signage", map: atlas, vertexColors: !0, toneMapped: !1 }),
  screen: new T.MeshBasicMaterial({ name: "CITC \xB7 locally drawn displays", map: atlas, vertexColors: !0, toneMapped: !1 }),
  shade: new T.MeshBasicMaterial({ name: "CITC \xB7 floor contact", vertexColors: !0, transparent: !0, map: makeTex(T, cData, 64, 64, { repeat: !1 }), depthWrite: !1, forceSinglePass: !0, toneMapped: !1 }),
  leaf: new T.MeshStandardMaterial({ name: "CITC \xB7 weathered foliage", vertexColors: !0, roughness: .92, side: T.DoubleSide })
 };
 const shF = (y, ny) => .89 + .15 * y + .04 * ny;
 const shapes = {
  box: gc.shaded("citc-box", () => new T.BoxGeometry(), shF),
  soft: gc.m.get("citc-soft") ?? (() => { const p = [], idx = [], c = [], uv = []; for (const y of [-.5, -.38, .38, .5]) { const t = Math.abs(y) > .48 ? .444 : .5; for (let i = 0; i < 8; i++) { const x = [-1, -.77, .77, 1, 1, .77, -.77, -1][i] * t, z = [.77, 1, 1, .77, -.77, -1, -1, -.77][i] * t, a2 = y < -.42 ? .6 : y > .42 ? 1 : .86 + .22 * y; p.push(x, y, z); c.push(a2, a2, a2); uv.push(.5 + x, .5 + z); } } for (let j = 0; j < 3; j++) for (let i = 0; i < 8; i++) { const a2 = 8 * j + i, b = 8 * j + (i + 1) % 8; idx.push(a2, b, b + 8, a2, b + 8, a2 + 8); } for (let i = 1; i <= 6; i++) idx.push(0, i + 1, i, 24, 24 + i, 25 + i); const g = makeGeo(T, { p, uv, c, idx, sphere: !1 }); return gc.m.set("citc-soft", g), g; })(),
  leg: gc.shaded("citc-leg-" + +lite, () => new T.CylinderGeometry(.5, .5, 1, lite ? 5 : 8), shF),
  pod: gc.shaded("citc-pod", () => new T.CylinderGeometry(.5, .5, 1, 8, 1, !1, PI / 8), shF)
 };
 const col = new T.Color(), units = new Map(), surfs = new Map();
 const queue = (sh, c, kd, ph, mat4) => { const id = `${ph} / ${kd} / ${sh}`; units.has(id) || units.set(id, { id, shape: sh, kind: kd, phase: ph, items: [] }); units.get(id).items.push([mat4, c]); stats.instances++; };
 const part = (sh, u, y, v, w, h, d, c, yaw = 0, kd = "body", ph = "room", rx = 0, rz = 0) => { if (!(w > 0 && h > 0 && d > 0)) throw Error("Invalid CITC part " + [sh, u, y, v, w, h, d]); queue(sh, c, kd, ph, inst.compose(u, y, v, w, h, d, yaw, rx, rz)); };
 const box = (...p) => part("box", ...p);
 const beam = (fr, to, r, c, kd = "body", ph = "room", dep = r) => { const m = inst.beam(fr, to, r, dep); if (!m) throw Error("Invalid CITC beam"); queue("box", c, kd, ph, m); };
 const contact = (u, v, w, d, minY, maxY, why, yaw = 0) => { if (!(w > 0 && d > 0 && minY < maxY)) throw Error("Invalid CITC contact " + why); const [x, z] = world(u, v), b = { x, z, w, d, yaw: angle + yaw, minY, maxY, why, gradeAnchor }; collision.push(b); a.block(x, z, w, d, b.yaw, { minY, maxY, gradeAnchor }); };
 const wall = (u, v, w, d, y, end, c, why = "partition") => { box(u, mid(y, end), v, w, end - y, d, c); contact(u, v, w, d, y, end, why); };
 const support = ({ id, u, v, w, d, y, priority = 12 }) => { const [x, z] = world(u, v), s = { id, x, z, w, d, y, yaw: angle, priority, gradeAnchor }; surfaces.push(s); a.support({ ...s }); };
 const quad = (pts, c, kd = "body", ph = "room", rc = [0, 0, 1, 1], sh = null) => {
  const id = `${ph} / ${kd}`; surfs.has(id) || surfs.set(id, { id, kind: kd, phase: ph, p: [], uv: [], c: [], idx: [] });
  const s = surfs.get(id), bs = s.p.length / 3, [x, y, w, h] = rc; col.set(c);
  for (let i = 0; i < 4; i++) { const t = sh ? sh[i] : 1; s.p.push(...pts[i]); s.uv.push(x + (i === 1 || i === 2 ? w : 0), y + (i > 1 ? h : 0)); s.c.push(col.r * t, col.g * t, col.b * t); }
  s.idx.push(bs, bs + 1, bs + 2, bs, bs + 2, bs + 3); kd === "glass" && stats.glassPanels++;
 };
 const face = (u, y, v, w, h, c, yaw = 0, kd = "body", ph = "room", rc, gr = null) => { const dx = Math.cos(yaw) * w * .5, dz = -Math.sin(yaw) * w * .5; quad([[u - dx, y - h / 2, v - dz], [u + dx, y - h / 2, v + dz], [u + dx, y + h / 2, v + dz], [u - dx, y + h / 2, v - dz]], c, kd, ph, rc, gr); };
 const top = (u, y, v, w, d, c, kd = "body", ph = "room", gr = null, yaw = 0) => { const cs = Math.cos(yaw), sn = Math.sin(yaw), p = (i, j) => [u + cs * i + sn * j, y, v + cs * j - sn * i]; quad([p(-w / 2, d / 2), p(w / 2, d / 2), p(w / 2, -d / 2), p(-w / 2, -d / 2)], c, kd, ph, void 0, gr); };
 const sticker = (key, u, y, v, w, h, yaw = 0, disp = !1) => { disp || labels.push({ key, u, y, v, w, h, yaw }); face(u, y, v, w, h, 0xffffff, yaw, disp ? "screen" : "print", disp ? "lamp" : "room", rectFor(key)); };
 const shade = (u, y, v, w, d, yaw = 0) => top(u, y + .007, v, w, d, 0x3c3c38, "shade", "room", null, yaw);
 const emit = (o, b, n) => { o.name = "CITC \xB7 " + b.id; o.castShadow = !1; o.receiveShadow = b.kind === "body" || b.kind === "tile" || b.kind === "leaf"; b.kind === "shade" && (o.renderOrder = 1); b.kind === "glass" && (o.renderOrder = 4); o.computeBoundingSphere?.(); layers[b.phase].add(o); stats.draws++; stats.triangles += n; stats.levels[b.phase] = (stats.levels[b.phase] || 0) + n; };
 const finish = () => {
  for (const b of units.values()) { const g = shapes[b.shape], o = new T.InstancedMesh(g, mat[b.kind], b.items.length); b.items.forEach(([M, c], i) => { o.setMatrixAt(i, M); o.setColorAt(i, col.set(c)); }); emit(o, b, (g.index?.count ?? g.attributes.position.count) / 3 * b.items.length); }
  for (const b of surfs.values()) emit(new T.Mesh(makeGeo(T, { p: b.p, uv: b.uv, c: b.c, idx: b.idx }), mat[b.kind]), b, b.idx.length / 3);
  return { stats, collision, surfaces, labels, datum: G };
 };
 return { T, stats, lite, box, part, beam, contact, wall, support, quad, face, top, sticker, shade, finish };
}
function constructCitc(b) {
 const pl = 0xf4f0e7, cl = 0xe1e7e3, wh = 0xf7f7ef, sv = 0xa4aca9, tr = 0x65777a, ink = 0x2c3a40, or = 0xf75e2a, lo = 0x989f9a;
 const glz = (ax, bs, l, h, y, hd, o = {}) => {
  const { sill = 0, bar = !1, tint = 0xbbddd6, frame = tr, spacing = 1.31, why = "glazing" } = o, sd = ax === "v", yaw = sd ? HALF : 0, p = (t) => sd ? [bs, t] : [t, bs], [u, v] = p(mid(l, h)), len = h - l, clr = hd - y - sill, rib = (ht, th, d, c) => b.box(u, ht, v, sd ? d : len, th, sd ? len : d, c);
  b.contact(u, v, sd ? .1 : len, sd ? len : .1, y, hd, why); sill > 0 && rib(y + sill / 2, sill, .14, pl); rib(y + sill + .044, .088, .097, frame); rib(hd - .038, .076, .09, frame); b.face(u, y + sill + clr / 2, v, len, clr, tint, yaw, "glass", "room", void 0, [.74, .89, 1, 1]);
  const n = Math.ceil(len / spacing); for (let j = 0; j <= n; j++) { const [a, c] = p(l + len * j / n); b.box(a, y + sill + clr / 2, c, sd ? .102 : .045, clr, sd ? .045 : .102, !j || j === n ? sv : frame); }
  b.lite || (rib(y + sill + .086, .022, .107, 0x565f60), rib(hd - .077, .023, .104, 0x565f60)); if (bar) for (const ht of [1.12, 1.178, 1.236]) rib(y + ht, .029, .023, or);
 };
 const lnt = (ax, bs, l, h, y, tp, c = pl) => { const sd = ax === "v"; b.box(sd ? bs : mid(l, h), mid(y, tp), sd ? mid(l, h) : bs, sd ? .17 : h - l, tp - y, sd ? h - l : .17, c); };
 const sgn = (k, u, y, v, w, yaw = 0) => { b.box(u, y, v, w + .015, w * .143 + .011, .044, ink, yaw); b.sticker(k, u + .024 * Math.sin(yaw), y, v + .024 * Math.cos(yaw), w, w * .141, yaw); };
 const vnt = (u, y, v, d, ax = "u") => { const sd = ax === "v"; b.box(u, y, v, sd ? .028 : d, .174, sd ? d : .028, tr); if (!b.lite) for (let j = -1; j <= 1; j++) b.box(u, y + j * .046, v, sd ? .039 : d, .016, sd ? d : .039, sv); };
 const dlt = (u, y, v, n, du, dv) => { for (let i = 0; i < n; i++) { const x = u + du * i, z = v + dv * i; b.box(x, y, z, .77, .055, .499, sv); b.box(x, y - .03, z, .706, .031, .436, 0xb4c2be); b.quad([[x - .355, y - .055, z - .216], [x + .355, y - .055, z - .216], [x + .355, y - .055, z + .216], [x - .355, y - .055, z + .216]], 0xfcf8f1, "glow", "lamp"); if (!b.lite) for (const d of [-.077, .077]) b.box(x, y - .056, z + d, .725, .016, .014, 0xc6ccc6); } };
 // ground & gallery deck
 b.support({ id: "citc-ground", u: 0, v: -.885, w: 30.53, d: 39.36, y: G, priority: 12 });
 b.top(0, G, -1.03, 30.27, 38.87, 0xe0dfd9, "tile"); b.top(2.91, G + .001, 18.45, 3.09, .84, 0xdadad3, "tile"); b.top(U, G + .002, -1.01, 9.465, 26.12, wh, "tile", "room", [.91, 1, .97, .92]);
 for (const s of S2) { const x = U + s * 5.622; b.top(x, G + .003, -1.008, 1.779, 26.463, 0xabaeac, "tile"); for (let j = 0; j < 84; j++) b.top(x, G + .005, -14.081 + j * .315, 1.777, j % 4 === 2 ? .16 : .123, 0xc9cbc6, "body"); }
 for (const [id, l, r, bk, fr, pr = 15] of [["east-gallery", -15.15, 15.15, E, 14.17, 18], ["west-gallery", -15.15, 15.15, -20.18, W], ["south-gallery", -15.15, U - I, W, E], ["north-gallery", U + I, 15.15, W, E], ["south-landing", -15.15, -8.87, 14.17, 16.67], ["east-landing", -1.27, 15.15, 14.17, 16.67], ["entry-mezzanine", -15.15, 15.15, 16.67, 18.16]]) {
  const u = mid(l, r), v = mid(bk, fr), w = r - l, d = fr - bk; b.box(u, F - .149, v, w, .289, d, pl); b.top(u, F, v, w, d, 0xe1e2dd, "tile"); b.support({ id: "citc-" + id, u, v, w, d, y: F, priority: pr }); b.contact(u, v, w, d, F - .294, id === "south-landing" ? F - .212 : F - .005, "first-floor slab");
 }
 for (const s of S2) {
  const u = U + s * (I + .075), x = U + s * (R - .111);
  b.wall(u, mid(W, E), .161, E - W, F - .55, F + 1.01, wh, "first-floor parapet");
  putAll(b.box, [[u, F + 1.035, mid(W, E), .19, .053, E - W, 0xc8d0ca], [u, F - .367, mid(W, E), .186, .032, E - W, sv], [u + s * .08, 6.63, mid(W, E), .32, .584, E - W, pl], [u + s * 1.2, 6.422, mid(W, E), 2.18, .147, E - W, wh], [x, 7.675, mid(W, E), .09, 1.618, E - W, 0x63797a], [x - s * .097, 7.08, mid(W, E), .077, .134, E - W, sv], [u, 7.806, mid(W, E), .05, .055, E - W, sv]]);
  for (let j = 0; j < 11; j++) vnt(u - s * .09, F - .213, W + .82 + j * 2.2, .275, "v");
  for (let j = 0; j < 19; j++) b.box(x - s * .082, 7.653, W + .42 + 1.274 * j, .068, 1.72, .077, 0xc6d2ce);
  for (let j = 0; j < 16; j++) b.box(u, 7.338, W + .74 + j * 1.489, .048, .923, .047, sv);
  dlt(U + s * 5.35, 6.327, W + 1.72, 7, 0, 3.38); dlt(U + s * 5.41, F - .329, W + 1.54, 8, 0, 2.98);
 }
 const fr = W + .055;
 b.wall(U, E + .075, 2 * I + .08, .16, F - .49, F + 1.018, wh, "east gallery overlook"); b.wall(U, fr, 6.84, .244, F - .391, F + .37, or, "training-room sill"); b.wall(U, fr, .354, .455, G, F - .31, wh, "atrium pier"); b.shade(U, G, fr, 1.25, 1.35);
 putAll(b.box, [[U, F + 1.044, E + .075, 2 * I + .15, .06, .2, 0xc3c9c5], [U, 6.571, E + .049, 2 * I + .115, .554, .26, wh], [U, 7.701, E + .125, 2 * I + .17, 1.677, .144, 0x52666b], [U, 6.963, E + .004, 8.52, .111, .084, sv], [U, 8.355, fr, 6.83, .455, .25, or], [U, 6.401, fr - .024, 6.671, .439, .18, 0x738b8c], [U, 7.338, fr - .041, 6.634, 1.643, .143, 0x41545b], [U, F - .431, fr, 8.54, .213, .31, wh], [U, G + .105, fr, .398, .21, .492, lo]]);
 for (let i = -3; i <= 3; i++) b.box(U + i * 1.19, 7.715, E + .029, .065, 1.674, .099, 0xa1b1ad);
 for (const s of S2) b.wall(U + s * 3.835, fr, .843, .246, F - .389, 8.572, or, "orange end return"), b.box(U + s * 3.355, 5.954, fr + .024, .085, 4.336, .148, sv);
 glz("u", fr, U - 3.326, U + 3.326, F + .36, 6.2, { frame: sv, spacing: 1.7, why: "training room glass" });
 for (let j = -2; j <= 2; j++) b.box(U + j * 1.651, 7.325, fr + .064, .056, 1.637, .079, sv);
 for (const h of [3.91, 6.154, 6.581, 7.287, 8.112]) b.box(U, h, fr + .073, 6.73, .059, .088, 0xc9d4d0);
 for (const u of [U - 2.53, U - .87, U + .87, U + 2.53]) b.box(u, 5.988, fr - .347, 1.19, .039, .242, 0xd5e1dd), b.box(u, 5.96, fr - .343, 1.08, .021, .177, 0xdfebe5, 0, "glow", "lamp");
 for (const [l, r, bk, f] of [[-15.25, U - I, W, E], [U + I, 15.25, W, E], [-15.25, 15.25, E, 18.2], [-15.25, 15.25, -20.22, W]]) b.box(mid(l, r), 6.63, mid(bk, f), r - l, .493, f - bk, cl);
 for (const x of [U - 2.78, U, U + 2.78]) dlt(x, 6.34, 13.373, 1, 0, 0);
 // staircase
 const { stair: st } = CITC, steps = citcSteps(), dz = st.width * .5;
 steps.forEach((s, i) => { const { u, v, w, d, y } = s; b.box(u, mid(y, G), v, w, y - G, d, 0xe6e2d8); b.box(u + w / 2 - .026, y - .022, v, .054, .039, d + .02, 0x614738); b.box(u, y - .008, v, w - .06, .014, d - .021, 0xe1dfd2); b.support({ ...s, priority: 45 + i }); y - G > .536 && b.contact(u, v, w, d, -.05, y - .514, "stair undercroft"); });
 const rngs = [[-1.27, -4.32, G, mid(G, F)], [-4.32, -5.82, mid(G, F), mid(G, F)], [-5.82, -8.87, mid(G, F), F]];
 for (const sg of S2) {
  const v = st.v + sg * (dz + .036); b.contact(-5.07, v, 7.63, .095, G, F + 1.05, "stair glass and edge rail");
  for (const [l, r, bt, tp] of rngs) {
   const n = bt === tp ? 2 : 4;
   for (let i = 0; i < n; i++) { const p = i / n, q = (i + 1) / n, x1 = l + (r - l) * p - .005, x2 = l + (r - l) * q + .005, y1 = bt + (tp - bt) * p, y2 = bt + (tp - bt) * q; b.quad([[x2, y2 + .055, v], [x1, y1 + .055, v], [x1, y1 + 1.018, v], [x2, y2 + 1.018, v]], 0x75b5a5, "glass", "room", void 0, [.52, .61, 1, .97]); b.box(x1, y1 + .528, v, .037, 1.066, .047, 0x7c918f); if (!b.lite) for (const q2 of [.184, .864]) b.box(x1, y1 + q2, v, .102, .053, .079, tr); }
   b.beam([l, bt + 1.051, v], [r, tp + 1.051, v], .066, 0x70817f, "body", "room", .072); b.beam([l, bt + .056, v], [r, tp + .056, v], .062, 0x938b7e, "body", "room", .066);
  }
  for (let i = 0; i <= 9; i++) b.box(-8.87 + i * 7.6 / 9, F + .525, v, .052, 1.061, .055, sv);
  for (const h of [.433, .73, 1.058]) b.box(-5.07, F + h, v, 7.65, .05, .061, tr);
 }
 b.contact(-1.265, st.v, .115, 2.53, F - .22, F + 1.09, "upper landing end guard"); for (const h of [.44, .758, 1.058]) b.box(-1.27, F + h, st.v, .072, .049, 2.53, tr);
 b.box(-1.26, F + .542, st.v, .059, 1.09, .059, sv); b.contact(-8.923, st.v, .094, 2.449, -.25, F - .26, "upper stair return"); b.box(-8.921, mid(F, G), st.v, .095, F - G, 2.36, cl);
 b.wall(-11.46, 15.5, .17, 5.35, F, 6.391, or, "stair end wall"); b.sticker("upper", -11.37, F + 1.65, st.v, 1.96, .49, HALF); b.box(-11.346, F + .132, st.v, .088, .263, 5.05, lo); dlt(-10.05, 6.34, st.v, 4, 2.96, 0);
 b.wall(-13.22, 15.51, 3.49, 5.3, F, 6.39, pl, "upper landing return"); b.wall(-12.04, 15.292, 6.35, 5.672, G, F - .3, pl, "lobby return");
 // foyer
 for (const [l, r] of [[-15.1, -.97], [5.636, 15.1]]) b.wall(mid(l, r), 12.26, r - l, .186, G, F - .27, pl, "lobby backing"), b.box(mid(l, r), G + .066, 12.365, r - l, .127, .026, lo);
 glz("u", 12.26, -.97, .31, G, 2.872, { bar: !0, frame: tr }); glz("u", 12.26, 3.385, 5.639, G, 2.872, { bar: !0, frame: tr }); lnt("u", 12.26, -.97, 5.638, 2.865, F - .27);
 for (const x of [-.902, .31, 3.385, 5.557]) b.box(x, 1.483, 12.26, .058, 2.83, .138, sv); for (let j = 0; j < 3; j++) vnt(-.49 + 2.858 * j, 3.092, 12.352, 1.515);
 sgn("hall", 2.029, 3.092, 12.401, 1.699); b.sticker("exit", 2.91, 2.864, 17.929, 1.157, .337, PI); b.sticker("entry", 2.91, 2.864, 18.003, 1.157, .337); b.sticker("stairs", -2.851, 2.248, 12.365, 2.594, .365); b.sticker("note", 7.49, 1.727, 12.424, 2.678, .882); b.sticker("service", 8.997, 1.8, 15.452, 2.134, .3, -HALF);
 putAll(b.box, [[2.91, 2.864, 17.966, 1.184, .358, .067, ink, PI], [-2.87, 1.701, 12.371, 1.396, .063, .052, or], [7.49, 1.727, 12.383, 2.773, .988, .073, sv], [1.827, G + .004, 16.442, 2.893, .01, 1.124, 0x707674], [8.402, .623, 15.452, .895, 1.045, 2.87, 0x718286], [8.35, 1.131, 15.452, 1.021, .091, 2.97, 0xd5bea2], [7.948, .844, 15.452, .061, .097, 2.837, or]]);
 for (const d of S2) b.box(-3.457, 1.7 + d * .115, 12.373, .32, .06, .057, or, 0, "body", "room", 0, d * .784);
 b.wall(9.124, 15.172, .208, 5.835, G, F - .291, cl, "lobby east return"); b.wall(12.146, 15.174, 5.895, 5.835, G, F - .295, cl, "lobby back wall"); b.wall(-.055, 17.527, .113, 1.14, G, F - .3, pl, "stair wall");
 for (const x of [1.641, 5.793]) dlt(x, F - .325, 13.41, 2, 0, 3.334); b.contact(8.411, 15.452, 1.068, 2.907, G, 1.195, "information counter"); b.shade(8.323, G, 15.452, 1.83, 3.619);
 // room glazing
 for (const s of S2) {
  const x = U + s * R, fa = -s * HALF, out = s < 0 ? -14.112 : 14.927;
  for (const [fl, hd, cp] of [[G, 2.83, F - .296], [F, 6.096, 6.401]]) {
   const lw = fl === G, cuts = lw ? [[-14.25, -9.224], [-7.423, 6.38], [8.34, E]] : s < 0 ? [[-11.78, -8.8], [-7.07, 6.38], [8.34, E]] : [[-19.8, -11.78], [-11.78, 6.38], [8.34, E]];
   for (const [l, r] of cuts) glz("v", x, l, r, fl, hd, { sill: lw ? .015 : .44, frame: sv, spacing: 1.655, why: "open lab glass" });
   lnt("v", x, lw ? -14.25 : -19.82, E, hd, cp, pl);
   for (const z of [7.36, ...lw ? [-8.32] : s < 0 ? [-7.935] : []]) sgn(lw ? "open" : "training", x - s * .106, hd + .137, z, 1.655, fa);
   for (const z of [-10.426, -4.168, 2.176, 10.6]) b.wall(x, z, .308, .366, fl, cp, wh, "lab upright"), b.box(x, fl + .087, z, .351, .171, .409, sv);
  }
  b.wall(mid(out, x), -14.248, Math.abs(out - x), .161, G, F - .297, cl, "open lab return"); b.wall(mid(x, out), -11.78, Math.abs(out - x), .182, F, 6.378, pl, "teaching wall"); b.wall(mid(x, out), E, Math.abs(out - x), .18, F, 6.378, pl, "east teaching wall"); b.wall(x, -15.89, .17, 8, F, 6.352, pl, "far gallery wall");
  for (const z of [-13.2, -16.62, -19.34]) b.box(x - s * .101, F + 1.648, z, .056, 1.94, .159, 0xadbdba);
  s > 0 && (b.box(x - .054, 1.565, 4.702, .022, 2.132, 1.393, sv), b.sticker("lettering", x - .069, 1.565, 4.702, 1.36, 2.1, fa));
  dlt(U + s * 8.633, F - .33, 10.975, 8, 0, -3.253); dlt(U + s * 8.824, 6.337, 10.87, 7, 0, -3.276);
 }
 b.wall(-14.677, -3.474, .842, 33.19, G, 6.39, cl, "south lining return");
 for (const y of [G, F]) {
  const cp = y === G ? F - .299 : 6.385;
  putAll(b.wall, [[-14.185, -.88, .17, 26.94, y, cp, cl, "south room return"], [12.103, 6.125, .15, 12.176, y, cp, cl, "north room return"], [13.536, .114, 2.943, .157, y, cp, cl, "room return"], [14.966, -7.069, .129, 14.349, y, cp, cl, "outer room return"]]);
  for (const [x, a, c, s] of [[-14.06, -13.546, 10.19, 1], [14.839, -13.596, -.393, -1], [11.986, .71, 10.206, -1]]) {
   const len = c - a, v = mid(a, c), pt = b.lite ? .283 : .173; b.face(x, y + 1.68, v, len, 1.89, 0xcddedb, s * HALF, "glow", "room", void 0, [.54, .55, .96, 1.01]);
   for (let j = 0; j < Math.floor(len / pt); j++) b.box(x + s * .046, y + 1.676, a + (j + .5) * pt, .022, 1.917, pt * .75, 0xdce8e8, .25 * s);
   b.box(x + s * .059, y + .715, v, .146, .092, len + .16, wh); b.box(x + s * .047, y + 2.641, v, .096, .055, len + .09, sv);
  }
 }
 // rear rooms
 const rl = U - 5.616, rr = U + 5.616, rv = -14.21, bk = -19.433;
 for (const x of [rl, U, rr]) b.wall(x, mid(rv, bk), .179, rv - bk, G, F - .302, pl, "group study side");
 b.wall(U, bk, rr - rl, .144, G, F - .302, wh, "study rear wall"); b.wall(0, -19.814, 30.29, .737, G, F - .28, 0xd9dfdd, "rear perimeter lining"); b.wall(U, -19.884, 2 * I, .162, F, 6.385, wh, "upper rear lining");
 for (const s of S2) {
  const x = U + s * 2.802, a = s < 0 ? -14.11 : rr, c = s < 0 ? rl : 14.96, ix = U + s * I;
  glz("u", rv, x - 2.76, x - 1.124, G, 2.719, { sill: .698, frame: sv, why: "study window" }); glz("u", rv, x + .63, x + 2.763, G, 2.719, { sill: .698, frame: sv, why: "study window" }); lnt("u", rv, x - 2.78, x + 2.78, 2.704, F - .292); sgn("discuss", x - .245, 2.894, rv + .107, 1.652); dlt(x, F - .327, -15.675, 2, 0, -2.163);
  b.wall(mid(a, c), mid(rv, bk), c - a, rv - bk, G, F - .3, pl, "study wing return");
  b.wall(ix, -14.208, .145, 4.889, F, 6.385, pl, "training partition"); b.wall(ix, -19.281, .145, 1.726, F, 6.385, pl, "training partition"); lnt("v", ix, -18.422, -16.652, 6.04, 6.378); sgn("training", ix + s * .112, 6.183, -17.54, 1.506, s * HALF);
  dlt(U + s * 2.108, 6.334, -12.961, 3, 0, -2.64); dlt(U + s * 5.251, 6.334, -13.056, 3, 0, -2.95); b.box(ix, F + 1.274, -16.646, .16, 2.548, .058, sv); b.box(ix, F + 1.274, -18.407, .16, 2.548, .058, sv);
 }
 for (const [l2, r2] of [[-15.15, U - R], [U + R, 15.15]]) b.contact(mid(l2, r2), -15.966, r2 - l2, 8.283, F, 6.281, "upper return");
}
function furnishCitc(b) {
 const mt = 0x7e8987, sv = 0xc0c5bd, ink = 0x252b30, blk = 0x171c20, pale = 0xf1efdf, birch = 0xe0bc8c, wood = 0xd2a972, mar = 0x783f3d, red = 0xc9363a, grn = 0x94ae40, gld = 0xe6ab45, blu = 0x344b63, mng = 0xee753d, tones = [red, grn, mng, blu, gld, 0xc9577c];
 const at = (u, v, a, x, z) => [u + x * Math.cos(a) + z * Math.sin(a), v - x * Math.sin(a) + z * Math.cos(a)];
 const seat = (u, y, v, a, tone, soft = !1) => {
  const loc = (x, z) => at(u, v, a, x, z), [bx, bz] = loc(0, .205);
  b.part(!b.lite && soft ? "soft" : "box", u, y + .447, v, .423, .069, .414, tone, a); b.box(bx, y + (b.lite ? .643 : .679), bz, .43, b.lite ? .354 : .283, .054, soft ? ink : tone, a, "body", "room", .091);
  if (b.lite) { for (const s of S2) { const [x, z] = loc(s * .164, 0); b.box(x, y + .232, z, .039, .427, .303, mt, a); } return; }
  for (const s of S2) { for (const d of S2) { const [x2, z2] = loc(s * .172, d * .13), [ax, az] = loc(s * .211, d * .205); b.beam([x2, y + .43, z2], [ax, y + .048, az], .026, sv); soft && b.box(ax, y + .038, az, .046, .066, .072, ink, a); } const [x, z] = loc(s * .146, .192); b.box(x, y + .52, z, .025, .19, .026, mt, a); }
 };
 const scr = (u, y, v, a, idx, st = tones[idx % 6]) => {
  const pt = (x, z) => at(u, v, a, x, z), lc = (x, h, z, w, h0, d, c) => { const [x2, z2] = pt(x, z); b.box(x2, y + h, z2, w, h0, d, c, a); }, [sx, sz] = pt(0, .045), [cx, cz] = pt(0, .821);
  b.stats.stations++; putAll(lc, [[0, 1.098, 0, .504, .322, .071, ink], [0, .891, 0, .057, .233, .061, blk], [0, .783, .038, .209, .025, .158, blk], [-.036, .787, .329, .357, .026, .132, ink], [.222, .787, .317, .059, .027, .092, blk], [.276, .376, 0, .175, .445, .391, ink]]);
  b.sticker(["desktop", "data", "slides", "desktop", "data"][idx % 5], sx, y + 1.098, sz, .465, .274, a, !0);
  if (!b.lite) {
   const [hx, hz] = pt(.151, -.138), [dx, dz] = pt(.17, .04);
   idx % 7 === 0 && b.part("leg", hx, y + .773, hz, .081, .012, .081, 0x424b4e, a);
   if (idx % 5 === 0) { const [x0, z0] = pt(.184, -.137), [x1, z1] = pt(.201, -.06); b.beam([x0, y + .747, z0], [x1, y + .527, z1], .012, 0x393b3b); }
   b.face(dx, y + .953, dz, .014, .007, 0x73f7c8, a, "glow", "lamp"); lc(.275, .518, .198, .145, .028, .009, mt); lc(.271, .482, .198, .128, .009, .009, mt);
   for (const j of [-1, 0, 1]) { const [x, z] = pt(-.04, .321 + .029 * j); b.top(x, y + .801, z, .288 - .02 * j, .01, 0x596264, "body", "room", null, a); }
   if (idx % 4 === 1) { const [x, z] = pt(-.196, 0); b.box(x, y + 1.264, z, .039, .018, .091, red, a); for (const d of S2) { const [x2, z2] = pt(-.195, d * .054); b.box(x2, y + 1.207, z2, .022, .122, .02, red, a); b.box(x2, y + 1.146, z2, .058, .072, .037, ink, a); } }
  }
  seat(cx, y, cz, a, st, !0);
 };
 const bench = (u, y, v, a, n, seed, ptc = .929) => {
  const len = ptc * n, pt = (x, z) => at(u, v, a, x, z), [x, z] = pt(0, .113), [cx, cz] = pt(0, .385);
  b.box(x, y + .733, z, len, .065, .741, birch, a); b.box(x, y + .705, z, len + .016, .023, .758, wood, a); b.shade(cx, y, cz, len + .763, 2.094, a); b.contact(cx, cz, len, 1.39, y, y + 1.278, "computer bench and chairs", a);
  for (let i = 0; i < n; i++) { const dx = (i - (n - 1) / 2) * ptc, [ax, az] = pt(dx, 0), [bx, bz] = pt(dx + ptc * .43, .074), [tx, tz] = pt(dx, .003); scr(ax, y, az, a, i + seed); b.box(bx, y + .404, bz, .035, .623, .584, mar, a); b.box(tx, y + .411, tz, ptc - .041, .527, .051, mar, a); if (!b.lite) { const [jx, jz] = pt(dx + ptc * .316, 0); b.box(jx, y + .129, jz, .208, .032, .485, pale, a); b.box(bx, y + .086, bz, .068, .131, .61, sv, a); } }
  for (const s of S2) { const [ax, az] = pt(s * (len / 2 - .048), .106); b.box(ax, y + .382, az, .067, .708, .557, 0xe1ded6, a); b.box(ax, y + .055, az, .068, .073, .668, 0xa6aaa2, a); }
 };
 const isl = (u, y, v, seed) => {
  b.part("pod", u, y + .735, v, 2.321, .068, 2.321, birch); b.part("pod", u, y + .702, v, 2.343, .026, 2.343, wood); b.box(u, y + .378, v, .829, .668, .829, mar);
  for (let j = 0; j < 4; j++) { const ph = j * HALF, [x, z] = at(u, v, ph, 0, .566), [x1, z1] = at(u, v, ph, -.418, .657); scr(x, y, z, ph, seed + j); b.box(x1, y + .437, z1, .046, .518, .655, mar, ph); b.box(x1, y + .126, z1, .063, .243, .712, pale, ph); b.box(x1, y + .061, z1, .092, .086, .828, sv, ph); }
  b.contact(u, v, 2.25, 2.25, y, y + 1.266, "workstation pod"); b.contact(u, v, 3.26, .584, y, y + .891, "pod chairs"); b.contact(u, v, .584, 3.26, y, y + .891, "pod chairs"); b.shade(u, y, v, 3.88, 3.88, PI / 4);
 };
 const sofa = (u, v, a, n, bs, bk) => {
  const len = .788 * n, pt = (x, z) => at(u, v, a, x, z), [cx, cz] = pt(0, .299), sh = b.lite ? "box" : "soft";
  b.part(sh, u, G + .225, v, len, .326, .792, 0x384342, a); b.part(sh, u, G + .329, v, len, .117, .789, bs, a);
  if (b.lite) b.part(sh, cx, G + .513, cz, len, .71, .211, bk, a);
  else { b.box(cx, G + .345, cz, len - .024, .302, .18, 0x414344, a); for (let j = 0; j < n; j++) { const [x, z] = pt(.788 * (j - (n - 1) / 2), .299); b.part(sh, x, G + .562, z, .774, .604, .208, bk, a); } }
  for (let j = 0; j < n; j++) { const [x, z] = pt(.788 * (j - (n - 1) * .5), -.086); b.part(sh, x, G + .412, z, .783, .118, .621, bs, a); }
  for (const i of S2) for (const j of S2) { const [x, z] = pt((len * .5 - .095) * i, .309 * j); b.box(x, G + .069, z, .047, .133, .042, mt, a); }
  b.contact(u, v, len, .802, G, G + .906, "lounge sofa", a); b.shade(u, G, v, len + .854, 1.635, a);
 };
 const study = (u, y, v, n = 1, tone = pale) => {
  const w = n * .729 + .43; b.box(u, y + .741, v, w, .065, .892, pale); b.box(u, y + .701, v, w + .005, .029, .897, sv);
  for (const s of S2) for (const t of S2) b.box(u + (w * .5 - .04) * s, y + .348, v + .39 * t, .034, .686, .034, mt);
  b.shade(u, y, v, w + .711, 1.845); for (const s of S2) for (let i = 0; i < n; i++) seat(u + (i - (n - 1) / 2) * .745, y, v + s * .674, s > 0 ? 0 : PI, s === 1 ? tone : tone === pale ? pale : blu);
  b.contact(u, v, w, 1.839, y, y + .877, "study table and chairs"); b.top(u - .187, y + .779, v - .013, .338, .232, 0xb84636, "body", "room", null, .151); b.top(u - .18, y + .783, v - .004, .329, .226, 0xf5f1df, "body", "room", null, .151);
  if (n > 1) b.box(u + .389, y + .782, v + .059, .378, .017, .238, 0x969f9c), b.box(u + .389, y + .893, v - .047, .378, .229, .015, ink, 0, "body", "room", -.14), b.face(u + .389, y + .897, v - .024, .334, .178, 0x81a9c5, 0, "glow", "lamp");
 };
 const lng = (u, v, s, idx) => {
  const cs = [[gld, red, red], [grn, gld, gld], [grn, grn, grn], [red, red, gld]][idx], x = u - .139 * s;
  sofa(u + s * .921, v, s * HALF, 3, cs[0], cs[1]); sofa(u - .201 * s, v + .966, 0, 1, cs[2], cs[2]); sofa(u - .216 * s, v - .956, PI, 1, cs[1], cs[1]);
  b.box(x, G + .424, v, .764, .047, .699, red); for (const i of S2) for (const j of S2) b.box(x + i * .343, G + .21, v + j * .308, .051, .423, .051, red);
  b.shade(x, G, v, 1.192, 1.22); b.contact(x, v, .752, .686, G, G + .44, "low lounge table");
  b.lite || (b.top(x - .068, G + .455, v, .338, .232, 0xe9e4d0, "body", "room", null, -.125), b.part("leg", x + .22, G + .537, v + .113, .081, .18, .081, 0x5a6f76));
 };
 const proj = (u, y, v, w = 2.82) => { putAll(b.box, [[u, y + 1.754, v, w + .082, 1.655, .086, ink], [u, y + 1.754, v + .045, w, 1.576, .017, 0xc4cac5], [u, y + 2.608, v + .016, w + .16, .099, .121, 0xe4e8e6], [u, y + 2.587, v + 2.076, .057, .478, .064, mt], [u, y + 2.376, v + 2.076, .452, .156, .303, 0xd9dbcd], [u + .094, y + 2.367, v + 1.919, .101, .092, .024, ink]]); b.sticker("slide", u, y + 1.754, v + .061, w - .017, 1.552, 0, !0); b.face(u + .094, y + 2.367, v + 1.903, .062, .059, 0xb7deff, PI, "glow", "lamp"); b.contact(u, v, w + .22, .233, y + .861, y + 2.651, "projection screen"); };
 const wb = (u, y, v, w) => {
  b.box(u, y + 1.412, v, w, 1.122, .053, 0x788584); b.box(u, y + 1.416, v + .033, w - .076, 1.048, .018, 0xf2f3ea); b.box(u, y + .855, v + .058, w, .054, .127, sv);
  for (const i of S2) { const x = u + i * (w / 2 - .126); b.box(x, y + .593, v, .042, 1.106, .045, mt); b.box(x, y + .107, v, .063, .053, .482, mt); if (!b.lite) for (const s of S2) b.box(x, y + .052, v + s * .192, .052, .093, .076, ink); }
  b.contact(u, v, w, .487, y, y + 2.028, "mobile board");
  if (!b.lite) { for (let i = 0; i < 5; i++) { const h = .074 + i * .047; b.face(u - .54 + i * .177, y + 1.306 + h * .5, v + .045, .114, h, 0x466d7c); } b.face(u - .191, y + 1.282, v + .045, .96, .009, 0x826a4e); b.box(u + .145, y + .895, v + .082, .191, .022, .025, red); }
 };
 for (const s of S2) lng(U + s * 2.893, 7.515, s, s > 0 ? 1 : 0), lng(U + s * 2.896, -8.398, s, s > 0 ? 3 : 2), study(U + s * 2.905, G, 2.616, 2, s > 0 ? mng : blu), study(U + s * 2.822, G, -2.468, 2, s > 0 ? pale : mng), study(U + s * 2.802, G, -16.716, 2, pale);
 wb(U - 2.802, G, -18.95, 1.971); proj(U + 2.802, G, -19.203, 2.293); proj(U, F, -19.627, 2.953); wb(U + 2.709, F, -19.252, 1.946); proj(-9.934, F, -11.473, 2.715); wb(-12.524, F, -11.257, 1.907); wb(9.576, F, -11.356, 2.438);
 [7, 1.47, -4.03, -9.62].forEach((v, i) => isl(-9.168, G, v, 4 * i)); [6.423, .725, -4.965].forEach((v, i) => isl(-9.975, F, v, 8 + 4 * i)); isl(10.245, G, -3.836, 3); isl(10.245, G, -9.555, 7);
 for (const v of [7.293, -.536, -8.493]) bench(-13.69, G, v, HALF, 6, Math.round(v + 20));
 bench(11.563, G, 6.357, -HALF, 9, 3); bench(14.433, G, -7.59, -HALF, 9, 4);
 for (let j = 0; j < 3; j++) { for (const s of S2) bench(U + s * 2.241, F, -13.398 - j * 1.756, 0, 3, j * 6 + (s > 0 ? 3 : 0), .966); bench(13.042, F, -2.495 - 3.02 * j, PI, 2, 4 + j); }
 for (const v of [6.128, -.247, -6.393]) bench(11.504, F, v, -HALF, 5, 3 + Math.round(v + 9));
 for (const fl of S2) for (let j = 0; j < 8; j++) {
  const x = U + fl * 4.177, v = -9.58 + 2.69 * j; let a = [x, 6.396, v];
  for (let i = 0; i < (b.lite ? 4 : 8); i++) { const p = [x + .091 * Math.sin(i * 1.71 + j), 6.361 - i * (.179 + .017 * j), v + .072 * Math.cos(3.3 * j + i)]; b.beam(a, p, .017, 0x51603a, "leaf", "aged"); a = p; for (const s of S2) b.quad([p, [p[0] + .065 * fl, p[1] - .043, p[2] + s * .124], [p[0] - .091 * fl, p[1] - .196, p[2] + s * .162], [p[0] - .076 * fl, p[1] - .101, p[2] + s * .052]], (i + j) % 2 ? 0x66833c : 0x8c9c52, "leaf", "aged", void 0, [.64, 1, .72, .9]); }
 }
 for (let j = 0; j < (b.lite ? 12 : 25); j++) b.top(U + (j % 2 ? 1 : -1) * (3.21 + .689 * Math.cos(j * 2.51)), G + .012, -7.26 + 11.25 * Math.sin(.24 * j), .095, .206, j % 3 ? 0xa27b49 : 0x7e8144, "leaf", "aged", null, j * 1.12);
}
function fm(k) {
 const { pillar, pot, rail, box, block, label, tiles, part, inLayer, vine, beam } = k, lf = 7.06, rt = 15.08, wd = rt - lf, m = mid(lf, rt), nr = 24.414, grn = 0x46564b, grp = 0x303d40, cr = 0xe6dfce, ol = 0x777d51, cf = 0x493227, wo = 0xc29669, ir = 0x272727;
 tiles(m, 21.515, wd + .204, 6.215, 19, 11, [0xc46c43, 0xb36745, 0xb95d36, 0xb7663a], 0x633622, .098);
 box(m, .063, nr, wd + .302, .093, .207, 0xad957d); box(m, 3.376, 21.48, wd + .314, .193, 6.374, grn);
 for (let j = 0; j <= 5; j++) box(lf + j * wd / 5, 3.234, 21.595, .074, .139, 6.171, 0x394741);
 [lf + .11, 9.78, 11.96, rt - .11].forEach((u, i) => i !== 2 && pillar(u, nr - .149, .102, .115, 3.281, grn, "terrace beam"));
 k.onPad(k.anchor, () => {
  for (const s of S2) {
   for (let j = 0; j < 4; j++) { const u = m + s * (1.95 + j * .54); box(u, 1.48, 18.45, .48, 2.52, .11, 0x678285, 0, "glass"); box(u + s * .27, 1.48, 18.48, .06, 2.52, .18, cr); j % 2 && label("fm", u, 1.48, 18.532, .215, .215); }
   box(m + s * 1.68, 1.48, 18.48, .06, 2.52, .18, cr); for (const y of [.1635, 2.7965]) box(m + s * 2.76, y, 18.48, 2.22, .113, .18, cr); block(m + s * 2.76, 18.46, 2.22, .24, "FM Caf\xE9 glazed screen");
  }
  putAll(box, [[m, 1.48, 18.39, 3.3, 2.746, .1, cf], [m, .577, 18.68, 3.3, .94, .48, 0x78523d], [m, 1.082, 18.75, 3.3, .07, .62, cr], [m, 2.012, 18.478, 2.95, .65, .076, ir], [m, 2.67, 18.65, 3.3, .06, .42, ir], [m - .97, 1.33, 18.73, .78, .426, .38, 0xb6b4aa], [m - .97, 1.41, 18.94, .68, .11, .04, ir], [m + .85, 1.174, 18.81, .22, .114, .14, ir], [m + .85, 1.36, 18.81, .44, .258, .046, ir], [m, 3.114, 24.62, 8.32, .331, .08, ol], [m, 2.9255, 24.62, 8.32, .046, .09, cr], [m + 2.52, 2.55, 23.14, 2.91, 1.25, .046, ol], [m + 2.52, 1.91, 23.14, 2.94, .03, .077, ir], [m - 2.16, .817, 24.17, .634, .92, .06, wo]]);
  for (let j = -13; j <= 13; j++) box(m + j * .12, .577, 18.94, .09, .94, .04, wo);
  block(m, 18.7, 3.3, .72, "FM Caf\xE9 counter"); label("cafeBoard", m, 2.012, 18.54, 2.89, .6);
  for (const d of S2) box(m - .97 + d * .18, 1.26, 18.94, .05, .19, .04, cf);
  inLayer("now", () => { box(m, 2.626, 18.74, 2.91, .028, .055, 0xffce87, 0, "lamp"); for (let i = -1; i <= 1; i++) { const h = .18 + .045 * (i + 1); part("taper", m + i * .155, 1.117 + h / 2, 18.79, .12, h, .12, cr); } });
  for (let i = -4; i <= 4; i++) box(m + i * .91, 3.114, 24.67, .016, .331, .02, 0x979867);
  for (let j = -2; j <= 2; j++) box(m + 2.52 + j * .52, 2.55, 23.17, .024, 1.24, .018, 0x828960);
  part("coin", m - 1.95, 2.84, 24.22, .64, .116, .64, ir, 0, "metal", HALF);
  for (const s of S2) label("fm", m - 1.95, 2.84, 24.22 + s * .082, .63, .63, s < 0 ? PI : 0), box(m - 1.95 + s * .07, 3.215, 24.22, .02, .129, .02, ir), box(m - 2.16 + s * .285, .232, 24.17, .048, .25, .06, wo), beam([m - 2.16 + s * .285, .107, 23.78], [m - 2.16 + s * .285, 1.22, 24.13], .042, wo, "box");
  block(m - 2.16, 23.99, .65, .48, "FM Caf\xE9 menu stand"); label("menu", m - 2.16, .817, 24.224, .575, .86);
 }, -1 / 0);
 inLayer("now", () => { for (const u of [8.4, 11.1, 13.9]) box(u, 3.198, 20.741, 1.57, .051, .075, 0x434846), box(u, 3.164, 20.741, 1.471, .021, .044, 0xe8efeb, 0, "lamp"); });
 for (const [u, w, h, v2] of [[rt - .19, 2.131, 1.06, 19.831], [rt - .19, 2.901, .744, 22.349]]) { box(u, 3.165 - h * .5, v2, .044, h, w, 0x83915f); box(u, 3.187 - h, v2, .074, .059, w, 0xb8bb91); for (let i = 0; i < 10; i++) box(u + .022, 3.162 - h * .5, v2 + (i - 4.5) * w / 10, .012, h - .09, .027, 0x98a76b); }
 putAll(rail, [[lf, 18.79, lf, 22.125, .948, 3, 0xbfc4bf, "terrace return"], [lf, nr, 10.06, nr, .941, 3, 0xbfc4bf, "terrace fascia"], [12.09, nr, rt, nr, .941, 3, 0xbfc4bf, "terrace fascia"], [rt, 18.574, rt, nr, .948, 4, 0xbfc4bf, "terrace end rail"]]);
 for (let j = 0; j < 3; j++) pot(13.21 + j * .648, 23.73, .799 + j % 2 * .087, .113); pot(7.64, 23.89, .79, .114);
 const tbl = (u, v, n, wr = !1) => {
  const dp = n * .66, wds = [0xb18f71, 0xd1b696, 0xb09272, 0xd4bd9f, 0xc09e7b, 0xd4c2a3, 0xc6ad8e, 0xc5ae91, 0xceb894, 0xe0ccb1, 0xd8bf9e, 0xbca289, 0xedd7b1], tt = 0xcca67b, fr = wr ? 0xe5e6d8 : 0x2d312e;
  block(u, v, 1.819, dp + .059, "FM Caf\xE9 table and seats"); k.top(u, v, 1.514, dp * .89, 0x8d4e33, .109, "wall", [0, 0, 1, 1], [1.18, .92, .91, 1.13]); box(u, .83, v, .748, .064, dp, tt);
  for (let i = 0; i < 8 * n; i++) { const z = v - dp * .5 + (i + .5) * .0825; box(u, .866, z, .751, .014, .0817, wds[(i * 11 + 3 + Math.round(-u * 3.38)) % 13]); if (!k.lite && i % 2 === 0) { const t = .148 * Math.sin(i * 5.16); k.top(u + t, z + .023, .376, .005, 0xa78e72, .874); k.top(u - t, z - .022, .341, .003, 0xe7d2ba, .874); } }
  for (const s of S2) {
   box(u, .462, v + s * (dp * .5 - .201), .098, .682, .109, 0x313530); box(u, .13, v + s * (dp * .5 - .201), .587, .048, .412, 0x313530);
   for (let j = 0; j < n; j++) {
    const z = v - dp / 2 + (j + .5) * .66, x = u + s * .681; box(x, .555, z, .4, .052, .391, wr ? 0xe2e3d9 : tt);
    for (const sd of S2) { for (const sg of S2) k.lite && sd === sg || beam([x + sg * .186, .092, z + sd * .171], [x + sg * .151, .534, z + sd * .149], .034, fr, "box"); wr || box(x, .226, z + sd * .173, .34, .033, .031, fr); }
    if (wr) { box(x + s * .237, .884, z, .034, .053, .448, fr); for (let i = -2; i <= 2; i++) beam([x + s * .165, .538, z + i * .07], [x + s * .232, .887, z + i * .102], .023, fr, "box"), i < 2 && !k.lite && beam([x + s * .169, .552, z + i * .07], [x + s * .227, .88, z + (i + 1) * .102], .019, fr, "box"); }
   }
  }
  inLayer("now", () => { part("taper", u + .126, .956, v, .13, .155, .13, 0xf1e7cc); for (const j of [-1, 0, 1]) part("bud", u + .126 + j * .051, 1.076, v, .085, .154, .075, 0x58854e, .5, "leaf", j * .55, .52 * j); });
  inLayer("after", () => { for (let i = 0; i < 4; i++) box(u + Math.sin(i * 7) * .26, .88, v + .42 * Math.cos(i * 5), .067, .009, .152, 0x9a744a, i * .891); });
 };
 tbl(8.65, 21.16, 3, !0); tbl(13.47, 21.16, 3);
 for (const u of [8.62, 11.07, 13.52]) { part("pole", u, 3.046, 21.994, .067, .446, .067, grp); part("pole", u, 2.862, 21.994, .258, .12, .258, grp); for (let j = 0; j < 4; j++) { const t = u + j * HALF; box(u + .372 * Math.cos(t), 2.851, 21.994 - .372 * Math.sin(t), .574, .03, .101, 0x3a4141, t, "wall", .23); } part("pole", u, 3.137, 20.093, .186, .236, .186, 0x333633); inLayer("now", () => part("pole", u, 3.013, 20.093, .146, .021, .146, 0xffe1a7, 0, "lamp")); }
 for (const u of [8.43, 11.07, 13.77]) part("pole", u, 3.151, 22.987, .193, .241, .193, grp), inLayer("now", () => part("pole", u, 3.027, 22.987, .159, .018, .159, 0xffedbd, 0, "lamp"));
 for (const u of [7.19, 7.53, 8.9, 10.18, 12.46, 14.73]) vine(u, 3.486, 24.708, 1.21 + Math.abs(u) % 1);
}
function buildCITC(k) {
 const { box, solid, block, top, tiles, doors, inLayer, beam, ground, crown, lite } = k, indoor = typeof k.a.support == "function", sv = 0xb9c1be, mb = 0xd3d4cd, sv2 = 0xa4aca9;
 if (indoor) k.onPad(k.anchor, () => {
  const core = 0xadb1ac, A = 18.34, e = CITC.entry, { lo, hi, b, f } = SKY, n = lite ? 8 : 12, xAt = (i) => lo + (hi - lo) * i / n;
  for (const s of S2) solid(s * 15.215, 4.348, -1.041, .272, 8.696, 38.762, core, "Cyber Centre flank"); solid(0, 4.348, -20.288, 30.702, 8.696, .268, core, "Cyber Centre rear");
  for (const [l, r] of [[-15.35, -4.3], [-1.32, e - 3], [e + 3, 15.35]]) solid(mid(l, r), 4.348, A - .135, r - l, 8.696, .27, core, "Cyber Centre front return");
  putAll(box, [[e, 5.99, A - .13, 6, 5.412, .26, core], [-2.81, 5.95, A - .13, 2.98, 5.492, .26, core], [-2.81, .164, A - .13, 2.98, .328, .26, core]]);
  block(-2.81, A - .13, 2.98, .26, "CITC waiting window");
  for (const [l, r] of [[-15.4365, lo], [hi, 15.4665]]) box(mid(l, r), 8.716, -.981, r - l, .306, 38.885, mb);
  for (const [v, w] of [[-20.4235, b], [f, 18.4615]]) box(mid(lo, hi), 8.716, mid(v, w), hi - lo, .306, w - v, mb);
  for (let i = 0; i < n; i++) { const x = xAt(i), X = xAt(i + 1), y = roofAt(i / n), Y = roofAt((i + 1) / n); box(mid(x, X), mid(y, Y), mid(b, f), Math.hypot(X - x, Y - y) + .018, .078, f - b + .08, 0xcbdedc, 0, "skylight", 0, Math.atan2(Y - y, X - x)); i % 2 === 0 && box(x, y - .164, mid(b, f), .077, .119, f - b, 0x899393); for (const v of [b, f]) box(mid(x, X), (8.815 + Math.min(y, Y)) * .5, v, X - x + .01, Math.min(y, Y) - 8.815, .09, 0xaebdbe, 0, "skylight"); }
  for (let j = 0; j <= 11; j++) { const v = b + (f - b) * j / 11; beam([lo, 8.73, v], [hi, 8.73, v], .073, 0x848f91, "box"); for (let i = 0; i < n; i++) { const x = xAt(i), X = xAt(i + 1), y = roofAt(i / n) - .072, Y = roofAt((i + 1) / n) - .072; beam([x, y, v], [X, Y, v], .083, 0xb0bab8, "box"); i > 0 && i % 2 === 0 && beam([x, 8.762, v], [X, Y, v], .05, sv2, "box"); } }
 });
 else { solid(0, 4.348, -1.041, 30.702, 8.696, 38.762, 0xadb1ac, "Cyber Centre closed core"); box(.015, 8.716, -.981, 30.903, .306, 38.885, mb); box(1.39, 8.94, -.671, 11.373, .237, 34.117, 0x6e8582, 0, "glass"); for (let i = 0; i < 23; i++) box(1.39, 9.086, -16.443 + i * 1.49, 11.472, .096, .059, sv); }
 solid(-15.63, 2.896, -5.648, 2.532, 5.79, 18.362, 0xa1a39f, "Cyber Centre south return"); solid(13.91, 5.552, 6.071, 3.406, 11.105, 11.719, 0x716f6c, "CITC north stair volume");
 putAll(box, [[-15.63, 5.823, -5.648, 2.813, .174, 18.848, 0xc3c2b7], [13.917, 10.047, 15.126, 4.693, 1.706, 6.457, 0xafaca4], [13.902, 11.098, 6.074, 3.525, .188, 11.835, mb], [13.546, 6.383, 18.53, 3.733, 5.82, .38, 0xe56539], [-7.098, 2.716, -20.906, 9.796, .129, 1.466, 0xb2b4ad]]);
 for (const s of S2) {
  const u = s * 15.443;
  for (const y of [2.86, 6.115]) { box(u, y, -4.149, .174, 1.652, 29.786, 0x626d70, 0, "glass"); for (let i = 0; i <= 17; i += lite ? 2 : 1) box(u + s * .108, y, -18.861 + i * 1.723, .108, 1.927, .125, sv); for (const j of [-1, 0, 1]) box(u + s * .156, y + j * .484, -4.157, .092, .082, 29.77, 0x899692); }
  for (const y of [2.053, 7.098]) box(u, y, -4.154, .436, .174, 29.898, 0xeeeadd); box(u + s * .126, 4.162, -1.84, .412, 1.182, 34.31, 0xc6c9c1);
 }
 for (let i = 0; i <= 4; i++) { const u = -13.871 + i * 6.887; box(u, 4.192, -20.602, 1.83, 8.43, .737, 0x656e6d); block(u, -20.587, 1.823, .743, "service return"); for (let j = 0; j < 15; j += lite ? 2 : 1) box(u, 1.114 + j * .406, -20.994, 1.59, .087, .054, 0x373e3c); }
 for (const y of [3.497, 7.095]) box(0, y, -20.611, 30.63, .198, .895, mb);
 inLayer("close", () => { for (let i = 0; i < 10; i++) for (const r of [0, 1]) { const x = -11.242 + i * .922, y = 1.019 + r * .814; box(x, y, -20.611, .845, .635, .521, 0xb8b6ab); box(x, y, -20.889, .766, .512, .064, 0x546061); for (let j = -2; j <= 2; j += lite ? 2 : 1) box(x, y + j * .089, -20.931, .746, .024, .045, 0xb8b6ab); } });
 block(-7.245, -20.674, 9.372, .613, "external condenser housings");
 for (let i = 0; i < 2; i++) { const y = 4.61 + i * 2.193; box(-8.541, y, 18.464, 12.877, 1.592, .122, 0x616f70, 0, "glass"); for (let j = 0; j < 20; j += lite ? 2 : 1) box(-14.873 + j * .654, y, 18.556, .071, 1.626, .086, sv); box(-8.541, y - .834, 18.595, 12.881, .091, .214, mb); }
 top(2, 21.734, 26.313, 6.824, 0x9a9b8f, .072); tiles(11.07, 25.4995, 8.14, 1.754, 11, 2, [0xaaa89e, 0xaeafa4], 0x868578, .089);
 // drive + entry
 k.onPad(k.anchor, () => citcFrontage(k), -1 / 0);
 if (indoor) {
  const e = CITC.entry, v = 18.481, out = 26.3765, end = 27.5765, toe = campusProfile(...k.world(e, end)) - campusProfile(...k.anchor);
  for (const s of S2) { const u = e + s * 2.239; for (const d of S2) box(u + d * .3775, 1.694, v, .716, 3.08, .035, 0xc2dfe4, 0, "skylight"); for (const dx of [-.755, 0, .755]) box(u + dx, 1.694, v, .039, 3.18, .088, sv2, 0, "metal"); for (const y of [.13, 3.258]) box(u, y, v, 1.51, .046, .092, sv2, 0, "metal"); block(u, v + .083, 1.51, .395, "CITC parked glazed leaves"); box(e + s * 1.486, 1.64, v, .049, 3.21, .19, sv2, 0, "metal"); }
  box(e, 3.225, v, 3.04, .102, .177, sv2, 0, "metal"); box(e, .093, v, 2.92, .018, .383, 0x65777a, 0, "metal");
  const lnd = (id, a, b, y, sl = 0) => { const [x, z] = k.world(2.04, mid(a, b)); k.a.support({ id, x, z, w: b - a, d: 26.404, y, slopeX: sl, priority: 9, gradeAnchor: k.anchor }); };
  lnd("citc-exterior", 18.795, out, G); lnd("citc-apron-ramp", out, end, mid(G, toe), (toe - G) / 1.2);
  k.surface("wall", [[-11.162, toe, end], [15.242, toe, end], [15.242, G, out], [-11.162, G, out]], 0xb4b1a7); k.face("wall", 2.04, toe - .6, end, 26.404, 1.2, 0x84837a);
 } else doors(2.927, 18.481, 5.992, 3.164, 8, 0x416d6d, 0x888f89), block(2.927, 18.579, 6.15, .444, "CITC closed doors");
 for (let i = 0; i < 9; i++) box(.42, 3.47 + i * .177, 18.45, 12.66, .16, .17, 0x777e7f);
 box(.42, 3.34, 18.642, 12.66, .085, .28, 0xf2f0e7);
 for (const [u, w] of [[6.459, .864], [-.589, .721]]) box(u, 1.73275, 18.561, w, 3.2655, .218, 0xf16a22), block(u, 18.561, w, .218, "CITC orange jamb");
 tiles(-2.104, 22.374, 18.1, 8.005, 18, 10, [0xbfbdac, 0xbab9ae, 0xc2bfaf, 0xb9b4a7], 0x8a8577, .091);
 for (let i = 0; i < 3; i++) top(2.74, 21.68 + i * .147, 6.118, .046, 0x7f7a6d, .12);
 k.onPad(k.anchor, () => fm(k), -1 / 0);
 // south canopy
 [[-133.1, 148.5, 9.33], [-126.46, 150.3, 10.1], [-119.89, 147.1, 7.66], [-114.12, 145.8, 9.2], [-108.71, 147.56, 7.8], [-104.04, 149.1, 11.31], [-99.29, 147.6, 6.71], [-95.06, 159.3, 8.1], [-87.68, 158.4, 9.17], [-84.15, 147.46, 8.06], [-80.79, 149.91, 7.32], [-77.31, 147.72, 10.19]].forEach(([x, z, h], j) => {
  if ((j === 5 || j >= 6) && k.a.gate2Street === !0) return;
  const [u, v] = ground(x, z), cr = [u - .34, h * .41, v + .321 * Math.sin(j * 6.11)], limbs = lite ? 4 : 6;
  beam([u, -.06, v], cr, .109 + h * .026, 0x584337, "box");
  for (let i = 0; i < limbs; i++) { const t = i * 2.399 + j * .77, r = i / (limbs - 1) * .285 * h, px = u + Math.cos(t) * r, py = h - r * .669 + .26 * Math.sin(t), pz = v + Math.sin(t) * r, bd = [u + (px - u) * .72, py * .745, v + (pz - v) * .52]; beam(cr, bd, .141, 0x67533d, "box"); beam(bd, [px, py, pz], .082, 0x594735, "box"); crown(px, py, pz, h * .632, h * .572, h * .654, [0x537333, 0x597b42, 0x648536, 0x425d2f, 0x3e6435][(i + 3 * j) % 5], t); }
  for (let a = -2; a <= 2; a += lite ? 2 : 1) { if (k.a.gate2Street === !0 && j >= 1 && j <= 4) continue; const d = Math.cos(j * 1.6 + a * 3.7); crown(u + .214 * d, .723 + .34 * d, v + 1.31 * a, 1.84, 1.716 + .21 * d, lite ? 3.793 : 2.66, 0x68803a, j + a, !lite); }
 });
 if (k.a.citcSetback) box(0, -.53, -19.83, 29.08, 1.06, .71, 0x84837a);
 const site = k.finish();
 if (indoor) { const inn = makeCitcKit(k); constructCitc(inn); furnishCitc(inn); site.citc = inn.finish(); for (const p of ["draws", "triangles", "instances"]) site.stats[p] += site.citc.stats[p]; Object.assign(site.stats.levels, site.citc.stats.levels); site.collision.push(...site.citc.collision); }
 return site;
}
export { buildCITC };
