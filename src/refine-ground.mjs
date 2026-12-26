function refineGround({ pos, idx, uv, rgb, profile, datum, lite = !1, cutRects = [], area = [-324, -153, 383, 204], tolerance = lite ? 0.034 : 0.026, minSpan = 0.09, stats = null, vertexLimit = null, compact = false, reserve = 0 }) {
 if (![datum, tolerance, minSpan, ...area].every(Number.isFinite) || tolerance <= 0 || minSpan <= 0 || area[0] >= area[2] || area[1] >= area[3]) throw Error("Invalid ground refinement");
 const initial = pos.length / 3, faces = idx.length / 3, limit = vertexLimit ?? (lite ? 65500 : 95e3), left = area[0], top = area[1], right = area[2], bottom = area[3], short = minSpan ** 2, inside = (i) => pos[3 * i] >= left && pos[3 * i] <= right && pos[3 * i + 2] >= top && pos[3 * i + 2] <= bottom, keep = [], near = [], exam = [], cached = /* @__PURE__ */ new Map(), midY = /* @__PURE__ */ new Map(), spatial = (i, j) => (pos[3 * i] - pos[3 * j]) ** 2 + (pos[3 * i + 2] - pos[3 * j + 2]) ** 2, radix = 1048576, key = (i, j) => i < j ? i * radix + j : j * radix + i;
 let samples = 0, rounds = 0, capped = !1; const cutEdges = cutRects.map((r) => [r.x - r.w / 2, r.x + r.w / 2, r.z - r.d / 2, r.z + r.d / 2]);
 function onCut(code) {
  const i = Math.floor(code / radix), j = code - i * radix, x = pos[3 * i], z = pos[3 * i + 2], u = pos[3 * j], v = pos[3 * j + 2]; if (x !== u && z !== v) return !1;
  for (const [a, b, c, d] of cutEdges)
   if (x === u && (x === a || x === b) && Math.min(z, v) >= c && Math.max(z, v) <= d || z === v && (z === c || z === d) && Math.min(x, u) >= a && Math.max(x, u) <= b) return !0;
  return !1;
 }
 function sample(x, z) { samples++; const h = profile(x, z); if (!Number.isFinite(h)) throw Error("Non-finite ground grade"); return h + datum; }
 for (let t = 0; t < idx.length; t += 3) {
  const a = idx[t], b = idx[t + 1], c = idx[t + 2], mask = inside(a) + inside(b) + inside(c); (mask ? near : keep).push(a, b, c), mask === 3 && exam.push(a, b, c);
 }
 function wrong(i, j, d) {
  if (d <= short) return !1; const code = key(i, j), value = cached.get(code); if (value !== void 0) return value;
  const a = 3 * i, b = 3 * j, x = pos[a], y = pos[a + 1], z = pos[a + 2], u = pos[b], v = pos[b + 1], w = pos[b + 2], my = sample((x + u) / 2, (z + w) / 2); midY.set(code, my);
  let bad = Math.abs(my - (y + v) / 2) > tolerance;
  return !bad && d > 2.25 && (bad = Math.abs(sample(0.75 * x + 0.25 * u, 0.75 * z + 0.25 * w) - (0.75 * y + 0.25 * v)) > tolerance || Math.abs(sample(0.25 * x + 0.75 * u, 0.25 * z + 0.75 * w) - (0.25 * y + 0.75 * v)) > tolerance), cached.set(code, bad), bad;
 }
 function inspect(marks, i, j, k) {
  const a = spatial(i, j), b = spatial(j, k), c = spatial(k, i), long = Math.max(a, b, c); if (long <= short) return; const ab = wrong(i, j, a), bc = wrong(j, k, b), ca = wrong(k, i, c);
  if (!ab && !bc && !ca) {
   const x = (pos[i * 3] + pos[j * 3] + pos[k * 3]) / 3, y = (pos[i * 3 + 1] + pos[j * 3 + 1] + pos[k * 3 + 1]) / 3, z = (pos[i * 3 + 2] + pos[j * 3 + 2] + pos[k * 3 + 2]) / 3;
   if (Math.abs(sample(x, z) - y) <= tolerance) return;
  }
  // Local bounded refinements need not split a second, already-straight
  // edge when a bent one is comparably long. Retain longest-edge splitting
  // for centroid-only error and triangles whose bent edges are short;
  // this keeps the children well-shaped and avoids stalled sliver rounds.
  // All marked edges still go through the shared conforming midpoint map.
  const longestNeeded=!compact||Math.max(ab?a:0,bc?b:0,ca?c:0)<long*.5;
  (ab || longestNeeded&&a === long) && marks.set(key(i, j), -1), (bc || longestNeeded&&b === long) && marks.set(key(j, k), -1), (ca || longestNeeded&&c === long) && marks.set(key(k, i), -1);
 }
 let triangles = near, todo = exam; for (; rounds < 12; rounds++) {
  let put = function(i, j, k) {
   next.push(i, j, k), inside(i) && inside(j) && inside(k) && todo.push(i, j, k);
  }, pair = function(i, j, k, a, b) {
   put(a, j, b), spatial(i, b) < spatial(a, k) ? (put(i, a, b), put(i, b, k)) : (put(i, a, k), put(a, b, k));
  }; const mids = /* @__PURE__ */ new Map(); for (let k = 0; k < todo.length; k += 3) inspect(mids, todo[k], todo[k + 1], todo[k + 2]); if (cutEdges.length) {
   for (const code of mids.keys()) if (onCut(code)) {
    const i = Math.floor(code / radix), j = code - i * radix, p = i * 3, q = j * 3; let mid = midY.get(code);
    mid === void 0 && (mid = sample((pos[p] + pos[q]) / 2, (pos[p + 2] + pos[q + 2]) / 2), midY.set(code, mid)), Math.abs(mid - (pos[p + 1] + pos[q + 1]) / 2) < 0.05 && mids.delete(code);
   }
  }
  if (!mids.size) break;
  if (capped || pos.length / 3 + mids.size > limit - reserve) {
   capped=true;
   // A full city round may not fit after inserting the interior cut axes.
   // Spend the remaining vertices on the largest measured errors first.
   // Every marked edge still splits both of its neighbours, including at
   // material boundaries. Keep the separate DTAR allowance in reserve.
   const room=limit-reserve-pos.length/3;
   if(!reserve || room<1 || rounds>=4)break;
   const active=[];
   for(const code of mids.keys()){
    const i=Math.floor(code/radix),j=code-i*radix,h=midY.get(code);
    if(h===undefined)continue;
    const error=Math.abs(h-(pos[i*3+1]+pos[j*3+1])*.5);
    if(error>Math.max(tolerance,.075))active.push({code,error});
   }
   if(!active.length)break;
   if(active.length>room)active.sort((a,b)=>b.error-a.error);
   mids.clear();
   for(let i=0;i<Math.min(room,active.length);i++)mids.set(active[i].code,-1);
  }
  for (const code of mids.keys()) {
   const i = Math.floor(code / radix), j = code - i * radix, p = i * 3, q = j * 3, x = (pos[p] + pos[q]) / 2, z = (pos[p + 2] + pos[q + 2]) / 2; let y = midY.get(code);
   y === void 0 && (y = sample(x, z)), mids.set(code, pos.length / 3), pos.push(x, y, z), uv.push((uv[2 * i] + uv[2 * j]) / 2, (uv[2 * i + 1] + uv[2 * j + 1]) / 2);
   for (let k = 0; k < 3; k++) rgb.push((rgb[p + k] + rgb[q + k]) / 2);
  }
  const next = []; todo = []; for (let t = 0; t < triangles.length; t += 3) {
   const i = triangles[t], j = triangles[t + 1], k = triangles[t + 2], a = mids.get(key(i, j)), b = mids.get(key(j, k)), c = mids.get(key(k, i));
   a && b && c ? (put(i, a, c), put(a, j, b), put(c, b, k), put(a, b, c)) : a && b ? pair(i, j, k, a, b) : b && c ? pair(j, k, i, b, c) : c && a ? pair(k, i, j, c, a) : a ? (put(i, a, k), put(a, j, k)) : b ? (put(j, b, i), put(b, k, i)) : c ? (put(k, c, j), put(c, i, j)) : next.push(i, j, k);
  }
  triangles = next;
 }
 const result = rounds ? keep.concat(triangles) : idx;
 return stats && Object.assign(stats, { initial, faces, added: pos.length / 3 - initial, addedFaces: result.length / 3 - faces, rounds, samples, limit, tolerance, capped: capped || rounds === 12 }), result;
}
export { refineGround };
