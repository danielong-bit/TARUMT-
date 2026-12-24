// Solid, softly faceted crowns stay legible at the scale of the campus map.
// Shared vertices use a blend of radial and facet normals for soft lighting.
export function crownGeometry(T,lite){
 const geo=new T.IcosahedronGeometry(1,lite?1:2);
 const {position:p,normal:n}=geo.attributes;
 const tones=[];
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  const r=1+.055*Math.sin(4*x+3*y+z)*Math.cos(3*z-2*y)+.037*Math.sin(5*z-3*x+4*y);
  const taper=1-.11*y*y-.035*y;
  p.setXYZ(i,x*r*taper,y*r,z*r*taper);
  const light=.83+.28*y+.052*Math.sin(9*x+7*z+y);
  tones.push(light*(1+y*.08),light,light*.95);
 }
 geo.computeVertexNormals();
 const v=new T.Vector3(),normal=new T.Vector3();
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i).normalize();
  normal.fromBufferAttribute(n,i).lerp(v,.62).normalize();
  n.setXYZ(i,normal.x,normal.y,normal.z);
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(tones,3));
 return geo;
}
