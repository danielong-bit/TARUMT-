// TAR UMT KL Campus Map, July 2026, page 1. These are roof rectangles in PDF
// points (top-left origin), NOT metres or northings. Normalise within each
// footprint rather than translating/rotating the established game anchors.
const plan = {
 M: {bounds:[411.7,365.9,480.2,414.8],topEnd:382.2,bottomStart:398.5,links:[[422.8,427.8],[464.1,469.1]]},
 V: {bounds:[745.0,390.3,822.5,436.2],topEnd:406.7,bottomStart:419.9,links:[[755.0,759.1],[808.4,812.4]]}
};
export function northWingPlan(code,w,d){
 const p=plan[code];
 if(!p)return null;
 const [l,t,r,b]=p.bounds;
 function rect(kind,x0,y0,x1,y1){
  return {kind,x:(((x0+x1)/2-l)/(r-l)-.5)*w,z:(((y0+y1)/2-t)/(b-t)-.5)*d,
   w:(x1-x0)*w/(r-l),d:(y1-y0)*d/(b-t)};
 }
 return [rect('wing',l,t,r,p.topEnd),rect('wing',l,p.bottomStart,r,b),
  ...p.links.map(([x0,x1])=>rect('link',x0,p.topEnd,x1,p.bottomStart))];
}
// Retain the existing occupied ground-storey envelope and ground collider:
// a roof diagram is not evidence of a public ground-level path or doorway.
// Keep existing eave height and materials. Slightly lower link caps distinguish
// the two strips in a high-angle view; cap height is illustrative, not surveyed.
export function drawNorthWings(parts,{box,x,z,w,d,h,body,concrete,curb}){
 const base=Math.min(3.35,h*.44);
 box(x,base/2,z,w,base,d,body);
 box(x,base+.035,z,w,.07,d,curb);
 for(const part of parts){
  const top=part.kind==='link'?h-.33:h;
  box(x+part.x,(top+base)/2,z+part.z,part.w,top-base,part.d,body);
  box(x+part.x,top+.16,z+part.z,part.w,.32,part.d,concrete);
 }
}
