import { campusProfile } from "./campus-height.mjs";
import { grainSide, grainBase64 } from "./library-concrete-grain.mjs";
const LIBRARY_LIFT = 1.2, LIBRARY_DECK = LIBRARY_LIFT + 0.093, LIBRARY_STAIR = { upper: 16.5, tread: 0.27, landing: 1.52, count: 15, split: 8, width: 9.6, lowerWidth: 10.1 }, { upper, tread, landing, count, split, width, lowerWidth } = LIBRARY_STAIR, LIBRARY_STAIR_FRONT = upper + tread * (count - 1) + landing, LIBRARY_FORECOURT = { near: LIBRARY_STAIR_FRONT, far: 23.7, width: 12.3 };
function libraryTreads() {
 let v = LIBRARY_STAIR_FRONT; return Array.from({ length: count }, (_, i) => {
  const n = i + 1, d = n === split ? landing : tread, center = v - d / 2;
  return v -= d, { id: "library-stair-" + n, v: center, w: n <= split ? lowerWidth : width, d, y: LIBRARY_DECK * n / (count + 1), landing: n === split };
 });
}
function libraryEntryGrade(T, a, anchor) {
 const [x, z] = anchor, g = new T.Group(); g.name = "Library / east steps and forecourt", g.userData.gradeAnchor = anchor, g.position.set(x, 0, z), g.rotation.y = Math.PI * 0.5, a.scene.add(g);
 const solid = new T.BoxGeometry(1, 1, 1), groups = /* @__PURE__ */ new Map(), coord = (u, v) => [x + v, z - u], concrete = new T.MeshStandardMaterial({ color: "#ffffff", roughness: 0.81, polygonOffset: !0, polygonOffsetFactor: -1 }), paint = (name, color, draw, repeats) => {
  const mat = concrete.clone(); if (mat.name = name, mat.color.set(color), typeof document > "u") return mat; const c = document.createElement("canvas"); c.width = c.height = 192;
  const ctx = c.getContext("2d", { willReadFrequently: !0 }); if (draw(ctx, 192, 192), name === "Library ceramic pavers") {
   const img = ctx.getImageData(0, 0, c.width, c.height), g2 = atob(grainBase64); for (let y = 0; y < c.height; y++) for (let x2 = 0; x2 < c.width; x2++) {
    const sample = Math.floor(y * grainSide / c.height) * grainSide + Math.floor(x2 * grainSide / c.width), k = 1 + Math.max(-0.07, Math.min(0.07, (g2.charCodeAt(sample) - 100) * 85e-5)), j = (y * c.width + x2) * 4;
    img.data[j] *= k, img.data[j + 1] *= k, img.data[j + 2] *= k;
   }
   ctx.putImageData(img, 0, 0);
  }
  const map = new T.CanvasTexture(c);
  return map.colorSpace = T.SRGBColorSpace, map.wrapS = map.wrapT = T.RepeatWrapping, map.repeat.set(...repeats), map.anisotropy = 4, mat.color.set("#ffffff"), mat.map = map, mat;
 }, tile = paint("Library ceramic pavers", "#b89883", (ctx, w, h) => {
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {
   const u = i * w / 8, v = j * h / 8, k = (j * 205 + i * 47 + i * j * 3) % 19 - 9;
   ctx.fillStyle = "rgb(" + [202 + k, 200 + k, 194 + k].join(",") + ")", ctx.fillRect(u, v, w / 8, h / 8), ctx.fillStyle = "#ebe9e3", ctx.fillRect(u, v, w / 8, 1.5), ctx.fillRect(u, v, 1.5, h / 8), ctx.fillStyle = "#6b727842", ctx.fillRect(u + w / 8 - 2, v, 2, h / 8);
  }
 }, [3, 1]), treadTile = tile.clone(); treadTile.name = "Library ceramic stair treads", tile.map && (treadTile.map = tile.map.clone(), treadTile.map.repeat.y = 0.125, treadTile.map.needsUpdate = !0);
 const landingTile = tile.clone();
 landingTile.name = "Library ceramic half landing", tile.map && (landingTile.map = tile.map.clone(), landingTile.map.repeat.y = 0.25, landingTile.map.needsUpdate = !0);
 const m = new T.Matrix4(), clr = new T.Color(), batch = (u, y, v, w, h, d, c, mat = concrete) => {
  const b = groups.get(mat) ?? []; groups.set(mat, b), b.push([new T.Matrix4().makeScale(w, h, d).setPosition(u, y, v), c]);
 }, st = libraryTreads(), bottom = LIBRARY_STAIR_FRONT, addSupport = (id, u, v, w, d, y, priority = 20) => {
  const [sx, sz] = coord(u, v); a.support({ id, x: sx, z: sz, w: d, d: w, y, priority, gradeAnchor: anchor });
 }, wall = (u, v, w, d, lo, hi) => {
  const [wx, wz] = coord(u, v); a.block(wx, wz, d, w, 0, { minY: lo, maxY: hi, gradeAnchor: anchor });
 }; addSupport("library-level-g", 0, 0, 24, 33, LIBRARY_DECK), batch(0, 0.55, 0, 24, 1.2, 33, "#a6998a");
 for (const [u, v, w, d] of [ [-11.96, 0, 0.18, 33], [11.96, 0, 0.18, 33], [0, -16.4, 24, 0.2], [-8.4, 16.39, 7.2, 0.24], [8.4, 16.39, 7.2, 0.24] ]) wall(u, v, w, d, -0.15, LIBRARY_DECK - 0.1);
 for (const { id, v, w, d, y, landing: landing2 } of st) {
  addSupport(id, 0, v, w, d, y), batch(0, (y - 0.125) * 0.5, v, w, y + 0.085, d, "#b3a496"), batch(0, y - 0.018, v, w, 0.036, d, "#ffffff", landing2 ? landingTile : treadTile);
  const rise = LIBRARY_DECK / (count + 1); batch(0, y - rise / 2, v + d / 2 + 2e-3, w, rise - 8e-3, 5e-3, "#dedcd2", treadTile);
  for (const side of [-1, 1]) batch(side * (w / 2 - 0.095), y + .002, v, 0.146, .004, d-.14, "#787c7c"); batch(0, y + .002, v + d * 0.5 - 0.035, w, .004, 0.07, "#62676a");
 }
 const apron = LIBRARY_FORECOURT; a.scene.userData.libraryPavingCuts = [
  { west: x + upper, east: x + apron.near, north: z - width / 2, south: z + width / 2 }, { west: x + apron.near, east: x + apron.far, north: z - apron.width / 2, south: z + apron.width / 2 }
 ];
 // The centre follows the same ground datum as the approach. Leave the two
 // reflective side pads level and taper their inner edges into the path.
 const pad=new T.PlaneGeometry(apron.width,apron.far-apron.near,48,10);
 pad.rotateX(-Math.PI/2);
 pad.translate(0,0,(apron.near+apron.far)/2);
 const pos=pad.attributes.position;
 for(let i=0;i<pos.count;i++){
  const u=pos.getX(i),v=pos.getZ(i);
  const slope=campusProfile(x+v,z-u)-campusProfile(x,z)+.007;
  const blend=Math.max(0,Math.min(1,(Math.abs(u)-1.03)/.38));
  pos.setY(i,slope+blend*(.047-slope));
 }
 pad.computeVertexNormals();
 const landingMesh=new T.Mesh(pad,tile);
 landingMesh.receiveShadow=true;
 g.add(landingMesh);
 const brick = paint("Library retaining brick", "#924e3d", (ctx, w, h) => {
  ctx.fillStyle = "#ac8375", ctx.fillRect(0, 0, w, h); for (let j = 0; j < 8; j++) for (let i = -1; i < 7; i++) {
   const p = ((i + 7) * 9 + j * 17) % 16, k = j % 2 * w / 14; ctx.fillStyle = "rgb(" + [125 + p, 65 + p, 47 + p].join(",") + ")", ctx.fillRect(i * w / 7 + k, j * h / 8, w / 7 - 2, h / 8 - 2);
  }
 }, [2, 1]); for (const s of [-1, 1])
  batch(s * 8.43, 0.487, 16.506, 7.1, 1.015, 0.029, "#e4c8bc", brick), batch(s * 8.43, 0.995, 16.529, 7.1, 0.091, 0.11, "#a79580"), batch(s * 11.996, 0.444, 0.35, 0.038, 0.908, 32.1, "#dfd4bf", brick), batch(s * 12.028, 0.957, 0.35, 0.09, 0.081, 32.5, "#a39283"), batch(s * 9.87, 0.022, 18.44, 3.28, 0.04, 3.7, "#f8eee1", tile);
 const greens = ["#768342", "#8b9950", "#7e9445", "#697c43", "#929f57"], leaves = []; for (const sign of [-1, 1]) for (let j = 0; j < 7; j++) {
  const d = (bottom - 16.5) / 7, u = (j < 3 ? 6.52 : 6.74) * sign, v = 16.5 + d * (j + 0.5), y = 1.48 - j * 0.148, w = 3.25;
  batch(u, (y - 0.06) * 0.5, v, w, y + 0.06, d, "#ffffff", brick), batch(u, y + 0.033, v, w + 0.067, 0.066, d, "#dedbd1"), batch(u, y + 0.073, v, w - 0.14, 0.038, d - 0.11, "#4d4330"), wall(u, v, w, d, -0.1, y + 0.38);
  for (let k = 0; k < 11; k++) {
   const q = k, r = (k % 2 - 0.5) * 0.1; leaves.push([
    u + (q - 5) * 0.265, y + 0.214 + 0.022 * Math.sin(q + j), v + r, 0.41, 0.36 + 0.055 * Math.cos(q * 2), 0.57, greens[(k + j) % greens.length]
   ]), k % 3 === 0 && leaves.push([u + (q - 5) * 0.265 + 0.12, y + 0.318, v + 0.197, 0.22, 0.193, 0.236, greens[(k + j + 2) % greens.length]]);
  }
 }
 for (const u of [-5.82, 5.82]) {
  batch(u, 0.05, bottom + 0.64, 0.27, 0.013, 0.98, "#524e47"); for (let i = 0; i < 11; i++) batch(u, 0.058, bottom + 0.18 + i * 0.093, 0.248, 0.013, 0.022, "#888279");
 }
 for (let i = 0; i < 13; i++) if(Math.abs(i-6)>1) batch(-5.88 + i * 0.98, 0.048, apron.far - 0.13, 0.73, 3e-3, 0.022, "#a09184");
 const hedge = new T.InstancedMesh(new T.IcosahedronGeometry(0.5, 1), concrete, leaves.length); leaves.forEach(([u, y, v, w, h, d, c], i) => {
  hedge.setMatrixAt(i, m.makeScale(w, h, d).setPosition(u, y, v)), hedge.setColorAt(i, clr.set(c));
 }), hedge.castShadow = hedge.receiveShadow = !0, hedge.computeBoundingSphere(), g.add(hedge), forecourtStandards(T, a, g, batch, bottom); for (const [mat, arr] of groups) {
  const o = new T.InstancedMesh(solid, mat, arr.length);
  arr.forEach(([mx, c], i) => { o.setMatrixAt(i, mx), o.setColorAt(i, clr.set(c)); }), o.castShadow = o.receiveShadow = !0, o.computeBoundingSphere(), g.add(o);
 }
 return g;
}
function forecourtStandards(T, a, g, batch, bottom) {
 const fittings = [], globes = [], v = bottom - (bottom - upper) / 14, y = 1.48 - 6 * 0.148 + 0.092, porcelain = "#dee5dc", trim = "#aaa48d", seal = "#64594d"; for (const u of [-7.96, 7.96]) {
  const tube = (x1, h1, x2, h2, r, c = porcelain) => {
   const dx = x2 - x1, dy = h2 - h1, matrix = new T.Matrix4().makeRotationZ(-Math.atan2(dx, dy));
   matrix.scale(new T.Vector3(r, Math.hypot(dx, dy), r)), fittings.push([matrix.setPosition(u + (x1 + x2) / 2, y + (h1 + h2) / 2, v), c]);
  };
  batch(u, y + 0.09, v, 0.36, 0.2, 0.36, "#b8ae99"), tube(0, 0.18, 0, 0.228, 0.147, seal), tube(0, 0.228, 0, 0.52, 0.093), tube(0, 0.52, 0, 0.556, 0.102, trim), tube(0, 0.556, 0, 3.33, 0.059), tube(0, 2.57, 0, 2.68, 0.075, trim);
  for (const side of [-1, 1]) {
   tube(0, 2.63, side * 0.302, 2.63, 0.035);
   for (let i = 0; i < 4; i++) { const point = (j) => [side * (0.302 + 0.179 * Math.sin(j * Math.PI / 8)), 2.809 - 0.179 * Math.cos(j * Math.PI / 8)]; tube(...point(i), ...point(i + 1), 0.035); }
  }
  for (const x of [-0.481, 0, 0.481]) {
   const h = x ? 2.809 : 3.33, r = x ? 0.189 : 0.216;
   tube(x, h - 0.012, x, h + 0.064, 0.066, trim), tube(x, h + 0.064, x, h + 0.108, 0.094, seal), tube(x, h + 0.108, x, h + 0.131, 0.114, porcelain), globes.push([new T.Matrix4().makeScale(r, r, r).setPosition(u + x, y + h + r + 0.106, v), "#fffae9"]);
  }
 }
 const instances = (name, geo, mat, parts) => {
  const mesh = new T.InstancedMesh(geo, mat, parts.length), tint = new T.Color(); return mesh.name = "Library / " + name, parts.forEach(([matrix, color], i) => {
   mesh.setMatrixAt(i, matrix), mesh.setColorAt(i, tint.set(color));
  }), mesh.castShadow = mesh.receiveShadow = !0, mesh.computeBoundingSphere(), g.add(mesh), mesh;
 }, metal = new T.MeshStandardMaterial({ roughness: 0.47, metalness: 0.19 }); instances("east court enamel standards", new T.CylinderGeometry(1, 1, 1, a.lite ? 6 : 10), metal, fittings);
 const opal = new T.MeshStandardMaterial({ roughness: 0.32, emissive: "#ffdc99", emissiveIntensity: 0.36 }), glass = instances("east court opal globes", new T.SphereGeometry(1, a.lite ? 10 : 16, a.lite ? 7 : 11), opal, globes);
 glass.onBeforeRender = () => { opal.emissiveIntensity = a.present?.visible === !1 ? 0 : 0.36; };
}
export { LIBRARY_DECK, LIBRARY_FORECOURT, LIBRARY_LIFT, LIBRARY_STAIR, LIBRARY_STAIR_FRONT, libraryEntryGrade, libraryTreads };
