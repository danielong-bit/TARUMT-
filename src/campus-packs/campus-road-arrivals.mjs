import { frame, pt } from "./campus-road-geometry.mjs";
import { parkingRow, wheel, PARKED_COACH_LIFT } from "./campus-road-cars.mjs";
const chamfer = 12434862, black = 3160122, white = 13751237, yellow = 15055178, steel = 8424075, ramp = frame([0, 0]), f32 = (n) => ((Math.imul(n, 73244475) ^ Math.imul(n + 57, 668265261)) >>> 0) / 4294967296;
function gateCarriageway(w) {
 w.rect(ramp, -93.84, 80.94, 16.66, 37.75, 0.064, 5855834), w.rect(ramp, -84.21, 81.07, 4.92, 37.46, 0.065, 5856091), w.rect(ramp, -80.48, 80.18, 0.093, 36.63, 0.088, yellow), w.rect(ramp, -83.7, 80.29, 0.087, 36.87, 0.088, yellow);
 for (let i = 0; i < 14; i++) { const z = 63.573 + i * 2.535; w.rect(ramp, -91.5, z, 5.09, 0.073, 0.083, 12959638), w.rect(ramp, -89.02, z, 0.075, 0.55, 0.084, white); }
 w.rect(ramp, -94.16, 80.07, 0.32, 33.13, 0.079, 4343622); for (let i = 0; i < 13; i++) {
  const z = 64.84 + i * 2.535; if (w.box(ramp, -93.78, z, 0.115, 0.14, 1.47, 0.11, chamfer, 1), i % 4 === 0) {
   w.rect(ramp, -94.15, z, 0.29, 0.985, 0.083, black); for (let n = -5; n <= 5; n++) w.rect(ramp, -94.15, z + n * 0.085, 0.25, 0.027, 0.089, steel);
  }
 }
 const B = ["11110", "11001", "11001", "11110", "11001", "11001", "11110"], U = ["11001", "11001", "11001", "11001", "11001", "11001", "01110"], S = ["01111", "11000", "11000", "01110", "00011", "00011", "11110"];
 for (const z of [69.58, 82.82])
  for (const [k, c] of [B, U, S].entries())
   for (let i = 0; i < c.length; i++) for (let j = 0; j < 5; j++) if (c[i][j] === "1") {
    const u = -82.05 + 0.581 * (1 - k) + 0.103 * (2 - j), v = z + (3 - i) * 0.183; w.rect(ramp, u, v, 0.105, 0.185, 0.086, yellow, 0, 0.76 + 0.23 * f32(i * 77 + j));
   }
 for (const i of [0, 1]) { const z = 77.76 + i * 12.18; w.rect(ramp, -86.3, z, 0.149, 2.54, 0.09, 14275502), w.top([[-86.82, z - 0.85], [-86.3, z - 1.69], [-85.78, z - 0.85]], 0.091, 14275502); }
 for (let i = 0; i < 14; i++) {
  const x = (i % 3 === 0 ? -84.54 : -88.22) + 0.52 * f32(i * 7), z = 63.3 + i * 2.48, sx = 0.18 + 0.31 * f32(6 * i), sz = 0.48 + 1.44 * f32(i * 98); wetMark(w, x, z, sx, sz, i);
 }
}
function wetMark(w, x, z, sx, sz, seed) {
 const center = [x, z], n = 14, loop = [];
 for (let i = 0; i < n; i++) { const a = i * Math.PI * 2 / n, scale = 0.65 + 0.35 * f32(i * 139 + seed); loop.push([x + sx * scale * Math.cos(a), z + sz * scale * Math.sin(a)]); }
 for (let i = 0; i < n; i++) w.top([center, loop[i], loop[(i + 1) % n]], 0.072, 3423808, 4);
}
function shelters(w, a) {
 const f = frame([-78.2, 79.56]); w.rect(f, -0.055, 0, 3.95, 37.4, 0.098, 11578782); for (let n = -8; n <= 8; n++) w.rect(f, 0, n * 2.2, 3.81, 0.016, 0.1, 7829865);
 for (let j = -25; j <= 25; j++) { const z = j * 0.72; w.box(f, -1.92, z, 0.143, 0.22, 0.718, 0.108, j % 2 ? 2567213 : 14868691, 1, 1, !1); }
 const tones = [0x9a9db7, 0x2e82ae, 0x9a9db7, 0x2e82ae, 0x9a9db7]; for (let n = 0; n < 5; n++) {
  const z = (n - 2) * 7.48, c = tones[n];
  // Shallow barrel roof. Keep the straight eaves continuous across bays.
  for(const side of [-1,1])w.box(f,-.16+side*2.265,z,3.02,.076,7.48,.16,0xb6babb);
  const roof=(i,v,lift=0)=>pt(f(-.16+2.265*i/4,v),3.08+.47*(1-i*i/16)+lift);
  for(let i=-4;i<4;i++){
   const strip=(v,V,lift,color)=>w.face([roof(i,v,lift),roof(i,V,lift),roof(i+1,V,lift),roof(i+1,v,lift)],color,1);
   strip(z-3.74,z+3.74,0,0xe1e3df);
   for(let j=-5;j<=5;j++)strip(z+j*.68-.017,z+j*.68+.017,.014,0x929b9f);
  }
  for (const off of [-2.58, 0.12]) {
   const h = z + off; for (let i = 0; i < 11; i++) {
    const y = 1.525 + 0.11 * i, t = -1.633;
    w.face([pt(f(t, h - 1.02), y), pt(f(t, h + 1.02), y), pt(f(t + 0.115, h + 1.02), y + 0.101), pt(f(t + 0.115, h - 1.02), y + 0.101)], c, 1, 0.87 + 0.07 * (i % 3)), w.box(f, t + 0.012, h, y, 0.038, 2.048, 0.017, c, 1, 0.73, !1);
   }
   for (const sign of [-1, 1]) { const q = h + 1.052 * sign; w.post(f, -1.53, q, 0.099, 0.068, 0.079, 2.83, steel, 1, !1), w.post(f, -1.25, q, 0.098, 0.051, 0.051, 0.875, steel, 1, !1); }
   w.box(f, -1.25, h, 0.976, 0.054, 2.124, 0.052, steel), w.box(f, -1.25, h, 0.446, 0.038, 2.087, 0.041, steel), a.block?.(-79.607, 79.56 + h, 0.33, 2.05, 0);
  }
  for (const s of [-1, 1]) { const p = z + s * 1.88; w.post(f, 1.61, p, 0.1, 0.113, 0.107, 2.89, steel), w.box(f, -0.12, p, 2.908, 4.52, 0.077, 0.14, 6779504); }
  w.box(f, 1.237, z, 0.56, 0.46, 3.14, 0.091, 10067862); for (const sign of [-1, 1]) w.box(f, 1.237, z + sign * 1.15, 0.32, 0.344, 0.125, 0.42, steel);
  a.block?.(-76.963, 79.56 + z, 0.455, 3.14, 0);
  // Numbered discs face the bus lane above the rolled edge of the roof.
  const q=f(-2.49,z+2.246);
  w.box(f,-2.42,z+2.246,3.34,.054,.054,.66,steel);
  a.sign?.("BUS "+(n+1),q[0],3.57,q[1],.83,.83,{background:"#1c5593",yaw:-Math.PI/2,busNumber:n+1});
  w.box(f, 0.02, z, 2.913, 0.18, 1.42, 0.088, 5661795), w.box(f, 0.02, z, 2.86, 0.128, 1.345, 0.049, 14278351), w.box(f, 1.695, z + 1.91, 1.55, 0.06, 0.05, 2.801, 4741211), w.box(f, -2.45, z + 0.45, 2.963, 0.018, 0.189, 0.165, 9137749, 3);
 }
}
function shuttleDetail(w, a, x, z, angle = 0, openArches = false) {
 const f = frame([x, z], angle), B = (u, v, h, dx, dz, dy, c, m = 2) => w.box(f, u, v, h+PARKED_COACH_LIFT, dx, dz, dy, c, m); B(0, -0.012, 2.015, 2.312, 8.451, 0.909, 2041897); for (const s of [-1, 1]) {
  if(openArches) {
   // Keep a continuous side above the axles, but no opaque skirt across the tyres.
   for(const [lo,hi] of [[-4.28,-3.10],[-2.10,2.30],[3.30,4.28]]) {
    B(s*1.214,(lo+hi)/2,.658,.050,hi-lo,.456,0xc1bca9);
    B(s*1.244,(lo+hi)/2,.518,.020,hi-lo,.067,0x827e76);
   }
   for(const axle of [-2.6,2.8]) for(let i=0;i<12;i++) {
    const point = (i,r)=>{const t=Math.PI*i/12;return pt(f(s*1.247,axle+Math.cos(t)*r),.46+PARKED_COACH_LIFT+Math.sin(t)*r);};
    w.face([point(i,.442),point(i+1,.442),point(i+1,.492),point(i,.492)],0xbab3a0,2);
   }
  } else B(s * 1.248, 0, 0.701, 0.038, 8.56, 0.289, 4542288);
  B(s * 1.257, 0, 0.95, 0.023, 8.58, 0.146, 9789242), B(s * 1.251, 0, 1.062, 0.024, 8.56, 0.025, 6375480);
  for (const dz of [-2.6, 2.8]) wheel(w, f, s * 1.318, dz, 0.46+PARKED_COACH_LIFT, 0.43, s, { bus: !0 }); for (const dz of [-2.05, -0.69, 0.67, 2.03, 3.39])
   B(s * 1.257, dz, 2.03, 0.027, 0.116, 0.818, black), B(s * 1.267, dz - 0.316, 1.53, 0.025, 0.409, 0.053, 12961725);
  for (const y of [1.61, 2.419])
   B(s * 1.251, -0.019, y, 0.026, 8.398, 0.049, black), B(0, s * 4.343, y, 2.142, 0.022, 0.048, black);
  for (const edge of [-1, 1])
   B(edge * 1.092, s * 4.341, 2.02, 0.072, 0.027, 0.74, black), B(edge * 0.84, s * 4.355, 1.26, 0.472, 0.058, 0.162, 3225144), B(edge * 0.84, s * 4.389, 1.27, 0.324, 0.012, 0.106, s > 0 ? 13091748 : 9253667), B(edge * 1.118, s * 4.346, 1.2, 0.102, 0.028, 0.24, 11428402);
  B(0, s * 4.354, 0.814, 2.34, 0.115, 0.212, 4344138), B(0, s * 4.419, 0.844, 0.532, 0.017, 0.17, 2303014), B(9e-3, s * 4.432, 0.847, 0.398, 0.013, 0.05, 9476762), B(0, s * 4.359, 1.254, 0.87, 0.065, 0.34, black);
  for (let j = -2; j <= 2; j++) B(0, s * 4.397, 1.25 + j * 0.062, 0.818, 0.03, 0.019, 9541257); B(0, s * 4.353, 2.265, 1.1, 0.029, 0.24, 1779499); const p = f(0, s * 4.372);
  a.sign?.("TAR UMT", p[0], 2.272+PARKED_COACH_LIFT, p[1], 1.07, 0.226, { background: "#192527", color: "#eee4af", yaw: angle + (s > 0 ? 0 : Math.PI) }), B(s * 1.229, 3.856, 2.234, 0.382, 0.097, 0.043, 3291964), B(s * 1.45, 3.856, 2.089, 0.136, 0.15, 0.355, 3226685), B(s * 1.247, 0.54, 0.89, 0.028, 0.697, 0.32, 8478025, 3);
 }
 B(0, 4.358, 1.989, 0.055, 0.032, 0.598, black); for (const side of [-1, 1]) {
  const u = 0.545 * side; w.face([pt(f(u - 0.33, 4.379), 1.646+PARKED_COACH_LIFT), pt(f(u - 0.3, 4.379), 1.646+PARKED_COACH_LIFT), pt(f(u + 0.24, 4.379), 1.924+PARKED_COACH_LIFT), pt(f(u + 0.216, 4.379), 1.924+PARKED_COACH_LIFT)], 2173226, 2);
 }
 B(-1.271, 1.422, 1.578, 0.034, 0.992, 1.655, black); for (const s of [-1, 1]) B(-1.292, 1.422 + s * 0.229, 1.71, 0.021, 0.393, 1.197, 4675932);
 B(-1.29, 1.422, 0.733, 0.117, 1.043, 0.084, 9410444), B(0, -0.77, 2.76, 1.57, 2.87, 0.172, 10067350); for (let i = 0; i < 11; i++) B(0, -1.92 + i * 0.178, 2.852, 1.37, 0.073, 0.025, 5989987);
}
function eastSpine(w, a, index) {
 const q = index.byId.get("east-campus"), z0 = q.nearest([265.4, 5.1]).t; for (const [start, end, side] of [[z0 - 13.7, z0 + 11.5, -1]]) {
  const n = Math.ceil((end - start) / 2.33); let lastBuilt = -2; for (let i = 0; i < n; i++) {
   const t = start + i * (end - start) / n, b = start + (i + 1) * (end - start) / n, p = q.at(t, side * (q.half + 0.36)), r = q.at(b, side * (q.half + 0.36));
   if (index.near(p, 0.86, q) || index.near(r, 0.86, q)) continue;
   const len = Math.hypot(r[0] - p[0], r[1] - p[1]), yaw = Math.atan2(r[0] - p[0], r[1] - p[1]), g = frame(p, yaw), post = (v) => w.post(g, 0, v, 0.035, 0.047, 0.047, 0.932, steel, 1, !1);
   i !== lastBuilt + 1 && post(0), post(len), lastBuilt = i; for (const h of [0.38, 0.667, 0.94]) w.box(g, 0, len / 2, h, 0.045, len, 0.041, steel); const [x, z] = g(0, len / 2);
   a.block?.(x, z, 0.045, len, yaw);
  }
 }
}
function createCampusArrivals(w, a, index, { shelter = !0, shuttles = !0 } = {}) {
 gateCarriageway(w), parkingRow(w, a), shelter && shelters(w, a), shuttles && (w.withCoachDetail(()=>shuttleDetail(w, a, -81.66, 91.4, 0, true)), shuttleDetail(w, a, 43.23751, 43.58332, 1.5465453)), eastSpine(w, a, index);
}
export { createCampusArrivals };
