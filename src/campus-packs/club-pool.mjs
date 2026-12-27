import { drawPoolCanopy } from "./pool-canopy.mjs";
import { BASINS, DECK_SIZE, POOL_ORIGIN, POOL_WATER_Y, POOL_DECK_Y, dryDeckCells, poolCuts } from "./pool-layout.mjs";
import { opticalWater } from "./pool-water.mjs";
import { TAU, S2, mid, clamp255, geoCache, makeGeo, makeTex, instancer } from "./pack-util.mjs";
const grain = (x, y) => ((Math.imul(x + 1777, 73856093) ^ Math.imul(y + 622, 19349663)) >>> 0) % 617 / 617;
const tex = (T, rgba, w, h, srgb = !0) => makeTex(T, rgba, w, h, { repeat: !1, srgb, aniso: 4 });
function ripple(T, spec, lite) {
 const w = spec.lanes ? 128 : 64, h = spec.lanes ? 256 : 128, rgb = new Uint8Array(w * h * 4), slope = new Uint8Array(w * h * 4);
 for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
  const k = (j * w + i) * 4, u = (i + .5) / w, v = (j + .5) / h, x = u * spec.w, z = v * spec.d, a = x * 3.9 + Math.sin(z * 1.2 + .74), b = z * 5.4 - Math.cos(x * 3.2), c = z * 1.75 + x * .7, ca = Math.sin(a), cb = Math.cos(b), jitter = (grain(i, j) - .5) * 4, d = Math.min(Math.min(u, 1 - u) * spec.w, Math.min(v, 1 - v) * spec.d), light = 13 * Math.sin(c) + 5 * ca * cb + 8 * Math.sin(.52 * z + ca * .5) + 18 * Math.pow(Math.max(0, (ca + cb) * .5), 7) + jitter, fade = 1 - Math.min(.43, .19 / (.37 + d)), base = d < .118 ? [84, 144, 166] : spec.lanes ? [100, 185, 215] : [124, 201, 216];
  for (let l = 0; l < 3; l++) rgb[k + l] = clamp255((base[l] + .18 * light + jitter) * (.94 + .06 * fade));
  rgb[k + 3] = slope[k + 3] = 255; slope[k] = clamp255(127 + 23 * Math.cos(a) + 13 * Math.sin(c)); slope[k + 1] = clamp255(127 + 28 * Math.sin(b) + 9 * ca); slope[k + 2] = 251;
 }
 const m = new T.MeshStandardMaterial({ name: "Pool / optically refracted lap tiles", map: tex(T, rgb, w, h), roughness: .16, metalness: 0 });
 return lite || (m.normalMap = tex(T, slope, w, h, !1), m.normalScale.set(.13, .13)), m;
}
function paving(T, lite) {
 const tw = lite ? 512 : 768, th = lite ? 384 : 576, [W, D] = DECK_SIZE, out = new Uint8Array(tw * th * 4);
 for (let j = 0; j < th; j++) for (let i = 0; i < tw; i++) {
  const k = 4 * (j * tw + i), x = ((i + .5) / tw - .5) * W, z = (.5 - (j + .5) / th) * D, val = grain(Math.floor(i * 48 / tw), Math.floor(j * 36 / th)) * 8 + grain(i, j) * 6 - 8 - (i % (tw / 48) < 1 || j % (th / 36) < 1 ? 20 : 0);
  let r = 198 + val, g = 193 + val, b = 178 + val;
  for (const p of BASINS) {
   const dx = Math.abs(x - p.x) - p.w / 2, dz = Math.abs(z - p.z) - p.d / 2, edge = Math.max(dx, dz);
   if (edge > .19 && edge < .43 && Math.min(dx, dz) < .43) { [r, g, b] = ((Math.floor((dx > dz ? z : x) / .068) % 2) + 2) % 2 ? [215, 212, 200] : [97, 105, 101]; break; }
  }
  out[k] = clamp255(r); out[k + 1] = clamp255(g); out[k + 2] = clamp255(b); out[k + 3] = 255;
 }
 return new T.MeshStandardMaterial({ name: "Pool / nonslip paving", map: tex(T, out, tw, th), roughness: .73 });
}
function installClubPool(T, a, { map, lite = a.lite ?? !1 } = {}) {
 const [X, Z] = map(...POOL_ORIGIN), [W, D] = DECK_SIZE, gc = geoCache(T), inst = instancer(T), cream = "#edece1", ceramic = "#bbc5bc", steel = "#9aaeb6", leg = "#d1d3c9", blue = "#2b6394", lead = "#524e4b", data = [[], []];
 const expose = (x, z, w, d) => a.block(X + x, Z + z, w, d, 0), hard = (x, y, z, w, h, d, hex, rz = 0, rx = 0) => data[0].push([inst.compose(X + x, y, Z + z, w, h, d, 0, rx, rz), hex]), rod = (p, q, w, hex = steel) => { const m = inst.beam([X + p[0], p[1], Z + p[2]], [X + q[0], q[1], Z + q[2]], w); m && data[1].push([m, hex]); };
 const cells = dryDeckCells(), pos = [], uv = [], idx = [];
 for (const [x0, z0, x1, z1] of cells) {
  const b = pos.length / 3; for (const [x, z] of [[x0, z0], [x0, z1], [x1, z0], [x1, z1]]) pos.push(x, 0, z), uv.push((x + W / 2) / W, (D / 2 - z) / D);
  idx.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); hard(mid(x0, x1), .012, mid(z0, z1), x1 - x0, .115, z1 - z0, "#aaa393");
 }
 const deck = new T.Mesh(makeGeo(T, { p: pos, uv, idx, sphere: !1 }), paving(T, lite));
 deck.name = "Campus / club deck"; deck.position.set(X, POOL_DECK_Y, Z); deck.receiveShadow = !0; deck.userData.gradeAnchor = [X, Z]; a.scene.add(deck);
 for (const cut of poolCuts(map)) a.terrainCut?.(cut);
 for (const pool of BASINS) {
  const { name, x, z, w, d, lanes, depth } = pool, fl = POOL_WATER_Y - depth, lh = POOL_DECK_Y - fl, water = ripple(T, pool, lite), o = new T.Mesh(gc.plane, water);
  o.name = "Campus / " + name + " basin"; o.position.set(X + x, POOL_WATER_Y, Z + z); o.rotation.x = -Math.PI / 2; o.scale.set(w, d, 1); o.receiveShadow = !0; a.scene.add(o); opticalWater(T, water, pool, lite)(o);
  hard(x, fl - .04, z, w + .1, .08, d + .1, "#8bc6d4"); expose(x, z, w + .23, d + .23);
  for (const s of S2) {
   hard(x + s * (w / 2 + .025), fl + lh / 2, z, .05, lh, d + .1, "#7caec3"); hard(x, fl + lh / 2, z + s * (d / 2 + .025), w, lh, .05, "#7caec3");
   hard(x + s * (w / 2 + .053), .081, z, .151, .022, d + .257, cream); hard(x, .081, z + s * (d / 2 + .053), w + .24, .022, .151, cream);
   hard(x + s * (w / 2 + .2), .077, z, .108, .008, d + .415, ceramic); hard(x, .077, z + s * (d / 2 + .2), w + .514, .008, .108, ceramic);
  }
  if (lanes) {
   for (const ln of [2, 5]) {
    const cx = x - w * .5 + ln * w / lanes, n = lite ? 24 : 44, st = (d - .09) / n;
    for (let i = 0; i < n; i++) { const cz = z - d / 2 + .045 + (i + .5) * st; rod([cx, POOL_WATER_Y + .015, cz - st * .486], [cx, POOL_WATER_Y + .015, cz + st * .486], .036, i % 7 ? "#a84639" : cream); }
   }
   for (let j = 0; j < lanes; j++) {
    const px = x - w / 2 + (j + .5) * w / lanes, pz = z - d / 2 - .202;
    hard(px, .112, pz, .487, .076, .358, lead); hard(px, .274, pz, .28, .322, .25, leg); hard(px, .449, pz, .547, .086, .478, cream, 0, .063); hard(px, .496, pz, .489, .02, .413, blue, 0, .063);
    lite || rod([px - .173, .29, pz + .185], [px + .173, .29, pz + .185], .035);
   }
   expose(x, z - d / 2 - .181, w - .692, .537);
   for (const s of S2) {
    const cx = x + s * w / 2, cz = z + s * 5.91;
    for (const f of S2) {
     const zz = cz + f * .224, pts = [[.409, .078], [.409, .734], [.357, .857], [.218, .921], [.015, .921], [-.128, .839], [-.158, .682], [-.158, -.48]].map(([dx, y]) => [cx + s * dx, y, zz]);
     for (let j = 1; j < pts.length; j++) rod(pts[j - 1], pts[j], .044); hard(cx + s * .409, .091, zz, .123, .034, .123, steel);
    }
    for (const ry of [.202, -.008, -.218, -.428]) rod([cx - s * .158, ry, cz - .224], [cx - s * .158, ry, cz + .224], .047); expose(cx + s * .208, cz, .501, .524);
   }
  }
 }
 drawPoolCanopy({ hard, rod, expose, lite }); const sx = 11.61;
 for (const z of [-2.39, 2.39]) {
  hard(sx + .62, .456, z, .507, .112, 3.39, cream); expose(sx + .62, z, .537, 3.398);
  for (const s of S2) hard(sx + .62, .257, z + s * 1.115, .36, .37, .212, leg), hard(sx + .835, .6075, z + s * 1.115, .088, .475, .11, leg);
  for (let i = 0; i < 2; i++) hard(sx + .846, .673 + .121 * i, z, .085, .102, 3.27, cream);
 }
 const ring = [sx - 1.546, 1.326, .035], arc = (n) => [ring[0], ring[1] + .326 * Math.cos(n * TAU / 20), ring[2] + .326 * Math.sin(n * TAU / 20)];
 hard(sx - 1.52, 1.586, ring[2], .2, .038, .04, "#35675d"); hard(sx - 1.609, 1.622, ring[2], .022, .096, .036, steel);
 for (let i = 0; i < 20; i++) rod(arc(i), arc(i + 1), .108, i % 5 ? "#d4552c" : cream); expose(ring[0], ring[2], .124, .771);
 for (let i = 0; i < 2; i++) inst.emit(a.scene, i ? gc.cyl(lite ? 5 : 7) : gc.box, new T.MeshStandardMaterial({ name: i ? "Club / pool fittings" : "Club / edge tile", roughness: i ? .405 : .64, metalness: i ? .14 : .02 }), data[i], { name: i ? "Campus / lap floats and rails" : "Campus / coping and shelter", cast: !i });
 return { zones: [{ id: "club-pool", displayName: "Swimming Pool  \xB7  Deck", status: "photo-exterior", bounds: [X - W / 2, Z - D / 2, X + W / 2, Z + D / 2] }], stats: { solids: data[0].length, rails: data[1].length, basins: BASINS.length } };
}
export { BASINS, DECK_SIZE, POOL_ORIGIN, installClubPool };
