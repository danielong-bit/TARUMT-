// Periodic 3-channel surface field. Broad moisture, mineral streaks and fine grit.
// Coordinates are reconstructed from view space so repeated parts do not share stains.
export function weatherMap(T){
 const n=512,buf=new Uint8Array(n*n*4);
 let seed=64;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const levels=[4,8,16,32,64,128,256].map(s=>{
  const d=Float32Array.from({length:s*s},rnd),at=(x,y)=>d[(x%s)+s*(y%s)];
  return (u,v)=>{
   const x=u*s/n,y=v*s/n,i=x|0,j=y|0,a=x-i,b=y-j;
   return (1-b)*((1-a)*at(i,j)+a*at(i+1,j))+b*((1-a)*at(i,j+1)+a*at(i+1,j+1));
  }
 });
 for(let i=0;i<n*n;i++){
  let u=i%n,v=i/n|0,y=0,s=0;
  for(let k=0;k<7;k++){const a=levels[k](u,v)-.5;y+=a*Math.pow(.74,k);s+=a*Math.pow(.81,6-k)}
  buf[4*i]=Math.max(0,Math.min(255,128+y*155));
  buf[4*i+1]=Math.max(0,Math.min(255,128+s*136));buf[4*i+2]=rnd()*255;buf[4*i+3]=255;
 }
 const t=new T.DataTexture(buf,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true;return t;
}
export const patina=`
{
 vec3 pAge=cameraPosition-vViewPosition*mat3(viewMatrix);
 vec3 nAge=abs(normal*mat3(viewMatrix));
 float flatAge=smoothstep(.56,.9,nAge.y);
 vec2 uvAge=mix(vec2(pAge.x*.977+pAge.z*.815,pAge.y*.43),pAge.xz,flatAge);
 vec3 aaAge=texture2D(uAgeTex,uvAge*.141).rgb;
 vec3 bbAge=texture2D(uAgeTex,uvAge*.752+aaAge.rr*.064).rgb;
 float washAge=aaAge.r*.58+bbAge.r*.24+aaAge.g*.18;
 float dampAge=smoothstep(.28,.68,washAge);
 float furAge=smoothstep(.53,.746,washAge+(bbAge.g-.5)*.28);
 float streakAge=texture2D(uAgeTex,uvAge*vec2(.57,.032)).g;
 float mossAge=clamp(furAge*.84+(1.-flatAge)*smoothstep(.34,.85,streakAge)*dampAge*.64,0.,.94);
 float ageValue=uCampusEra*(1.-.18*smoothstep(34.,90.,length(vViewPosition)));
 diffuseColor.rgb *= .97+.14*(bbAge.g-.5)+.11*(bbAge.b-.5);
 diffuseColor.rgb *= 1.-ageValue*(.136+.36*dampAge+.15*bbAge.g);
 float greyAge=dot(diffuseColor.rgb,vec3(.31,.57,.12));
 vec3 baseAge=mix(diffuseColor.rgb,vec3(greyAge)*vec3(.86,.93,.79),ageValue*.4);
 diffuseColor.rgb=mix(baseAge,vec3(.09,.134,.036)*(.34+bbAge.g)*(.68+greyAge),mossAge*ageValue);
 roughnessFactor = mix(roughnessFactor,.23+.29*bbAge.g,ageValue*dampAge*flatAge);
 // Broken sheen on horizontal, upward-facing surfaces after a shower.
 float sheen=uTwilight*smoothstep(.42,.65,washAge)*smoothstep(.84,.98,(normal*mat3(viewMatrix)).y);
 roughnessFactor=mix(roughnessFactor,.23+.23*bbAge.r,sheen);
 diffuseColor.rgb*=1.-.23*sheen;
}
`;
