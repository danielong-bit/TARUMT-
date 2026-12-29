export function visibleMap(T,terrain){
 const src=terrain.geometry,{widthSegments:w,heightSegments:h}=src.parameters,grid=src.index.array,pos=src.attributes.position;
 const geo=new T.BufferGeometry();
 for(const [k,a] of Object.entries(src.attributes))geo.setAttribute(k,a);
 const index=new T.BufferAttribute(grid.slice(),1).setUsage(T.DynamicDrawUsage);geo.setIndex(index);
 const surface=new T.Mesh(geo,terrain.material);surface.name='Map / terrain';
 const tiles=[],step=16,v=new T.Vector3();
 for(let r=0;r<h;r+=step)for(let c=0;c<w;c+=step){
  const ri=Math.min(w,c+step),bt=Math.min(h,r+step),bounds=new T.Box3(),lines=[];
  for(let y=r;y<=bt;y++){
   for(let x=c;x<=ri;x++)bounds.expandByPoint(v.fromBufferAttribute(pos,y*(w+1)+x));
   if(y<bt)lines.push(grid.subarray((y*w+c)*6,(y*w+ri)*6));
  }
  tiles.push({bounds:bounds.expandByScalar(.01),lines,shown:true});
 }
 const frustum=new T.Frustum(),clip=new T.Matrix4(),last=new T.Matrix4(),mat=new T.Matrix4(),crowns=[];
 let cached=false;
 function registerTrees(mesh){
  if(mesh.count<2)return;
  mesh.computeBoundingSphere();
  const spheres=[];
  for(let i=0;i<mesh.count;i++){
   mesh.getMatrixAt(i,mat);const b=mesh.geometry.boundingSphere.clone().applyMatrix4(mat);b.radius+=.01;spheres.push(b);
  }
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.instanceColor.setUsage(T.DynamicDrawUsage);
  crowns.push({mesh,spheres,transforms:mesh.instanceMatrix.array.slice(),tints:mesh.instanceColor.array.slice(),visible:new Uint8Array(mesh.count).fill(1)});
  cached=false;
 }
 function update(camera){
  if(camera){
   clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
   if(cached&&last.equals(clip))return;
   last.copy(clip);cached=true;frustum.setFromProjectionMatrix(clip);
  }else cached=false;
  let changed=false;
  for(const t of tiles){const show=!camera||frustum.intersectsBox(t.bounds);if(t.shown!==show){t.shown=show;changed=true;}}
  if(changed){
   let n=0;for(const t of tiles)if(t.shown)for(const l of t.lines){index.array.set(l,n);n+=l.length;}
   geo.setDrawRange(0,n);upload(index,n);
  }
  for(const cell of crowns){
   const {mesh,spheres,visible,transforms,tints}=cell;
   if(camera&&!frustum.intersectsSphere(mesh.boundingSphere))continue;
   let dirty=false;
   for(let i=0;i<spheres.length;i++){const show=Number(!camera||frustum.intersectsSphere(spheres[i]));if(visible[i]!==show){visible[i]=show;dirty=true;}}
   if(!dirty)continue;
   let n=0;const ma=mesh.instanceMatrix.array,ca=mesh.instanceColor.array;
   for(let i=0;i<visible.length;i++)if(visible[i]){
    const sm=16*i,dm=16*n,sc=3*i,dc=3*n;
    for(let j=0;j<16;j++)ma[dm+j]=transforms[sm+j];
    ca[dc]=tints[sc];ca[dc+1]=tints[sc+1];ca[dc+2]=tints[sc+2];n++;
   }
   mesh.count=n;upload(mesh.instanceMatrix,16*n);upload(mesh.instanceColor,3*n);
  }
 }
 return {surface,registerTrees,update};
}
function upload(attr,len){attr.clearUpdateRanges();if(len>0){attr.addUpdateRange(0,len);attr.needsUpdate=true;}}
