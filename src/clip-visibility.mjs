// Reject only if every triangle is entirely outside a clip plane. Test
// vertices on demand so a visible puddle can stop the scan immediately.
export function makeTriangleClipReject(T){
 const transform=new T.Matrix4(),p=new T.Vector4();
 let flags=new Uint8Array(0);
 function planes(pos,i){
  if(!Number.isInteger(i)||i<0||i>=pos.count)return 0;
  // A zero mask implies a visible or uncertain vertex and always ends
  // this frame's test, so only nonzero masks need to be cached.
  if(flags[i])return flags[i];
  p.set(pos.getX(i),pos.getY(i),pos.getZ(i),1).applyMatrix4(transform);
  const {x,y,z,w}=p;
  if(!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(z)||!Number.isFinite(w))return 0;
  const e=1e-6*Math.max(1,Math.abs(w));
  return flags[i]=(x< -w-e?1:0)|(x>w+e?2:0)|(y< -w-e?4:0)|(y>w+e?8:0)|(z< -w-e?16:0)|(z>w+e?32:0);
 }
 return (geometry,camera,matrixWorld)=>{
  const pos=geometry?.attributes?.position,idx=geometry?.index;
  if(!pos||!pos.count||!camera?.projectionMatrix||!camera?.matrixWorldInverse||!matrixWorld)return false;
  const n=idx?.count??pos.count;
  if(n<3||n%3)return false;
  if(flags.length<pos.count)flags=new Uint8Array(pos.count);
  else flags.fill(0,0,pos.count);
  transform.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(matrixWorld);
  for(let j=0;j<n;j+=3){
   let mask=planes(pos,idx?idx.getX(j):j);
   if(!mask)return false;
   mask&=planes(pos,idx?idx.getX(j+1):j+1);
   if(!mask||!(mask&planes(pos,idx?idx.getX(j+2):j+2)))return false;
  }
  return true;
 };
}
