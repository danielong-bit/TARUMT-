import { solarEave, teachingPanel } from "../solar-bay.mjs";
import { TEACHING_WING_SITES, WING_ROOF, BRIDGE_SLAB } from './teaching-wing-plan.mjs';
import { sides } from "./bay-kit.mjs";
import { aircon, ceilingLamp, stoneTable, notices, grove, vine, fallen } from "./fixtures.mjs";
import { installLabs } from "./laboratories.mjs";
import { d108Bay } from "./d108.mjs";
const lime = "#f1ebde", roof = "#d9d7cf", light = "#f6efe4", shade = "#a39f95", brick = "#ffede2", cooler = "#dae2df", dark = "#3f514f", basin = "#b6ad95", white = "#f5f4eb";
function closedBay(k, s, t, w) {
 const { solid, box, plane } = k, a = t > 0 ? "N" : "S", b = t > 0 ? "S" : "N", len = w - 1.86, x = s * (w + 1.86) / 2;
 solid(x, 1.712, t * 8.573, len, 3.414, 6.78, lime, "stone"), plane(b, x, 1.676, t * 11.971, len, 3.334, brick, "brick"), plane(s > 0 ? "E" : "W", s * (w + 6e-3), 1.676, t * 8.572, 6.78, 3.395, brick, "brick");
 for (let i = 0; i < 3; i++) {
  const u = s * (2.05 + len * (i + 0.5) / 3); plane(a, u, 2.264, t * 5.166, 3.117, 0.482, dark, "metal", "scene", [0.43, 0.51, 1.52, 1.13]);
  for (const j of [-1, 0, 1]) box(u + j * 0.798, 2.264, t * 5.137, 0.028, 0.489, 0.024, roof);
  box(u, 2.659, t * 5.029, 3.258, 0.057, 0.421, lime), plane(b, u, 1.881, t * 11.985, 2.579, 1.129, "#4d645f", "metal", "scene", [0.48, 0.71, 1.19, 1.45]);
  for (const j of [-1, 0, 1]) box(u + j * 0.638, 1.88, t * 12.01, 0.036, 1.122, 0.049, cooler); box(u, 1.304, t * 12.075, 2.809, 0.138, 0.254, lime, "stone");
 }
 const x0 = s * 4.068; box(x0, 1.27, t * 5.041, 1.523, 2.35, 0.138, "#5b5443"), plane(a, x0, 1.34, t * 4.963, 1.338, 2.155, "#736550"); for (const j of sides)
  plane(a, x0 + j * 0.346, 1.931, t * 4.958, 0.544, 0.566, dark, "metal"), box(x0 + j * 0.064, 1.186, t * 4.915, 0.044, 0.177, 0.067, roof, "metal");
 box(x0, 1.292, t * 4.932, 0.041, 2.231, 0.039, "#554c42"), k.block(x0, t * 5.034, 1.581, 0.199), notices(k, a, s * 7.349, 1.418, t * 5.154, 2.181, 1.039, "TAR UMT");
}
function handrail(k, x, z, w, y) {
 k.box(x, y + 0.496, z, w, 0.906, 0.153, brick, "brick"), k.box(x, y + 0.982, z, w + 0.044, 0.061, 0.229, lime), k.box(x, y + 0.104, z, w, 0.129, 0.186, "#ae8e77");
}
function galleries(k, t, w, letter, bim = null) {
 const { plane, box, solid, block } = k, inner = t > 0 ? "N" : "S", outer = t > 0 ? "S" : "N", depth = 9.451; for (const y of [3.469, 6.623, 9.781])
  box(0, y, t * 7.544, 2 * w + 0.36, 0.203, depth, roof, "stone"), box(0, y + 4e-3, t * 2.831, 2 * w + 0.391, 0.246, 0.148, "#e5ded0"), box(0, y - 7e-3, t * 12.268, 2 * w + 0.377, 0.249, 0.129, light);
 box(0, 10.018, t * 7.542, 2 * w + 0.61, 0.38, 9.673, lime, "stone"), box(0, 10.253, t * WING_ROOF.z, 2 * w + WING_ROOF.overhang, 0.104, WING_ROOF.depth, "#babbb4", "metal"), box(0, 10.364, t * 7.559, 2 * w - 0.217, 0.109, 9.118, "#acab9f");
 // Outer classroom windows only, above the last gallery slab.
 solarEave(teachingPanel(k), 2*w - .96, WING_ROOF.z + WING_ROOF.depth/2, 10.4185, t, k.lite);
 for (const x of [-(w - 0.524), -9.303, -5.616, -2.357, 2.357, 5.616, 9.303, w - 0.524])
  solid(x, 4.978, t * 3.164, 0.226, 9.691, 0.251, light, "stone"), box(x, 0.337, t * 3.164, 0.279, 0.476, 0.306, "#b9b7ae"), k.contact(x, t * 3.164, 1.302, 1.26, 0.121);
 for (const level of [0, 1]) {
  const y = 3.569 + 3.154 * level, open = !!bim && level === 0;
  open || box(0, y + 1.473, t * 8.621, 2 * w, 2.944, 6.687, "#d9dfd3", "stone"), plane(outer, 0, y + 1.468, t * 11.981, 2 * w, 2.956, brick, "brick"), open ? bim.splitRail(handrail, w - 0.473, y) : handrail(k, 0, t * 3.072, w * 2 - 0.946, y);
  for (const side of sides) {
   const sideDirection = side > 0 ? "E" : "W";
   plane(sideDirection, side * (w + 7e-3), y + 1.466, t * 8.625, 6.694, 2.945, brick, "brick"), box(side * (w - 0.547), y + 0.497, t * 4.176, 0.184, 0.897, 2.151, brick, "brick"), box(side * (w - 0.547), y + 0.973, t * 4.174, 0.233, 0.066, 2.176, lime);
   for (let j = 0; j < 2; j++) {
    const z = t * (6.582 + j * 3.461);
    plane(sideDirection, side * (w + 0.036), y + 1.638, z, 2.062, 1.204, "#455452", "metal", "scene", [0.59, 0.62, 1.33, 1.53]), box(side * (w + 0.222), y + 2.348, z, 0.629, 0.097, 2.568, white, "stone"), box(side * (w + 0.066), y + 1.655, z, 0.036, 1.232, 0.071, "#c4c6bc"), box(side * (w + 0.118), y + 1.014, z, 0.269, 0.086, 2.221, "#e4dbd1");
   }
  }
  const count = 8, pitch = (2 * w - 0.87) / count; for (let j = 0; j < count; j++) {
   const x = pitch * (j - 0.5 * (count - 1)), ink = j % 3 === 1 ? "#425852" : j % 4 ? "#425354" : "#546967"; if (!open) {
    plane(inner, x, y + 1.661, t * 5.254, pitch - 0.164, 1.415, ink, "metal", "scene", [0.41, 0.56, 1.38, 1.14]);
    for (const u of [-0.31, 0, 0.31]) box(x + pitch * u, y + 1.657, t * 5.221, 0.034, 1.423, 0.042, shade);
    box(x, y + 1.916, t * 5.229, pitch - 0.166, 0.044, 0.023, "#c4c6bc"), box(x, y + 2.515, t * 5.075, pitch - 0.141, 0.067, 0.333, "#e8e6da");
   }
   plane(outer, x, y + 1.652, t * 12.007, pitch - 0.514, 1.286, ink, "metal", "scene", [0.412, 0.63, 1.44, 1.79]), box(x, y + 1.621, t * 12.022, 0.068, 1.263, 0.061, light), box(x, y + 2.435, t * 12.236, pitch - 0.27, 0.097, 0.646, lime), box(x, y + 0.934, t * 12.039, pitch - 0.257, 0.096, 0.267, roof);
  }
 }
 for (const s of sides) {
  const x = s * (w - 0.317), z = t * 11.736; box(x + 0.099 * s, 5.018, z, 0.591, 9.894, 0.665, "#f1dfd1", "brick"), box(x - 0.54 * s, 4.914, t * 12.285, 0.079, 9.719, 0.083, "#989e9c");
  for (const y of [1.068, 3.356, 6.523, 9.593]) box(x - 0.54 * s, y, t * 12.289, 0.141, 0.068, 0.145, "#797d7a"); for (const y of [3.867, 6.983]) aircon(k, s * 7.66, y, t * 12.341, t, 1.01);
  aircon(k, s * 10.71, 2.848, t * 4.792, -t, 0.842), box(s * 10.71, 2.561, t * 4.729, 0.066, 0.477, 0.042, "#64706b"), box(s * 11.723, 2.338, t * 4.732, 2.076, 0.044, 0.036, "#a2a49d"), ceilingLamp(k, s * 7.794, 3.289, t * 4.016, 1.044, 0.362);
 }
 for (const i of [-12.77, -5.119, 2.811, 7.972])
  Math.abs(i) < w - 1 && vine(k, i, 6.61, t * 2.771, 1.4 + k.rand() * 2.565, inner);
 box(0, 3.261, t * 11.823, 3.971, 0.343, 0.553, "#d8d7cd"), box(0, 3.041, t * 11.921, 2.841, 0.52, 0.188, "#374946"), k.sign(outer, 0, 3.023, t * 12.025, 2.424, 0.378, "BLOCK " + letter, "#f9f8ed", null);
 for (const x of [-1.714, 1.714])
  box(x, 1.527, t * 11.868, 0.153, 2.993, 0.403, white, "stone"), block(x, t * 11.868, 0.158, 0.411);
}
function bridge(k, w, letter) {
 const { box, plane } = k; box(0, 0.051, 0, 2 * w, 0.132, 6.04, "#c4beb3", "stone"), plane("U", 0, 0.119, 0, 2 * w, 6.033, "#d0c9b6", "tile"), plane("U", 0, 0.12, 0, 2 * w, 2.803, "#e4dfd3", "tile");
 for (const t of sides) {
  box(0, 0.052, t * 8.376, 2 * w, 0.127, 10.806, "#bbb3aa", "stone"), plane("U", 0, 0.119, t * 8.376, 2 * w, 10.754, "#d2cbbd", "tile"), plane("U", 0, 0.121, t * 7.149, 3.564, 12.822, "#dbd4c4", "tile");
  for (const y of [3.46, 6.63, 9.798])
   box(0, y, t * BRIDGE_SLAB.z, BRIDGE_SLAB.width, 0.312, BRIDGE_SLAB.halfDepth, white, "stone"), box(t * 4.101, y + 0.062, 0, 0.246, 0.427, 5.872, roof);
  for (const x of [-3.663, 3.663])
   box(x, 6.529, t * 2.37, 0.19, 6.395, 0.236, white), box(x, 6.519, t * 0.99, 0.152, 6.386, 0.218, white);
  for (const y of [3.673, 6.821])
   box(t * 3.813, y + 0.512, 0, 0.197, 0.952, 5.651, brick, "brick"), box(t * 3.817, y + 1.017, 0, 0.249, 0.073, 5.673, lime);
  const n = t > 0 ? "E" : "W";
  box(t * 4.201, 3.506, 0, 0.124, 0.491, 3.211, "#304f4b"), k.sign(n, t * 4.271, 3.519, 0, 2.569, 0.402, "BLOCK " + letter, "#fbf9f1", null), ceilingLamp(k, t * 2.573, 3.233, 0.116, 0.633, 0.523);
 }
 for (const [a, b, c] of [[-1, -1, "#9f5452"], [1, 1, "#697e4f"]]) {
  const x = (w - 2.71) * a, z = 3.257 * b, shifted = { ...k, repeated: (key, fn, x2, y, z2, ...rest) => k.repeated(key, fn, x2, y + 0.055, z2, ...rest), contact: (x2, z2, w2, d) => k.contact(x2, z2, w2, d, 0.179) };
  stoneTable(shifted, x, z, c);
 }
 for (const s of sides) {
  const x = (w - 2.8) * s, z = -3.209 * s; k.solid(x, 0.324, z, 1.94, 0.436, 0.796, basin, "stone"), plane("U", x, 0.544, z, 1.815, 0.681, "#6b513c");
  for (const dx of [-0.546, 0, 0.546]) grove(k, x + dx, 0.552, z, 0.506, "scene", 1.156); k.contact(x, z, 2.861, 1.898, 0.123), fallen(k, x, 0.13, z * 0.592, 1.353, 8);
 }
}
function wing(kit, at, w, letter, api) {
 const k = kit.district("Block " + letter + " \xB7 Teaching court", at, letter === "C" ? 616035 : 616048), bim = letter === "D" && api?.d108 === !0 && typeof api.support == "function" ? d108Bay(kit, k, api) : null;
 bridge(bim?.lower ?? k, w, letter); for (const t of sides) {
  const upper = t > 0 ? bim : null; galleries(k, t, w, letter, upper); for (const s of sides) (letter === "D" || s === -1 && t === -1) && closedBay(upper?.lower ?? k, s, t, w);
 }
 return letter === "C" && installLabs(k), bim && bim.build(), k.finish(), bim?.zones ?? [];
}
function installTeachingWings(kit, map, api) { let zones; for(const {letter,diagram,halfWidth} of TEACHING_WING_SITES) zones=wing(kit,map(...diagram),halfWidth,letter,letter==="D"?api:undefined); return zones; }
export { installTeachingWings };
