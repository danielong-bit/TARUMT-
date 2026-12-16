// Very thin metalwork, acrylic and mesh need only their visible planes.
// One stationary upload per finish / timeline, no update or network hooks.
export function studioSurfaces(T,b,api,floor,yaw){
 const colors=new Map();
 function colour(ink){
  if(!colors.has(ink))colors.set(ink,new T.Color(ink));
  return colors.get(ink);
 }
 const anchor=b.point(0,0),parts=[];
 function layer(key,root,finish='paint'){
  const pos=[],inks=[],index=[],uv=[];
  function quad(a,d,e,f,ink,shade=1){
   const at=pos.length/3,c=colour(ink);
   for(const [i,p] of [a,d,e,f].entries()){
    const v=Array.isArray(shade)?shade[i]:shade;
    pos.push(...p);inks.push(v*c.r,v*c.g,v*c.b);
   }
   index.push(at,at+1,at+2,at,at+2,at+3);
   if(finish==='samples')uv.push(0,0,1,0,1,1,0,1);
  }
  const vertical=[.73,.73,1,1];
  function xy(x,y,z,w,h,c,t=vertical){
   const u=w/2,v=h/2;
   quad([x-u,y-v,z],[x+u,y-v,z],[x+u,y+v,z],[x-u,y+v,z],c,t);
  }
  function yz(x,y,z,d,h,c,t=vertical){
   const u=d/2,v=h/2;
   quad([x,y-v,z+u],[x,y-v,z-u],[x,y+v,z-u],[x,y+v,z+u],c,t);
  }
  function top(x,y,z,w,d,c,t=1){
   const u=w/2,v=d/2;
   quad([x-u,y,z+v],[x+u,y,z+v],[x+u,y,z-v],[x-u,y,z-v],c,t);
  }
  function box(x,y,z,w,h,d,c,base=false){
   top(x,y+h/2,z,w,d,c);
   if(base)top(x,y-h/2,z,w,d,c,.71);
   for(const s of [-1,1]){
    xy(x,y,z+s*d/2,w,h,c);
    yz(x+s*w/2,y,z,d,h,c);
   }
  }
  // Square uprights viewed at grazing angle. No hidden end caps.
  function post(x,z,low,high,d,c){
   const y=(low+high)/2,h=high-low;
   for(const s of [-1,1]){
    xy(x,y,z+s*d/2,d,h,c);yz(x+s*d/2,y,z,d,h,c);
   }
  }
  parts.push(()=>{
   if(!pos.length||!root)return;
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   geo.setAttribute('color',new T.Float32BufferAttribute(inks,3));
   if(uv.length)geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   geo.setIndex(index);geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();
   const opts={name:'SE / '+key,vertexColors:true,side:T.DoubleSide};
   const material=finish==='lamp'?new T.MeshBasicMaterial(opts):new T.MeshStandardMaterial({
    ...opts,roughness:.73,metalness:.04,...(finish==='samples'?{map:samples(T)}:{})
   });
   const o=new T.Mesh(geo,material);
   o.name='Campus / SE studios / '+key;
   o.userData.gradeAnchor=anchor;o.position.set(anchor[0],floor,anchor[1]);
   o.rotation.y=yaw;o.receiveShadow=finish!=='lamp';
   // Allow the opaque upper envelope, not the thin desk edges, to cast.
   o.castShadow=key==='envelope';
   root.add(o);
  });
  return {quad,xy,yz,top,box,post};
 }
 return {shell:layer('envelope',api.scene),trim:layer('studio joinery',api.scene),
  display:layer('finish boards',api.scene,'samples'),
  lit:layer('occupied daylight',api.present,'lamp'),
  late:layer('weathered surfaces',api.after),finish:()=>parts.forEach(done=>done())};
}

// Original physical finish samples: three different sequences of coloured
// laminate, timber and tile chips. This is a surface, not a room photograph.
function samples(T){
 const w=288,h=80,data=new Uint8Array(w*h*4);
 const sets=[
  ['dae2dd','e6c18b','be3b37','e1a34e','8cb1b2','d6d3a3','f0caa0','c25f53','bcbbb1','deced9'],
  ['c2a57f','684434','ad8768','805d4a','d7b586','857167','5a4634','b18867','dabd93','a3725a'],
  ['f1ece0','deb79f','bdbaae','9d997c','a5a280','b37f52','a79b9b','796b70','675c65','6c7a80']
 ].map(arr=>arr.map(hex=>parseInt(hex,16)));
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const bay=x/96|0,col=x%96/12|0,row=y/10|0,j=(x+y*w)*4;
  const trim=x%96<4||x%96>91||y<5||y>74;
  const seam=x%12===0||y%10===0;
  const stripe=bay===0&&y>=65;
  const idx=bay===2?Math.floor((7-row)*1.12+.125*col):(row*7+col*3)%10;
  const c=trim?0x2d333a:stripe?(x<22?0xbe3928:0x963526):seam?0x3e3731:sets[bay][idx];
  const grain=bay===1?.086*Math.sin(y*2.7+Math.sin(x*.5)):0;
  const tint=trim||seam||stripe?1:1.026-.013*(y%10)+grain;
  for(let k=0;k<3;k++)data[j+k]=Math.min(255,((c>>(16-8*k))&255)*tint);
  data[j+3]=255;
 }
 const map=new T.DataTexture(data,w,h,T.RGBAFormat);
 map.name='Studio / selected finish chips';map.colorSpace=T.SRGBColorSpace;
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;
 map.needsUpdate=true;return map;
}
