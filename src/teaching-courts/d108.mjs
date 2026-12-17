const G = 0.13, F = 3.579, H = 6.516, ink = "#253038", coal = "#30383e", steel = "#7a858a", bone = "#efede4", clay = "#b74c40", ocean = "#28759d", left = 6.02, right = 7.54, Z = 1.44, half = 0.728, mid = (a, b) => (a + b) / 2;
function d108Treads() {
 const a = []; let x = 13.256; for (let j = 0; j < 18; j++)
  j === 9 && (a.push({ x: x - 0.455, w: 0.91, y: mid(0.13, 3.579), name: "half" }), x -= 0.91), a.push({ x: x - 0.1335, w: 0.267, y: 0.13 + (j + 1) * (3.579 - 0.13) / 18, name: "step-" + String(j + 1).padStart(2, "0") }), x -= 0.267;
 return a;
}
function d108Bay(kit, k, api) {
 const anchor = Object.freeze([...k.origin]), [dx, dz] = anchor, zones = [-1, 1].map((s) => ({
  id: s < 0 ? "teaching-d108-white" : "teaching-d108-black", displayName: "D108 \xB7 " + (s < 0 ? "White Box" : "Black Box") + " \xB7 BIM Centre", status: "photo-interior",
  referencePeriod: "FOBE gallery; illustrative first-floor arrangement",
  // Stay beyond the central ground-level passage. Never caption it as D108.
  bounds: [dx + (s < 0 ? -13.16 : 1.86), dz + 5.31, dx + (s < 0 ? -1.86 : 13.16), dz + 11.76]
 }));
 function solid(x, z, w, d, minY, maxY, why) {
  const range = { minY, maxY, gradeAnchor: anchor }, rect = { x: dx + x, z: dz + z, w, d, yaw: 0 };
  api.block(rect.x, rect.z, w, d, 0, range), kit.solids.push({ ...rect, ...range, label: k.label, why }), kit.stats.colliders++;
 }
 function deck(id, x, z, w, d, y, priority = 20) { api.support({ id: "d108-" + id, x: dx + x, z: dz + z, w, d, y, priority, gradeAnchor: anchor }); }
 const lower = {
  ...k, block: (x, z, w, d) => solid(x, z, w, d, -0.15, 3.579 - 0.15, "D ground fitting"),
  solid(x, y, z, w, h, d, c, m) { k.box(x, y, z, w, h, d, c, m), solid(x, z, w, d, -0.15, Math.min(3.579 - 0.15, y + h * 0.5), "D ground body"); }
 }; return { zones, lower, splitRail: (rail, limit, y) => {
  for (const [l, r] of [[-limit, 6.02], [7.54, limit]])
   rail(k, mid(l, r), 3.072, r - l, y), solid(mid(l, r), 3.072, r - l, 0.184, 3.579 - 0.132, 3.579 + 1.022, "D108 gallery parapet");
 }, build: () => {
  flight(k, solid, deck), studio(k, solid, deck), redRoof(k);
 } };
}
function flight(k, solid, deck) {
 const { box, beam, sign } = k, steps = d108Treads(), start = steps[0].x + 0.1335, pad = 13.97;
 box(mid(start, pad), 0.13 - 0.038, 1.44, pad - start, 0.076, 0.728 * 2, "#bbb6a8", "stone"), deck("toe", mid(start, pad), 1.44, pad - start, 2 * 0.728, 0.13);
 for (const [i, { x, w, y, name }] of steps.entries())
  box(x, mid(0.094, y), 1.44, w, y - 0.094, 2 * 0.728, "#e2dccc", "stone"), box(x + w * 0.5 - 0.024, y - 0.012, 1.44, 0.049, 0.026, 2 * 0.728, "#77756c"), k.lite || box(x + w * 0.5 - 0.092, y + 3e-3, 1.44, 0.017, 8e-3, 2 * 0.728 - 0.07, "#8a8269"), deck(name, x, 1.44, w, 2 * 0.728, y, 33 + i), y > 0.64 && solid(x, 1.44, w, 2 * 0.728, -0.16, y - 0.511, "D108 undercroft");
 box(mid(6.02, 7.54), mid(0.1, 3.579), mid(0.706, 2.811), 7.54 - 6.02, 3.579 - 0.1, 2.105, "#d9d5ca", "stone"), deck("landing", mid(6.02, 7.54), mid(0.706, 3.17), 7.54 - 6.02, 3.17 - 0.706, 3.579), solid(mid(6.02, 7.54), mid(0.706, 2.81), 7.54 - 6.02, 2.104, -0.2, 3.579 - 0.35, "D108 stair end");
 const runs = [[start, start - 9 * 0.267, 0.13, mid(3.579, 0.13)], [start - 9 * 0.267, 7.54 + 9 * 0.267, mid(3.579, 0.13), mid(3.579, 0.13)], [7.54 + 9 * 0.267, 7.54, mid(3.579, 0.13), 3.579]];
 for (const s of [-1, 1]) {
  const z = 1.44 + s * 0.75; solid(mid(7.54, start), z, start - 7.54, 0.104, -0.06, 3.579 + 1.07, "D108 stair guard"); for (const [a, b, y, t] of runs) {
   for (let j = 0; j <= 3; j++) { const q = j / 3, x = a + q * (b - a), h = y + q * (t - y); box(x, h + 0.521, z, 0.056, 1.072, 0.058, coal, "metal"); }
   for (const h of [0.16, 0.54, 1.034]) beam([a, y + h, z], [b, t + h, z], 0.054, h === 1.034 ? steel : coal, "metal");
  }
 }
 for (const [x, z, w, d] of [ [6.02, 1.884, 0.1, 2.458], [mid(6.02, 7.54), 0.682, 7.54 - 6.02, 0.085], [7.54, 2.648, 0.094, 0.954] ])
  solid(x, z, w, d, 0.06, 3.579 + 1.036, "D108 landing rail"), box(x, 3.579 + 0.512, z, w, 0.961, d, "#eee3d4", "brick"), box(x, 3.579 + 1.02, z, w + 0.056, 0.062, d + 0.055, bone), (x === 6.02 || z === 0.682) && box(x, 3.579 * 0.5, z, w, 3.579, d, "#d6d5cc", "stone");
 const banner = (side, x, y, z, w, h, msg) => {
  box(x, y, z, side === "N" ? w : 0.062, h, side === "N" ? 0.062 : w, ink), sign(side, x + (side === "E" ? 0.035 : 0), y, z - (side === "N" ? 0.035 : 0), w - 0.018, h - 0.014, msg, bone, ink);
 }; banner("N", 9.54, 1.66, 0.664, 2.368, 0.384, "D108   /   BIM CENTRE"), banner("E", 6.02 + 0.03, 3.579 + 1.34, 1.45, 1.422, 0.389, "\u2039   D108");
 for (const d of [-1, 1]) box(6.02 + 0.026, 3.579 + 1.105, 1.45 + d * 0.51, 0.051, 0.309, 0.05, steel);
}
function studio(k, solid, deck) {
 const { box, plane, sign } = k, cap = 6.516 - 3.579, wall = (x, z, w, d, c, name) => { box(x, mid(3.579, 6.516), z, w, cap, d, c), solid(x, z, w, d, 3.579 - 0.06, 6.516, name); };
 deck("gallery", 0, mid(2.899, 11.88), 26.48, 11.88 - 2.899, 3.579), solid(0, mid(2.899, 11.88), 26.48, 11.88 - 2.899, 3.579 - 0.21, 3.579 - 0.012, "D108 existing slab"), plane("U", 0, 3.579, 4.1, 26.4, 2.412, "#c9c9c4", "cement"), wall(0, 8.572, 0.172, 6.656, coal, "BIM centre divider");
 for (const s of [-1, 1]) {
  const dark = s > 0, paint = dark ? "#555a5c" : "#f2f0e6", boxName = dark ? "BLACK BOX" : "WHITE BOX";
  wall(s * 13.225, 8.544, 0.133, 6.618, paint, "D108 end wall"), wall(s * 6.654, 11.849, 13.24, 0.179, paint, "D108 backing"), plane("U", s * 6.612, 3.579 + 2e-3, 8.554, 13.105, 6.524, dark ? "#969998" : "#ebeae5", "cement"), plane("D", s * 6.634, 6.516 - 0.024, 8.549, 13.198, 6.566, dark ? "#626467" : "#e1e0db"), solid(s * 12.853, 4.171, 0.204, 2.19, 3.579, 3.579 + 1.035, "D108 existing end guard");
  for (const [a, b] of [[0.07, 3.148], [5.052, 13.286]]) {
   const x = s * mid(a, b), len = b - a, z = 5.258;
   solid(x, z, len, 0.18, 3.579 - 0.09, 6.516, "D108 glazed studio screen"), box(x, 3.579 + 0.277, z, len, 0.553, 0.121, coal, "metal"), box(x, 3.579 + 2.644, z, len, 0.58, 0.138, coal, "metal"), plane("N", x, 3.579 + 1.454, z, len, 1.818, "#a8c7c7", "glass");
   const n = Math.ceil(len / 1.631); for (let i = 0; i <= n; i++) box(s * (a + len * i / n), 3.579 + cap * 0.5, z, 0.071, cap, 0.171, ink, "metal");
   for (let i = 0; i < n; i++) { const t = s * (a + len * (i + 0.5) / n); sign("N", t, 3.579 + 1.446, z - 0.072, len / n - 0.025, 1.812, "BIM grille", ink, null, grille); }
  }
  for (const side of [-1, 1]) box(4.1 * s + 0.91 * side, 3.579 + 1.214, 5.256, 0.094, 2.428, 0.18, "#b5bfbc", "metal");
  box(4.1 * s, 3.579 + 2.64, 5.243, 2.018, 0.573, 0.18, ink), sign("N", 4.1 * s, 3.579 + 2.514, 5.143, 1.746, 0.281, "D108 / " + boxName, bone, ink), sign("S", 4.1 * s, 3.579 + 2.514, 5.347, 0.945, 0.223, "KELUAR", bone, "#287057");
  for (let i = 0; i < 4; i++) {
   const x = s * (6.12 + 1.86 * i), word = ["PLAN", "MODEL", "DETAIL", "BUILD"][i];
   box(x, 3.579 + 1.417, 5.151, 0.765, 1.654, 0.045, ink), sign("N", x, 3.579 + 1.417, 5.124, 0.739, 1.625, word, "#f8f6eb", "#366985", poster(i, word)), k.lite || box(x, 3.579 + 2.293, 5.07, 0.066, 0.072, 0.138, steel);
  }
  sign("N", s * 1.559, 3.579 + 1.51, 5.128, 2.353, 0.472, "BIM CENTRE", bone, "#246b9c"), sign("N", s * 1.559, 3.579 + 1.128, 5.128, 2.353, 0.241, "BUILDING INFORMATION MODELLING", ink, bone);
  for (let i = 0; i < 10; i++) box(s * (0.529 + 1.306 * i), 6.516 - 0.161, 4.169, 0.054, 0.099, 2.025, coal, "metal");
  for (let j = 0; j < 3; j++) box(s * 6.611, 6.516 - 0.128, 3.254 + 0.842 * j, 13.18, 0.116, 0.075, ink, "metal"); for (let i = 0; i < 4; i++) pendant(k, s * (1.752 + 3.111 * i), 4.089, 1);
  for (const z of [6.324, 9.376]) deskRow(k, solid, s, z, dark); for (let j = 0; j < 3; j++) {
   const z = 6.183 + j * 2.37; box(s * 6.644, 6.516 - 0.077, z, 13.129, 0.098, 0.061, dark ? ink : steel); for (const x of [2.49, 6.274, 10.741])
    dark ? pendant(k, s * x, z, 0.74) : (box(s * x, 6.516 - 0.091, z, 1.54, 0.112, 0.335, steel), plane("D", s * x, 6.516 - 0.151, z, 1.473, 0.28, "#f6fbff", "glow", "present"));
  }
  demonstration(k, solid, s); for (const x of [1.45, 4.526, 7.602, 10.678]) {
   const v = s * x; box(v, 3.579 + 1.656, 11.732, 2.729, 1.456, 0.049, dark ? "#344249" : "#97a7a6", "metal"), plane("N", v, 3.579 + 1.655, 11.699, 2.584, 1.298, dark ? "#647a84" : "#d4e0df", "glow");
   for (let i = 0; i < 6; i++) box(v - 1.181 + i * 0.457, 3.579 + 1.655, 11.684, 0.033, 1.32, 0.042, steel); box(v, 3.579 + 1.109, 11.658, 2.671, 0.075, 0.109, steel);
  }
 }
}
function pendant(k, x, z, r) {
 const drop = 0.286 * r;
 k.box(x, 6.516 - 0.036 - drop * 0.5, z, 0.034, drop, 0.034, ink), k.ring(x, 6.516 - 0.086 - drop, z, 0.176 * r, 0.152 * r, ink, "metal", 8, 0.055 * r), k.ring(x, 6.516 - 0.17 - drop, z, 0.147 * r, 0.027 * r, "#ffda9a", "glow", 8, 0.143 * r, "present");
}
function deskRow(k, solid, s, z, dark) {
 const { box, sign } = k, x = s * 9.156, length = 7.52, top = dark ? "#585f63" : "#dfddd2";
 box(x, 3.579 + 0.744, z, length, 0.063, 0.88, top), box(x, 3.579 + 0.711, z, length, 0.028, 0.883, dark ? ink : steel), box(x, 3.579 + 0.92, z - 0.408, length, 0.47, 0.062, dark ? "#6c7071" : "#eae6dd"), solid(x, z + 0.328, length, 1.644, 3.579, 3.579 + 1.353, "BIM workstations and chairs"), k.contact(x, z + 0.316, length + 0.613, 2.247, 3.579 + 0.012);
 for (let j = 0; j <= 5; j++) box(s * (5.426 + 1.491 * j), 3.579 + 0.372, z, 0.046, 0.711, 0.752, dark ? coal : steel); for (let j = 0; j < 5; j++) {
  const cx = s * (6.165 + j * 1.491), tower = cx - 0.464;
  box(cx + 0.126, 3.579 + 1.115, z - 0.052, 0.618, 0.372, 0.069, ink), box(cx + 0.126, 3.579 + 0.939, z - 0.053, 0.076, 0.269, 0.061, steel), box(cx + 0.126, 3.579 + 0.797, z - 0.043, 0.239, 0.032, 0.202, coal);
  const variant = (j + (z > 8 ? 2 : 0) + (dark ? 0 : 1)) % 3; if (sign(
   "S", cx + 0.126, 3.579 + 1.119, z - 0.013, 0.58, 0.334, "Model screen " + variant, bone, "#ecebe5", (g) => screenArt(g, variant), "present"
  ), box(cx + 0.131, 3.579 + 0.794, z + 0.266, 0.424, 0.026, 0.142, dark ? ink : "#869497"), box(cx + 0.423, 3.579 + 0.794, z + 0.245, 0.07, 0.036, 0.107, ink), box(tower, 3.579 + 1.013, z - 0.067, 0.239, 0.466, 0.451, "#20282f", "metal"), sign("S", tower, 3.579 + 1.016, z + 0.164, 0.19, 0.412, "PC fan", ocean, ink, frontFan, "present"), sign("E", tower + 0.122, 3.579 + 1.017, z - 0.063, 0.412, 0.414, "PC case", ocean, ink, caseFan, "present"), box(tower, 3.579 + 1.214, z + 0.166, 0.058, 0.015, 0.01, steel), !k.lite) for (let i = 0; i < 4; i++) box(cx + 0.116, 3.579 + 0.809, z + 0.227 + i * 0.027, 0.346, 6e-3, 0.014, "#768186");
  const p = cx + 0.06, c = z + 0.846;
  box(p, 3.579 + 0.459, c, 0.483, 0.078, 0.46, dark ? "#465459" : "#606e72"), box(p, 3.579 + 0.747, c + 0.212, 0.446, 0.423, 0.065, coal, "paint", "scene"), box(p, 3.579 + 0.575, c + 0.214, 0.043, 0.215, 0.051, ink), box(p, 3.579 + 0.264, c, 0.063, 0.356, 0.06, steel);
  for (const a of [0, Math.PI / 2]) box(p, 3.579 + 0.106, c, 0.478, 0.038, 0.046, ink, "paint", "scene", a); for (const t of [-1, 1])
   box(p + t * 0.209, 3.579 + 0.065, c, 0.059, 0.103, 0.061, ink), box(p, 3.579 + 0.065, c + t * 0.209, 0.059, 0.103, 0.061, ink), k.lite || (box(p + t * 0.236, 3.579 + 0.543, c, 0.029, 0.197, 0.034, steel), box(p + t * 0.236, 3.579 + 0.652, c, 0.055, 0.031, 0.266, ink), box(p + t * 0.195, 3.579 + 0.771, c + 0.25, 0.026, 0.347, 0.014, steel));
 }
}
function demonstration(k, solid, s) {
 const { box, sign } = k, x = s * 1.77, z = 8.405; box(x, 3.579 + 0.776, z, 1.754, 0.074, 2.139, bone); for (const d of [-1, 1]) box(x + s * d * 0.753, 3.579 + 0.375, z, 0.071, 0.744, 1.997, steel);
 box(x, 3.579 + 0.835, z, 1.131, 0.044, 1.775, "#80998b"); for (let j = 0; j < 3; j++) {
  const y = 4.5040000000000004 + j * 0.175; box(x, y, z, 0.882 - 0.142 * j, 0.142, 1.29 - 0.245 * j, "#9ebcc9"), box(x, y + 0.081, z, 0.965 - 0.142 * j, 0.026, 1.36 - 0.245 * j, bone);
  for (const t of [-1, 1]) for (let n = 0; n < 4; n++)
   box(x + t * (0.421 - 0.071 * j), y, z + (0.392 - 0.074 * j) * (n / 1.5 - 1), 0.037, 0.168, 0.054, bone);
 }
 solid(x, z, 1.761, 2.158, 3.579, 3.579 + 1.385, "BIM study model"), k.contact(x, z, 2.2, 2.694, 3.579 + 0.014); const face = s > 0 ? "E" : "W";
 box(s * 0.137, 3.579 + 1.785, z, 0.096, 1.659, 2.961, ink), sign(face, s * 0.192, 3.579 + 1.795, z, 2.884, 1.562, "Model screen", bone, "#d3e4e5", screenArt, "present");
}
function redRoof(k) {
 for (const t of [-1, 1]) {
  const z = 7.53 * t, p = z - 4.93, q = z + 4.93;
  k.face([[-13.75, 10.417, p], [-13.75, 12.093, z], [13.75, 12.093, z], [13.75, 10.417, p]], clay, "paint", "scene", [0.88, 1, 1, 0.88]), k.face([[-13.75, 12.093, z], [-13.75, 10.417, q], [13.75, 10.417, q], [13.75, 12.093, z]], "#b25548", "paint", "scene", [1, 0.84, 0.84, 1]);
  for (const s of [-1, 1]) {
   const a = [[13.75 * s, 10.417, p], [13.75 * s, 10.417, q], [13.75 * s, 12.093, z]]; k.face(s < 0 ? a : a.reverse(), bone);
   for (const i of [p, q]) k.beam([13.75 * s, 10.417, i], [13.75 * s, 12.093, z], 0.108, "#813b35"); k.box(0, 10.417 - 0.071, z + 4.909 * s, 2 * 13.75, 0.172, 0.11, "#d5d0c6", "stone");
  }
  if (k.box(0, 12.093 + 0.029, z, 2 * 13.75 + 0.129, 0.12, 0.19, "#a54139"), !k.lite) for (let i = 0; i <= 34; i++) for (const zz of [p, q]) {
   const v = -13.48 + 26.96 * i / 34; k.beam([v, 10.417 + 9e-3, zz], [v, 12.093 + 9e-3, z], 0.016, "#97443c");
  }
 }
}
function grille(g) {
 g.scale(4, 1), g.strokeStyle = "#242c32", g.lineWidth = 0.86, g.beginPath(); for (let i = -128; i < 256; i += 10)
  g.moveTo(i, 0), g.lineTo(i + 90, 128), g.moveTo(i, 0), g.lineTo(i - 90, 128);
 g.stroke();
}
function shape(g, c, points) { g.beginPath(); for (const [x, y] of points) g.lineTo(x, y); g.closePath(), g.fillStyle = c, g.fill(); }
function studyDrawing(g, u, v, w, h, tone = "#f5f2e4") {
 for (let j = 0; j < 3; j++) {
  const a = w * (1 - 0.17 * j), b = h * (1 - 0.19 * j), y = v - j * h * 0.82;
  shape(g, "#4e7386", [[u - a, y], [u, y + b], [u, y + b - h * 0.68], [u - a, y - h * 0.68]]), shape(g, "#7cb1be", [[u + a, y], [u, y + b], [u, y + b - h * 0.68], [u + a, y - h * 0.68]]), shape(g, tone, [[u - a, y - h * 0.68], [u, y - b - h * 0.68], [u + a, y - h * 0.68], [u, y + b - h * 0.68]]), g.strokeStyle = "#ddeaf0", g.lineWidth = Math.max(0.5, w * 0.016), g.beginPath();
  for (const s of [-1, 1]) for (let i = 1; i < 6; i++) { const x = u + a * i * s / 6, yy = y + b * (1 - i / 6); g.moveTo(x, yy), g.lineTo(x, yy - h * 0.66); }
  g.stroke();
 }
}
function screenArt(g, variant = 0) {
 g.scale(512 / 224, 1), g.fillStyle = "#194979", g.fillRect(0, 0, 224, 10), g.fillStyle = "#cad6db", g.fillRect(0, 10, 224, 18), g.fillRect(0, 28, 36, 100); for (let i = 0; i < 14; i++)
  g.fillStyle = i % 3 ? "#7895a5" : "#397c8b", g.fillRect(4 + 15 * i, 14, 9, 8), g.fillRect(7, 35 + 6 * i, 17 + i % 3 * 4, 0.94);
 g.strokeStyle = "#d2d9d8", g.lineWidth = 0.68, g.beginPath(); for (let i = 0; i < 12; i++)
  g.moveTo(36 + i * 14, 122), g.lineTo(87 + i * 11, 78), g.moveTo(51, 80 + i * 4), g.lineTo(224, 80 + i * 4);
 g.stroke(), variant === 2 ? elevation(g, 132, 103, 136, 18) : studyDrawing(g, 132, 97, 57, 19, variant === 1 ? "#a4c292" : "#f2c47f");
}
function elevation(g, u, v, w, h) {
 for (let j = 0; j < 3; j++) {
  const width = w * (1 - 0.17 * j), x = u - width * 0.5, y = v - (j + 1) * h; g.fillStyle = "#87b6bf", g.fillRect(x, y, width, h), g.fillStyle = "#4c7589";
  for (let i = 0; i < 8; i++) g.fillRect(x + width * i / 8 + 2, y + 3, width / 8 - 3, h - 6); g.fillStyle = "#dda354", g.fillRect(x - 4, y - 1, width + 8, 3);
 }
 g.fillStyle = "#809d80", g.fillRect(u - w * 0.67, v, w * 1.34, h * 0.32);
}
function poster(i, word) {
 return (g) => {
  g.scale(8, 1), g.fillStyle = ["#73959d", "#cda278", "#7b8992", "#e4ac67"][i], g.fillRect(0, 0, 64, 103), g.fillStyle = i % 2 ? "#ead7b4" : "#aac9cf", g.fillRect(0, 65, 64, 38), g.strokeStyle = "#e5edeb", g.lineWidth = 0.68, g.beginPath();
  for (let j = 0; j < 7; j++)
   g.moveTo(56 - j * 9, 13), g.lineTo(56 - j * 9, 100), g.moveTo(0, 20 + 12 * j), g.lineTo(64, 20 + 12 * j);
  g.stroke(), i === 2 ? elevation(g, 32, 74, 46, 13) : studyDrawing(g, 31, 71 - i * 4, 26, 12 + i, "#ffefce"), g.fillStyle = "#fafaf5", g.font = "bold 11px Arial", g.fillText(word, 32, 115, 54);
 };
}
function ring(g, x, y, r, c) {
 const a = g.createRadialGradient(x, y, 0, x, y, r);
 a.addColorStop(0, "#8dc3ff"), a.addColorStop(0.38, "#283465"), a.addColorStop(0.72, c), a.addColorStop(0.81, "#b2eafd"), a.addColorStop(0.88, c), a.addColorStop(1, "#1a1c28"), g.fillStyle = a, g.beginPath(), g.arc(x, y, r, 0, Math.PI * 2), g.fill();
}
function frontFan(g) { g.scale(8, 1), ring(g, 32, 36, 26, "#5364f1"), ring(g, 32, 90, 26, "#915ff2"); }
function caseFan(g) {
 g.scale(4, 1), g.fillStyle = "#283349", g.fillRect(9, 11, 105, 98), g.fillStyle = "#303b52"; for (let i = 0; i < 8; i++) g.fillRect(21 + i * 11, 18, 6, 83);
 ring(g, 55, 48, 35, "#44adff"), g.fillStyle = "#1d2839", g.fillRect(12, 87, 84, 14), g.fillStyle = "#53cad8", g.fillRect(16, 89, 74, 2);
}
export { d108Bay, d108Treads };
