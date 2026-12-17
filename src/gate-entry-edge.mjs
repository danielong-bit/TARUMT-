import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {gateAngle,gatePoint} from './gate-alignment.mjs';

// Keep the modern Gate 1 landscaped noses inside the existing hedge
// footprints. The rounded returns reproduce the visible material transition,
// not a survey of the old wall, flagpoles or gate location.
export function buildGateEntryEdges(T,a,gx,gz){
 const unit=new T.BoxGeometry(), obj=new T.Object3D(), rgb=new T.Color();
 const kerb=new T.MeshStandardMaterial({name:'Gate 1 verge / painted kerb',vertexColors:true,roughness:.89});
 const bed=new T.MeshStandardMaterial({name:'Gate 1 verge / planted edge',vertexColors:true,roughness:.96});
 for(const side of [-1,1]){
  const anchor=gatePoint(gx+side*15.62,gz+6.02,a.withCampusAxes?gateAngle:0,[gx,gz]);
  const units=[], beds=[];
  function part(x,y,z,w,h,d,color,yaw=0,parts=units){
   const g=unit.clone();obj.position.set(side*x,y,z);obj.scale.set(w,h,d);obj.rotation.y=side*yaw;
   obj.updateMatrix();g.applyMatrix4(obj.matrix);rgb.set(color);
   const c=new Float32Array(g.attributes.position.count*3);
   for(let j=0;j<c.length;j+=3)rgb.toArray(c,j);
   g.setAttribute('color',new T.BufferAttribute(c,3));parts.push(g);
  }
  // Open along both lanes; endpoints disappear into the planted hedge.
  const pts=[[13.83,5.22],[13.83,6.02],[13.83,6.82],[13.83,7.62],[13.91,8.38],
   [14.11,9.04],[14.52,9.52],[15.11,9.72],[15.83,9.72],[16.55,9.72],[17.29,9.72]];
  for(let i=1;i<pts.length;i++){
   const [x,z]=pts[i-1],[X,Z]=pts[i],d=Math.hypot(X-x,Z-z),yaw=Math.atan2(X-x,Z-z),w=.18;
   part((x+X)/2,.197,(z+Z)/2,w,.234,d-.010,i%2?'#dfd9c8':'#414547',yaw);
   part((x+X)/2,.311,(z+Z)/2,w-.029,.017,d-.018,i%2?'#e7dfcb':'#4e5050',yaw);
   // Narrow soil/concrete lip between original shrubs and curb, mainly
   // visible in the near lane. Do not add a plate into the footway.
   part((x+X)/2+Math.cos(yaw)*.162,.231,(z+Z)/2-Math.sin(yaw)*.162,.16,.06,d-.023,i%2?'#746d57':'#6d6754',yaw,beds);
  }
  for(const [parts,m,label] of [[units,kerb,'painted kerb'],[beds,bed,'planting lip']]){
   const geo=mergeGeometries(parts);for(const q of parts)q.dispose();
   const q=new T.Mesh(geo,m);q.position.set(gx,0,gz);q.name='Gate 1 / '+(side===-1?'left':'right')+' entrance island '+label;
   q.userData.gradeAnchor=anchor;q.receiveShadow=true;a.scene.add(q);
  }
 }
 unit.dispose();
}
