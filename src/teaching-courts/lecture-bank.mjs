import { sides } from "./bay-kit.mjs";
const FLOOR = 0.124, REAR = -1.02, PITCH = 0.4, RISE = 0.116, HALF = 0.8, tile = "#e3ded1", steel = "#424748", ink = "#27292e", mid = (a, b) => (a + b) / 2;
function lectureDeck() {
 const d = [{ id: "front", a: 4.569, b: REAR, y: FLOOR, depth: 7.536 }];
 for (let i = 0; i < 6; i++) d.push({ id: "step-" + (i + 1), a: REAR - i * PITCH, b: REAR - (i + 1) * PITCH, y: FLOOR + (i + 1) * RISE, depth: HALF * 2 });
 return d.push({ id: "landing", a: d.at(-1).b, b: -4.44, y: d.at(-1).y, depth: 7.12 }), d;
}
function fixedChair(k, x, y, z, hue, open = !1) {
 k.repeated("Molded seat shell", ({ box, face }) => {
  const white = "#ffffff"; box(5e-3, 0.45, 0, 0.413, 0.049, 0.419, white);
  function band(x0, y0, w0, x1, y1, w1, cut = 0) {
   for (const side of cut ? sides : [1]) {
    const [lo0, hi0, lo1, hi1] = cut ? side > 0 ? [cut, w0, cut, w1] : [-w0, -cut, -w1, -cut] : [-w0, w0, -w1, w1], front = [[x0, y0, hi0], [x0, y0, lo0], [x1, y1, lo1], [x1, y1, hi1]], back = front.map(([a, b, c]) => [a - 0.024, b, c]);
    face(front, white, "paint", "scene", [0.78, 0.78, 1, 1]), face([...back].reverse(), white, "paint", "scene", [0.88, 0.88, 0.55, 0.55]);
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; face([front[i], back[i], back[j], front[j]], white, "paint", "scene", i === 2 ? 1.16 : 0.71); }
   }
  }
  band(-0.182, 0.451, 0.182, -0.198, 0.547, 0.205), band(-0.198, 0.547, 0.205, -0.204, 0.604, 0.208, 0.139), band(-0.204, 0.604, 0.208, -0.241, 0.809, 0.214), band(-0.241, 0.809, 0.214, -0.248, 0.855, 0.166);
 }, x, y, z, 0, 1, hue), k.repeated(open ? "Writing ledge down" : "Writing ledge folded", ({ box }) => {
  box(0, 0.025, 0, 0.167, 0.043, 0.216, steel), box(0, 0.224, 0, 0.074, 0.373, 0.083, ink), box(0.014, 0.397, 0.214, 0.076, 0.075, 0.108, ink), box(0.035, 0.53, 0.235, 0.055, 0.28, 0.052, steel), box(0.01, 0.665, 0.234, 0.38, 0.037, 0.057, ink), open ? box(0.145, 0.704, 0.079, 0.324, 0.038, 0.327, ink) : box(0.141, 0.53, 0.245, 0.312, 0.263, 0.038, ink), k.lite || box(0.184, 0.668, 0.233, 0.05, 0.038, 0.051, "#b3b4ac");
 }, x, y, z);
}
function installLectureBank(k, api, palette) {
 const [ox, oz] = k.origin, deck = lectureDeck(), support = (id, x, z, w, d, y, priority = 22) => api.support({ id: "dk2-" + id, x: ox + x, z: oz + z, w, d, y, priority, gradeAnchor: k.origin });
 for (const s of sides) support(s < 0 ? "north" : "south", 2.52, s * 3.938, 2.087, 0.72, 0.1305, 24);
 function slab(a, b, z, depth, y) {
  const x = mid(a, b), bottom = 0.113; k.box(x, mid(y, bottom), z, a - b, y - bottom, depth, "#bebab0", "stone"), k.plane("U", x, y + 1e-3, z, a - b, depth, tile, "tile");
 }
 for (const row of deck) {
  const { id, a, b, y, depth } = row;
  support(id, mid(a, b), 0, a - b, depth, y), id !== "front" && (slab(a, b, 0, depth, y), id !== "landing" && (k.plane("U", a - 0.024, y + 4e-3, 0, 0.034, depth - 0.028, "#6b7171", "metal"), k.plane("E", a + 1e-3, y - 0.018, 0, depth - 0.028, 0.032, "#948f81", "stone")));
 }
 for (const side of sides) {
  const cz = side * 1.935; k.block(0.79, cz, 1.448, 2.27), k.block(mid(REAR, deck.at(-1).a), cz, REAR - deck.at(-1).a, 2.27); for (let row = 0; row < 5; row++) {
   const rear = row - 2, at = rear < 0 ? null : deck[rear * 2 + 2], x = at ? at.a : 1.19 - row * 0.79, y = at ? at.y : FLOOR;
   at && slab(at.a + PITCH, at.b, side * 2.18, 2.76, y), k.contact(x, cz, 0.827, 2.36, y + 5e-3), k.box(x, y + 0.373, cz, 0.078, 0.061, 2.173, steel); for (let j = 0; j < 4; j++) {
    const z = side * (1.09 + 0.552 * j), note = side > 0 && row === 1 && j === 0; fixedChair(
     k, x, y, z, palette[(j + row * 5 + (side > 0 ? 2 : 1) + (row % 3 === 0 ? 3 : 1)) % palette.length], note || (row * 4 + j + (side > 0 ? 3 : 0)) % 7 === 0
    ), note && k.box(x + 0.149, y + 0.736, z + 0.079, 0.215, 0.022, 0.164, "#e2dac2", "paint", "after", -0.12);
   }
  }
 }
 if (k.box(0.542, 4.868, 0, 0.817, 0.297, 3.216, "#687376"), k.box(0.53, 4.522, 0, 0.05, 0.401, 0.053, steel), k.box(0.53, 4.286, 0, 0.292, 0.129, 0.352, "#ebece6"), k.box(0.685, 4.286, 0.086, 0.04, 0.085, 0.091, "#31393a"), !k.lite) for (let i = 0; i < 5; i++) k.plane("W", 0.381, 4.285, -0.087 + i * 0.043, 0.017, 0.082, "#696e69");
}
export { fixedChair, installLectureBank, lectureDeck };
