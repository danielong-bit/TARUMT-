export function visibleMap(T,terrain){
 const src=terrain.geometry,{widthSegments:w,heightSegments:h}=src.parameters,grid=src.index.array,pos=src.attributes.position;
 const geo=new T.BufferGeometry();
 for(const [k,a] of Object.entries(src.attributes))geo.setAttribute(k,a);
 const index=new T.BufferAttribute(grid.slice(),1).setUsage(T.DynamicDrawUsage);geo.setIndex(index);
 const surface=new T.Mesh(geo,terrain.material);surface.name='Map / terrain';
 const tiles=[],step=16,v=new T.Vector3();
 // Flatten each tile once. An orbit should copy one contiguous block per
 // visible tile rather than traversing the entire row list every frame.
 const packed=new grid.constructor(grid.length);
 let offset=0;
 for(let r=0;r<h;r+=step)for(let c=0;c<w;c+=step){
  const ri=Math.min(w,c+step),bt=Math.min(h,r+step),bounds=new T.Box3(),start=offset;
  for(let y=r;y<=bt;y++){
   for(let x=c;x<=ri;x++)bounds.expandByPoint(v.fromBufferAttribute(pos,y*(w+1)+x));
   if(y<bt){
    const row=grid.subarray((y*w+c)*6,(y*w+ri)*6);
    packed.set(row,offset);offset+=row.length;
   }
  }
  tiles.push({bounds:bounds.expandByScalar(.01),indices:packed.subarray(start,offset),shown:true});
 }
 const frustum=new T.Frustum(),clip=new T.Matrix4(),last=new T.Matrix4(),mat=new T.Matrix4(),instances=[],faces=[];
 let cached=false;
 // These campus meshes are already in world coordinates. Keep their single
 // draw per material, but omit runs wholly outside the screen. Preserve
 // triangle order, all vertex attributes and the original index for reuse.
 function registerFaces(mesh){
  const g=mesh.geometry,position=g.attributes.position;
  const src=g.index?.array??(position.count>65535?new Uint32Array(position.count):new Uint16Array(position.count));
  if(!g.index)for(let i=0;i<src.length;i++)src[i]=i;
  const output=new T.BufferAttribute(src.slice(),1).setUsage(T.DynamicDrawUsage);
  g.setIndex(output);
  const chunks=[];
  for(let start=0;start<src.length;start+=72){
   const indices=src.subarray(start,start+72),bounds=new T.Box3();
   chunks.push({bounds,indices,shown:true});
  }
  faces.push({g,output,chunks,position,version:-1});cached=false;
 }
 function compact(chunks,output,g,camera){
  let changed=false;
  for(const t of chunks){
   const show=!camera||frustum.intersectsBox(t.bounds);
   if(t.shown!==show){t.shown=show;changed=true;}
  }
  if(changed){
   let n=0;
   for(const t of chunks)if(t.shown){output.array.set(t.indices,n);n+=t.indices.length;}
   g.setDrawRange(0,n);upload(output,n);
  }
 }
 function registerInstances(mesh){
  if(mesh.count<2)return;
  mesh.computeBoundingSphere();
  const spheres=[];
  for(let i=0;i<mesh.count;i++){
   mesh.getMatrixAt(i,mat);const b=mesh.geometry.boundingSphere.clone().applyMatrix4(mat);b.radius+=.01;spheres.push(b);
  }
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.instanceColor.setUsage(T.DynamicDrawUsage);
  instances.push({mesh,spheres,transforms:mesh.instanceMatrix.array.slice(),tints:mesh.instanceColor.array.slice(),visible:new Uint8Array(mesh.count).fill(1)});
  cached=false;
 }
 function update(camera){
  if(camera){
   clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
   if(cached&&last.equals(clip)&&faces.every(b=>b.version===b.position.version))return;
   last.copy(clip);cached=true;frustum.setFromProjectionMatrix(clip);
  }else cached=false;
  compact(tiles,index,geo,camera);
  for(const batch of faces){
   const {g,position,chunks,output}=batch;
   if(batch.version!==position.version){
    for(const {bounds,indices} of chunks){
     bounds.makeEmpty();
     for(let i=0;i<indices.length;i++)bounds.expandByPoint(v.fromBufferAttribute(position,indices[i]));
     bounds.expandByScalar(.04);
    }
    batch.version=position.version;
   }
   compact(chunks,output,g,camera);
  }
  for(const cell of instances){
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
 // The graded terrain is authored directly in world coordinates. Use its
 // complete immutable index (including offscreen tiles) to pick exactly the
 // same triangles as the full mesh, only under the pointer's ray.
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),hit=new T.Vector3();
 function pick(raycaster){
  const {ray,near,far}=raycaster,side=terrain.material.side;
  let nearest=Infinity,point=null;
  for(const tile of tiles){
   if(!ray.intersectsBox(tile.bounds))continue;
   const line=tile.indices;
   for(let i=0;i<line.length;i+=3){
    a.fromBufferAttribute(pos,line[i]);b.fromBufferAttribute(pos,line[i+1]);c.fromBufferAttribute(pos,line[i+2]);
    if(!(side===T.BackSide?ray.intersectTriangle(c,b,a,true,hit):ray.intersectTriangle(a,b,c,side===T.FrontSide,hit)))continue;
    const distance=ray.origin.distanceTo(hit);
    if(distance>=near&&distance<=far&&distance<nearest){nearest=distance;point={x:hit.x,z:hit.z};}
   }
  }
  return point;
 }
 return {surface,registerTrees:registerInstances,registerInstances,registerFaces,update,pick};
}
function upload(attr,len){attr.clearUpdateRanges();if(len>0){attr.addUpdateRange(0,len);attr.needsUpdate=true;}}
