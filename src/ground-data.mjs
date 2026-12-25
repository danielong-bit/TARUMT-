import { refineGround } from "./refine-ground.mjs";
export function groundData(profile, { bounds = [-750, -750, 750, 750], near = [-410, -290, 480, 312], step = 5, outStep = 48, datum = -0.032, cutRects = [], refineRects = [], adaptiveGround = !0, groundStats = {} } = {}) {
 const [west, north, east, south] = bounds; if (typeof profile != "function" || step <= 0 || outStep <= 0 || !(west < east && north < south)) throw Error("Invalid campus ground options");
 const axis = (from, to, a, b, extra, innerA, innerB) => {
  const hotA = Math.max(a, from), hotB = Math.min(b, to), values = [from, to, hotA, hotB, ...extra.filter((k) => k > from && k < to)];
  for (let i = from + outStep; i < hotA; i += outStep) values.push(i); for (let i = hotA + step, k = 1; i < hotB; i += step, k++)
   adaptiveGround && (i < innerA || i > innerB) && k & 1 || values.push(i);
  for (let i = hotB + outStep; i < to; i += outStep) values.push(i); const sorted = [...new Set(values)].sort((x, y) => x - y), clean = [];
  for (const v of sorted) (!clean.length || v - clean.at(-1) >= 5e-3) && clean.push(v); return clean;
 }, edges = (r, coord, size) => [r[coord] - r[size] / 2, r[coord] + r[size] / 2], lines = (coord, size) => [...cutRects.flatMap((r) => edges(r, coord, size)), ...refineRects.flatMap((r) => edges(r, coord, size))], xx = axis(west, east, near[0], near[2], lines("x", "w"), -380, 439), zz = axis(north, south, near[1], near[3], lines("z", "d"), -209, 260), pos = [], uv = [], idx = [], rgb = [];
 for (const z of zz) for (const x of xx) {
  const y = profile(x, z); if (!Number.isFinite(y)) throw Error("Ground mesh profile must be finite");
  pos.push(x, y + datum, z), uv.push((x - west) / (east - west), 1 - (z - north) / (south - north));
  const dx = (profile(x + 1, z) - profile(x - 1, z)) * 0.5, dz = (profile(x, z + 1) - profile(x, z - 1)) * 0.5, bank = Math.max(0, Math.min(0.67, (Math.hypot(dx, dz) - 0.17) * 1.7)), mottling = 0.963 + 0.041 * Math.sin(0.027 * x + 0.041 * z) + 0.022 * Math.sin(0.131 * x - 0.095 * z);
  rgb.push(mottling * (1 + bank * 0.16), mottling * (1 - bank * 0.21), mottling * (1 - bank * 0.32));
 }
 for (let j = 0; j < zz.length - 1; j++) for (let i = 0; i < xx.length - 1; i++) {
  const x = (xx[i] + xx[i + 1]) / 2, z = (zz[j] + zz[j + 1]) / 2; if (cutRects.some((r) => Math.abs(x - r.x) < r.w * 0.5 && Math.abs(z - r.z) < r.d * 0.5)) continue;
  const a = i + j * xx.length, b = a + xx.length; idx.push(a, b, a + 1, a + 1, b, b + 1);
 }
 let refinedIdx = adaptiveGround ? refineGround({ pos, idx, uv, rgb, profile, datum, cutRects, lite: step >= 4.5, stats: groundStats }) : idx;
 // Reserve a small independent budget at the head of the DTAR east approach.
 // Use the same profile and conforming splitter; don't insert city-wide axes.
 if(adaptiveGround) {
  groundStats.dtarRoadEdge={};
  refinedIdx=refineGround({pos,idx:refinedIdx,uv,rgb,profile,datum,cutRects,lite:step>=4.5,area:[20,-38,29,-28],tolerance:.014,minSpan:.075,compact:true,vertexLimit:pos.length/3+512,stats:groundStats.dtarRoadEdge});
  // Keep the small hall stair-to-ground transition conforming at both terrain LODs.
  groundStats.dtarSouthLanding={};
  refinedIdx=refineGround({pos,idx:refinedIdx,uv,rgb,profile,datum,cutRects,lite:step>=4.5,area:[54,-16,66,-5],tolerance:.012,minSpan:.075,compact:true,vertexLimit:pos.length/3+1024,stats:groundStats.dtarSouthLanding});
 }
 return {
  position:new Float32Array(pos),uv:new Float32Array(uv),color:new Float32Array(rgb),
  index:pos.length/3>=65535?new Uint32Array(refinedIdx):new Uint16Array(refinedIdx),
  stats:groundStats
 };
}
