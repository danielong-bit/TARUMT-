/**
 * West Monsoon. Analytic, bounded cloud columns sampled in scene space.
 * Scalar data only; no background image, frame history, clock or campus RNG.
 */
const N=256, MASK=N-1, clamp=x=>Math.max(0,Math.min(1,x));
export function weatherCells(seed=0xca45f700){
 let state=seed>>>0;
 function noise(){state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296;}
 const data=new Uint8Array(4*N*N),water=new Float32Array(N*N),underside=new Float32Array(N*N);
 // Small lenticular bases with grouped, overlapping lobes above them.
 function puff(cx,cz,rx,rz,top,bottom) {
  const x0=Math.floor(cx-rx),x1=Math.ceil(cx+rx),z0=Math.floor(cz-rz),z1=Math.ceil(cz+rz);
  const a=1/(rx*rx),c=1/(rz*rz);
  for(let z=z0;z<=z1;z++) {
   const row=(z&MASK)*N,m=1-(z-cz)*(z-cz)*c;
   for(let x=x0;x<=x1;x++){
    const t=m-(x-cx)*(x-cx)*a;
    if(t<0)continue;
    const i=row+(x&MASK),cap=bottom+top*Math.sqrt(t);
    if(cap>water[i]){water[i]=cap;underside[i]=bottom;}
   }
  }
 }
 for(let n=0;n<38;n++){
  const x=noise()*N,z=noise()*N,R=6.8+9.6*noise(),tower=.142+noise()**2*.434,base=.032+noise()*.094;
  puff(x,z,1.4*R,.82*R,tower*.31,base);
  for(let j=0;j<11;j++){
   const u=noise()*2-1,v=noise()*2-1,height=tower*(1.07-.425*(u*u+v*v))*(.52+.48*noise());
   const r=R*(.275+.55*noise()),xx=x+u*R*1.1,zz=z+v*R*.75;
   puff(xx,zz,r*1.14,r,height,base);
   puff(xx+.47*r,zz+.31*r,r*.7,r*.68,height*(.65+.46*noise()),base);
  }
 }
 // The lower deck is smoother than the rising lobes. The third channel is
 // a coarse sun-facing horizon relative to the low, western sun directions.
 for(let i=0;i<N*N;i++){
  data[i*4]=Math.round(255*clamp(water[i]+.042*(noise()-.5)));
  data[i*4+1]=Math.round(255*(underside[i] ? .026+underside[i] : .083));
  data[i*4+3]=Math.floor(256*noise());
 }
 for(let z=0;z<N;z++)for(let x=0;x<N;x++){
  let occlusion=0;
  for(const d of [3,7,14,27]){
   const next=((((z+Math.round(.46*d))&MASK)*N)+((x-d)&MASK))*4;
   occlusion=Math.max(occlusion,data[next]-1.2*d);
  }
  data[4*(z*N+x)+2]=occlusion;
 }
 return {data,width:N,height:N};
}
const bank=`
{
 float veil=smoothstep(.064,.233,d.y);
 if(veil>0.0){
  vec3 eye=cameraPosition.xzy*.00192;
  float delta=.482;
  vec3 uv=((eye-vec3(0.,0.,.247))+d.xzy*(.675+.5*delta))*vec3(.16,.16,.885)+vec3(.457,.684,0.);
  vec3 slope=d.xzy*delta*vec3(.16,.16,.885);
  vec2 dir=(d.xz+.32*eye.xy)/(1.+d.y);
  vec2 turbulence=vec2(textureLod(uV7Cumulus,dir*.216,0.).a,
   textureLod(uV7Cumulus,dir*.765,0.).a)-.5;
  uv.z+=dot(turbulence,vec2(.033,.012));
  uv.xy+=turbulence*vec2(.0042,.0025);
  vec2 shear=vec2(.022,-.012);uv.xy+=shear*uv.z;slope.xy+=shear*slope.z;
  float silver=max(0.,dot(d,sun));silver*=silver;silver*=silver;silver*=silver;
  vec3 shade=mix(vec3(.253,.322,.431),vec3(.056,.087,.168),dusk);
  vec3 scatter=mix(vec3(1.042,.922,.805),vec3(.724,.294,.172),dusk);
  float through=1.;
  vec3 bankLight=vec3(0.);
  float halfStep=.36*slope.z+.024;
  float intensity=1.24/halfStep;
  for(int j=0;j<6;j++){
   if(uv.z>.55+halfStep||(d.y>.53&&j>=4))break;
   vec4 cell=textureLod(uV7Cumulus,uv.xy,0.);
   float top=cell.r+.026*(cell.a-.5);
   float lower=cell.g+.009*(cell.a-.5);
   float depth=min(top,uv.z+halfStep)-max(lower,uv.z-halfStep);
   float optical=max(0.,depth)*intensity;
   float a=optical/(1.+optical);
   float key=smoothstep(-.218,.133,uv.z-cell.b+.167*sun.y-.34*max(0.,top-uv.z));
   vec3 lighting=shade*(.784+.38*uv.z)+scatter*(.076+.924*key)*(.706+.40*uv.z+.875*silver);
   bankLight+=through*a*lighting;
   through*=1.-a;
   uv+=slope;
  }
  c=mix(c,c*through+bankLight,veil*.859);
  // A higher, thin deck above the cumulus; use the two taps left over by
  // the steep rays instead of increasing the per-ray budget.
  if(d.y>.53){
   vec2 zenith=d.xz*(.146/d.y)+eye.xy*.118+turbulence*vec2(.005,.003);
   vec4 bank=textureLod(uV7Cumulus,zenith+vec2(.25,.65),0.);
   vec4 wisp=textureLod(uV7Cumulus,zenith*2.27+vec2(.317,.84),0.);
   float highDeck=smoothstep(.53,.89,d.y)*smoothstep(.032,.21,bank.r*.75+wisp.r*.31+(.062*bank.a-.031));
   vec3 colour=shade*(.9+.48*bank.r)+scatter*(.562+.38*bank.r);
   c=mix(c,colour,highDeck*.63);
  }
 }
}
`;

