import { campusProfile } from "../campus-height.mjs";
import { HOUSING } from "./infill-surround.mjs";

const HOSTEL_ZONE_ID = "student-hostel";
const HOSTEL_DISPLAY_NAME = "TAR UMT Hostel \xB7 Gate 5";
const HOSTEL_MAP = (x, y) => [(x - 725) * 0.34, (y - 625) * 0.34];
const HOSTEL_ENTRY = Object.freeze({
 gate5Portal: Object.freeze([196.49, -130.0]),
 courtyard: Object.freeze([255.6, -104.5]),
 southMonument: Object.freeze([230.5, -83.5]),
 bikeShelter: Object.freeze([262.2, -119.8]),
 // Place this inferred fixture just off the Gate 5 approach, with its
 // south-facing counter toward the path and its back clear of the shelter.
 parcelKiosk: Object.freeze([249.2, -122.05]),
});
const HOSTEL_BOUNDS = Object.freeze([192, -140, 316, -78]);

function makeHipGeometry(T) {
 const g = new T.BufferGeometry();
 const A = [-0.5, 0, -0.5], B = [0.5, 0, -0.5], C = [0.5, 0, 0.5], D = [-0.5, 0, 0.5];
 const L = [-0.3, 1, 0], R = [0.3, 1, 0];
 const faces = [A, L, B, L, R, B, D, C, L, L, C, R, D, L, A, C, B, R, A, B, D, B, C, D];
 g.setAttribute("position", new T.Float32BufferAttribute(faces.flat(), 3));
 g.setAttribute("uv", new T.Float32BufferAttribute(faces.flatMap(([x, , z]) => [x + 0.5, z + 0.5]), 2));
 g.computeVertexNormals();
 return g;
}

function makeSignTexture(T) {
 if (typeof document > "u") return null;
 const cv = document.createElement("canvas");
 cv.width = 1024;
 cv.height = 512;
 const ctx = cv.getContext("2d");
 if (!ctx) return null;
 const cells = [
  ["HOSTEL", "#1b3556", "#c0392b", 4.9 / 0.58],
  ["TAR UMT HOSTEL", "#1b3556", "#c0392b", 2.1 / 1.26],
  ["COURTYARD", "#2b4250", "#b8553b", 3.55 / 0.42],
  ["PARCELS", "#2b4250", "#b8553b", 2.35 / 0.3],
 ];
 cells.forEach(([title, bg, accent, worldAspect], i) => {
  const x0 = (i % 2) * 512;
  const y0 = Math.floor(i / 2) * 256;
  ctx.fillStyle = bg;
  ctx.fillRect(x0, y0, 512, 256);
  ctx.fillStyle = accent;
  ctx.fillRect(x0, y0 + 224, 512, 32);
  ctx.fillStyle = "#f4f1ea";
  ctx.fillRect(x0 + 28, y0 + 24, 456, 3);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#f4f1ea";
  ctx.save();
  ctx.translate(x0 + 256, y0 + 124);
  const scaleX = 2 / worldAspect;
  ctx.scale(scaleX, 1);
  ctx.font = "700 " + (worldAspect > 4 ? 132 : 52) + "px Arial, sans-serif";
  ctx.fillText(title, 0, 0, Math.round(456 / scaleX));
  ctx.restore();
 });
 const tex = new T.CanvasTexture(cv);
 tex.colorSpace = T.SRGBColorSpace;
 tex.anisotropy = 4;
 return tex;
}

