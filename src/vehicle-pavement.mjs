import {buildNow} from './build-stages.mjs';

// Spatially index rendered drivable triangles only. Never use a cabinet, a wheel,
// the under-car contact shadow, or a roof as a road. Scene-coordinate metres.
const CELL=2, CLIP=4, SUBDIV=CLIP/CELL, EPS=1e-6;
const firstBin=x=>Math.floor(x/CLIP)*SUBDIV;
const lastBin=x=>firstBin(x)+SUBDIV-1;

export function vehiclePavement(T, root, bounds) {
 return buildNow(vehiclePavementStages(T,root,bounds));
}

export function* vehiclePavementStages(T,root,bounds){
 const shadow=new T.Color(3356730), color=new T.Color(), box=new T.Box3();
 const meshes=[],extent=new T.Box3();
 let count=0;
 root?.traverse(o=>{
  if(!o.isMesh||o.isInstancedMesh||(!/^(?:asphalt|gate asphalt|Gate 1 terracotta setts)$/.test(o.material?.name??'')&&o.name!=='Gate 2 / grade-following interlocking apron'))return;
  const g=o.geometry,pos=g?.attributes?.position,idx=g?.index;if(!pos)return;
  g.boundingBox??g.computeBoundingBox();o.updateWorldMatrix(true,false);
  box.copy(g.boundingBox).applyMatrix4(o.matrixWorld);
  if(box.min.x>bounds.east||box.max.x<bounds.west||box.min.z>bounds.south||box.max.z<bounds.north)return;
  extent.union(box);meshes.push(o);
  count+=Math.ceil((idx?.count??pos.count)/3);
 });
 if(!count||bounds.west>bounds.east||bounds.north>bounds.south)return ()=>null;
 // The shuttle samples hundreds of tyre points per frame. Use numeric offsets
 // into one double-precision table, shared by every bin a triangle touches.
 const west=firstBin(Math.max(bounds.west,extent.min.x)),north=firstBin(Math.max(bounds.north,extent.min.z));
 const width=lastBin(Math.min(bounds.east,extent.max.x))-west+1;
 const height=lastBin(Math.min(bounds.south,extent.max.z))-north+1;
 const bins=new Array(width*height).fill(null),data=new Float64Array(count*10);
 const point=new T.Vector3();
 let cursor=0,scanned=0;
 for(const o of meshes){
  const {attributes:{position:pos,color:verts},index:idx}=o.geometry;
  for(let i=0;i<(idx?.count??pos.count);i+=3){
   // Let the normal startup scheduler paint between chunks of a large road
   // mesh. Only the completed index is ever exposed to cars and the bus.
   if((++scanned&1023)===0)yield;
   const ia=idx?idx.getX(i):i;
   if(verts){color.fromBufferAttribute(verts,ia);if(Math.abs(color.r-shadow.r)<1e-5&&Math.abs(color.g-shadow.g)<1e-5&&Math.abs(color.b-shadow.b)<1e-5)continue;}
   const {x,y,z}=point.fromBufferAttribute(pos,ia).applyMatrix4(o.matrixWorld);
   const {x:x1,y:y1,z:z1}=point.fromBufferAttribute(pos,idx?idx.getX(i+1):i+1).applyMatrix4(o.matrixWorld);
   const {x:x2,y:y2,z:z2}=point.fromBufferAttribute(pos,idx?idx.getX(i+2):i+2).applyMatrix4(o.matrixWorld);
   const left=Math.min(x,x1,x2),right=Math.max(x,x1,x2),top=Math.min(z,z1,z2),bottom=Math.max(z,z1,z2);
   const lo=Math.max(bounds.west,left),hi=Math.min(bounds.east,right),n=Math.max(bounds.north,top),s=Math.min(bounds.south,bottom);
   if(lo>hi||n>s)continue;
   const a=x1-x,b=z1-z,c=x2-x,d=z2-z,det=a*d-b*c;if(Math.abs(det)<1e-8)continue;
   const t=cursor;
   // Record the XZ origin, both projected edges, determinant and height plane.
   data[t]=x;data[t+1]=z;data[t+2]=a;data[t+3]=b;data[t+4]=c;data[t+5]=d;
   data[t+6]=det;data[t+7]=y;data[t+8]=y1-y;data[t+9]=y2-y;
   cursor+=10;
   // Retain the old 4 m clip at the outside. Within it, two barycentric
   // weights can be slightly negative, so pad both axes across new seams.
   const padX=3*EPS*Math.max(1,right-left),padZ=3*EPS*Math.max(1,bottom-top);
   const minX=Math.max(firstBin(lo),Math.floor((left-padX)/CELL))-west;
   const maxX=Math.min(lastBin(hi),Math.floor((right+padX)/CELL))-west;
   const minZ=Math.max(firstBin(n),Math.floor((top-padZ)/CELL))-north;
   const maxZ=Math.min(lastBin(s),Math.floor((bottom+padZ)/CELL))-north;
   for(let iz=minZ;iz<=maxZ;iz++)for(let ix=minX;ix<=maxX;ix++){
    (bins[iz*width+ix]??=[]).push(t);
   }
  }
 }
 return (x,z,ref)=>{
  const ix=Math.floor(x/CELL)-west,iz=Math.floor(z/CELL)-north;
  if(ix<0||ix>=width||iz<0||iz>=height)return null;
  const list=bins[iz*width+ix];if(!list)return null;
  let best=-Infinity;
  for(let i=0;i<list.length;i++){
   const t=list[i],X=x-data[t],Z=z-data[t+1];
   const u=(X*data[t+5]-Z*data[t+4])/data[t+6],v=(Z*data[t+2]-X*data[t+3])/data[t+6];
   if(u < -EPS||v < -EPS||u+v>1+EPS)continue;
   const y=data[t+7]+u*data[t+8]+v*data[t+9];if(Math.abs(y-ref)<.55)best=Math.max(best,y);
  }
  return best===-Infinity?null:best;
 };
}
