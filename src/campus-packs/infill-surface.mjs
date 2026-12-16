/**
 * A welded sash and upper transom in one opaque map; depth comes from real
 * sills / fins. A weak low-light response preserves frame detail with the
 * software renderer. No alpha sorting, reflection captures, panorama or I/O.
 */
export function shadedGlazing(T){
 const w=160,h=128,texels=new Uint8Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=(x+.5)/w,v=(y+.5)/h,j=(y*w+x)*4;
  const sx=Math.min(u,1-u,Math.abs(u-.5));
  const sy=Math.min(v,1-v,Math.abs(v-.78));
  const reflected=.026*Math.sin(v*6.28+u*.86)+.008*Math.sin(v*24+u*6);
  const ripple=.012*Math.sin(1.62*x+.005*y)*Math.min(1,v*5);
  const clear=v<.78?.176+.365*v:.287+.066*Math.sin(y*.75);
  let m=clear+reflected+ripple+(u>.5?.009:-.026);
  if(sx<.025||sy<.032)m=.074;
  if(sx<.017||sy<.022)m=.64;
  if(sx<.008||sy<.011)m=.83;
  if(v>=.955||v<.015)m*=.49;
  if(u>.05&&u<.07&&v>.335&&v<.53)m=.82;
  texels[j]=Math.min(255,m*244);texels[j+1]=Math.min(255,m*250);texels[j+2]=Math.min(255,m*255);texels[j+3]=255;
 }
 const map=new T.DataTexture(texels,w,h,T.RGBAFormat);
 map.name='Frame and glass / transom';map.generateMipmaps=true;
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.anisotropy=2;map.needsUpdate=true;
 return new T.MeshStandardMaterial({name:'Infill / transom',roughness:.285,metalness:.075,map,emissive:0x5a7078,emissiveMap:map,emissiveIntensity:.18});
}
/** A single frond rosette mesh; triangles are actual bent leaflets, not crossed billboards. */
export function fernRosette(T,lite){
 const xyz=[],uv=[],idx=[],colors=[];
 const point=(x,y,z,t,shade)=>{
  xyz.push(x,y,z);uv.push(.5+x*.8,.5+z*.8);
  const q=shade*(.58+.44*t);
  colors.push(q*.94,q,Math.min(.99,q*.79));return xyz.length/3-1;
 };
 const leaves=lite?5:7,steps=lite?7:10;
 for(let i=0;i<leaves;i++){
  const a=i*2.399964,s=Math.sin(a),c=Math.cos(a),height=.425+.30*(i%3)/2;
  const length=.445+.142*Math.sin(1.12*i+.1);
  const position=(t,q=0,drop=0)=>{
   const d=length*(.16*t+.84*t*t),curve=Math.sin(Math.PI*t)*.08;
   return [d*c-(q+curve)*s,height*(1.84*t-1.03*t*t)-drop,d*s+(q+curve)*c];
  };
  let prev;
  for(let j=0;j<=steps;j++){
   const t=j/steps,width=.0047*(1-.61*t),p=point(...position(t,-width),t,.97),q=point(...position(t,width),t,.97);
   if(j)idx.push(prev,p,q,prev,q,prev+1);prev=p;
   if(j<2||j===steps)continue;
   for(const flip of [-1,1]){
    const w=flip*(.12*Math.sin(Math.PI*t)+.012),u=Math.min(1,t+.078);
    const base=point(...position(t-.028),t,.8),ridge=point(...position(u*.52+t*.48,w*.57,-.012),u,.97);
    const wing=point(...position(u,w,.022),t,1),tail=point(...position(Math.min(1,t+.066)),t,.92);
    idx.push(base,ridge,wing,wing,ridge,tail);
   }
  }
  const j=point(...position(.886,-.026),.89,1);point(...position(.98),1,.95);point(...position(.886,.026),.89,1);idx.push(j,j+1,j+2);
 }
 const geo=new T.BufferGeometry();
 const attr=(a,k)=>new T.Float32BufferAttribute(a,k);
 geo.setAttribute('position',attr(xyz,3));geo.setAttribute('uv',attr(uv,2));
 geo.setAttribute('color',attr(colors,3));geo.setIndex(idx);geo.computeVertexNormals();geo.computeBoundingSphere();return geo;
}

