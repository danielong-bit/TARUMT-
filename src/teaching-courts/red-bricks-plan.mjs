// July 2026 KL Campus Map: two connected orange footprint polygons on p.1.
// Dimensions use the width/depth ratios of those polygons, applied to the existing
// model's roof, not a new map origin. The PDF does not document height or doors.
export const redBricksRoof = Object.freeze({w:15.715,d:25.631});
const sourceHall = {left:150.2,right:197.4,front:535.9,back:618.1};
const sourceWing = {left:123.5,front:559.2,back:596};
const w = +((sourceHall.left-sourceWing.left)/(sourceHall.right-sourceHall.left)*redBricksRoof.w).toFixed(2);
const d = +((sourceWing.back-sourceWing.front)/(sourceHall.back-sourceHall.front)*redBricksRoof.d).toFixed(2);
export const redBricksWing = Object.freeze({x:-(redBricksRoof.w+w)/2,
 z:+((sourceWing.front+sourceWing.back-sourceHall.front-sourceHall.back)/2/(sourceHall.back-sourceHall.front)*redBricksRoof.d).toFixed(2),w,d});
export function redBricksFootprints(projectMap){
 const [x,z]=projectMap(182,606),wing=redBricksWing;
 return [{id:'red-bricks-hall',x,z,...redBricksRoof},
  {id:'red-bricks-west-wing',x:x+wing.x,z:z+wing.z,w:wing.w,d:wing.d}];
}
export const roofMetal = "#c2c8ce", parapet = "#a44a3f";

// The centre of each roof stays clear for maintenance. The aluminium
// carrier projects between modules so the seams remain visible from above.
export function solarRows(k, x, y, z, offset, length) {
 for (const side of [-1, 1]) {
  const row = x + side * offset;
  k.box(row, y + .06, z, 2.06, .12, length, "#99a9b6", "metal");
  for (let i = 0; i < length; i++) {
   const mid = z - length / 2 + i + .5;
   k.box(row, y + .144, mid, 1.98, .048, .958, "#1e3a5f", "metal");
   if (!k.lite) k.plane("U", row, y + .17, mid, .018, .958, "#718ea4", "metal");
  }
 }
}

export function installWestOutline(k){
 const {x,z,w,d}=redBricksWing;
 // Same modelling language as the existing hall, not a claim about the real facade.
 // End behind its existing solid back wall; no changed or invented player entrances.
 const outer=x-w/2+.17,backWall=-7.27,depth=d-.34,wallW=backWall-outer;
 const y0=-.58,y1=3.47;
 k.solid((outer+backWall)/2,(y0+y1)/2,z,wallW,y1-y0,depth,'#eee3da','brick');
 k.box(x,3.55,z,w,.19,d,parapet,'brick');
 k.box(x+.045,3.685,z,w-.09,.08,d-.09,roofMetal,'metal');
 solarRows(k, x, 3.725, z, 1.95, 9);
}
