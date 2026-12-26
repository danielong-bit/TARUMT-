import { northWingPlan, drawNorthWings } from "./north-wing-plan.mjs";
import {buildNow} from "./build-stages.mjs";
import { installHeritageKitchen } from "./campus-packs/heritage-kitchen.mjs";
import { fitRimbaEastCanopy } from "./rimba-east-link.mjs";
import { rimbaWalk } from "./rimba-walk.mjs";
import { installArenaEastCourts, installPickleballRoof } from "./arena-east-courts.mjs";
import { seatHillsideBlock, seatSkylineBase, clearWindowBay } from "./hillside-footing.mjs";
import { installUaSports } from "./ua-sports.mjs";
import { installSouthCourts } from "./south-courts.mjs";
import { buildYumYum } from "./yum-yum.mjs";
import { installTeachingCourts } from "./teaching-courts/index.mjs";
import { fitWestShelters } from "./west-covered.mjs";
import { installCampusLibrary } from "./campus-library.mjs";
import { gateAssembly } from "./gate-alignment.mjs";
import { buildMelati, GATE3, MELATI_START } from "./melati.mjs";
import { PARKED_COACH_LIFT } from './campus-packs/campus-road-cars.mjs';
import { buildGate } from "./gate.mjs";
import { buildStreet } from "./street.mjs";
const map = (x, y) => [(x - 725) * 0.34, (y - 625) * 0.34], landmarks = [
 ["Gate 1", 671, 793], ["South courts", 566, 826], ["Bus Stops 1\u20135", 497, 862], ["TAR UMT Arena", 725, 625], ["Pickleball & Futsal", 865, 662], ["Bus Stop LRT Wangsa Maju", 815, 746],
 ["DTAR \xB7 Block T", 874, 552], ["Yum Yum \xB7 Block L", 568, 616], ["Block C", 464, 624], ["The Rimba", 396, 659], ["Block B", 396, 716], ["Block A", 376, 757], ["Block H \xB7 CPUS", 263, 723],
 ["Red Bricks \xB7 Block G", 182, 606], ["DK 1\u20138", 278, 518], ["DK A", 477, 513], ["Block D", 385, 510], ["Block M", 566, 496], ["Library", 568, 413], ["Bangunan Tun Tan Siew Sin", 285, 850],
 ["CITC \xB7 FM Caf\xE9", 361, 986], ["Club House", 935, 407], ["Swimming Pool", 933, 348], ["Sports Complex \xB7 UA", 943, 281], ["Fern House", 1061, 315], ["TAR UMT Hostel", 1479, 246],
 ["Casuarina Caf\xE9 \xB7 SC", 1563.1, 482.15], ["SE004 \xB7 Architecture Gallery", 1684, 512], ["FAFB \xB7 SA", 1614, 602.2], ["VTAR Institute", 1289.5, 789], ["Gate 7", 1374, 808],
 ["East Campus", 1607, 559]
].map(([name, x, y]) => ({ name, p: map(x, y) })).concat([{ name: "Gate 3 \xB7 Red Bricks", p: GATE3 }, { name: "Taman Melati covered approach", p: MELATI_START }]);
function buildWorld(...args){return buildNow(buildWorldStages(...args));}
export function* buildWorldStages(T, a) {
 const { scene, after, present, box, mat, block, sign, flat, canvasMat, rng } = a, gray = mat("paving", "#716f65"), dark = mat("asphalt", "#555951"), curb = mat("curb", "#b4ac97"), paint = mat("chalk", "#eee4c7"), concrete = mat("cement", "#c9c0aa"), cream = mat("cream", "#ded3b8"), red = mat("red oxide", "#733d33"), roof = mat("roof", "#734038"), moss = mat("moss", "#5d603a"), green = mat("grass", "#797e45"), steel = mat("steel", "#3a433c"), rust = mat("rust", "#633d2f"), window = mat("fumed glass", "#3d5651"), metal = mat("rail", "#878d78"), board = mat("school bus ivory", "#c7b587"), plastic = mat("canteen chair", "#3f584e"), rgb = mat("court", "#b16b4d"), blue = mat("blue court", "#647e7c"), brick = canvasMat("brick", "#87604c", (c, w, h) => {
  for (let y = 0; y < h; y += 16)
   for (let x = -32; x < w; x += 53) { const l = 28 + rng() * 16; c.fillStyle = "hsl(" + Math.round(14 + rng() * 12) + ",27%," + l + "%)", c.fillRect(x + (y % 32 ? 27 : 0), y, 51, 14); }
 }, [3, 2]), tile = canvasMat("walk tile", "#817e6c", (c, w, h) => {
  for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 32)
   c.fillStyle = "hsl(40,10%," + (47 + rng() * 11) + "%)", c.fillRect(x + 1, y + 1, 30, 30);
 }, [7, 7]), ground = a.mat("laterite", "#737d4a"); flat(0, 0, 1500, 1500, ground, -0.032);
 function bld(name, px, py, w, d, h, options = {}) {
  const [x, z] = map(px, py), layers = Math.max(1, Math.round(h / 3.5)), apron = flat(x, z, w + 2.4, d + 2.4, tile, 0.029), foot = options.hillside && a.highRelief && apron?.isMesh, first = scene.children.length;
  const parts = northWingPlan(options.hillside,w,d);
  if(parts) drawNorthWings(parts,{box,x,z,w,d,h,body:options.body||brick,concrete,curb});
  else { box(x, h * 0.5, z, w, h, d, options.body || brick); box(x, h + 0.16, z, w + 0.7, 0.34, d + 0.74, concrete); }
  block(x, z, w, d);
  if (options.peak) {
   box(x, h + 0.6, z, w + 0.9, 1.05, d + 0.9, roof); for (let i = 0; i < 4; i++) box(x, h + 1 + i * 0.32, z, w * (1 - i * 0.19), 0.35, d * 0.88, roof);
  }
  for (const side of [-1, 1]) for (let row = 0; row < layers; row++) {
   const yy = 1.98 + row * (h / layers); if (!(yy > h - 0.4)) {
    for (let f = -w * 0.5 + 2; f < w * 0.5 - 1.1; f += 3.1) {
     const ac = rng() < 0.17;
     foot && !clearWindowBay(x, z, f, side, d, yy - 0.82) || (box(x + f, yy, z + side * (d * 0.5 + 0.014), 2, 1.32, 0.045, window), box(x + f, yy - 0.75, z + side * (d * 0.5 + 0.08), 2.15, 0.09, 0.17, cream), box(x + f, yy, z + side * (d * 0.5 + 0.042), 0.07, 1.3, 0.045, metal), ac && box(x + f + 0.55, yy - 0.11, z + side * (d * 0.5 + 0.21), 0.57, 0.48, 0.36, concrete));
    }
    box(x, yy - 1.07, z + side * (d * 0.5 + 0.09), w, 0.15, 0.25, options.body || curb);
   }
  }
  options.front !== !1 && sign(name, x, Math.min(h - 0.45, 3.25), z + d * 0.5 + 0.08, Math.min(w - 1, 14), 0.72, { background: "#3d4740" }), options.entry && (box(x - 0.05, 1.33, z + d * 0.5 + 0.06, 2.6, 2.66, 0.12, steel), box(x, 2.9, z + d * 0.5 + 1, 4, 0.16, 2.4, roof)), foot && seatHillsideBlock(T, a, { code: options.hillside, x, z, w, d, first, apron, concrete, curb });
 }
 yield;
 const teaching = installTeachingCourts(T, a, { map }); for (let i = 0; i < 54; i++) rng(); for (let i = 0; i < 42; i++) rng();
 yield;
 { const [x, z] = map(396, 718); flat(x, z, 15.2, 16.4, tile, 0.041), box(x, 3.6, z, 12.8, 7.2, 14, brick), block(x, z, 12.8, 14); for (let i = 0; i < 16; i++) rng(); }
 for (let i = 0; i < 60; i++) rng(); flat(...map(262, 723), 30.4, 17.4, ground, 0.029); for (let i = 0; i < 36; i++) rng(); for (let i = 0; i < 36; i++) rng();
 yield;
 bld("DK A", 477, 510, 14, 15, 5.8, { peak: !0, hillside: "DK A" }), (() => {
  // DK A geometric triangular mural accents on south/upper facade (0 rng calls, 0 colliders).
  const [dx, dz] = map(477, 510), zS = dz + 7.5;
  const mW = mat("dk-a mural white", "#f4f1ea"), mS = mat("dk-a mural sage", "#7f8e68"), mT = mat("dk-a mural terracotta", "#c4623d"), mC = mat("dk-a mural charcoal", "#3b4046");
  const tri = (pts, zOff, m) => {
   const sh = new T.Shape(); sh.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) sh.lineTo(pts[i][0], pts[i][1]); sh.closePath();
   const o = new T.Mesh(new T.ShapeGeometry(sh), m);
   o.position.set(dx, 0, zS + zOff), o.receiveShadow = !0, o.userData.gradeAnchor = [dx, dz], o.name = "DK A geometric mural", scene.add(o);
  };
  tri([[-6.95, 3.89], [6.95, 3.89], [6.95, 5.79], [-6.95, 5.79]], 0.23, mW);
  tri([[-6.95, 3.89], [0.6, 3.89], [-3.6, 5.79], [-6.95, 5.79]], 0.242, mS);
  tri([[-2.2, 3.89], [4.9, 3.89], [1.1, 5.79]], 0.252, mT);
  tri([[2.4, 5.79], [6.95, 4.15], [6.95, 5.79]], 0.262, mC);
  tri([[-4.4, 3.89], [-1.4, 3.89], [-2.9, 5.15]], 0.27, mW);
  tri([[4.2, 3.89], [6.95, 3.89], [6.95, 4.72]], 0.272, mS);
  tri([[-6.95, 4.82], [-5.3, 5.79], [-6.95, 5.79]], 0.276, mC);
  tri([[-6.95, 0.95], [-6.08, 0.95], [-6.08, 2.84], [-6.95, 2.84]], 0.04, mT);
  tri([[-6.95, 0.95], [-6.08, 0.95], [-6.95, 2.2]], 0.052, mS);
  tri([[5.6, 0.95], [6.95, 0.95], [6.95, 2.84], [5.6, 2.84]], 0.04, mC);
  tri([[5.6, 2.84], [6.95, 1.55], [6.95, 2.84]], 0.052, mW);
 })(), bld("BLOCK M \xB7 FOET & FOBE", 565, 493, 27, 19, 11.5, { hillside: "M" }), installCampusLibrary(T, a, { preserveV5Seed: !0 }), bld("BLOCK N", 475, 407, 17, 22, 7, { peak: !0, hillside: "N" }), bld("BLOCK P", 356, 329, 16, 26, 9, { peak: !0, hillside: "P" }), bld("DK B", 205, 487, 10, 10, 5.4, { hillside: "DK B" });
 yield;
 for (let i = 0; i < 32; i++) rng(); for (let i = 0; i < 56; i++) rng(); for (let i = 0; i < 84; i++) rng(); bld("CLUB HOUSE", 936 - 9 / 0.34, 409, 14, 13, 7, { peak: !0, hillside: "Club House" });
 for (let i = 0; i < 24; i++) rng(); const heritage = installHeritageKitchen(T, a); installUaSports(T, a, { map }); for (let i = 0; i < 66; i++) rng();
 yield;
 bld("BLOCK V", 990, 524, 29, 15, 8.4, { hillside: "V" }); for (const [j, x, z, h] of [[0, -108, -157, 53], [1, -135, -177, 61], [2, -95, -174, 66], [3, -155, -165, 50]]) {
  const first = scene.children.length, creamTower = mat("apartment panel", "#d1d1cf"), towerGlass = mat("apartment glazing", "#46535e"), wall = mat("tower weathered", "#919592");
  box(x, h / 2, z, 19, h, 15, creamTower), box(x, h + 0.35, z, 19.8, 0.7, 15.8, wall); for (let row = 0; row < Math.round(h / 2.9) - 1; row++) {
   const y = 2.5 + row * 2.9; for (let col = 0; col < 7; col++) {
    const xx = x + (col - 3) * 2.44;
    box(xx + 1.18, y, z + 7.75, 0.15, 2.79, 0.48, creamTower), box(xx, y, z + 7.52, 1.92, 2.1, 0.043, towerGlass), col % 3 === 1 && box(xx, y - 0.85, z + 7.81, 2.09, 0.12, 0.67, wall);
   }
   box(x, y - 1.01, z + 7.68, 19.4, 0.14, 0.58, creamTower);
  }
  if(a.highRelief) seatSkylineBase(a,{code:"Tower "+(j+1),x,z,w:19,d:15,first,wall});
 }
 function covered(q1, q2) {
  const [x, z] = map(...q1), [xx, zz] = map(...q2), l = Math.hypot(xx - x, zz - z), aY = Math.atan2(xx - x, zz - z);
  box((x + xx) / 2, 3.08, (z + zz) / 2, 3.85, 0.18, l, roof, aY), box((x + xx) / 2, 2.95, (z + zz) / 2, 3.55, 0.11, l, concrete, aY); for (let j = 0; j <= l; j += 4.1) {
   const t = j / l; { const p = x + (xx - x) * t + Math.cos(aY) * 1.67, q = z + (zz - z) * t - Math.sin(aY) * 1.67; box(p, 1.48, q, 0.23, 2.96, 0.23, steel), block(p, q, 0.26, 0.26); }
  }
 }
 yield;
 a.highRelief ? fitRimbaEastCanopy(a, { roof, concrete, steel }) : covered([423.5, 624], [393, 629]), a.highRelief ? rimbaWalk(T, a, { roof, concrete, steel }) : covered([371, 630], [371, 700]), a.highRelief ? fitWestShelters(a, { roof, concrete, steel }, map) : (covered([365, 700], [272, 701]), covered([252, 570], [332, 570]), covered([337, 573], [337, 641]));
 function canteen(label, px, py, w, d, shade) {
  const [x, z] = map(px, py); flat(x, z, w, d, tile, 0.068), box(x, 3.65, z, w + 0.8, 0.17, d + 0.65, shade), box(x, 3.83, z, w + 0.9, 0.18, d + 0.75, shade);
  for (let j = -w * 0.5 + 1; j <= w * 0.5; j += 4) for (const s of [-1, 1])
   box(x + j, 1.78, z + s * (d * 0.5 - 0.35), 0.31, 3.56, 0.31, concrete), block(x + j, z + s * (d * 0.5 - 0.35), 0.33, 0.33);
  if (box(x, 1.6, z - d * 0.5 + 0.5, w, 3.2, 1, brick), block(x, z - d * 0.5 + 0.5, w, 1), label.startsWith("YUM")) {
   const fascia = mat("canteen green", "#3d5141"); box(x, 3.56, z + d * 0.5 + 0.36, w + 0.78, 0.54, 0.12, fascia), box(x, 3.91, z, w + 0.82, 0.24, d + 0.71, roof);
   for (let i = 0; i < 6; i++) box(x, 4.05 + i * 0.18, z, (w + 0.85) * (1 - i * 0.149), 0.19, d * (0.98 - i * 0.095), roof);
  } else
   for (let i = 0; i < 6; i++) box(x, 4.04 + i * 0.25, z, (w + 0.83) * (1 - i * 0.16), 0.25, d + 0.82, roof);
  sign(label, x, 3.5, z + d * 0.5 + 0.43, Math.min(w - 1, label.length * 0.52), 0.51, { background: "#3d5141", color: "#f8db92" }); for (let j = -w * 0.5 + 2; j < w * 0.5 - 1; j += 4) {
   box(x + j, 1.68, z - d * 0.5 + 1.1, 2.8, 1.6, 0.26, metal); for (let s = 0; s < 8; s++) box(x + j, 1.04 + s * 0.16, z - d * 0.5 + 1.26, 2.8, 0.022, 0.025, steel);
   box(x + j, 0.8, z - 0.9, 1.45, 0.1, 0.9, plastic), box(x + j, 0.39, z - 0.9, 0.13, 0.8, 0.13, steel); for (const s of [-1, 1])
    box(x + j + s * 0.97, 0.47, z - 0.9, 0.48, 0.11, 0.5, shade), box(x + j + s * 0.97, 0.22, z - 0.9, 0.15, 0.45, 0.16, steel);
   const c = box(x + j + 0.7, 0.525, z - 0.75, 0.58, 0.04, 0.075, paint); c.material = paint; const damage = box(x + j + 1.1, 0.16, z + 1.5, 0.51, 0.15, 0.52, rust, rng() * 3);
   damage.rotation.x = 0.72, after.add(damage);
  }
 }
 yield;
 const campusYum = buildYumYum(T, a, { map }); for (let i = 0; i < 3; i++) rng(); a.highRelief ? flat(-113, 10.6, 12, 13.9, green, 0.041) : flat(...map(394, 659), 12, 16, green, 0.041);
 yield;
 // Keep gateAssembly atomic: it captures and re-parents its rotation scope.
 // At completed installer boundaries, the loader can paint without changing
 // the scene, material/rng order, colliders or any later installer input.
 const gate = gateAssembly(T, a, ...map(669, 782), buildGate, buildStreet);
 yield;
 buildMelati(T, a);
 yield;
 installSouthCourts(T, a, map);
 yield;
 const courts = installArenaEastCourts(T, a, map);
 yield;
 installPickleballRoof(T, a, map, courts);
 a.scene.userData.campusBusArcade = !0;
 yield;
 {
  const [x, z] = map(806, 734); box(x, 2.55, z, 4.4, 0.16, 1.38, red), box(x, 0.48, z, 3, 0.13, 0.45, concrete), block(x, z, 3, 0.45); for (const side of [-1, 1])
   box(x + side * 1.06, 0.19, z, 0.2, 0.47, 0.34, concrete), box(x + side * 1.93, 1.225, z - 0.48, 0.1, 2.54, 0.11, steel), block(x + side * 1.93, z - 0.48, 0.1, 0.11);
  // One shared texture, two front faces. Readable from the kerb and the
  // drop-off without showing mirrored lettering through the shelter.
  const board=sign("LRT WANGSA MAJU", x, 2.32, z + .72, 3.8, .34, { background: "#41555c",aspect:8.8 });
  if(board?.isMesh){
   board.material.side=T.FrontSide;
   board.userData.gradeAnchor=[x,z];
   const back=board.clone();
   back.position.z-=.035;
   back.rotation.y=Math.PI;
   board.parent?.add(back);
  }
 }
 yield;
 function bus(x, z, yaw = 0, insetChassis = false) {
  const begin = [present.children.length, after.children.length];
  for (const host of [present, after]) {
   const chassis = insetChassis ? box(x,.57+PARKED_COACH_LIFT,z,1.32,.35,6.18,steel) : box(x,.71,z,2.4,1.1,8.3,steel);
   if (insetChassis) chassis.name = "Bay coach / recessed underframe";
   host.add(chassis);
  }
  for (const s of [-1, 1]) for (const dz of [-2.6, 2.8]) {
   const tire = new T.Mesh(new T.CylinderGeometry(0.43, 0.43, 0.22, 12), steel);
   tire.rotation.z = Math.PI / 2, tire.position.set(x + s * 1.2, 0.46+PARKED_COACH_LIFT, z + dz), after.add(tire), present.add(tire.clone());
  }
  const add = (px, py, pz, w, h, d, m) => { after.add(box(px, py+PARKED_COACH_LIFT, pz, w, h, d, m)), present.add(box(px, py+PARKED_COACH_LIFT, pz, w, h, d, m === rust ? cream : m)); };
  add(x, 1.27, z, 2.45, 1.24, 8.65, board), add(x, 2.56, z, 2.46, 0.24, 8.64, rust); for (const s of [-1, 1]) for (let j = 0; j < 6; j++)
   add(x + s * 1.21, 2.05, z - 3.42 + j * 1.36, 0.065, 0.85, 1.21, window), add(x + s * 1.23, 1.19, z - 3.5 + j * 1.39, 0.035, 0.12, 1.27, rust);
  if (add(x, 2.02, z + 4.31, 2.12, 0.87, 0.04, window), add(x, 2.05, z - 4.31, 2.04, 0.82, 0.04, window), block(x, z, 2.45, 8.65, yaw), yaw) {
   const up = new T.Vector3(0, 1, 0), origin = new T.Vector3(x, 0, z);
   [present, after].forEach((host, i) => { for (const item of host.children.slice(begin[i])) item.position.sub(origin).applyAxisAngle(up, yaw).add(origin), item.rotateOnWorldAxis(up, yaw); });
  }
  if (insetChassis) [present,after].forEach((host,i)=>{
   for(const part of host.children.slice(begin[i])) if(part.geometry?.type!=="CylinderGeometry") part.receiveShadow=false;
  });
 }
 // Each complete vehicle retains its original host-child rotation range.
 bus(-81.66, 91.4, 0, true);
 yield;
 bus(43.23751, 43.58332, 1.5465453);
 yield;
 // Gate 1 / Arena display cars were legacy props, not occupied registered
 // parking bays. Keep both walking approaches clear; remove the models AND
 // their shared collision blocks in both eras. Actual parking rows remain.
 yield;
 const track = new T.Group(); track.rotation.y = 0.74, track.position.set(-288, 0, -81), scene.add(track); const tb = (x, y, z, w, h, d, m) => track.add(box(x, y, z, w, h, d, m));
 tb(0, 11, 0, 6.4, 1.44, 242, concrete); for (const s of [-1, 1]) tb(s * 2.55, 11.86, 0, 0.36, 0.78, 242, concrete); const pierProfile = new T.Shape();
 pierProfile.moveTo(-1.03, 0.05), pierProfile.lineTo(1.03, 0.05), pierProfile.lineTo(1.03, 8.53), pierProfile.lineTo(2.06, 9.87), pierProfile.lineTo(2.06, 10.29), pierProfile.lineTo(-2.06, 10.29), pierProfile.lineTo(-2.06, 9.87), pierProfile.lineTo(-1.03, 8.53), pierProfile.closePath();
 const pier = new T.ExtrudeGeometry(pierProfile, { depth: 2.08, bevelEnabled: !1, steps: 1 }), pierMat = new T.MeshStandardMaterial({ name: "Viaduct poured concrete", color: "#a9aaa0", roughness: 0.93 });
 for (let i = -112; i <= 112; i += 19) { const o = new T.Mesh(pier, pierMat); o.position.z = i - 1.04, o.castShadow = o.receiveShadow = !0, track.add(o), tb(0, 10.29, i, 3.44, 0.17, 2.63, steel); }
 const screen = new T.MeshStandardMaterial({ color: "#888f90", roughness: 0.8 });
 for (let i = -64; i <= 32; i += 3.2) { tb(-2.58, 13.01, i, 0.09, 1.42, 0.06, steel); for (let j = 0; j < 5; j++) tb(-2.57, 12.43 + j * 0.24, i + 1.6, 0.041, 0.224, 3.17, screen); }
 function train(group, m) {
  const t = new T.Group(); t.position.copy(track.position), t.rotation.copy(track.rotation), group.add(t); const body = new T.Group(); t.add(body); for (let n = -1; n <= 1; n++) {
   body.add(box(0, 13, 9 * n, 3.1, 2.13, 8.8, m)); for (const s of [-1, 1]) for (let j = -3; j <= 3; j++) body.add(box(s * 1.565, 13.33, 9 * n + j * 1.08, 0.035, 0.75, 0.85, window));
  }
  return body;
 }
 const activeTrain = train(present, cream); activeTrain.userData.dynamic = !0; train(after, rust); const courtLamp = [608, a.highRelief === !0 ? 826 : 815]; a.highRelief === !0 && block(...map(...courtLamp), 0.09, 0.09);
 const lamps = []; for (const [px, py] of [[512, 858], courtLamp, [673, 736], [635, 567], [543, 544], [430, 541], [308, 609], [806, 748], [917, 713], [947, 755], [1315, 461]]) {
  const [x, z] = map(px, py); box(x, 2.62, z, 0.09, 5.3, 0.09, steel), box(x + 0.45, 5.18, z, 0.96, 0.11, 0.27, steel), box(x + 0.62, 5.13, z, 0.45, 0.035, 0.23, cream), lamps.push([x, z]);
 }
 for (const [px, py] of [[-120, 50], [1026, -80]]) {
  const [x, z] = map(px, py), h = new T.Mesh(new T.SphereGeometry(1, 20, 12), moss); h.scale.set(32 + rng() * 27, 13 + rng() * 21, 29 + rng() * 18), h.position.set(x, -4, z), scene.add(h);
 }
 return {
  teaching, zones: [...teaching.zones, ...campusYum.zones, ...heritage.zones], tick(t) { campusYum.tick(t), activeTrain.position.z = 85 - Math.abs(t * 9 % 340 - 170); },
  trainSound(out) { const u = activeTrain.position.z; return out[0] = track.position.x + Math.sin(track.rotation.y) * u, out[1] = track.position.z + Math.cos(track.rotation.y) * u, out; }
 };
}
export { buildWorld, landmarks, map };