function buildSignMesh(T, plaques) {
 const positions = [];
 const uvs = [];
 const indices = [];
 plaques.forEach(({ x, y, z, w, h, yaw, cell }, i) => {
  const cx = (cell % 2) * 0.5;
  const cy = Math.floor(cell / 2) * 0.5;
  const u0 = cx + 0.008;
  const u1 = cx + 0.492;
  const v0 = 1 - (cy + 0.492);
  const v1 = 1 - (cy + 0.008);
  const cos = Math.cos(yaw);
  const sin = Math.sin(yaw);
  const corners = [[-0.5, -0.5, u0, v0], [0.5, -0.5, u1, v0], [0.5, 0.5, u1, v1], [-0.5, 0.5, u0, v1]];
  for (const [dx, dy, u, v] of corners) {
   positions.push(x + cos * w * dx, y + h * dy, z - sin * w * dx);
   uvs.push(u, v);
  }
  const base = i * 4;
  indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
 });
 const g = new T.BufferGeometry();
 g.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
 g.setAttribute("uv", new T.Float32BufferAttribute(uvs, 2));
 g.setIndex(indices);
 g.computeVertexNormals();
 const tex = makeSignTexture(T);
 const mat = new T.MeshStandardMaterial({
  name: "Hostel / signage atlas",
  color: tex ? "#ffffff" : "#1b3556",
  ...(tex ? { map: tex } : {}),
  roughness: 0.72,
 });
 const mesh = new T.Mesh(g, mat);
 mesh.name = "Campus / student hostel signage";
 mesh.receiveShadow = !0;
 mesh.frustumCulled = !0;
 mesh.userData.leaveUnchanged = !0;
 mesh.matrixAutoUpdate = !1;
 mesh.updateMatrix();
 return mesh;
}

