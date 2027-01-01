// Local deterministic variation keeps both views aligned and leaves the
// arena's seeded geometry stream alone. All plants share one draw.
const tones=['#477044','#678344','#558053','#82964a'];
const tints=[0xbce1c8,0xe4f4be,0xc7f1df,0xfff3c9];
export function hangingPlant(i,row){
 let seed=Math.imul(i+row*67+11,0x45d9f3b);
 const next=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const shade=Math.floor(next()*4);
 return {color:tones[shade],tint:tints[shade],offset:(next()-.5)*.19,
  length:1.69+next()*1.08,phase:next(),crop:next()*.24};
}

export function shadeVines(T,geometry,material,plants){
 const uv=geometry.attributes.uv;
 const colors=new T.Float32BufferAttribute(new Float32Array(uv.count*3),3);
 const tint=new T.Color();
 for(let i=0;i<plants.length;i++){
  const {phase,crop,tint:color}=plants[i];
  tint.setHex(color);
  for(let k=0;k<8;k++){
   const j=i*8+k,top=k%4>=2;
   uv.setX(j,uv.getX(j)+phase+(k>=4?.37:0));
   if(k<4&&!top)uv.setY(j,-crop);
   const gain=(top?.78:1)*(k<4?.91:1);
   colors.setXYZ(j,tint.r*gain,tint.g*gain,tint.b*gain);
  }
 }
 geometry.setAttribute('color',colors);
 material.vertexColors=true;
 if(material.map)material.map.wrapT=T.ClampToEdgeWrapping;
}
