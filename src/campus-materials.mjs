// Original authored PBR maps. Reference photos inform scale and finish, not pixels.
export function materialPrng(seed){
 let q=seed>>>0;
 return ()=>((q=Math.imul(q,1664525)+1013904223>>>0)/4294967296);
}
export function masonryCell(u,v,cols=9,rows=28){
 const y=v*rows,row=Math.floor(y),x=u*cols+(row%2+2)%2*.5;
 return {col:Math.floor(x),row,s:x-Math.floor(x),t:y-row};
}
function rgba(T,w,h,fill,srgb=true){
 const data=new Uint8Array(w*h*4);fill(data,w,h);
 const tex=new T.DataTexture(data,w,h,T.RGBAFormat);
 tex.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;
 tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
 tex.anisotropy=4;return tex;
}
const f=(x)=>x-Math.floor(x);
function hash(x,y,s){let b=Math.imul(x|0,0x45d9f3b)^Math.imul(y|0,0x9e3779b9)^s;b=Math.imul(b^(b>>>16),0x119de1f3);return ((b^(b>>>15))>>>0)/4294967295;}
function n(u,v,seed,period=0){let x=Math.floor(u),y=Math.floor(v),a=f(u),b=f(v);a=a*a*(3-2*a);b=b*b*(3-2*b);
 const g=(x,y)=>hash(period?(x%period+period)%period:x,period?(y%period+period)%period:y,seed);
 let p=g(x,y)*(1-a)+g(x+1,y)*a,q=g(x,y+1)*(1-a)+g(x+1,y+1)*a;return p*(1-b)+q*b;
}
function write(d,i,r,g,b,a=255){d[i]=Math.max(0,Math.min(255,r));d[i+1]=Math.max(0,Math.min(255,g));d[i+2]=Math.max(0,Math.min(255,b));d[i+3]=a;}
let swatches={};
export function setCampusSwatches(maps){swatches=maps??{};}
export function swatchSample(name,u,v,fallback=128){
 const d=swatches[name];if(!d)return fallback;
 const x=Math.min(255,Math.max(0,(u*256)|0)),y=Math.min(255,Math.max(0,(v*256)|0));
 const i=(y*256+x)*4;return .23*d[i]+.66*d[i+1]+.11*d[i+2];
}
function mesh(T,name,p){const m=new T.MeshStandardMaterial(p);m.name=name;return m;}
const concreteMaps=new WeakMap();
export function fairConcrete(T,{column=false,wet=false}={}){
 if(!concreteMaps.has(T)){
  const w=256,h=512, H=new Uint8Array(w*h),R=new Uint8Array(w*h);
  const map=rgba(T,w,h,(d)=>{
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const u=x/w,v=y/h,i=y*w+x;
    const grain=hash(x,y,35)-.5, broad=n(u*6,v*6,51,6)-.5, speck=n(u*52,v*52,279,52)-.5;
    const section=(y%128)/128, seam=Math.min(section,1-section)<.009;
    const streak=Math.max(0,n(u*42,v*6,772,42)-.54)*Math.max(0,Math.sin(v*Math.PI*10+u*5))*.52;
    const pin=hash(x,y,9)>.994, scan=swatchSample('concrete',u,v,155)-155, paint=179+broad*16+speck*5+grain*8+scan*.50-streak*61-(pin?16:0)-(seam?10:0);
    write(d,i*4,paint+4,paint+2,paint-3);
    H[i]=133+grain*24+speck*12+scan*.34-(pin?50:0)-(seam?32:0);
    R[i]=214+grain*19+broad*23;
   }
  });
  const heights=rgba(T,w,h,(d)=>H.forEach((v,i)=>write(d,i*4,v,v,v)),false);
  const roughness=rgba(T,w,h,(d)=>R.forEach((v,i)=>write(d,i*4,v,v,v)),false);
  concreteMaps.set(T,{map,heights,roughness});
 }
 const pack=concreteMaps.get(T), repeats=column?[2,2.0]:[1,1];
 const use=(t)=>{const v=t.clone();v.repeat.set(...repeats);v.needsUpdate=true;return v;};
 return mesh(T,column?'Unpainted cast concrete / colonnade':'Unpainted cast concrete / fascia',{
  map:use(pack.map),bumpMap:use(pack.heights),roughnessMap:use(pack.roughness),
  color:wet?'#b3b1a9':'#f6f5f0',roughness:wet?.71:1,metalness:0,bumpScale:column?.024:.017,side:T.DoubleSide});
}
export function runningBrick(T,{x=1,y=1}={}){
 const w=512,h=512, heights=new Uint8Array(w*h),rough=new Uint8Array(w*h);
 const map=rgba(T,w,h,(d)=>{
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const u=i/w,v=j/h, k=j*w+i;
   const {col,row,s,t}=masonryCell(u,v);
   const grit=hash(i,j,852)-.5, grains=n(u*65,v*65,544,65)-.5, tint=hash((col%9+9)%9,(row%28+28)%28,71)-.5;
   const irregular=.005*Math.sin((t*7+u*12)*6.283)+.005*grains;
   const a=Math.min(s+irregular,1-s,t+irregular,1-t), joint=a<.057, arris=Math.min(1,Math.max(0,(a-.057)*31));
   const orient=tint<0?1-s:s, detail=swatchSample('clay',orient,t,126)-126;
   const scale=tint*31+grains*14+grit*9+detail*.24;
   if(joint)write(d,k*4,147+grit*20,125+grit*20,108+grit*17);
   else write(d,k*4,168+scale+arris*9,112+scale*.77+arris*6,88+scale*.70+arris*5);
   heights[k]=joint?66+grit*35:111+arris*58+grains*12+grit*14+detail*.16;
   rough[k]=joint?229:203+Math.round(tint*24);
  }
 });
 const bump=rgba(T,w,h,(d)=>heights.forEach((v,i)=>write(d,i*4,v,v,v)),false);
 const roughnessMap=rgba(T,w,h,(d)=>rough.forEach((v,i)=>write(d,i*4,v,v,v)),false);
 for(const m of [map,bump,roughnessMap])m.repeat.set(x,y);
 return mesh(T,'Fired clay / recessed mortar',{map,bumpMap:bump,roughnessMap,roughness:1,bumpScale:.034,side:T.DoubleSide});
}
let skies=new WeakMap();
export function skyReflection(T){
 if(typeof document==='undefined')return null;
 if(skies.has(T))return skies.get(T);
 const dirs=[(a,b)=>[1,b,-a],(a,b)=>[-1,b,a],(a,b)=>[a,1,-b],(a,b)=>[a,-1,b],(a,b)=>[a,b,1],(a,b)=>[-a,b,-1]];
 const images=dirs.map(direction=>{
  const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),im=g.createImageData(64,64);
  for(let y=0;y<64;y++)for(let x=0;x<64;x++){
   const [dx,dy,dz]=direction((x+.5)/32-1,1-(y+.5)/32),len=Math.hypot(dx,dy,dz),e=dy/len,u=dx/len,v=dz/len;
   const horizon=Math.exp(-Math.abs(e)*9),shade=e>=0?1:.43+.14*n((u+1)*8,(v+1)*8,55);
   const cloud=e>0?Math.max(0,n((u+1)*5+e*2,(v+1)*5,13)-.55)*90:0;
   write(im.data,(y*64+x)*4,(117+99*horizon+cloud)*shade,(169+52*horizon+cloud)*shade,(212+16*horizon+cloud)*shade);
  }
  g.putImageData(im,0,0);return c;
 });
 const tex=new T.CubeTexture(images);tex.colorSpace=T.SRGBColorSpace;tex.needsUpdate=true;skies.set(T,tex);return tex;
}
export function galvanisedRail(T){
 const map=rgba(T,128,128,(d,w,h)=>{
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const u=x/w,v=y/h,flakes=Math.round(n(u*17,v*17,214,17)*6)/6,grain=hash(x,y,92)-.5;
   const p=148+50*flakes+grain*13+Math.sin(y*2.2)*3.2;
   write(d,(y*w+x)*4,p,p+2,p+1);
  }
 });
 return mesh(T,'Hot-dip galvanized steel',{color:'#c6cdc9',map,roughness:.65,metalness:.59,envMap:skyReflection(T),envMapIntensity:.52,side:T.DoubleSide});
}
export function gateGlass(T,damage=false){
 const map=rgba(T,128,256,(d,w,h)=>{
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const u=x/w,v=y/h,wet=n(u*27,v*5,300),dirty=damage?(.64*v*v+.27*Math.max(0,wet-.42)):(.13*v*v+.085*wet);
   const spots=Math.max(0,n(u*23,v*42,24)-.58)*(damage?1.25:.16);
   const k=Math.min(.82,dirty+spots),r=135+67*k,g=212-32*k,b=203-48*k;
   write(d,(y*w+x)*4,r,g,b,damage?108+88*k:161+41*k);
  }
 });
 const opacity=damage?.70:.72;
 const m=new T.MeshPhysicalMaterial({name:damage?'Rained-on teal glass':'Clear teal laminated glass',color:damage?'#81a59a':'#436b62',map,envMap:skyReflection(T),envMapIntensity:damage?.48:.63,metalness:damage?.17:.25,roughness:damage?.48:.17,clearcoat:damage?.13:.62,clearcoatRoughness:damage?.52:.27,side:T.DoubleSide,transparent:true,opacity,depthWrite:false,forceSinglePass:true});
 m.userData.phaseOpacity=opacity;m.userData.phaseKeepTransparent=true;return m;
}
export function dampRind(T){
 const map=rgba(T,128,256,(d,w,h)=>{
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const u=x/w,v=y/h, grain=hash(x,y,44),c=n(u*8,v*8,76,8),drop=n(u*28,v*4,62,28);
   const spread=.16+.70*c+.07*drop, a=Math.max(0,Math.min(1,(spread-v)*4))*Math.min(.89,.14+grain*.30+c*.57);
   write(d,(y*w+x)*4,54+30*c,61+32*c,39+25*c,170*a);
  }
 });
 const m=mesh(T,'Aftermath / moss and capillary damp',{
  map,roughness:.82,transparent:true,depthWrite:false,side:T.FrontSide,
  polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 m.userData.phaseOpacity=.9;m.userData.phaseKeepTransparent=true;return m;
}

export function bayuPaving(T){
 const map=rgba(T,256,256,(d,w,h)=>{
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const u=x/w,v=y/h, tileY=y%64,tileX=(x+((y/64|0)%2)*32)%64;
   const joint=tileX===0||tileY===0, detail=swatchSample('terrazzo',u,v,154)-154;
   const v0=joint?112:159+detail*.8+4*(hash(x/64,y/64,22)-.5);
   write(d,(y*w+x)*4,v0+4,v0+2,v0-4);
  }
 });
 const bumpMap=rgba(T,256,256,(d,w,h)=>{
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const detail=swatchSample('terrazzo',x/w,y/h,154)-154;
   const q=((x+((y/64|0)%2)*32)%64===0||y%64===0)?81:146+detail*.5;
   write(d,(y*w+x)*4,q,q,q);
  }
 },false);
 return mesh(T,'Bayu Walk terrazzo + recessed saw joints',{map,bumpMap,bumpScale:.014,roughness:.72,side:T.DoubleSide});
}
