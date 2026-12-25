// Conservative per-pose bounds for the outdoor student avatars. Each positively
// weighted bind-space vertex belongs to the envelope of every influencing
// bone. At any pose the skinned vertex is their weighted convex combination.
// The union of transformed envelopes therefore bounds real geometry without
// revisiting every vertex or guessing a distance/visibility threshold.
//
// Unsupported/custom rigs fail open: their original frustumCulled=false
// remains. We never change avatar visibility, simulation, casts or dialogue.
const EPS_WEIGHT=.0001;
function collect(root){
 const bones=[],meshes=[];
 root?.traverse(o=>{if(o.isBone)bones.push(o);if(o.isSkinnedMesh)meshes.push(o);});
 return {bones,meshes};
}
const finiteArray=a=>a.every(Number.isFinite);
const affine=m=>m&&finiteArray(m.elements)&&Math.abs(m.elements[3])<1e-7&&Math.abs(m.elements[7])<1e-7&&Math.abs(m.elements[11])<1e-7&&Math.abs(m.elements[15]-1)<1e-7;
export function prepareStudentSkinBounds(T,model){
 const {bones,meshes}=collect(model);if(!bones.length||!meshes.length)return null;
 const ord=new Map(bones.map((bone,i)=>[bone,i])),boxes=new Map(),links=[];
 const v=new T.Vector3(),bind=new T.Vector3(),q=new T.Vector3();
 let maxWeightError=0,vertexCount=0;
 for(const mesh of meshes){
  const g=mesh.geometry,p=g?.attributes?.position,j=g?.attributes?.skinIndex,w=g?.attributes?.skinWeight;
  const sk=mesh.skeleton;
  if(mesh.bindMode!==T.AttachedBindMode||!affine(mesh.bindMatrix)||g?.morphAttributes?.position?.length||
    !p||j?.itemSize!==4||w?.itemSize!==4||j.count!==p.count||w.count!==p.count||!sk?.bones?.length||
    sk.bones.length!==sk.boneInverses?.length)return null;
  const map=sk.bones.map(b=>ord.get(b));if(map.some(i=>i===undefined)||!sk.boneInverses.every(affine))return null;
  links.push({geometry:g,bind:mesh.bindMatrix.clone(),ord:map});
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i);if(!finiteArray([v.x,v.y,v.z]))return null;
   bind.copy(v).applyMatrix4(mesh.bindMatrix);
   const ids=[j.getX(i),j.getY(i),j.getZ(i),j.getW(i)],weights=[w.getX(i),w.getY(i),w.getZ(i),w.getW(i)];
   if(!finiteArray(weights)||weights.some(a=>a<0))return null;
   const error=Math.abs(weights[0]+weights[1]+weights[2]+weights[3]-1);if(error>EPS_WEIGHT)return null;
   maxWeightError=Math.max(maxWeightError,error);
   for(let k=0;k<4;k++)if(weights[k]>0){
    const n=ids[k];if(!Number.isInteger(n)||n<0||n>=map.length)return null;
    const idx=map[n];let b=boxes.get(idx);if(!b)boxes.set(idx,b=new T.Box3().makeEmpty());
    q.copy(bind).applyMatrix4(sk.boneInverses[n]);if(!finiteArray([q.x,q.y,q.z]))return null;b.expandByPoint(q);
   }
   vertexCount++;
  }
 }
 const envelopes=[];for(const [index,box] of boxes){
  const center=box.getCenter(new T.Vector3()),half=box.getSize(new T.Vector3()).multiplyScalar(.5);
  if(!finiteArray([center.x,center.y,center.z,half.x,half.y,half.z]))return null;
  envelopes.push({index,center,half});
 }
 if(!envelopes.length)return null;
 return {boneNames:bones.map(b=>b.name),links,envelopes,maxWeightError,vertexCount};
}

