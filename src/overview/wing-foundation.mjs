// Exact minimum of the displayed ground triangles under a closed wing.
// Intersect the terrain triangles with the fixed, possibly rotated footprint;
// the minimum is one of the vertices of those clipped convex polygons.
// Do not use DEM at the centre or alter the already registered building datum.
export function wingTerrainMin(terrain,wing){
 const g=terrain?.geometry,p=g?.attributes?.position,grid=g?.parameters;
 if(!p||!grid)return null;
 const {width,height,widthSegments:nx,heightSegments:nz}=grid;
 if(!nx||!nz||!(wing.w>0)||!(wing.d>0))return null;
 const dx=width/nx,dz=height/nz,x0=p.getX(0),z0=p.getZ(0);
 const c=Math.cos(wing.yaw??0),s=Math.sin(wing.yaw??0),a=wing.w/2,b=wing.d/2;
 const xr=Math.abs(c)*a+Math.abs(s)*b,zr=Math.abs(s)*a+Math.abs(c)*b;
 const i0=Math.max(0,Math.floor((wing.x-xr-x0)/dx)),i1=Math.min(nx-1,Math.floor((wing.x+xr-x0)/dx));
 const j0=Math.max(0,Math.floor((wing.z-zr-z0)/dz)),j1=Math.min(nz-1,Math.floor((wing.z+zr-z0)/dz));
 function vertex(k){const x=p.getX(k)-wing.x,z=p.getZ(k)-wing.z;return [x*c-z*s,x*s+z*c,p.getY(k)];}
 function clip(poly,axis,sign,lim){
  const out=[];
  for(let i=0;i<poly.length;i++){
   const u=poly[i],v=poly[(i+1)%poly.length],f=lim-sign*u[axis],h=lim-sign*v[axis];
   if(f>=-1e-7)out.push(u);
   if((f>0&&h<0)||(f<0&&h>0)){
    const t=f/(f-h);out.push(u.map((q,j)=>q+(v[j]-q)*t));
   }
  }
  return out;
 }
 let low=Infinity;
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
  const k=j*(nx+1)+i,v00=vertex(k),v10=vertex(k+1),v01=vertex(k+nx+1),v11=vertex(k+nx+2);
  for(let poly of [[v00,v10,v01],[v10,v11,v01]]){
   for(const [axis,sign,lim] of [[0,1,a],[0,-1,a],[1,1,b],[1,-1,b]]){poly=clip(poly,axis,sign,lim);if(!poly.length)break;}
   for(const v of poly)low=Math.min(low,v[2]);
  }
 }
 return Number.isFinite(low)?low:null;
}
// Return a single retaining plinth beneath the already-closed box, only
// when the previous shell fails to contact the visible terrain. Roof datum,
// external size, floor bands, paths and player collision are all unchanged.
export function wingFoundation(terrain,wing,base,existingDepth=3.2){
 const low=wingTerrainMin(terrain,wing);
 if(low===null||!Number.isFinite(base)||!(existingDepth>0))return null;
 const top=base-existingDepth+.04;
 if(top-.04<=low-.12)return null;
 const bottom=low-.16;
 return {bottom,top,y:(bottom+top)/2,height:top-bottom,previousAir:Math.max(0,base-existingDepth-low)};
}
