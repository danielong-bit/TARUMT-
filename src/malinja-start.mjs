import {rainTreeRow} from './malinja-trees.mjs';
import { GATE2_WEST_FENCE_JOIN } from "./citc-road-frontage.mjs";
import { makeCurve } from "./campus-packs/campus-road-math.mjs";
import { roadWriter } from "./campus-packs/campus-road-geometry.mjs";
const MALINJA_START = Object.freeze({ x: -158.05, z: 168.27, yaw: -1.01615, pitch: -0.15276, id: "ground" }), MALINJA_ROAD = Object.freeze([[-164.26, 172.72], [-156.74, 170.62], [-143.24, 167.58], [-121.26, 159.74], [-107.12, 152.77], [-102.13, 148.8], [-98.8, 143.1]]), TUMBUHAN_LINK = Object.freeze([[-157.08, 143.14], [-159.58, 156.15], [-156.74, 170.62], [-154.48, 182.91], [-152.3, 197]]), MALINJA_WALK = Object.freeze([[-154.3, 166.25], [-146.77, 162.32], [-126.71, 153.5], [-113.7, 147.6], [-106.96, 142.38], [-98.4, 137.48], [-94.39, 136.21]]), MALINJA_ROUTE = Object.freeze([[MALINJA_START.x, MALINJA_START.z], ...MALINJA_WALK, [-92.6, 134.24]]), ASPHALT_OFFSET = 0.077, ROAD_GROUP = "Malinja approach \xB7 terrain-following roads";
function installMalinjaRoad(T, a, root, grade, {replaceGateApron=false}={}) {
 const g = new T.Group(); g.name = ROAD_GROUP, root.add(g);
 const writer = roadWriter(T, { scene: g, lite: a.lite }, { cell: 64 }), tumbuhan = makeCurve({ points: TUMBUHAN_LINK, width: 8.6, round: 2.7 }), malinja = makeCurve({ points: MALINJA_ROAD, width: 9.1, round: 2.7 }), road = (q, height, color, isWalk = !1) => {
  const width = q.half * 2; for (const [i, A] of q.s.slice(0, -1).entries()) {
   const B = q.s[i + 1], n = Math.max(1, Math.ceil((B - A) / 0.9)); for (let k = 0; k < n; k++) {
    const from = A + (B - A) * k / n, to = A + (B - A) * (k + 1) / n, face = (u, v, h, c) => {
     const poly = [q.at(from, u), q.at(from, v), q.at(to, v), q.at(to, u)];
     (poly[1][0] - poly[0][0]) * (poly[2][1] - poly[0][1]) - (poly[1][1] - poly[0][1]) * (poly[2][0] - poly[0][0]) > 0 && poly.reverse(), writer.face(poly.map(([x, z]) => [x, grade(x, z) + h, z]), c);
    }, strips = Math.ceil(width / 1.45); for (let j = 0; j < strips; j++) face(-width / 2 + j * width / strips, -width / 2 + (j + 1) * width / strips, height, color);
    if (!isWalk && from > 6 && q.length - to > 1.3) {
     for (const side of [-1, 1]) {
      const near = side * (width * 0.5 - 0.13), far = side * (width * 0.5 + 0.062), other = q === malinja ? tumbuhan : malinja;
      if (other.nearest(q.at((from + to) * 0.5, far)).distance < other.half + 0.6) continue;
      face(Math.min(near, far), Math.max(near, far), height + 0.016, Math.floor(from / 1.67) % 2 === 0 ? 12960949 : 4541259); const line = side * (width * 0.5 - 0.31);
      from < 22 && face(line - 0.026, line + 0.026, height + 0.013, 10915920);
     }
     from > 10 && Math.floor(from / 2.6) % 3 === 1 && face(-0.042, 0.042, height + 0.014, 12171949);
    }
   }
  }
 }; road(tumbuhan, 0.068, 7171434), road(malinja, ASPHALT_OFFSET, 7435119), road(makeCurve({ points: MALINJA_WALK, width: 1.86, round: 0.85 }), 0.114, 10592404, !0); const dx = 0.414, dz = 0.207;
 if(!replaceGateApron)for (let j = 0; j < 27; j++) for (let i = 0; i < 18; i++) {
  const x = -96.64 + i * dx + j % 2 * dx * 0.5, z = 133.05 + j * dz; if (Math.hypot((x + 92.93) / 3.77, (z - 136.45) / 3.65) > 1.04) continue;
  const quad = (ax, bz, w, d, h) => [[ax, bz], [ax, bz + d], [ax + w, bz + d], [ax + w, bz]].map(([a2, b]) => [a2, grade(a2, b) + h, b]), seed = (Math.imul(i + 35, 215773) ^ Math.imul(j + 64, 92821)) >>> 0, palette = [9993319, 10585453, 10587768, 11113857, 9599852, 10455406, 11374453];
  writer.face(quad(x, z, dx, dz, 0.109), 7367003), writer.face(quad(x + 7e-3, z + 6e-3, dx - 0.014, dz - 0.012, 0.119), palette[seed % palette.length], 0, [0.89, 0.99, 0.98, 0.93]);
 }
 return writer.finish();
}
function installMalinjaStart(T, a, grade, {replaceGateApron=false}={}) {
 const root = new T.Group(); root.name = "Jalan Tumbuhan \xD7 Jalan Malinja / reference scene", a.scene.add(root), installMalinjaRoad(T, a, root, grade, {replaceGateApron});
 const asphalt = root.getObjectByName(ROAD_GROUP); asphalt.updateWorldMatrix(!0, !0);
 const tireRay = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0), 0, 3), tirePos = new T.Vector3(), tireBox = new T.Box3(), tireUp = new T.Vector3(0, 1, 0), tireNormal = new T.Vector3(), tireTilt = new T.Quaternion();
 function pavement(x, z) {
  const y = grade(x, z); return tireRay.ray.origin.set(x, y + 2, z), tireRay.intersectObject(asphalt, !0).find((hit) => Math.abs(hit.point.y - y - ASPHALT_OFFSET) < 6e-3)?.point.y;
 }
 function seatOnRoad(car, wheels, bearing) {
  const { x, y, z } = car.position, c = Math.cos(bearing), s = Math.sin(bearing), ax = Math.abs(wheels[0].position.x), az = Math.abs(wheels[0].position.z); let h = 0, dx = 0, dz = 0;
  for (const { position: { x: u, z: v } } of wheels) {
   const top = pavement(x + c * u + s * v, z - s * u + c * v); if (!Number.isFinite(top)) return; h += top / 4, dx += Math.sign(u) * top / (4 * ax), dz += Math.sign(v) * top / (4 * az);
  }
  car.quaternion.setFromAxisAngle(tireUp, bearing).multiply(tireTilt.setFromUnitVectors(tireUp, tireNormal.set(-dx, 1, -dz).normalize())), car.position.y = h, car.updateMatrixWorld(!0);
  let adjust = 0; for (const wheel of wheels) {
   wheel.getWorldPosition(tirePos); const top = pavement(tirePos.x, tirePos.z); if (!Number.isFinite(top)) { car.rotation.set(0, bearing, 0), car.position.y = y; return; }
   adjust += (tireBox.setFromObject(wheel, !0).min.y - top) / 4;
  }
  car.position.y -= adjust;
 }
 const boxGeo = new T.BoxGeometry(1, 1, 1), cache = /* @__PURE__ */ new Map(), box = (x, y, z, w, h, d, c, r = 0) => add(boxGeo, x, y, z, w, h, d, c, r);
 function add(g, x, y, z, w, h, d, c, r = 0) {
  const key = g.uuid + c; let o = cache.get(key);
  o || (o = { g, mat: new T.MeshStandardMaterial({ color: c, roughness: c === "#263d43" ? 0.37 : 0.85 }), matrices: [] }, cache.set(key, o)); const temp = new T.Object3D();
  temp.position.set(x, y, z), temp.rotation.y = r, temp.scale.set(w, h, d), temp.updateMatrix(), o.matrices.push(temp.matrix.clone());
 }
 function ab(ax, az, bx, bz, height, thick, col) {
  const x = (ax + bx) / 2, z = (az + bz) / 2, y = grade(x, z); return box(x, y + height, z, Math.hypot(bx - ax, bz - az), thick, thick, col, Math.atan2(az - bz, bx - ax));
 }
 function ground(p2, h, w, d, c, rotation = 0) { return box(p2[0], grade(...p2) + h / 2, p2[1], w, h, d, c, rotation); }
 const fence = [[-153.91, 160.64], [-149.1, 158.66], [-144.2, 157.1], [-137.94, 154.38], [-132.5, 151.95], [-127.5, 149.75], [-122.7, 147.67], [-117.76, 144.4], [-112, 140.65], [-107.25, 137.95], [-102.1, 134.88], replaceGateApron?GATE2_WEST_FENCE_JOIN:[-98.18, 131.43]];
 // The last three bays are built together with the Gate 2 crest panels.
 if(replaceGateApron)fence.splice(-3);
 for (let i = 1; i < fence.length; i++) {
  const A = fence[i - 1], B = fence[i], len = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.floor(len / 0.34); let previous = A; for (let j = 1; j <= n; j++) {
   const k = j / n, p2 = [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k]; j < n && ground(p2, 1.11, 0.047, 0.06, "#828d87");
   for (const [h, d, c] of [[0.15, 0.103, "#c2c5b9"], [0.27, 0.068, "#7c877f"], [1.025, 0.069, "#919891"]]) ab(...previous, ...p2, h, d, c); previous = p2;
  }
  a.block((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, len, 0.26, Math.atan2(A[1] - B[1], B[0] - A[0]));
 }
 for (const p2 of fence)
  ground(p2, 1.31, 0.25, 0.271, "#deded0"), box(p2[0], grade(...p2) + 1.33, p2[1], 0.265, 0.085, 0.27, "#eeebe1");
 const sign = -0.48, p = [-152.15, 161.68], base = grade(...p); for (const i of [-0.78, 0.78]) ground([p[0] + i, p[1] + i * 0.3], 2.94, 0.055, 0.079, "#786d59");
 box(p[0], base + 2.64, p[1], 2.26, 0.64, 0.13, "#805b35", sign), a.sign("TAR UMT", p[0] - 0.025, base + 2.65, p[1] + 0.086, 2.09, 0.52, { yaw: sign, background: "#eeeacb", color: "#993e2f" }), a.sign("JALAN MALINJA", p[0] + 0.29, base + 1.97, p[1] + 0.106, 1.76, 0.281, { yaw: sign, background: "#264d75", color: "#fbf7e8" });
 for (const [x, z, h, w] of [[-151.7, 162.42, 1.02, 0.66], [-153.63, 162.9, 0.86, 0.56], [-151.1, 162.55, 0.43, 0.31]])
  ground([x, z], h, w, 0.34, "#949a97"), box(x, grade(x, z) + h * 0.55, z + 0.176, w * 0.89, h * 0.72, 0.036, "#7c8585"), a.block(x, z, w + 0.014, 0.376);
 const LP = [-148.98, 161.9];
 ground(LP, 7.55, 0.18, 0.177, "#a2a8a3"), ground(LP, 0.53, 0.38, 0.38, "#afb1a7"), box(LP[0], grade(...LP) + 7.46, LP[1] + 0.46, 0.16, 0.15, 1.03, "#979f9e"), box(LP[0], grade(...LP) + 7.38, LP[1] + 0.92, 0.23, 0.119, 0.366, "#bac0b4"), a.block(...LP, 0.29, 0.29);
 const trees=rainTreeRow(T,root,a,grade);
 for(let j=0;j<(replaceGateApron?13:16);j++){
  // Leave the parasol, folding leaf and portico lettering unobstructed.
  const corner=replaceGateApron&&j===12;
  const x=corner?-109.6:j===15?-103.45:-155+j*3.9;
  const z=corner?136.75:j===15?132.56:157.6-j*1.52+Math.sin(j*1.9)*1.4;
  trees.tree(x,z,j===15?8.6:6.84+(j%4)*.91,j);
  a.block(x,z,.49,.49);
 }
 trees.finish();
 for (let j = 0; j < 22; j++) {
  const x = -144 + j * 1.73, z = 176.32 - j * 0.586, y = grade(x, z);
  box(x, y + 0.53, z, 1.82, 1.06, 0.51, j % 3 === 0 ? "#777d72" : "#656d63", 0.328), box(x, y + 1.072, z, 1.83, 0.095, 0.64, "#929285", 0.328);
  for (let k = 0; k < 3; k++) box(x, y + 0.19 + k * 0.285, z - 0.265, 1.62, 0.022, 0.043, "#4e574e", 0.328); a.block(x, z, 1.82, 0.52, 0.328);
 }
 const houseWidth = 4.13, houseDepth = 5.5, houseYaw = 0.328; for (let j = 0; j < 8; j++) {
  const x = -136.5 + j * 4.13, z = 180.1 - j * 1.522, y = grade(x, z);
  box(x, y + 1.87, z, houseWidth, 3.74, houseDepth, j % 2 ? "#dccbb2" : "#ded8c1", houseYaw), a.block(x, z, houseWidth, houseDepth, houseYaw);
  const roof = new T.Mesh(new T.ConeGeometry(2.5, 1.38, 4), new T.MeshStandardMaterial({ color: j % 2 ? 8736838 : 9657677, roughness: 0.86 }));
  roof.rotation.y = houseYaw + Math.PI / 4, roof.scale.set(1.437, 1, 1.745), roof.position.set(x, y + 4.34, z), roof.castShadow = !a.lite, root.add(roof);
 }
 const parked=new Map();
 function vehicle(x, z, w, h, l, bearing, isBus = !1, paint2 = "#b4bbb9") {
  const v = new T.Group(), y = grade(x, z); v.position.set(x, y + 0.012, z), v.rotation.y = bearing;
  const wheels = [], m = (s) => new T.MeshStandardMaterial({ color: s, roughness: s === "#263d43" ? 0.32 : 0.58 }), P = (dx, b, c, ww, hh, ll, color) => {
   const o = new T.Mesh(boxGeo, m(color)); o.position.set(dx, b, c), o.scale.set(ww, hh, ll), o.castShadow = !a.lite, o.receiveShadow = !0, v.add(o);
  }, body = isBus ? "#b5496d" : paint2;
  P(0, h * 0.345, 0, w, h * 0.53, l, body), P(0, h * 0.746, isBus ? 0 : -0.13, w * 0.947, h * 0.287, isBus ? l * 0.95 : l * 0.63, "#263d43"), isBus ? (P(0, h * 0.752, l * 0.482, w * 0.86, h * 0.244, 0.024, "#405865"), P(0, h * 0.866, l * 0.493, w * 0.46, 0.089, 0.03, "#9c5570"), P(-w * 0.542, h * 0.736, l * 0.421, 0.153, 0.196, 0.149, "#454646"), P(w * 0.542, h * 0.736, l * 0.421, 0.153, 0.196, 0.149, "#454646")) : P(0, h * 0.626, 0.35, w * 0.82, 0.105, l * 0.62, body), P(0, h * 0.906, isBus ? 0 : -0.13, w * 0.94, h * 0.088, isBus ? l * 0.95 : l * 0.65, body);
  for (const s of [-1, 1]) {
   for (const z2 of [-l * 0.29, l * 0.29]) {
    const o = new T.Mesh(new T.CylinderGeometry(h * 0.156, h * 0.156, 0.19, 10), m("#292d2b"));
    if (o.rotation.z = Math.PI / 2, o.position.set(s * w * 0.495, h * 0.155, z2), v.add(o), wheels.push(o), !a.lite) {
     const hub = new T.Mesh(new T.CylinderGeometry(h * 0.099, h * 0.099, 0.021, 10), m("#92999b")); hub.rotation.z = Math.PI / 2, hub.position.set(s * (w * 0.495 + 0.098), h * 0.155, z2), v.add(hub);
    }
   }
   if (P(s * w * 0.33, h * 0.46, l * 0.501, w * 0.175, 0.12, 0.041, "#efede0"), P(s * w * 0.35, h * 0.443, -l * 0.501, w * 0.152, 0.102, 0.038, "#8c3835"), isBus || P(s * w * 0.498, h * 0.65, l * 0.15, 0.136, 0.071, 0.15, "#343d41"), isBus) for (const i of [-2, -1, 0, 1, 2]) P(s * w * 0.453, h * 0.722, i * l * 0.159, 0.026, h * 0.34, 0.043, "#ba597b");
  }
  P(0, h * 0.32, l * 0.501, w * 0.9, 0.16, 0.036, "#414444"), seatOnRoad(v, wheels, bearing), a.block(x, z, w, l, bearing);
  // Wheel seating runs in car space first. Bake these parked, rigid cars
  // into three shared batches rather than drawing every hub separately.
  v.updateMatrix();
  for(const part of v.children){
   part.updateMatrix();
   const isBox=part.geometry===boxGeo,key=isBox?part.material.roughness:'tire';
   if(!parked.has(key))parked.set(key,{geo:isBox?boxGeo:new T.CylinderGeometry(1,1,1,10),items:[]});
   const transform=v.matrix.clone().multiply(part.matrix);
   if(!isBox){const {radiusTop:r,height}=part.geometry.parameters;transform.scale(new T.Vector3(r,height,r));}
   parked.get(key).items.push([transform,part.material.color]);
  }
 }
 vehicle(-133.4, 166.84, 1.63, 2.33, 5.82, -1.21, !0), vehicle(-141.76, 169.55, 1.42, 1.1, 2.79, -1.26), vehicle(-125.8, 163.75, 1.41, 1.17, 2.74, -1.18);
 for (const [i, [x, z, y]] of [[-145.05, 166.96, -1.28], [-139.32, 164.45, -1.22], [-127.95, 160.77, -1.21], [-121.87, 158.41, -1.16], [-115.12, 156.15, -1.1], [-110.42, 153.56, -0.95]].entries())
  vehicle(x, z, 1.18, i % 3 === 1 ? 1.17 : 1.029, 2.45, y + Math.PI, !1, ["#343943", "#53636d", "#ccc8b7", "#635257", "#7d8382", "#3c4b52"][i]);
 for(const {geo,items} of parked.values()){
  const batch=new T.InstancedMesh(geo,new T.MeshStandardMaterial({roughness:geo===boxGeo?.54:.68}),items.length);
  items.forEach(([m,c],i)=>{batch.setMatrixAt(i,m);batch.setColorAt(i,c);});
  batch.name='Malinja / parked vehicles'; batch.castShadow=!a.lite;batch.receiveShadow=true;root.add(batch);
 }
 const coneGeo = new T.CylinderGeometry(0.024, 0.199, 0.43, 9); for (const [x, z] of replaceGateApron?[]:[[-87.35, 134.9], [-87.8, 136.37], [-88.65, 138.24], [-89.95, 140.05]]) {
  const y = grade(x, z) + 0.065; box(x, y + 0.024, z, 0.34, 0.043, 0.34, "#353639"), add(coneGeo, x, y + 0.237, z, 1, 1, 1, "#c8784d"), a.block(x, z, 0.28, 0.28);
 }
 for (const [x, z, az, label] of replaceGateApron ? [] : [[-95.71, 131.68, -0.32, "\u2196  CITC  /  GATE 2"], [-95.1, 119.34, 0, "\u2190  CYBER CENTRE"]])
  ground([x - 0.61, z], 2, 0.054, 0.054, "#646c68"), ground([x + 0.61, z], 2, 0.054, 0.054, "#646c68"), a.sign(label, x, grade(x, z) + 2.03, z + 0.037, 1.96, 0.427, { yaw: az, background: "#31556b", color: "#fbf5e4" });
 for (const o of cache.values()) {
  const mesh = new T.InstancedMesh(o.g, o.mat, o.matrices.length);
  o.matrices.forEach((m, i) => mesh.setMatrixAt(i, m)), mesh.castShadow = !a.lite, mesh.receiveShadow = !0, mesh.computeBoundingSphere(), root.add(mesh);
 }
 const paint = new T.BufferGeometry(), coords = [], faces = [], colors = [];
 function stripe(A, B, width) {
  const l = Math.hypot(B[0] - A[0], B[1] - A[1]), dx = (B[1] - A[1]) / l * width / 2, dz = (A[0] - B[0]) / l * width / 2, n = Math.ceil(l / 0.55), f = (i, s) => [A[0] + (B[0] - A[0]) * i / n + s * dx, A[1] + (B[1] - A[1]) * i / n + s * dz];
  for (let i = 0; i < n; i++) {
   const j = coords.length / 3; for (const [x, z] of [f(i, -1), f(i, 1), f(i + 1, 1), f(i + 1, -1)]) {
    coords.push(x, grade(x, z) + 0.126, z); const fade = 0.72 + 0.23 * Math.sin(x * 21 + z * 13.1) ** 2; colors.push(fade, fade, fade * 0.98);
   }
   faces.push(j, j + 1, j + 2, j, j + 2, j + 3);
  }
 }
 stripe([-161.25, 164.89], [-154.67, 167.3], 0.236), stripe([-161.25, 164.89], [-160.32, 170.88], 0.214), stripe([-161.25, 164.89], [-157.62, 170.19], 0.166), stripe([-158.27, 165.98], [-155.32, 169.11], 0.121), paint.setAttribute("position", new T.Float32BufferAttribute(coords, 3)), paint.setAttribute("color", new T.Float32BufferAttribute(colors, 3)), paint.setIndex(faces), paint.computeVertexNormals();
 const marking = new T.Mesh(paint, new T.MeshStandardMaterial({ color: "#b6a253", vertexColors: !0, roughness: 1, side: T.DoubleSide }));
 return marking.receiveShadow = !0, root.add(marking), { id: "malinja-start", displayName: "Jalan Tumbuhan \xB7 Jalan Malinja", status: "photo-exterior", bounds: [-173, 150, -134, 183] };
}
export { MALINJA_ROAD, MALINJA_ROUTE, MALINJA_START, MALINJA_WALK, TUMBUHAN_LINK, installMalinjaRoad, installMalinjaStart };
