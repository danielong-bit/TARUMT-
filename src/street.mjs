import {buildNow} from "./build-stages.mjs";
import { installGateCourt } from "./south-courts.mjs";
import { gateAngle, gatePoint } from "./gate-alignment.mjs";
import { gateHomeFinishes } from "./gate-homes.mjs";
import { buildGateEntryEdges } from "./gate-entry-edge.mjs";
import { buildGateWayfinding } from "./gate-wayfinding.mjs";
import { buildGateFrontageFence } from "./gate-frontage-fence.mjs";

// A run contains one colour of the alternating kerb. Retain all six faces,
// the stone-local UVs and separate vertices so grading can bend each stone.
// The caller supplies the same yaw and unit-stone scale as a single box.
function kerbRun(T,box,n){
 const g=new T.BufferGeometry(),vertices=box.attributes.position.count;
 for(const [name,attr] of Object.entries(box.attributes)){
  const data=new Float32Array(n*attr.array.length);
  for(let i=0;i<n;i++){
   const start=i*attr.array.length;
   data.set(attr.array,start);
   if(name==='position')for(let j=0;j<vertices;j++)data[start+j*3]+=2*i-(n-1);
  }
  g.setAttribute(name,new T.BufferAttribute(data,attr.itemSize));
 }
 const src=box.index.array,index=new Uint16Array(n*src.length);
 for(let i=0;i<n;i++)for(let j=0;j<src.length;j++)index[i*src.length+j]=src[j]+vertices*i;
 g.setIndex(new T.BufferAttribute(index,1));
 return g;
}
function buildStreet(...args){return buildNow(buildStreetStages(...args));}
export function* buildStreetStages(T, a, gx, gz) {
 const { scene, present, after, box, flat, mat, block } = a, P = Math.PI, asphalt = mat("gate asphalt", "#565954"), drain = mat("street drain", "#383c38"), curb = mat("street curb concrete", "#bfbfb4"), dark = mat("street kerb dark", "#333733"), yellow = mat("street junction paint", "#cda744"), white = mat("street lane paint", "#c5c3b8"), tile = mat("street sidewalk", "#a3a095"), copper = mat("terracotta roof", "#a67a6a"), green = mat("street verge", "#727c3d"), olive = mat("street hedge", "#5a683c"), black = mat("street rail", "#323837"), steel = mat("street galvanized metal", "#919690"), skew = 0.045, kerbGuide = (u, opposite = !1) => (opposite ? 34 : 16) - u * skew, kerbFront = (u, opposite = !1) => kerbGuide(u, opposite) + (opposite ? 1 : -1) * 0.14, o = (x, z) => [gx + x, gz + z], pave = (x, z, w, d, m, y = 0.096) => flat(...o(x, z), w, d, m, y), b = (x, y, z, w, h, d, m, angle = 0) => box(gx + x, y, gz + z, w, h, d, m, angle), barrier = (x, z, w, d) => block(...o(x, z), w, d);
 function line(x, z, xx, zz, w, m, y = 0.11) { const d = Math.hypot(xx - x, zz - z), q = b((x + xx) / 2, y, (z + zz) / 2, w, 8e-3, d, m, Math.atan2(xx - x, zz - z)); return q.receiveShadow = !0, q; }
 function streetBed(y, m) {
  const p = [], uv = [], idx = [], mix = (a2, b2, t) => a2 + (b2 - a2) * t, far2 = (u) => mix(36.8, 31.174, (u + 92) / 130);
  function rows(a2, b2, n, r2, low, high) {
   let last = -1; for (let i = 0; i <= n; i++) {
    const u = mix(a2, b2, i / n), start = p.length / 3; for (let j = 0; j <= r2; j++) { const v = mix(low(u), high(u), j / r2); p.push(gx + u, y, gz + v), uv.push(u / 42, v / 42); }
    if (i) for (let j = 0; j < r2; j++) { const a3 = last + j, b3 = start + j; idx.push(a3, a3 + 1, b3, a3 + 1, b3 + 1, b3); }
    last = start;
   }
  }
  for (const [a2, b2, v0, v1] of [[-92, -13.9, 20, 16], [-13.9, 13.9, 16, 15.75], [13.9, 38, 15.75, 14.602]]) {
   const near2 = (u) => mix(v0, v1, (u - a2) / (b2 - a2)), curbNear = (u) => Math.min(near2(u), kerbFront(u) - 0.03), cuts = a2 === -92 ? [a2, -82, b2] : [a2, b2];
   for (let j = 1; j < cuts.length; j++) {
    const x = cuts[j - 1], xx = cuts[j], frontage = a2 !== -13.9 && x >= -82; rows(x, xx, Math.ceil((xx - x) / 1.35), Math.ceil(22 / 1.35), frontage ? curbNear : near2, far2);
   }
   a2 === -13.9 && rows(a2, b2, Math.ceil((b2 - a2) / 1.35), 1, () => 14.75, near2);
  }
  const geom = new T.BufferGeometry();
  geom.setAttribute("position", new T.Float32BufferAttribute(p, 3)), geom.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)), geom.setIndex(idx), geom.computeVertexNormals();
  const mesh = new T.Mesh(geom, m); mesh.name = "Gate 1 / transverse street asphalt", mesh.receiveShadow = !0, scene.add(mesh);
 }
 a.scene.userData.campusMalinjaRecurve = !0, streetBed(0.076, asphalt); const dashShape = new T.BoxGeometry(1, 1, 1, 1, 1, 6); for (let i = -85; i < 34.6; i += 7.8) {
  if (i > -16 && i < 16) continue; const f = (x) => 26 - x * skew, dash = line(i, f(i), i + 3.4, f(i + 3.4), 0.104, white, 0.084); dash.geometry = dashShape, dash.userData.gradeSurface = !0;
 }
 yield;
 const kerbs=new Map(),unitStone=new T.BoxGeometry();
 for (const [lo, hi] of [[-82, -14.03], [14.03, 38]]) {
  const edge = (x) => kerbGuide(x), far2 = (x) => kerbGuide(x, !0), mid = (lo + hi) / 2, d = hi - lo, count = Math.ceil(d / 0.61), yaw = Math.atan(skew), length = Math.hypot(d, d * skew), footwayShape = new T.BoxGeometry(1, 1, 1, Math.ceil(count / 2), 1, 2);
  for (const [f, s] of [[edge, -1], [far2, 1]]) {
   const slab = b(mid, 0.0175, f(mid) + s * 1.32, length, 0.275, 2.12, tile, yaw); slab.geometry = footwayShape, slab.userData.gradeSurface = !0, slab.castShadow = slab.receiveShadow = !1;
   // Keep the batches under ten metres for local visibility and shadows.
   for(let first=0;first<count;first+=16)for(let color=0;color<2;color++){
    const i=first+color,n=Math.ceil((Math.min(count,first+16)-i)/2);
    if(!n)continue;
    if(!kerbs.has(n))kerbs.set(n,kerbRun(T,unitStone,n));
    const x=lo+(i+n-.5)*d/count;
    const stone=b(x,.0575,f(x)+s*.27,length/count,.275,.26,color?curb:dark,yaw);
    stone.geometry=kerbs.get(n);stone.userData.gradeSurface=true;
   }
  }
 }
 const l = -7.2, r = 12.2, near = 17.3, far = 27.6; for (const [x, z, xx, zz] of [[l, near, r, near], [l, far, r, far], [l, near, l, far], [r, near, r, far]]) line(x, z, xx, zz, 0.116, yellow, 0.084);
 for (const dir of [-1, 1]) for (let offset = -7; offset < 17; offset += 4.9) {
  const min = dir === 1 ? Math.max(near, near + l - offset) : Math.max(near, near + offset - r), max = dir === 1 ? Math.min(far, near + r - offset) : Math.min(far, near + offset - l);
  max > min && line(offset + dir * (min - near), min, offset + dir * (max - near), max, 0.106, yellow, 0.085);
 }
 for (const s of [-1, 1]) {
  for (let j = 0; j < 17; j++) {
   if (s>0 && j>=5 && j<14) continue; // flush mouth of the Arena lane
   const z = 4.75 + j * 0.58, x = s * (12.32 + Math.max(0, j - 10) * 0.27); if (b(x, 0.124, z, 0.25, 0.19, 0.575, j % 2 ? dark : curb, -s * 0.03), j % 4 === 0) {
    b(x - s * 0.38, 0.103, z, 0.32, 0.018, 0.44, drain); for (let k = -2; k <= 2; k++) b(x - s * 0.38, 0.117, z + k * 0.07, 0.27, 0.01, 0.016, steel);
   }
  }
  const end = s>0 ? 7.35 : 10.78;
  b(s*15.62,.12,(1.26+end)/2,5.65,.19,end-1.26,green);
  barrier(s*15.65,s>0?4.28:5.6,4,s>0?5.96:8.6);
 }
 yield;
 if(a.highRelief){
  buildGateEntryEdges(T,a,gx,gz);yield;
  buildGateFrontageFence(T,a,gx,gz);yield;
 }
 let seed = 486431;
 const rand = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296, leaf = new T.IcosahedronGeometry(1, 1), shade = [3622188, 4609076, 5596224, 6450239, 7371335];
 function clusters(n, group, settings) {
  const q = new T.InstancedMesh(leaf, new T.MeshStandardMaterial({ color: 16777215, roughness: 0.97 }), n), dummy = new T.Object3D(); for (let i = 0; i < n; i++) {
   const { x, z, y, sx: sx2, sy, sz: sz2, t } = settings();
   const plantedZ=x>0 ? 1.5+(z-1.5)*.53 : z;
   dummy.position.set(gx + x, y, gz + plantedZ), dummy.scale.set(sx2, sy, sz2), dummy.rotation.set(rand() * 2, rand() * P, rand()), dummy.updateMatrix(), q.setMatrixAt(i, dummy.matrix), q.setColorAt(i, new T.Color(shade[t ?? shade.length * rand() | 0]));
  }
  q.castShadow = !0, q.receiveShadow = !0, q.computeBoundingSphere(), group.add(q);
 }
 clusters(182, scene, () => {
  const s = rand() < 0.5 ? -1 : 1, z = 1.5 + rand() * 8.35;
  return { x: s * (13.11 + rand() * 1.62), z, y: 0.42 + rand() * 0.19, sx: 0.28 + rand() * 0.32, sy: 0.26 + rand() * 0.23, sz: 0.31 + rand() * 0.28 };
 }), clusters(85, after, () => ({ x: (rand() < 0.5 ? -1 : 1) * (13.15 + rand() * 1.44), z: 2 + rand() * 10, y: 0.62 + rand() * 0.46, sx: 0.3 + rand() * 0.4, sy: 0.29 + rand() * 0.5, sz: 0.33 + rand() * 0.4, t: 1 })), installGateCourt(T, a, gx, gz);
 yield;
 const terracotta = mat("shop terracotta roof", "#8e5146"), homes = gateHomeFinishes(T), pitch = 0.205, footing = 0.7, depth = 8.9, halfRun = 2.38, lift = 0.51, roofGauge = 0.14, heights = [3.6, 4.03, 4.46], walls = heights.map((h) => {
  const skin = new T.BoxGeometry(1, 1, 1, 1, 1, 2), p = skin.attributes.position; for (let v = 0; v < p.count; v++) if (p.getY(v) > 0) {
   const run = halfRun - depth * Math.abs(p.getZ(v)), soffit = lift + run * Math.tan(pitch) - roofGauge * 0.5 / Math.cos(pitch); p.setY(v, 0.5 + (soffit + 0.015) / (h + footing));
  }
  return skin.computeVertexNormals(), skin;
 }); for (let i = 0; i < 13; i++) {
  yield;
  const x = -41 + i * 6.05, z = 41.1 - x * 0.04, h = heights[i % 3], front = z - 4.47, pin = gatePoint(gx + x, gz + front, a.withCampusAxes ? gateAngle : 0, [gx, gz]), part = (...args) => {
   const q = b(x, ...args); return q.userData.gradeAnchor = pin, q;
  };
  part((h - footing) / 2, z, 5.88, h + footing, depth, mat("street plaster", homes.palette(i).wall)).geometry = walls[i % 3], barrier(x, z, 5.88, depth), homes.add(a, gx + x, gz + front, h, pin, i);
  for (const side of [-1, 1]) { const roof = part(h + lift, z + side * halfRun, 6.02, roofGauge, 4.96, i % 3 === 1 ? copper : terracotta); roof.rotation.x = side * pitch; }
 }
 for (const [x, z, s] of [[-13.9, 13.2, 1], [20.8, 13.1, -1], [-31.7, 32.6, 1], [25.7, 31, -1]]) {
  const pole = new T.Mesh(new T.CylinderGeometry(0.045, 0.077, 7.6, 10), steel); pole.position.set(gx + x, 3.86, gz + z), pole.castShadow = !0, scene.add(pole);
  const arm = b(x + s * 0.49, 7.43, z, 1.07, 0.066, 0.065, steel); arm.rotation.z = s * 0.2, b(x + s * 1.01, 7.51, z, 0.36, 0.087, 0.22, black);
 }
 const stop = new T.Mesh(new T.CircleGeometry(0.4, 8, P / 8), new T.MeshStandardMaterial({ color: 10173493, roughness: 0.92 })), [sx, sz] = o(-7.3, -5.6);
 stop.position.set(sx, 1.83, sz), scene.add(stop); const rim = new T.Mesh(new T.CircleGeometry(0.435, 8, P / 8), white); rim.position.set(sx, 1.83, sz - 4e-3), scene.add(rim), b(-7.3, 0.84, -5.63, 0.046, 1.62, 0.049, steel); const label = a.sign("STOP", sx, 1.83, sz + 5e-3, 0.67, 0.155, { background: "#9b3c35" });
 label && (label.castShadow = !1);
 buildGateWayfinding(T, a, gx, gz, steel);
 for (const [x, z] of [[4.8, 24], [-12.5, 13.1], [17.1, 19.6]]) {
  const q = new T.Mesh(new T.CylinderGeometry(0.29, 0.29, 0.011, 18), drain); q.position.set(gx + x, 0.092, gz + z), q.receiveShadow = !0, scene.add(q);
 }
 for (let i = 0; i < 64; i++) {
  const s = rand() < 0.5 ? -1 : 1, z = rand() * 24, x = s * (9.85 + rand() * 4.01), q = b(x, 0.12, z, 0.075 + rand() * 0.15, 0.013, 0.05 + rand() * 0.11, i % 2 ? olive : dark, rand() * P);
  after.add(q);
 }
}
export { buildStreet };
