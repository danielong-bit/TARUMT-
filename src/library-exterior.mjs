import {buildNow} from "./build-stages.mjs";
const PI = Math.PI, warm = "#ead5ae", stone = "#eedfbe", trim = "#f4e6ca", shade = "#aa8b6a", steel = "#a8b2b6", port = "#dedcd3";
// Three roof volumes leave the centre bay set back from the projecting wings.
function hip({box,surface,pole},u,v,w,d,y,rise) {
 const a=w/2, b=d/2, ridge=b-a;
 box(u,y-.075,v,w,.15,d,trim);
 box(u,y-.17,v,w-.18,.04,d-.18,shade);
 const peak=s=>[u,y+rise,v+s*ridge];
 for(const s of [-1,1]){
  const corner=t=>[u+s*a,y,v+t*b];
  surface("matte",[corner(-1),corner(1),peak(1),peak(-1)],s===1?"#954a32":"#a2553b");
  const p=peak(s);
  surface("matte",[[u-a,y,v+s*b],[u+a,y,v+s*b],[u+.015,p[1],p[2]],[u-.015,p[1],p[2]]],"#ab5839");
  for(const t of [-1,1])pole(...corner(t),...peak(t),.115,"#c4774b");
  // Courses run parallel to the eaves on all four roof planes.
  for(let j=1;j<10;j++){
   const t=j/10, r=a*(1-t), h=y+rise*t+.015;
   box(u+s*r,h,v,.035,.025,d-2*t*a,"#773a2a");
   box(u,h,v+s*(b-t*a),2*r,.025,.035,"#803f2e");
  }
 }
 pole(...peak(-1),...peak(1),.15,"#c4774b");
}
function libraryExterior(...args){return buildNow(libraryExteriorStages(...args));}
export function* libraryExteriorStages(k) {
 const { set, box, face, sign, block, ao } = k;
 set("outer"), box(0, 0.011, 0, 24, 0.151, 33, "#bcb4a5"), box(0, 3.861, -0.59, 23.44, 0.31, 30.65, stone, 0, "plaster"), box(0, 6.75, -1.08, 23.2, 5.56, 24.36, warm, 0, "plaster"), box(0, 9.45, -1.08, 23.43, 0.13, 24.56, shade), box(0, 9.64, -1.08, 23.73, 0.31, 24.91, stone), box(0, 9.83, -1.08, 23.94, 0.11, 25.13, trim), box(0, 9.68, 11.45, 8.5, 0.45, 0.075, stone), sign("tower", 0, 9.691, 11.505, 8.27, 0.57);
 function sash(u, y, v, w, h, cols, rows, yaw = 0) {
  const c = Math.cos(yaw), s = Math.sin(yaw), strip = (x, yy, z, wi, ht, di, co, kind = "matte") => box(u + x * c + s * z, y + yy, v - x * s + c * z, wi, ht, di, co, yaw, kind);
  strip(0, 0, 0, w + 0.14, h + 0.17, 0.066, shade), strip(0, 0, 0.047, w + 0.036, h + 0.052, 0.04, trim), strip(0, 0, 0.076, w, h, 0.038, "#ffffff", "glass");
  for (let j = 0; j <= cols; j++) strip((j / cols - 0.5) * w, 0, 0.115, 0.043, h + 0.04, 0.042, steel, "silver");
  for (let j = 0; j <= rows; j++) strip(0, (j / rows - 0.5) * h, 0.119, w + 0.054, 0.05, 0.05, steel, "silver"); strip(0, -h * 0.5 - 0.075, 0.15, w + 0.2, 0.084, 0.27, trim);
 }
 hip(k,0,-1.08,7.68,25.5,10.02,1.47);
 sash(0, 6.56, 11.12, 6.05, 4.72, 10, 5); for (const s of [-1, 1]) {
  yield;
  const u = 8.01 * s;
  hip(k,u,-.62,8.32,31.9,11.24,1.94);
  box(u,10.12,-1.22,7.36,1.18,21,"#d7ba94",0,"plaster");
  box(u,10.99,-1.22,7.59,.49,21,trim);
  face("brick",u,10.32,14.719,7.32,.52,0,"#fff6ed",[0,0,3,.34]);
  for(const off of [-2.83,-1.42,1.42,2.83]){
   box(u+off,6.32,14.94,.116,4.56,.44,stone,0,"plaster");
  }
  box(u,10,14.924,7.38,.14,.45,trim);
  box(u,8.029,14.983,7.36,.062,.19,trim);
   box(u, 7.43, 12.34, 7.36, 6.91, 4.71, warm, 0, "plaster"), box(u, 7.43, -14.2, 7.36, 6.91, 3.45, warm, 0, "plaster"); for (const [v, d] of [[12.34, 4.71], [-14.2, 3.45]]) {
   box(u, 10.65, v, 7.49, 0.23, d + 0.24, shade); for (let j = 0; j < 3; j++)
    box(u, 10.82 + j * 0.137, v, 7.73 + j * 0.105, 0.11, d + 0.58 + j * 0.128, trim), box(u, 10.883 + j * 0.137, v, 7.69 + j * 0.105, 0.027, d + 0.53 + j * 0.128, "#ae8c6a");
  }
  for (const side of [-1, 1])
   hookedLight(k, u, side), sash(u + side * 1.795, 7.21, -15.955, 1.45, 5.03, 2, 5, PI);
  for (const off of [-3.078, -0.769, 0.769, 3.078]) {
   const w = Math.abs(off) < 1 ? 1.143 : 0.568;
   face("brick", u + off, 5.97, 14.717, w, 3.67, 0, "#fff5ec", [0, 0, w / 2.44, 3.67 / 1.64]), box(u + off, 7.854, 14.765, w + 0.026, 0.112, 0.123, shade), box(u + off, 7.926, 14.797, w + 0.066, 0.065, 0.153, trim), box(u + off, 7.997, 14.777, w + 0.039, 0.048, 0.12, "#d6c2a4");
  }
  for (const off of [-3.52, 0, 3.52]) {
   box(u + off, 7.285, 14.82, 0.32, 6.63, 0.47, stone, 0, "plaster"); for (let i = 0; i < 3; i++) box(u + off, 10.28 + i * 0.162, 14.958 + i * 0.046, 0.29 + i * 0.055, 0.146, 0.19 + i * 0.063, trim);
  }
  for (const [h, l, w] of [[9.17, 0.17, 0.22], [9.33, 0.15, 0.28], [9.5, 0.14, 0.36]])
   box(3.997 * s, h, 11.36, w, l, 0.46, stone);
  box(3.78 * s, 6.93, 11.167, 0.09, 5.75, 0.092, "#bcaf95"), box(3.78 * s, 6.93, 11.208, 0.055, 5.75, 0.084, "#f1e4cc"), sash(4.29 * s, 7.04, 12.82, 1.85, 4.93, 3, 5, -s * PI / 2);
  for (let i = 0; i < 7; i++) {
   const v = -11.1 + i * 3.67;
   sash(11.72 * s, 7.03, v, 2.68, 3.2, 4, 4, s * PI / 2), face("brick", 11.749 * s, 4.657, v, 3.49, 1.21, s * PI / 2, "#f4e6da", [0, 0, 1.48, 0.83]), box(11.716 * s, 6.87, v + 1.76, 0.207, 5.75, 0.23, stone);
  }
  for (const v of [-11.72, -4.49, 2.78, 10.67]) box(11.57 * s, 1.88, v, 0.291, 3.63, 0.48, stone);
  box(s * 11.585, 0.537, -0.535, 0.21, 0.89, 29.87, "#ddd2bc"), box(s * 11.585, 3.375, -0.535, 0.215, 0.66, 29.87, "#e8decc"), box(s * 11.58, 1.98, -0.535, 0.062, 2.14, 29.87, "#b3d7e1", 0, "clear");
  for (let j = 0; j <= 20; j++) box(s * 11.585, 1.97, -15.45 + j * 1.498, 0.114, 2.18, 0.058, port, 0, "silver");
  for (const h of [1, 2.69, 3.035]) box(s * 11.585, h, -0.535, 0.13, 0.073, 29.87, port, 0, "silver"); block(s * 11.59, -0.52, 0.268, 30.17, "window wall"), foldedAwnings(k, s);
  for (const d of [5.63, 9.58, 11.11])
   box(d * s, 1.78, 15.567, 0.112, 3.47, 0.132, "#cfc1aa"), block(d * s, 15.567, 0.14, 0.156, "veranda post");
  box(8 * s, 1.984, 14.52, 7.11, 3.48, 0.047, "#abcfdf", 0, "clear"), box(8 * s, 0.345, 14.515, 7.12, 0.52, 0.22, "#d2c099");
  for (let j = 0; j < 6; j++) box((4.47 + 1.415 * j) * s, 1.99, 14.522, 0.063, 3.49, 0.115, port, 0, "silver");
  for (const h of [0.56, 2.87, 3.57]) box(8 * s, h, 14.527, 7.065, 0.061, 0.105, port, 0, "silver"); for (const h of [1.054, 1.157]) box(8 * s, h, 14.552, 7.06, 0.058, 0.012, "#eaf6f6", 0, "frost");
  block(8 * s, 14.52, 7.12, 0.2, "flanking window"), box(s * 4.42, 1.885, 14.01, 0.182, 3.63, 1.133, "#d5c6ad"), block(s * 4.42, 14.01, 0.182, 1.133, "lobby return"), planterAndPalm(k, s);
 }
 yield;
 box(0, 1.886, -15.625, 23.3, 3.648, 0.326, stone, 0, "plaster"), block(0, -15.625, 23.3, 0.326, "back wall"); for (let j = -2; j <= 2; j++) sash(j * 4.35, 1.965, -15.81, 3.47, 1.81, 5, 2, PI);
 sash(0, 6.41, -13.34, 7.7, 4.63, 10, 5, PI), portico(k); for (const s of [-1, 1]) {
  box(s * 4.382, 1.859, 15.744, 0.281, 3.526, 0.287, trim, 0, "plaster"), box(s * 4.382, 0.273, 15.744, 0.418, 0.351, 0.41, "#bbad96"), box(s * 4.382, 0.471, 15.744, 0.408, 0.047, 0.398, trim), box(s * 4.382, 0.517, 15.744, 0.346, 0.048, 0.344, "#e1cbad"), box(s * 4.382, 3.13, 15.744, 0.346, 0.064, 0.366, trim), box(s * 4.382, 3.181, 15.744, 0.323, 0.047, 0.344, shade), block(s * 4.382, 15.744, 0.416, 0.41, "portico column");
  for (let i = 0; i < 4; i++) box(s * 4.382, 3.244 + i * 0.13, 15.758, 0.282 + i * 0.097, 0.125, 0.37 + i * 0.098, stone);
  box(s * 4.382, 3.55, 14.577, 0.322, 0.237, 2.533, stone), box(s * 3.056, 1.938, 13.47, 2.523, 3.41, 0.052, "#b7d8e0", 0, "clear");
  for (let i = 0; i < 3; i++) box(s * (1.802 + i * 1.23), 1.896, 13.5, 0.071, 3.566, 0.101, port, 0, "silver");
  for (const h of [0.194, 2.931, 3.542]) box(s * 3.04, h, 13.5, 2.545, 0.077, 0.139, port, 0, "silver");
  block(s * 3.075, 13.493, 2.605, 0.164, "glazed entrance"), box(s * 2.612, 1.531, 13.615, 1.635, 2.651, 0.036, "#b0d2dd", 0, "clear"), box(s * 1.818, 1.507, 13.66, 0.05, 2.78, 0.043, steel, 0, "silver"), box(s * 1.841, 1.515, 13.687, 0.028, 2.754, 0.016, "#2c3437"), box(s * 2.614, 0.199, 13.645, 1.645, 0.074, 0.068, steel, 0, "silver");
  for (const u of [1.9, 3.12]) box(s * u, 2.8, 13.666, 0.111, 0.11, 0.05, "#b2b5ac", 0, "silver");
  for (let j = 0; j < 2; j++) box(s * 2.61, 1.101 + 0.125 * j, 13.648, 1.57, 0.049, 0.011, "#e5f0ec", 0, "frost");
 }
 box(0, 3.262, 13.497, 3.578, 0.654, 0.04, "#a9ccd6", 0, "clear"), box(0, 2.928, 13.505, 3.652, 0.102, 0.155, port, 0, "silver"), box(0, 0.101, 13.478, 3.62, 0.012, 0.125, steel, 0, "silver"), ao(0, 13.444, 4.012, 0.1, 0.54), ao(0, 14.03, 8.5, 0.94, 0.26);
}
function hookedLight({ box }, u, side) {
 const segment = (a, b, low, high, v, d, c, m) => box(u + side * (a + b) / 2, (low + high) / 2, v, b - a, high - low, d, c, 0, m);
 for (const [a, b, y] of [[0.183, 1.488, 8.633], [1.488, 2.793, 4.04]])
  segment(a, b, y, 9.846, 14.749, 0.085, "#53636a"), segment(a, b, y + 0.012, 9.846 - 0.018, 14.795, 0.026, "#627687", "glass");
 for (let j = 0; j < 7; j++) { const x = 0.183 + j * 2.6100000000000003 / 6, y = j < 3 ? 8.633 : 4.04; segment(x - 0.017, x + 0.017, y, 9.846, 14.84, 0.048, "#d8dfde", "silver"); }
 for (let j = 0; j < 8; j++) {
  const y = j < 5 ? 4.04 + 4.592999999999999 * (j / 5) : 8.633 + 1.213000000000001 * (j - 5) / 2; segment(j < 5 ? 1.488 : 0.183, 2.793, y - 0.021, y + 0.021, 14.842, 0.055, "#d8dfde", "silver");
 }
 for (const [a, b, low, high] of [[0.183, 1.488, 8.633 - 0.105, 8.633 - 0.018], [2.793, 2.793 + 0.085, 4.04, 9.846 + 0.08], [1.488 - 0.077, 1.488, 4.04, 8.633 - 0.08]])
  segment(a, b, low, high, 14.802, 0.223, trim);
 segment(0.183, 2.793 + 0.09, 9.846 + 0.024, 9.846 + 0.082, 14.79, 0.172, stone), segment(0.183, 1.488, 8.633 - 0.157, 8.633 - 0.104, 14.755, 0.115, shade);
}
function foldedAwnings({ box, face }, s) {
 for (const [a, b, y, v] of [[6.913, 11.785, 3.62, 15.571], [3.985, 6.936, 3.294, 15.663]]) {
  const u = s * (a + b) * 0.5, w = b - a;
  box(u, y + 0.135, (v + 14.43) * 0.5, w, 0.126, v - 14.43, "#63372d"), box(u, y - 0.057, v, w, 0.47, 0.075, "#8c3d30"), box(u, y + 0.191, v + 0.029, w + 0.022, 0.052, 0.087, "#65332e"), box(u, y - 0.293, v + 9e-3, w + 0.023, 0.044, 0.097, "#6e2c20");
  const n = Math.round(w / 0.091); for (let l = 0; l < n; l++) box(s * (a + (l + 0.5) * w / n), y - 0.057, v + 0.043, 0.026, 0.452, 0.026, "#ac503a"); for (const x of [a, b]) {
   const sign = x === a ? -s : s; box(s * x, y - 0.057, (v + 14.47) * 0.5, 0.066, 0.47, v - 14.47, "#793327");
   for (let i = 1; i < 12; i++) face("matte", s * x + sign * 0.037, y - 0.057, 14.49 + i * 0.09, 0.026, 0.436, sign * PI / 2, "#9d4736");
  }
 }
}
function portico(k) {
 const { box, sign, piece, face } = k;
 box(0, 3.781, 14.383, 11.61, 0.194, 3.72, stone), box(0, 4.047, 14.47, 11.786, 0.429, 3.56, warm, 0, "plaster"), box(0, 4.269, 15.462, 11.835, 0.076, 1.575, trim); for (let i = 0; i < 3; i++) {
  box(0, 3.846 + i * 0.249, 16.306, 11.87, 0.229, 0.17, trim), box(0, 3.974 + i * 0.249, 16.316, 11.81, 0.028, 0.122, shade); for (const s of [-1, 1])
   box(s * 5.923, 3.846 + i * 0.249, 15.47, 0.091, 0.229, 1.708, stone), box(s * 5.909, 3.974 + i * 0.249, 15.47, 0.086, 0.033, 1.716, shade);
 }
 box(0,4.1,16.413,11.9,.824,.042,"#fff5df"), sign("entrance", 0, 4.1, 16.456, 7.14, 0.71), box(0, 4.358, 15.617, 0.27, 0.109, 0.308, "#394246", 0, "silver");
 for (const s of [-1, 1]) box(s * 0.184, 4.516, 15.616, 0.038, 0.275, 0.069, "#646d70", 0, "silver");
 box(0, 4.618, 15.631, 0.432, 0.311, 0.129, "#384441", 0, "matte", 0.23), box(0, 4.599, 15.705, 0.345, 0.242, 0.03, "#d1d4c7", 0, "silver", 0.23), box(0, 3.578, 16.046, 8.753, 0.219, 0.396, "#d6bf9a"), box(0, 3.675, 15.876, 8.32, 0.043, 0.104, "#826a52"), box(0, 3.575, 13.542, 8.641, 0.244, 0.217, "#dfcfb3"), box(0, 3.664, 14.731, 7.86, 0.035, 2.232, "#99b6c1", 0, "silver"), box(0, 3.634, 14.731, 7.84, 0.017, 2.222, "#80b2c5", 0, "clear");
 const radius = 2.14, v0 = 13.648, coeff = 1.19, bar = (x, z, b, d, w, h, y, c) => box((x + b) / 2, y, (z + d) / 2, Math.hypot(x - b, z - d) + 0.014, h, w, c, Math.atan2(z - d, b - x), "silver");
 for (let j = 0; j <= 16; j++) {
  const angle = PI * j / 16, dx = coeff * Math.cos(angle), dz = Math.sin(angle); if (bar(0, v0, radius * dx, v0 + radius * dz, 0.043, 0.085, 3.585, "#d1dddd"), j) for (const r of [1.036, radius])
   bar(r * dx, v0 + r * dz, r * coeff * Math.cos(angle - PI / 16), v0 + r * Math.sin(angle - PI / 16), 0.048, 0.086, 3.592, "#b6cacd");
 }
 for (const s of [-1, 1]) {
  for (const i of [2.61, 3.197, 3.905])
   box(s * i, 3.569, 14.721, 0.058, 0.111, 2.275, "#cdd4ce", 0, "silver");
  for (let i = 0; i <= 4; i++) box(s * 3.277, 3.569, 13.654 + i * 0.544, 1.356, 0.104, 0.044, "#bec9c8", 0, "silver"); for (const v of [14.166, 15.303])
   box(s * 4.033, 3.593, v, 0.302, 0.168, 0.456, trim), box(s * 4.033, 3.509, v, 0.185, 0.016, 0.184, "#726659"), piece("disc", s * 4.033, 3.498, v, 0.132, 0.023, 0.132, "#fff2d3", 0, "lamp");
 }
 piece("disc", 0, 3.526, v0, 0.308, 0.055, 0.308, "#fff7db", 0, "lamp"), box(0, 2.983, 13.58, 3.73, 0.118, 0.173, "#b9c4c6", 0, "silver"), box(0, 2.915, 13.625, 3.607, 0.032, 0.06, "#41444a"), box(0, 3.012, 13.696, 0.227, 0.091, 0.065, "#232d30"), face("matte", 0, 3.013, 13.732, 0.072, 0.021, 0, "#779666");
 for (const x of [-0.954, 0.954]) box(x, 3.25, 13.54, 0.04, 0.455, 0.05, port, 0, "silver"); porchStorage(k);
}
function porchStorage({ box, block, ao, pole }) {
 const rack = "#505c60", lip = "#9fa9a5"; box(3.455, 0.817, 13.7, 0.94, 1.398, 0.044, "#424849"); for (const u of [2.999, 3.909]) for (const v of [13.717, 14.016])
  box(u, 0.807, v, 0.04, 1.426, 0.047, rack, 0, "silver");
 for (let j = 0; j <= 4; j++) {
  const y = 0.182 + j * 0.333;
  box(3.451, y, 13.865, 0.95, 0.025, 0.368, rack, 0, "silver"), box(3.451, y, 14.043, 0.941, 0.052, 0.025, lip, 0, "silver"), j < 4 && box(3.451, y + 0.166, 13.865, 0.026, 0.317, 0.334, rack);
 }
 const umb = 4.122; box(umb, 0.134, 13.859, 0.333, 0.054, 0.364, rack); for (const dx of [-0.144, 0.144]) for (const dz of [-0.143, 0.143])
  box(umb + dx, 0.365, 13.859 + dz, 0.022, 0.477, 0.023, rack, 0, "silver");
 for (const y of [0.284, 0.58])
  for (const d of [-0.152, 0.152])
   box(umb, y, 13.859 + d, 0.32, 0.032, 0.022, lip, 0, "silver"), box(umb + d, y, 13.859, 0.022, 0.032, 0.299, lip, 0, "silver");
 pole(umb, 0.163, 13.815, umb + 0.075, 0.84, 13.788, 0.075, "#303947"), pole(umb + 0.075, 0.83, 13.788, umb + 0.089, 0.99, 13.784, 0.027, "#665043"), pole(umb + 0.089, 0.99, 13.784, umb + 0.153, 0.99, 13.784, 0.032, "#665043"), block(3.65, 13.866, 1.36, 0.391, "porch bag rack and umbrella stand"), ao(3.65, 13.984, 1.45, 0.302, 0.35);
}
function planterAndPalm(k, s) {
 const { lite, box, pole, piece, face, block, surface, ao, rng } = k, uc = 8.16 * s;
 box(uc, 0.38, 15.425, 6.17, 0.583, 1.37, "#783c2d"), box(uc, 0.702, 15.425, 6.24, 0.087, 1.45, "#b59577"), face("brick", uc, 0.38, 16.122, 6.17, 0.579, 0, "#e7c5af", [0, 0, 2.98, 0.42]), face("brick", uc - 3.092 * s, 0.38, 15.425, 1.37, 0.579, -s * PI / 2, "#e7c5af", [0, 0, 0.68, 0.42]), block(uc, 15.425, 6.17, 1.37, "brick planter");
 for (let i = 0; i < 18; i++) {
  const u = uc - 2.86 + i * 0.336; piece("leaf", u, 1.011 + rng() * 0.058, 15.53, 0.72, 0.715 + rng() * 0.138, 1.12, ["#607631", "#798f40", "#53722e"][i % 3], rng() * 6.2, "green");
 }
 for (let i = 0; i < 4; i++) {
  const u = s * (5.58 + i * 1.57); pole(u, 0.762, 15.33, u, 1.792, 15.31, 0.057, "#6e5631");
  for (let j = 0; j < 5; j++) piece("leaf", u + (rng() - 0.5) * 0.51, 1.794 + 0.13 * rng(), 15.33 + (rng() - 0.5) * 0.51, 0.886, 0.584, 0.824, ["#4c692f", "#556f28", "#476123"][j % 3], rng() * 5.1, "green");
 }
 for (let i = 0; i < (lite ? 135 : 360); i++) {
  const u = uc + (rng() - 0.5) * 6.05, v = 15.8 + 0.226 * rng(), y = 0.92 + 0.41 * rng(), l = 0.04 + 0.115 * rng();
  surface("green", [[u, y, v], [u + l * 0.4, y - 0.022, v + 0.026], [u + l * 0.57, y + l * 0.74, v + 0.064], [u - 4e-3, y + l, v + 0.019]], ["#8e9e3d", "#667f35", "#728832", "#537531"][i % 4]);
 }
 const x = 8.89 * s, z = 15.941, h = 10.93 + (s > 0 ? 1.16 : 0); pole(x, 0.72, z, x + s * 0.44, h, z - 0.24, 0.311, "#726d52"); for (let j = 1; j < 24; j++) {
  const t = j / 25; pole(x + 0.44 * s * t, 0.72 + (h - 0.72) * t, z - 0.24 * t, x + 0.44 * s * t, 0.76 + (h - 0.72) * t, z - 0.24 * t, 0.328, j % 4 ? "#8b8466" : "#52533a");
 }
 const n = lite ? 10 : 17; for (let i = 0; i < n; i++) {
  const angle = i * 2.4, len = 2.3 + rng() * 1.52, fall = i % 4 * 0.76 + rng() * 0.51, dx = Math.cos(angle), dz = Math.sin(angle), at = (t, wing = 0, drop = 0) => [x + 0.44 * s + len * dx * t + wing * dz, h + Math.sin(t * 2.57) * 1.05 - fall * t - drop, z - 0.24 + len * dz * t - wing * dx], segments = lite ? 7 : 12;
  for (let j = 0; j < segments; j++) {
   const t = j / segments, end = (j + 1) / segments, w = Math.sin(t * 2.9) * 0.42 + 0.059; surface("green", [at(t, -0.038), at(t, 0.038), at(end, 0.026), at(end, -0.026)], "#6a7240");
   for (const side of [-1, 1]) surface("green", [at(t), at(t + 0.06, w * side, 0.146), at(end + 0.018, w * side * 0.804, 0.25), at(end - 8e-3)], ["#526b31", "#718337", "#447039", "#728144"][(i + j) % 4]);
  }
 }
 ao(uc, 15.51, 6.44, 1.429, 1);
}
export { libraryExterior };
