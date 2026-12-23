const PI = Math.PI, ivory = "#efeae0", ash = "#daba8e", oak = "#c69263", graphite = "#292b31", grey = "#9fa8b3", silver = "#aeaead", black = "#242429", gum = ["#8ca1ab", "#ced7d8", "#bda8aa", "#667882", "#505157", "#c9aea5"], plum = ["#bb919f", "#a87988", "#9d737c", "#d1a9ad"];
function libraryInterior(k) {
 const { set, box, tube, disc, block, sign, piece, oval, pole, rng, ao } = k, spaces = { cafeSeats: 0, studySeats: 0, desk: 0, books: 0, exhibits: 0 }, bits = items(k, spaces); set("fit");
 for (const side of [-1, 1])
  box(side * 7.19, 1.891, 4.203, 8.66, 3.589, 0.222, ivory, 0, "plaster"), block(side * 7.19, 4.203, 8.66, 0.222, "caf\xE9 partition"), box(side * 2.603, 1.87, 4.192, 0.546, 3.551, 0.065, "#cfecfa", 0, "clear"), box(side * 2.324, 1.87, 4.223, 0.065, 3.551, 0.102, silver, 0, "silver"), box(side * 2.904, 1.87, 4.223, 0.104, 3.551, 0.132, silver, 0, "silver"), block(side * 2.603, 4.192, 0.656, 0.114, "interior glass"), box(side * 1.432, 0.612, 4.037, 0.232, 1.023, 1.175, "#b7babc", 0, "silver"), box(side * 1.432, 1.158, 4.037, 0.247, 0.092, 1.176, "#5d6e78"), block(side * 1.432, 4.037, 0.245, 1.182, "lobby pedestal"), box(side * 4.29, 1.866, 7.84, 0.439, 3.56, 0.494, ash, 0, "oak"), block(side * 4.29, 7.84, 0.439, 0.494, "wood pier");
 box(0, 3.373, 4.203, 4.661, 0.672, 0.087, "#d1e3eb", 0, "clear"), box(0, 3.06, 4.216, 5.816, 0.107, 0.153, silver, 0, "silver"), box(0, 3.587, 6.184, 8.225, 0.226, 4.28, "#353438");
 for (let j = 0; j < 7; j++) box(0, 3.394, 4.445 + j * 0.59, 8.182, 0.1, 0.097, "#1c1c1e"); for (let j = 0; j < 3; j++) box(-3.4 + j * 3.4, 3.399, 6.05, 0.068, 0.192, 3.813, black);
 for (const u of [-1.19, 1.19]) tube(u, 3.147, 7.856, 0.019, 0.57, "#af9159"); box(0, 2.961, 7.837, 2.775, 0.027, 0.047, "#7a6650"), sign("chill", 0, 2.911, 7.897, 2.71, 0.58);
 for (const side of [-1, 1]) {
  const u = side * 4.29; box(u, 0.166, 7.84, 0.474, 0.144, 0.534, "#534035"); for (let j = -2; j <= 2; j++) box(u + 0.077 * j, 1.923, 8.092, 9e-3, 3.348, 0.011, "#997249");
  box(u, 3.303, 7.84, 0.598, 0.11, 0.656, "#977350", 0, "oak"), box(side * 2.256, 3.282, 6.218, 0.525, 0.141, 3.525, "#323135");
  for (let j = 0; j < 5; j++) box(side * 2.256, 3.274, 4.576 + j * 0.809, 0.544, 0.156, 0.03, "#4b4b4e"); box(side * 2.256, 3.194, 6.586, 0.639, 0.027, 0.46, "#9d9d98");
  for (let j = 0; j < 7; j++) box(side * 2.256, 3.173, 6.408 + j * 0.058, 0.578, 0.021, 0.032, "#25272a");
  box(side * 7.842, 3.448, 8.013, 6.52, 0.31, 0.133, "#f2e5d0"), box(side * 7.842, 3.565, 8.111, 6.52, 0.032, 0.091, "#c8bcac");
 }
 for (const [u, v, w] of [[-2.94, 6.98, 1.64], [2.91, 6.91, 1.35], [-1.05, 5.77, 0.92], [1.18, 5.26, 1.14]]) {
  for (const x of [u - w * 0.42, u + w * 0.42]) tube(x, 3.42, v, 0.024, 0.3, "#5f6169"); box(u, 3.27, v, w, 0.051, 0.05, "#aaaeb3"), box(u, 3.237, v, w - 0.05, 0.017, 0.028, "#e5eef0", 0, "lamp");
 }
 for (const v of [5.48, 7.723, 8.57, 11.21, 13.32]) {
  box(0, 3.376, v, 20.27, 0.039, 0.051, v < 8 ? graphite : ivory); for (let j = -5; j <= 5; j++) {
   const u = j * 1.91; tube(u, 3.308, v, 0.041, 0.12, silver), tube(u, 3.184, v, 0.095, 0.17, v < 8 ? graphite : ivory), disc(u, 3.091, v, 0.08, 0.014, "#fff2bf", "lamp");
  }
 }
 cafe(k, bits, spaces), set("fit"); const tables = [[-9.15, 11.94], [-6.13, 11.91], [-3.1, 11.61], [3.1, 11.64], [6.2, 11.91], [9.16, 11.94], [-2.82, 6.68]];
 for (const [i, [u, v]] of tables.entries())
  bits.roundTable(u, v, 0.52, i * 0.27 + 0.15, i), spaces.cafeSeats += 4;
 box(10.914, 0.998, 7.254, 0.704, 0.082, 4.06, ash, 0, "oak"), box(11.193, 0.521, 7.254, 0.113, 0.918, 4.059, oak, 0, "oak"), block(10.693, 6.917, 1.189, 4.732, "window laptop bar and end clearance");
 for (let j = 0; j < 5; j++) {
  const v = 5.643 + j * 0.783;
  bits.stool(10.26, v, 0.743, j % 2 ? "#edede3" : "#e5e5db"), box(11.079, 1.071, v, 0.133, 0.063, 0.181, "#e2e0d2"), box(11.005, 1.087, v, 0.013, 0.019, 0.065, "#404b52"), j % 2 === 0 && bits.pendant(10.917, v, 2.38), spaces.cafeSeats++;
 }
 box(7.19, 1.44, 4.425, 4.462, 2.405, 0.209, "#b18d67", 0, "oak"), box(7.19, 1.59, 4.571, 4.547, 0.065, 0.109, "#ffdc88", 0, "lamp"), oval(7.185, 0.455, 4.978, 4.69, 0.42, 0.793, "#d4ae63"), oval(7.185, 0.904, 4.612, 4.69, 0.868, 0.229, "#edbd61"), block(7.19, 5.497, 4.917, 2.152, "banquette");
 for (let i = 0; i < 5; i++) {
  const u = 5.45 + 0.86 * i;
  disc(u, 0.831, 5.669, 0.724, 0.058, "#e4c69a", "oak"), tube(u, 0.456, 5.669, 0.073, 0.691, silver, "silver"), disc(u, 0.121, 5.669, 0.351, 0.038, silver, "silver"), bits.chair(u, 6.351, PI + (i - 2) * 0.065, gum[i]), i % 2 === 0 && bits.pendant(u, 5.678, 2.202), spaces.cafeSeats += 2;
 }
 for (let j = 0; j < 5; j++) { const u = 5.33 + j * 0.929; box(u, 0.682, 5.026, 0.917, 0.086, 0.664, "#e6b562"), box(u, 0.965, 4.737, 0.92, 0.534, 0.06, "#ecc36f"); }
 for (const u of [4.927, 9.441]) box(u, 1.452, 4.586, 0.068, 2.402, 0.239, "#8a6946", 0, "oak");
 box(7.19, 2.604, 4.517, 4.578, 0.076, 0.259, "#806047", 0, "oak"), bits.cup(6.212, 0.864, 5.604), bits.book(8.088, 0.866, 5.711, 0.046, "#5c7e73"), bits.bookcase(4.426, 4.685, 0.785, 2.927, 3, !1), bits.sofa(2.981, 5.102, 2.468, 0, "#b98a9c"), bits.armchair(2.01, 7.431, PI - 0.41, "#b5999b"), bits.armchair(3.291, 7.32, PI + 0.21, "#a38490"), block(2.814, 6.036, 2.42, 2.67, "entrance lounge"), block(2.599, 7.476, 2.291, 1.074, "curved lounge seat backs"), disc(2.811, 0.506, 6.19, 0.81, 0.066, "#c28c69", "oak"), tube(2.811, 0.291, 6.19, 0.172, 0.398, "#744934");
 for (const [u, v] of [[1.966, 6.128], [3.681, 6.157]])
  disc(u, 0.345, v, 0.487, 0.485, "#757574"), disc(u, 0.582, v, 0.481, 0.041, "#969393");
 return spaces.cafeSeats += 7, levelG(k, bits, spaces), studyTraces(k), thenAndNow(k), spaces;
}
function items(k, spaces) {
 const { lite, set, box, tube, disc, block, sign, piece, oval, pole, rng, ao } = k;
 function chair(u, v, yaw, c, wood = ash) {
  const cs = Math.cos(yaw), sn = Math.sin(yaw), rel = (x, z) => [u + x * cs + z * sn, v - x * sn + z * cs];
  lite ? box(u, 0.55, v, 0.491, 0.09, 0.461, c, yaw) : oval(u, 0.55, v, 0.491, 0.091, 0.487, c, yaw); const [bu, bv] = rel(0, -0.205); piece("shell", bu, 0.769, bv, 0.502, 0.516, 0.24, c, yaw);
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
   const [tx, tz] = rel(x * 0.137, z * 0.125), [bx, bz] = rel(x * 0.224, z * 0.221); pole(tx, 0.519, tz, bx, 0.097, bz, 0.034, wood, "matte", "box"), lite || ao(bx, bz, 0.057, 0.057, 0.52);
  }
  ao(u, v, 0.527, 0.502, 0.37);
 }
 function stool(u, v, y, c) {
  disc(u, y, v, 0.397, 0.073, c); for (const x of [-1, 1]) for (const z of [-1, 1])
   pole(u + x * 0.107, y - 0.02, v + z * 0.107, u + x * 0.181, 0.095, v + z * 0.181, 0.042, oak);
  box(u - 0.137, 0.369, v, 0.036, 0.032, 0.266, "#aca688", 0, "silver"), ao(u, v, 0.5, 0.5, 0.55);
 }
 function roundTable(u, v, r, turn, i) {
  disc(u, 0.831, v, 2 * r, 0.07, "#dec29d", "oak"), tube(u, 0.473, v, 0.089, 0.681, silver, "silver"), disc(u, 0.128, v, 0.431, 0.049, "#a9a7a2", "silver");
  for (let j = 0; j < 4; j++) { const a = turn + j * PI * 0.5, t = r + 0.221; chair(u + Math.sin(a) * t, v + Math.cos(a) * t, PI + a + rng() * 0.176 - 0.088, gum[(i + j) % 6]); }
  v < 4.2 ? block(u, 2.21, 1.976, 3.256, "corner seating to window return") : block(u, v, 1.872, 1.872, "study table and chairs"), i % 3 !== 1 && book(u + 0.106, 0.868, v + 0.042, -turn), i % 2 === 0 && cup(u - 0.178, 0.867, v - 0.153);
 }
 function sofa(u, v, width, yaw, c) {
  const cs = Math.cos(yaw), sn = Math.sin(yaw);
  oval(u, 0.264, v, width - 0.09, 0.256, 0.694, "#443735", yaw), oval(u, 0.45, v, width, 0.363, 0.813, c, yaw), oval(u - 0.312 * sn, 0.788, v - 0.312 * cs, width, 0.693, 0.217, c, yaw);
  for (const s of [-1, 1]) oval(u + (width * 0.5 - 0.078) * s * cs, 0.626, v - (width * 0.5 - 0.078) * s * sn, 0.154, 0.415, 0.753, c, yaw); const n = Math.round(width / 0.81);
  for (let j = 0; j < n; j++) { const t = (j - (n - 1) * 0.5) * (width - 0.25) / n; oval(u + t * cs + 0.061 * sn, 0.606, v - t * sn + 0.061 * cs, (width - 0.33) / n, 0.119, 0.569, c, yaw); }
  ao(u, v, width, 0.871);
 }
 function armchair(u, v, yaw, c) {
  const cs = Math.cos(yaw), sn = Math.sin(yaw); for (const x of [-1, 1]) for (const z of [-1, 1]) {
   const dx = x * 0.29 * cs + z * 0.248 * sn, dz = -x * 0.29 * sn + z * 0.248 * cs; pole(u + dx, 0.108, v + dz, u + dx * 0.86, 0.359, v + dz * 0.86, 0.05, "#4b3a2e");
  }
  oval(u, 0.443, v, 0.804, 0.308, 0.747, c, yaw), oval(u - 0.287 * sn, 0.917, v - 0.287 * cs, 0.851, 0.873, 0.22, c, yaw); for (const s of [-1, 1])
   oval(u + s * 0.353 * cs, 0.633, v - s * 0.353 * sn, 0.146, 0.517, 0.783, c, yaw), oval(u + s * 0.354 * cs - 0.212 * sn, 0.986, v - s * 0.354 * sn - 0.212 * cs, 0.148, 0.628, 0.296, c, yaw);
  oval(u + 0.054 * sn, 0.589, v + 0.054 * cs, 0.609, 0.149, 0.599, c, yaw), ao(u, v, 0.867, 0.778, 0.71);
 }
 function pendant(u, v, h) { tube(u, (3.423 + h) * 0.5, v, 0.015, 3.429 - h, "#5e5d59"), piece("shade", u, h, v, 0.281, 0.253, 0.281, ivory), disc(u, h - 0.114, v, 0.244, 0.026, "#ffe7a8", "lamp"); }
 function book(u, y, v, angle = 0, col = "#31576a") {
  box(u, y + 0.021, v, 0.186, 0.036, 0.253, col, angle), box(u, y + 0.023, v, 0.184, 0.021, 0.257, "#f7ead2", angle), box(u, y + 0.042, v, 0.186, 8e-3, 0.253, col, angle);
 }
 function cup(u, y, v) { piece("taper", u, y + 0.066, v, 0.083, 0.132, 0.083, ivory, 0, "matte", PI), disc(u, y + 0.137, v, 0.093, 0.017, "#3f3d39"), tube(u, y + 0.072, v, 0.077, 0.057, "#9d795b"); }
 function bookcase(u, v, width, height, rows, books = !0) {
  const h = (height - 0.16) / rows; box(u, 0.1 + height * 0.5, v - 0.136, width, height, 0.104, "#8d7057", 0, "oak");
  for (const s of [-1, 1]) box(u + s * (width * 0.5 - 0.026), 0.1 + height * 0.5, v, 0.051, height, 0.409, "#b09973", 0, "oak"); block(u, v, width, 0.431, "bookcase");
  const palette = ["#93804a", "#7c5239", "#234a68", "#c9945b", "#b6aaa0", "#692f29", "#607657", "#ded3be", "#2a374a", "#5b7383", "#a85a4c"]; for (let i = 0; i <= rows; i++) {
   const y = 0.172 + i * h; if (box(u, y, v, width, 0.044, 0.414, ash, 0, "oak"), i === rows) break; if (!books) {
    i === 1 ? (oval(u, y + 0.175, v + 0.02, 0.259, 0.303, 0.257, "#b7a18d"), tube(u, y + 0.378, v, 0.11, 0.196, "#b7a18d")) : piece("leaf", u, y + 0.242, v, 0.351, 0.302, 0.349, "#596f36", i, "green"), box(u, y + h - 0.046, v + 0.13, width - 0.1, 0.039, 0.086, "#ffdb89", 0, "lamp");
    continue;
   }
   let x = u - width * 0.5 + 0.06; for (; x < u + width * 0.5 - 0.12; ) {
    const w = 0.034 + rng() * 0.052, ht = (h - 0.065) * (0.69 + rng() * 0.289), d = 0.183 + rng() * 0.092, col = palette[Math.floor(rng() * palette.length)];
    box(x + w * 0.5, y + 0.022 + ht * 0.5, v + 0.04, w, ht, d, col), !lite && rng() < 0.72 && k.face("inset", x + w * 0.5, y + 0.094, v + 0.047 + d * 0.5, w * 0.844, 0.021, 0, "#d9cdb7"), x += w + 6e-3, spaces.books++;
   }
  }
 }
 return { chair, stool, roundTable, sofa, armchair, pendant, book, cup, bookcase };
}
function cafe(k, bits, spaces) {
 const { set, box, tube, disc, block, sign, piece, oval, pole, rng } = k; set("fit"); for (let j = 0; j < 12; j++) box(-7.42, 0.284 + j * 0.24, 4.371, 6.79, 0.018, 0.041, "#cabfb0");
 box(-7.42, 1.956, 4.48, 3.77, 1.387, 0.058, "#3e3430"), sign("menu", -7.42, 1.956, 4.53, 3.69, 1.349); for (const s of [-1, 1]) tube(-7.42 + s * 0.756, 3.104, 5.27, 0.018, 0.902, "#ad9260");
 oval(-7.42, 2.856, 5.274, 2.36, 0.556, 0.146, "#fffbe3", 0, "lamp"), sign("sunny", -7.42, 2.862, 5.361, 2.196, 0.499), box(-7.43, 0.21, 5.751, 5.81, 0.214, 1.039, "#655443"), box(-7.43, 0.712, 5.757, 5.824, 0.851, 1.09, "#e0dbd3", 0, "plaster"), box(-7.43, 1.143, 5.754, 5.913, 0.096, 1.241, "#d7c9af", 0, "plaster"), box(-7.43, 1.063, 6.322, 5.826, 0.031, 0.028, "#99846a");
 for (let j = 0; j < 14; j++) { const u = -10.126 + j * 0.39, v = 6.307; pole(u, 0.383, v, u + 0.283 + rng() * 0.4, 1.016, v, 0.014, "#bdb5ac", "matte", "box", 6e-3); }
 sign("open", -7.381, 0.968, 6.348, 0.781, 0.154), block(-7.428, 5.324, 5.951, 2.074, "Sunnydae counter"), box(-5.45, 1.239, 5.813, 1.496, 0.118, 0.662, graphite), box(-5.45, 1.557, 5.802, 1.489, 0.585, 0.656, "#ccedea", 0, "clear");
 for (const h of [1.312, 1.537, 1.828])
  box(-5.45, h, 5.807, 1.51, 0.022, 0.68, silver, 0, "silver"), box(-5.45, h, 6.156, 1.516, 0.027, 0.018, "#ffda83", 0, "lamp");
 for (const u of [-6.18, -4.72]) box(u, 1.568, 6.13, 0.041, 0.562, 0.039, silver, 0, "silver"); for (let i = 0; i < 5; i++) {
  const u = -5.979 + i * 0.269;
  disc(u, 1.391, 6.025, 0.158, 0.134, i % 2 ? "#b87842" : "#e6c18d"), disc(u, 1.462, 6.025, 0.161, 0.018, "#eddbb1"), piece("leaf", u, 1.601, 5.964, 0.201, 0.116, 0.174, "#bb7838", 0, "matte");
 }
 for (const u of [-9.32, -7.87, -6.38])
  bits.pendant(u, 5.91, 2.473);
 box(-7.43, 0.241, 6.287, 5.8, 0.222, 0.026, "#725544"); for (let j = 0; j < 47; j++)
  box(-10.27 + j * 0.124, 0.241, 6.312, 0.059, 0.218, 0.032, j % 5 ? "#735342" : "#8a6350");
 for (let j = 0; j < 3; j++) { const u = -8.645 + j * 1.237; box(u, 1.948, 4.54, 0.027, 1.32, 0.012, "#927a5b"); }
 for (const y of [1.333, 1.563, 1.803])
  box(-5.45, y, 5.802, 1.408, 0.015, 0.57, "#9caaab", 0, "silver");
 box(-9.551, 1.487, 5.618, 1.153, 0.563, 0.581, graphite), box(-9.551, 1.624, 5.912, 1.184, 0.213, 0.126, silver, 0, "silver"); for (let i = 0; i < 5; i++) bits.cup(-9.981 + i * 0.169, 1.772, 5.645);
 for (let i = 0; i < 6; i++) bits.cup(-8.65 + i * 0.129, 1.198, 6.078);
 box(-7.284, 1.46, 5.896, 0.513, 0.342, 0.061, "#3d4146", 0, "matte", -0.147), box(-7.284, 1.32, 5.843, 0.079, 0.237, 0.079, silver, 0, "silver"), box(-7.284, 1.205, 5.843, 0.286, 0.033, 0.22, graphite), box(-7.574, 0.862, 8.097, 2.771, 0.075, 0.747, "#d5b080", 0, "oak");
 for (const u of [-8.643, -6.494]) for (const v of [7.799, 8.394]) box(u, 0.468, v, 0.063, 0.775, 0.063, graphite); for (let i = 0; i < 3; i++)
  bits.chair(-8.493 + i * 0.917, 7.433, 0.082 * (i - 1), plum[i], "#453936"), bits.chair(-8.449 + i * 0.902, 8.738, PI + 0.082 * (i - 1), gum[i]);
 bits.chair(-9.214, 8.111, PI * 0.5, "#938990"), block(-7.804, 8.087, 3.302, 1.792, "common table"), bits.book(-7.633, 0.901, 8.114, -0.12, "#964031"), bits.cup(-8.742, 0.9, 8.117), spaces.cafeSeats += 7;
}
function levelG(k, bits, spaces) {
 const { set, box, tube, disc, block, sign, piece, oval, pole, rng, ao, face } = k; set("fit"), box(0, 3.48, -5.575, 23.11, 0.154, 19.435, "#e9eadd");
 for (let i = 0; i <= 28; i++) box(-11.242 + i * 0.806, 3.39, -5.575, 0.019, 0.023, 19.431, "#a5a69e");
 for (let i = 0; i <= 24; i++) box(0, 3.389, -15.211 + i * 0.801, 23.061, 0.022, 0.019, "#a5a69e"); for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) {
  const u = -9.629 + i * 3.224, v = -13.21 + j * 4.005;
  box(u, 3.368, v, 1.605, 0.03, 0.767, "#b4b8b3"), box(u, 3.348, v, 1.52, 0.026, 0.681, "#c7ccc3"), set("now"), box(u, 3.327, v, 1.449, 0.026, 0.632, "#fffdf0", 0, "lamp"), set("fit");
 }
 waitingLounge(k, bits), box(6.791, 0.878, 2.332, 2.63, 0.057, 0.79, "#e1d2be", 0, "oak");
 for (const u of [5.665, 7.917]) for (const v of [2.04, 2.625]) box(u, 0.475, v, 0.064, 0.761, 0.062, "#383b3e"); for (const [i, u] of [5.925, 6.791, 7.657].entries())
  bits.chair(u, 1.532, 0.03 * (i - 1), "#8d4349"), bits.chair(u, 3.114, PI + 0.03 * (i - 1), "#46494d"), spaces.studySeats += 2;
 block(6.791, 2.332, 3.738, 3.132, "G open study table"), bits.roundTable(9.829, 1.558, 0.447, 0.187, 1), spaces.studySeats += 4, box(3.62, 0.152, 3.54, 0.837, 0.117, 0.679, graphite), box(3.62, 0.96, 3.552, 0.926, 1.527, 0.722, "#9685b3"), sign("returnSkin", 3.62, 0.961, 3.183, 0.921, 1.519, PI), box(3.468, 1.398, 3.171, 0.461, 0.4, 0.035, "#514759"), box(3.954, 1.576, 3.16, 0.097, 0.102, 0.057, "#312b34"), sign("drop", 3.861, 1.383, 3.167, 0.278, 0.094, PI), box(3.916, 1.202, 3.167, 0.211, 0.017, 0.037, graphite), box(3.758, 1.097, 3.126, 0.136, 0.131, 0.141, "#2d3233", 0, "matte", 0.14), box(3.584, 0.923, 3.162, 0.513, 0.165, 0.057, "#171820"), box(3.584, 0.846, 3.087, 0.528, 0.03, 0.191, "#aaa7ae", 0, "silver"), set("now"), box(3.468, 1.399, 3.147, 0.443, 0.382, 9e-3, "#efe5d0", 0, "lamp"), box(3.468, 1.573, 3.139, 0.443, 0.035, 8e-3, "#d45d4c", 0, "lamp"), box(3.468, 1.409, 3.138, 0.163, 0.127, 9e-3, "#738292"), box(3.468, 1.406, 3.129, 0.128, 0.035, 0.011, graphite), box(3.468, 1.289, 3.136, 0.239, 0.013, 0.011, "#746856"), set("fit"), block(3.62, 3.483, 0.931, 0.97, "book drop");
 for (const v of [-4.49, -8.861]) for (const u of [5.725, 9.346]) {
  box(u, 0.88, v, 1.579, 0.069, 0.95, "#d3b28a", 0, "oak"); for (const sg of [-1, 1]) for (const r of [-1, 1])
   box(u + sg * 0.671, 0.473, v + r * 0.399, 0.051, 0.767, 0.049, "#eee9df"), bits.chair(u + sg * 0.392, v + r * 0.741, r === 1 ? PI : 0, sg === r ? "#eceae3" : "#b8bfc1"), spaces.studySeats++;
  block(u, v, 1.798, 2.075, "reading table"), bits.book(u + 0.327, 0.917, v + 0.152, 0.037), bits.book(u - 0.392, 0.918, v - 0.166, -0.31, "#946549");
 }
 // Official library handbook p.21: an ivory stone-faced service desk with
 // a black stepped diagonal border and stacked gold lettering on its end.
 // The existing counter's extent/collider and circulation are unchanged.
 box(-6.986, 0.574, -4.899, 5.884, 0.955, 1.129, "#dedbd0", 0, "plaster");
 box(-6.986, 1.142, -4.89, 6.003, 0.119, 1.278, "#282828");
 box(-6.986, 0.225, -4.89, 5.928, 0.161, 1.174, "#292a29");
 box(-6.986, 0.618, -4.332, 5.834, 0.562, 0.029, "#e3ded4", 0, "plaster");
 // The band follows the face from the high worktop down at the outer end;
 // dimensions are a photo fit, not a surveyed millwork specification.
 pole(-4.1,.966,-4.298,-8.02,.966,-4.298,.10,"#282828","matte","box",.025);
 pole(-8.02,.966,-4.298,-8.79,.31,-4.298,.10,"#282828","matte","box",.025);
 pole(-8.79,.31,-4.298,-9.89,.31,-4.298,.10,"#282828","matte","box",.025);
 // Diffuse warm trim under the black lip, without adding lights or glow.
 box(-6.06,.876,-4.31,3.78,.028,.025,"#dabf95");
 sign("counter",-9.31,.795,-4.278,1.05,.21);
 sign("counterSub",-9.31,.565,-4.278,1.05,.21);
 for (const u of [-9.15, -7.18, -5.17]) box(u, 1.207, -4.446, 0.665, 0.023, 0.319, "#d0ae79", 0, "oak");
 block(-6.486, -4.89, 7.034, 1.284, "service counter"), spaces.desk++, selfCheck(k, bits, -3.469, -4.909); for (const u of [-8.82, -6.784, -4.77]) {
  box(u, 1.578, -4.886, 0.575, 0.354, 0.087, "#343a42"), box(u, 1.35, -4.894, 0.059, 0.296, 0.066, silver, 0, "silver"), box(u, 1.228, -4.88, 0.282, 0.041, 0.205, black), bits.book(u - 0.446, 1.205, -4.756, 0.175), box(u, 1.209, -5.146, 0.366, 0.017, 0.137, graphite);
  for (let j = 0; j < 5; j++) face("inset", u, 1.631 - 0.018 * j, -4.838, 0.189, 8e-3, 0, "#666f72");
 }
 box(-8.82, 1.576, -4.833, 0.547, 0.326, 0.019, "#192936"), set("now"), sign("discover", -8.82, 1.638, -4.818, 0.528, 0.179), box(-8.82, 1.491, -4.818, 0.519, 0.111, 0.013, "#b4cad3", 0, "lamp"), box(-8.82, 1.491, -4.804, 0.394, 0.049, 0.012, "#fbf9ed", 0, "lamp"), box(-8.646, 1.491, -4.795, 0.047, 0.042, 9e-3, "#3274a3", 0, "lamp"), set("fit");
 for (const [u, id] of [[6.866, "reader"], [5.378, "campus"]])
  box(u, 1.639, 3.998, 1.195, 1.304, 0.069, "#765b3f"), sign(id, u, 1.64, 3.955, 1.14, 1.244, PI);
 box(-3.374, 1.681, -8.011, 1.752, 3.167, 0.112, ivory), box(-3.412, 1.222, -7.943, 1.301, 2.256, 0.062, "#666861"); for (const side of [-1, 1])
  box(-3.412 + side * 0.307, 1.206, -7.903, 0.599, 2.197, 0.048, silver, 0, "silver"), box(-3.412 + side * 0.39, 1.206, -7.874, 0.043, 2.19, 0.012, "#bfc1bb", 0, "silver");
 box(-3.412, 2.498, -7.929, 0.368, 0.145, 0.069, graphite), box(-2.681, 1.203, -7.923, 0.098, 0.31, 0.076, "#9e9c96", 0, "silver"), block(-3.374, -7.999, 1.752, 0.27, "closed lift recess"), set("now"), sign("g", -3.413, 2.495, -7.889, 0.109, 0.113), set("fit"), box(-7.029, 0.621, -8.122, 8.999, 1.038, 0.147, "#d6d5ca"), box(-7.029, 2.953, -8.122, 8.999, 0.812, 0.153, "#ebe7db"), box(-7.029, 1.872, -8.122, 8.999, 1.485, 0.061, "#83b4ce", 0, "clear"), box(-2.52, 1.711, -11.803, 0.218, 3.211, 7.449, "#d9dace");
 for (let i = 0; i <= 6; i++) box(-11.433 + 1.478 * i, 1.872, -8.098, 0.061, 1.46, 0.109, silver, 0, "silver");
 sign("room", -7.655, 2.904, -8.032, 3.473, 0.59), block(-7.031, -11.759, 9.243, 7.45, "discussion-room backdrop"), box(-7.211, 0.904, -10.755, 4.052, 0.082, 1.373, "#e8e8df");
 for (const u of [-8.942, -5.478]) for (const v of [-11.334, -10.188]) box(u, 0.477, v, 0.073, 0.791, 0.074, "#969897");
 for (let i = 0; i < 5; i++) bits.chair(-8.882 + i * 0.836, -11.669, 0, "#984f5c"); box(-6.712, 1.872, -15.426, 3.601, 1.246, 0.062, ivory); for (let i = 0; i < 13; i++) {
  const height = 0.179 * (i + 1); box(0, 0.097 + height * 0.5, -8.843 - i * 0.326, 3.708, height, 0.338, "#44413f"), box(0, 0.105 + height, -8.811 - i * 0.326, 3.718, 0.024, 0.343, "#cec9b5");
 }
 for (const u of [-1.803, 0, 1.803]) {
  for (let i = 0; i <= 4; i++) tube(u, 0.709 + i * 0.537, -8.8 - i * 0.978, 0.046, 0.968, silver, "silver"); pole(u, 1.152, -8.656, u, 3.335, -12.63, 0.077, "#adaba2", "silver");
 }
 block(0, -12.106, 3.762, 6.926, "non-playable stair"), box(2.304, 1.703, -8.969, 0.661, 3.217, 0.822, ivory), sign("g", 2.302, 2.217, -8.548, 0.451, 0.496), block(2.304, -8.969, 0.661, 0.822, "level marker");
 for (const [i, [u, v, w]] of [[4.344, -14.888, 3.099], [7.556, -14.888, 3.099], [10.249, -14.888, 2.048], [5.081, -11.65, 2.195], [9.821, -11.65, 2.681]].entries()) {
  if (block(u, v, w, 0.431, "G-level exhibit (representative position)"), box(u, 0.49, v, w - 0.06, 0.788, 0.368, "#c1c3bc"), box(u, 0.889, v, w - 0.018, 0.064, 0.422, "#e6e4d9"), i < 3) {
   box(u, 1.537, v - 0.073, w - 0.21, 1.19, 0.056, "#363836"); for (let j = 0; j < 3; j++) {
    const x = u + (j - 1) * w * 0.258; box(x, 1.54, v - 0.039, w * 0.211, 1.027, 0.011, j === 1 ? "#b8c481" : "#e1dfcf");
    for (let n = 0; n < 4; n++) box(x, 1.5 - n * 0.105, v - 0.03, w * 0.153, 0.017, 7e-3, j === 1 ? "#565f45" : "#a5a398");
    box(x, 1.822, v - 0.025, w * 0.154, 0.155, 0.01, j === 1 ? "#6e784c" : "#737f81");
   }
  } else
   for (let j = 0; j < 5; j++) {
    const x = u + (j - 2) * w * 0.15, h = 0.11 + 0.048 * ((j * 7 + i) % 5);
    box(x, 0.927 + h * 0.5, v, 0.193, h, 0.159, j === 2 ? "#c2a67a" : "#f3ead4"), box(x, 0.927 + h, v, 0.217, 0.027, 0.191, "#eee5d2");
   }
  spaces.exhibits++;
 }
}
function waitingLounge(k, bits) {
 const { set } = k, box = (u, y, v, w, h, d, c, a = 0, ...rest) => k.box(-u, y, v, w, h, d, c, -a, ...rest), tube = (u, ...rest) => k.tube(-u, ...rest), disc = (u, ...rest) => k.disc(-u, ...rest), oval = (u, y, v, w, h, d, c, a = 0) => k.oval(-u, y, v, w, h, d, c, -a), sign = (id, u, y, v, w, h, a = 0) => k.sign(id, -u, y, v, w, h, -a), face = (id, u, y, v, w, h, a, c) => k.face(id, -u, y, v, w, h, -a, c), block = (u, ...rest) => k.block(-u, ...rest);
 box(6.81, 2.985, 0.92, 4.18, 0.064, 0.055, "#313438"); for (const u of [4.92, 8.7]) tube(u, 3.189, 0.92, 0.023, 0.411, "#45464c"); for (let i = 0; i < 8; i++)
  box(5.064 + i * 0.498, 2.814, 0.92, 0.14, 0.276, 0.201, i % 2 ? "#aeb33b" : "#963a35");
 box(6.795, 0.1, 2.328, 3.49, 0.013, 2.936, "#41464a"); for (const u of [6.06, 7.59])
  oval(u, 0.312, 2.273, 0.62, 0.305, 0.49, "#477d79"), oval(u, 0.472, 2.273, 0.617, 0.059, 0.483, "#5b938b");
 const centre = 7.131; box(centre, 1.929, 4.052, 4.427, 1.625, 0.067, "#b1bfc0"); for (const x of [-2.201, 2.201]) box(centre + x, 1.929, 3.995, 0.058, 1.694, 0.099, ivory);
 for (const h of [1.116, 2.742]) box(centre, h, 3.995, 4.445, 0.053, 0.099, ivory); for (const h of [1.49, 2.534]) face("inset", centre, h, 4.012, 4.34, 0.144, PI, "#82999f");
 for (let j = 0; j < 64; j++) face("inset", centre - 2.131 + j * 0.06766, 1.929, 4.001, 0.032, 1.559, PI, "#e8e6e1"); sign("lounge", centre, 1.964, 3.971, 1.847, 1.024, PI);
 for (const u of [4.473, 9.854])
  box(u, 1.413, 4.05, 0.827, 2.621, 0.065, "#c6c4bd"), box(u, 1.408, 4.009, 0.788, 2.545, 0.042, "#e2dfd3"), box(u, 1.796, 3.979, 0.555, 1.211, 0.04, "#a3b1b2"), box(u, 1.835, 3.952, 0.536, 0.183, 0.018, "#d9e0dc"), box(u - 0.272, 1.045, 3.931, 0.149, 0.037, 0.126, silver, 0, "silver"), box(u + 0.147, 2.653, 3.945, 0.233, 0.061, 0.124, "#848583", 0, "silver");
 bits.sofa(-6.809, 3.389, 3.108, PI, "#2a7590"), bits.armchair(-5.589, 1.389, -0.43, "#c79637"), bits.armchair(-7.948, 1.389, 0.4, "#d2a347"), disc(6.824, 0.562, 2.278, 0.82, 0.072, "#3e3333", "oak"), tube(6.824, 0.327, 2.278, 0.108, 0.417, graphite), disc(6.824, 0.119, 2.278, 0.396, 0.04, graphite);
 for (const [x, a] of [[5.589, 0.43], [7.948, -0.4]]) for (const s of [-1, 1]) {
  const dx = 0.329 * s * Math.cos(a) - 0.397 * Math.sin(a), dz = -0.329 * s * Math.sin(a) - 0.397 * Math.cos(a); box(x + dx, 0.936, 1.389 + dz, 0.018, 0.705, 0.023, "#996e2f", a);
 }
 bits.book(-6.87, 0.599, 2.31, -0.344, "#458285"), block(6.791, 2.332, 3.738, 3.132, "waiting lounge");
}
function selfCheck(k, bits, u, v) {
 const { set, box, sign } = k;
 box(u, 0.164, v, 0.759, 0.138, 0.865, "#3b3e44"), box(u, 0.606, v - 0.09, 0.662, 0.856, 0.578, "#c6c7c8", 0, "silver"), box(u, 1.011, v + 0.054, 0.822, 0.074, 0.852, "#364757"), box(u, 1.054, v + 0.189, 0.66, 0.012, 0.537, "#146199"), box(u, 1.364, v - 0.181, 0.601, 0.763, 0.199, "#858485"), box(u, 1.133, v - 0.059, 0.624, 0.136, 0.06, "#1f2531");
 const tilt = -0.189, cs = Math.cos(tilt), sn = Math.sin(tilt), panel = (x, y, z, w, h, d, c, style = "matte") => box(u + x, 1.527 + y * cs - z * sn, v - 0.052 + y * sn + z * cs, w, h, d, c, 0, style, tilt);
 panel(0, 0, 0, 0.648, 0.68, 0.102, "#d1d2cf", "silver"), panel(-0.068, 0, 0.056, 0.449, 0.611, 0.017, "#252e34"); for (const y of [-0.21, 0.05]) panel(0.23, y, 0.057, 0.084, 0.117, 0.02, "#20252c");
 panel(0.234, 0.213, 0.056, 0.114, 0.146, 0.017, "#f4eee6"), panel(0.234, 0.258, 0.067, 0.093, 0.016, 0.011, "#c54c47"), box(u + 0.341, 1.242, v + 0.055, 0.073, 0.089, 0.263, black), box(u + 0.341, 1.188, v + 0.216, 0.11, 0.183, 0.113, "#353a41", 0, "matte", -0.414), sign("checkout", u, 0.826, v + 0.209, 0.498, 0.123), bits.book(u - 0.081, 1.061, v + 0.198, -0.084, "#964a41"), set("now"), panel(-0.068, 0, 0.068, 0.426, 0.6, 0.012, "#dae5df", "lamp"), panel(-0.068, 0.244, 0.078, 0.426, 0.059, 9e-3, "#527e93", "lamp"), panel(-0.068, 0.059, 0.078, 0.395, 0.014, 9e-3, "#b8615e", "lamp");
 for (let j = 0; j < 4; j++) panel(-0.102, -0.033 - 0.025 * j, 0.078, 0.26 - 0.051 * j, 9e-3, 9e-3, "#495f65");
 for (const s of [-1, 1]) panel(-0.068 + s * 0.091, -0.229, 0.078, 0.141, 0.047, 9e-3, "#996675", "lamp"); set("fit");
}
function studyTraces(k) {
 const { box, set } = k; set("now"); for (const [u, v, y, dir] of [[-8.32, 8.08, 0.9, 1], [5.625, -4.52, 0.915, 1], [9.437, -8.87, 0.915, -1], [6.146, 11.872, 0.866, 1]]) {
  box(u, y + 0.012, v, 0.351, 0.021, 0.24, "#788087"), box(u, y + 0.024, v - 0.03 * dir, 0.307, 5e-3, 0.123, "#2e3740"), box(u, y + 0.024, v + 0.073 * dir, 0.106, 5e-3, 0.053, "#565d63"), box(u, y + 0.126, v - 0.126 * dir, 0.352, 0.227, 0.018, "#2e3740", 0, "matte", -0.148 * dir), box(u, y + 0.126, v - 0.114 * dir, 0.334, 0.206, 9e-3, "#aac3cf", 0, "lamp", -0.148 * dir), box(u, y + 0.126, v - 0.106 * dir, 0.157, 0.18, 6e-3, "#efe7d6", 0, "lamp", -0.148 * dir);
  for (let j = 0; j < 4; j++) box(u - 0.012, y + 0.182 - 0.018 * j, v - (0.104 - 27e-4 * j) * dir, 0.103 - j * 6e-3, 4e-3, 5e-3, "#586c7c", 0, "matte", -0.148 * dir);
 }
 for (const [u, v, y] of [[6.096, -8.989, 0.915], [8.991, -4.31, 0.915], [-3.34, 11.808, 0.866], [9.751, 1.541, 0.866]]) {
  box(u, y + 4e-3, v, 0.177, 7e-3, 0.249, "#faf1d8", 0.18); for (let j = 0; j < 6; j++) box(u - 0.014 + 3e-3 * j, y + 9e-3, v - 0.067 + j * 0.019, 0.119, 2e-3, 3e-3, "#9cb1b1", 0.18);
  box(u + 0.09, y + 0.015, v + 0.028, 0.012, 0.011, 0.149, "#ecb34a", -0.15);
 }
 set("fit");
}
function thenAndNow(k) {
 const { lite, set, box, tube, piece, surface, ao, rng } = k;
 set("now"), box(10.927, 1.054, 6.139, 0.296, 0.018, 0.403, "#636b70"), box(11.055, 1.176, 6.139, 0.016, 0.246, 0.403, "#303d43", 0, "matte", 0, -0.116), box(-9.516, 1.643, 5.978, 0.051, 0.04, 0.017, "#ace7b3", 0, "lamp"), set("then");
 for (let i = 0; i < (lite ? 24 : 48); i++) {
  const u = i % 2 === 0 ? 2.41 + rng() * 6.56 : -1.93 - rng() * 6.46, v = 4.61 + rng() * 8.44;
  piece("box", u, 0.108 + i % 5 * 1e-3, v, 0.154, 5e-3, 0.202, i % 3 ? "#c6b89b" : "#93897a", rng() * 6.28);
 }
 for (const s of [-1, 1]) for (let i = 0; i < (lite ? 7 : 12); i++) {
  const u = s * (1.89 + rng() * 2.45), v = 13.106 + rng() * 0.587, steps = 3 + Math.floor(rng() * 12); let prev = [u, 3.62, v]; for (let j = 1; j <= steps; j++) {
   const x = u + Math.sin(i + j * 0.44) * 0.11, y = 3.613 - j * 0.145, z = v + 0.092 * Math.cos(j * 0.39); k.pole(...prev, x, y, z, 0.014, "#4b542b", "matte", "box"), prev = [x, y, z];
   const d = (j % 2 ? 1 : -1) * (0.087 + 0.108 * rng());
   surface("green", [[x, y, z], [x + d * 0.38, y + 0.022, z + 0.061], [x + d, y - 0.157, z + 0.12], [x + d * 0.32, y - 0.135, z + 0.107]], ["#687232", "#465832", "#788241"][j % 3]);
  }
 }
}
export { libraryInterior };
