// The map has one camera, no shadow pass and a fixed world transform. Keep
// the full survey for ray picking. Only its drawing copy has a shorter index.
export function visibleMap(T,terrain){
 const source=terrain.geometry,{widthSegments:w,heightSegments:h}=source.parameters;
 const grid=source.index.array,position=source.attributes.position;
 const geo=new T.BufferGeometry();
 for(const [name,attr] of Object.entries(source.attributes))geo.setAttribute(name,attr);
 const index=new T.BufferAttribute(grid.slice(),1).setUsage(T.DynamicDrawUsage);
 geo.setIndex(index);
 const surface=new T.Mesh(geo,terrain.material);
 surface.name='Map / terrain';
 const tiles=[],step=16,v=new T.Vector3();
 // PlaneGeometry stores the same two ordered triangles per grid cell in
 // both the worker and local builds. Include the shared outer row/column
 // when bounding a tile, including raised terrain at the very edge.
 for(let row=0;row<h;row+=step)for(let col=0;col<w;col+=step){
  const right=Math.min(w,col+step),bottom=Math.min(h,row+step);
  const bounds=new T.Box3(),lines=[];
  for(let y=row;y<=bottom;y++){
   for(let x=col;x<=right;x++)bounds.expandByPoint(v.fromBufferAttribute(position,y*(w+1)+x));
   if(y<bottom)lines.push(grid.subarray((y*w+col)*6,(y*w+right)*6));
  }
  tiles.push({bounds:bounds.expandByScalar(.01),lines,shown:true});
 }
 const frustum=new T.Frustum(),clip=new T.Matrix4(),last=new T.Matrix4();
 const crowns=[],matrix=new T.Matrix4();
 let cached=false;
 function registerTrees(mesh){
  if(mesh.count<2)return;
  // Preserve the bounds of the entire original cell even when its visible
  // prefix shrinks to zero. Re-entering the cell must bring every tree back.
  mesh.computeBoundingSphere();
  const matrices=mesh.instanceMatrix,colors=mesh.instanceColor;
  const spheres=[];
  for(let i=0;i<mesh.count;i++){
   mesh.getMatrixAt(i,matrix);
   const ball=mesh.geometry.boundingSphere.clone().applyMatrix4(matrix);
   ball.radius+=.01;spheres.push(ball);
  }
  matrices.setUsage(T.DynamicDrawUsage);colors.setUsage(T.DynamicDrawUsage);
  crowns.push({mesh,spheres,transforms:matrices.array.slice(),tints:colors.array.slice(),
   visible:new Uint8Array(mesh.count).fill(1)});
  cached=false;
 }
 function update(camera){
  if(camera){
   clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
   if(cached&&last.equals(clip))return;
   last.copy(clip);cached=true;
   frustum.setFromProjectionMatrix(clip);
  }else cached=false;
  let changed=false;
  for(const tile of tiles){
   const shown=!camera||frustum.intersectsBox(tile.bounds);
   if(tile.shown!==shown){tile.shown=shown;changed=true;}
  }
  if(changed){
   let n=0;
   for(const tile of tiles)if(tile.shown)for(const line of tile.lines){
    index.array.set(line,n);n+=line.length;
   }
   geo.setDrawRange(0,n);upload(index,n);
  }
  for(const cell of crowns){
   const {mesh,spheres,visible,transforms,tints}=cell;
   // Three also rejects whole cells. No matrix writes or uploads while a
   // cell is out of view. Test the exact subset again on camera re-entry.
   if(camera&&!frustum.intersectsSphere(mesh.boundingSphere))continue;
   let dirty=false;
   for(let i=0;i<spheres.length;i++){
    const show=Number(!camera||frustum.intersectsSphere(spheres[i]));
    if(visible[i]!==show){visible[i]=show;dirty=true;}
   }
   if(!dirty)continue;
   let n=0;
   for(let i=0;i<visible.length;i++)if(visible[i]){
    for(let j=0;j<16;j++)mesh.instanceMatrix.array[16*n+j]=transforms[16*i+j];
    for(let j=0;j<3;j++)mesh.instanceColor.array[3*n+j]=tints[3*i+j];
    n++;
   }
   mesh.count=n;
   upload(mesh.instanceMatrix,16*n);upload(mesh.instanceColor,3*n);
  }
 }
 return {surface,registerTrees,update};
}

// A camera can move again before the next GPU upload. Only the most
// recent prefix is drawn, so superseded update ranges can be dropped.
function upload(attribute,length){
 attribute.clearUpdateRanges();
 if(length>0){attribute.addUpdateRange(0,length);attribute.needsUpdate=true;}
}
