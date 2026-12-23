// QA only: intersections with the indexed mesh actually drawn in the game. No
// profile sampling or idealized rectangles in the road/terrain comparison.
import {Box3,Vector3} from 'three';
export const DTAR_CAMERA={key:'dtar-bank-contact',x:23.45842,z:-32.12232,yaw:-Math.PI/2,pitch:-.14,supportId:'ground'};
export const DTAR_CENTER=[24.45842,-32.12232];
const keyTerrain=n=>n==='V7 · terrain mesh'||/^Ground \/ -?\d+,-?\d+$/.test(n);
export function auditDtarGrid(root,mover){
 const [cx,cz]=DTAR_CENTER, v=new Vector3(),bb=new Box3(),surfaces={terrain:[],road:[]}, meshes={terrain:0,road:0};
 root.updateMatrixWorld(true);
 root.traverse(o=>{
  if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh)return;
  const k=keyTerrain(o.name)?'terrain':/^Campus streets \/ [^:]+:[^:]+:0$/.test(o.name)?'road':null;
  if(!k)return;
  const g=o.geometry,p=g.attributes.position,idx=g.index;
  g.boundingBox??g.computeBoundingBox();bb.copy(g.boundingBox).applyMatrix4(o.matrixWorld);
  if(bb.max.x<cx-1||bb.min.x>cx+1||bb.max.z<cz-1||bb.min.z>cz+1)return;
  meshes[k]++;
  const cached=new Map(),w=i=>{let a=cached.get(i);if(!a){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);a=[v.x,v.y,v.z];cached.set(i,a);}return a;};
  for(let i=0;i<(idx?.count??p.count);i+=3){
   const a=w(idx?idx.getX(i):i),b=w(idx?idx.getX(i+1):i+1),c=w(idx?idx.getX(i+2):i+2);
   const minX=Math.min(a[0],b[0],c[0]),maxX=Math.max(a[0],b[0],c[0]),minZ=Math.min(a[2],b[2],c[2]),maxZ=Math.max(a[2],b[2],c[2]);
   if(maxX<cx-1||minX>cx+1||maxZ<cz-1||minZ>cz+1)continue;
   const u=b[0]-a[0],j=b[2]-a[2],s=c[0]-a[0],t=c[2]-a[2],det=u*t-j*s;
   if(det>=-1e-8)continue; // actual upward-facing top, not walls/soffits
   surfaces[k].push({x:a[0],y:a[1],z:a[2],u,j,s,t,inv:1/det,dy:b[1]-a[1],dw:c[1]-a[1],minX,maxX,minZ,maxZ,mesh:o.name,face:i/3});
  }
 });
 const hit=(kind,x,z)=>{
  let highest=null;
  for(const tr of surfaces[kind]){
   if(x<tr.minX-1e-6||x>tr.maxX+1e-6||z<tr.minZ-1e-6||z>tr.maxZ+1e-6)continue;
   const X=x-tr.x,Z=z-tr.z,a=(X*tr.t-Z*tr.s)*tr.inv,b=(tr.u*Z-tr.j*X)*tr.inv;
   if(a< -1e-6||b< -1e-6||a+b>1.000001)continue;
   const y=tr.y+a*tr.dy+b*tr.dw;if(!highest||y>highest.y)highest={y,mesh:tr.mesh,face:tr.face};
  }return highest;
 };
 const rows=[];
 for(let iz=-10;iz<=10;iz++)for(let ix=-10;ix<=10;ix++){
  const x=cx+ix/10,z=cz+iz/10,p={},placed=mover.place(p,{x,z,id:'ground'});
  if(placed)mover.move(p,.00001,0);
  const road=hit('road',x,z),terrain=hit('terrain',x,z),top=road&&terrain?Math.max(road.y,terrain.y):null;
  rows.push({x,z,roadY:road?.y??null,terrainY:terrain?.y??null,roadMesh:road?.mesh??null,roadFace:road?.face??null,terrainFace:terrain?.face??null,placed:!!placed,supportId:p.supportId??null,soleY:p.y??null,terrainMinusRoad:road&&terrain?terrain.y-road.y:null,topMinusSole:placed&&top!==null?top-p.y:null});
 }
 const paired=rows.filter(r=>r.terrainMinusRoad!==null),walk=paired.filter(r=>r.placed&&r.supportId==='ground');
 return {center:DTAR_CENTER,total:rows.length,spacing:.1,meshes,triangles:Object.fromEntries(Object.entries(surfaces).map(([k,a])=>[k,a.length])),paired:paired.length,moverComparisons:walk.length,occupied:rows.filter(r=>!r.placed).length,missingRoad:rows.filter(r=>r.roadY===null).length,missingTerrain:rows.filter(r=>r.terrainY===null).length,anyTerrainAboveRoad:paired.filter(r=>r.terrainMinusRoad>1e-6).length,terrainAboveRoadBy3cm:paired.filter(r=>r.terrainMinusRoad>.03).length,maxTerrainMinusRoad:paired.length?Math.max(...paired.map(r=>r.terrainMinusRoad)):null,soleTopOver3cm:walk.filter(r=>Math.abs(r.topMinusSole)>.03).length,maxAbsSoleTop:walk.length?Math.max(...walk.map(r=>Math.abs(r.topMinusSole))):null,rows};
}
