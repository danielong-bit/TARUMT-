import { roadWriter } from "./campus-packs/campus-road-geometry.mjs";
import { cCross } from "./block-l/placement.mjs";
import { campusSiteHeight } from "./campus-height.mjs";
export const CROSSING_PORTAL=Object.freeze({west:-75.04,east:-67.56,north:.30,south:5.00,centerZ:cCross[1],clearance:4.72});
function installYumRimbaCrossing(T, a, grade) {
 const area = new T.Group(); area.name = "Block C \xB7 westbound crossing refuge", a.scene.add(area);
 const w = roadWriter(T, { scene: area, lite: a.lite }, { cell: 64 }), x = -74.19, lo = -0.27, hi = 3.2, W = 1.33, y = grade(x, 1.35), col = [11905946, 10985620, 11774362, 11380377];
 for (let j = 0; j < 13; j++) {
  const z = lo + j * (hi - lo) / 13, v = lo + (j + 1) * (hi - lo) / 13 - 7e-3; for (let i = 0; i < 4; i++) {
   const u = x - W / 2 + i * W / 4 + 7e-3, q = u + W / 4 - 0.013, pts = [[u, z], [u, v], [q, v], [q, z]].map(([px, pz]) => [px, grade(px, pz) + 0.121, pz]); w.face(pts, col[(j * 7 + i) % col.length]); a.pavement?.authoredFace(pts,.121);
  }
 }
 const roof = new T.MeshStandardMaterial({ color: 0x98473a, roughness: 0.71, metalness: 0.23 }), ochre = new T.MeshStandardMaterial({ color: 0x8b4035, roughness: 0.68, metalness: 0.2 }), galv = new T.MeshStandardMaterial({ color: 12105895, roughness: 0.79, metalness: 0.17 }), paver = new T.MeshStandardMaterial({ color: 8750453, roughness: 0.89 });
 function part(px, h, pz, sx, sy, sz, m) {
  const node = new T.Mesh(new T.BoxGeometry(sx, sy, sz), m); return node.position.set(px, h, pz), node.receiveShadow = node.castShadow = !0, area.add(node), node;
 }
 const cz = (lo + hi) / 2; part(x, y + 2.775, cz, 1.68, 0.091, hi - lo + 0.11, galv), part(x, y + 2.851, cz, 1.72, 0.081, hi - lo + 0.145, roof);
 for (const side of [-1, 1]) part(x + side * .884, y + 2.725, cz, .074, .32, hi - lo + .157, ochre); const ribs = new T.InstancedMesh(new T.BoxGeometry(0.026, 0.019, hi - lo + 0.1), ochre, 13);
 for (let i = 0; i < 13; i++) ribs.setMatrixAt(i, new T.Matrix4().makeTranslation(x + (i - 6) * 0.121, y + 2.9, cz)); ribs.receiveShadow = !0, area.add(ribs), ribs.computeBoundingSphere();
 for (const pz of [0.54, 2.85]) {
  const px = x - 0.685, ground = grade(px, pz), top = y + 2.74, h = top - ground;
  part(px, (top + ground) / 2 - 0.031, pz, 0.092, h + 0.064, 0.1, galv), part(px, ground + 0.1, pz, 0.182, 0.2, 0.182, paver);
  const bracket = part(x - 0.378, top - 0.064, pz, 0.62, 0.075, 0.101, galv); bracket.rotation.z = 0.23, a.block(px, pz, 0.185, 0.185);
 }
 // Both supplied street views (2019 + reverse 2026) show ONE tall central
 // portal over this exact yellow crossing, with the existing low shelters
 // continuing to either side. Reuse the west column footprints and the first
 // Block L low-shelter column; do not put a free-standing roof up the road.
 const h=CROSSING_PORTAL,span=h.east-h.west,depth=h.south-h.north,midX=(h.east+h.west)/2,midZ=(h.north+h.south)/2;
 const underside=grade(...cCross)+h.clearance;
 const red=new T.MeshStandardMaterial({color:0x98473a,roughness:.68,metalness:.18});
 const ribRed=new T.MeshStandardMaterial({color:0x76352c,roughness:.75,metalness:.12});
 const cream=new T.MeshStandardMaterial({color:0xc9c2ae,roughness:.78,metalness:.14});
 const sheet=part(midX,underside+.12,midZ,span,.12,depth,cream);sheet.name="Rimba crossing / shared high canopy";
 part(midX,underside+.23,midZ,span+.10,.11,depth+.10,red);
 for(const side of [-1,1]){
  const edge=midZ+side*(depth/2+.055);
  part(midX,underside+.19,edge,span+.13,.43,.08,red);
  const n=Math.ceil(span/.22),corr=new T.InstancedMesh(new T.BoxGeometry(.022,.39,.023),ribRed,n);
  for(let i=0;i<n;i++)corr.setMatrixAt(i,new T.Matrix4().makeTranslation(h.west+(i+.5)*span/n,underside+.19,edge+side*.049));
  corr.name="Rimba crossing / corrugated red fascia";corr.receiveShadow=true;corr.computeBoundingSphere();area.add(corr);
 }
 for(const xx of [h.west,h.east])part(xx,underside+.19,midZ,.075,.43,depth+.11,red);
 for(const zz of [h.north+.24,h.south-.23])part(midX,underside-.05,zz,span-.10,.12,.11,cream);
 for(const xx of [h.west+.14,h.east-.30])part(xx,underside-.05,midZ,.10,.12,depth,cream);
 function raisedPost(px,pz,base,existing){
  const H=underside-.08-base;if(H<=0)throw Error("High crossing canopy must clear low wing");
  part(px,base+H/2,pz,.108,H,.108,cream).name="Rimba crossing / continuous column";
  if(!existing){part(px,base+.085,pz,.18,.17,.18,paver);a.block(px,pz,.185,.185);}
 }
 // Existing refuge posts are extended above their low roof, not duplicated
 // down to the ground; east low shelter on the same fitted grade is reused.
 for(const pz of [.54,2.85])raisedPost(x-.685,pz,y+2.70,true);
 raisedPost(-67.97,2.11,campusSiteHeight("yum-c-landing")+.132+2.8,true);
 // A single additional leg sits outside the lane, at the opposite edge of
 // the same crossing. Both pedestrian centerlines stay clear.
 raisedPost(-67.97,.54,grade(-67.97,.54),false);
 const stats=w.finish();
 return {...stats,portal:{...h,underside,minimumClearance:underside-.11-grade(...cCross)}};
}
export { installYumRimbaCrossing };
