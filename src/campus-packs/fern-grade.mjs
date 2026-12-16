import {campusProfile} from '../campus-height.mjs';

// This approach is a fitted game-space shelter, not the guesthouse. The
// long sloping aisle and both planting beds sit on the existing hill; no new
// platform, terrain flattening or upper floor. Post bays follow the spine
// rather than lifting the two roof halves independently on a cross slope.
export function fernGrade(T,a,b){
 const floor=(u,v)=>campusProfile(...b.point(u,v));
 const W=18.55,D=5.76,base=.037,depth=.104;
 const [x,z]=b.point(0,0);
 // Keep the same BoxGeometry footprint for the seeded planting pass. Use a
 // private geometry: never write into the box shared by other districts.
 const mesh=a.box(x,base,z,W,depth,D,a.mat('Infill slab','#8b9181'),.771);
 if(!mesh?.isMesh)return false;
 const geometry=new T.BoxGeometry(),pos=[],uv=[],rgb=[],idx=[];
 const span=(lo,hi,n=1)=>Array.from({length:n+1},(_,i)=>lo+(hi-lo)*i/n);
 function prism(xs,z0,z1,bottom,top,hex,nz=1){
  const nx=xs.length-1,box=nx===1&&nz===1?geometry:new T.BoxGeometry(1,1,1,nx,1,nz);
  const p=box.attributes.position,t=box.attributes.uv,color=new T.Color(hex),start=pos.length/3;
  for(let i=0;i<p.count;i++){
   const u=xs[Math.round((p.getX(i)+.5)*nx)],v=z0+(p.getZ(i)+.5)*(z1-z0);
   const y=(p.getY(i)>0?top:bottom)(u,v);
   pos.push(u/W,(y-base)/depth,v/D);
   uv.push(t.getX(i),t.getY(i));rgb.push(color.r,color.g,color.b);
  }
  for(const i of box.index.array)idx.push(start+i);
 }
 const level=lift=>(u,v)=>floor(u,v)+lift;
 prism(span(-W/2,W/2,36),-D/2,D/2,level(-.117),level(.035),'#8b9181',10);
 const posts=Array.from({length:7},(_,i)=>(i-3)*2.95);
 const stations=[-9.475,...posts,9.475],ridge=stations.map(u=>floor(u,0)+3.59);
 const canopy=(u,v)=>{
  let i=1;while(i<stations.length-1&&u>stations[i])i++;
  return ridge[i-1]+(ridge[i]-ridge[i-1])*(u-stations[i-1])/(stations[i]-stations[i-1])-.18*Math.abs(v);
 };
 const below=h=>(u,v)=>canopy(u,v)-h;
 for(const side of [-1,1]){
  const mid=1.74*side,eave=2.33*side,L=Math.min(0,2.77*side),R=Math.max(0,2.77*side);
  prism(span(-9.35,9.35,31),mid-.455,mid+.455,level(-.075),level(.805),'#7b6758',2);
  prism(stations,L,R,below(.088),below(0),'#627976');
  for(const u of posts){
   prism([u-.041,u+.041],eave-.041,eave+.041,level(-.018),below(.166),'#334951');
   prism([u-.042,u+.042],L,R,below(.223),below(.069),'#788889');
  }
 }
 const board=canopy(0,2.77)-.323;
 prism([-1.72,1.72],2.645,2.787,()=>board-.274,()=>board+.274,'#334951');
 b.word('FERNHOUSE  /  WALK',0,board-floor(0,2.792),2.792,3.34,.487);
 geometry.clearGroups();
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 geometry.deleteAttribute('normal');geometry.setIndex(idx);
 geometry.computeVertexNormals();geometry.computeBoundingBox();geometry.computeBoundingSphere();
 mesh.geometry=geometry;mesh.name='Fern House · fitted walk and shelter';
 mesh.material=mesh.material.clone();mesh.material.color.setHex(0xffffff);mesh.material.vertexColors=true;
 mesh.castShadow=true;mesh.userData.leaveUnchanged=true;
 return true;
}
