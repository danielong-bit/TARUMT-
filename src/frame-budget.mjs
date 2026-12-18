// Keep the game's light, shadow and cloud presets intact when the GPU is busy.
// Change drawing-buffer size in infrequent steps, never the CSS size or camera.
export function baseRatio(width,height,dpr,lite,native=false){
 const ratio=Math.min(dpr,native?2:lite?1.05:1.65);
 if(native)return ratio;
 const budget=lite?1400000:2560*1440;
 return Math.min(ratio,Math.max(.55,Math.sqrt(budget/Math.max(1,width*height))));
}
export function frameBudget(){
 const levels=[1,.90,.80,.71];
 let level=0,slow=0,fast=0,settle=36;
 function reset(){slow=fast=0;settle=36;}
 return {
  reset,get scale(){return levels[level];},
  sample(ms){
   if(!(ms>0)||ms>500){reset();return false;}
   if(settle>0){settle--;return false;}
   slow=ms>22?slow+1:Math.max(0,slow-2);
   fast=ms<18.4?fast+1:Math.max(0,fast-6);
   if(slow>=28&&level<levels.length-1)level++;
   else if(fast>=165&&level>0)level--;
   else return false;
   reset();settle=70;
   return true;
  }
 };
}

// Same indexed triangles, UVs, normals and colours as the graded terrain.
// Small index buffers share the vertex attributes. Keep boundary triangles
// whole and bound them using all three vertices, including cuts and ramps.
export function tileTerrain(T,scene,size=120){
 const src=scene.getObjectByName('V7 · terrain mesh');
 const g=src?.geometry;
 if(!g?.index||!src.parent)return 0;
 const p=g.attributes.position,idx=g.index.array,bins=new Map(),v=new T.Vector3();
 for(let i=0;i<idx.length;i+=3){
  const a=idx[i],b=idx[i+1],c=idx[i+2];
  const x=Math.round((p.getX(a)+p.getX(b)+p.getX(c))/(size*3));
  const z=Math.round((p.getZ(a)+p.getZ(b)+p.getZ(c))/(size*3));
  const key=x+','+z;
  if(!bins.has(key))bins.set(key,{index:[],box:new T.Box3()});
  const chunk=bins.get(key);
  chunk.index.push(a,b,c);
  for(let j=i;j<i+3;j++)chunk.box.expandByPoint(v.fromBufferAttribute(p,idx[j]));
 }
 const group=new T.Group();
 group.name=src.name+' / tiles';
 group.position.copy(src.position);group.quaternion.copy(src.quaternion);group.scale.copy(src.scale);
 for(const [key,{index,box}] of bins){
  const tile=new T.BufferGeometry();
  for(const [name,attribute] of Object.entries(g.attributes))tile.setAttribute(name,attribute);
  tile.setIndex(index);tile.boundingBox=box;tile.boundingSphere=box.getBoundingSphere(new T.Sphere());
  const mesh=new T.Mesh(tile,src.material);mesh.name='Ground / '+key;
  mesh.receiveShadow=src.receiveShadow;mesh.castShadow=src.castShadow;group.add(mesh);
 }
 src.parent.add(group);src.removeFromParent();
 return bins.size;
}

// Terrain farther than 2.65 exponential fog lengths is effectively the fog
// colour. Test nearest point in the tile bounds, not the centre of the tile.
export function terrainRange(scene){
 const tiles=scene.getObjectByName('V7 · terrain mesh / tiles')?.children??[];
 let lastX=Infinity,lastZ=Infinity,lastRadius=-1;
 return (x,z,density)=>{
  const r=2.65/Math.max(.001,density);
  if(Math.abs(lastRadius-r)<3&&(x-lastX)**2+(z-lastZ)**2<9)return;
  lastX=x;lastZ=z;lastRadius=r;
  for(const tile of tiles){
   const box=tile.geometry.boundingBox;
   const dx=Math.max(box.min.x-x,0,x-box.max.x),dz=Math.max(box.min.z-z,0,z-box.max.z);
   tile.visible=dx*dx+dz*dz<(r+(tile.visible?12:0))**2;
  }
 };
}

// The water surface itself still animates every frame. When the camera and
// lighting hold still, reuse its last planar view for at most 90 ms.
export function cacheReflection(T,mirror,readState){
 const draw=mirror.onBeforeRender;
 let stamp=-Infinity,lastBlend,lastLight,lastGeometry;
 const eye=new T.Vector3(),rot=new T.Quaternion(),pos=new T.Vector3(),projection=new T.Matrix4();
 mirror.onBeforeRender=function(renderer,scene,camera,...rest){
  const {time,blend,light,force}=readState();
  if(!force&&time>=stamp&&time-stamp<.09&&Math.abs(lastBlend-blend)<.004&&
    lastLight===light&&lastGeometry===mirror.geometry&&pos.equals(mirror.position)&&
    eye.distanceToSquared(camera.position)<.000004&&Math.abs(rot.dot(camera.quaternion))>.9999999&&
    projection.equals(camera.projectionMatrix))return;
  draw.call(this,renderer,scene,camera,...rest);
  eye.copy(camera.position);rot.copy(camera.quaternion);pos.copy(mirror.position);
  projection.copy(camera.projectionMatrix);lastGeometry=mirror.geometry;
  stamp=time;lastBlend=blend;lastLight=light;
 };
}
