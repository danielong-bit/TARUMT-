const frac = (x) => x - Math.floor(x), hash = (x, y, s) => {
 let h = Math.imul((x | 0) + s, 73244475) ^ Math.imul(y | 0, 2654435769); return h = Math.imul(h ^ h >>> 13, 2246822507), ((h ^ h >>> 16) >>> 0) / 4294967296;
}, clip = (v) => Math.max(0, Math.min(255, v));
function pixels(T, n, name, fn, lite) {
 const b = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
  const a = fn(x / n, y / n, x, y), k = 4 * (x + y * n); b[k] = clip(a[0]), b[k + 1] = clip(a[1]), b[k + 2] = clip(a[2]), b[k + 3] = clip(a[3] ?? 255);
 }
 const u = new T.DataTexture(b, n, n, T.RGBAFormat);
 return u.name = "Block L / " + name, u.wrapS = u.wrapT = T.RepeatWrapping, u.colorSpace = T.SRGBColorSpace, u.magFilter = T.LinearFilter, u.minFilter = T.LinearMipmapLinearFilter, u.generateMipmaps = !0, u.anisotropy = lite ? 2 : 6, u.needsUpdate = !0, u;
}
function wallMaps(T, lite) {
 const n = lite ? 128 : 256, tex = (name, fn, w = n) => pixels(T, w, name, fn, lite), edge = (u, v) => Math.min(frac(u), 1 - frac(u), frac(v), 1 - frac(v)), pix = (u, v, x, y) => 227 + hash(x, y, 21) * 12 + 6 * Math.sin(u * 12.57 + v * 6.28) * Math.cos(v * 6.28), tiles = (check) => tex(check ? "stall tile band" : "pale ceramic", (u, v, x, y) => {
  const ix = Math.floor(u * 8), iz = Math.floor(v * 8), j = edge(u * 8, v * 8), groove = j < (lite ? 0.022 : 0.012) ? 38 : j < 0.046 ? 5 : 0, s = 228 + (hash(ix, iz, 66) - 0.35) * 16 + (hash(x, y, 838) - 0.5) * 8 - groove - (check && (ix + iz) % 2 ? 51 : 0);
  return [s + 4, s + 3, s - 0.8];
 }), coat = tex("fine plaster", (u, v, x, y) => {
  const k = pix(u, v, x, y) + 10 + (hash(x, y, 58) > 0.997 ? -15 : 0); return [k + 1, k, k - 2];
 }, 128), column = tex("porcelain column skirt", (u, v, x, y) => {
  const k = pix(u, v, x, y) + 5 - (edge(2 * u, v * 4) < 0.013 ? 35 : 0); return [k + 1, k + 1, k];
 }), pavers = tex("dogbone interlock", (u, v, x, y) => {
  const row = Math.floor(16 * v), i = u * 9 + 0.5 * (row % 2), t = frac(16 * v), step = t < 0.23 || t > 0.77 ? 0.085 : 0, g = frac(i + step); let j = Math.min(t, 1 - t, g * 1.74, (1 - g) * 1.74);
  (g < 0.09 || g > 0.91) && (j = Math.min(j, Math.abs(0.23 - Math.min(t, 1 - t))));
  const a = 97 + (j < 0.04 ? 41 : j < 0.08 ? -14 : 0) + (hash(x, y, 919) - 0.5) * 25 + (hash(Math.floor(i + step), row, 76) - 0.5) * 21 + 8 * Math.cos(v * 6.28); return [a + 10, a + 2, a];
 }, lite ? 256 : 384), clay = tex("running clay bond", (u, v, x, y) => {
  const j = Math.floor(12 * v), i = u * 3 + j % 2 * 0.5, grit = hash(x, y, 18) * 14; if (edge(i, 12 * v) < 0.049) return [162 + grit, 137 + grit, 117 + grit];
  const tint = grit + (hash(Math.floor(i), j, 66) - 0.5) * 46; return [159 + tint, 81 + tint * 0.7, 52 + tint * 0.6];
 }), rib = tex("corrugated sheet", (u, v, x, y) => {
  const q = frac(u * 8), val = (q < 0.08 ? 188 : q < 0.145 ? 247 : q < 0.235 ? 204 : 229) + 6 * hash(x, y, 471); return [val, val + 1, val + 3];
 }, 128), contact = tex("contact falloff", (u, v) => {
  const a = Math.max(0, 1 - Math.pow(2 * u - 1, 4)), b = Math.max(0, 1 - Math.pow(2 * v - 1, 4)); return [245, 241, 231, 104 * a * a * b * b];
 }, 64); return { coat, column, pavers, clay, rib, contact, ceramic: tiles(!1), checker: tiles(!0) };
}
const foods = Object.freeze(["MASAKAN MALAYSIA", "WESTERN", "NOODLES", "CHICKEN RICE", "MIXED RICE", "BENTO"]);
function createArt(T, lite) {
 const tier = lite ? 0.75 : 1, canvas = globalThis.document?.createElement?.("canvas"); canvas && (canvas.width = canvas.height = Math.floor(2048 * tier));
 const context = canvas?.getContext?.("2d"), g = context?.createLinearGradient ? context : null, uv = {}; g && (g.scale(tier, tier), g.fillStyle = "#303030", g.fillRect(0, 0, 2048, 2048));
 function panel(name, x, y, w, h, draw) {
  uv[name] = [(x + 1) / 2048, 1 - (y + h - 1) / 2048, (x + w - 1) / 2048, 1 - (y + 1) / 2048], g && (g.save(), g.translate(x, y), g.beginPath(), g.rect(0, 0, w, h), g.clip(), draw(w, h), g.restore());
 }
 function rect(x, y, w, h, col) { g.fillStyle = col, g.fillRect(x, y, w, h); }
 function ellipse(x, y, w, h, col) { g.fillStyle = col, g.beginPath(), g.ellipse(x, y, w, h, 0, 0, 2 * Math.PI), g.fill(); }
 function text(label, x, y, size, col, weight = 600, max = 1600, align = "center", family = "Arial, sans-serif") {
  g.textAlign = align, g.textBaseline = "middle", g.fillStyle = col, g.font = weight + " " + size + "px " + family, g.fillText(label, x, y, max);
 }
 function line(x, y, u, v, color, width = 3) { g.strokeStyle = color, g.lineWidth = width, g.beginPath(), g.moveTo(x, y), g.lineTo(u, v), g.stroke(); }
 function round(x, y, w, h, r, col) { g.fillStyle = col, g.beginPath(), g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h), g.fill(); }
 function grid(w, h, spacing = 5) { g.fillStyle = "#061c3a30"; for (let i = 1; i < w; i += spacing) g.fillRect(i, 0, 0.75, h); for (let i = 1; i < h; i += spacing) g.fillRect(0, i, w, 0.75); }
 function gradient(w, h, stops) { const grad = g.createLinearGradient(0, 0, w * 0.2, h); stops.forEach(([a, b]) => grad.addColorStop(a, b)), rect(0, 0, w, h, grad); }
 panel("openDay", 4, 4, 1008, 406, (w, h) => {
  gradient(w, h, [[0, "#5423c4"], [0.28, "#ec34bb"], [0.53, "#ff7cac"], [0.76, "#dc2eae"], [1, "#4425d4"]]), ellipse(78, 431, 344, 138, "#3d239c87"), ellipse(973, -42, 314, 121, "#913fc9aa");
  for (const [x, y] of [[63, 67], [881, 319]]) for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) ellipse(x + 20 * i, y + 20 * j, 3.65, 3.65, "#ffffff74");
  text("OPEN DAY", 513, 120, 124, "#65297587", 900, 774), text("OPEN DAY", 505, 111, 124, "#edffff", 900, 774), line(250, 188, 758, 188, "#ffedef", 4), text("Kuala Lumpur Main Campus", 504, 231, 39, "#fff5eb", 700);
  for (let i = 0; i < 3; i++) {
   const x = 152 + 238 * i;
   round(x, 277, 220, 51, 25, "#79096791"), ellipse(x + 25, 302, 13.5, 13.5, "#fff9f7"), ellipse(x + 25, 302, 6.5, 6.5, "#cd1d92"), text(["EXPLORE", "DISCOVER", "ASK US"][i], x + 121, 303, 23, "#fff7f7", 700, 164);
  }
  text("TAR UMT", 504, 368, 24, "#fff0f8", 700), grid(w, h);
 }), panel("campus", 1020, 4, 1024, 406, (w, h) => {
  gradient(w, h, [[0, "#1538e8"], [0.52, "#0013ba"], [1, "#26099f"]]), text("KUALA LUMPUR CAMPUS", 44, 67, 48, "#e0fbff", 800, 721, "left"); for (let i = 0; i < 4; i++) {
   const x = 42 + i % 2 * 304, y = 128 + Math.floor(i / 2) * 114;
   ellipse(x + 14, y + 7, 7, 7, "#fe8ccd"), text(["PROGRAMMES", "PUBLIC TRANSPORT", "CAMPUS TOUR", "LOCATION MAP"][i], x + 37, y + 8, 22, "#ffa3d1", 700, 244, "left");
   for (let j = 0; j < 3; j++) rect(x + 37, y + 36 + j * 13, 121 + 64 * hash(i, j, 41), 4, "#d3ecff91");
  }
  round(646, 120, 348, 196, 21, "#d4f9ff"), round(652, 126, 336, 184, 16, "#40b7ed"), rect(655, 275, 329, 31, "#478a68"), rect(690, 191, 144, 83, "#eee8d0"), rect(821, 149, 119, 125, "#fcfff9");
  for (let i = 0; i < 6; i++) rect(837, 163 + i * 18, 91, 10, "#364785"); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) rect(704 + i * 23, 206 + j * 23, 18, 13, "#254977");
  for (let i = 0; i < 11; i++) ellipse(668 + i * 30, 274 + hash(i, 0, 994) * 12, 12, 16, "#338168"); text("TAR UMT", 818, 353, 28, "#f3faff", 800), grid(w, h);
 }), panel("yum", 4, 416, 984, 259, (w, h) => {
  gradient(w, h, [[0, "#41262e"], [1, "#221d31"]]);
  const color = ["#bcc548", "#bdd644", "#b4db51", "#acd64b", "#aed248", "#aada43", "#a9d545", "#bad450", "#dbaa37", "#eca934", "#ed9b39", "#eb9031", "#ee852b", "#ec7e27", "#d96029", "#c22d54", "#9b1859", "#881453", "#761648"];
  for (let i = 0; i < 19; i++) for (let j = 0; j < 6; j++) rect(4 + i * 51.5, 4 + j * 42.5, 48, 39, color[i]);
  g.save(), g.translate(490, 112), g.scale(1.09, 1), g.textBaseline = "middle", g.textAlign = "center", g.lineWidth = 9, g.strokeStyle = "#203320", g.font = "900 137px Arial, sans-serif", g.strokeText("YumYum", 0, 0, 735), text("YumYum", 0, 0, 137, "#fffffe", 900, 735), g.restore(), text("Cafeteria", 294, 207, 56, "#14381b", 900, 409), text("Cafeteria", 292, 203, 54, "#ffffff", 900, 409), g.strokeStyle = "#fafff7", g.lineWidth = 5, g.beginPath(), g.ellipse(678, 212, 128, 11, 0, 0, 2 * Math.PI), g.stroke();
  for (let i = 0; i < 3; i++)
   g.beginPath(), g.arc(620 + i * 57, 206, 31 + 10 * (i % 2), Math.PI, 2 * Math.PI), g.stroke();
  line(556, 216, 601, 249, "#fff"), line(799, 216, 758, 249, "#fff"), line(860, 197, 860, 250, "#fff", 4), ellipse(860, 193, 10, 16, "#fff");
  for (let i = -1; i <= 1; i++) line(908 + 8 * i, 179, 908 + 8 * i, 204, "#fff", 4); line(901, 204, 915, 204, "#fff", 4), line(908, 204, 908, 250, "#fff", 4);
 }), panel("brand", 998, 416, 508, 86, (w, h) => {
  rect(0, 0, w, h, "#f8f6de"), rect(0, 9, w, 61, "#079072"), rect(0, 77, w, 6, "#19a484"), text("TAR Mini Mart", w / 2, 40, 44, "#ffffff", 900, w - 48);
  for (let i = 0; i < 3; i++) ellipse(42 + i * 23, 40, 9, 9, "#b7dfd0");
 }), panel("welcome", 998, 508, 508, 86, (w, h) => {
  rect(0, 0, w, h, "#f8f6de"), rect(0, 9, w, 61, "#079072"), rect(0, 77, w, 6, "#19a484"), text("W E L C O M E", w / 2, 40, 32, "#ffffff", 800);
 }), panel("store", 998, 600, 508, 75, (w, h) => {
  rect(0, 0, w, h, "#dcc29e"), text("CONVENIENCE STORE", w / 2, h * 0.55, 64, "#352430", 400, w - 30);
 }), panel("restaurant", 720, 1821, 596, 86, (w, h) => {
  rect(0, 0, w, h, "#344744"), text("RESTAURANT", w / 2, h * 0.52, 49, "#f1dfb2", 700, w - 48);
 }), panel("coffee", 1518, 416, 526, 121, (w, h) => {
  rect(0, 0, w, h, "#141b20"), text("Cotti Coffee", w * 0.5, h * 0.53, 61, "#f2ffff", 800, w - 51);
 }), panel("label", 1518, 544, 526, 130, (w, h) => {
  rect(0, 0, w, h, "#244d45"), text("BLOCK L", w * 0.5, 45, 53, "#f5ecd9", 800, w - 41), text("YUM YUM CAFETERIA", w * 0.5, 98, 32, "#eef5d9", 500, w - 22);
 });
 function plate(x, y, r, seed) {
  ellipse(x, y + 4, r, r * 0.79, "#5b34286c"), ellipse(x, y, r, r * 0.79, "#fff9ec"), ellipse(x, y, r * 0.84, r * 0.64, "#eee4cb"), ellipse(x - r * 0.28, y, r * 0.4, r * 0.46, "#fffefa");
  for (let i = 0; i < 22; i++) {
   const a = hash(i, seed, 51) * 6.28, rad = hash(i, seed, 328);
   ellipse(x + r * (0.25 + 0.46 * Math.cos(a) * rad), y + r * (0.03 + 0.42 * Math.sin(a) * rad), r * (0.05 + 0.14 * hash(i, seed, 70)), r * 0.1, ["#c8501a", "#5b9627", "#da932c", "#ae3229", "#396332", "#6e381e"][(i + seed) % 6]);
  }
 }
 for (let i = 0; i < foods.length; i++) {
  const x = 4 + i % 3 * 681, y = 684 + Math.floor(i / 3) * 400; panel("food" + i, x, y, 675, 99, (w, h) => {
   rect(0, 0, w, h, "#e4dfd2"), text(foods[i], w * 0.5, h * 0.57, 85, "#2e2726", 400, 612);
  }), panel("menu" + i, x, y + 105, 675, 277, (w, h) => {
   const base = ["#8a3221", "#236261", "#b34428", "#b37b21", "#993d17", "#352f30"][i]; rect(0, 0, w, h, "#f9efd6"), rect(0, 0, w, 57, base), text(foods[i], w / 2, 30, 35, "#fff9de", 800);
   for (let k = 0; k < 3; k++)
    plate(114 + k * 224, 149, 87, i * 3 + k), round(58 + k * 224, 232, 114, 8, 4, base), round(73 + k * 224, 250, 83, 4, 2, "#bc9b66"), k && rect(222 * k, 70, 2, 184, "#7b4b2929");
  });
 }
 panel("drinks", 4, 1489, 352, 550, (w, h) => {
  rect(0, 0, w, h, "#5c3829"), line(17, 15, w - 15, 15, "#ca9b5a", 3), text("C O F F E E", w / 2, 53, 39, "#ffd78b", 700);
  const labels = ["Latte", "Mocha", "Americano", "Iced coffee", "Milk tea", "Cocoa"]; for (let i = 0; i < 6; i++) {
   const x = 94 + 162 * (i % 2), y = 162 + 146 * Math.floor(i / 2);
   ellipse(x, y, 62, 43, "#dbae75"), ellipse(x, y - 10, 61, 40, "#fdf6de"), ellipse(x, y - 17, 46, 32, "#74431f"), g.strokeStyle = "#ffdfb0", g.lineWidth = 5, g.beginPath(), g.arc(x, y - 18, 21, 0, Math.PI * 1.77), g.stroke(), text(labels[i], x, y + 59, 20, "#fff0c6", 600, 150);
  }
 }), panel("orders", 365, 1489, 336, 234, (w, h) => {
  rect(0, 0, w, h, "#102128"), text("READY", 85, 37, 27, "#efba62", 700), text("PICK UP", 246, 37, 27, "#b6f9d0", 700), line(166, 21, 166, 210, "#4e6b71", 2); for (let i = 0; i < 3; i++)
   text("0" + (32 + i), 85, 88 + i * 45, 32, "#ffedca", 700), text("0" + (26 + i), 246, 88 + i * 45, 32, "#cfefdc", 700);
 }), panel("sorting", 365, 1732, 336, 304, (w, h) => {
  rect(0, 0, w, h, "#fffcec"), text("RETURN TRAYS", w * 0.5, 63, 34, "#216859", 900); for (let i = 0; i < 3; i++)
   ellipse(63 + 106 * i, 161, 42, 42, ["#2d8589", "#498252", "#d4832f"][i]), text(["1", "2", "3"][i], 63 + 106 * i, 163, 48, "#ffffff", 900);
  text("THANK YOU", w * 0.5, 246, 28, "#216859", 700);
 }), panel("safe", 713, 1489, 204, 302, (w, h) => {
  rect(0, 0, w, h, "#f0c312"), text("CAUTION", 102, 55, 29, "#382821", 900, 182), text("!", 102, 158, 97, "#372222", 900), text("WET FLOOR", 102, 244, 24, "#382821", 900);
 }), panel("dfm", 931, 1489, 448, 242, (w, h) => {
  rect(0, 0, w, h, "#263c4c"), text("D F M", 224, 115, 113, "#ffffff", 650, 402);
 }), panel("bin", 1392, 1489, 305, 307, (w, h) => {
  rect(0, 0, w, h, "#fefcf3"); for (let i = 0; i < 4; i++) {
   const x = 82 + 142 * (i % 2), y = 83 + 139 * Math.floor(i * 0.5), col = i % 3 ? "#0e9673" : "#168aa4";
   ellipse(x, y, 54, 54, col), line(x - 22, y - 16, x + 22, y - 16, "#f7fff9", 7), line(x - 22, y + 21, x + 22, y + 21, "#f7fff9", 6);
   for (let k = 0; k < 3; k++) line(x - 16 + k * 16, y - 17, x - 14 + k * 14, y + 21, "#f7fff9", 6);
  }
 }), panel("off", 1704, 1489, 336, 211, (w, h) => {
  gradient(w, h, [[0, "#18222c"], [0.49, "#2a3544"], [1, "#17252f"]]), grid(w, h, 6);
 }), panel("estates",720,1920,1290,118,(w,h)=>{
  rect(0,0,w,h,"#f4f3ea");
  for(const offset of [3,0]){
   const color=offset?"#a2a7ab":"#134987";
   text("JABATAN HARTA BENDA DAN PENYELENGGARAAN",645+offset,33+offset,51,color,800,1260);
   text("DEPARTMENT OF ESTATES & MAINTENANCE",645+offset,88+offset,37,color,700,1180);
  }
 }), panel("yes",1330,1812,700,90,(w,h)=>{
  rect(0,0,w,h,"#056ac1");text("yes",92,39,74,"white",900);rect(189,16,3,58,"#94dbff");
  text("BLOCK L    /    YUM YUM CAFETERIA",445,46,32,"white",700,460);
 }), panel("directions",1710,1710,323,90,(w,h)=>{
  rect(0,0,w,h,"#163d72");text("↑   YUM YUM    ·    BLOCK L",161,24,25,"white",700,296);
  text("←   RIMBA         ARENA   →",161,68,21,"#edf7ff",600,296);
 }); const map = g ? new T.CanvasTexture(canvas) : null;
 return map && (map.name = "Block L / original letterforms and panels", map.colorSpace = T.SRGBColorSpace, map.anisotropy = lite ? 2 : 8, map.needsUpdate = !0), { uv, map };
}
export { createArt, foods, wallMaps };
