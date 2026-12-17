const defs = {
 open: [0, 0, 512, 72, "OPEN LAB", "Makmal Terbuka"], training: [512, 0, 512, 72, "TRAINING ROOM", "Bilik Latihan"], discuss: [0, 72, 512, 72, "GROUP STUDY", "Bilik Perbincangan"],
 hall: [512, 72, 512, 72, "CITC", "Cyber Centre"], service: [0, 144, 512, 72, "INFORMATION", "Maklumat"], stairs: [512, 144, 512, 72, "\u2190  1   /   TRAINING ROOMS", "Bilik Latihan"],
 exit: [0, 216, 220, 72, "KELUAR"], upper: [220, 216, 292, 72, "LEVEL  1"], entry: [512, 216, 232, 72, "MASUK"], data: [0, 288, 512, 288], desktop: [512, 288, 512, 288], slides: [0, 576, 512, 288],
 slide: [512, 576, 512, 288], note: [0, 864, 512, 160], lettering: [512, 864, 512, 160]
};
function rectFor(key) { if (!defs[key]) throw Error("Unknown CITC art " + key); const [x, y, w, h] = defs[key]; return [(x + 1) / 1024, 1 - (y + h - 1) / 1024, (w - 2) / 1024, (h - 2) / 1024]; }
function citcAtlas(T, lite) {
 if (typeof document > "u") return null; const canvas = document.createElement("canvas"), q = lite ? 0.75 : 1; canvas.width = canvas.height = 1024 * q; const c = canvas.getContext("2d");
 c.scale(q, q); const rect = (x, y, w, h, color) => {
  c.fillStyle = color, c.fillRect(x, y, w, h);
 }, disk = (x, y, r, color) => {
  c.fillStyle = color, c.beginPath(), c.arc(x, y, r, 0, Math.PI * 2), c.fill();
 }, label = (s, x, y, h, col, w = 500, weight = 700, align = "center") => {
  c.font = weight + " " + h + "px Arial, sans-serif", c.textAlign = align, c.textBaseline = "middle", c.fillStyle = col, c.fillText(s, x, y, w);
 }, paper = "#f4f7f4", night = "#283238", orange = "#ef612d"; for (const [key, [x, y, w, h, str, sub]] of Object.entries(defs)) {
  if (c.save(), c.translate(x, y), c.beginPath(), c.rect(0, 0, w, h), c.clip(), str)
   rect(0, 0, w, h, key === "exit" ? "#138265" : night), key !== "exit" && rect(6, 7, 8, h - 14, orange), label(str, w / 2, sub ? 25 : 37, sub ? 36 : 41, paper, w - 42, 700), sub && label(sub, w / 2, 55, 19, "#ced5d2", w - 45, 500);
  else if (key === "note") {
   rect(0, 0, w, h, "#902e38"); for (let j = 0; j < 5; j++) {
    const u = 14 + j * 99, v = 10 + 10 * Math.sin(j * 3.2); rect(u, v, 87, 128, paper), rect(u + 6, v + 12, 66, 9, ["#ef7845", "#386173", "#8c5e39"][j % 3]);
    for (let m = 0; m < 9; m++) rect(u + 6, v + 30 + m * 9, 50 + 12 * Math.sin((m + 5) * j), 3, "#b1babb"); disk(u + 44, v + 7, 3.7, "#ac9a47");
   }
  } else if (key === "lettering") {
   c.scale(w / 176, h / 272), rect(0, 0, 176, 272, "#375f54"), rect(14, 14, 148, 2, "#b0ccac"), label("C I T C", 16, 39, 23, paper, 146, 700, "left"), label("people", 16, 74, 17, "#d2e4cd", 144, 400, "left"), label("& technology", 16, 94, 17, paper, 144, 700, "left");
   for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
    const colors = ["#9eba72", "#91beaa", "#b7c7aa", "#638b81"]; i + j > 1 && disk(27 + 30 * i, 122 + 28 * j, 4 + (i + 2 * j) % 8, colors[(2 * i + j) % 4]);
   }
  } else {
   const grad = c.createLinearGradient(0, 0, w, h);
   if (grad.addColorStop(0, "#164983"), grad.addColorStop(1, "#55a2b6"), rect(0, 0, w, h, grad), disk(370, 105, 124, "#327bb7"), disk(399, 146, 118, "#398cc1"), key === "desktop") {
    label("C I T C", 265, 136, 31, "#d7edfe"); for (let i = 0; i < 6; i++) rect(12, 12 + 37 * i, 15, 16, i % 2 ? "#e4f5fc" : "#aeddbb");
   } else {
    const xp = key === "slide" ? 0 : 40, yp = key === "slide" ? 0 : 21;
    if (rect(xp, yp, w - 2 * xp, h - 2 * yp, paper), rect(xp, yp, w - 2 * xp, 22, key === "data" ? "#2c8262" : "#265684"), key === "data") {
     for (let j = 0; j < 15; j++) {
      rect(46, 52 + j * 13, 414, 1, "#b3c4c7");
      for (let i = 0; i < 9; i++) { const u = 46 + i * 46; rect(u, 53, 1, 187, "#b3c4c7"), rect(u + 6, 55 + j * 13, 19 + 5 * Math.sin((i + 1) * j), 3, j % 6 ? "#c3d1d3" : "#859da2"); }
     }
     rect(173, 72, 257, 151, "#f4f8fa");
    }
    if (key === "slides") { rect(42, 50, 82, 219, "#c6d3df"); for (let j = 0; j < 4; j++) rect(50, 56 + j * 49, 65, 39, "#f9faf9"); }
    if (key === "slide") {
     label("Visualising data", 32, 60, 25, "#253746", 370, 700, "left"), label("01    /    COMPARING VALUES", 32, 89, 12, "#607c87", 335, 600, "left");
     for (let i = 0; i < 6; i++) rect(32, 126 + i * 15, 112 + 16 * Math.sin(i), 6, "#a4b8bc");
    }
    for (let j = 0; j < 7; j++) { const h2 = 37 + 43 * Math.sin(j * 1.8 + 1) + 8 * j; rect(192 + j * 32, 210 - h2, 20, h2, j === 4 ? orange : "#2c8987"); }
    rect(183, 211, 235, 2, "#495e66");
   }
   if (key !== "slide") { rect(0, 274, 512, 14, "#143963"); for (let j = 0; j < 9; j++) rect(10 + 17 * j, 277, 9, 8, "#9ac2db"); }
  }
  c.restore();
 }
 const t = new T.CanvasTexture(canvas); return t.name = "CITC \xB7 offline screens and signs", t.colorSpace = T.SRGBColorSpace, t.anisotropy = lite ? 2 : 4, t;
}
export { citcAtlas, rectFor };
