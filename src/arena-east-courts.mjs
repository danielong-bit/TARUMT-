import { sportKit } from "./sports-kit.mjs";
// KL Campus Map, p. 1: three crosswise courts west of the single longitudinal
// futsal/netball court. Offsets fit the existing slab; they are not a survey.
const pickleballRows = Object.freeze([["north",-7.45], ["middle",0], ["south",7.45]]);
// Width/depth follow world +X/+Z. These are the actual painted playing areas,
// not plate, roof, or obstruction extents.
export function arenaEastCourtFootprints(map) {
 const [u,v] = map(841,662), [x,z] = map(882,664);
 const court = (id, sport, x, z, width, depth) => Object.freeze({id, sport, x, z, width, depth, yaw:0});
 return Object.freeze([
  ...pickleballRows.map(([name, dz]) => court("pickleball-"+name,"pickleball",u,v+dz,10.24,4.66)),
  court("futsal-netball","futsal-netball",x,z,12.2,20.2*23/24)
 ]);
}
const halfNet = 2.66, plateY = .049;
function paintPickleball(g, courts, centreZ) {
 g.fillStyle = "#3869a2"; g.fillRect(0, 0, 13, 24);
 for (const court of courts) {
  const cy = 12 + court.z - centreZ, halfW = court.width/2, halfD = court.depth/2, kitchen = 1.63;
  g.fillStyle = "#437db8"; g.fillRect(6-halfW, cy-halfD, 2*halfW, 2*halfD);
  g.fillStyle = "#213e6a"; g.fillRect(6-kitchen, cy-halfD, 2*kitchen, 2*halfD);
  g.strokeRect(6-halfW, cy-halfD, 2*halfW, 2*halfD); g.strokeRect(6-kitchen, cy-halfD, 2*kitchen, 2*halfD);
  g.beginPath(); g.moveTo(6-halfW, cy); g.lineTo(6-kitchen, cy); g.moveTo(6+kitchen, cy); g.lineTo(6+halfW, cy); g.stroke();
 }
}
function installArenaEastCourts(T, a, map) {
 const footprints = arenaEastCourtFootprints(map), western = footprints.slice(0,3), {x:u,z:v} = western[1], futsal = footprints[3], {x,z} = futsal;
 const halfFutsalW = futsal.width/2, halfFutsalTexD = futsal.depth/2 * 24/23;
 const K = sportKit(T, a.scene, "Arena east \xB7 courts"), { box, quad, beam, sign, root } = K, anchor = [46.91, 12.84];
 root.userData.gradeAnchor = anchor;
 if(a.highRelief)a.support?.({id:"arena-east-courts.slab",x:46.91,z:12.67,w:28.24,d:25.48,y:.035,gradeAnchor:anchor,priority:1});
 const stop = (x2, z2, w, d, maxY) => a.block(x2, z2, w, d, 0, { minY: 0.02, maxY, gradeAnchor: anchor }), steel = 6519168, cream = 14868949, red = 11943986, white = 16774620, paint = K.map("acrylic", (g, W, H) => {
  g.scale(W / 28, H / 24), g.lineWidth = 0.073, g.strokeStyle = "#faf9e7", paintPickleball(g, western, v), g.fillStyle = "#397eb0", g.fillRect(13, 0, 15, 24), g.translate(21, 12), g.fillStyle = "#ddad49";
  for (const s of [-1, 1])
   g.save(), g.scale(1, s), g.beginPath(), g.arc(0, halfFutsalTexD, 3.67, Math.PI, Math.PI * 2), g.fill(), g.stroke(), g.restore();
  g.strokeRect(-halfFutsalW, -halfFutsalTexD, futsal.width, 2*halfFutsalTexD), g.beginPath(), g.arc(0, 0, 1.63, 0, Math.PI * 2), g.moveTo(-halfFutsalW, 0), g.lineTo(halfFutsalW, 0), g.stroke();
 }, a.lite ? 560 : 896, a.lite ? 480 : 768); box(46.91, -0.011, 12.67, 28.24, 0.092, 25.48, 12105642); const plate = (x2, z2, w, d, offset, tint) => {
  if(a.highRelief)a.support?.({id:offset===0?"arena-east-courts.pickle":"arena-east-courts.futsal",x:x2,z:z2,w,d,y:plateY,gradeAnchor:anchor,priority:2});
  quad(
   [x2 - w / 2, plateY, z2 + d / 2], [x2 + w / 2, plateY, z2 + d / 2], [x2 + w / 2, plateY, z2 - d / 2], [x2 - w / 2, plateY, z2 - d / 2], paint.map ? 16777215 : tint, paint,
   [offset / 28, 0, (offset + w) / 28, 0, (offset + w) / 28, 1, offset / 28, 1]
  );
 }; plate(u, v, 12, 24, 0, 4951939), plate(x, z, 14, 23, 14, 3767984);
 const net = K.map("sports net", (g, W, H) => { g.fillStyle = "#304648"; for (let i = 0; i < 16; i++) g.fillRect(i * 4, 0, 1, W), g.fillRect(0, i * 4, H, 1); }, 64, 64, { alphaTest: 0.25 });
 function screen(cx, cz, dx, dz, h, repeat, tint = 16777215) {
  quad([cx - dx, 0.065, cz - dz], [cx + dx, 0.065, cz + dz], [cx + dx, h, cz + dz], [cx - dx, h, cz - dz], tint, net, [0, 0, repeat, 0, repeat, 1, 0, 1]);
 }
 for (const {z:cz} of western) {
  screen(u, cz, 0, halfNet, .94, 5, 7439008);
  box(u, .95, cz, .039, .041, 2 * halfNet, white);
  for (const s of [-1, 1]) box(u, .536, cz + s * halfNet, .097, .976, .097, steel);
  stop(u, cz, .104, 2 * halfNet + .11, 1.03);
 }
 sign(u + .045, .53, v, 1.36, .23, Math.PI / 2, "PICKLEBALL", "", { bare: !0, bg: "#245656" });
 box(x, 5.586, z, 14.47, 0.189, 23.48, cream), box(x, 5.723, z, 14.58, 0.11, 23.56, 15265005);
 for (const s of [-1, 1]) {
  const side = x + s * 6.78; for (let j = -2; j <= 2; j++) {
   const p = z + j * 5.58;
   box(side, 2.776, p, 0.23, 5.476, 0.234, cream), box(side, 0.278, p, 0.315, 0.457, 0.315, 9476238), stop(side, p, 0.315, 0.315, 5.533), beam([side, 4.63, p], [side - s * 1.03, 5.326, p], 0.107, steel), s === 1 && box(x, 5.349, p, 13.65, 0.293, 0.135, steel);
  }
  const end = z + s * 11.324; for (let j = 0; j < 9; j++) box(x, 2.63 + j * 0.301, end, 13.89, 0.204, 0.153, 7636105, 0, 0, 0.28); box(x, 5.354, end, 14.27, 0.287, 0.224, cream);
  for (const y of [2.51, 5.352]) box(side, y, z, 0.137, 0.124, 22.786, steel); if (!a.lite) for (let i = 0; i < 8; i++) box(side, 2.819 + i * 0.315, z, 0.098, 0.182, 22.694, 11188662);
  const mouth = z + s * futsal.depth/2, back = mouth + s * 0.844; for (const q of [-1, 1]) {
   const px = x + q * 1.527; for (let i = 0; i < 6; i++) box(px, 0.204 + i * 0.308, mouth, 0.091, 0.308, 0.091, i % 2 ? white : red);
   beam([px, 1.884, mouth], [px, 1.73, back], 0.071, white), box(px, 0.889, back, 0.055, 1.693, 0.055, white), screen(px, (mouth + back) / 2, 0, 0.422, 1.719, 1);
  }
  for (let i = 0; i < 9; i++) box(x + (i - 4) * 0.35, 1.923, mouth, 0.35, 0.093, 0.093, i % 2 ? white : red);
  box(x, 1.729, back, 3.099, 0.065, 0.07, white), screen(x, back, 1.527, 0, 1.722, 3), stop(x, (mouth + back) / 2, 3.15, 0.942, 1.975);
 }
 return sign(x, 3.414, z + 11.47, 5.85, 0.539, 0, "FUTSAL / NETBALL", "", { bare: !0, bg: "#284b5b" }), K.end();
}
export { installArenaEastCourts };

