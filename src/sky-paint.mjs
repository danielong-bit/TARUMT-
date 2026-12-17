import { SKY } from "./sports-plan.mjs";
function skyPaint(material, lite = !1) {
 const width = lite ? 1024 : 1536, height = lite ? 1592 : 2416, W = 42.72, D = 67.94, paint = material("Sky Field \xB7 EPDM and artificial turf", 6525018, width, height, (g, w, h) => {
  const { PI, sin, cos } = Math, path = (r, fill, stroke2, weight = 0.043) => {
   g.beginPath(), g.moveTo(r, SKY.halfStraight), g.arc(0, SKY.halfStraight, r, 0, PI), g.lineTo(-r, -SKY.halfStraight), g.arc(0, -SKY.halfStraight, r, PI, PI * 2), g.closePath(), fill && (g.fillStyle = fill, g.fill()), stroke2 && (g.strokeStyle = stroke2, g.lineWidth = weight, g.stroke());
  }, rect = (x, z, w2, d2, ink) => {
   g.fillStyle = ink, g.fillRect(x - w2 / 2, z - d2 / 2, w2, d2);
  }, line = (x, z, u, v, ink, weight = 0.044) => {
   g.strokeStyle = ink, g.lineWidth = weight, g.beginPath(), g.moveTo(x, z), g.lineTo(u, v), g.stroke();
  }, stroke = (x, z, w2, d2, ink, t = 0.076) => {
   g.lineWidth = t, g.strokeStyle = ink, g.strokeRect(x - w2 / 2, z - d2 / 2, w2, d2);
  }; g.fillStyle = "#96a5a1", g.fillRect(0, 0, w, h), g.save(), g.translate(w / 2, h / 2), g.scale(w / W, h / D);
  const red = "#b02f29", ivory = "#fff6e3", green = "#457732", chalk = "#f5f4dc", yellow = "#edb23c", blue = "#71b5c3", inner = SKY.inner, outer = inner + SKY.lanes * SKY.laneWidth;
  path(outer + 0.17, "#726f63"), path(outer + 0.126, "#c9c1ab"), path(outer + 0.072, red), path(inner - 0.132, green), path(inner - 0.056, null, "#d1cbc0", 0.086); for (let j = 0; j < 8; j++)
   path(inner + 0.54 * (j + 0.5), null, j % 2 ? "#a72821" : "#b12f27", 0.519);
  for (let j = 0; j <= 8; j++) { const x = inner + 0.54 * j; path(x, null, ivory, 0.04); }
  for (const z of [-10.98, 10.98]) line(inner, z, outer, z, ivory, Math.abs(z) < 12 ? 0.075 : 0.051); for (let j = 0; j < 8; j++) {
   const x = inner + 0.54 * (j + 0.5), z = -9.4 + 1.53 * j;
   g.fillStyle = ivory, g.font = "bold 0.565px Arial, sans-serif", g.textAlign = "center", g.textBaseline = "middle", g.save(), g.scale(0.01, 0.01), g.font = "bold 59px Arial, sans-serif";
   for (const zz of [-10.46, 11.47]) g.fillText(String(j + 1), x * 100, zz * 100, 39);
   g.restore(), line(-x - 0.24, z, -x + 0.24, z, ivory, 0.053), rect(-x, z - 0.12, 0.103, 0.196, j % 2 ? yellow : blue); for (const k of [-8.3, -4.1, 3.3, 6.7])
    rect(x - 0.174, k, 0.123, 0.057, k > 0 ? yellow : blue), rect(x + 0.174, k, 0.123, 0.057, k > 0 ? yellow : blue);
   for (const zp of [-5.12, 5.12])
    line(-x - 0.168, zp - 0.102, -x, zp, blue, 0.048), line(-x, zp, -x + 0.168, zp - 0.102, blue, 0.048);
  }
  rect(0, 0, 25, 39.6, "#4b874c"); for (let k = 0; k < 12; k++) rect(0, (k - 5.5) * 3.3, 24.996, 3.304, k % 2 ? "#4a8035" : "#407833");
  stroke(0, 0, 24, 37.5, chalk, 0.082), line(-12, 0, 12, 0, chalk, 0.075);
  const circle = (x, z, r, a = 0, b = PI * 2, weight = 0.075) => { g.beginPath(), g.arc(x, z, r, a, b), g.lineWidth = weight, g.strokeStyle = chalk, g.stroke(); };
  circle(0, 0, 3.2), rect(0, 0, 0.132, 0.132, chalk); for (const s of [-1, 1]) {
   stroke(0, s * 15.83, 14.25, 5.84, chalk, 0.067), stroke(0, s * 17.765, 6.49, 1.97, chalk, 0.068), rect(0, s * 14.83, 0.131, 0.131, chalk); const a = -s * PI / 2;
   circle(0, s * 14.83, 3.2, a - 0.926, a + 0.926, 0.064); for (const j of [-1, 1]) { const b = Math.atan2(-s, -j); circle(12 * j, 18.75 * s, 0.361, b - PI / 4, b + PI / 4, 0.055); }
  }
  g.restore(); const img = g.getImageData(0, 0, w, h), d = img.data; let state = 8317; for (let i = 0; i < d.length; i += 4) {
   state = Math.imul(1664525, state) + 1013904223 >>> 0; const t = ((state >>> 24) / 255 - 0.5) * (d[i] > 190 ? 7 : 22); d[i] += t, d[i + 1] += t, d[i + 2] += t;
  }
  g.putImageData(img, 0, 0);
 }); return paint.map && (paint.map.repeat.set(1 / W, -1 / D), paint.map.offset.set(0.5, 0.5), paint.map.anisotropy = lite ? 2 : 8), paint;
}
export { skyPaint };
