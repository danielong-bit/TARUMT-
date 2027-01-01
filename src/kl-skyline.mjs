// A single mipmapped skyline mask in the sky pass. R holds silhouette depth,
// G carries windows and B/A encode red and white obstruction lights.
export function skylineMask(T){
 const w=1024,h=192,data=new Uint8Array(w*h*4);
 let seed=118;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function slab(x,y,width,height,depth,windows=false){
  for(let j=y;j<y+height;j++)for(let i=x;i<x+width;i++){
   if(i<0||i>=w)continue;
   const k=4*(j*w+i);
   data[k]=depth;
   data[k+1]=windows&&j%4===1&&i%3===1&&random()<.36?65+random()*145:0;
  }
 }
 function beacon(x,y,white=false){
  for(let v=-5;v<=5;v++)for(let u=-5;u<=5;u++){
   const r=u*u+v*v;
   data[4*((y+v)*w+x+u)+(white?3:2)]=Math.min(255,255*Math.exp(-r*.38)+42*Math.exp(-r*.12));
  }
 }
 // Overlapping apartment blocks, water tanks and lift cores.
 for(let row=0;row<2;row++)for(let x=0;x<w;){
  const width=7+Math.floor(random()*26);
  const roof=24+Math.floor((1-Math.abs(x-512)/520)*random()*(row?41:66));
  const shade=94+row*45+Math.floor(random()*42);
  slab(x,0,width,roof,shade,true);
  slab(x+2,roof,width>>1,2+Math.floor(random()*5),shade);
  x+=width+Math.floor(random()*5);
 }
 // Petronas towers and the two-storey sky bridge.
 for(const x of [318,354]){
  for(const [base,half,top] of [[0,12,71],[71,10,92],[92,8,107],[107,6,120],[120,4,129],[129,2,135],[135,1,149]]){
   slab(x-half,base,2*half,top-base,222,true);
   for(let y=base+3;y<top&&half>=4;y+=4)slab(x-half-1,y,half*2+2,1,249);
  }
  beacon(x,149);
 }
 slab(328,77,16,4,232);
 for(let i=0;i<6;i++){
  slab(328+i,65+i*2,2,2,209);
  slab(342-i,65+i*2,2,2,209);
 }
 // Faceted Merdeka 118 crown with an asymmetric spire.
 for(let y=0;y<146;y++){
  const l=492+Math.round(y*.035)+Math.max(0,Math.floor((y-106)*.51));
  const r=526-Math.round(y*.03);
  slab(l,y,r-l,1,214,true);
  slab(l,y,Math.max(1,Math.floor((r-l)*.35)),1,177);
 }
 slab(520,145,2,33,225);beacon(521,178,true);
 // Menara Kuala Lumpur observation deck and antenna.
 slab(659,0,7,92,214);
 for(let i=0;i<10;i++)slab(659-i,88+i,7+i*2,1,220);
 slab(650,98,25,8,233,true);slab(653,106,19,4,214);
 slab(660,110,5,9,237);slab(661,119,3,21,209);beacon(662,140);
 const t=new T.DataTexture(data,w,h);
 t.name='Kuala Lumpur · southern horizon';
 t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true;
 return t;
}

export function cityHorizon(T,material){
 const mask=skylineMask(T),fog={value:new T.Color('#c8d5d6')};
 material.uniforms.uKLProfile={value:mask};material.uniforms.uKLFog=fog;
 const previous=material.onBeforeRender;
 material.onBeforeRender=function(renderer,scene,...rest){
  previous?.call(this,renderer,scene,...rest);
  if(scene.fog)fog.value=scene.fog.color;
 };
 material.addEventListener('dispose',()=>mask.dispose());
 material.fragmentShader='uniform sampler2D uKLProfile; uniform vec3 uKLFog;\n'+material.fragmentShader;
 return `
  // South-west towards central KL. The skyline stays behind the near ridge.
  float forwardKL=dot(d.xz,vec2(-.453,.892));
  vec2 kl=vec2(dot(d.xz,vec2(-.892,-.453)),d.y)/max(.2,forwardKL);
  vec2 cityUV=vec2(.5+kl.x*1.18,(kl.y+.008+cameraPosition.y/6500.)*6.3);
  vec2 gx=dFdx(cityUV),gy=dFdy(cityUV);
  if(forwardKL>.8 && abs(cityUV.x-.5)<.5 && abs(cityUV.y-.5)<.5){
   vec4 city=textureGrad(uKLProfile,cityUV,gx,gy);
   float edge=1.-smoothstep(.30,.50,abs(cityUV.x-.5));
   float air=edge*smoothstep(.0,.19,cityUV.y)*(1.-.53*tourCloudCover)*mist;
   vec3 silhouette=mix(uKLFog*vec3(.28,.42,.57),vec3(.012,.022,.054),tourNight);
   c=mix(c,silhouette,.82*air*city.r);
   c+=air*tourNight*(city.g*vec3(.31,.21,.09)+city.b*vec3(2.1,.041,.012)+city.a*vec3(1.2,1.4,1.6));
  }`;
}