// The material and its uniforms dictionary keep their identities, even after
// repeated toggles. Three r185 can therefore reuse both cached shader programs.
let installed, defaultCells = null;
const startMarker='vec2 p=d.xz/',endMarker='float s=max(0.,dot(d,sun));';
export function hasCumulus(material){
 return installed?.has(material)??false;
}
export function canInstallCumulus(T,material,{lite=false,reduce=false,film=false}={}){
 if(lite||reduce||!film||typeof T?.DataTexture!=='function'||!material?.isShaderMaterial)return false;
 const u=material.uniforms;
 if(!u?.dusk||!u.uEarthBands||!u.uEarthWeather)return false;
 if(hasCumulus(material))return true;
 if('uV7Cumulus' in u||!Object.isExtensible(u))return false;
 const src=material.fragmentShader??'',start=src.indexOf(startMarker),end=src.indexOf(endMarker);
 return start>=0&&end>start&&src.slice(start,end).includes('cloud*.76')&&src.includes('uniform float dusk;');
}
function release(material,disposing){
 const state=installed?.get(material);
 if(!state)return false;
 installed.delete(material);
 material.removeEventListener('dispose',state.onDispose);
 material.fragmentShader=state.src;
 if(state.uniforms.uV7Cumulus===state.slot)delete state.uniforms.uV7Cumulus;
 if(!disposing)material.needsUpdate=true;
 state.grid.dispose();
 return true;
}
export function removeCumulus(material){
 return release(material,false);
}
export function installCumulus(T,material,options={}){
 if(!options.enabled||!canInstallCumulus(T,material,options))return false;
 if(hasCumulus(material))return true;
 const src=material.fragmentShader,start=src.indexOf(startMarker),end=src.indexOf(endMarker);
 const {data,width,height}=defaultCells??(defaultCells=weatherCells());
 const grid=new T.DataTexture(data,width,height);
 grid.name='West Monsoon · cloud extinction';
 grid.format=T.RGBAFormat;grid.type=T.UnsignedByteType;
 grid.minFilter=grid.magFilter=T.LinearFilter;
 grid.wrapS=grid.wrapT=T.RepeatWrapping;
 grid.generateMipmaps=false;grid.needsUpdate=true;

 const uniforms=material.uniforms,slot={value:grid},onDispose=()=>release(material,true);
 installed??=new WeakMap();
 installed.set(material,{src,uniforms,slot,grid,onDispose});
 uniforms.uV7Cumulus=slot;
 material.fragmentShader='uniform highp sampler2D uV7Cumulus;\n'+src.slice(0,start)+bank+src.slice(end);
 material.needsUpdate=true;
 material.addEventListener('dispose',onDispose);
 return true;
}