export function installStudentHostel(T, a, context = {}) {
 const map = context.map ?? HOSTEL_MAP;
 const lite = !!a.lite;
 const grade = typeof context.grade == "function" ? context.grade : campusProfile;
 const boxItems = [];
 const hipItems = [];
 const cylItems = [];
 const leafItems = [];
 const plaques = [];
 const colorCache = new Map();
 const getColor = (hex) => (colorCache.has(hex) || colorCache.set(hex, new T.Color(hex)), colorCache.get(hex));
 const v = new T.Vector3();
 const q = new T.Quaternion();
 const s = new T.Vector3();
 const e = new T.Euler();
 const m = new T.Matrix4();

 const push = (bucket, x, y, z, w, h, d, hex, yaw = 0, rx = 0, rz = 0) => {
  q.setFromEuler(e.set(rx, yaw, rz, "YXZ"));
  m.compose(v.set(x, y, z), q, s.set(w, h, d));
  bucket.push([m.clone(), getColor(hex)]);
 };
 const putBox = (x, y, z, w, h, d, hex, yaw = 0, rx = 0, rz = 0) => push(boxItems, x, y, z, w, h, d, hex, yaw, rx, rz);
 const putHip = (x, y, z, w, h, d, hex, yaw = 0) => push(hipItems, x, y, z, w, h, d, hex, yaw);
 const putCyl = (x, y, z, w, h, d, hex, yaw = 0, rx = 0, rz = 0) => push(cylItems, x, y, z, w, h, d, hex, yaw, rx, rz);
 const putLeaf = (x, y, z, rx, ry, rz, hex, yaw = 0) => push(leafItems, x, y, z, rx, ry, rz, hex, yaw);
 const addDoubleSign = (cx, y, cz, w, h, dOff, yaw, cell) => {
  const sin = Math.sin(yaw);
  const cos = Math.cos(yaw);
  plaques.push({ x: cx + sin * dOff, y, z: cz + cos * dOff, w, h, yaw, cell });
  plaques.push({ x: cx - sin * dOff, y, z: cz - cos * dOff, w, h, yaw: yaw + Math.PI, cell });
 };
 const local = (cx, cz, yaw = 0) => {
  const c = Math.cos(yaw);
  const sn = Math.sin(yaw);
  return (u, w) => [cx + u * c + w * sn, cz - u * sn + w * c];
 };

 // Palette aligned with existing TAR UMT KL Hostel Blocks 1-10 (infill-surround.mjs).
 const cream = "#e4ddd0";
 const concrete = "#cbc4b8";
 const plinth = "#a8a298";
 const navy = "#243b4d";
 const steel = "#3b454b";
 const terra = "#a34e3f";
 const roofTile = "#8f4a3c";
 const roofSlate = "#5c676c";
 const teak = "#845439";
 const ochre = "#e4c96a";
 const vent = "#bfc4c2";
 const lampGlow = "#f7eccb";
 const greens = ["#4c6f3d", "#5c7f47", "#3f5f35", "#698a4f"];

 // 1. Gate 5 Hostel Portal Arch straddling hostel-to-court walk (clear span 4.12 m, headroom >= 4.2 m).
 {
  const [gx, gz] = HOSTEL_ENTRY.gate5Portal;
  const gYaw = 0.049;
  const pt = local(gx, gz, gYaw);
  const yL = grade(...pt(-2.4, 0));
  const yR = grade(...pt(2.4, 0));
  const yDeck = Math.max(yL, yR, grade(gx, gz));
  for (const side of [-1, 1]) {
   const [px, pz] = pt(side * 2.4, 0);
   const py = grade(px, pz);
   const skirtTop = yDeck + 0.95;
   const skirtBot = Math.min(py, yDeck) - 1.1;
   putBox(px, (skirtTop + skirtBot) * 0.5, pz, 0.72, skirtTop - skirtBot, 0.72, plinth, gYaw);
   putBox(px, yDeck + 2.65, pz, 0.58, 3.4, 0.58, cream, gYaw);
   putBox(px, yDeck + 3.9, pz, 0.66, 0.24, 0.66, terra, gYaw);
   a.block(px, pz, 0.72, 0.72, gYaw);
  }
  const headY = yDeck + 4.56;
  putBox(gx, headY, gz, 5.75, 0.68, 0.62, navy, gYaw);
  putBox(gx, headY + 0.38, gz, 5.95, 0.14, 0.88, concrete, gYaw);
  putBox(gx, headY - 0.35, gz, 5.55, 0.09, 0.54, terra, gYaw);
  putHip(gx, headY + 0.44, gz, 6.2, 0.86, 1.32, roofTile, gYaw);
  addDoubleSign(gx, headY, gz, 4.9, 0.58, 0.325, gYaw, 0);
  // Flanking landscape shrubs outside the walk.
  for (const side of [-1, 1]) {
   const [tx, tz] = pt(side * 3.85, 0.2);
   const ty = grade(tx, tz);
   putCyl(tx, ty + 0.8, tz, 0.24, 1.9, 0.24, teak);
   putLeaf(tx, ty + 2.25, tz, 2.35, 1.9, 2.25, greens[side > 0 ? 0 : 1], side * 0.9);
   if (!lite) putLeaf(tx + side * 0.45, ty + 2.65, tz - 0.3, 1.65, 1.45, 1.6, greens[2], 1.7);
  }
 }

 // 2. South Approach Wayfinding Monument facing hostel-south road (east of road edge 226.7).
 {
  const [mx, mz] = HOSTEL_ENTRY.southMonument;
  const mYaw = -0.35;
  const my = grade(mx, mz);
  const pt = local(mx, mz, mYaw);
  putBox(mx, my - 0.35, mz, 2.75, 1.05, 0.92, plinth, mYaw);
  putBox(mx, my + 0.22, mz, 2.55, 0.16, 0.78, concrete, mYaw);
  putBox(mx, my + 1.46, mz, 2.32, 2.35, 0.48, cream, mYaw);
  putBox(mx, my + 2.72, mz, 2.52, 0.18, 0.68, navy, mYaw);
  putBox(mx, my + 0.46, mz, 2.38, 0.24, 0.54, terra, mYaw);
  putHip(mx, my + 2.8, mz, 2.68, 0.36, 0.84, roofTile, mYaw);
  for (const side of [-1, 1]) {
   const [fx, fz] = pt(side * 1.24, 0);
   putBox(fx, my + 1.45, fz, 0.14, 2.42, 0.62, ochre, mYaw);
  }
  addDoubleSign(mx, my + 1.56, mz, 2.1, 1.26, 0.255, mYaw, 1);
  a.block(mx, mz, 2.75, 0.92, mYaw);
  const [tx, tz] = pt(2.25, -0.45);
  const ty = grade(tx, tz);
  putCyl(tx, ty + 0.75, tz, 0.2, 1.7, 0.2, teak);
  putLeaf(tx, ty + 2.05, tz, 2.1, 1.65, 2.0, greens[1], 0.5);
 }

 // 3. Central Residential Courtyard Plaza pavers (between H4/H8 and H5/H9, y = 2.72..3.04).
 {
  const [cx, cz] = HOSTEL_ENTRY.courtyard;
  const rows = lite ? 3 : 6;
  for (let i = 0; i < rows; i++) {
   const z = -122.2 + (i + 0.5) * (31.6 / rows);
   const py = grade(cx, z);
   putBox(cx, py - 0.14, z, 5.2, 0.34, 31.6 / rows - 0.18, concrete);
  }
  // Cross walkway at pavilion center connecting H4/H8 and H5/H9 sides.
  for (const side of [-1, 1]) {
   const wx = cx + side * 5.2;
   const wy = grade(wx, cz);
   putBox(wx, wy - 0.14, cz, 5.4, 0.34, 2.8, concrete);
  }
  // Subtle perimeter curb border along the open courtyard spine.
  if (!lite) {
   for (const side of [-1, 1]) {
    for (const zOff of [-10.8, 10.6]) {
     const kz = cz + zOff;
     const ky = grade(cx + side * 2.82, kz);
     putBox(cx + side * 2.82, ky + 0.04, kz, 0.22, 0.18, 6.4, plinth);
    }
   }
  }
 }

 // 4. Central Courtyard Tropical Study Pavilion (open walk-through on all 4 sides).
 {
  const [px, pz] = HOSTEL_ENTRY.courtyard;
  const pY = grade(px, pz);
  putBox(px, pY - 0.24, pz, 7.8, 0.68, 5.8, plinth);
  putBox(px, pY + 0.12, pz, 7.9, 0.08, 5.9, concrete);
  for (const sx of [-1, 1]) {
   for (const sz of [-1, 1]) {
    const cx = px + sx * 3.42;
    const cz = pz + sz * 2.42;
    const cy = grade(cx, cz);
    const bot = Math.min(cy, pY) - 0.5;
    putBox(cx, (pY + 0.38 + bot) * 0.5, cz, 0.52, pY + 0.38 - bot, 0.52, terra);
    putBox(cx, pY + 1.85, cz, 0.28, 3.0, 0.28, cream);
    putCyl(cx, pY + 3.36, cz, 0.38, 0.14, 0.38, steel);
    a.block(cx, cz, 0.52, 0.52);
   }
  }
  // Eave fascia, rafters, and terracotta hip roof.
  putBox(px, pY + 3.46, pz, 7.75, 0.28, 5.75, navy);
  putBox(px, pY + 3.63, pz, 8.2, 0.12, 6.2, concrete);
  putHip(px, pY + 3.68, pz, 8.9, 1.48, 6.9, roofTile);
  if (!lite) {
   for (let i = -2; i <= 2; i++) putBox(px + i * 1.45, pY + 3.38, pz, 0.09, 0.14, 5.2, steel);
  }
  addDoubleSign(px, pY + 3.46, pz, 3.55, 0.42, 2.89, 0, 2);
  // Two symmetric study table + bench sets leaving a wide 2.2 m central aisle.
  for (const side of [-1, 1]) {
   const tx = px + side * 2.05;
   putBox(tx, pY + 0.84, pz, 1.38, 0.09, 1.86, teak);
   for (const lz of [-0.72, 0.72]) putBox(tx, pY + 0.47, pz + lz, 0.16, 0.68, 0.16, steel);
   for (const bx of [-0.62, 0.62]) {
    putBox(tx + bx, pY + 0.56, pz, 0.34, 0.08, 1.66, teak);
    if (!lite) for (const lz of [-0.64, 0.64]) putBox(tx + bx, pY + 0.34, pz + lz, 0.12, 0.42, 0.12, steel);
   }
   a.block(tx, pz, 1.56, 1.9);
  }
 }

 // 5. Covered Parcel/Mailbox Kiosk (west wing) & Bicycle Shelter (east wing).
 {
  const [kx, kz] = HOSTEL_ENTRY.parcelKiosk;
  const ky = grade(kx, kz);
  putBox(kx, ky - 0.25, kz, 3.0, 0.7, 2.0, plinth);
  putBox(kx, ky + 1.25, kz - 0.74, 2.82, 2.32, 0.28, cream);
  for (const sx of [-1, 1]) {
   putBox(kx + sx * 1.3, ky + 1.25, kz + 0.78, 0.18, 2.36, 0.18, steel);
   putBox(kx + sx * 1.3, ky + 1.25, kz - 0.68, 0.18, 2.36, 0.18, steel);
  }
  putBox(kx, ky + 2.48, kz, 3.24, 0.22, 2.26, navy);
  putHip(kx, ky + 2.58, kz, 3.56, 0.52, 2.6, roofSlate);
  for (let j = 0; j < 3; j++) {
   putBox(kx - 0.8 + j * 0.8, ky + 1.22, kz - 0.52, 0.68, 1.35, 0.22, j === 1 ? terra : navy);
  }
  plaques.push({ x: kx, y: ky + 2.48, z: kz + 1.145, w: 2.35, h: 0.3, yaw: 0, cell: 3 });
  a.block(kx, kz, 3.0, 2.0);
 }
 {
  const [bx, bz] = HOSTEL_ENTRY.bikeShelter;
  const by = grade(bx, bz);
  putBox(bx, by - 0.25, bz, 3.0, 0.7, 2.0, plinth);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
   putBox(bx + sx * 1.3, by + 1.22, bz + sz * 0.78, 0.16, 2.3, 0.16, steel);
  }
  putBox(bx, by + 2.44, bz, 3.24, 0.2, 2.26, navy);
  putHip(bx, by + 2.54, bz, 3.56, 0.52, 2.6, roofSlate);
  const hoops = lite ? 3 : 5;
  for (let j = 0; j < hoops; j++) {
   const hx = bx - 1.0 + (hoops === 1 ? 0 : (j * 2.0) / (hoops - 1));
   putCyl(hx, by + 0.52, bz, 0.08, 0.78, 0.62, steel, Math.PI / 2, Math.PI / 2);
  }
  plaques.push({ x: bx, y: by + 2.44, z: bz + 1.145, w: 2.35, h: 0.3, yaw: 0, cell: 3 });
  a.block(bx, bz, 3.0, 2.0);
 }

 // 6. Four Courtyard Garden Planters & Perimeter Timber Seating.
 const planters = [[250.6, -96.5], [260.6, -96.5], [250.6, -112.5], [260.6, -112.5]];
 planters.forEach(([tx, tz], i) => {
  const ty = grade(tx, tz);
  putBox(tx, ty + 0.08, tz, 1.82, 0.86, 1.82, plinth);
  putBox(tx, ty + 0.54, tz, 1.98, 0.12, 1.98, cream);
  putBox(tx, ty + 0.5, tz, 1.48, 0.12, 1.48, "#564938");
  putLeaf(tx, ty + 1.05, tz, 1.38, 0.92, 1.38, greens[i % greens.length], i * 0.7);
  if (!lite) {
   putCyl(tx, ty + 1.68, tz, 0.16, 1.45, 0.16, teak);
   putLeaf(tx, ty + 2.52, tz, 2.05, 1.35, 1.95, greens[(i + 1) % greens.length], i * 1.1);
  }
  a.block(tx, tz, 1.86, 1.86);
 });

 // 7. Grounded Walkway Bollard Lamps guiding Gate 5 -> Courtyard.
 const bollardPts = lite
  ? [[199.4, -122.4], [220.4, -121.4], [252.2, -117.0], [259.0, -91.5]]
  : [
     [199.4, -122.4], [208.5, -122.0], [218.5, -121.5], [221.4, -108.0], [221.6, -93.0],
     [252.2, -117.0], [259.0, -117.0], [252.2, -92.0], [259.0, -92.0], [233.6, -84.2],
    ];
 for (const [bx, bz] of bollardPts) {
  const by = grade(bx, bz);
  putCyl(bx, by + 0.44, bz, 0.16, 0.96, 0.16, steel);
  putCyl(bx, by + 0.96, bz, 0.2, 0.14, 0.2, lampGlow);
  putCyl(bx, by + 1.06, bz, 0.26, 0.06, 0.26, navy);
 }

 // 8. Subtle rooftop vent monitors on the 10 pinned HOUSING block ridges (no collider overlap).
 if (!lite) {
  for (const [i, [mx, my]] of HOUSING.entries()) {
   const [bx, bz] = map(mx, my);
   const roofY = grade(bx, bz) + 15.96;
   for (const dx of [-1.9, 1.9]) {
    putBox(bx + dx, roofY + 0.18, bz, 0.88, 0.36, 0.62, vent);
    putCyl(bx + dx, roofY + 0.44, bz, 0.42, 0.16, 0.42, i % 2 ? roofSlate : concrete);
   }
  }
 }

 const buildBatch = (name, geom, mat, items, castShadow) => {
  if (!items.length) return null;
  const mesh = new T.InstancedMesh(geom, mat, items.length);
  items.forEach(([mat4, col], i) => {
   mesh.setMatrixAt(i, mat4);
   mesh.setColorAt(i, col);
  });
  mesh.name = name;
  mesh.castShadow = castShadow;
  mesh.receiveShadow = !0;
  mesh.frustumCulled = !0;
  mesh.userData.leaveUnchanged = !0;
  mesh.matrixAutoUpdate = !1;
  mesh.updateMatrix();
  mesh.computeBoundingSphere();
  a.scene.add(mesh);
  return mesh;
 };

 const solidMat = new T.MeshStandardMaterial({ name: "Hostel / concrete and trim", roughness: 0.84, metalness: 0.05 });
 const roofMat = new T.MeshStandardMaterial({ name: "Hostel / terracotta roofs", roughness: 0.88, metalness: 0.03 });
 const metalMat = new T.MeshStandardMaterial({ name: "Hostel / metalwork and vents", roughness: 0.56, metalness: 0.32 });
 const leafMat = new T.MeshStandardMaterial({ name: "Hostel / courtyard foliage", roughness: 0.9, flatShading: !0 });

 const meshes = [
  buildBatch("Campus / student hostel masonry", new T.BoxGeometry(), solidMat, boxItems, !0),
  buildBatch("Campus / student hostel roofs", makeHipGeometry(T), roofMat, hipItems, !0),
  buildBatch("Campus / student hostel fixtures", new T.CylinderGeometry(0.5, 0.5, 1, 10), metalMat, cylItems, !1),
  buildBatch("Campus / student hostel foliage", new T.DodecahedronGeometry(0.5, 0), leafMat, leafItems, !0),
 ].filter(Boolean);

 const signMesh = buildSignMesh(T, plaques);
 a.scene.add(signMesh);
 meshes.push(signMesh);

 const instances = boxItems.length + hipItems.length + cylItems.length + leafItems.length;
 let triangles = 0;
 for (const mesh of meshes) {
  const cap = mesh.geometry.index?.count ?? mesh.geometry.attributes.position.count;
  triangles += (cap / 3) * (mesh.isInstancedMesh ? mesh.count : 1);
 }

 return {
  zones: [
   {
    id: HOSTEL_ZONE_ID,
    displayName: HOSTEL_DISPLAY_NAME,
    status: "photo-exterior",
    bounds: [...HOSTEL_BOUNDS],
   },
  ],
  stats: { draws: meshes.length, instances, triangles: Math.round(triangles), labels: plaques.length, lite },
 };
}

export { HOSTEL_BOUNDS, HOSTEL_DISPLAY_NAME, HOSTEL_ENTRY, HOSTEL_ZONE_ID };
