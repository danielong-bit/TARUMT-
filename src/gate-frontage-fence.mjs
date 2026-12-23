// Street-facing west boundary shown in the supplied Gate 1 photograph.
// Positions fit the existing road/footway in game units; not surveyed endpoints.
import {gateAngle,gatePoint} from './gate-alignment.mjs';
const crestUrl=new URL('./assets/gate-fence-crest.webp',import.meta.url).href;
export const FENCE_RUNS=[[-46,-20.75],[-17.65,-14.8]];
export const fenceV=u=>13.38-.045*u;
export const fencePanelPlan=()=>FENCE_RUNS.flatMap(([lo,hi])=>{
 const n=Math.ceil((hi-lo)/2.62),length=(hi-lo)/n;
 return Array.from({length:n},(_,i)=>[lo+i*length,lo+(i+1)*length]);
});
function blockBatch(T,material,shapes){
 const geom=new T.BoxGeometry(),mesh=new T.InstancedMesh(geom,material,shapes.length),o=new T.Object3D();
 shapes.forEach(([x,y,z,w,h,d,yaw],i)=>{o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=yaw;o.updateMatrix();mesh.setMatrixAt(i,o.matrix);});
 mesh.userData.instanceGradePads=shapes.map(q=>q[7]);
 mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.castShadow=true;mesh.receiveShadow=true;return mesh;
}
export function buildGateFrontageFence(T,a,gx,gz){
 const anchor=u=>gatePoint(gx+u,gz+fenceV(u),a.withCampusAxes?gateAngle:0,[gx,gz]),yaw=Math.atan(.045);
 const paint=new T.MeshStandardMaterial({name:'Gate frontage / ivory masonry',color:0xdcdcd4,roughness:.92});
 const cap=new T.MeshStandardMaterial({name:'Gate frontage / coping',color:0xebebe3,roughness:.81});
 const steel=new T.MeshStandardMaterial({name:'Gate frontage / pale painted bars',color:0xd8d9d3,metalness:.13,roughness:.56});
 const batches=new Map([[paint,[]],[cap,[]],[steel,[]]]);
 const queue=(u,material,shapes)=>{const cos=Math.cos(yaw),sin=Math.sin(yaw),pad=anchor(u),bin=batches.get(material);for(const [x,y,z,w,h,d] of shapes)bin.push([gx+u+x*cos+z*sin,y,gz+fenceV(u)-x*sin+z*cos,w,h,d,yaw,pad]);};
 const panels=fencePanelPlan(),posts=[...new Set(panels.flat().map(u=>+u.toFixed(6)))].sort((a,b)=>a-b);
 const place=(u,host,label)=>{
  const g=new T.Group();g.name=label;g.position.set(gx+u,0,gz+fenceV(u));g.rotation.y=yaw;g.userData.gradeAnchor=anchor(u);host.add(g);return g;
 };
 function coll(u,w,d){
  if(a.withCampusAxes){const [x,z]=anchor(u);a.withCampusAxes(api=>api.block(x,z,w,d,gateAngle+yaw));}
  else a.block(gx+u,gz+fenceV(u),w,d,yaw);
 }
 for(const u of posts){
  queue(u,paint,[[0,.86,0,.255,1.96,.285],[0,.055,0,.36,.36,.39]]);
  queue(u,cap,[[0,1.86,0,.36,.11,.39],[0,1.78,0,.31,.07,.34]]);
  coll(u,.31,.32);
 }
 const crest=typeof document!=='undefined'?new T.TextureLoader().load(crestUrl):null;
 if(crest)crest.colorSpace=T.SRGBColorSpace;
 const emblem=new T.MeshStandardMaterial({name:'Gate frontage / silver crest',map:crest,transparent:true,alphaTest:.12,color:0xffffff,roughness:.64,metalness:.12,side:T.DoubleSide});
 for(const [i,[lo,hi]] of panels.entries()){
  const u=(lo+hi)/2,L=(hi-lo)*Math.hypot(1,.045),inner=L-.28,g=place(u,a.scene,'Gate 1 / west boundary vertical iron panel');
  g.userData.fencePanel=[lo,hi];
  queue(u,paint,[[0,.025,0,L,.39,.21]]);
  queue(u,cap,[[0,.227,0,L,.025,.245]]);
  const shapes=[[0,.34,0,inner,.045,.058],[0,1.65,0,inner,.052,.062]];
  const n=Math.floor(inner/.152);
  for(let k=0;k<n;k++)shapes.push([(k+.5)*inner/n-inner/2,.99,0,.038,1.48,.041]);
  queue(u,steel,shapes);coll(u,L,.19);
  if(crest&&i===panels.length-4){
   const q=new T.Mesh(new T.PlaneGeometry(.44,.56),emblem);q.name='Gate 1 / fence crest based on existing TAR UMT artwork';
   q.position.set(0,1.035,.047);g.add(q);
  }
  // The photo shows promotional cloth. Reproduce its visual mass/color,
  // not an invented historical event or exact unreadable campaign text.
  if(typeof document!=='undefined'&&[2,3,4].includes(i)){
   const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256;const c=canvas.getContext('2d');
   c.fillStyle=['#d6d6ca','#e4e3dc','#ccdcd9'][i%3];c.fillRect(0,0,512,256);
   c.fillStyle=['#a84245','#667394','#547f90'][i%3];c.fillRect(0,0,512,82);c.fillRect(0,218,512,38);
   for(let j=0;j<5;j++){c.fillStyle=['#58796f','#7b7663','#c0a379','#6c728b','#a18b79'][j];c.fillRect(15+j*96,97,82,81);}
   c.fillStyle='#f4f2e9';c.font='bold 38px Arial';c.fillText('TAR UMT',20,54);c.fillStyle='#686b6a';
   for(let j=0;j<3;j++)c.fillRect(20,187+j*9,480-j*27,2);
   const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
   const cloth=new T.MeshStandardMaterial({map:tex,roughness:.94,side:T.DoubleSide}),b=place(u,a.present,'Gate 1 / illustrative campus cloth banner');
   const q=new T.Mesh(new T.PlaneGeometry(inner-.06,.93,8,4),cloth);q.position.set(0,.91,.071);
   const pos=q.geometry.attributes.position;for(let j=0;j<pos.count;j++)pos.setZ(j,.018*Math.sin(pos.getX(j)*8+pos.getY(j)*4));pos.needsUpdate=true;q.geometry.computeVertexNormals();b.add(q);
  }
 }
 for(const [material,shapes] of batches){const q=blockBatch(T,material,shapes);q.name='Gate 1 / west fence batched '+material.name;a.scene.add(q);}
 return {panels:panels.length,posts:posts.length,batches:batches.size};
}
