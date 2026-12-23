// Plan of the actual uppermost two galleries and the sheltered linking bridge,
// not the administrative visit zone (which also encloses open sky).
export const TEACHING_WING_SITES=Object.freeze([
 {letter:'C',diagram:[465,624],halfWidth:13.9},
 {letter:'D',diagram:[388,508],halfWidth:13.4}
].map(Object.freeze));
export const WING_ROOF=Object.freeze({z:7.527,depth:9.796,overhang:.721});
export const BRIDGE_SLAB=Object.freeze({width:8.482,z:1.43,halfDepth:2.861});
export function teachingWingFootprints(map){
 return TEACHING_WING_SITES.flatMap(({letter,diagram,halfWidth})=>{
  const [x,z]=map(...diagram);
  return [...[-1,1].map(sign=>({letter,id:'gallery-'+(sign<0?'north':'south'),x,z:z+sign*WING_ROOF.z,w:2*halfWidth+WING_ROOF.overhang,d:WING_ROOF.depth})),
   {letter,id:'bridge',x,z,w:BRIDGE_SLAB.width,d:2*BRIDGE_SLAB.z+BRIDGE_SLAB.halfDepth}];
 });
}
