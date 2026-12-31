// The standard mesh frustum test uses a bounding sphere. A reflector can
// contain separated puddles with a large empty space inside that sphere. Only
// reject when every triangle is wholly outside at least one homogeneous clip
// plane; intersecting, partly visible or uncertain triangles still render.
export function makeTriangleClipReject(T){
 const transform=new T.Matrix4(),p=new T.Vector4();
 let flags=new Uint8Array(0);
 return (geometry,camera,matrixWorld)=>{
  const pos=geometry?.attributes?.position,idx=geometry?.index;
  if(!pos||!pos.count||!camera?.projectionMatrix||!camera?.matrixWorldInverse||!matrixWorld)return false;
  if(flags.length<pos.count)flags=new Uint8Array(pos.count);
  transform.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(matrixWorld);
  for(let i=0;i<pos.count;i++){
   p.set(pos.getX(i),pos.getY(i),pos.getZ(i),1).applyMatrix4(transform);
   const {x,y,z,w}=p;
   if(!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(z)||!Number.isFinite(w))return false;
   const e=1e-6*Math.max(1,Math.abs(w));
   flags[i]=(x< -w-e?1:0)|(x>w+e?2:0)|(y< -w-e?4:0)|(y>w+e?8:0)|(z< -w-e?16:0)|(z>w+e?32:0);
  }
  const n=idx?.count??pos.count;
  if(n<3||n%3)return false;
  for(let j=0;j<n;j+=3){
   const a=idx?idx.getX(j):j,b=idx?idx.getX(j+1):j+1,c=idx?idx.getX(j+2):j+2;
   if(a<0||b<0||c<0||a>=pos.count||b>=pos.count||c>=pos.count||!(flags[a]&flags[b]&flags[c]))return false;
  }
  return true;
 };
}

// A reflected pinhole camera mirrors the horizontal axis. Reflect each
// vertex in the local XY plane first (the second puddle has a Z offset).
// Clip triangles to the main screen before dividing by W. While running
// through a puddle some vertices can already be behind the camera.
export function makePuddleScissor(T){
 const transform=new T.Matrix4(),p=new T.Vector4();
 // Each clipped vertex stores clip XYZW and reflected texture UVW.
 // No per-triangle allocations. A triangle cut by six planes has <=9 points.
 let vertices=new Float64Array(0);
 const a=new Float64Array(12*7),b=new Float64Array(12*7);
 function clip(input,output,n,axis,sign){
  let offset=0,prev=n-7,d0=input[prev+3]+sign*input[prev+axis];
  for(let i=0;i<n;i+=7){
   const d1=input[i+3]+sign*input[i+axis];
   if((d0<0)!==(d1<0)){
    const t=d0/(d0-d1);
    for(let k=0;k<7;k++)output[offset++]=input[prev+k]+t*(input[i+k]-input[prev+k]);
   }
   if(d1>=0)for(let k=0;k<7;k++)output[offset++]=input[i+k];
   prev=i;d0=d1;
  }
  return offset;
 }
 return (mirror,camera,target,rect)=>{
  const pos=mirror.geometry?.attributes?.position,idx=mirror.geometry?.index,tex=target?.texture;
  if(!pos?.count||!camera.isPerspectiveCamera||camera.projectionMatrix.elements[8]!==0||
     !target?.isWebGLRenderTarget||target.scissorTest||target.samples||tex.generateMipmaps||
     tex.minFilter!==T.LinearFilter||tex.magFilter!==T.LinearFilter||
     tex.wrapS!==T.ClampToEdgeWrapping||tex.wrapT!==T.ClampToEdgeWrapping||
     !mirror.material?.uniforms?.ripple||mirror.material.uniforms.onDeck?.value)return false;
  const {width,height,viewport}=target;
  if(!width||!height||viewport.x||viewport.y||viewport.z!==width||viewport.w!==height)return false;
  const count=idx?.count??pos.count;
  if(!count||count%3||count>2048)return false;
  if(vertices.length<pos.count*7)vertices=new Float64Array(pos.count*7);
  transform.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(mirror.matrixWorld);
  for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),j=i*7;
   p.set(x,y,z,1).applyMatrix4(transform);
   if(!Number.isFinite(p.x+p.y+p.z+p.w))return false;
   vertices[j]=p.x;vertices[j+1]=p.y;vertices[j+2]=p.z;vertices[j+3]=p.w;
   if(z!==0)p.set(x,y,-z,1).applyMatrix4(transform);
   vertices[j+4]=p.w-p.x;vertices[j+5]=p.w+p.y;vertices[j+6]=2*p.w;
  }
  let minX=1,minY=1,maxX=0,maxY=0,seen=false;
  for(let i=0;i<count;i+=3){
   for(let j=0;j<3;j++){
    const v=idx?idx.getX(i+j):i+j;
    if(v<0||v>=pos.count)return false;
    for(let k=0;k<7;k++)a[j*7+k]=vertices[v*7+k];
   }
   let n=21;
   for(let axis=0;axis<3&&n;axis++){
    n=clip(a,b,n,axis,1);
    if(n)n=clip(b,a,n,axis,-1);
   }
   for(let j=0;j<n;j+=7){
    if(!(a[j+6]>.001))return false;
    const u=a[j+4]/a[j+6],v=a[j+5]/a[j+6];
    minX=Math.min(minX,u);maxX=Math.max(maxX,u);
    minY=Math.min(minY,v);maxY=Math.max(maxY,v);seen=true;
   }
  }
  if(!seen)return false;
  // The walking shader adds up to .0011 UV ripple. Keep two extra
  // texels for bilinear filtering and mirrored-camera roundoff.
  const x=Math.max(0,Math.floor((minX-.0011)*width)-2);
  const y=Math.max(0,Math.floor((minY-.0011)*height)-2);
  const right=Math.min(width,Math.ceil((maxX+.0011)*width)+2);
  const top=Math.min(height,Math.ceil((maxY+.0011)*height)+2);
  if((right-x)*(top-y)>.9*width*height)return false;
  rect.set(x,y,right-x,top-y);
  return true;
 };
}
