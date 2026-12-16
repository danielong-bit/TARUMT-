import {campusProfile as height} from './campus-height.mjs';

// The hall is solid. Its walls, roof and window rows must share one level,
// even where the four edges sit far apart in the campus terrain. Only the
// small drainage apron follows the hill. Never flatten an adjacent route.
export function seatHillsideBlock(T,a,{code,x,z,w,d,first,apron,concrete,curb}){
 const pieces=a.scene.children.slice(first);
 const anchor=[x,z], level=height(x,z);
 for(const child of pieces)child.userData.gradeAnchor=anchor;
 // Keep the original broad PlaneGeometry's extent for the seeded planting
 // footprints. Replace its two triangles with a narrow, downturned collar.
 const corners=[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]];
 // Preserve DK A's original outer edge at the end of the south approach.
 const steps=code==='DK A'?[-.053,.24,.51,.757,.98,1.2,1.2]:[-.053,.24,.51,.757,.757],rows=steps.length;
 const positions=[],uv=[],idx=[];
 let low=level;
 for(let side=0;side<4;side++){
  const [u,v]=corners[side],[du,dv]=corners[side+1],n=Math.ceil((side%2?d:w)/.54);
  for(let i=0;i<=n;i++){
   for(let j=0;j<rows;j++){
    const dx=(u+(du-u)*i/n)*(w/2+steps[j]),dz=(v+(dv-v)*i/n)*(d/2+steps[j]);
    const elev=height(x+dx,z+dz),k=positions.length/3;
    low=Math.min(elev,low);
    positions.push(dx/apron.scale.x,-dz/apron.scale.y,elev-(j===rows-1 ? .16 : 0));
    uv.push(.5+dx/apron.scale.x,.5-dz/apron.scale.y);
    if(i&&j)idx.push(k-rows-1,k-1,k-rows,k-rows,k-1,k);
   }
  }
 }
 const g=new T.PlaneGeometry(); // not the shared plane
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.deleteAttribute('normal');g.setIndex(idx);g.computeVertexNormals();
 g.computeBoundingBox();g.computeBoundingSphere();
 apron.geometry=g;apron.userData.leaveUnchanged=true;
 // Extend below the lowest exposed edge. Offset the retaining skirt slightly
 // from the brick to avoid coplanar fragments. No new colliders or floors.
 const bottom=low-level-.19,top=.24;
 const slab=a.box(x,(bottom+top)/2,z,w+.036,top-bottom,d+.036,concrete);
 slab.name='Hillside footing · '+code;slab.userData.gradeAnchor=anchor;
 for(let y=.21;y>bottom+.17;y-=.825){
  const course=a.box(x,y,z,w+.065,.041,d+.065,curb);
  course.userData.gradeAnchor=anchor;
 }
}

// Omit a bay if its low sill would be cut by a rising bank. The original
// pseudo-random compressor draw is still consumed by the caller.
export function clearWindowBay(x,z,f,side,d,sill){
 const line=z+side*(d/2+.125);
 return height(x,z)+sill>.13+Math.max(...[-1.1,0,1.1].map(t=>height(x+f+t,line)));
}
