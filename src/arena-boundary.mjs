import {campusProfile} from './campus-height.mjs';
import {gateLocal as gate} from './campus-packs/campus-road-plan.mjs';
import {walkingFence} from './arena-frontage-plan.mjs';

const ivory=0xe8e4da,cap=0xf5f1e5,steel=0x3e4c54,base=0xb9b7aa,slate=0x374249;

// One instanced draw for coping, rails, piers, the low hedge and kerb.
// gradeStages lifts instances to their XZ pin. Slope long parts between the
// two actual post bases so adjoining rails cannot open up over the bend.
export function buildArenaBoundary(T,a,bend){
 const parts=[],dummy=new T.Object3D(),color=new T.Color();
 const grade=a.highRelief?campusProfile:()=>0;
 function piece([x,z],y,w,h,d,tint,yaw,roll=0){
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,yaw,roll,'YXZ');
  dummy.updateMatrix();parts.push([dummy.matrix.clone(),tint]);
 }
 function pier(p,yaw){
  piece(p,.884,.276,2.01,.285,ivory,yaw);
  piece(p,.177,.327,.372,.328,base,yaw);
  piece(p,1.865,.386,.092,.381,cap,yaw);
  piece(p,1.935,.31,.052,.309,ivory,yaw);
 }
 for (const run of walkingFence(bend)){
  for(let i=1;i<run.length;i++){
   const [x,z]=run[i-1],[X,Z]=run[i],dx=X-x,dz=Z-z;
   const length=Math.hypot(dx,dz),yaw=Math.atan2(-dz,dx);
   const n=Math.max(1,Math.round(length/2.53)),step=length/n;
   for(let j=0;j<n;j++){
    const point=(t,off=0)=>[x+dx*(j+t)/n+dz/length*off,z+dz*(j+t)/n-dx/length*off];
    const p=point(0),q=point(1),middle=point(.5);
    const y=grade(...p),Y=grade(...q),lift=(y+Y)/2-grade(...middle);
    const span=Math.hypot(step,Y-y),angle=Math.atan2(Y-y,step);
    if(j===0&&i===1)pier(p,yaw);
    pier(q,yaw);
    piece(middle,lift+.127,span+.015,.52,.186,base,yaw,angle);
    piece(middle,lift+.395,span,.067,.223,ivory,yaw,angle);
    for(const h of [.508,1.527,1.62])piece(middle,lift+h,span,.043,.048,steel,yaw,angle);
    const bars=Math.ceil((step-.26)/.181);
    for(let b=0;b<bars;b++){
     const t=.13/step+(1-.26/step)*(b+.5)/bars,pt=point(t);
     piece(pt,1.073+(y+(Y-y)*t-grade(...pt)),.029,1.19,.035,steel,yaw);
    }
    // A continuous, solid curb with explicit cuts at pedestrian openings.
    a.block(...middle,step+.05,.282,yaw,{minY:-.22,maxY:1.98});
    if(i===1&&!j)a.block(...p,.277,.285,yaw,{minY:-.22,maxY:1.98});
    if(i===run.length-1&&j===n-1)a.block(...q,.277,.285,yaw,{minY:-.22,maxY:1.98});
    const blocks=Math.max(2,Math.round(step/.69));
    for(let b=0;b<blocks;b++){
     const t=(b+.5)/blocks;
     if(middle[0]<30){
      piece(point(t,.332),.071,step/blocks-.006,.20,.156,(b+j*blocks)%2?slate:ivory,yaw,angle);
      piece(point(t,.21),.275,step/blocks+.01,.28+.071*Math.cos(b+j),.216,b%2?0x627539:0x70843e,yaw,angle);
     }
    }
   }
  }
 }
 // Face incoming traffic from the end of the island, outside the lane.
 const sign=gate(13.56,7.02),yaw=.559-1.24;
 // Low reflective barrier across the island tip, clear of the one-way lane.
 for(const [u,v] of [[14.42,7.01],[18.82,7.07],[20.12,7.07]]){
  const foot=gate(u,v);
  piece(foot,.55,.086,1.1,.086,slate,.559);
  piece(foot,.12,.19,.17,.19,steel,.559);
  for(const y of [.4,.84])piece(foot,y,.091,.21,.091,cap,.559);
  a.block(...foot,.1,.1,0,{minY:0,maxY:1.1});
 }
 const red=0xd53632;
 piece(gate(13.53,7.02),.25,1.2,.27,.45,red,.559);
 piece(gate(13.53,7.02),.49,1.15,.31,.29,red,.559);
 for(const u of [13.16,13.9])piece(gate(u,7.17),.5,.16,.16,.016,cap,.559);
 a.block(...gate(13.53,7.02),1.2,.46,.559,{minY:0,maxY:2.41});
 for(let i=0;i<8;i++)piece(gate(17.65+i*.701,7.33),.136,.693,.16,.16,i%2?slate:ivory,.559);
 piece(sign,.865,.07,1.76,.07,steel,yaw);
 for(const y of [.34,.72,1.1])piece(sign,y,.079,.182,.079,cap,yaw);
 const disc=new T.Mesh(new T.CylinderGeometry(.435,.435,.061,32),new T.MeshStandardMaterial({color:0xc63432,roughness:.7}));
 disc.name='Arena exterior / no entry';disc.position.set(sign[0],1.967,sign[1]);
 disc.rotation.set(Math.PI/2,yaw,0,'YXZ');a.scene.add(disc);
 piece([sign[0]+.035*Math.sin(yaw),sign[1]+.035*Math.cos(yaw)],1.967,.65,.137,.013,cap,yaw);
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.81}),parts.length);
 mesh.name='Arena exterior / pagar and kerb';
 parts.forEach(([matrix,tint],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color.set(tint));});
 mesh.computeBoundingSphere();mesh.castShadow=!a.lite;mesh.receiveShadow=true;a.scene.add(mesh);
}
