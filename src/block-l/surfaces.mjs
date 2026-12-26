import { juiceArt } from "./juice.mjs";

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
  const ix = Math.floor(u * 8), iz = Math.floor(v * 8), j = edge(u * 8, v * 8), groove = j < (lite ? 0.026 : 0.016) ? 62 : j < 0.048 ? 10 : 0, base = check ? 228 : 239, s = base + (hash(ix, iz, 66) - 0.35) * (check ? 16 : 9) + (hash(x, y, 838) - 0.5) * 6 - groove - (check && (ix + iz) % 2 ? 69 : 0);
  return check ? [s + 4, s + 3, s - 0.8] : [s + 1, s + 1.5, s - 0.5];
 }), coat = tex("fine plaster", (u, v, x, y) => {
  const k = pix(u, v, x, y) + 10 + (hash(x, y, 58) > 0.997 ? -15 : 0); return [k + 1, k, k - 2];
 }, 128), column = tex("porcelain column skirt", (u, v, x, y) => {
  const j = edge(u * 2, v * 8), groove = j < (lite ? 0.028 : 0.018) ? 48 : j < 0.045 ? 8 : 0, k = pix(u, v, x, y) + 10 + (hash(Math.floor(u * 2), Math.floor(v * 8), 31) - 0.5) * 9 - groove; return [k + 1, k + 0.5, k - 1];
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
 }, 64);
 // Eight 600 mm panels per repeat. The dining hall has broad staggered
 // lengths of sea green and powder blue with ivory between the two.
 const colours = [[232,229,218],[189,209,196],[150,192,193],[132,170,190]];
 const bands = [0,1,0,2,0,1,3,0];
 const acoustic = tex("acoustic panels", (u,v,x,y) => {
  const i = Math.floor(u*8), j = Math.floor(v*8);
  const rgb = colours[bands[(i+2*Math.floor(j/2)+(j%2))%8]];
  const joint = edge(u*8,v*8);
  const noise = (hash(x,y,87)-.5)*6 + (hash(i,j,18)-.5)*12;
  const tone = noise - (joint<.014 ? (lite ? 39 : 62) : joint<.05 ? 6 : 0);
  return [rgb[0]+tone,rgb[1]+tone,rgb[2]+tone];
 });
 return { coat, column, pavers, clay, rib, contact, acoustic, ceramic: tiles(!1), checker: tiles(!0) };
}
const foods = Object.freeze(["MASAKAN MALAYSIA", "WESTERN", "NOODLES", "CHICKEN RICE", "MIXED RICE"]);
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
  // Green, tangerine and plum backlit tiles. Draw the outline lettering and
  // bowl here, keeping the sign independent of network fonts and images.
  const tiles = ["#b3c643","#b7d146","#b6da4c","#b3df56","#ace460","#a9df5a","#a3db4f","#a1d94c",
   "#fca636","#fc9937","#fc9136","#fb882e","#f37d2c","#c1225d","#a61859","#821750"];
  rect(0,0,w,h,"#363038");
  for (let i=0;i<16;i++) for (let j=0;j<8;j++)
   rect(i*w/16+2,j*h/8+2,w/16-4,h/8-4,tiles[i]);
  const white = "#f6ffff", outline = "#1e2430";
  function word(s,x,y,size,width,stroke) {
   g.save();
   g.font = "900 "+size+"px Arial, sans-serif";
   g.translate(x,y);
   g.scale(width/g.measureText(s).width,1);
   g.lineJoin = "round";
   g.lineWidth = stroke;
   g.strokeStyle = outline;
   g.strokeText(s,0,0);
   g.fillStyle = white;
   g.fillText(s,0,0);
   g.restore();
  }
  word("YumYum",111,150,152,789,7);
  word("Cafeteria",98,211,56,322,5);
  g.strokeStyle = white;
  g.lineJoin = g.lineCap = "round";
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(0,h-3);
  g.lineTo(548,h-3);
  g.quadraticCurveTo(492,244,475,211);
  g.lineTo(799,211);
  g.quadraticCurveTo(787,241,724,h-3);
  g.lineTo(845,h-3);
  g.lineTo(845,212);
  g.bezierCurveTo(816,210,818,166,851,166);
  g.bezierCurveTo(881,166,886,210,857,212);
  g.lineTo(857,h-3);
  g.lineTo(903,h-3);
  g.lineTo(903,211);
  g.quadraticCurveTo(887,209,887,193);
  g.lineTo(887,167);
  for (let n=0;n<3;n++) {
   const x=887+n*14;
   g.bezierCurveTo(x,207,x+14,207,x+14,167);
  }
  g.lineTo(929,193);
  g.quadraticCurveTo(929,209,914,211);
  g.lineTo(914,h-3);
  g.lineTo(949,h-3);
  g.lineTo(949,166);
  g.lineTo(957,h-3);
  g.lineTo(w,h-3);
  g.stroke();
  for(const [cx,rx,ry] of [[639,77,48],[539,56,30],[737,56,30]]) {
   for(let i=0;i<3;i++){
    g.beginPath();
    const left=cx===737 ? .27 : 0, right=cx===539 ? .27 : 0;
    g.ellipse(cx,210,rx-i*11,ry-i*7,0,Math.PI+left,2*Math.PI-right);
    g.stroke();
   }
  }
 }), panel("brand", 998, 416, 508, 86, (w, h) => {
  rect(0, 0, w, h, "#f8f6de"), rect(0, 9, w, 61, "#079072"), rect(0, 77, w, 6, "#19a484"), text("TAR Mini Mart", w / 2, 40, 44, "#ffffff", 900, w - 48);
  for (let i = 0; i < 3; i++) ellipse(42 + i * 23, 40, 9, 9, "#b7dfd0");
 }), panel("welcome", 998, 508, 508, 86, (w, h) => {
  rect(0, 0, w, h, "#f8f6de"), rect(0, 9, w, 61, "#079072"), rect(0, 77, w, 6, "#19a484"), text("W E L C O M E", w / 2, 40, 32, "#ffffff", 800);
 }), panel("store", 998, 600, 508, 75, (w, h) => {
  rect(0, 0, w, h, "#126957"), text("CONVENIENCE STORE", w / 2, h * 0.52, 43, "#fffdf2", 800, w - 30);
 }), panel("miniMart", 1518, 416, 526, 121, (w, h) => {
  rect(0, 0, w, h, "#0e7e6b"), rect(0, 0, w, 6, "#f7f8f0"), rect(0, h - 6, w, 6, "#f7f8f0");
  ellipse(66, h * 0.5, 32, 32, "#ffffff"), ellipse(66, h * 0.5, 20, 20, "#d83324"), rect(55, h * 0.5 - 4, 22, 8, "#ffffff");
  text("TAR Mini Mart", 308, h * 0.51, 50, "#ffffff", 800, 386);
 }), panel("label", 1518, 544, 526, 130, (w, h) => {
  rect(0, 0, w, h, "#244d45"), text("YUM YUM", w * 0.5, h * 0.52, 64, "#f5ecd9", 800, w - 48);
 });
 // Reuse the small former waste-bin poster slot. Eight illustrated fronts
 // share the menu atlas, including in the standalone file.
 const packets = ["CILI","JAGUNG","PANDAN","SUSU","KOKO","MADU","KARI","GARAM"];
 const wraps = ["#c53523","#ea9523","#188163","#274783","#693523","#e1b55b","#d95d16","#187f98"];
 packets.forEach((flavour,i)=>panel("snack"+i,1392+(i%4)*77,1489+Math.floor(i/4)*154,72,148,(w,h)=>{
  gradient(w,h,[[0,wraps[i]],[.36,"#fff2cf"],[.68,wraps[i]],[1,wraps[i]]]);
  for(const y of [5,10,138,143])line(1,y,w-1,y,"#ffffff70",1.5);
  ellipse(36,48,33,21,wraps[i]);
  text(flavour,36,48,16,"#fffbe8",900,58);
  for(let j=0;j<4;j++){
   const cx=19+j*11,cy=96+12*Math.sin(j*2.1);
   ellipse(cx,cy+3,13,11,"#763718"); ellipse(cx,cy,12,10,"#f4bb61");
   line(cx-7,cy,cx+5,cy-4,"#ffdc92",3);
  }
  rect(12,124,48,3,"#fff1c0");
 }));
 // The five plaster lintels in the DSA hall and service photos have tall,
 // curved navy capitals. Draw their strokes in the shared atlas so they
 // also work offline, without a platform-specific display font.
 const letters = {
  A: "M0 10V4Q0 0 3 0Q6 0 6 4V10M0 5H6",
  C: "M6 1Q5 0 4 0C-1 0 -1 10 4 10Q5 10 6 9",
  D: "M0 0V10C8 10 8 0 0 0Z",
  E: "M6 1Q5 0 4 0C-1 0 -1 10 4 10Q5 10 6 9M.3 5H5",
  H: "M0 0V10M6 0V10M0 5H6", I: "M0 0V10",
  K: "M0 0V10M6 0L.3 5L6 10", L: "M0 0V10H6",
  M: "M0 10V0Q3 .8 3 4V10M3 4Q3 .8 6 0V10",
  N: "M0 10V0L6 10V0", O: "M3 0C7 0 7 10 3 10C-1 10 -1 0 3 0",
  R: "M0 10V0H2.4C7 0 7 5 2.4 5H.5L6 10",
  S: "M6 1C1 -2 -2 2 2.5 4.6C9 8 5 12 0 9",
  T: "M0 0H6M3 0V10", W: "M0 0V10Q3 9.2 3 6V0M3 6Q3 9.2 6 10V0",
  X: "M0 0C0 5 6 5 6 10M6 0C6 5 0 5 0 10",
  Y: "M0 0Q0 5 3 5Q6 5 6 0M3 5V10"
 };
 function lintel(name, w, h) {
  rect(0, 0, w, h, "#eeece5");
  if (!globalThis.Path2D) return text(name, w/2, h/2, 54, "#182638", 600, w-70);
  const advance = ch => ch === " " ? 5 : ch === "I" ? 3 : 8.3;
  const width = [...name].reduce((sum, ch) => sum + advance(ch), -2.3);
  const scale = Math.min(5.5, (w - 56) / width);
  g.save();
  g.translate((w - scale * width) / 2, 28);
  g.scale(scale, 4.3);
  g.strokeStyle = "#1b2937";
  g.lineWidth = 1.13;
  g.lineJoin = "round";
  for (const ch of name) {
   if (ch !== " ") g.stroke(new Path2D(letters[ch]));
   g.translate(advance(ch), 0);
  }
  g.restore();
 }
 // Original menu illustrations. The dishes/prices are the game's examples.
 function plate(x, y, r, seed) {
  const noodle = seed >= 6 && seed < 9;
  ellipse(x, y + 5, r, r * .84, "#4c333647");
  ellipse(x, y, r, r * .84, "#fffffe");
  ellipse(x, y, r * .89, r * .73, noodle ? "#ac5020" : "#e9e2d4");
  if (noodle) {
   for (let j = 0; j < 7; j++)
    ellipse(x + .3*r*Math.cos(j), y + .29*r*Math.sin(j), .41*r, .24*r, j%2 ? "#f3ad40" : "#fdcf65");
  } else {
   ellipse(x-r*.32, y, r*.46, r*.56, "#fffdf4");
   ellipse(x-r*.35, y+r*.13, r*.23, r*.21, "#ffc735");
  }
  const greens = ["#457a25", "#98b842", "#347c34"];
  const meat = ["#c8501a", "#a8341e", "#da932c", "#783d16"];
  for (let j = 0; j < 34; j++) {
   const a = hash(j, seed, 51) * 6.28, rad = hash(j, seed, 328);
   const dy = .46 * Math.sin(a) * rad;
   const color = dy > .1 || seed === 12 ? greens[j%3] : meat[(j+seed)%4];
   ellipse(x+r*(.26+.45*Math.cos(a)*rad), y+r*dy, r*(.05+.12*hash(j,seed,70)), r*.09, color);
  }
 }
 const menuItems = [
  [["Nasi Lemak", "RM 2.00"], ["Roti Canai", "RM 1.50"], ["Chicken Kebab", "RM 6.20"]],
  [["Chicken Chop", "RM 7.50"], ["Fish & Chips", "RM 8.00"], ["Pasta", "RM 6.50"]],
  [["Curry Noodle", "RM 6.00"], ["Wantan Mee", "RM 5.50"], ["Pan Mee", "RM 5.50"]],
  [["Chicken Rice", "RM 5.50"], ["Roasted", "RM 6.00"], ["Char Siew", "RM 6.00"]],
  [["Veg. Fried Rice", "RM 5.50"], ["Mixed Rice", "RM 6.00"], ["2 Veg + 1 Meat", "RM 6.50"]]
 ];
 for (let i = 0; i < foods.length; i++) {
  const x = 4 + i%3 * 681, y = 684 + Math.floor(i/3) * 400;
  panel("food" + i, x, y, 675, 99, (w,h) => lintel(foods[i], w, h));
  panel("menu" + i, x, y+105, 675, 277, (w,h) => {
   const base = ["#a33320", "#236261", "#b34428", "#aa3023", "#b42d51"][i];
   rect(0,0,w,h,"#fefbf0");
   for (let j = 0; j < 3; j++) {
    const cx = 112.5 + j * 225, [dish,price] = menuItems[i][j];
    rect(cx-109, 8, 218, 47, base);
    text(dish, cx, 33, 30, "#ffffff", 700, 204);
    plate(cx, 142, 90, 3*i + j);
    text(price, cx, 248, 33, base, 800, 195);
   }
  });
 }
 juiceArt({panel,rect,ellipse,line,text,g});
 panel("ivyWall", 4, 1489, 256, 256, (w, h) => {
  // Lush layered botanical climbing-ivy texture (reuses former unused ceilingGrid slot).
  gradient(w, h, [[0, "#1c381f"], [0.5, "#152c18"], [1, "#0f2213"]]);
  for (let v = 0; v < 14; v++) {
   const vx = 10 + v * 18 + (hash(v, 1, 73) - 0.5) * 6;
   line(vx, 0, vx + (hash(v, 2, 79) - 0.5) * 14, h, "#2d3b24", 2);
  }
  const greens = ["#1e4722", "#2b622b", "#3d7c33", "#559740", "#6bae4d"];
  for (let n = 0; n < 220; n++) {
   const lx = hash(n, 3, 211) * w, ly = hash(n, 4, 223) * h;
   const sz = 7 + hash(n, 5, 227) * 9, ang = hash(n, 6, 229) * 6.283;
   const c = greens[Math.floor(hash(n, 7, 233) * greens.length)];
   g.save(), g.translate(lx, ly), g.rotate(ang);
   g.fillStyle = "#0a170c66", g.beginPath(), g.ellipse(1.5, 2, sz, sz * 0.66, 0, 0, 6.283), g.fill();
   g.fillStyle = c, g.beginPath(), g.ellipse(0, 0, sz, sz * 0.64, 0, 0, 6.283), g.fill();
   g.strokeStyle = "#8bc86344", g.lineWidth = 1, g.beginPath(), g.moveTo(-sz * 0.7, 0), g.lineTo(sz * 0.7, 0), g.stroke();
   g.restore();
  }
 }), panel("bluePoster", 268, 1489, 88, 158, (w, h) => {
  gradient(w, h, [[0, "#edf6fb"], [0.45, "#a9d0ec"], [1, "#0f4e8e"]]);
  g.fillStyle = "#ffffff", g.beginPath(), g.moveTo(0, 68), g.lineTo(w, 34), g.lineTo(w, 54), g.lineTo(0, 88), g.closePath(), g.fill();
  g.fillStyle = "#174277", g.beginPath(), g.moveTo(0, 96), g.lineTo(w, 72), g.lineTo(w, h), g.lineTo(0, h), g.closePath(), g.fill();
  text("TAR UMT", w / 2, 22, 13, "#0c3566", 800, w - 12);
  rect(16, 136, w - 32, 3, "#89c5f4");
 }), panel("wallTv", 268, 1655, 88, 88, (w, h) => {
  gradient(w, h, [[0, "#101e34"], [0.6, "#1f3e6e"], [1, "#0a111d"]]);
  rect(6, 10, 44, 34, "#e6eef8"), rect(8, 12, 40, 20, "#3b82c4"), ellipse(28, 22, 11, 7, "#f4b942");
  rect(54, 10, 28, 16, "#cf3d47"), rect(54, 30, 28, 14, "#4aa996");
  rect(6, 52, 76, 12, "#d8e6f8"), rect(8, 55, 48, 6, "#1b365d"), rect(6, 70, 56, 8, "#8fbce6");
 }), panel("storeStickers", 4, 1753, 352, 118, (w, h) => {
  // Photo 1 crisp circular red/white convenience-store decals on bright cool glass (aspect-compensated radii).
  gradient(w, h, [[0, "#cfdbe0"], [0.5, "#d8e3e6"], [1, "#b8c7cc"]]);
  rect(0, 0, w, 4, "#9aa9ad");
  const cols = 5, cw = w / cols;
  for (let r = 0; r < 2; r++) for (let c = 0; c < cols; c++) {
   const cx = (c + 0.5) * cw, cy = r === 0 ? 31 : 86;
   const redCol = (c + r) % 2 ? "#d62828" : "#e64a19";
   ellipse(cx, cy, 27, 17, "#ffffff"), ellipse(cx, cy, 22, 14, redCol);
   ellipse(cx, cy, 13, 8.2, "#ffffff"), ellipse(cx, cy, 7.6, 4.8, redCol);
  }
 }), panel("lunchPoster", 365, 1489, 146, 234, (w,h) => {
  rect(0,0,w,h,"#f7f5e9");
  rect(8,8,w-16,5,"#823331");
  text("LOVE FOOD",w/2,39,23,"#1a3440",900,w-18);
  text("LESS WASTE",w/2,65,20,"#1a3440",800,w-18);
  ellipse(73,126,54,50,"#e7c560");
  plate(73,123,47,3);
  text("RETURN YOUR TRAY",w/2,195,14,"#166558",900,w-20);
  rect(19,213,108,4,"#de7554");
 }), panel("sorting", 365, 1732, 336, 304, (w, h) => {
  rect(0, 0, w, h, "#fffcec"), text("RETURN TRAYS", w * 0.5, 63, 34, "#216859", 900); for (let i = 0; i < 3; i++)
   ellipse(63 + 106 * i, 161, 42, 42, ["#2d8589", "#498252", "#d4832f"][i]), text(["1", "2", "3"][i], 63 + 106 * i, 163, 48, "#ffffff", 900);
  text("THANK YOU", w * 0.5, 246, 28, "#216859", 700);
 }), panel("safe", 713, 1489, 204, 302, (w, h) => {
  rect(0, 0, w, h, "#f0c312"), text("CAUTION", 102, 55, 29, "#382821", 900, 182), text("!", 102, 158, 97, "#372222", 900), text("WET FLOOR", 102, 244, 24, "#382821", 900);
 }), panel("dfm", 931, 1489, 448, 242, (w, h) => {
  rect(0, 0, w, h, "#263c4c"), text("D F M", 224, 115, 113, "#ffffff", 650, 402);
 }), panel("off", 1704, 1489, 336, 211, (w, h) => {
  gradient(w, h, [[0, "#18222c"], [0.49, "#2a3544"], [1, "#17252f"]]), grid(w, h, 6);
 }), panel("estates",720,1920,1290,118,(w,h)=>{
  rect(0,0,w,h,"#f4f3ea");
  for(const offset of [3,0]){
   const color=offset?"#a2a7ab":"#134987";
   text("FACILITIES MANAGEMENT",645+offset,59+offset,64,color,800,1200);
  }
 }), panel("yes",1330,1812,700,90,(w,h)=>{
  rect(0,0,w,h,"#056ac1");text("yes",106,42,74,"white",900);rect(210,18,3,54,"#94dbff");
  text("Yum Yum",456,46,42,"#eef7ff",700,420);
 }), panel("directions",1710,1710,323,90,(w,h)=>{
  rect(0,0,w,h,"#163d72");text("↑  Yum Yum",161,26,26,"white",700,290);
  text("← Rimba    Arena →",161,66,22,"#edf7ff",600,296);
 }); const map = g ? new T.CanvasTexture(canvas) : null;
 return map && (map.name = "Block L / original letterforms and panels", map.colorSpace = T.SRGBColorSpace, map.anisotropy = lite ? 2 : 8, map.needsUpdate = !0), { uv, map };
}
export { createArt, foods, wallMaps };
