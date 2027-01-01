// Solid, softly faceted crowns stay legible at the scale of the campus map.
// Shared vertices use a blend of radial and facet normals for soft lighting.
export function crownGeometry(T){
 const geo=new T.IcosahedronGeometry(1,1);
 const {position:p,normal:n}=geo.attributes;
 const tones=[];
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  const r=1+.135*Math.sin(4*x+3*y+z)*Math.cos(3*z-2*y)+.098*Math.sin(5*z-3*x+4*y);
  const taper=1-.11*y*y-.035*y;
  p.setXYZ(i,x*r*taper,y*r,z*r*taper);
  const light=.88+.32*y+.145*Math.sin(9*x+7*z+y);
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

// Break up the large single-colour crowns without alpha cards, new texture
// lookups or extra draws. Fade subpixel clusters before they can shimmer.
export function foliageDetail(material,clock={value:0}){
 material.customProgramCacheKey=()=>'overview-foliage-detail-v2';
 material.onBeforeCompile=shader=>{
  shader.uniforms.breezeTime=clock;
  shader.vertexShader='uniform float breezeTime;varying vec3 leafPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   leafPos=position;
   #ifdef USE_INSTANCING
    vec2 seed=instanceMatrix[3].xz;
    float breeze=sin(dot(seed,vec2(.135,.083))+breezeTime*1.13)
        +.42*sin(dot(seed,vec2(-.32,.15))+breezeTime*1.89+position.y);
    transformed.xz+=vec2(.036,.018)*breeze*smoothstep(-1.,.88,position.y);
   #endif`);
  shader.fragmentShader='varying vec3 leafPos;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 cluster=leafPos*8.;
   float leafScale=1.-smoothstep(.45,2.,length(fwidth(cluster)));
   vec3 g=fract(floor(cluster)*vec3(.1031,.103,.0973));
   g+=dot(g,g.yzx+33.33);
   float tint=fract((g.x+g.y)*g.z);
   diffuseColor.rgb*=1.+(tint-.5)*leafScale*.84;
   diffuseColor.rg+=vec2(.032,.042)*max(0.,tint-.45)*leafScale;
  `);
 };
}