export function makeStudentSkinBoundsUpdater(T,prepared,avatarRoot){
 if(!prepared)return null;
 const {bones,meshes}=collect(avatarRoot),{boneNames,links,envelopes,maxWeightError}=prepared;
 if(bones.length!==boneNames.length||meshes.length!==links.length||bones.some((b,i)=>b.name!==boneNames[i]))return null;
 for(let i=0;i<meshes.length;i++){
  const m=meshes[i],link=links[i];if(m.geometry!==link.geometry||m.bindMode!==T.AttachedBindMode||
    !m.bindMatrix.equals(link.bind)||m.skeleton?.bones?.length!==link.ord.length||
    link.ord.some((n,k)=>m.skeleton.bones[k]!==bones[n]))return null;
 }
 const world=new T.Box3(),local=new T.Box3(),sphere=new T.Sphere(),inverse=new T.Matrix4();
 let valid=false;
 const disable=()=>{for(const m of meshes)m.frustumCulled=false;valid=false;return false;};
 // Called after renderer's scene world-matrix update. We use the same world
 // matrices and skin bind semantics as Three's actual skinning path.
 function update(){
  let minX=Infinity,minY=Infinity,minZ=Infinity,maxX=-Infinity,maxY=-Infinity,maxZ=-Infinity;
  for(const {index,center:c,half:h} of envelopes){
   const matrix=bones[index].matrixWorld;if(!affine(matrix))return disable();const m=matrix.elements;
   // Exact affine image AABB of a local axis-aligned box: |linear|*extents.
   const x=m[0]*c.x+m[4]*c.y+m[8]*c.z+m[12],y=m[1]*c.x+m[5]*c.y+m[9]*c.z+m[13],z=m[2]*c.x+m[6]*c.y+m[10]*c.z+m[14];
   const ex=Math.abs(m[0])*h.x+Math.abs(m[4])*h.y+Math.abs(m[8])*h.z,
    ey=Math.abs(m[1])*h.x+Math.abs(m[5])*h.y+Math.abs(m[9])*h.z,
    ez=Math.abs(m[2])*h.x+Math.abs(m[6])*h.y+Math.abs(m[10])*h.z;
   minX=Math.min(minX,x-ex);minY=Math.min(minY,y-ey);minZ=Math.min(minZ,z-ez);
   maxX=Math.max(maxX,x+ex);maxY=Math.max(maxY,y+ey);maxZ=Math.max(maxZ,z+ez);
  }
  if(!finiteArray([minX,minY,minZ,maxX,maxY,maxZ]))return disable();
  // Normalized weights can differ by float roundoff. Include its bound in
  // world coordinates plus a small world-space numerical guard.
  const magnitude=Math.max(1,Math.abs(minX),Math.abs(minY),Math.abs(minZ),Math.abs(maxX),Math.abs(maxY),Math.abs(maxZ));
  const pad=.015+2*magnitude*(maxWeightError+2e-6);
  world.min.set(minX-pad,minY-pad,minZ-pad);world.max.set(maxX+pad,maxY+pad,maxZ+pad);
  world.getBoundingSphere(sphere);
  for(const m of meshes){
   const matrix=m.matrixWorld,scale=matrix.getMaxScaleOnAxis();
   if(!affine(matrix)||!(scale>1e-12)||Math.abs(matrix.determinant())<1e-20)return disable();
   inverse.copy(matrix).invert();
   // True local enclosing sphere plus explicit renderer world-sphere guard
   // protects even nonuniform frames; renderer handles every camera separately.
   local.copy(world).applyMatrix4(inverse);
   if(!m.boundingSphere)m.boundingSphere=new T.Sphere();
   local.getBoundingSphere(m.boundingSphere);
   m.boundingSphere.radius=Math.max(m.boundingSphere.radius,sphere.radius/scale)+1e-5;
   if(!finiteArray([m.boundingSphere.center.x,m.boundingSphere.center.y,m.boundingSphere.center.z,m.boundingSphere.radius]))return disable();
  }
  for(const m of meshes)m.frustumCulled=true;
  valid=true;return true;
 }
 return {update,disable,get valid(){return valid;},meshCount:meshes.length,vertexCount:prepared.vertexCount};
}
