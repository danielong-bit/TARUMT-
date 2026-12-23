// QA only. Classify production triangle *tops* by the designed pre-grade levels,
// not random rays that might hit a shelter, cat, centerline or parked car.
// The local vertex height minus grade recovers its original datum to ~1e-5 m.
// Keep all candidate counts: centroids are triangle-weighted, not pavement area.
export function auditRoadFeet(root,grade,field,mover){
 const tags=[[.066,'carriageway'],[.055,'footway'],[.037,'paired-pavers'],[.112,'sidewalk'],[.121,'lower-kerb'],[.178,'kerb']],out={},n=s=>+s.toFixed(5);
 const details=[],point={},q=.00008,bucket=v=>{const found=tags.find(([y])=>Math.abs(y-v)<q);return found?found[1]:null};
 let meshes=0,allFaces=0,mixedHeightOrNonSurface=0;
 root.traverse(o=>{
  if(!o.isMesh||!/^Campus streets \/ [^:]+:[^:]+:0$/.test(o.name))return;
  const g=o.geometry,p=g.attributes.position,it=g.index,m=o.matrixWorld.elements,coords=[],kinds=[];
  meshes++;
  for(let i=0;i<p.count;i++){
   const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i);
   const x=m[0]*X+m[4]*Y+m[8]*Z+m[12],y=m[1]*X+m[5]*Y+m[9]*Z+m[13],z=m[2]*X+m[6]*Y+m[10]*Z+m[14];
   coords.push(x,y,z);kinds.push(bucket(y-grade(x,z)));
  }
  for(let i=0;i<(it?.count??p.count);i+=3){
   allFaces++;const aa=it?it.getX(i):i,bb=it?it.getX(i+1):i+1,cc=it?it.getX(i+2):i+2,kind=kinds[aa];
   if(!kind||kind!==kinds[bb]||kind!==kinds[cc]){mixedHeightOrNonSurface++;continue;}
   const a=3*aa,b=3*bb,c=3*cc;
   if(Math.abs((coords[b]-coords[a])*(coords[c+2]-coords[a+2])-(coords[b+2]-coords[a+2])*(coords[c]-coords[a]))<.00001)continue;
   const x=(coords[a]+coords[b]+coords[c])/3,y=(coords[a+1]+coords[b+1]+coords[c+1])/3,z=(coords[a+2]+coords[b+2]+coords[c+2])/3;
   const row=out[kind]??={total:0,noGroundOrOccupied:0,moverOnOtherFloor:0,compared:0,underBy3cm:0,overBy3cm:0,insideTolerance:0,maxAbs:0,meanSigned:0,beyond18cm:0,residuals:{}};row.total++;
   if(!mover.place(point,{x,z,id:'ground'})){row.noGroundOrOccupied++;continue;}
   mover.move(point,.00001,0);
   if(point.supportId!=='ground'){row.moverOnOtherFloor++;continue;}
   const dy=y-point.y;row.compared++;row.meanSigned+=dy;
   if(dy>.03)row.underBy3cm++;else if(dy<-.03)row.overBy3cm++;else row.insideTolerance++;
   if(Math.abs(dy)>.03){
    // A groundSkin is an actual indexed horizontal face, not a nominal grade.
    const local=field.at(x,z).find(s=>s.id==='ground'),theGrade=grade(x,z);
    const reason=local?.groundSkin?(dy<0?'sampled face below higher tagged pavement':'sampled face above a different tagged pavement')
     :Math.abs(point.y-theGrade)>.025?(dy<0?'below fitted walking datum':'above fitted walking datum')
     :(dy>0?'bare-ground feet below candidate surface':'bare-ground feet above candidate surface');
    const r=row.residuals[reason]??={count:0,maxAbs:0,example:null};r.count++;const owner=o.parent?.name||'primary campus road group';
    const corners=[a,b,c].map(start=>coords.slice(start,start+3).map(n));
    details.push({mesh:o.name,owner,triangle:i/3,surface:kind,center:[n(x),n(y),n(z)],playerY:n(point.y),profileY:n(theGrade),signedDY:n(dy),supportId:local?.id??null,supportTag:tags[(local?.groundSkin??0)-1]?.[1]??null,reason,vertices:corners});
    (r.owners??={})[owner]=(r.owners?.[owner]||0)+1;
    if(Math.abs(dy)>r.maxAbs){r.maxAbs=n(Math.abs(dy));r.example=[n(x),n(z)];}
   }
   if(Math.abs(dy)>.18)row.beyond18cm++;
   if(Math.abs(dy)>row.maxAbs){row.maxAbs=Math.abs(dy);row.worst={x:n(x),z:n(z),signed:n(dy)};}
  }
 });
 for(const row of Object.values(out)){row.meanSigned=n(row.meanSigned/Math.max(1,row.compared));row.maxAbs=n(row.maxAbs);}
 return {meshes,allFaces,mixedHeightOrNonSurface,rows:out,details};
}

// Independent geometry evidence at residual centroids. Check actual triangles at
// eye-avatar foot level, including the interlocking apron and the Rimba platform;
// a lower surface hidden by a real upper floor is not an air gap. Keep raw rows.
export function renderedContactProof(T,root,rows){
 root.updateMatrixWorld(true);
 const meshes=[],bb=new T.Box3();
 root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||o.name.includes('terrain mesh'))return;
  const g=o.geometry;if(!g?.attributes.position)return;g.boundingBox??g.computeBoundingBox();
  bb.copy(g.boundingBox).applyMatrix4(o.matrixWorld);
  meshes.push([o,bb.min.x,bb.max.x,bb.min.y,bb.max.y,bb.min.z,bb.max.z]);
 });
 const ray=new T.Raycaster(),dir=new T.Vector3(0,-1,0),v=new T.Vector3(),n=y=>+y.toFixed(5);
 return rows.map(row=>{
  const [x,y,z]=row.center,sole=row.playerY,hi=Math.max(sole,y)+.24,lo=Math.min(sole,y)-.12;
  ray.set(v.set(x,hi,z),dir);ray.near=0;ray.far=hi-lo;const hits=[];
  for(const [o,W,E,B,H,N,S] of meshes){
   if(x<W-.00001||x>E+.00001||z<N-.00001||z>S+.00001||B>hi||H<lo)continue;
   const res=ray.intersectObject(o,false);for(const h of res){
    if(Math.abs(h.face?.normal.y??0)<.35)continue;
    const mat=Array.isArray(o.material)?o.material[h.face.materialIndex]:o.material,delta=n(h.point.y-sole);
    hits.push({mesh:o.name,owner:o.parent?.name,material:mat?.name,triangle:h.faceIndex,y:n(h.point.y),signedDY:delta});
   }
  }
  const highestHit=hits.reduce((best,h)=>!best||h.y>best.y?h:best,null);
  return {...row,highestHit,nearbyHits:hits.sort((a,b)=>Math.abs(a.signedDY)-Math.abs(b.signedDY))};
 });
}
