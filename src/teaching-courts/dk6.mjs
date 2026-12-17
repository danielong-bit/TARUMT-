import { sides } from "./bay-kit.mjs";
import { fixedChair } from "./lecture-bank.mjs";
import { fitDk6 } from "./dk6-fitout.mjs";
const floor = 0.124, first = -0.92, pitch = 0.654, rise = 0.128, half = 2.196, wall = 0.17, rows = ["#ca3f49", "#ff953b", "#f5dd35", "#19aa84", "#516cb3", "#9185ad"], mid = (a, b) => (a + b) * 0.5;
function envelope(k, { hw, hd, h, u, brick, blue }, ix, iz) {
 for (const s of sides)
  k.solid(s * (hw - wall * 0.5), h * 0.5, 0, wall, h, hd * 2, brick, "brick"), k.box(s * (hw + 9e-3), 0.286, 0, 0.035, 0.49, hd * 2 + 0.079, blue);
 function span(a, b, s) { k.solid(mid(a, b), h * 0.5, s * (hd - wall * 0.5), b - a, h, wall, brick, "brick"), k.box(mid(a, b), 0.286, s * (hd + 0.014), b - a, 0.49, 0.051, blue); }
 span(-ix, ix, -1), span(-ix, u - 0.94, 1), span(u + 0.94, ix, 1), k.box(u, mid(h, 2.64), hd - wall * 0.5, 0.94 * 2, h - 2.64, wall, brick, "brick"); const frame = "#626e78";
 k.box(u, 2.64 - 0.048, hd - wall * 0.5, 0.94 * 2, 0.096, 0.254, frame); for (const s of sides) {
  const x = u + s * 0.9089999999999999, z = hd + 0.416; k.box(x, 1.369, hd - wall * 0.5, 0.062, 2.488, 0.251, frame), k.box(x, 1.349, z, 0.038, 2.374, 0.818, "#474044", "glass");
  for (const t of sides)
   k.box(x, 1.349, z + t * 0.427, 0.064, 2.405, 0.041, frame), k.box(x, 1.349 + t * 1.185, z, 0.064, 0.047, 0.879, frame);
  k.box(x, 1.422, z, 0.043, 0.201, 0.811, "#857978", "glass"), k.box(x - s * 0.072, 1.267, z + 0.314, 0.034, 0.582, 0.039, "#c3c5be", "metal");
  for (const t of sides) k.box(x - s * 0.043, 1.267 + t * 0.268, z + 0.314, 0.062, 0.024, 0.034, frame);
 }
 k.sign("N", u, 2.764, iz - 0.058, 0.75, 0.192, "KELUAR", "#eaf7eb", "#368578");
}
function rake(k, api, { u, hd }, ix, iz) {
 const [ox, oz] = k.origin;
 function foot(id, x, z, w, d, y) { api.support({ id: "dk6-" + id, x: ox + x, z: oz + z, w, d, y, priority: 24 + y, gradeAnchor: k.origin }); }
 const end = hd + 0.8645, begin = hd - 0.0465; k.box(u, 0.073, mid(iz, begin), 1.88, 0.115, begin - iz, "#aaa79b", "stone"), foot("sill", u, mid(iz, end), 1.84, end - iz, 0.1305);
 function deck(a, b, z, d, y, id) {
  const x = mid(a, b), bottom = 0.013;
  k.box(x, mid(bottom, y), z, b - a, y - bottom, d, "#bcb8ae", "stone"), k.plane("U", x, y + 1e-3, z, b - a, d, "#dedad2", "tile"), id && foot(id, x, z, b - a, d, y);
 }
 const start = first + 0.5 * pitch, back = start + (rows.length - 1) * pitch; deck(-ix, start, 0, iz * 2, floor, "front"), deck(back, ix, 0, iz * 2, floor + 2 * (rows.length - 1) * rise, "landing");
 for (const s of sides) {
  const z = s * mid(half, iz), d = iz - half, aisle = s < 0 ? "north" : "south"; for (let i = 0; i < 2 * (rows.length - 1); i++) {
   const a = start + i * pitch / 2, y = floor + (i + 1) * rise;
   deck(a, a + 0.5 * pitch, z, d, y, aisle + "-" + (i + 1)), k.plane("U", a + 0.023, y + 3e-3, z, 0.033, d - 0.017, "#555962", "metal"), k.plane("W", a - 2e-3, y - 0.015, z, d - 0.017, 0.028, "#808083", "metal");
  }
 }
 const front = first - pitch * 0.5; k.block(mid(front, back), 0, back - front, 2 * half);
 const turned = { lite: k.lite, repeated: (key, make, x, y, z, yaw = 0, s = 1, ink = null) => k.repeated(key, make, x, y, z, Math.PI + yaw, s, ink) }; rows.forEach((hue, i) => {
  const x = first + i * pitch, y = floor + 2 * i * rise;
  i && deck(x - 0.5 * pitch, x + 0.5 * pitch, 0, 2 * half, y), k.contact(x, 0, 0.605, 2 * half - 0.014, y + 5e-3), k.box(x, y + 0.373, 0, 0.077, 0.06, 2 * half - 0.19, "#282a32");
  for (let j = 0; j < 8; j++) {
   const z = (j - 3.5) * 0.544, open = (j + 2 * i) % 5 === 1 || i === 1 && j === 4;
   fixedChair(turned, x, y, z, i === 1 && (j === 3 || j === 4) ? rows[0] : hue, open), i === 1 && j === 4 && (k.box(x - 0.146, y + 0.729, z - 0.07, 0.193, 9e-3, 0.146, "#ede4ca", "paint", "after", -0.09), k.box(x - 0.129, y + 0.739, z - 0.066, 0.103, 9e-3, 0.012, "#284477", "paint", "after", 0.28));
  }
 });
}
function installDk6(k, api, shell) {
 const ix = shell.hw - wall, iz = shell.hd - wall, [x, z] = k.origin; return envelope(k, shell, ix, iz), rake(k, api, shell, ix, iz), fitDk6(k, ix, iz, shell.u, floor), {
  id: "teaching-dk6", displayName: "DK 6 \xB7 2023 interpretation", status: "photo-interior", referencePeriod: "2017 and 2023 teaching photographs; compressed geometry, route inferred",
  bounds: [x - ix, z - iz, x + ix, z + iz]
 };
}
export { installDk6 };
