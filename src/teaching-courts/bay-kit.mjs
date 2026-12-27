import { makeSurfaces, sequence } from "./surfaces.mjs";
const sides = [-1, 1], tau = Math.PI * 2, sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]], plus = (p, q) => [p[0] + q[0], p[1] + q[1], p[2] + q[2]], dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], vec = (a, k) => [a[0] * k, a[1] * k, a[2] * k], unit = (p) => vec(p, 1 / Math.sqrt(dot(p, p))), axis = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, fromTo = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], sideAxes = { E: [0, 0, -1], W: [0, 0, 1], N: [-1, 0, 0], S: [1, 0, 0], U: [1, 0, 0], D: [1, 0, 0] };
// Accumulate directly in the renderer's attribute formats. All geometric
// calculations still use doubles until the final vertex is written.
function makeBuffer(T) {
 let capacity=128,count=0,used=0;
 let pts=new Float32Array(capacity*3),normals=new Float32Array(capacity*3);
 let colors=new Float32Array(capacity*3),uv=new Float32Array(capacity*2);
 let index=new Uint32Array(capacity*2);
 function grow(a){
  const next=new a.constructor(a.length*2);
  next.set(a);
  return next;
 }
 function add(p,c,rect,shade=1){
  if(count+p.length>capacity){
   capacity*=2;
   pts=grow(pts);normals=grow(normals);colors=grow(colors);uv=grow(uv);index=grow(index);
  }
  const start=count,n=unit(cross(sub(p[1],p[0]),sub(p[2],p[0])));
  if(!Number.isFinite(n[0]))throw Error("Degenerate teaching face at "+p[0]);
  const multi=Array.isArray(shade);
  for(let i=0;i<p.length;i++){
   const v=p[i],k=multi?shade[i]:shade,j=count*3;
   pts[j]=v[0];pts[j+1]=v[1];pts[j+2]=v[2];
   normals[j]=n[0];normals[j+1]=n[1];normals[j+2]=n[2];
   colors[j]=c[0]*k;colors[j+1]=c[1]*k;colors[j+2]=c[2]*k;
   uv[count*2]=rect?rect[i===1||i===2?2:0]:+(i===1||i===2);
   uv[count*2+1]=rect?rect[i<2?1:3]:+(i>=2);
   count++;
  }
  index[used++]=start;index[used++]=start+1;index[used++]=start+2;
  if(p.length===4){index[used++]=start;index[used++]=start+2;index[used++]=start+3;}
 }
 function finish(){
  const g=new T.BufferGeometry();
  for(const [key,data,size] of [['position',pts,3],['normal',normals,3],['color',colors,3],['uv',uv,2]]){
   g.setAttribute(key,new T.BufferAttribute(data.slice(0,count*size),size));
  }
  const ids=count>65535?index.slice(0,used):new Uint16Array(index.subarray(0,used));
  g.setIndex(new T.BufferAttribute(ids,1));
  g.computeBoundingBox();g.computeBoundingSphere();
  return g;
 }
 return {add,finish};
}
function workshop(T, a, context = {}) {
 const mats = makeSurfaces(T, !!a.lite), prototypes = /* @__PURE__ */ new Map(), meshList = [], limits = [], notes = [], solids = [], stats = { districts: 0, colliders: 0, batches: 0, instances: 0, triangles: 0, positions: 0 };
 function district(label, origin, seed = 541) {
  const batches = /* @__PURE__ */ new Map(), instances = /* @__PURE__ */ new Map(), rand = sequence(seed), [ox, oz] = origin; stats.districts++;
  function batch(kind = "paint", era = "scene") { const key = era + "|" + kind; return batches.has(key) || batches.set(key, makeBuffer(T)), batches.get(key); }
  function decorate(kind, era, o) {
   const dst = a[era] || a.scene;
   return o.name = label + " / " + kind + (era === "scene" ? "" : " / " + era), o.position.set(ox, 0, oz), o.castShadow = !["glass", "shadow", "fine", "glow", "signs", "leaf"].includes(kind), o.receiveShadow = !["glow", "shadow"].includes(kind), kind === "shadow" && (o.renderOrder = 1), kind === "glass" && (o.renderOrder = 2), dst.add(o), meshList.push(o), stats.batches++, stats.triangles += o.geometry.index.count / 3 * (o.count || 1), stats.positions += o.geometry.attributes.position.count, o;
  }
  function finish() {
   for (const [key, data] of batches) { const [era, kind] = key.split("|"); decorate(kind, era, new T.Mesh(data.finish(), mats.material(kind))); }
   for (const [key, list] of instances) {
    const { geometry, kind } = prototypes.get(key), o = new T.InstancedMesh(geometry, mats.material(kind), list.length), matrix = new T.Matrix4(); for (let i = 0; i < list.length; i++) {
     const [x, y, z, yaw, s, ink] = list[i]; matrix.makeRotationY(yaw).scale(new T.Vector3(s, s, s)).setPosition(x, y, z), o.setMatrixAt(i, matrix), ink && o.setColorAt(i, new T.Color(ink));
    }
    stats.instances += list.length, o.computeBoundingSphere(), o.computeBoundingBox(), decorate(kind, "scene", o), o.name = label + " / " + key;
   }
   batches.clear(), instances.clear();
  }
  function face(points, c, kind = "paint", era = "scene", shade = 1, uv) { batch(kind, era).add(points, mats.color(c), uv, shade); }
  function placard(x, y, z, u, v, c, kind = "paint", era = "scene", uv, shade = 1) {
   const p = [x, y, z], l = vec(u, 0.5), h = vec(v, 0.5), base = sub(sub(p, l), h); if (!uv && mats.dimensions[kind]) {
    const [sw, sh] = mats.dimensions[kind], dx = Math.hypot(...u), dy = Math.hypot(...v), h0 = dot(u, base) / (sw * dx), v0 = dot(v, base) / (sh * dy); uv = [h0, v0, h0 + dx / sw, v0 + dy / sh];
   }
   face([base, plus(base, u), plus(plus(base, u), v), plus(base, v)], c, kind, era, shade, uv);
  }
  function plane(side, x, y, z, w, h, c, kind = "paint", era = "scene", shade = 1, uv) {
   const u = vec(sideAxes[side], w), v = side === "U" ? [0, 0, -h] : side === "D" ? [0, 0, h] : [0, h, 0]; placard(x, y, z, u, v, c, kind, era, uv, shade);
  }
  function sign(side, x, y, z, w, h, line, ink = "#f8f7e5", base = "#293e50", art = "plain", era = "scene") {
   const uv = mats.atlas(line, ink, base, art); plane(side, x, y, z, w, h, "#ffffff", "signs", era, 1, uv), notes.push({ text: line, x: ox + x, y, z: oz + z, side, label });
  }
  function oriented(x, y, z, U, V, W, c, kind = "paint", era = "scene") {
   const fac = (a2, b, d, shade) => { placard(x + a2[0] / 2, y + a2[1] / 2, z + a2[2] / 2, b, d, c, kind, era, null, shade); }; for (const s of sides)
    fac(vec(W, s), vec(U, s), V, [0.86, 0.86, 1, 1]), fac(vec(U, s), vec(W, -s), V, [0.86, 0.86, 0.99, 0.99]), fac(vec(V, s), U, vec(W, -s), s > 0 ? 1 : 0.78);
  }
  function box(x, y, z, w, h, d, c, kind = "paint", era = "scene", yaw = 0) {
   const cos = Math.cos(yaw), sin = Math.sin(yaw);
   oriented(x, y, z, [w * cos, 0, -w * sin], [0, h, 0], [d * sin, 0, d * cos], c, kind, era), era === "scene" && kind !== "glass" && kind !== "fine" && !yaw && y + h / 2 > 0.8 && h > 0.11 && (w >= 0.2 && d >= 0.2 && h > 2.4 || w * d >= 2.3) && limits.push({ name: label, x: ox + x, y, z: oz + z, w, h, d, color: c });
  }
  function beam(p, q, d, c, kind = "paint", era = "scene", t = d) {
   const v = sub(q, p), mid = fromTo(p, q, 0.5), u = unit(cross(v, Math.abs(v[2]) < 0.91 * Math.hypot(...v) ? axis.z : axis.x));
   oriented(...mid, vec(u, d), v, vec(unit(cross(u, v)), t), c, kind, era);
  }
  function block(x, z, w, d, yaw = 0) {
   if (w <= 0 || d <= 0) throw Error(label + " invalid collision"); const rect = { x: ox + x, z: oz + z, w, d, yaw };
   a.block(rect.x, rect.z, w, d, yaw), solids.push({ ...rect, label }), stats.colliders++;
  }
  function solid(x, y, z, w, h, d, c, m = "paint", yaw = 0) { box(x, y, z, w, h, d, c, m, "scene", yaw), block(x, z, w, d, yaw); }
  function ring(x, y, z, r, h, c, kind = "paint", n = 12, top = r, era = "scene", caps = !0) {
   for (let i = 0; i < n; i++) {
    const a2 = i * tau / n, b = (i + 1) * tau / n, p = [Math.sin(a2), Math.cos(a2)], q = [Math.sin(b), Math.cos(b)], A = [x + p[0] * r, y - h / 2, z + p[1] * r], B = [x + q[0] * r, y - h / 2, z + q[1] * r], C = [x + q[0] * top, y + h / 2, z + q[1] * top], D = [x + p[0] * top, y + h / 2, z + p[1] * top];
    face([A, B, C, D], c, kind, era, [0.79, 0.79, 1, 1]), caps && (face([[x, y + h / 2, z], D, C], c, kind, era), face([[x, y - h / 2, z], B, A], c, kind, era, 0.74));
   }
  }
  function contact(x, z, w, d, y = 0.12) { plane("U", x, y, z, w, d, "#ffffff", "shadow"); }
  function repeated(key, make, x, y, z, yaw = 0, s = 1, ink = null) {
   if (!prototypes.has(key)) {
    const saved = new Map(batches); if (batches.clear(), make({ face, placard, box, beam, ring, plane }), batches.size !== 1) throw Error("One material required for " + key);
    const [[id, g]] = batches.entries(); prototypes.set(key, { geometry: g.finish(), kind: id.split("|")[1] }), batches.clear(); for (const [k, v] of saved) batches.set(k, v);
   }
   instances.has(key) || instances.set(key, []), instances.get(key).push([x, y, z, yaw, s, ink]);
  }
  return { label, origin, lite: !!a.lite, rand, box, solid, oriented, plane, beam, block, ring, face, sign, placard, contact, repeated, finish };
 }
 return {
  district, stats, meshes: meshList, notes, solids, limits,
  finish() {
   if (stats.materials = mats.swatches.size, stats.panels = mats.signs.size, context.recordOccluder) for (const item of limits) context.recordOccluder(item);
   return { stats, meshes: meshList, notes, solids, limits };
  }
 };
}
export { sides, tau, workshop };