// The east truss bears on the existing futsal frames. A second column line
// in the narrow aisle between the two acrylic plates would close the walk.
export function installPickleballRoof(T, a, map, courts) {
 const [x, z] = map(841, 662);
 const [futsalX, futsalZ] = map(882, 664);
 // Keep the roof and its shared supports under one rigid court datum.
 const { box, beam, end } = sportKit(T, courts, "Arena east · photovoltaic canopy");
 const anchor = courts.userData.gradeAnchor;
 const steel = 0x5e6a75, frame = 0x93a4af, solar = 0x1e3a5f;
 const west = x - 6.26, east = futsalX - 6.78;
 const half = 6.46, rise = .76, valley = 6.23;
 const angle = Math.atan2(rise, half);
 const slopeLength = Math.hypot(half, rise);

 for (let i = -2; i <= 2; i++) {
  const station = futsalZ + i * 5.58;
  box(west, 3.39, station, .18, 6.72, .18, steel);
  box(west, .19, station, .32, .32, .32, frame);
  a.block(west, station, .32, .32, 0, { minY: .03, maxY: 6.75, gradeAnchor: anchor });
  box(east, 6.11, station, .18, 1.28, .18, steel);
  for (const side of [-1, 1]) {
   const column = side < 0 ? west : east;
   beam([x, valley - .1, station], [column, 6.85, station], .15, steel);
   beam([column, 5.87, station], [column - side * 1.75, 6.64, station], .11, steel);
  }
 }

 // Two tilted panel banks drain into the centre channel. Cross-brace each
 // half below the modules, keeping all four diagonals above play.
 box(x, valley - .08, z, .23, .16, 24.6, frame);
 for (const side of [-1, 1]) {
  const mid = x + side * half / 2;
  box(mid, valley + rise / 2, z, slopeLength, .1, 24.4, solar, 0, side * angle);
  for (let i = 1; i <= 6; i++) {
   const t = i / 6;
   box(x + side * half * t, valley + rise * t, z, .047, .14, 24.4, frame, 0, side * angle);
  }
  for (let i = -6; i <= 6; i++)
   box(mid, valley + rise / 2, z + i * 2.03, slopeLength, .14, .042, frame, 0, side * angle);
  for (const endSign of [-1, 1])
   beam([x, valley - .13, z], [x + side * half, valley + rise - .13, z + endSign * 12.16], .11, frame);
 }
 return end();
}
