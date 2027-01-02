// The grey forecourt and the clay bands share the same physical paver size.
// Bake a tile once. No new geometry, render pass or per-frame JS.
const pattern=216; // 12 x 18 cells, each holding two staggered pavers
const hex=[[0,6],[3,0],[9,0],[12,6],[9,12],[3,12]];
const hash=(x,y)=>{
 let v=Math.imul(x+307,0x9e3779b9)^Math.imul(y+673,0x85ebca6b);
 v=Math.imul(v^(v>>>16),0x7feb352d);
 return (v^(v>>>15))>>>0;
};
export function paintPaving(c,size,clay){
 c.save();
 c.scale(size/pattern,size/pattern);
 c.fillStyle=clay?'#766359':'#545552';
 c.fillRect(0,0,pattern,pattern);
 for(let y=0;y<pattern;y+=12)for(let x=-18;x<pattern;x+=18)for(let j=0;j<2;j++){
  const ox=x+j*9,oy=y+j*6;
  const tone=hash((ox+pattern)%pattern,oy)%100;
  c.fillStyle=clay?'hsl(17,38%,'+(49.5+tone*.10)+'%)':'hsl(40,3%,'+(45+tone*.045)+'%)';
  for(const wrap of oy+12>pattern?[0,-pattern]:[0]){
   c.beginPath();
   for(let i=0;i<6;i++){
    const [u,v]=hex[i],px=ox+.25+u*.958,py=oy+wrap+.25+v*.958;
    if(i)c.lineTo(px,py);else c.moveTo(px,py);
   }
   c.closePath();c.fill();
  }
 }
 c.restore();
}

// Recover bevels from the neutral tile, before adding fine aggregate.
// Wrap the derivative at both borders so mipmapped edges stay continuous.
export function pavingChannels(rgba,n){
 const height=new Uint8Array(n*n),normal=new Uint8Array(n*n*4),rough=new Uint8Array(n*n*4);
 for(let i=0;i<height.length;i++)height[i]=Math.min(36,Math.max(0,rgba[i*4+1]-84));
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=y*n+x,j=4*i,grain=hash(x,y);
  const dx=height[y*n+(x+n-1)%n]-height[y*n+(x+1)%n];
  const dy=height[((y+1)%n)*n+x]-height[((y+n-1)%n)*n+x];
  normal[j]=128+dx*2+(grain&15)-8;
  normal[j+1]=128+dy*2+((grain>>>4)&15)-8;
  normal[j+2]=255;normal[j+3]=255;
  rough[j+1]=Math.min(255,241-height[i]+((grain>>>8)&31));
  rough[j+3]=255;
  const speck=((grain>>>16)&15)-7;
  for(let k=0;k<3;k++)rgba[j+k]+=speck;
 }
 return {normal,rough};
}

export function finishPaving(T,ctx,apron,brick,lite){
 const size=ctx.canvas.width,pixels=ctx.getImageData(0,0,size,size);
 const {normal,rough}=pavingChannels(pixels.data,size);
 ctx.putImageData(pixels,0,0);
 for(const [slot,data] of [['normalMap',normal],['roughnessMap',rough]]){
  const tex=new T.DataTexture(data,size,size);
  tex.flipY=true;tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;
  tex.magFilter=T.LinearFilter;tex.anisotropy=lite?1:2;
  tex.repeat.copy(apron.map.repeat);tex.needsUpdate=true;
  apron[slot]=tex;brick[slot]=tex.clone();
  brick[slot].repeat.copy(brick.map.repeat);
 }
 for(const m of [apron,brick]){
  m.normalScale.setScalar(.32);m.roughness=.94;m.metalness=0;
 }
}
