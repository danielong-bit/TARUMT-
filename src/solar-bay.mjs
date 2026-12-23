// One rack in roof-local coordinates. The caller supplies its existing box
// batch so the rails and modules share both draw calls and the roof datum.
export function solarBay(put, x, deck, z, width, depth, pitch, lite, slope = 0) {
 const sin = Math.sin(pitch), cos = Math.cos(pitch);
 const rise = sin - cos * Math.tan(slope);
 const y = deck + .135 + Math.abs(rise) * depth / 2;
 const frame = "#93a4af";
 for (const side of [-1, 1]) {
  const foot = side * depth * .37;
  const bottom = deck - foot * cos * Math.tan(slope) - .025;
  const top = y - foot * sin;
  put(x, (bottom + top) / 2, z + foot * cos, width - .23, top - bottom, .085, frame);
  const edge = side * depth / 2;
  put(x, y - edge * sin, z + edge * cos, width, .105, .056, frame, pitch);
 }
 put(x, y, z, width, .08, depth, "#1e3a5f", pitch);
 const count = Math.max(2, Math.round(width / (lite ? 2.8 : 1.45)));
 for (let i = 0; i <= count; i++) {
  put(x + width * (i / count - .5), y + .045 * cos, z + .045 * sin,
   .045, .037, depth, "#a1a7ac", pitch);
 }
}

// Teaching-court metals are batched as oriented faces instead of instances.
export function teachingPanel(k) {
 return (x, y, z, w, h, d, tint, pitch = 0) => {
  const c = Math.cos(pitch), s = Math.sin(pitch);
  k.oriented(x, y, z, [w, 0, 0], [0, h*c, h*s], [0, -d*s, d*c], tint, "metal");
 };
}

// Project a module beyond the eave on outriggers anchored into the roof.
// Keep the glazing below clear of new posts and leave the inner courts open.
export function solarEave(put, width, edge, top, side, lite) {
 const depth = 2.68, span = (width - .48) / 2;
 for (const bank of [-1, 1]) {
  const x = bank * (span + .48) / 2;
  for (const i of [-1, 0, 1])
   put(x + i * (span/2 - .24), top + .04, side * edge, .112, .13, depth, "#93a4af");
  solarBay(put, x, top + .105, side * edge, span, depth, side * .104, lite);
 }
}
