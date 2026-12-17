const black = "#242933", iron = "#42464b", mesh = "#474e55", aluminium = "#b9c1c3", oak = "#c99d74", cream = "#e7e2d9", tray = "#a27455", sides = [-1, 1];
function swivel(t, x, z, f, lite) {
 const at = f === 0 ? (u, h, v) => [x + v, h, z - u] : (u, h, v) => [x + f * u, h, z + v], band = (a, h, w, b, y, v, c) => t.quad(at(a, h, -w), at(a, h, w), at(b, y, v), at(b, y, -v), c);
 band(0.238, 0.421, 0.19, 0.197, 0.458, 0.217, black), band(0.197, 0.458, 0.217, -0.179, 0.46, 0.224, iron), band(-0.179, 0.46, 0.224, -0.2, 0.532, 0.216, black), band(-0.2, 0.532, 0.216, -0.238, 0.855, 0.222, mesh), band(-0.238, 0.855, 0.222, -0.266, 0.901, 0.181, black), t.xy(x, 0.255, z, 0.057, 0.36, black), t.yz(x, 0.255, z, 0.063, 0.36, black);
 for (const s of sides) {
  const v = s * 0.218;
  t.quad(at(-0.201, 0.533, v), at(-0.175, 0.537, v), at(-0.209, 0.86, v), at(-0.239, 0.86, v), black), t.quad(at(-0.106, 0.453, v), at(-0.069, 0.457, v), at(6e-3, 0.677, v), at(-0.039, 0.677, v), black), f === 0 ? t.top(x + v, 0.679, z, 0.047, 0.287, black) : t.top(x, 0.679, z + v, 0.287, 0.047, black);
 }
 for (let i = 0; i < (lite ? 4 : 5); i++) {
  const a = i * 2 * Math.PI / (lite ? 4 : 5), u = Math.cos(a) * 0.263, v = Math.sin(a) * 0.263; if (t.quad(at(0, 0.09, 0), at(u, 0.033, v), at(u, 0.066, v), at(0, 0.131, 0), black), !lite) {
   const [px, , pz] = at(u, 0, v); t.yz(px, 0.038, pz, 0.067, 0.069, black), t.xy(px, 0.037, pz, 0.047, 0.069, black); const a1 = -0.072 * v, b1 = 0.072 * u;
   t.quad(at(a1, 0.125, b1), at(u + a1, 0.065, v + b1), at(u - a1, 0.065, v - b1), at(-a1, 0.125, -b1), iron);
  }
 }
}
function drawingIsland({ trim: t, late }, block, side, lite) {
 const x = side * 7.016, z = -1.048; block(x, z, 3.092, 3.756), t.top(x, 4e-3, z, 2.912, 3.683, "#a6a39c"), t.box(x, 0.758, z, 1.531, 0.058, 3.714, oak);
 for (const s of sides) { for (const v2 of [-1.732, 0, 1.732]) t.post(x + 0.664 * s, z + v2, 0, 0.733, 0.044, iron); t.yz(x + 0.747 * s, 0.691, z, 3.614, 0.084, iron); }
 for (let j = -1; j <= 1; j++) {
  const v2 = z + 1.221 * j; t.yz(x, 0.965, v2, 1.196, 0.356, black), t.top(x, 1.144, v2, 0.033, 1.196, iron); for (const s of sides) swivel(t, x + 1.22 * s, v2, -s, lite);
  for (const s of sides) t.top(x + s * 0.171, 0.789, v2 - 0.467, 0.052, 0.048, "#715d52"); j < 1 && t.top(x, 0.788, v2 + 0.611, 1.52, 0.01, "#9d7655");
 }
 if (side < 0) {
  t.box(x + 0.403, 0.816, z + 0.871, 0.644, 0.056, 0.911, "#914337"), t.box(x + 0.476, 0.94, z + 0.965, 0.329, 0.192, 0.477, cream), t.box(x + 0.287, 0.903, z + 0.749, 0.156, 0.118, 0.326, "#9e947c"), t.box(x + 0.431, 1.049, z + 0.953, 0.479, 0.026, 0.54, "#ede5ce");
  for (let j = -2; j <= 2; j++) t.xy(x + 0.675, 0.938, z + 0.938 + j * 0.104, 0.089, 0.204, cream);
 } else {
  t.top(x - 0.361, 0.789, z - 0.435, 0.564, 1.119, "#a6ab96"); for (let i = 0; i < 4; i++) t.top(x - 0.379, 0.791, z - 0.824 + i * 0.239, 0.404, 0.196, [tray, cream, "#7d8e97", "#c3b8a3"][i]);
 }
 const u = x - side * 0.401, v = z + side * 1.225; t.top(u, 0.788, v, 0.34, 0.482, "#eae7dc"), t.top(u, 0.791, v - 0.106, 0.191, 0.016, "#725e53"), late.quad(
  [u - 0.162, 0.792, v + 0.175], [u + 0.162, 0.792, v + 0.175], [u + 0.159, 0.876, v + 0.212], [u - 0.161, 0.873, v + 0.243], "#beaf91"
 );
}
function perimeterBench({ trim: t }, s, block, lite) {
 const x = s * 6.94, z = -4.697; block(x, z, 6.504, 0.73), t.box(x, 0.752, z, 6.503, 0.061, 0.723, oak);
 for (const u of [-3.139, 0, 3.139]) for (const v of [-0.27, 0.27]) t.post(x + u, z + v, 0, 0.733, 0.053, iron); t.xy(x, 0.622, z - 0.34, 6.345, 0.208, "#8b725d"); const frame = x + s * 1.719;
 t.xy(frame, 1.376, z - 0.141, 1.758, 1.187, "#dcd7c7"), t.top(frame, 0.806, z - 0.135, 1.886, 0.102, tray); for (const v of [-0.618, 0.618]) t.yz(frame + v, 1.351, z - 0.24, 0.139, 1.067, tray);
 for (const u of [-2.576, -1.061, 0.486]) {
  t.xy(x + s * u, 1.023, z - 0.257, 1.365, 0.476, black), t.top(x + s * u, 1.263, z - 0.257, 1.365, 0.038, iron); const p = x + s * u; swivel(t, p, -4.257, 0, lite), block(p, -4.257, 0.614, 0.571);
 }
 const px = x - s * 1.813; t.box(px, 0.816, z + 0.071, 1.198, 0.062, 0.464, cream); for (let j = -2; j <= 2; j++) {
  const h = 0.115 + 0.067 * ((j + 5) % 3);
  t.box(px + j * 0.202, 0.847 + h / 2, z + 0.044, 0.169, h, 0.262, j % 2 ? tray : cream), lite || t.top(px + j * 0.202, 0.85 + h, z + 0.044, 0.192, 0.293, "#fcf3de");
 }
}
function sampleRoom({ trim: t, display: swatches }, block) {
 block(0, 2.658, 4.47, 0.767), t.box(0, 0.439, 2.658, 4.421, 0.878, 0.665, oak), t.xy(0, 1.688, 2.969, 4.435, 1.641, "#29272b");
 for (const x of [-2.174, -1.554, 1.554, 2.174]) t.yz(x, 1.676, 2.713, 0.566, 1.617, tray); t.box(0, 2.509, 2.696, 4.452, 0.061, 0.602, oak), swatches.xy(0, 1.625, 2.509, 3.068, 1.341, "#ffffff", 1);
 for (const h of [0.417, 0.625, 0.841]) t.xy(0, h, 2.319, 4.33, 0.014, "#796049"); for (const x of [-1.429, -0.733, 0, 0.733, 1.429]) t.xy(x, 0.215, 2.316, 0.013, 0.411, "#8b674a");
 for (const s of sides) for (let i = 0; i < 3; i++) {
  const x = s * 1.854, y = 0.983 + i * 0.441; t.top(x, y - 0.052, 2.676, 0.61, 0.57, oak), t.box(x, y + 0.087, 2.792, 0.436, 0.279, 0.306, [cream, "#b6a594", "#96775f"][i]);
 }
 block(0, -2.492, 2.804, 1.894); for (const z2 of [-2.982, -1.992]) for (const x of [-0.928, 0, 0.928]) {
  t.top(x, 5e-3, z2, 0.609, 0.752, "#a8a49e"), t.top(x, 0.438, z2, 0.467, 0.45, black), t.xy(x, 0.591, z2 + 0.212, 0.454, 0.303, black), t.quad(
   [x - 0.227, 0.738, z2 + 0.212], [x + 0.227, 0.738, z2 + 0.212], [x + 0.153, 0.828, z2 + 0.278], [x - 0.153, 0.828, z2 + 0.278], iron
  ); for (const s of sides) {
   const leg = x + 0.207 * s;
   t.xy(leg, 0.247, z2 + 0.16, 0.034, 0.414, black), t.xy(leg, 0.226, z2 - 0.174, 0.031, 0.393, black), t.yz(leg, 0.247, z2 + 0.16, 0.034, 0.414, iron), t.yz(leg, 0.226, z2 - 0.174, 0.031, 0.393, iron), t.yz(leg, 0.047, z2, 0.487, 0.084, black);
  }
  t.yz(x + 0.22, 0.545, z2 - 0.037, 0.073, 0.247, black), t.top(x + 0.094, 0.667, z2 - 0.168, 0.344, 0.25, iron);
 }
 for (const s of sides) {
  const leaf = 2.538 * s;
  t.yz(leaf, 1.152, 1.735, 1.012, 2.304, "#ede9de"), t.yz(leaf - 8e-3 * s, 1.138, 1.541, 0.136, 2.021, "#283940"), t.yz(leaf - 0.012 * s, 1.138, 1.541, 0.094, 1.968, "#7893a8"), t.box(leaf - 0.035 * s, 1.016, 1.322, 0.049, 0.051, 0.116, "#818890");
 }
 t.xy(0, 1.669, -5.107, 3.876, 1.465, aluminium), t.xy(0, 1.669, -5.091, 3.81, 1.402, "#e5e5df"), t.top(0, 0.978, -5.064, 3.791, 0.119, aluminium), t.top(0, 0.991, -5.044, 0.168, 0.024, "#6f4134");
 for (const h of [1.47, 1.89]) t.xy(-1.02, h, -5.082, 1.111, 0.012, "#62808a"); for (const v of [-1.57, -0.99, -0.466]) t.xy(v, 1.68, -5.083, 0.013, 0.424, "#6d8588");
 for (const u of [0.24, 0.51, 0.78, 1.05, 1.32]) { const h = 0.23 + 0.18 * u; t.xy(u, 1.325 + h / 2, -5.082, 0.121, h, "#8ba2a8"); }
}
function screenWall({ trim: t, lit }, side) {
 const x = 11.158 * side;
 t.yz(x, 1.773, -0.925, 3.814, 2.343, "#dedfdc"), t.yz(x - side * 0.026, 1.784, -0.905, 3.323, 2.292, "#f2f0eb"), t.yz(x - side * 0.04, 0.643, -0.905, 3.374, 0.043, black), t.yz(x - side * 0.04, 2.969, -0.905, 3.443, 0.097, aluminium);
 for (const dz of [-2.382, 0.572]) t.xy(x + 0.011 * side, 2.957, dz, 0.119, 0.083, iron); const p = x - side * 0.145, z = 1.931;
 t.box(p, 0.055, z, 0.149, 0.11, 1.014, tray), t.yz(p + 0.02 * side, 1.015, 1.14, 0.459, 1.19, oak); for (const v of [0.901, 1.382]) t.box(p, 0.941, v, 0.084, 1.88, 0.071, cream);
 t.top(p, 1.621, 1.141, 0.087, 0.54, tray); for (const s of sides) t.yz(p, 0.739, z + s * 0.424, 0.045, 1.47, cream); t.yz(p, 1.442, z, 0.876, 0.044, cream);
 for (let i = -2; i <= 2; i++) t.yz(p, 0.723, z + i * 0.143, 0.017, 1.418, cream); for (let j = 0; j < 8; j++) {
  const a = j * Math.PI / 8, b = (j + 1) * Math.PI / 8, pt = (a2, r) => [p, 1.441 + Math.sin(a2) * r, z + Math.cos(a2) * r];
  t.quad(pt(a, 0.403), pt(a, 0.446), pt(b, 0.446), pt(b, 0.403), cream), j > 0 && t.quad(pt(a - 0.038, 0.058), pt(a - 0.036, 0.415), pt(a + 0.036, 0.415), pt(a + 0.038, 0.058), cream);
 }
 side === 1 && lit.yz(x - side * 0.065, 1.785, -0.905, 3.247, 1.777, "#a2b3b8");
}
function overhead({ trim: t, lit, late }, high, lite) {
 for (const x of [-9.552, -4.361, 0, 4.361, 9.552]) {
  for (const z of [-3.124, 1.227]) {
   for (const v of [-0.98, 0.98]) t.xy(x, high - 0.041, z + v, 0.027, 0.084, iron); t.top(x, high - 0.082, z, 0.091, 2.583, "#86898a"), lit.top(x, high - 0.088, z, 0.067, 2.541, "#f3f7ff");
  }
  for (const u of [-0.568, 0.568]) t.yz(x + u, high - 0.037, 4.11, 0.03, 0.078, iron); t.top(x, high - 0.074, 4.11, 1.539, 0.127, "#b7bab6"), lit.top(x, high - 0.08, 4.11, 1.504, 0.092, "#f5f0d9");
 }
 for (const x of [-6.94, 6.94]) {
  t.box(x, high - 0.335, -4.899, 2.011, 0.361, 0.472, "#d4d5d3", !0), t.xy(x, high - 0.374, -4.654, 1.887, 0.156, iron);
  for (const k of [-1, 0, 1]) t.xy(x, high - 0.362 + k * 0.039, -4.647, 1.884, 0.014, aluminium);
 }
 for (let i = -3; i <= 3; i++) { const u = -8.252 + 0.11 * i, h = 0.338 + 0.28 * Math.cos(i * 0.706) + 0.047 * i; late.xy(u, high - h / 2, -5.139, 0.044 + 6e-3 * i, h, "#828575"); }
 lite || late.quad( [-4.69, 4e-3, 1.52], [-4.384, 4e-3, 1.534], [-4.403, 8e-3, 1.945], [-4.724, 6e-3, 1.931], "#b4aa97" );
}
function fitStudios(m, block, high, lite) {
 for (const s of sides)
  drawingIsland(m, block, s, lite), screenWall(m, s), perimeterBench(m, s, block, lite);
 sampleRoom(m, block), overhead(m, high, lite);
}
export { fitStudios };
