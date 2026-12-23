import { drawPoolCanopy } from "./pool-canopy.mjs";
import { BASINS, DECK_SIZE, POOL_ORIGIN, POOL_WATER_Y, POOL_DECK_Y, dryDeckCells, poolCuts } from "./pool-layout.mjs";
import { opticalWater } from "./pool-water.mjs";
const tau = 2 * Math.PI, clamp = (v) => Math.max(0, Math.min(255, Math.round(v))), grain = (x, y) => ((Math.imul(x + 1777, 73856093) ^ Math.imul(y + 622, 19349663)) >>> 0) % 617 / 617;
function data(T, rgba, w, h, color = !0) {
 const map = new T.DataTexture(rgba, w, h, T.RGBAFormat);
 return color && (map.colorSpace = T.SRGBColorSpace), map.magFilter = T.LinearFilter, map.minFilter = T.LinearMipmapLinearFilter, map.generateMipmaps = !0, map.anisotropy = 4, map.needsUpdate = !0, map;
}
function ripple(T, spec, lite) {
 const w = spec.lanes ? 128 : 64, h = spec.lanes ? 256 : 128, rgb = new Uint8Array(w * h * 4), slope = new Uint8Array(w * h * 4); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
  const k = (j * w + i) * 4, u = (i + 0.5) / w, v = (j + 0.5) / h, x = u * spec.w, z = v * spec.d, a = x * 3.9 + Math.sin(z * 1.2 + 0.74), b = z * 5.4 - Math.cos(x * 3.2), c = z * 1.75 + x * 0.7, ca = Math.sin(a), cb = Math.cos(b), h1 = Math.sin(0.52 * z + ca * 0.5), jitter = (grain(i, j) - 0.5) * 4, distance = Math.min(u, 1 - u) * spec.w, end = Math.min(v, 1 - v) * spec.d, edge = Math.min(distance, end) < 0.118, light = 13 * Math.sin(c) + 5 * ca * cb + 8 * h1 + 18 * Math.pow(Math.max(0, ca * 0.5 + cb * 0.5), 7) + jitter, fade = 1 - Math.min(0.43, 0.19 / (0.37 + Math.min(distance, end))), base = edge ? [84, 144, 166] : spec.lanes ? [100, 185, 215] : [124, 201, 216];
  for (let l = 0; l < 3; l++) rgb[k + l] = clamp((base[l] + .18*light + jitter) * (0.94+0.06*fade));
  rgb[k + 3] = slope[k + 3] = 255, slope[k] = clamp(127 + 23 * Math.cos(a) + 13 * Math.sin(c)), slope[k + 1] = clamp(127 + 28 * Math.sin(b) + 9 * ca), slope[k + 2] = 251;
 }
 const material = new T.MeshStandardMaterial({ name: "Pool / optically refracted lap tiles", map: data(T, rgb, w, h), roughness: 0.16, metalness: 0 });
 return lite || (material.normalMap = data(T, slope, w, h, !1), material.normalScale.set(0.13, 0.13)), material;
}
function paving(T,lite) {
 const tw=lite?512:768,th=lite?384:576, [W,D]=DECK_SIZE, out=new Uint8Array(tw*th*4);
 for(let j=0;j<th;j++)for(let i=0;i<tw;i++){
  const k=4*(j*tw+i), x=((i+.5)/tw-.5)*W,z=(.5-(j+.5)/th)*D;
  const joints=i%(tw/48)<1||j%(th/36)<1, value=grain(Math.floor(i*48/tw),Math.floor(j*36/th))*8+grain(i,j)*6-8-(joints?20:0);
  let r=198+value,g=193+value,b=178+value;
  // A continuous slotted drain follows the coping, as in the poolside reference.
  // Integrated into the deck map rather than drawing hundreds of extra pieces.
  for(const p of BASINS){
   const dx=Math.abs(x-p.x)-p.w/2,dz=Math.abs(z-p.z)-p.d/2;
   const edge=Math.max(dx,dz);
   if(edge>.19&&edge<.43&&Math.min(dx,dz)<.43){
    const along=dx>dz?z:x, slat=((Math.floor(along/.068)%2)+2)%2;
    [r,g,b]=slat?[215,212,200]:[97,105,101];break;
   }
  }
  out[k]=clamp(r);out[k+1]=clamp(g);out[k+2]=clamp(b);out[k+3]=255;
 }
 return new T.MeshStandardMaterial({ name: "Pool / nonslip paving", map: data(T, out, tw, th), roughness: 0.73 });
}
function deckGeometry(T, cells) {
 const [W,D]=DECK_SIZE, pos=[], uv=[], index=[];
 for(const [x0,z0,x1,z1] of cells){
  const base=pos.length/3;
  for(const [x,z] of [[x0,z0],[x0,z1],[x1,z0],[x1,z1]]){
   pos.push(x,0,z);uv.push((x+W/2)/W,(D/2-z)/D);
  }
  index.push(base,base+1,base+2,base+2,base+1,base+3);
 }
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals();return g;
}
function installClubPool(T, a, { map, lite = a.lite ?? !1 } = {}) {
 const [X, Z] = map(...POOL_ORIGIN), [W, D] = DECK_SIZE, cream = "#edece1", ceramic = "#bbc5bc", steel = "#9aaeb6", leg = "#d1d3c9", blue = "#2b6394", lead = "#524e4b", cube = new T.BoxGeometry(1, 1, 1), section = new T.CylinderGeometry(0.5, 0.5, 1, lite ? 5 : 7), slab = new T.PlaneGeometry(1, 1), data2 = [[], []], m = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), s = new T.Vector3(), yx = new T.Vector3(0, 1, 0), p = new T.Vector3(), expose = (x, z, w, d) => a.block(X + x, Z + z, w, d, 0), hard = (x, y, z, w, h, d, hex, rz = 0, rx = 0) => {
  q.setFromEuler(new T.Euler(rx, 0, rz)), m.compose(v.set(X + x, y, Z + z), q, s.set(w, h, d)), data2[0].push([m.clone(), hex]);
 }, rod = (a2, b, width, hex = steel) => {
  p.set(b[0] - a2[0], b[1] - a2[1], b[2] - a2[2]); const len = p.length();
  q.setFromUnitVectors(yx, p.normalize()), m.compose(v.set(X + (a2[0] + b[0]) * 0.5, (a2[1] + b[1]) * 0.5, Z + (a2[2] + b[2]) * 0.5), q, s.set(width, len, width)), data2[1].push([m.clone(), hex]);
 }, surface = (name, x, z, w, d, y, mat) => {
  const o = new T.Mesh(slab, mat); o.name = name, o.position.set(X + x, y, Z + z), o.rotation.x = -Math.PI / 2, o.scale.set(w, d, 1), o.receiveShadow = !0, a.scene.add(o); return o;
 };
 const cells=dryDeckCells(), deck=new T.Mesh(deckGeometry(T,cells),paving(T,lite));
 deck.name="Campus / club deck";deck.position.set(X,POOL_DECK_Y,Z);deck.receiveShadow=true;deck.userData.gradeAnchor=[X,Z];a.scene.add(deck);
 for(const [x0,z0,x1,z1] of cells)hard((x0+x1)/2,.012,(z0+z1)/2,x1-x0,.115,z1-z0,"#aaa393");
 for(const cut of poolCuts(map))a.terrainCut?.(cut);
 for (const pool of BASINS) {
  const { name, x, z, w, d, lanes, depth } = pool, floor=POOL_WATER_Y-depth;
  const water=ripple(T,pool,lite), finish=opticalWater(T,water,pool,lite);
  finish(surface("Campus / " + name + " basin", x, z, w, d, POOL_WATER_Y, water));
  // Real recessed liner, paired with single-pass optical appearance at the waterline.
  hard(x,floor-.04,z,w+.10,.08,d+.10,"#8bc6d4");
  for(const side of [-1,1]){
   const linerH=POOL_DECK_Y-floor;
   hard(x+side*(w/2+.025),floor+linerH/2,z,.05,linerH,d+.10,"#7caec3");
   hard(x,floor+linerH/2,z+side*(d/2+.025),w,linerH,.05,"#7caec3");
  }
  expose(x, z, w + 0.23, d + 0.23); for (const side of [-1, 1])
   hard(x + side * (w / 2 + 0.053), 0.081, z, 0.151, 0.022, d + 0.257, cream), hard(x, 0.081, z + side * (d / 2 + 0.053), w + 0.24, 0.022, 0.151, cream), hard(x + side * (w / 2 + 0.2), 0.077, z, 0.108, 0.008, d + 0.415, ceramic), hard(x, 0.077, z + side * (d / 2 + 0.2), w + 0.514, 0.008, 0.108, ceramic);
  if (lanes) {
   // Only a few floating training ropes; the full lane grid is painted on the underwater liner.
   for (const lane of [2, 5]) {
    const cx = x - w * 0.5 + lane * w / lanes, n = lite ? 24 : 44, step = (d - 0.09) / n; for (let i = 0; i < n; i++) {
     const cz = z - d / 2 + 0.045 + (i + 0.5) * step, tone = i % 7 === 0 ? cream : "#a84639";
     rod([cx, POOL_WATER_Y + 0.015, cz - step * 0.486], [cx, POOL_WATER_Y + 0.015, cz + step * 0.486], 0.036, tone);
    }
   }
   for (let j = 0; j < lanes; j++) {
    const px = x - w / 2 + (j + 0.5) * w / lanes, pz = z - d / 2 - 0.202;
    hard(px, 0.112, pz, 0.487, 0.076, 0.358, lead), hard(px, 0.274, pz, 0.28, 0.322, 0.25, leg), hard(px, 0.449, pz, 0.547, 0.086, 0.478, cream, 0, 0.063), hard(px, 0.496, pz, 0.489, 0.02, 0.413, blue, 0, 0.063), lite || rod([px - 0.173, 0.29, pz + 0.185], [px + 0.173, 0.29, pz + 0.185], 0.035, steel);
   }
   expose(x, z - d / 2 - 0.181, w - 0.692, 0.537); for (const side of [-1, 1]) {
    const cx = x + side * w / 2, cz = z + side * 5.91; for (const f of [-1, 1]) {
     const zz = cz + f * 0.224, points = [[cx + side * 0.409, 0.078, zz], [cx + side * 0.409, 0.734, zz], [cx + side * 0.357, 0.857, zz], [cx + side * 0.218, 0.921, zz], [cx + side * 0.015, 0.921, zz], [cx - side * 0.128, 0.839, zz], [cx - side * 0.158, 0.682, zz], [cx - side * 0.158, -0.48, zz]];
     for (let j = 1; j < points.length; j++) rod(points[j - 1], points[j], 0.044, steel); hard(cx + side * 0.409, 0.091, zz, 0.123, 0.034, 0.123, steel);
    }
    for (const ry of [0.202, -0.008, -0.218, -0.428]) rod([cx - side * 0.158, ry, cz - 0.224], [cx - side * 0.158, ry, cz + 0.224], 0.047); expose(cx + side * 0.208, cz, 0.501, 0.524);
   }
  }
 }
 drawPoolCanopy({ hard, rod, expose, lite }); const sx = 11.61; for (const z of [-2.39, 2.39]) {
  hard(sx + 0.62, 0.456, z, 0.507, 0.112, 3.39, cream); for (const side of [-1, 1]) hard(sx + 0.62, 0.257, z + side * 1.115, 0.36, 0.37, 0.212, leg), hard(sx + 0.835, 0.6075, z + side * 1.115, 0.088, 0.475, 0.11, leg);
  for (let i = 0; i < 2; i++) hard(sx + 0.846, 0.673 + 0.121 * i, z, 0.085, 0.102, 3.27, cream); expose(sx + 0.62, z, 0.537, 3.398);
 }
 const ring = [sx - 1.546, 1.326, 0.035]; hard(sx - 1.52, 1.586, ring[2], 0.2, 0.038, 0.04, "#35675d"), hard(sx - 1.609, 1.622, ring[2], 0.022, 0.096, 0.036, steel); for (let i = 0; i < 20; i++) {
  const arc = (n) => [ring[0], ring[1] + 0.326 * Math.cos(n * tau / 20), ring[2] + 0.326 * Math.sin(n * tau / 20)]; rod(arc(i), arc(i + 1), 0.108, i % 5 === 0 ? cream : "#d4552c");
 }
 expose(ring[0], ring[2], 0.124, 0.771); for (let i = 0; i < 2; i++) {
  const elements = data2[i], mat = new T.MeshStandardMaterial({ name: i ? "Club / pool fittings" : "Club / edge tile", roughness: i ? 0.405 : 0.64, metalness: i ? 0.14 : 0.02 }), mesh = new T.InstancedMesh(i ? section : cube, mat, elements.length);
  mesh.name = i ? "Campus / lap floats and rails" : "Campus / coping and shelter"; for (let j = 0; j < elements.length; j++)
   mesh.setMatrixAt(j, elements[j][0]), mesh.setColorAt(j, new T.Color(elements[j][1]));
  mesh.castShadow = !i, mesh.receiveShadow = !0, mesh.computeBoundingSphere(), a.scene.add(mesh);
 }
 return { zones: [{ id: "club-pool", displayName: "Swimming Pool  \xB7  Deck", status: "photo-exterior", bounds: [X - W / 2, Z - D / 2, X + W / 2, Z + D / 2] }], stats: { solids: data2[0].length, rails: data2[1].length, basins: BASINS.length } };
}
export { BASINS, DECK_SIZE, POOL_ORIGIN, installClubPool };
