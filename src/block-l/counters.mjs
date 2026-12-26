import { juiceKiosk } from "./juice.mjs";
import { MART, miniMart } from "./mini-mart.mjs";
import { H } from "./kit.mjs";
const pale = 15591903, steel = 11778487, black = 2435116;
function frame(k, X, Z, a) {
 const c = Math.cos(a), s = Math.sin(a), point = (u, v) => [X + c * u + s * v, Z - s * u + c * v];
 function box(u, y, v, w, h, d, col, style = "paint") { const [x, z] = point(u, v); k.box(x, y, z, w, h, d, col, style, a); }
 function shape(kind, u, y, v, w, h, d, col, style = "paint", rx = 0) { const [x, z] = point(u, v); k.piece(kind, x, y, z, w, h, d, col, style, a, rx); }
 function sign(name, u, y, v, w, h, kind = "poster", col = 16777215) { const [x, z] = point(u, v); k.artFace(name, x, y, z, w, h, a, kind, col); }
 function solid(u, v, w, d) { k.solid(...point(u, v), w, d, a); }
 return { point, box, shape, sign, solid };
}
// Render in counter-local coordinates. All display work stays within the
// existing solid, including the 0.42-deep stainless tray rail.
function stall(k, id, X, Z, w, yaw) {
 const fixture = frame(k, X, Z, yaw);
 const { box, shape, sign, solid } = fixture;
 const chicken = id === 3, mixed = id === 4;
 const finish = [0xd2ddd4, 0xe7dfce, 0xf5eee0, 0xee8d4e, 0xe9e3d4][id];
 k.counts.stalls++;
 k.set("salon");
 solid(0, -.493, w, 1.85);
 box(0, 1.58, -1.34, w, 3.16, .121, finish, "coat");
 for (const side of [-1,1]) {
  box(side*(w/2-.073), 1.59, -.615, .15, 3.18, 1.37, pale, "coat");
  box(side*(w/2-.074), 1.59, .068, .136, 3.18, .114, pale, "coat");
 }
 box(0, 2.844, -.211, w, .682, .595, pale, "coat");
 sign("food"+id, 0, 2.844, .091, w-.275, .682);
 box(0, 2.49, .065, w-.27, .029, .056, steel, "metal");

 // As in the DSA stall view, Chicken Rice has a small screen above
 // the left display. Mixed Rice has a much longer illuminated row.
 const menuWidth = [1.46,1.44,1.13,.96,2.44][id];
 const offset = [0,.22,-.31,-.5,-.045][id];
 const height = mixed ? .565 : chicken ? .39 : .46;
 const mid = 2.411 - height/2;
 box(offset, mid, -.215, menuWidth+.05, height+.048, .094, black, "metal");
 for (const side of [-1,1])
  box(offset+side*menuWidth*.32, 2.47, -.231, .027, .118, .04, black, "metal");
 if (mixed) {
  for (const side of [-1,1])
   box(offset+side*menuWidth/6, mid, -.156, .023, height+.02, .031, black, "metal");
 }
 k.set("present");
 sign("menu"+id, offset, mid, -.161, menuWidth, height, "screen");
 box(0, 2.424, -.68, w-.426, .034, .146, 0xfff1d7, "lamp");

 k.set("salon");
 box(0, .433, -.093, w, .866, .327, 0xe5e4de, "column");
 box(0, .893, .004, w, .097, .5, 0x201f21, "poly");
 if (mixed) box(0, .934, .012, w-.224, .076, .525, steel, "metal");
 for (let i=0;i<4;i++) box(0, .724, .116+i*.094, w-.214, .028, .028, steel, "metal");
 for (const side of [-1,1]) box(side*w*.334, .648, .235, .046, .126, .316, iron, "metal");
 const trays = chicken ? [-.65,.03,.66] : mixed ? [-.73] : id === 2 ? [] : [-.52,.4];
 k.set("present");
 for (const x of trays) {
  box(x, .773, .246, .465, .07, .302, 0xbf3028, "poly");
  box(x, .81, .246, .423, .009, .257, 0x861e1b, "poly");
 }
 // Leave room for the worker's hands and serving dish at the western
 // counters. The mixed rice till is on the opposite end of its case.
 const till = (mixed ? -1 : 1) * (w/2-.405);
 k.set("salon");
 box(till, 1.08, -.03, .095, .267, .089, black, "metal");
 box(till, 1.238, .017, .337, .228, .055, 0x20282b, "metal");
 box(till, .98, -.018, .339, .054, .204, 0x373e40, "metal");
 k.set("present");
 box(till, 1.238, .048, .297, .184, .014, 0x284b50, "poly");
 box(till, 1.28, .056, .19, .013, .004, 0xa9d5be, "poly");
 if (id === 2) noodlePass(k, fixture);
 else warmer(k, fixture, id);
 // A raised preparation shelf, squeeze bottles and lidded containers.
 // Keep the space behind the two animated cooks clear.
 k.set("detail");
 box(0, .893, -1.061, w-.19, .124, .461, 0xb8bdbb, "metal");
 k.set("present");
 for (let i=0;i<3;i++) {
  const x = (id%2 ? .56 : -.87)+i*.137;
  const h = [.215,.254,.197][i];
  shape("drum", x, .955+h/2, -1.04, .107, h, .107, [0xac3522,0xffc540,0x583126][i], "poly");
  box(x, .978+h, -1.04, .057, .049, .057, 0xf5e8c6, "poly");
 }
 const stack = id%2 ? -.82 : .55;
 for (let i=0;i<3;i++) box(stack, .989+i*.069, -1.053, .31, .062, .27, 0xf9f4e5, "poly");
}

