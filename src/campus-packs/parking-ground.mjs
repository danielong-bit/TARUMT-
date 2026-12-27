import { parkingMask, parkingShader, sampleParkingMask } from "./parking-mask.mjs";
import { makeTex } from "./pack-util.mjs";
const textures = new WeakMap(), inBox = (t, x, z, r) => x >= t.x0 - r && x <= t.x1 + r && z >= t.z0 - r && z <= t.z1 + r;
function tightenLotGrade({ position, uv, color }, indices, grade, isNear, visible, tol = .023) {
 const xyz = Array.from(position), st = Array.from(uv), rgb = Array.from(color), val = new Map(), midM = new Map();
 let tris = indices, added = 0;
 const ht = (x, z) => { const k = x.toFixed(6) + ":" + z.toFixed(6); return val.get(k) ?? (val.set(k, grade(x, z)), val.get(k)); };
 const edge = (a, b) => Math.min(a, b) + ":" + Math.max(a, b);
 const mp = (a, b) => {
  const k = edge(a, b); if (midM.has(k)) return midM.get(k);
  const i = xyz.length / 3, x = (xyz[3 * a] + xyz[3 * b]) * .5, z = (xyz[3 * a + 2] + xyz[3 * b + 2]) * .5;
  xyz.push(x, isNear(x, z) ? ht(x, z) : (xyz[3 * a + 1] + xyz[3 * b + 1]) * .5, z);
  for (let j = 0; j < 2; j++) st.push((st[2 * a + j] + st[2 * b + j]) * .5);
  for (let j = 0; j < 3; j++) rgb.push((rgb[3 * a + j] + rgb[3 * b + j]) * .5);
  return midM.set(k, i), i;
 };
 const samples = [[.5, .5], [0, .5], [.5, 0], [1 / 3, 1 / 3], [.75, .125], [.125, .75], [.125, .125], [.25, .5], [.5, .25], [.25, .25], [.75, .25], [.25, .75], [.25, 0], [0, .25], [0, .75], [.75, 0]];
 for (let pass = 0; pass < 5; pass++) {
  const split = new Set();
  for (let k = 0; k < tris.length; k += 3) {
   const ids = tris.slice(k, k + 3), x = ids.map((i) => xyz[3 * i]), z = ids.map((i) => xyz[3 * i + 2]), y = ids.map((i) => xyz[3 * i + 1]);
   const d = (i, j) => Math.hypot(x[i] - x[j], z[i] - z[j]), ls = [d(0, 1), d(1, 2), d(2, 0)], e = ls.indexOf(Math.max(...ls));
   if (ls[e] < .4) continue;
   for (const [a, b] of samples) {
    const u = 1 - a - b, px = x[0] * a + x[1] * b + x[2] * u, pz = z[0] * a + z[1] * b + z[2] * u;
    if (!visible(px, pz) || Math.abs(y[0] * a + y[1] * b + y[2] * u - ht(px, pz)) <= tol) continue;
    const w = u === 0 ? 0 : a === 0 ? 1 : b === 0 ? 2 : e; split.add(edge(ids[w], ids[(w + 1) % 3]));
   }
  }
  if (!split.size) break;
  const next = [];
  for (let k = 0; k < tris.length; k += 3) {
   const ix = tris.slice(k, k + 3), fl = ix.map((i, j) => split.has(edge(i, ix[(j + 1) % 3]))), n = fl.filter(Boolean).length;
   if (!n) { next.push(...ix); continue; }
   const j = n === 2 ? fl.indexOf(!1) : fl.indexOf(!0), [a, b, c] = [ix[j], ix[(j + 1) % 3], ix[(j + 2) % 3]];
   if (n === 1) { const p = mp(a, b); next.push(a, p, c, p, b, c); }
   else if (n === 2) { const p = mp(b, c), q = mp(c, a); next.push(a, b, q, b, p, q, q, p, c); }
   else { const p = mp(a, b), q = mp(b, c), r = mp(c, a); next.push(a, p, r, p, b, q, r, q, c, p, q, r); }
  }
  added += (next.length - tris.length) / 3; tris = next;
 }
 if (added) position = new Float32Array(xyz), uv = new Float32Array(st), color = new Float32Array(rgb);
 return { position, uv, color, indices: tris, added };
}
export function prepareParkingGround(data, profile) {
 const mask = parkingMask(), p = data.position.slice(), idx = data.index, main = [], near = new Uint8Array(p.length / 3);
 let marked = [];
 const nearLot = (x, z) => sampleParkingMask(mask, x, z) || [[2.6, 0], [-2.6, 0], [0, 2.6], [0, -2.6]].some(([a, b]) => sampleParkingMask(mask, x + a, z + b));
 for (let i = 0; i < near.length; i++) { const x = p[3 * i], z = p[3 * i + 2]; if (!mask.tiles.some((t) => inBox(t, x, z, 6))) continue; near[i] = 1; if (nearLot(x, z)) p[3 * i + 1] = profile(x, z) + .001; }
 for (let i = 0; i < idx.length; i += 3) { const a = idx[i], b = idx[i + 1], c = idx[i + 2]; (near[a] || near[b] || near[c] ? marked : main).push(a, b, c); }
 if (!marked.length) return data;
 const ref = tightenLotGrade({ ...data, position: p }, marked, (x, z) => profile(x, z) + .001, nearLot, (x, z) => sampleParkingMask(mask, x, z) || [[.55, 0], [-.55, 0], [0, .55], [0, -.55]].some(([a, b]) => sampleParkingMask(mask, x + a, z + b)), .02);
 marked = ref.indices; const index = new Uint32Array(main.length + marked.length); index.set(main); index.set(marked, main.length);
 return { ...data, position: ref.position, uv: ref.uv, color: ref.color, index, parking: { mask, split: main.length, added: ref.added, small: idx instanceof Uint16Array } };
}
export function surfaceParkingGround(T, base, { split, mask, added, small }) {
 const g = base.geometry, indices = g.index.array, pg = new T.BufferGeometry();
 base.userData.parkingGradeExtraFaces = added;
 for (const [k, attr] of Object.entries(g.attributes)) pg.setAttribute(k, attr);
 pg.setIndex(new T.BufferAttribute(indices.subarray(split), 1)); pg.boundingSphere = g.boundingSphere.clone(); pg.boundingBox = g.boundingBox.clone();
 g.setIndex(new T.BufferAttribute(small ? new Uint16Array(indices.subarray(0, split)) : indices.subarray(0, split), 1));
 let tex = textures.get(T);
 if (!tex) tex = makeTex(T, mask.bytes, mask.width, mask.height, { name: "Official parking \xB7 coverage and bay paint", repeat: !1, fmt: T.RedFormat, type: T.UnsignedByteType, unpack: 1 }), tex.colorSpace = T.NoColorSpace, textures.set(T, tex);
 const mat = base.material.clone(), old = base.material.onBeforeCompile, prefix = parkingShader(mask);
 mat.name = "Registered campus parking / terrain";
 mat.onBeforeCompile = function (s, r) {
  old?.call(this, s, r); s.uniforms.tarLots = { value: tex };
  s.vertexShader = "varying vec2 vTarLots;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvTarLots=(modelMatrix*vec4(position,1.)).xz;");
  s.fragmentShader = prefix + s.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
float lot=tarLot(vTarLots),cover=clamp(lot*(255./128.),0.,1.),paint=clamp((lot-128./255.)*(255./127.),0.,1.),grain=fract(sin(dot(floor(vTarLots*13.),vec2(12.9898,78.233)))*43758.5453);
diffuseColor.rgb=mix(diffuseColor.rgb,mix(mix(vec3(.100,.112,.116),vec3(.145,.148,.142),grain*.8),vec3(.85,.85,.77),paint),cover);`);
 };
 mat.customProgramCacheKey = () => base.material.customProgramCacheKey() + "/tar-lot-mask-v1";
 const patch = new T.Mesh(pg, mat); patch.name = "Official parking / grade-registered ground"; patch.receiveShadow = !0;
 patch.userData.parkingMask = { texture: tex, glsl: prefix, tiles: mask.tiles.map(({ sourceSeq, x0, z0, x1, z1, u, v }) => ({ sourceSeq, x0, z0, x1, z1, u, v })), scale: mask.scale };
 base.add(patch);
}
