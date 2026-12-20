// Street-facing details in metres relative to the existing CITC anchor.
// x follows the drive and +z faces Jalan Malinja. The dimensions are a
// visual fit. Keep the whole assembly on the same pad as the entrance.
const white = 0xf5f6f3, alloy = 0xb9c4c7, charcoal = 0x30383d, orange = 0xf16a22;

function upperBay(k, span) {
 const left = 19.14, right = 32.28, sill = 5.82, head = 8.40;
 span(left, right, 5.55, 9.46, -.95, 5.72, white);
 span(left - .16, right + .08, 9.46, 9.57, -1.03, 5.97, 0xd9dedd);
 span(left - .14, left, sill, head, -.95, 5.72, 0xb4c6c9, "glass");
 for (let i = 0; i < 9; i++) {
  const z = -.94 + i * .82;
  span(left - .19, left - .14, sill, head, z, z + .04, alloy, "metal");
 }
 span(left - .19, left, head, 9.46, -.95, 5.72, white);
 span(right, 33.90, 5.55, 9.46, -1.10, 5.55, 0x62676b);
 span(right, 33.90, 5.55, 6.40, 5.55, 5.78, white);
 span(left, 28.48, 5.55, sill, 5.72, 5.92, alloy);
 span(left, 28.48, head, 9.46, 5.72, 5.92, white);
 // Glass and transoms occupy separate intervals so the reflections don't
 // shimmer through the frame. Share the existing arrival glass shader.
 const pitch = .62, bar = .04;
 for (let i = 0; i <= 15; i++) {
  const x = left + i * pitch;
  span(x, x + bar, sill, head, 5.72, 5.94, alloy, "metal");
  if (i === 15) break;
  const tint = [0xa9bfc2, 0xb3c8c7, 0xb4c9d0, 0x9db3b6][i % 4];
  span(x + bar, x + pitch, sill, 6.46, 5.72, 5.84, 0x738d87, "glass");
  span(x + bar, x + pitch, 6.46, 6.50, 5.72, 5.94, alloy, "metal");
  span(x + bar, x + pitch, 6.50, head, 5.72, 5.84, tint, "glass");
 }
 span(28.48, right, 5.55, 9.46, 5.72, 5.85, white);
 for (let i = 0; i < 25; i++) {
  const y = 5.60 + i * .156;
  span(28.48, right, y, y + .028, 5.85, 5.90, 0xd2d8da);
  if (y > head) span(left, 28.48, y, y + .028, 5.92, 5.94, 0xe1e5e5);
 }
 // Raised lettering, 4 cm clear of the ribs. Reuse the bilingual atlas.
 k.label("cyber", -5.98, 8.93, 23.81, 8.05, .57, -Math.PI / 2);
}

function pavilion(k, span) {
 // The low, dark return sits beside the café. Keep it behind the terrace
 // exit and leave space outside the fence-facing glazing for the tree.
 const x0 = 19.12, x1 = 24.64, z0 = 11.58, z1 = 14.12;
 const midX = (x0 + x1) / 2, midZ = (z0 + z1) / 2;
 span(x0, x1, -1.2, .31, z0, z1, 0x50585b);
 span(x0, x1, .31, 2.98, z0, z1, 0x273a41, "glass");
 k.block(-midZ, midX, z1 - z0 + .12, x1 - x0 + .12, "CITC corner pavilion");
 for (const s of [-1, 1]) {
  const x = s > 0 ? x1 : x0 - .06, z = s > 0 ? z1 : z0 - .06;
  for (let i = -2; i <= 2; i++) {
   const cx = midX + i * 1.365, cz = midZ + i * .62;
   span(cx - .03, cx + .03, .31, 2.98, z, z + .06, charcoal);
   span(x, x + .06, .31, 2.98, cz - .03, cz + .03, charcoal);
  }
  span(x0, x1, 2.43, 2.49, z + (s > 0 ? .06 : -.03), z + (s > 0 ? .09 : 0), charcoal);
  span(x + (s > 0 ? .06 : -.03), x + (s > 0 ? .09 : 0), 2.43, 2.49, z0, z1, charcoal);
 }
 span(x0 - .24, x1 + .24, 2.98, 4.94, z0 - .24, z1 + .24, 0x292f34);
 span(x0 - .26, x1 + .26, 4.94, 5.04, z0 - .26, z1 + .26, 0x616970, "metal");
 // The dark fascia continues above the café's lower green awning.
 span(x0 - .24, x1 + .24, 3.81, 5.04, 6.48, z0 - .26, charcoal);
 span(x0 - .24, x1 + .24, 3.81, 4.94, z0 - .26, z0 - .24, charcoal);
 span(x0 - .26, x1 + .26, 5.04, 5.15, 6.32, z1 + .26, 0x626a6c, "metal");
 k.inLayer("now", () => {
  for (const x of [midX - 1, midX + 1])
   span(x - .33, x + .33, 2.96, 2.98, z1 + .12, z1 + .18, 0xffe2b5, "lamp");
 });
 for (const z of [z0 + .13, z1 - .25]) k.vine(-z, 5.1, x1 + .31, 1.32);
}