function noodlePass(k, {shape, box}) {
 k.set("salon");
 for (const x of [-.61,-.073]) {
  shape("drum", x, 1.114, -.031, .38, .345, .38, 0xa2abad, "metal");
  shape("drum", x, 1.298, -.031, .413, .031, .413, steel, "metal");
  box(x, 1.342, -.031, .093, .057, .064, black, "metal");
  for(const side of [-1,1]) box(x+side*.206, 1.192, -.031, .068, .035, .122, black, "metal");
 }
 k.set("present");
 for (let i=0;i<4;i++) shape("cone", .42, 1.001+i*.043, .014, .243, .12, .243, i%2 ? 0xe1eadf : 0xeee8db, "poly", Math.PI);
}

function warmer(k, {box, shape, sign}, id) {
 const chicken = id === 3, mixed = id === 4;
 const u = mixed ? .206 : -.247, w = mixed ? 1.758 : 1.365;
 const cap = mixed ? 1.663 : chicken ? 1.465 : 1.568;
 k.set("salon");
 box(u, 1.002, -.083, w, .123, .447, 0x9eadb3, "metal");
 if (id !== 1) {
  box(u, cap, -.093, w+.012, .046, .458, steel, "metal");
  for (const side of [-1,1])
   box(u+side*(w/2-.016), (cap+1.06)/2, .131, .032, cap-1.06, .035, steel, "metal");
  shape("plane", u, (cap+1.036)/2, .131, w, cap-1.084, 1, 0xf6ffff, "glass");
  k.set("present");
  box(u, cap-.041, .016, w-.104, .036, .06, 0xffedcc, "lamp");
 }
 // Two tiers of food behind glass with a stainless lower bain-marie.
 if (mixed) {
  k.set("salon");
  box(u, 1.358, -.082, w-.034, .04, .417, 0x94bdb8, "metal");
  k.set("present");
  for (let row=0;row<2;row++) for (let i=0;i<6-row;i++)
   box(u+(i-2.5+row/2)*.258, 1.416+row*.073, -.06, .243, .075, .249, [0xc77b31,0xe9c377,0xe5a448][(i+row)%3], "poly");
 }
 if (chicken) {
  // The tall glass cabinet sits left of the worker, leaving a low pass
  // in front of their face. A small menu card faces the customer.
  k.set("salon");
  box(-.719, 1.908, -.093, .46, .041, .439, steel, "metal");
  for (const x of [-.914,-.511]) box(x, 1.692, .112, .028, .424, .03, steel, "metal");
  shape("plane", -.71, 1.69, .112, .409, .424, 1, 0xf6ffff, "glass");
  k.set("present");
  box(-.719, 1.869, .014, .398, .031, .043, 0xffedcc, "lamp");
  sign("menu3", -.712, 1.289, .149, .4, .234);
 }
 const dishes = mixed ? 5 : 4;
 const food = [0xce7b34,0xd79e47,0x668636,0xf3dd9b,0x9e4320];
 const pan = w/dishes;
 for (let i=0;i<dishes;i++) {
  const x = u + pan*(i+.5-dishes/2);
  k.set("salon");
  box(x, 1.089, -.081, pan-.013, .067, .373, 0xc2c7c0, "metal");
  k.set("present");
  box(x, 1.126, -.081, pan-.046, .031, .32, food[(i+id)%5], "poly");
  for (let j=0;j<(k.lite?4:8);j++) {
   const dx = Math.sin(j*2.34+i)*(pan-.133)*.48, z = -.081+Math.cos(j*1.17)*.106;
   box(x+dx, 1.153, z, .067, .036+.014*(j%3), .051, food[(i+id+(j%3?0:2))%5], "poly");
  }
 }
}
// Shared stall placement for furniture and operating food-service actors.
const slots = [-17.39, -14.81, -12.03, -9.35, -6.52];
export const YUM_SERVICE_STALLS = Object.freeze([
 ...slots.slice(1).map((end,i)=>[3-i,-58.28,(slots[i]+end)/2,end-slots[i],H]),
 // The return counter faces into the food court from the north wall.
 // Its former back wall ran through Chicken Rice and half its menu.
 [4,-58.16,-19.495,2.94,0],[5,-53.812,-19.575,2.42,0]
].map(Object.freeze));
function counters(k) {
 for (const [id,x,z,width,yaw] of YUM_SERVICE_STALLS) {
  if (id === 5) juiceKiosk(k, x, z, width);
  else stall(k, id, x, z, width, yaw);
 }
 k.set("salon"), k.solid(-59.63, -11.76, 2.72, 9.75), k.box(-60.25, 1.504, -11.695, 1.156, 3.023, 9.938, 12761253, "coat");
 for (const [x, z] of [[-56.04, -5.57], [-53.75, 7.601]]) {
  k.box(x, 0.459, z, 1.106, 0.919, 0.564, 6911341, "metal"), k.box(x, 1.198, z - 0.185, 1.07, 0.823, 0.072, 10133136, "metal"), k.box(x, 0.95, z, 1.161, 0.061, 0.617, 12236712, "metal"), k.box(x, 0.99, z, 0.71, 0.027, 0.348, 2238761), k.artFace("sorting", x, 1.337, z - 0.137, 0.457, 0.408, 0, "poster"), k.solid(x, z, 1.162, 0.618), k.set("present");
  for (let i = 0; i < 3; i++) k.piece("round", x - 0.13, 1.0125 + i * 0.019, z, 0.54, 0.018, 0.31, 8874072, "poly");
  k.set("after"), k.piece("round", x + 0.083, 1.0175, z, 0.46, 0.028, 0.27, 6641998, "poly", 0.125), k.set("salon");
 }
}
const iron = 6711656;
function foyer(k) {
 const { box, piece, solid, artFace } = k;
 const {west:x0,east:x1,front:z0} = MART, w = x1-x0, c = (x1+x0)/2;
 miniMart(k);
 const z2 = 16.818, low = 2.585, hi = 4.77, fHeight = hi - low, fCenter = (hi + low) * 0.5;
 box(c, fCenter, z0 - 0.033, w + 0.118, fHeight + 0.117, 0.161, black, "metal"), box(c, 5.097, z0 - 0.065, w + 0.171, 0.658, 0.095, 10132634, "rib"), box(x0 - 0.087, fCenter, (z0 + z2) / 2, 0.167, fHeight + 0.118, z2 - z0 + 0.101, black, "metal"), box(x0 - 0.116, 5.184, (z0 + z2) / 2, 0.186, 0.744, z2 - z0 + 0.12, 11053733, "rib");
 for (let i = 0; i < 6; i++) {
  const v = (i + 0.5) * w / 6;
  k.bar([x0 + v - w / 12, 4.848, 11.107], [x0 + v + w / 12, 5.265, 11.107], 0.034, 13949902, "metal"), k.bar([x0 + v + w / 12, 5.265, 11.107], [x0 + v + w / 12, 4.85, 11.107], 0.045, 11976381, "metal");
 }
 box(c, 5.266, 11.104, w, 0.058, 0.047, 13488591, "metal"), box(c, 4.849, 11.104, w, 0.064, 0.048, 13488591, "metal"), box(x0 - 0.447, 2.508, (z0 + z2) / 2, 0.973, 0.146, z2 - z0 + 0.113, 14736075, "coat"), box(x0 - 0.089, 3.94, z2, 0.19, 2.91, 0.139, steel, "metal");
 // Both displays meet at the same outside corner in either era. Leave
 // clearance for the end post of the return and the roof of the shop.
 const faceX = x0 + .032, faceZ = z0 + .078;
 const display = (kind, color = 0xffffff) => {
  artFace("openDay", (faceX + x1)/2, fCenter, faceZ, x1-faceX, fHeight, 0, kind, color);
  artFace("campus", faceX, fCenter, (faceZ + z2)/2, z2-faceZ, fHeight, H, kind, color);
 };
 k.set("present");
 display("screen");
 k.set("after");
 display("poster", 0x292934);
 function fissure(origin, scale, project) {
  for (const chain of [
   [[0, 0], [0.28, -0.17], [0.51, -0.12], [0.77, -0.38], [0.9, -0.65]], [[0.28, -0.17], [0.37, -0.39], [0.25, -0.62]], [[0, 0], [-0.31, 0.13], [-0.53, 0.09], [-0.83, 0.25]],
   [[0.51, -0.12], [0.52, 0.17], [0.75, 0.39]]
  ]) {
   const points = chain.map(([u, y]) => project(origin[0] + u * scale, origin[1] + y * scale)); for (let i = 1; i < points.length; i++) k.bar(points[i - 1], points[i], 9e-3, 8421763, "metal", 6e-3);
  }
 }
 fissure([c + 0.46, fCenter - 0.04], 1.25, (x2, y) => [x2, y, faceZ + .006]), fissure([(z0 + z2) / 2 - 0.48, fCenter + 0.055], 0.88, (z3, y) => [faceX + .006, y, z3]), k.set("detail"), piece("drum", -48.391, 0.483, 11.259, 0.165, 0.57, 0.165, 11350822, "poly"), piece("cone", -48.391, 0.774, 11.259, 0.161, 0.067, 0.161, 12466470, "poly"), box(-48.391, 0.867, 11.259, 0.161, 0.065, 0.078, 4800050, "metal"), box(-48.395, 0.534, 11.342, 0.098, 0.167, 7e-3, 14997436), solid(-48.391, 11.271, 0.16, 0.16), box(-48.621, 0.166, 11.58, 0.41, 0.298, 0.38, 11102524, "clay"), solid(-48.621, 11.58, 0.41, 0.38);
 const x = -48.04, z = 15.147; for (const s of [-1, 1]) piece("box", x, 0.313, z + s * 0.084, 0.34, 0.631, 0.031, 14660390, "poly", 0, -0.246 * s);
 artFace("safe", x, 0.351, z + 0.147, 0.245, 0.357, 0, "poster"), box(x, 0.634, z, 0.346, 0.061, 0.065, 15844645, "poly"), solid(x, z, 0.34, 0.335);
}
export { counters, foyer };
