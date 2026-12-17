import { PI, H } from "./kit.mjs";
const pale = 15591903, steel = 11778487, black = 2435116, snacks = [13917237, 14200124, 8363592, 7771552, 10434368, 16112531, 16051676, 4687491, 9913894];
function frame(k, X, Z, a) {
 const c = Math.cos(a), s = Math.sin(a), point = (u, v) => [X + c * u + s * v, Z - s * u + c * v];
 function box(u, y, v, w, h, d, col, style = "paint") { const [x, z] = point(u, v); k.box(x, y, z, w, h, d, col, style, a); }
 function shape(kind, u, y, v, w, h, d, col, style = "paint", rx = 0) { const [x, z] = point(u, v); k.piece(kind, x, y, z, w, h, d, col, style, a, rx); }
 function sign(name, u, y, v, w, h, kind = "poster", col = 16777215) { const [x, z] = point(u, v); k.artFace(name, x, y, z, w, h, a, kind, col); }
 function solid(u, v, w, d) { k.solid(...point(u, v), w, d, a); }
 return { point, box, shape, sign, solid };
}
function stall(k, id, X, Z, width, yaw) {
 const { box, shape, sign, solid } = frame(k, X, Z, yaw), w = width, dark = [7951161, 6180668, 8605748, 11299399, 9857853, 3618873][id];
 k.counts.stalls++, k.set("salon"), solid(0, -0.493, w, 1.85), box(0, 1.58, -1.34, w, 3.16, 0.121, dark, "coat"), box(0, 0.433, -0.093, w, 0.866, 0.327, pale, "column"), box(0, 0.895, 0.026, w, 0.088, 0.469, 2433570, "poly"), box(0, 0.946, 0.162, w - 0.107, 0.027, 0.104, steel, "metal");
 for (const s of [-1, 1])
  box(s * (w * 0.5 - 0.073), 1.558, -0.615, 0.15, 3.115, 1.37, pale, "coat"), box(s * (w * 0.5 - 0.074), 1.579, 0.068, 0.136, 3.157, 0.114, pale, "coat");
 box(0, 2.844, -0.211, w, 0.682, 0.595, pale, "coat"); const labelWidth = Math.min(w - 0.16, id === 0 ? 2.29 : id === 3 || id === 4 ? 2.04 : 1.53);
 sign("food" + id, 0, 2.764, 0.098, labelWidth, 0.313); const menuWidth = w * (id === 5 ? 0.553 : 0.84), offset = id === 5 ? -0.324 : 0;
 box(offset, 2.166, -0.289, menuWidth + 0.074, 0.638, 0.082, black, "metal"), box(0, 2.445, -0.261, w - 0.21, 0.053, 0.36, steel, "metal");
 for (const s of [-1, 1]) box(s * w * 0.225, 2.457, -0.362, 0.031, 0.247, 0.031, black, "metal");
 k.set("present"), sign("menu" + id, offset, 2.167, -0.238, menuWidth, 0.578, "screen"), box(0, 2.423, -0.68, w - 0.426, 0.034, 0.146, 16765840, "lamp"), k.set("salon"), box(0, 0.694, 0.258, w - 0.264, 0.036, 0.342, 9673885, "metal");
 for (let i = 0; i < 3; i++) box(0, 0.727, 0.134 + i * 0.124, w - 0.214, 0.028, 0.023, steel, "metal"); for (const s of [-1, 1]) box(s * w * 0.301, 0.611, 0.245, 0.061, 0.124, 0.271, iron, "metal");
 id === 5 && (box(0.81, 2.137, -0.252, 0.651, 0.533, 0.065, 1448742, "metal"), k.set("present"), sign("orders", 0.81, 2.137, -0.205, 0.61, 0.486, "screen"), k.set("salon"));
 const glassWidth = id === 4 ? w * 0.85 : w * 0.542, u = id === 4 ? 0 : -0.224; if (box(u, 1.027, -0.149, glassWidth, 0.135, 0.446, 11647416, "metal"), id !== 1 && id !== 5) {
  box(u, 1.675, -0.175, glassWidth + 0.014, 0.058, 0.508, 13289149, "metal"); for (const sd of [-1, 1]) box(u + sd * (glassWidth * 0.5 - 0.017), 1.354, 0.053, 0.037, 0.687, 0.039, steel, "metal");
  shape("plane", u, 1.366, 0.053, glassWidth, 0.538, 1, 16187391, "glass"), k.set("present"), box(u, 1.625, -0.144, glassWidth - 0.104, 0.043, 0.073, 16763777, "lamp"), k.set("salon");
 }
 const stack = id === 4 ? 6 : 4; for (let i = 0; i < stack; i++) {
  const a = u + glassWidth * ((i + 0.5) / stack - 0.5), b = glassWidth / stack - 0.017;
  box(a, 1.083, -0.133, b, 0.066, 0.319, 9803919, "metal"), k.set("present"), shape("round", a, 1.131, -0.131, b - 0.042, 0.052, 0.269, [13805889, 9325860, 7247157, 15648345, 12805425, 11237150][(id + i) % 6]), k.set("salon");
 }
 id !== 4 && (box(0.348 * w, 1.089, 0.029, 0.115, 0.31, 0.083, 3421497, "metal"), box(0.348 * w, 1.26, 0.055, 0.351, 0.242, 0.041, 2238250, "metal"), box(0.348 * w, 1.26, 0.081, 0.29, 0.172, 0.011, 4612710, "poly"), box(0.367 * w, 0.964, 0.123, 0.315, 0.062, 0.122, 4868162, "metal")), k.set("present");
 for (let i = 0; i < 4; i++) shape("round", -0.27, 0.754 + i * 0.022, 0.258, 0.502, 0.022, 0.291, i % 2 ? 10105895 : 12008220, "poly");
 k.set("detail"), box(0, 0.892, -1.061, w - 0.14, 0.124, 0.461, 11381668, "metal"); for (let i = 0; i < 6; i++) {
  const u2 = w * ((i + 0.5) / 6 - 0.5) * 0.8;
  shape("drum", u2, 1.044, -1.094, 0.164, 0.176, 0.164, snacks[(id + i) % snacks.length], "poly"), shape("drum", u2, 1.146, -1.094, 0.174, 0.046, 0.174, steel, "metal");
 }
}
function counters(k) {
 const slots = [-17.39, -14.81, -12.03, -9.35, -6.52]; for (let i = 0; i < 4; i++) stall(k, 3 - i, -58.28, (slots[i] + slots[i + 1]) / 2, slots[i + 1] - slots[i], H);
 stall(k, 4, -59.72, -17.39, 2.94, PI), stall(k, 5, -53.812, -19.575, 2.42, 0), k.set("salon"), k.solid(-59.63, -11.76, 2.72, 9.75), k.box(-60.25, 1.504, -11.695, 1.156, 3.023, 9.938, 12761253, "coat");
 for (const [x, z] of [[-56.04, -5.57], [-53.75, 7.601]]) {
  k.box(x, 0.459, z, 1.106, 0.919, 0.564, 6911341, "metal"), k.box(x, 1.198, z - 0.185, 1.07, 0.823, 0.072, 10133136, "metal"), k.box(x, 0.95, z, 1.161, 0.061, 0.617, 12236712, "metal"), k.box(x, 0.99, z, 0.71, 0.027, 0.348, 2238761), k.artFace("sorting", x, 1.337, z - 0.137, 0.457, 0.408, 0, "poster"), k.solid(x, z, 1.162, 0.618), k.set("present");
  for (let i = 0; i < 3; i++) k.piece("round", x - 0.13, 1.0125 + i * 0.019, z, 0.54, 0.018, 0.31, 8874072, "poly");
  k.set("after"), k.piece("round", x + 0.083, 1.0175, z, 0.46, 0.028, 0.27, 6641998, "poly", 0.125), k.set("salon");
 }
}
const iron = 6711656;
function foyer(k) {
 const { box, piece, wall, solid, artFace, counts } = k, x0 = -48.71, x1 = -44.18, z0 = 11.025, w = x1 - x0, c = (x1 + x0) / 2;
 k.set("shell"), solid(c, 9.378, w, 3.436), box(c, 1.295, 7.748, w, 2.59, 0.15, pale, "coat"), box(x0 + 0.04, 1.339, 9.376, 0.132, 2.69, 3.354, pale, "coat"), box(x1 - 0.047, 1.339, 9.376, 0.104, 2.69, 3.354, pale, "coat"), box(x1 + 6e-3, 1.166, 9.376, 0.065, 2.26, 3.017, 15262165, "column"), box(x1 + 0.051, 0.117, 9.376, 0.065, 0.214, 3.17, 10722958, "coat"), box(x1 + 0.067, 1.843, 9.376, 0.098, 0.61, 2.39, 2700851, "metal"), artFace("label", x1 + 0.123, 1.843, 9.376, 2.32, 0.54, H, "poster"), box(x1 - 0.064, 3.59, 10.91, 0.151, 2.02, 0.189, 11051674, "metal"), box(c, 3.128, 10.83, w, 0.986, 0.104, 11382431, "rib"), box(c, 2.661, 9.376, w + 0.081, 0.153, 3.41, 13881022, "coat"), box(c, 2.594, 9.376, w, 0.145, 3.415, 13880253, "coat"), box(c, 0.047, z0, w, 0.103, 0.111, 12433577, "metal"), box(c, 2.501, z0, w + 0.074, 0.085, 0.124, 13420471, "metal"), box(c, 2.137, z0, w, 0.043, 0.067, steel, "metal");
 for (let i = 0; i <= 6; i++) {
  const x2 = x0 + i * w / 6; if (box(x2, 1.283, z0, 0.036, 2.462, 0.082, 13225672, "metal"), i < 6) {
   const u = x2 + w / 12;
   piece("plane", u, 1.279, z0 + 3e-3, w / 6 - 0.014, 2.442, 1, 13890811, "glass"), artFace(i === 1 ? "welcome" : "brand", u, 1.096, z0 + 0.048, w / 6 - 0.021, 0.184, 0, "poster"), i !== 1 && box(u, 0.057, z0 + 0.01, w / 6 - 0.02, 0.115, 0.118, steel, "metal");
  }
 }
 artFace("store", x0 + 1.06, 2.319, z0 + 0.044, 1.817, 0.281, 0, "poster"), artFace("bin", x0 + 0.381, 0.521, z0 + 0.052, 0.722, 0.905, 0, "poster");
 for (const h of [0.813, 1.347]) box(x0 + 0.879, h, z0 + 0.093, 0.021, 0.141, 0.053, steel, "metal");
 box(x0 + 0.879, 1.069, z0 + 0.139, 0.021, 0.685, 0.031, 12760461, "metal"), box(c, 2.598, z0 + 7e-3, w + 0.16, 0.151, 0.21, 12369078, "metal"), k.set("salon");
 for (const [s, z3] of [8.158, 9.146, 10.14].entries()) {
  const a = s === 2 ? -47.043 : x0 + 0.21, b = x1 - 0.217, n = s === 0 ? 5 : 4, span = b - a, x2 = (a + b) / 2; box(x2, 0.606, z3 - 0.155, span, 1.168, 0.054, 12762276, "metal");
  for (const xx of [a, b]) box(xx, 0.694, z3, 0.047, 1.393, 0.392, 12368039, "metal"); for (let i = 0; i < n; i++) {
   const iy = 0.217 + i * 0.327; box(x2, iy, z3, span, 0.054, 0.363, 14997692, "metal"), box(x2, iy, z3 + 0.187, span, 0.03, 0.022, 12686415, "poly"), k.set("present");
   const items = Math.floor(span / (k.lite ? 0.199 : 0.151)); for (let j = 0; j < items; j++) {
    const xx = a + span * (j + 0.5) / items, h = 0.144 + 0.125 * k.rand(), wd = span / items - 0.024, tone = snacks[(i + s + Math.floor(j / 3)) % snacks.length];
    (i + 2 * s) % 4 === 0 && j % 2 ? (piece("drum", xx, iy + 0.021 + h * 0.48, z3, 0.096, h * 0.92, 0.096, tone, "poly"), box(xx, iy + h + 0.026, z3, 0.054, 0.052, 0.054, 15720633)) : (box(xx, iy + 0.022 + h * 0.5, z3, wd, h, 0.11, tone, "poly"), k.lite || box(xx, iy + 0.021 + h * 0.58, z3 + 0.059, wd * 0.68, h * 0.196, 7e-3, 16378819)), counts.shopItems++;
   }
   k.set("salon");
  }
 }
 for (const z3 of [8.38, 9.59, 10.6]) for (let i = 0; i < 4; i++) {
  const x2 = x0 + 0.61 + i * 0.981;
  piece("drum", x2, 2.507, z3, 0.178, 0.062, 0.178, 8747366, "metal"), k.set("present"), piece("drum", x2, 2.468, z3, 0.153, 0.033, 0.153, 16768938, "lamp"), k.set("salon");
 }
 const coffee = frame(k, -48.82, 12.805, H);
 coffee.solid(0, -0.055, 3.39, 0.845), coffee.box(0, 1.246, -0.4, 3.66, 2.492, 0.141, 12434613, "coat"), coffee.box(0.075, 0.397, 0.044, 2.367, 0.811, 0.571, pale, "column"), coffee.box(0.075, 0.843, 0.099, 2.447, 0.071, 0.588, 3486e3, "poly"), coffee.box(1.675, 1.234, -0.017, 0.184, 2.467, 0.778, pale, "coat"), coffee.box(0.636, 2.103, -0.038, 1.823, 0.67, 0.65, 15525595, "coat"), coffee.box(-1.226, 1.171, 0.093, 0.835, 2.331, 0.531, 13221042, "coat"), coffee.sign("drinks", -1.222, 1.173, 0.372, 0.757, 1.935, "poster"), coffee.box(-0.224, 2.182, 0.276, 1.624, 0.349, 0.129, 1517099), coffee.box(0, 2.511, -0.039, 3.57, 0.131, 0.856, cream, "coat"), coffee.box(0.079, 1.117, 7e-3, 0.597, 0.411, 0.315, 2434852, "metal"), coffee.box(0.101, 1.274, 0.189, 0.471, 0.065, 0.058, 10793896, "metal");
 for (const u of [-0.519, 0.584, 0.97])
  coffee.shape("drum", u, 1.014, 0.162, 0.162, 0.242, 0.162, 2565669, "poly"), coffee.shape("drum", u, 1.194, 0.162, 0.16, 0.119, 0.16, 7493958, "poly");
 k.set("present"), coffee.sign("coffee", -0.224, 2.186, 0.349, 1.533, 0.274, "screen"), k.set("shell"); const z2 = 16.818, low = 2.585, hi = 4.77, fHeight = hi - low, fCenter = (hi + low) * 0.5;
 box(c, fCenter, z0 - 0.033, w + 0.118, fHeight + 0.117, 0.161, black, "metal"), box(c, 5.097, z0 - 0.065, w + 0.171, 0.658, 0.095, 10132634, "rib"), box(x0 - 0.087, fCenter, (z0 + z2) / 2, 0.167, fHeight + 0.118, z2 - z0 + 0.101, black, "metal"), box(x0 - 0.116, 5.184, (z0 + z2) / 2, 0.186, 0.744, z2 - z0 + 0.12, 11053733, "rib");
 for (let i = 0; i < 6; i++) {
  const v = (i + 0.5) * w / 6;
  k.bar([x0 + v - w / 12, 4.848, 11.107], [x0 + v + w / 12, 5.265, 11.107], 0.034, 13949902, "metal"), k.bar([x0 + v + w / 12, 5.265, 11.107], [x0 + v + w / 12, 4.85, 11.107], 0.045, 11976381, "metal");
 }
 box(c, 5.266, 11.104, w, 0.058, 0.047, 13488591, "metal"), box(c, 4.849, 11.104, w, 0.064, 0.048, 13488591, "metal"), box(x0 - 0.447, 2.508, (z0 + z2) / 2, 0.973, 0.146, z2 - z0 + 0.113, 14736075, "coat"), box(x0 - 0.089, 3.94, z2, 0.19, 2.91, 0.139, steel, "metal");
 const display = (kind, color = 16777215) => {
  artFace("openDay", c, fCenter, z0 + 0.069, w + 0.029, fHeight, 0, kind, color), artFace("campus", x0 + 0.016, fCenter, (z0 + z2) / 2, z2 - z0, fHeight, H, kind, color);
 }; k.set("present"), display("screen"), k.set("after"), display("poster", 2697524);
 function fissure(origin, scale, project) {
  for (const chain of [
   [[0, 0], [0.28, -0.17], [0.51, -0.12], [0.77, -0.38], [0.9, -0.65]], [[0.28, -0.17], [0.37, -0.39], [0.25, -0.62]], [[0, 0], [-0.31, 0.13], [-0.53, 0.09], [-0.83, 0.25]],
   [[0.51, -0.12], [0.52, 0.17], [0.75, 0.39]]
  ]) {
   const points = chain.map(([u, y]) => project(origin[0] + u * scale, origin[1] + y * scale)); for (let i = 1; i < points.length; i++) k.bar(points[i - 1], points[i], 9e-3, 8421763, "metal", 6e-3);
  }
 }
 fissure([c + 0.46, fCenter - 0.04], 1.25, (x2, y) => [x2, y, z0 + 0.075]), fissure([(z0 + z2) / 2 - 0.48, fCenter + 0.055], 0.88, (z3, y) => [x0 + 0.022, y, z3]), k.set("detail"), piece("drum", -48.391, 0.483, 11.259, 0.165, 0.57, 0.165, 11350822, "poly"), piece("cone", -48.391, 0.774, 11.259, 0.161, 0.067, 0.161, 12466470, "poly"), box(-48.391, 0.867, 11.259, 0.161, 0.065, 0.078, 4800050, "metal"), box(-48.395, 0.534, 11.342, 0.098, 0.167, 7e-3, 14997436), solid(-48.391, 11.271, 0.16, 0.16), box(-48.621, 0.166, 11.58, 0.41, 0.298, 0.38, 11102524, "clay"), solid(-48.621, 11.58, 0.41, 0.38);
 const x = -48.04, z = 15.147; for (const s of [-1, 1]) piece("box", x, 0.313, z + s * 0.084, 0.34, 0.631, 0.031, 14660390, "poly", 0, -0.246 * s);
 artFace("safe", x, 0.351, z + 0.147, 0.245, 0.357, 0, "poster"), box(x, 0.634, z, 0.346, 0.061, 0.065, 15844645, "poly"), solid(x, z, 0.34, 0.335), k.set("present");
 for (let i = 0; i < 6; i++) piece("cone", -48.542, 0.975 + 0.034 * i, 12.694, 0.084, 0.132, 0.084, 15655894, "poly", 0, PI);
}
const cream = 14933451;
export { counters, foyer };
