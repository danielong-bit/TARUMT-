import {buildNow} from './build-stages.mjs';
function prepareCampusRoads(...args){return buildNow(roadStages(...args));}

// Keep shared edges in lockstep across tiles, but let the map animate
// between batches of elevation samples and subdivision work.
export function* roadStages(T, { roots, grade, heights, lite = !1, tolerance = lite ? 0.019 : 0.012, roadTolerance=.012, maxSpan = 7, minSpan = 0.22, stats = null } = {}) {
 if (typeof grade != "function" || !Array.isArray(roots) || !(tolerance > 0 && maxSpan > minSpan && minSpan > 0)) throw Error("Invalid road grading inputs");
 const out=new Map(),items=[],stack=roots.slice().reverse();
 let visited=0;
 while(stack.length){
  const o=stack.pop();
  for(let i=o.children.length-1;i>=0;i--)stack.push(o.children[i]);
  if(++visited%512===0)yield;
  if(!o.isMesh||o.isInstancedMesh||o.userData.leaveUnchanged||!/^Campus streets \/ [^:]+:[^:]+:0$/.test(o.name))continue;
  const g=o.geometry,{position:p,uv:u,color:c}=g.attributes;
  if(!g.index||!p||!u||!c||g.groups.length||p.itemSize!==3||u.itemSize!==2||c.itemSize!==3)continue;
  o.updateWorldMatrix(true,false);
  items.push({o,p:Array.from(p.array),u:Array.from(u.array),c:Array.from(c.array),
   j:g.index.array,ids:[],cache:new Map(),w:o.matrixWorld.elements});
  yield;
 }
 if (!items.length) return out; const faceLimit = lite ? 37e3 : 51e3; let capped = !1;
 const lower = minSpan ** 2, upper = maxSpan ** 2, coords = /* @__PURE__ */ new Map(), xs = [], zs = [], ys = [], edgeError = /* @__PURE__ */ new Map(), fr = Math.fround, road = [], asphalt = fr(0.066), dash = fr(0.08), stripe = fr(0.081), walk = fr(0.055), roadLimit = Math.min(roadTolerance, tolerance), height = (x, z) => {
  const h = grade(x, z); if (!Number.isFinite(h)) throw Error("Non-finite road grade"); return h;
 }; let added = 0, samples = 0, rounds = 0, mirrors = 0, initial = 0, addedFaces = 0;
 function point(b, i) {
  const k = 3 * i, p = b.p, w = b.w, x = w[0] * p[k] + w[4] * p[k + 1] + w[8] * p[k + 2] + w[12], z = w[2] * p[k] + w[6] * p[k + 1] + w[10] * p[k + 2] + w[14]; let row = coords.get(x);
  row || coords.set(x, row = /* @__PURE__ */ new Map()); let n = row.get(z); n === void 0 ? (n = xs.length, row.set(z, n), xs.push(x), zs.push(z), ys.push(height(x, z)), samples++) : mirrors++;
  const y = p[k + 1], apronEdge = y === walk && x >= -34 && x <= -27 && Math.abs(z) < 16; lite && (y === asphalt || y === dash || y === stripe || apronEdge) && (road[n] = !0), b.ids[i] = n;
 }
 function atMid(b, i, j) {
  const code = key(i, j), known = b.cache.get(code); if (known !== void 0) return known; const { p, c, u } = b, n = p.length / 3; for (let t = 0; t < 3; t++)
   p.push(fr((p[3 * i + t] + p[3 * j + t]) * 0.5)), c.push(fr((c[3 * i + t] + c[3 * j + t]) * 0.5));
  for (let t = 0; t < 2; t++) u.push(fr((u[2 * i + t] + u[2 * j + t]) * 0.5)); return point(b, n), b.cache.set(code, n), added++, n;
 }
 const d2 = (a, b) => (xs[a] - xs[b]) ** 2 + (zs[a] - zs[b]) ** 2, key = (a, b) => a < b ? a * 1048576 + b : b * 1048576 + a;
 // Interpolate bevels as carefully as the bed on the steep, narrow
 // outside of the DTAR walk. Shared marks keep both kerb faces conforming.
 const bankTolerance=(x,z,normal)=>x>22&&x<28&&z>-38&&z<-28?Math.min(.008,normal):normal;
 function wrong(i, j, length) {
  // At the west apron seam a narrow change in slope can fall between
  // the midpoint probes on the long kerb strips.
  if(length>Math.max(lower,.36)&&Math.abs((xs[i]+xs[j])*.5+42)<2&&Math.abs((zs[i]+zs[j])*.5-22)<3)return true;
  if (length <= lower) return !1; if (length > upper) return !0; const code = key(i, j), stored = edgeError.get(code); if (stored !== void 0) return stored;
  const a = xs[i], b = zs[i], c = xs[j], d = zs[j], u = ys[i], v = ys[j]; samples++; const mid = height((a + c) * 0.5, (b + d) * 0.5), limit = bankTolerance((a+c)/2,(b+d)/2,road[i] && road[j] ? roadLimit : tolerance);
  let yes = Math.abs(mid - (u + v) * 0.5) > limit; if (!yes && length > 1.25) {
   samples += 2; const x = height(0.75 * a + 0.25 * c, 0.75 * b + 0.25 * d), z = height(0.25 * a + 0.75 * c, 0.25 * b + 0.75 * d);
   yes = Math.abs(x - (0.75 * u + 0.25 * v)) > limit || Math.abs(z - (0.25 * u + 0.75 * v)) > limit;
  }
  return edgeError.set(code, yes), yes;
 }
 function check(mark, i, j, k) {
  const a = d2(i, j), b = d2(j, k), c = d2(k, i), long = Math.max(a, b, c); if (long <= lower) return; const A = wrong(i, j, a), B = wrong(j, k, b), C = wrong(k, i, c); if (!A && !B && !C) {
   const area = Math.abs((xs[j] - xs[i]) * (zs[k] - zs[i]) - (xs[k] - xs[i]) * (zs[j] - zs[i])); if (area < 0.034 || area < 6e-3 * long) return; samples++;
   const m = height((xs[i] + xs[j] + xs[k]) / 3, (zs[i] + zs[j] + zs[k]) / 3), limit = bankTolerance((xs[i]+xs[j]+xs[k])/3,(zs[i]+zs[j]+zs[k])/3,road[i] && road[j] && road[k] ? roadLimit : tolerance);
   if (Math.abs(m - (ys[i] + ys[j] + ys[k]) / 3) <= limit) return;
  }
  (A || a === long) && mark.add(key(i, j)), (B || b === long) && mark.add(key(j, k)), (C || c === long) && mark.add(key(k, i));
 }
 for (const b of items) { const n = b.p.length / 3; initial += n; for (let i = 0; i < n; i++){ if((i&511)===0)yield; point(b, i); } b.todo = b.j; }
 for (; rounds < 18; rounds++) {
  const mark = /* @__PURE__ */ new Set(); for (const b of items) { const t = b.todo, q = b.ids; for (let i = 0; i < t.length; i += 3){ if(i%384===0)yield; check(mark, q[t[i]], q[t[i + 1]], q[t[i + 2]]); } }
  if (!mark.size) break; let delta = 0; for (const b of items) {
   const j = b.j, q = b.ids, mask = b.mask = new Uint8Array(j.length / 3); let growth = 0; for (let t = 0; t < j.length; t += 3) {
    if(t%1536===0)yield;
    const i = q[j[t]], h = q[j[t + 1]], k = q[j[t + 2]], ab = mark.has(key(i, h)), bc = mark.has(key(h, k)), ca = mark.has(key(k, i)); mask[t / 3] = ab | bc << 1 | ca << 2, growth += ab + bc + ca;
   }
   if (delta += growth, addedFaces + delta > faceLimit || b.p.length / 3 + growth >= 65535) { capped = !0; break; }
  }
  if (capped) break; for (const b of items) {
   let put = function(i, h, k) {
    next.push(i, h, k), todo.push(i, h, k);
   }, pair = function(i, h, k, a, c) {
    put(a, h, c), d2(ids[i], ids[c]) <= d2(ids[a], ids[k]) ? (put(i, a, c), put(i, c, k)) : (put(i, a, k), put(a, c, k));
   }; const j = b.j, ids = b.ids, next = [], todo = []; for (let t = 0; t < j.length; t += 3) {
    if(t%1536===0)yield;
    const i = j[t], h = j[t + 1], k = j[t + 2], m = b.mask[t / 3]; if (!m) { next.push(i, h, k); continue; }
    const ab = m & 1, bc = m & 2, ca = m & 4, a = ab ? atMid(b, i, h) : -1, c = bc ? atMid(b, h, k) : -1, e = ca ? atMid(b, k, i) : -1;
    ab && bc && ca ? (put(i, a, e), put(a, h, c), put(e, c, k), put(a, c, e)) : ab && bc ? pair(i, h, k, a, c) : bc && ca ? pair(h, k, i, c, e) : ca && ab ? pair(k, i, h, e, a) : ab ? (put(i, a, k), put(a, h, k)) : bc ? (put(h, c, i), put(c, k, i)) : (put(k, e, h), put(e, i, h));
   }
   addedFaces += (next.length - j.length) / 3, b.j = next, b.todo = todo;
  }
 }
 for (const b of items) {
  yield;
  // Each final vertex already has an exact world-space elevation.
  if(heights)heights.set(b.o,Float64Array.from(b.ids,id=>ys[id]));
  if (b.j.length === b.o.geometry.index.array.length) continue; const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(b.p, 3)), g.setAttribute("uv", new T.Float32BufferAttribute(b.u, 2)), g.setAttribute("color", new T.Float32BufferAttribute(b.c, 3)), g.setIndex(b.j), out.set(b.o, g);
 }
 return stats && Object.assign(stats, { eligible: items.length, batches: out.size, rounds, samples, mirrors, initial, added, addedFaces, canonical: xs.length, maxSpan, tolerance, faceLimit, capped: capped || rounds === 18, extraBytes: 44 * added + 6 * addedFaces }), out;
}
export { prepareCampusRoads };
