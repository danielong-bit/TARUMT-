import { MELATI_BRIDGE, ROAD_GATES } from "./campus-road-plan.mjs";
import { frame, pt } from "./campus-road-geometry.mjs";
import { MELATI_BOARDS, BOUNDARY_MARKERS, GATE_WAYFINDING } from "./campus-road-signs.mjs";
import { dist } from "./campus-road-math.mjs";
const charcoal = 3425092, galv = 7700348, glaze = 6523794, trim = 3228486, light = 15592150;
import { bayuRoof } from "../block-l/placement.mjs";
function roofLink(w) {
 // Span the full road width. Keep the two portal frames on the verges,
 // independent of the skew of the pedestrian crossing.
 const {x,z,angle}=bayuRoof, f=(u,v)=>[x+u,z+v-u*Math.tan(angle)];
 const white=0xeef2f5, steel=0xc8d0cf, left=-5.46, right=4.76;
 const crown=v=>5.91-Math.abs(v)*.105;
 for(let j=-8;j<8;j++){
  const a=j*.37,b=a+.37;
  const sheet=[[-6,a],[-6,b],[6.55,b],[6.55,a]].map(([u,v])=>pt(f(u,v),crown(v)));
  w.face(sheet,white,1);
  w.face(sheet.map(([x,y,z])=>[x,y-.06,z]).reverse(),white,1,.89);
  w.box(f,.275,a,crown(a)+.014,12.55,.032,.028,steel);
 }
 for(const s of [-1,1]){
  const v=s*2.48;
  w.box(f,.275,s*2.95,5.53,12.55,.08,.14,white);
  for(const u of [left,right]){
   // West frame stands on the recessed terrace, below the road datum.
   const foot=w.graded ? (u === left ? -1.02 : -.14) : .06;
   w.post(f,u,v,foot,.19,.19,5.12-foot,white);
   w.box(f,u,v,5.15,.36,.32,.06,steel);
   if(s===1)w.box(f,u,0,5.51,.15,5.7,.12,white);
  }
  for(const h of [5.23,5.5])w.box(f,.275,v,h,12.55,.1,.1,white);
  for(let i=0;i<20;i++){
   const u=left+i*(right-left)/20,b=u+(right-left)/20;
   const y=i%2?5.45:5.28,h=10.73-y;
   const strip=[[u,y-.032],[u,y+.032],[b,h+.032],[b,h-.032]].map(([p,q])=>pt(f(p,v),q));
   w.face(strip,white,1); w.face([...strip].reverse(),white,1);
  }
 }
 // Turn the covered walk along the east verge and into the Arena opening.
 const entry = frame([-30.3, 0]);
 w.box(entry, 0, 2.19, 5.35, 2.22, 6.58, .12, white);
 w.box(entry, 2.29, 0, 5.35, 2.36, 2.2, .12, white);
 for (const sign of [-1, 1]) {
  w.box(entry, sign * 1.04, 2.2, 5.2, .1, 6.6, .18, steel);
  w.box(entry, 2.28, sign * 1.04, 5.2, 2.46, .1, .18, steel);
 }
 for(let i=-4;i<=4;i++){
  const u=i*1.08;
  w.box(f,u,0,5.55,.083,4.86,.094,steel);
  w.box(f,u,0,5.72,.078,.08,.26,steel);
  if(i%2===0)w.box(f,u,0,5.475,.12,1.36,.056,light);
 }
}
function melati(w, a) {
 for (let i = 0; i < 3; i++) {
  const p = MELATI_BRIDGE[i], e2 = MELATI_BRIDGE[i + 1], L2 = dist(p, e2), f2 = frame(p, Math.atan2(e2[0] - p[0], e2[1] - p[1])), begin = i === 0 ? 1.67 : 0, end = i === 2 ? L2 - 0.03 : L2, span = end - begin, mid = (end + begin) / 2, count = Math.ceil(span / 4.1);
  w.box(f2, 0.1, mid, 2.77, 3.62, span + 0.2, 0.09, 6581612, 1); for (const u of [-1.6, -0.42, 0.78, 1.8]) w.box(f2, u, mid, 2.693, 0.046, span + 0.09, 0.071, 5266780, 1);
  for (let j = 0.18; j < span - 0.02; j += 0.185) w.box(f2, 0.1, begin + j, 2.715, 3.6, 0.026, 0.027, 5265754, 1); for (let j = 0; j < count; j++) {
   const l = begin + (j + 0.16) * span / count, foot = w.graded ? -0.065 : 0.09;
   w.post(f2, -1.47, l, foot, 0.118, 0.13, 2.69 - foot, 5397593, 1), w.box(f2, 0.1, l, 2.652, 3.59, 0.099, 0.11, 5463388, 1), w.box(f2, -0.3, l, 2.582, 1.04, 0.143, 0.046, 5397342, 1), w.box(f2, -0.3, l, 2.542, 0.96, 0.129, 0.031, 13225930, 1);
   const pipe = w.graded ? foot : 0.05;
   if (w.box(f2, -1.61, l, (2.67 + pipe) / 2, 0.039, 0.04, 2.67 - pipe, 4411726, 1), w.rect(f2, 0, l, 3.06, 0.025, w.graded ? 0.014 : 0.106, 7370609), j % 2 === 0) {
    w.box(f2, 0.23, l + 1.14, 2.83, 2.75, 1.61, 0.058, 3161932, 1); for (const u of [-1.09, -0.63, -0.17, 0.29, 0.75, 1.21, 1.55]) w.box(f2, u, l + 1.14, 2.864, 0.014, 1.6, 9e-3, 5730939, 1);
   }
  }
  for (let cut = begin + 0.55; cut < end - 0.55; cut += 1.9) { const base = w.graded ? -0.065 : 0; w.box(f2, -1.77, cut, (1.62 + base) / 2, 0.055, 0.055, 1.62 - base, 4346442, 1); }
  for (const y of [0.31, 0.66, 1.04, 1.42]) w.box(f2, -1.77, mid, y, 0.027, span, 0.023, 3819587, 1); w.rect(f2, 2.98, mid, 2.68, span, 5e-3, 7702603);
 }
 for (const b2 of MELATI_BOARDS) {
  const f2 = frame([b2.x, b2.z], b2.yaw); w.box(f2, 0, -0.036, b2.y, b2.width + 0.033, 0.054, b2.height + 0.025, 3558215, 1); for (const side of [-1, 1]) {
   const u = side * (b2.width * 0.5 - 0.147); w.box(f2, u, -0.036, 2.619, 0.028, 0.037, 0.234, 4806231, 1), w.box(f2, u, -0.036, 2.512, 0.084, 0.057, 0.038, 7502197, 1);
  }
  const [x2, z2] = f2(0, -0.072); a.sign?.(b2.back, x2, b2.y, z2, b2.width, b2.height, { background: b2.bg, yaw: b2.yaw + Math.PI });
 }
 const f = frame([-211.78, -25.74], Math.PI * 0.26); w.box(f, 0, -0.053, 2.35, 3.31, 0.062, 0.474, 3691341, 1); const [x, z] = f(0, -0.094);
 a.sign?.("GATE 3  \xB7  RED BRICKS", x, 2.35, z, 3.3, 0.45, { background: "#38534d", yaw: Math.PI * 1.26 });
 const [b, e] = MELATI_BRIDGE, L = dist(b, e), beam = frame(b, Math.atan2(e[0] - b[0], e[1] - b[1])), t = 1.67 + 0.16 * (L - 1.67) / Math.ceil((L - 1.67) / 4.1);
 for (const [u, v] of [[-1.42, 0.24], [1.42, -1.57]]) {
  const start = beam(v, t), end = f(u, -0.064), h = frame(start, Math.atan2(end[0] - start[0], end[1] - start[1])), d = dist(start, end);
  w.box(h, 0, d * 0.5, 2.624, 0.048, d + 0.028, 0.054, 4542802, 1), w.box(f, u, -0.06, 2.574, 0.045, 0.054, 0.105, 4081990, 1);
 }
}
function markers(w, a, index) {
 for (const [number, x, z] of BOUNDARY_MARKERS) {
  const g = ROAD_GATES.find((b) => b.number === number), f = frame([x, z], g.bearing); if (!index.near([x, z], 0.39)) {
   w.post(f, 0, 0, 0.015, 0.42, 0.41, 1.45, 11644580, 1), w.box(f, 0, 0, 1.504, 0.51, 0.5, 0.1, 4609366, 1), w.box(f, 0, 0, 1.087, 0.88, 0.45, 0.49, 3426630, 1); for (const side of [-1, 1]) {
    const p = f(0, side * 0.241);
    a.sign?.("GATE " + g.number, p[0], 1.08, p[1], 0.83, 0.37, { background: "#344946", color: "#f6f0da", yaw: g.bearing + (side > 0 ? 0 : Math.PI), subtitle: GATE_WAYFINDING[number] });
   }
  }
 }
}
function signs(w, a) {
 if (w.graded && a.box && a.sign && a.mat) {
  const finish = a.mat("Rimba / guide mount", "#35433b"); a.box(-120.36, 2.685, 4, 1.93, 0.444, 0.064, finish); for (const side of [1, -1]) a.sign(
   side > 0 ? "<  DK 1\u20138" : "<  THE RIMBA", -120.36, 2.685, 4 + 0.035 * side, 1.86, 0.383, { yaw: side > 0 ? 0 : Math.PI, background: "#394b42", color: "#eee6ce" }
  );
 }
 if (w.graded) {
  const f = frame([-74.19, 5.68]); w.post(f, 0, 0, 9e-3, 0.066, 0.066, 1.85, 5395278, 1, !1);
  for (let i = 0; i < 7; i++) w.box(f, 0, 0, 0.15 + i * 0.185, 0.068, 0.068, 0.124, i % 2 ? 4869449 : 13749436, 1); const sheet = (u, y) => pt(f(u, 0.043), y);
  w.face([sheet(0, 1.52), sheet(0.333, 1.853), sheet(0, 2.186), sheet(-0.333, 1.853)], 3882288, 1); const panel = (u, y) => pt(f(u, 0.046), y);
  w.face([panel(0, 1.543), panel(0.31, 1.853), panel(0, 2.163), panel(-0.31, 1.853)], 14593608, 1), w.face([panel(-0.169, 1.81), panel(0.169, 1.81), panel(0.096, 1.888), panel(-0.091, 1.888)], 3421995, 1);
 }
 for (const [x, z, ang] of [[-40.98, 2.11, 1.2], [-30.54, -9.7, 4.7]]) {
  const f = frame([x, z], ang); w.post(f, 0, 0, 4e-3, 0.055, 0.055, 1.85, 5331028, 1, !1), w.box(f, 0, 0.025, 1.75, 0.46, 0.021, 0.46, 14855743, 1);
  const a1 = pt(f(-0.16, 0.052), 1.68), b = pt(f(0.16, 0.052), 1.68), c = pt(f(0.078, 0.052), 1.793), d = pt(f(-0.078, 0.052), 1.793); w.face([a1, b, c, d], 2436396, 1);
 }
}
// Use the road writer so the rail follows the very same graded vertices as
// the walk. Keep the inside free, including the southern court crossover.
function guardRail(w,a,route,start,end,offset,pairs){
 const edge=0xd1cabd,steel=0x566269,cap=0xa9b4b6;
 for(let i=0;i<pairs;i++){
  const lo=start+(end-start)*i/pairs,hi=start+(end-start)*(i+1)/pairs;
  const [x,z]=route.at(lo,offset),[X,Z]=route.at(hi,offset);
  const length=Math.hypot(X-x,Z-z),yaw=Math.atan2(z-Z,X-x),f=frame([x,z],yaw);
  w.box(f,length/2,0,.103,length,.156,.213,edge);
  w.box(f,length/2,0,1.045,length+.012,.064,.067,cap);
  for(const h of [.46,.745])w.box(f,length/2,0,h,length,.033,.036,steel);
  w.post(f,0,0,.13,.066,.066,.923,steel,1,false);
  if(i===pairs-1)w.post(f,length,0,.13,.066,.066,.923,steel,1,false);
  a.block?.((x+X)/2,(z+Z)/2,length+.054,.156,yaw,{minY:-.12,maxY:1.1});
 }
}
function approachRails(w,a,index){
 if(!w.graded)return;
 const east=index.byId.get('arena-east'),walk=index.byId.get('east-gate-volley');
 const upper=east.nearest([26.04,-35.86]).t,lower=east.nearest([28.89,-26.86]).t;
 guardRail(w,a,east,upper,lower,-.89,8);
 const start=walk.nearest([31.64,28.6]).t,end=walk.nearest([31.75,32.93]).t;
 for(const side of [-1,1])guardRail(w,a,walk,start,end,side*1.125,5);
 // Non-slip inserts. Leave the branching walk to both courts clear.
 for(let j=0;j<=11;j++){
  const t=start+(end-start)*j/11;
  w.line(walk.at(t,-1.015),walk.at(t,1.015),.052,.071,j===0||j===11?0xd6b66d:0xc9c2b4);
 }
}
function dtarFrontage(w, a) {
 // Cast-in-place panels with a continuous coping and a raised planting bed.
 const wall = frame([27, -45.23]), concrete = 0xb8b2a6;
 const panels = w.lite ? 4 : 16, length = 44 / panels;
 for (let i = 0; i < panels; i++) {
  const mid = (i + .5) * length;
  w.box(wall, mid, 0, .46, length, .32, 1.44, concrete);
  w.box(wall, mid, 0, 1.22, length - .005, .4, .1, 0xd1cdc2);
  w.box(wall, mid, -.49, .31, length, .66, .99, 0x645342);
  if (!w.lite) w.box(wall, mid, .16, .56, .035, .032, 1.18, 0x898477);
 }
 a.block?.(49, -45.54, 44, 1.04, 0);
 a.scene.userData.dtarPalms = Array.from({length: 8}, (_, i) => wall(2.75 + i * 5.5, -.45));

 // Follow the Arena incline in short rectangular roof bays. Span the
 // promenade without a central support between the Arena and porch.
 const f = frame([0, -24.22]), roof = 0xf2f4f7, steel = 0x6b7280;
 const bay = w.lite ? 2 : 1;
 for (let i = 0; i < 14; i += bay) {
  const x = 18 + i + bay / 2;
  w.box(f, x, 0, 3.59, bay, 4.5, .12, roof);
  if (!w.lite) w.box(f, x, 0, 3.67, .043, 4.46, .05, roof);
  for (const side of [-1, 1]) w.box(f, x, side * 2.08, 3.44, bay, .13, .2, roof);
 }
 for (const x of [19, 23, 31.85]) {
  w.box(f, x, 0, 3.43, .14, 4, .19, steel);
  for (const side of [-1, 1]) w.post(f, x, side * 1.97, -.12, .135, .135, 3.54, steel, 1, !w.lite);
 }
}
function createRoadFixtures(w, a, index) { roofLink(w), dtarFrontage(w, a), approachRails(w,a,index), melati(w, a), markers(w, a, index), signs(w, a); }
export { createRoadFixtures };
