import {BoxGeometry, CanvasTexture, Color, DynamicDrawUsage, Group, InstancedMesh,
 Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, PlaneGeometry, SRGBColorSpace} from 'three';

// A station's local +x is arrival-right. The open face looks towards the arrival.
export function station(ctx,key,right=0,forward=0){
 const g=new Group(),center=ctx.point(key,right,forward);
 const facing=ctx.point(key,right,forward+1).sub(center);
 g.position.copy(center);g.rotation.y=Math.atan2(-facing.x,-facing.z);
 ctx.world.add(g);return g;
}
export function solid(parent,geometry,material,x=0,y=0,z=0){
 const mesh=new Mesh(geometry,material);
 mesh.position.set(x,y,z);parent.add(mesh);
 return mesh;
}
export function block(parent,color,x,y,z,w,h,d,unlit=false){
 const mat=unlit?new MeshBasicMaterial({color,toneMapped:false}):
  new MeshStandardMaterial({color,roughness:.65});
 return solid(parent,new BoxGeometry(w,h,d),mat,x,y,z);
}
export function sign(parent,x,y,z,w,h,paint,width=512){
 const canvas=document.createElement('canvas');
 canvas.width=width;canvas.height=Math.round(width*h/w);
 const ctx=canvas.getContext('2d');
 const texture=new CanvasTexture(canvas);
 texture.colorSpace=SRGBColorSpace;
 const mat=new MeshBasicMaterial({map:texture,toneMapped:false});
 const mesh=solid(parent,new PlaneGeometry(w,h),mat,x,y,z);
 const update=fn=>{fn(ctx,canvas.width,canvas.height);texture.needsUpdate=true;};
 update(paint);
 return Object.assign(mesh,{paint:update});
}
export function label(text,bg='#163055',fg='#f0f8ff'){
 return (c,w,h)=>{
  c.fillStyle=bg;c.fillRect(0,0,w,h);
  c.fillStyle=fg;c.font='bold '+Math.floor(h*.54)+'px system-ui';
  c.textAlign='center';c.textBaseline='middle';c.fillText(text,w/2,h*.47,w*.92);
 };
}
export function discard(g){
 g.removeFromParent();
 const all=new Set();
 g.traverse(o=>{
  if(o.geometry)all.add(o.geometry);
  if(o.isInstancedMesh)all.add(o);
  if(o.material){
   all.add(o.material);
   if(o.material.map?.isCanvasTexture)all.add(o.material.map);
  }
 });
 for(const asset of all)asset.dispose();
}

// Pool accessories apart from the animated joints; no duplication of rig draw calls.
export function batch(parent,geometry,limit,unlit=false){
 const color=new Color(),pose=new Object3D();
 const mat=unlit?new MeshBasicMaterial({toneMapped:false}):new MeshStandardMaterial();
 const mesh=new InstancedMesh(geometry,mat,limit);parent.add(mesh);
 mesh.count=0;mesh.frustumCulled=false;
 mesh.instanceMatrix.setUsage(DynamicDrawUsage);
 return {
  mesh,clear(){mesh.count=0;},
  put(x,y,z,c,w=1,h=1,d=1,tilt=0,yaw=0){
   if(mesh.count===limit)return;
   pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.set(0,yaw,tilt);pose.updateMatrix();
   mesh.setMatrixAt(mesh.count,pose.matrix);mesh.setColorAt(mesh.count++,color.set(c));
  },
  flush(){
   mesh.visible=mesh.count>0;
   if(mesh.visible)mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true;
  }
 };
}
export const near=(a,b,r)=>Math.abs(a.y-b.y)<3&&(a.x-b.x)**2+(a.z-b.z)**2<r*r;
