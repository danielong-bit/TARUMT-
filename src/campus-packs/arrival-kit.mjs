import { PI, TAU, S2, mid, clamp255, lcg, geoCache, makeGeo, makeTex, pixelTex, makeCanvasTex, instancer } from "./pack-util.mjs";
const up = .089;
/** @type {Record<string,[number,number,number,number,string,number,string?]>} */
const labelsDef = {
 cafeBoard: [1714, 361, 328, 68, "FM Cafe", 0xffffff, "cafeBoard"], kkb: [0, 0, 1240, 72, "BANGUNAN TAN SRI KHAW KAI BOH", 0x175189], kkbZh: [0, 74, 720, 90, "\u4E39\u65AF\u91CC\u8A31\u555F\u8B28\u6A13", 0x185184],
 kkbRoof: [0, 166, 1550, 80, "UNIVERSITI PENGURUSAN DAN TEKNOLOGI TUNKU ABDUL RAHMAN", 0x4e8db1, "kkbRoof"], ttss: [0, 250, 1480, 85, "BANGUNAN TUN TAN SIEW SIN", 0x214d70],
 tower: [1560, 0, 150, 584, "\u62C9\u66FC\u7406\u5DE5\u5927\u5B78", 0x165286, "column"], age: [1250, 0, 292, 80, "EST. 1969", 0xbad6eb], motto: [0, 340, 700, 219, "BEYOND", 0xffffef, "motto"],
 cyber: [0, 565, 1600, 86, "BANGUNAN TUN DR LING LIONG SIK", 0x176198], ttssDoor: [0, 658, 940, 115, "BANGUNAN TUN TAN SIEW SIN", 0x222f37, "title"], fm: [1604, 590, 430, 430, "fm", 0x372519, "coin"],
 menu: [1245, 656, 350, 356, "NASI LEMAK", 0xf9e7c9, "menu"], plaque: [0, 795, 870, 191, "BEYOND EDUCATION", 0xf7eedc, "mural"], gate: [730, 350, 680, 132, "CYBER CENTRE", 0xe2eff5], crest: [1712, 0, 299, 348, "", 0xffffff, "crest"]
};
[..."\u6566\u9673\u4FEE\u4FE1\u6A13"].forEach((ch, i) => { labelsDef["ttss" + i] = [904 + i % 2 * 165, 786 + (i >> 1) * 76, 162, 76, ch, 0x525f65, "han"]; });
function labelRect(id, t0 = 0, t1 = 1) {
 if (!labelsDef[id]) throw Error("Unknown arrival text " + id);
 const [x, y, w, h] = labelsDef[id]; return [(x + 1 + (w - 2) * t0) / 2048, 1 - (y + h - 1) / 1024, (w - 2) * (t1 - t0) / 2048, (h - 2) / 1024];
}
function leafSpray(T, lite) {
 const n = lite ? 128 : 256, px = new Uint8Array(n * n * 4), rand = lcg(13005377);
 const mark = (u, v, l, r, ang, col, lf) => {
  const x = u * n, y = v * n, len = l * n, rad = Math.max(.61, r * n), sn = Math.sin(ang), cs = Math.cos(ang), dx = Math.abs(len * cs) + Math.abs(rad * sn) + 1, dy = Math.abs(len * sn) + Math.abs(rad * cs) + 1;
  for (let j = Math.max(0, Math.floor(y - dy)); j < Math.min(n, y + dy); j++) for (let i = Math.max(0, Math.floor(x - dx)); i < Math.min(n, x + dx); i++) {
   const a = ((i - x) * cs + (j - y) * sn) / len, b = (-(i - x) * sn + (j - y) * cs) / rad; if (Math.abs(a) >= 1 || Math.abs(b) > (lf ? 1 - a * a : .94)) continue;
   const idx = 4 * (j * n + i), sh = col * (lf ? b > 0 ? .97 : .77 : .68) * (.95 + .08 * a);
   px[idx] = Math.min(255, sh * (lf ? .99 : 1.04)); px[idx + 1] = Math.min(255, sh * (lf ? 1.035 : .87)); px[idx + 2] = Math.min(255, sh * (lf ? .9 : .71)); px[idx + 3] = 255;
  }
 };
 const twig = (x, y, a, len, lv) => {
  const dx = Math.cos(a) * len, dy = Math.sin(a) * len; mark(x + dx * .5, y + dy * .5, len * .55, .0025 + .0011 * lv, a, 123, !1);
  if (lv > 0) for (let j = 0; j < 4; j++) twig(x + dx * (.29 + j * .213), y + dy * (.29 + j * .213), a + (.525 + rand() * .45) * (j % 2 ? 1 : -1), len * (.48 + rand() * .36), lv - 1);
  if (lv < 2) for (let i = 0; i < 10; i++) { const ang = a + (.24 + rand() * 1.2) * (i % 2 ? 1 : -1), l2 = .024 + rand() * .028; mark(x + dx * i * .099 + Math.cos(ang) * l2, y + dy * i * .099 + Math.sin(ang) * l2, l2, .01 + rand() * .014, ang, 162 + rand() * 87, !0); }
 };
 for (let i = 0; i < 11; i++) twig(.492, .438, i * 2.399 + .05, .125 + rand() * .121, 2);
 return makeTex(T, px, n, n, { name: "Arrival \xB7 raintree sprays", repeat: !1 });
}
function labelAtlas(T, lite) {
 const s = lite ? .75 : 1, fam = '"Noto Sans CJK TC", "Microsoft JhengHei", "PingFang TC", "Noto Sans CJK SC", sans-serif';
 return makeCanvasTex(T, 2048 * s, 1024 * s, (g) => {
  g.scale(s, s);
  for (const [x, y, w, h, txt, ink, role] of Object.values(labelsDef)) {
   g.save(); g.translate(x, y); g.beginPath(); g.rect(1, 1, w - 2, h - 2); g.clip(); g.fillStyle = "#" + ink.toString(16).padStart(6, "0"); g.textAlign = "center"; g.textBaseline = "middle";
   const type = (str, u, v, px, max, fa = "Arial, sans-serif", wt = /** @type {number|string} */ (700)) => { g.font = `${wt} ${px}px ${fa}`; const k = Math.min(1.55, max / Math.max(1, g.measureText(str).width)); g.save(); g.translate(u, v); g.scale(k, 1); g.fillText(str, 0, 0); g.restore(); };
   const disk = (u, v, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(u, v, r, 0, TAU); g.fill(); };
   if (role === "crest") { g.beginPath(); g.moveTo(22, 24); g.lineTo(w - 22, 24); g.lineTo(w - 25, h * .5); g.bezierCurveTo(w - 34, h * .81, w * .67, h * .9, w * .5, h - 18); g.bezierCurveTo(w * .25, h * .875, 30, h * .8, 22, h * .43); g.closePath(); g.fillStyle = "#f8f6ee"; g.fill(); g.lineWidth = 11; g.strokeStyle = "#1d4f7a"; g.stroke(); g.clip(); g.fillStyle = "#af1b2f"; g.fillRect(12, 12, w - 24, 77); g.fillStyle = "#fff5db"; type("1969", w / 2, 58, 39, 154); g.fillStyle = "#dfc586"; g.fillRect(12, 89, w - 24, 8); g.fillStyle = "#af1b2f"; type("TAR", w / 2, 154, 74, 180); g.fillStyle = "#217296"; type("UMT", w / 2, 230, 68, 150); }
   else if (role === "column") { const cs = [...txt], px = Math.min(h * .208, h * .82 / cs.length); cs.forEach((v, i) => type(v, w / 2, h * (i + .52) / cs.length, px, Math.min(w * .87, px), fam)); }
   else if (role === "han") type(txt, w / 2, h * .55, h * .865, h * .9, '"Noto Serif CJK TC",' + fam);
   else if (role === "title") { g.fillStyle = "#af1b2f"; type("TAR", w * .42, h * .265, 60, 152); g.fillStyle = "#217296"; type("UMT", w * .595, h * .265, 60, 152); g.fillStyle = "#273136"; type(txt, w / 2, h * .781, 42, w - 40); }
   else if (role === "coin") { [[209, "#442f23"], [203, "#faeecb"], [196, "#77583e"], [191, "#f5e7c7"]].forEach(([r, c]) => disk(w / 2, h / 2, r, c)); g.fillStyle = "#3d291d"; type("fm", w * .435, h * .37, 182, 198, "Georgia,serif", "italic 400"); type("cafe", w * .647, h * .539, 74, 142, "Georgia,serif", "italic 500"); g.strokeStyle = "#4c3021"; g.lineWidth = 4; for (let i = -1; i <= 1; i++) g.strokeRect(w / 2 + 23 * i - 11, 273 + 14 * Math.abs(i), 22, 43 - 14 * Math.abs(i)); type("FORT MARGHERITA", w / 2, h * .817, 19, 217); }
   else if (role === "menu" || role === "cafeBoard") { const wd = role === "cafeBoard"; g.fillStyle = wd ? "#33241d" : "#f4ebd4"; g.fillRect(0, 0, w, h); g.fillStyle = wd ? "#ffdda5" : "#563628"; type("Fort Margherita Cafe", w / 2, wd ? 25 : 38, wd ? 26 : 30, w - 24, "Georgia,serif", "italic 600"); if (wd) type("COFFEE    /    RICE    /    PASTA", w / 2, 53, 12, 240); else ["COFFEE", "PASTA", "NASI LEMAK", "DESSERTS"].forEach((nm, i) => { const yy = 64 + i * 71; g.fillStyle = "#392e29"; g.fillRect(14, yy, 322, 65); g.fillStyle = "#fff1ce"; type(nm, 138, yy + 31, 23, 206); disk(294, yy + 32, 27, "#fff1ce"); disk(294, yy + 32, 20, ["#71402c", "#d69440", "#bdd08a", "#ac5541"][i]); }); }
   else if (role === "motto") { type(txt, w / 2, 53, 116, w - 25); g.fillStyle = "#bf1422"; type("EDUCATION", w / 2, 166, 106, w - 25); }
   else if (role === "mural") { g.fillStyle = "#193042"; g.fillRect(0, 0, w, h); g.fillStyle = "#c6d6d1"; type(txt, w / 2, h * .29, 65, w * .78); for (let i = 0; i < 27; i++) g.fillStyle = ["#7c5746", "#946543", "#446376", "#305167"][i % 4], g.fillRect(20 + 30.9 * i, 95 + 30 * Math.sin(i * .82), 28, 130); }
   else { g.shadowColor = "rgba(15,30,39,.45)"; g.shadowOffsetY = 2; g.shadowBlur = 2; if (role === "kkbRoof") type(txt, w / 2, h * .545, 52, w - 29); else if (txt === "\u4E39\u65AF\u91CC\u8A31\u555F\u8B28\u6A13") [...txt].forEach((ch, i) => type(ch, (i + .5) * w / 7, h * .56, h * .8, w * .12, fam)); else type(txt, w / 2, h * .545, h * 1.015, w - 29); }
   g.restore();
  }
 }, { name: "KL arrival \xB7 bilingual signs painted in code", aniso: lite ? 2 : 4 });
}
function arrivalFinishes(T, lite) {
 const n = lite ? 128 : 256, mk = (px, name) => { const r = lcg(113164289); return pixelTex(T, n, n, (i, j) => px(i / n, j / n, r), { name: "Arrival \xB7 " + name, aniso: 2 }); };
 const stucco = mk((u, v, r) => 243 + r() * 12 - 4 * Math.sin(38 * u + Math.sin(v * 5)) - 6 * Math.sin(12.56 * v + u * 6.28), "mineral grain");
 const clay = mk((u, v, r) => { const row = Math.floor(v * 12), x = (u * 5 + .5 * (row % 2)) % 1, y = v * 12 % 1; return x < .037 || y < .084 ? 246 : 198 + r() * 18 + Math.sin(17 * row + Math.floor(u * 5 + .5 * (row % 2)) * 87) * 23 + Math.sin(y * 3.14) * 10; }, "brick bonds");
 const glassT = mk((u, v, r) => 146 + 62 * v + (v > .59 + .095 * Math.sin(u * 6.283 + Math.sin(v * 7)) + .077 * Math.sin(17 * u - v) ? 17 : 0) + 15 * Math.sin(u * 31.415) * v * v + r() * 4, "mottled tinted glass");
 const mat = (name, cfg = {}) => new T.MeshStandardMaterial({ name: "Arrival \xB7 " + name, vertexColors: !0, roughness: .83, ...cfg });
 const m = {
  wall: mat("cement and powder coat", { map: stucco }), metal: mat("aluminium", { roughness: .39, metalness: .28 }),
  glass: mat("heat-tinted curtain wall", { map: glassT, roughness: .24, metalness: .16, emissive: 0x334b51, emissiveIntensity: .14 }),
  paired: mat("double sided shell", { map: stucco, side: T.DoubleSide }), brick: mat("brick and tile", { map: clay, side: T.DoubleSide }),
  skylight: mat("covered drive skylights", { color: 0xc6ddd6, transparent: !0, opacity: .45, depthWrite: !1, side: T.DoubleSide, roughness: .23, metalness: .11 }),
  lamp: new T.MeshBasicMaterial({ name: "Arrival \xB7 fittings", vertexColors: !0, toneMapped: !1 }),
  text: new T.MeshBasicMaterial({ name: "Arrival \xB7 lettering", map: labelAtlas(T, lite), vertexColors: !0, toneMapped: !1, alphaTest: .32 }),
  spray: mat("soft foliage tips", { map: leafSpray(T, lite), side: T.DoubleSide, alphaTest: .42, roughness: .92, emissive: 0x2d4223, emissiveIntensity: .23 }),
  leaf: mat("boughs and planting", { side: T.DoubleSide, emissive: 0x2b3a24, emissiveIntensity: .25 })
 };
 m.glass.customProgramCacheKey = () => "arrival-glass-v2";
 m.glass.onBeforeCompile = (sh) => {
  const mk2 = "#include <opaque_fragment>"; if (!sh.fragmentShader.includes(mk2)) return;
  sh.fragmentShader = sh.fragmentShader.replace(mk2, `vec3 agV=normalize(vViewPosition);vec3 agR=inverseTransformDirection(reflect(-agV,normal),viewMatrix);vec3 agP=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
float agS=dot(agR.xz,vec2(4.17,6.80))+dot(agP.xz,vec2(.181,.074)),agCanopy=.105+.097*sin(agS*1.6)+.036*sin(agS*7.86)+.009*sin(agS*38.52),agSky=smoothstep(agCanopy-.022,agCanopy+.038,agR.y),agF=pow(1.-clamp(dot(agV,normal),0.,1.),3.),agOffset=agR.y+.046*sin(agS*3.34);
vec3 agGloss=mix(mix(vec3(.081,.092,.083),vec3(.021,.05,.035),smoothstep(-.240,-.013,agOffset)),mix(vec3(.42,.545,.603),vec3(.248,.396,.481),smoothstep(.10,.67,agR.y)),agSky);
vec3 agPorch=mix(agGloss,vec3(.018,.031,.031),smoothstep(.052,.319,agR.y))+vec3(.037,.043,.042)*(1.-smoothstep(-.080,.037,agR.y));
outgoingLight+=mix(agPorch,agGloss,smoothstep(2.1,4.25,agP.y))*(.235+.35*agF);\n` + mk2);
 };
 return lite || (m.brick.bumpMap = clay, m.brick.bumpScale = .012, m.wall.bumpMap = stucco, m.wall.bumpScale = .005), m;
}
function arrivalKit(T, a, materials, zone, anchor, angle, seed) {
 const [X, Z] = anchor, C = Math.cos(angle), S = Math.sin(angle), lite = !!a.lite, gc = geoCache(T), inst = instancer(T), shY = (y) => Math.min(1, .947 + .12 * y);
 const world = (u, v) => [X + C * u + S * v, Z + C * v - S * u], ground = (x, z) => [C * (x - X) - S * (z - Z), S * (x - X) + C * (z - Z)], rng = () => (seed = Math.imul(seed, 1103515245) + 12345 >>> 0) / 4294967296;
 const makeLayer = (target, id, far = 0) => {
  const g = new T.Group(), mount = far ? new T.LOD() : g; g.name = "Arrival \xB7 " + zone + " / " + id;
  if (far) mount.name = g.name + " \xB7 LOD", mount.addLevel(g, 0), mount.addLevel(new T.Group(), far, .14);
  return mount.position.set(X, 0, Z), mount.rotation.y = angle, target.add(mount), g;
 };
 const layers = { shell: makeLayer(a.scene, "structure"), close: makeLayer(a.scene, "approach", lite ? 46 : 62), now: makeLayer(a.present || a.scene, "present day", lite ? 49 : 61), after: makeLayer(a.after || a.scene, "overgrowth", lite ? 56 : 72) };
 let layer = "shell", elevatedPad = null, padThreshold = 2.6;
 const onPad = (pt, fn, minH = 2.6) => { const p = elevatedPad, t = padThreshold; elevatedPad = pt; padThreshold = minH; try { return fn(); } finally { elevatedPad = p; padThreshold = t; } };
 const set = (v) => { if (!layers[v]) throw Error("Unknown layer " + v); layer = v; }, inLayer = (name, fn) => { const p = layer; layer = name; fn(); layer = p; };
 const shape = {
  box: gc.shaded("arr-box", () => new T.BoxGeometry(), shY), pole: gc.shaded("arr-pole-" + +lite, () => new T.CylinderGeometry(.5, .5, 1, lite ? 6 : 8), shY),
  coin: gc.shaded("arr-coin-" + +lite, () => new T.CylinderGeometry(.5, .5, 1, lite ? 16 : 28), shY), taper: gc.shaded("arr-taper-" + +lite, () => new T.CylinderGeometry(.5, .345, 1, lite ? 8 : 11), shY),
  bud: gc.shaded("arr-bud", () => new T.IcosahedronGeometry(.5, 0), shY)
 };
 const color = new T.Color(), batches = new Map(), faces = new Map(), labels = [], collision = [], stats = { draws: 0, triangles: 0, instances: 0, levels: {} };
 const queue = (sh, fin, col, mat4) => {
  const id = `${layer} / ${fin} / ${sh}`;
  batches.has(id) || batches.set(id, { id, layer, shape: sh, finish: fin, items: [] });
  batches.get(id).items.push([mat4, col, mat4.elements[13] > padThreshold ? elevatedPad : null]); stats.instances++;
 };
 const part = (sh, u, y, v, w, h, d, col, yaw = 0, fin = "wall", rx = 0, rz = 0) => {
  if (!(w > 0 && d > 0 && h > 0)) throw Error("Invalid " + zone + " dimensions: " + [u, y, v, w, h, d]);
  queue(sh, fin, col, inst.compose(u, y, v, w, h, d, yaw, rx, rz));
 };
 const box = (...args) => part("box", ...args);
 const beam = (p, t, d, col, kind = "pole", style = "wall", flat = d) => { const m = inst.beam(p, t, d, flat); m && queue(lite && kind === "pole" && d < .176 ? "box" : kind, style, col, m); };
 const block = (u, v, w, d, why, yaw = 0) => { const [x, z] = world(u, v), b = { x, z, w, d, yaw: yaw + angle, why }; a.block(x, z, w, d, b.yaw); collision.push(b); };
 const solid = (u, y, v, w, h, d, col, why, yaw = 0, style = "wall") => { box(u, y, v, w, h, d, col, yaw, style); block(u, v, w, d, why, yaw); };
 const surface = (style, pts, col, rect = [0, 0, 1, 1], sh = null) => {
  const id = layer + " / " + style; faces.has(id) || faces.set(id, { id, layer, finish: style, p: [], uv: [], c: [], index: [] });
  const b = faces.get(id), base = b.p.length / 3, [x, y, w, h] = rect; color.set(col);
  for (let i = 0; i < pts.length; i++) { const k = sh ? sh[i] : 1; b.p.push(...pts[i]); b.c.push(color.r * k, color.g * k, color.b * k); b.uv.push(x + (i === 1 || i === 2 ? w : 0), y + (i > 1 ? h : 0)); }
  b.index.push(base, base + 1, base + 2); pts.length === 4 && b.index.push(base, base + 2, base + 3);
 };
 const face = (st, u, y, v, w, h, col, yaw = 0, rect = [0, 0, 1, 1], sh = null) => { const dx = w * .5 * Math.cos(yaw), dz = -w * .5 * Math.sin(yaw); surface(st, [[u - dx, y - h / 2, v - dz], [u + dx, y - h / 2, v + dz], [u + dx, y + h / 2, v + dz], [u - dx, y + h / 2, v - dz]], col, rect, sh); };
 const top = (u, v, w, d, col, y = up, st = "wall", rect = [0, 0, 1, 1], sh = null) => surface(st, [[u - w * .5, y, v + d * .5], [u + w * .5, y, v + d * .5], [u + w * .5, y, v - d * .5], [u - w * .5, y, v - d * .5]], col, rect, sh);
 const label = (id, u, y, v, w, h, yaw = 0) => { labels.push({ id, u, y, v, w, h, yaw }); face("text", u, y, v, w, h, 0xffffff, yaw, labelRect(id)); };
 const tiles = (u, v, w, d, cols, rows, pal, base = 0x706960, y = up) => {
  top(u, v, w, d, base, y); inLayer("close", () => {
   const dx = w / cols, dz = d / rows; for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const c = pal[Math.floor(rng() * pal.length)], s = 1 - (j ? 0 : .13) - (!i || i === cols - 1 ? .05 : 0);
    top(u - w / 2 + (i + .5) * dx, v - d / 2 + (j + .5) * dz, dx - .012, dz - .012, c, y + .009, "wall", [0, 0, 1, 1], [s, s, s * .96, s * .96]);
   }
  });
 };
 const pillar = (u, v, w, d, h, col, why = "pier") => { solid(u, h * .5, v, w, h, d, col, why); box(u, .136, v, w + .047, .135, d + .047, 0x77736a); box(u, h - .055, v, w + .095, .11, d + .095, 0xada99d); };
 const bar = (p, q, h, r, c) => beam([p[0], h, p[1]], [q[0], h, q[1]], r, c, "pole", "metal");
 const rail = (ax, az, bx, bz, h, steps, c = 0xd0d1c6, why = "rail", hs = [.31, .62, .95]) => {
  block(mid(ax, bx), mid(az, bz), Math.hypot(bx - ax, bz - az) + .05, .064, why, Math.atan2(az - bz, bx - ax));
  for (let i = 0; i <= steps; i++) box(ax + (bx - ax) * i / steps, h / 2 + .055, az + (bz - az) * i / steps, .053, h, .053, c, 0, "metal");
  for (const q of hs) bar([ax, az], [bx, bz], h * q + .06, .038, c);
 };
 const doors = (u, v, w, h, n, col2 = 0x516e71, tr = 0xb1b6ac) => {
  const dx = w / n; box(u, h / 2 + .07, v, w, h, .106, 0x253b43);
  for (let i = 0; i < n; i++) { const x = u - w * .5 + dx * (i + .5); box(x, h / 2 + .075, v + .067, dx - .044, h - .12, .032, i % 3 ? col2 : 0x435c5d, 0, "glass"); box(x - dx * .5, h / 2 + .07, v + .094, .04, h, .069, tr, 0, "metal"); }
  for (const y of [.13, h * .86, h + .048]) box(u, y, v + .095, w, .069, .074, tr, 0, "metal");
  box(u + w * .5, h * .5 + .07, v + .094, .044, h, .07, tr, 0, "metal"); box(u, .098, v + .106, w + .04, .037, .26, tr, 0, "metal");
  for (const s of S2) { beam([u + .105 * s, .91, v + .189], [u + .105 * s, 1.48, v + .189], .031, tr, "pole", "metal"); for (const y of [.93, 1.46]) box(u + .105 * s, y, v + .145, .029, .031, .093, tr, 0, "metal"); }
 };
 const crown = (x, y, z, w, h, d, c = 0x57733e, t = 0, core = !0) => {
  core && part("bud", x, y, z, w * .66, h * .52, d * .61, 0x3c582e, t, "leaf");
  const cnt = lite ? 3 : 5;
  for (let i = 0; i < cnt; i++) {
   const a2 = t + PI * i / cnt, dx = Math.cos(a2), dz = -Math.sin(a2), sp = Math.hypot(w * dx, d * dz) * .705, dy = h * (.66 + .12 * Math.sin(i * 4.1 + t)), u = x - .15 * w * dz * Math.cos(i * 2.58), v = z + .15 * d * dx * Math.sin(i * 1.91), sl = .21 * Math.cos(t + i * 2.175), p = (s, Y, sk) => [u + dx * s * sp + sk * dz * w, Y, v + dz * s * sp - sk * dx * d];
   surface("spray", [p(-1, y - dy * .87, -sl), p(1, y - dy * .87, -sl), p(1, y + dy * 1.13, sl), p(-1, y + dy * 1.13, sl)], c, [0, 0, 1, 1], [.47, .55, 1.24, 1.12]);
  }
 };
 const flankBush = (x, y, z, w, h, d, c = 0x567a34, t = 0) => {
  crown(x, y, z, w, h, d, c, t); inLayer("close", () => {
   const n = lite ? 4 : 10; for (let j = 0; j < n; j++) { const a2 = j * TAU / n + t; face("spray", x + Math.cos(a2) * w * .338, y + .17 * Math.cos(j * 2.58 + t) * h, z + Math.sin(a2) * d * .327, w * .71, h * .85, c, PI * .5 - a2, [0, 0, 1, 1], [.56, .68, 1.12, 1.24]); }
  });
 };
 const pot = (u, v, s = 1, base = up) => {
  part("taper", u, base + .217 * s, v, .502 * s, .434 * s, .502 * s, 0xb77650); part("pole", u, base + .425 * s, v, .516 * s, .059 * s, .516 * s, 0xe2a67e); part("pole", u, base + .455 * s, v, .456 * s, .02 * s, .456 * s, 0x50402e); block(u, v, .45 * s, .45 * s, "palm tub");
  for (let i = 0; i < (lite ? 13 : 23); i++) {
   const a2 = i * 2.3999, dx = Math.cos(a2), dz = Math.sin(a2), h = .72 + rng() * .81, r = .21 + rng() * .27, col = [0x719451, 0x435e31, 0x88a555, 0x385836, 0x56753a][i % 5], md = [u + dx * .45 * r * s, base + (h + .05) * s, v + dz * r * .45 * s], t = [u + dx * r * s, base + (h - .11 + rng() * .32) * s, v + dz * r * s];
   surface("leaf", [[u + dx * .077 * s, base + .407 * s, v + dz * .077 * s], [md[0] + dz * .045 * s, md[1], md[2] - dx * .045 * s], [t[0] + dx * .087 * s, t[1] - .071 * s, t[2] + dz * .087 * s], [md[0] - dz * .041 * s, md[1] + .027 * s, md[2] + dx * .041 * s]], col, [0, 0, 1, 1], [.53, .84, 1.18, .94]);
   if (i % 3 === 1) for (let j = -2; j <= 2; j++) { const ph = a2 + .278 * j, fx = Math.cos(ph), fz = Math.sin(ph), ln = s * (.26 + .071 * Math.cos(3 * i + j)); surface("leaf", [md, [md[0] + ln * .5 * fx + .026 * fz, md[1] + .077 * s, md[2] + ln * .5 * fz - .026 * fx], [md[0] + ln * fx, md[1] - .098 * s, md[2] + ln * fz], [md[0] + ln * .5 * fx - .026 * fz, md[1] + .069 * s, md[2] + ln * .5 * fz + .026 * fx]], i % 2 ? 0x86a750 : 0x5e8440, [0, 0, 1, 1], [.66, 1.15, .72, 1]); }
  }
 };
 const hedge = (u, v, w, d, h, c = 0x526635) => {
  box(u, .145, v, w, .238, d, 0xb5aea0); block(u, v, w, d, "boundary planting"); box(u, .24 + h * .37, v, w - .04, h * .73, d - .04, c, 0, "leaf");
  const n = Math.ceil(w / .38), m = Math.ceil(.76 * n);
  inLayer("close", () => { for (let j = 0; j < m; j++) face("spray", u - w / 2 + (j + .5) * w / m, .24 + h * .614, v + d * .5, .917, h * 1.188, j % 3 ? 0x708e3e : 0x637e31, .2 * Math.sin(3.6 * j), [0, 0, 1, 1], [.46, .55, 1.23, 1.1]); });
  for (let i = 0; i < n; i++) part("bud", u - w / 2 + (i + .5) * w / n, .24 + h * .72, v + (rng() - .5) * .09, w / n * 1.71, h * (.54 + rng() * .28), d * .96, [0x678044, c, 0x456238, 0x748640][i % 4], rng(), "leaf");
 };
 const vine = (u, y, v, len, side = 1) => inLayer("after", () => {
  let p = [u, y, v]; for (let i = 0; i < Math.ceil(len / .22); i++) {
   const x = u + Math.sin(i * .74) * .065 + side * i * .01, k = y - i * .22 - .18, z = v + Math.sin(i * 2) * .025;
   beam(p, [x, k, z], .017, 0x6a6f3e, "box"); p = [x, k, z];
   i % 3 === 1 && face("spray", x, k - .071, z + .036, .379, .541, 0x657f31, .36 * Math.cos(i * 2), [0, 0, 1, 1], [.54, .63, 1.03, 1.2]);
   for (const d2 of S2) { const w = d2 * (.093 + rng() * .12), d = .089 + rng() * .1; surface("leaf", [[x, k, z], [x + w * .7, k - .009, z + .076], [x + w, k - d, z + .107], [x + w * .18, k - d * .72, z + .05]], [0x56662e, 0x7b8d3b, 0x36512c, 0x5b7431][Math.floor(rng() * 4)], [0, 0, 1, 1], [.56, 1, .85, .74]); }
  }
 });
 const emit = (o, id, grp, fin, tris) => {
  o.name = "Arrival \xB7 " + zone + " / " + id;
  if ((grp === "shell" && ["glass","skylight","metal"].includes(fin)) ||
      (zone === "block-b" && grp !== "after")) o.userData.warmWalk = true;
  o.receiveShadow = fin !== "text" && fin !== "lamp"; o.castShadow = grp === "shell" && !["text", "skylight", "lamp"].includes(fin); o.computeBoundingSphere?.(); layers[grp].add(o); stats.draws++; stats.triangles += tris; stats.levels[grp] = (stats.levels[grp] || 0) + tris; };
 const finish = () => {
  for (const b of batches.values()) {
   const g = shape[b.shape], o = new T.InstancedMesh(g, materials[b.finish], b.items.length);
   b.items.forEach(([m, t], i) => { o.setMatrixAt(i, m); o.setColorAt(i, color.set(t)); });
   b.items.some(([, , pad]) => pad) && (o.userData.instanceGradePads = b.items.map(([, , pad]) => pad));
   emit(o, b.id, b.layer, b.finish, (g.index?.count ?? g.attributes.position.count) * b.items.length / 3);
  }
  for (const b of faces.values()) emit(new T.Mesh(makeGeo(T, { p: b.p, uv: b.uv, c: b.c, idx: b.index }), materials[b.finish]), b.id, b.layer, b.finish, b.index.length / 3);
  return { zone, anchor, angle, stats, labels, collision, world, ground };
 };
 return { T, a, zone, anchor, angle, world, ground, lite, rng, set, inLayer, onPad, part, box, beam, block, solid, surface, face, top, label, tiles, pillar, bar, rail, doors, pot, hedge, vine, crown, flankBush, finish, TAU };
}
export { arrivalFinishes, arrivalKit, labelRect };
