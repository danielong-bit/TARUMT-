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
