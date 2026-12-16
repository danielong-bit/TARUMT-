import {campusCompact} from './traces.mjs';
import {materialPrng} from './campus-materials.mjs';

const radians=Math.PI/180;
// Authored, deterministic planting and ordinary street furniture.
// The path spline, posts and collision are still owned by melati.mjs.
export function melatiStreetscape(T,a,band=null){
 const {scene,box,mat,block}=a;
 const rnd=materialPrng(61783);
 const soil=mat('walkway curb concrete','#9e9c8f');
 const dark=mat('street drain cover','#353d36'), cream=mat('depot wall plaster','#b6b5aa');
 const dorm=mat('slate blue louvre','#56646b'),roof=mat('slate roof charcoal','#616769'),tile=mat('terracotta roof','#95665d');
 const stripe=mat('street pale road paint','#c4c2a9'), grey=mat('support catchwater metal','#777d76');
 const lampMaterial=new T.MeshStandardMaterial({color:'#d6d7cc',roughness:.67});
 const pink=mat('depot masonry','#9a6d57'),verge=mat('campus grass verge','#687641');
 const trunk=new T.CylinderGeometry(.49,.64,1,9),crown=new T.IcosahedronGeometry(1,1);
 const hsv=['#3f542f','#59683b','#53663b','#607746','#445a3a','#889153'].map(c=>new T.Color(c));
 const g=new T.MeshStandardMaterial({color:0xffffff,roughness:.94});
 const bark=new T.MeshStandardMaterial({color:'#5b6150',roughness:.94});
 const grass=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const clumpRows=[],trunkRows=[],grassPos=[],grassCol=[];
 const set=(rows,pos,rot,sc,col)=>{rows.push({pos,rot,sc,col});};
 const o=new T.Object3D();
 const canopyGroups=new Map();
 function branch(x,y,z,xx,yy,zz,r,m){
  const p=new T.Vector3(x,y,z),q=new T.Vector3(xx,yy,zz),d=q.clone().sub(p);
  set(trunkRows,p.lerp(q,.5).toArray(),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize()),[r,d.length(),r]);
 }
 function blend(a,b,k){return a+(b-a)*k;}
 function tree(x,z,h,w){
  const T0=Math.round(x/32)+':'+Math.round(z/32);if(!canopyGroups.has(T0))canopyGroups.set(T0,[]);
  const spec=canopyGroups.get(T0),bow=(rnd()-.5)*h*.22;
  const center=[x+bow,h*.61,z];
  branch(x,0,z,...center,h*.051,bark);
  for(let k=0;k<6;k++){
   const th=(k+rnd()*.57)*Math.PI*.333,R=w*(.37+rnd()*.28),xx=center[0]+Math.cos(th)*R,zz=z+Math.sin(th)*R,yy=h*(.72+rnd()*.12);
   branch(...center,xx,yy,zz,h*(.015+rnd()*.012),bark);
   for(let j=0;j<13;j++){
    const th2=rnd()*Math.PI*2,rad=Math.sqrt(rnd())*w*.48, sx=(.22+rnd()*.14)*w,sy=(.105+rnd()*.116)*h;
    spec.push({pos:[xx+Math.cos(th2)*rad,yy+(rnd()-.26)*h*.22,zz+Math.sin(th2)*rad],rot:new T.Quaternion().setFromEuler(new T.Euler(rnd(),th2,rnd())),sc:[sx,sy,sx*(.76+rnd()*.42)],col:hsv[Math.floor(rnd()*hsv.length)]});
   }
  }
 }
 function blade(x,z,y,h,k){
  const th=rnd()*Math.PI*2,d=.014+rnd()*.024,l=.047+rnd()*.108;
  const dx=Math.cos(th)*d,dz=Math.sin(th)*d,bx=Math.sin(th)*l,bz=-Math.cos(th)*l;
  const A=[x-dx,y,z-dz],B=[x+dx,y,z+dz],C=[x+bx*.16+dx*.59,y+h*.57,z+bz*.16+dz*.59],D=[x+bx*.16-dx*.59,y+h*.57,z+bz*.16-dz*.59],E=[x+bx,y+h,z+bz];
  const c=hsv[k%hsv.length];
  for(const [P,t] of [[A,.52],[B,.56],[C,.75],[A,.52],[C,.75],[D,.72],[D,.72],[C,.75],[E,1]]){
   grassPos.push(...P);grassCol.push(c.r*t,c.g*t,c.b*t);
  }
 }
 const channels=[[6.10,.09,.14,soil],[6.28,.036,.31,dark],[12.72,.078,.20,soil]];
 if(band){
  band('grass verge',verge,3.78,4.42,u=>.175-.055*Math.abs(u-3.73),.19);
  for(const [v,h,w,m] of channels)band('channel '+v,m,v,w,h+.033,.11,{extension:.125});
 }
 function section({A,B,L,ang,ct,st,around,unit,index}){
  if(L<7)return;
  // Green verge follows the photographed order: walkway, grass, parked cars and road, rail.
  // Top surface rises gently at its outer edge without a step onto the walking slab.
  if(!band){
   const t=[];
   for(const [u,v,y] of [[0,1.57,.008],[1,1.57,.010],[1,3.73,.19],[0,3.73,.16],[1,5.99,.062],[0,5.99,.051]]){
    const [x,z]=around(u,v);t.push(x,y,z);
   }
   const vergeGeom=new T.BufferGeometry();
   vergeGeom.setAttribute('position',new T.Float32BufferAttribute(t,3));
   vergeGeom.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,.5,0,.5,1,1,0,1],2));
   vergeGeom.setIndex([0,1,2,0,2,3,3,2,4,3,4,5]);vergeGeom.computeVertexNormals();
   const gg=new T.Mesh(vergeGeom,verge);gg.receiveShadow=true;scene.add(gg);
   // Kerb and channel are outside the path, not new invisible barriers to walking.
   for(const [v,h,w,m] of channels)unit(.5,v,h,w,.066,L+.25,m);
  }
  for(let j=0;j<Math.floor(L/2.8);j++)unit((j+.55)/Math.floor(L/2.8),6.61,.069,.07,.006,1.84,stripe);
  for(let j=0;j<Math.floor(L/5.2);j++){
   const f=(j+.44)/Math.floor(L/5.2),[x,z]=around(f,6.21);
   const panel=box(x,.072,z,.23,.028,.47,dark,ang);panel.castShadow=false;
   for(const e of [-1,0,1]){const [xx,zz]=around(f+e*.102/L,6.21);box(xx,.095,zz,.22,.008,.023,grey,ang);}
  }
  // Tufts follow the fence and grass shoulders, preserving the clear walking corridor.
  for(let j=0;j<Math.ceil(L*29);j++){
   const t=.025+rnd()*.95,off=rnd()<.31?-2.34-rnd()*.72:1.63+rnd()*3.96;
   const [x,z]=around(t,off),y=off<0?.021:blend(.025,.16,1-Math.min(1,Math.abs(off-3.73)/2.3));
   const h=.075+rnd()*.173;blade(x,z,y,h,j);if(j%3===1)blade(x+.054,z-.022,y,h*.72,j+3);
  }
  for(let j=0;j<Math.ceil(L/2.43);j++){
   const f=(j+.58)/Math.ceil(L/2.43),off=-(2.28+rnd()*.74),[x,z]=around(f,off);
   for(let k=0;k<16;k++){
    const p=rnd()*.57,q=rnd()*6.28;
    set(clumpRows,[x+Math.cos(q)*p,.26+rnd()*1.30,z+Math.sin(q)*p],new T.Quaternion().setFromEuler(new T.Euler(rnd(),q,rnd())),
       [.23+rnd()*.31,.20+rnd()*.31,.24+rnd()*.30],hsv[(j+k+index)%hsv.length]);
   }
  }
  for(let j=0;j<Math.ceil(L/12);j++){
   const f=(j+.63)/Math.ceil(L/12),[x,z]=around(f,-4.2-rnd()*2.9);tree(x,z,5.7+rnd()*3.65,1.7+rnd()*1.18);
   const [xx,zz]=around(f-.08,17.6+rnd()*4.56);tree(xx,zz,4.8+rnd()*3.1,1.46+rnd()*1.35);
  }
  if(index%2===0){
   const [x,z]=around(.57,8.06);campusCompact(T,a,x,z,ang+Math.PI,{color:index===4?0xc9c8bc:0x623834,lift:-.061});
   if(L>21){const [xx,zz]=around(.82,8.02);campusCompact(T,a,xx,zz,ang,{color:0x6a6b6f,lift:-.061});}
  }
  if(index===3||index===5){
   const [x,z]=around(.61,6.0);
   const pole=box(x,3.10,z,.062,6.11,.067,grey,ang);pole.castShadow=true;
   const [xx,zz]=around(.61,6.62);
   const arm=box(xx,6.09,zz,1.31,.05,.053,grey,ang);arm.rotation.z=-8*radians;
   const [ax,az]=around(.61,7.2);box(ax,6.10,az,.49,.09,.19,grey,ang);
   box(ax,6.049,az,.349,.024,.158,lampMaterial,ang);
  }
  // Place low, approximate neighbourhood massing beyond the viaduct rather than a lawn horizon.
  for(let j=0;j<Math.floor(L/7.4);j++){
   const t=(j+.5)/Math.floor(L/7.4),off=27.9+(index%2)*2.0,hh=3.5+rnd()*1.8,d=4.92,w=4.85;
   const [x,z]=around(t,off);
   box(x,hh*.50,z,d,hh,w,j%3?cream:pink,ang);block(x,z,5.8,5.8);
   for(const f of [-1,1]){
    const [xx,zz]=around(t,off+f*1.2);
    const item=box(xx,hh+.36,zz,2.63,.13,w+.38,j%2?tile:roof,ang);item.rotateZ(f*.225);
   }
   const [faceX,faceZ]=around(t,off-2.49);
   box(faceX,1.19,faceZ,.052,2.15,1.23,dorm,ang);
   const [tx,tz]=around(t,off-2.61);box(tx,hh-.76,tz,.36,.14,w-.33,grey,ang);
  }
 }
 function flush(rows,geo,ma,group,casts=true){
  if(!rows.length)return;
  const m=new T.InstancedMesh(geo,ma,rows.length);
  for(let i=0;i<rows.length;i++){
   const {pos,rot,sc,col}=rows[i];o.position.fromArray(pos);o.quaternion.copy(rot);o.scale.fromArray(sc);o.updateMatrix();m.setMatrixAt(i,o.matrix);
   if(col)m.setColorAt(i,col);
  }
  m.name='Melati verge';m.castShadow=casts;m.receiveShadow=true;m.computeBoundingSphere();group.add(m);
 }
 function finish(){
  for(const group of canopyGroups.values())flush(group,crown,g,scene,true);
  flush(clumpRows,crown,g,scene,false);flush(trunkRows,trunk,bark,scene,true);
  const meshG=new T.BufferGeometry();meshG.setAttribute('position',new T.Float32BufferAttribute(grassPos,3));meshG.setAttribute('color',new T.Float32BufferAttribute(grassCol,3));meshG.computeVertexNormals();
  const grassMesh=new T.Mesh(meshG,grass);grassMesh.receiveShadow=true;if(band)grassMesh.userData.gradeSurface=true;scene.add(grassMesh);
 }
 return {section,finish};
}
