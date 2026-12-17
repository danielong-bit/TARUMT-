function paintStudy(c, id) {
 const n = id % 6, o = id * 5 % 7, ink = "#293f44", graphite = "#4c5b5f", silt = "#9d8775", paper = "#fbf8ef", colors = [["#c3714e", "#9bb5a3"], ["#63716c", "#d8ba89"], ["#496479", "#afbed2"], ["#a7a86e", "#636e74"], ["#a46456", "#c8b9a2"], ["#51646a", "#a7b859"]][n], rect = (x, y, w, h, col) => {
  c.fillStyle = col, c.fillRect(x, y, w, h);
 };
 function path(ps, col, w = 1, fill = !1) {
  c.beginPath(); for (const [i, p] of ps.entries()) i ? c.lineTo(...p) : c.moveTo(...p); fill ? (c.closePath(), c.fillStyle = col, c.fill()) : (c.lineWidth = w, c.strokeStyle = col, c.stroke());
 }
 const label = (word, x, y, s, col = graphite) => {
  c.fillStyle = col, c.textAlign = "left", c.textBaseline = "alphabetic", c.font = "600 " + s + "px sans-serif", c.fillText(word, x, y);
 }, plan = (x, y, w, h) => {
  c.save(), c.translate(x, y), c.scale(w / 82, h / 66), rect(0, 0, 82, 66, "#e6e7dd"); for (let i = 0; i < 6; i++) path([[4, 6 + i * 11], [78, 6 + i * 11]], "#faf7ee", 0.8);
  const span = 13 + n * 1.25; for (let i = 0; i < 3; i++) {
   const x2 = 5 + i * 24, z = 8 + (o + i) % 3 * 6;
   rect(x2, z, span, 30, "#fffef9"), rect(x2, z + 23, span, 7, colors[i % 2]), path([[x2 + span * 0.5, z], [x2, z], [x2, z + 30], [x2 + span, z + 30], [x2 + span, z + 4]], ink, 1.3), path([[x2, z + 11], [x2 + span * 0.76, z + 11]], silt, 1.2), path([[x2 + span * 0.34, z + 11], [x2 + span * 0.34, z + 19]], silt, 0.8), c.beginPath(), c.arc(x2 + 5, z + 18, 3, 0, Math.PI * 2), c.stroke();
  }
  path([[2, 56], [68, 56], [76, 60]], colors[1], 1.5); for (let j = 0; j < 4; j++) rect(4 + 3 * j, 62, 3, 1.2, j % 2 ? ink : paper); c.restore();
 }, view = (x, y, w, h) => {
  c.save(), c.translate(x, y), c.scale(w / 152, h / 95), rect(0, 0, 152, 95, paper), path([[4, 65], [91, 40], [144, 60], [63, 89]], "#d9ded6", 1, !0);
  const project = (u, v, z) => [9 + u + v, 63 + 0.38 * u - 0.28 * v - z], volume = (u, v, z, width, depth, height, k) => {
   const a = project(u, v, z), b = project(u + width, v, z), d = project(u + width, v + depth, z), e = project(u, v, z + height), f = project(u + width, v, z + height), g = project(u + width, v + depth, z + height), h2 = project(u, v + depth, z + height);
   if (path([a, b, f, e], colors[k], 1, !0), path([b, d, g, f], graphite, 1, !0), path([e, f, g, h2], k === 0 ? "#d4bda3" : "#abbdb4", 1, !0), path([a, b, d, g, h2, e, a], ink, 0.48), path([e, f, b], ink, 0.48), height > 5) for (let j = 2; j < depth - 1; j += 3.7) path([project(u + width, v + j, z + 1), project(u + width, v + j, z + height - 1)], paper, 0.66);
  }; for (let k = 0; k < 3; k++) {
   const v = 3 + k * 25, h2 = 6 + (k + n) % 3 * 5.5;
   volume(0, v, 0, 56, 19, 2.6, 1), volume(5 + k % 2 * 10, v + 2, 2.6, 25 + n * 2, 15, h2, 0), (k + n) % 2 === 0 && volume(8 + k % 2 * 10, v + 1, h2 + 4.5, 29 + n * 2, 17, 1.7, 1);
  }
  for (let j = 0; j < 7; j++) path([project(61, 3 + j * 11, 0), project(61, 3 + j * 11, 7)], silt, 0.83); c.restore();
 }, columns = (x, y, w) => {
  for (let k = 0; k < 3; k++) for (let j = 0; j < 4; j++) rect(x + k * w / 3, y + j * 2.9, w / 3 - 4 - (j * 5 + n + k) % 5 * 0.9, 0.86, "#909389");
 }; rect(0, 0, 320, 200, "#e4e2d8"); const titles = ["Shaded court", "Rain garden", "Market canopy", "Library steps", "Social porch", "Lantern roof"];
 rect(6, 6, 308, 187, paper), rect(6, 6, 53, 3, colors[0]), rect(60, 6, 30, 3, colors[1]), label("0" + (n + 1) + "  /  " + titles[n], 13, 23, 12, ink), label("STUDIO     04", 264, 22, 6), n % 2 ? (plan(13, 32, 101, 83), view(119, 32, 184, 93)) : (view(13, 32, 181, 92), plan(199, 32, 105, 84)), columns(n % 2 ? 13 : 197, 120, 106), columns(n % 2 ? 120 : 15, 127, 177);
 for (let k = 0; k < 3; k++) {
  const start = 13 + k * 99; rect(start, 148, 92, 24, k % 2 ? "#dfe6df" : "#ebe6dd"); for (let j = 0; j < 5; j++) {
   const t = 4 + (j * 3 + n + k) % 5 * 2.8; rect(start + 3 + j * 17, 169 - t, 16, t, colors[(j + k) % 2]); for (let f = 1; f < 5; f++) rect(start + 3 + j * 17 + f * 2.9, 170 - t, 1, t - 1, ink);
  }
  rect(start + 1, 169, 90, 1.2, graphite), columns(start, 177, 92);
 }
}
function paintStall(c, id) {
 const tone = ["#9d5138", "#49635c", "#af8e50", "#6c4533", "#4d6659", "#365b65", "#aa6a4b", "#795543"][id % 8], label = (text, x, y, s, ink) => {
  c.fillStyle = ink, c.font = "600 " + s + "px sans-serif", c.textAlign = "center", c.textBaseline = "middle", c.fillText(text, x, y);
 }, r = (x, y, w, h, col) => {
  c.fillStyle = col, c.fillRect(x, y, w, h);
 }, oval = (x, y, w, h, col) => {
  c.beginPath(), c.ellipse(x, y, w, h, 0, 0, Math.PI * 2), c.fillStyle = col, c.fill();
 }; r(0, 0, 320, 104, "#4d4b41"), r(4, 4, 312, 95, "#303e3d"), r(6, 8, 308, 5, "#cec6b0"); for (let k = 0; k < 3; k++) {
  const x = 57 + k * 103, meal = (id + k) % 4;
  if (r(x - 45, 16, 90, 72, "#efe6ce"), r(x - 45, 16, 90, 16, tone), label(["NASI", "MI", "TEH", "KUIH"][meal], x, 24, 10, "#fff9de"), oval(x, 60, 31, 19, "#c6c3ae"), oval(x, 58, 31, 19, "#f5f5e6"), oval(x, 58, 26, 15, tone), meal === 2)
   r(x - 12, 42, 24, 23, "#f0e9d3"), oval(x, 42, 12, 5, "#d8cab5"), oval(x, 42, 10, 4, "#793d23");
  else for (let i = 0; i < 15; i++) {
   const t = i * 2.391 + meal, u = i % 7 / 7; oval(x + Math.cos(t) * u * 21, 58 + Math.sin(t) * u * 10, 5.5 + meal, 2.7, ["#c9a359", "#d6903f", "#a75b30", "#698047", "#f0e4bc"][i % 5]);
  }
 }
 r(6, 91, 308, 4, "#877b6b");
}
export { paintStall, paintStudy };
