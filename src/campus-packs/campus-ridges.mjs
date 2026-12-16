/**
 * Concealed campus green spine, in the coordinate frame of the 1900 px July
 * 2026 diagram. Each row: cx, cy, visible half-width px, half-depth px,
 * exposed summit in game units. These are fitted game hills, not an elevation
 * survey. They replace huge random ellipsoids on the navigable route only.
 */
export const RIDGES=[
 [1205,322,65,61,10.4], [1183,416,79,108,16.6],
 [1114,484,49,85,9.3], [1160,552,70,65,10.5],
 [1101,624,77,61,9.1], [1004,642,51,59,6.8],
 // beyond the east-facing approach road / edge of the world
 [1964,262,60,72,11.6],[1726,193,45,68,10.1]
];
// Horizontal slices covering the whole silhouette at player level. The visible
// ellipse is the y=0 cross section. Rim blocks never get wider than this ellipse.
// Splitting N bands per oval avoids trapping players in the corners of an AABB.
export function ridgeSlices(hill,map,step=2.45){
 const [x,z]=map(hill[0],hill[1]),rx=hill[2]*.34,rz=hill[3]*.34;
 const count=Math.ceil(rz/step),slots=[];
 for(let j=0;j<count;j++){
  const a=(j/count)*(Math.PI/2),b=(j+1)/count*(Math.PI/2);
  const w=2*rx*Math.cos(a),d=rz*(Math.sin(b)-Math.sin(a));
  for(const side of [-1,1])slots.push([x,z+side*(rz*Math.sin(a)+d/2),w,d]);
 }
 return slots;
}
export function addCampusRidges(T,a,{map}){
 const geo=new T.SphereGeometry(1,32,18),m=a.mat('moss','#5d603a'),dip=.68;
 const expansion=Math.sqrt(1-dip*dip);
 for(const hill of RIDGES){
  const [x,z]=map(hill[0],hill[1]),h=hill[4]/(1-dip);
  const o=new T.Mesh(geo,m);
  o.name='Campus / wooded ridge';
  o.scale.set(hill[2]*.34/expansion,h,hill[3]*.34/expansion);
  o.position.set(x,-dip*h,z);
  o.receiveShadow=true;o.castShadow=true;a.scene.add(o);
  for(const parameters of ridgeSlices(hill,map))a.block(...parameters);
 }
 return {zones:[]};
}