function entranceDetail(k) {
 // White lintel and brackets below the roof grid.
 for(const u of [-5.51,-3.48,-1.45,.58,2.61,4.64,6.17]){
  k.box(u,5.055,19.31,.24,.19,1.14,white);
  k.box(u,4.735,18.89,.24,.45,.30,white);
 }
 // Keep the contrast stripes on the outer glass panes in both open and
 // closed-door modes, leaving the handles and central gap clear.
 const stripeV = k.a?.support ? 18.591 : 18.57;
 for (const side of [-1,1]) for (const pane of [-1,1]) {
  const u=2.927+side*2.239+pane*.398;
  k.box(u,1.255,stripeV,.584,.102,.012,charcoal);
  k.box(u,1.182,stripeV,.584,.044,.012,orange);
 }
 // Fit the linked seats to the free glazed bay on the existing pad.
 // The opposite side stays open for the café terrace and its railing.
 const mid=-2.81, sill=18.46, steel=0x3d4847, sage=0x83a79c;
 for(let i=-2;i<=2;i++) {
  const u=mid+i*.58;
  k.box(u,1.755,sill+.04,.54,2.84,.08,0xb6d9da,0,"skylight");
  k.box(u-.29,1.755,sill+.06,.04,2.84,.12,alloy,0,"metal");
  k.box(u,.546,19.122,.54,.052,.444,sage);
  k.box(u,.777,18.929,.54,.41,.058,sage);
  k.box(u,.484,19.12,.053,.072,.398,steel);
 }
 k.box(mid+1.45,1.755,sill+.06,.04,2.84,.12,alloy,0,"metal");
 k.box(mid,.414,19.12,2.84,.068,.063,steel);
 for (const i of [-1,0,1]) {
  const u=mid+i*1.16;
  k.box(u,.26,19.12,.06,.24,.064,steel);
  k.box(u,.12,19.12,.075,.04,.48,steel);
 }
 // One footprint from glazing to foot rail. A separate rear collision
 // edge would leave an inaccessible pocket between the row and wall.
 k.block(mid,18.91,2.94,.90,"CITC foyer seats");
}

export function citcFrontage(k) {
 const span = (x0, x1, y0, y1, z0, z1, color, finish) =>
  k.box(-(z0 + z1) / 2, (y0 + y1) / 2, (x0 + x1) / 2,
   z1 - z0, y1 - y0, x1 - x0, color, 0, finish);
 // The road rises by 0.62 m at the outer corner. Step the underside above
 // the last lane, retaining an unbroken horizontal fascia at the roof line.
 const back = 18.74, edge = 36.18, inner = 32.52, l = -11.50, r = 6.32;
 span(18.34, back, 5.15, 5.55, l, 2.09, 0x424a50);
 span(18.61, back, 5.15, 5.55, 2.09, r, 0x424a50);
 // Glazing above the arrivals lane. Keep the solid upper room on its
 // original footprint, with a light soffit below and a deep outer fascia.
 span(back,inner,5.15,5.55,.96,r,white);
 span(28.78,inner,5.15,5.55,l,.96,white);
 span(inner,edge,5.34,5.55,l,r,white);
 span(back,25.35,5.15,5.55,-15.36,l-.16,white);
 const pitch=(.96-l)/10;
 for(let i=0;i<10;i++){
  const z=l+i*pitch;
  span(back,28.78,5.15,5.55,z,z+.095,white);
  span(back,28.78,5.49,5.53,z+.095,z+pitch,0xc3e0e6,"skylight");
 }
 for(let j=0;j<=8;j++){
  const x=back+j*1.24;
  for(let i=0;i<10;i++){
   const z=l+i*pitch;
   span(x,x+.08,j%4?5.40:5.15,5.49,z+.095,z+pitch,j%4?alloy:white);
  }
 }
 for (const z of [l - .16, r]) {
  span(back, edge, 5.34, 5.97, z, z + .16, white);
  span(back, edge, 5.28, 5.34, z, z + .16, charcoal);
 }
 span(edge, 36.36, 5.34, 5.97, l - .16, r + .16, white);
 span(edge, 36.36, 5.28, 5.34, l - .16, r + .16, charcoal);
 // Recess the outer stile behind the lane edge on the approach to Gate 2.
 span(31.44, 31.84, -1.15, 5.15, 5.89, 6.29, charcoal);
 k.block(-6.09, 31.64, .40, .40, "CITC canopy end stile");
 for (let i = 1; i < 12; i++) {
  const x = back + i * (edge - back) / 12;
  span(x, x + .017, 5.34, 5.97, r + .16, r + .18, alloy);
 }
 // Keep the driveway supports outside both the entrance and café sightlines.
 for (const [u, v] of [[-5.58,25.10],[14.94,24.99]]) {
  k.block(u, v, .52, .52, "covered drive column");
  k.box(u, .135, v, .52, .27, .52, charcoal);
  k.box(u, 2.61, v, .46, 4.68, .46, 0x888b89);
  k.box(u, 5.05, v, .65, .20, .65, alloy);
  const [z0, z1] = u < 0 ? [v + .325, inner] : [back - .02, v - .325];
  k.box(u, 5.05, (z0 + z1) / 2, .23, .20, z1 - z0, 0x71797c);
 }
 for (const u of [-.574, 6.59]) {
  k.block(u, 19.11, .40, .40, "covered entrance pier");
  k.box(u, 1.67, 19.11, .40, 3.34, .40, orange);
 }
 for (const u of [-4.26,1.57,5.31,7.74]) {
  const v=u<0?22.965:29.89;
  k.box(u, 5.12, v, .315, .06, 1.157, 0xced0ca);
  k.inLayer("now", () => k.box(u, 5.075, v, .279, .03, 1.061, 0xfff1cf, 0, "lamp"));
 }
 entranceDetail(k);
 upperBay(k, span);
 pavilion(k, span);
}
