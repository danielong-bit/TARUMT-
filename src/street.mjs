import {installGateCourt} from './south-courts.mjs';
import {gateAngle,gatePoint} from './gate-alignment.mjs';
import {gateHomeFinishes} from './gate-homes.mjs';
import {buildGateEntryEdges} from './gate-entry-edge.mjs';
// Street side of Gate 1, matched to public ground and aerial photographs.
// Reference geometry only. All surfaces are walkable world geometry, never a photo plate.
export function buildStreet(T,a,gx,gz){
 const {scene,present,after,box,flat,mat,block}=a, P=Math.PI;
 const asphalt=mat('gate asphalt','#565954'), drain=mat('street drain','#383c38'), curb=mat('street curb concrete','#bfbfb4'), dark=mat('street kerb dark','#333733');
 const yellow=mat('street junction paint','#cda744'), white=mat('street lane paint','#c5c3b8'), tile=mat('street sidewalk','#a3a095'), copper=mat('terracotta roof','#a67a6a');
 const green=mat('street verge','#727c3d'), olive=mat('street hedge','#5a683c'), black=mat('street rail','#323837'), steel=mat('street galvanized metal','#919690');
 // Keep the roadway under the existing campus-side kerb face.
 // In the opening itself retain the authored gate throat and its junction paint.
 const skew=.045;
 const kerbGuide=(u,opposite=false)=>(opposite?34:16)-u*skew;
 const kerbFront=(u,opposite=false)=>kerbGuide(u,opposite)+(opposite?1:-1)*.14;
 const o=(x,z)=>[gx+x,gz+z];
 const pave=(x,z,w,d,m,y=.096)=>flat(...o(x,z),w,d,m,y);
 const b=(x,y,z,w,h,d,m,angle=0)=>box(gx+x,y,gz+z,w,h,d,m,angle);
 const barrier=(x,z,w,d)=>block(...o(x,z),w,d);
 function line(x,z,xx,zz,w,m,y=.11){const d=Math.hypot(xx-x,zz-z);
  const q=b((x+xx)/2,y,(z+zz)/2,w,.008,d,m,Math.atan2(xx-x,zz-z));q.receiveShadow=true;return q;
 }
 function streetBed(y,m){
  const p=[],uv=[],idx=[],step=1.35,mix=(a,b,t)=>a+(b-a)*t,far=u=>mix(36.8,31.174,(u+92)/130);
  // Keep the original UV frame. Closely spaced samples let
  // the existing grade pass follow the campus pad instead of interpolating
  // the western hill through the flat Gate 1 approach across six long faces.
  function rows(a,b,n,r,low,high){
   let last=-1;
   for(let i=0;i<=n;i++){
    const u=mix(a,b,i/n),start=p.length/3;
    for(let j=0;j<=r;j++){
     const v=mix(low(u),high(u),j/r);p.push(gx+u,y,gz+v);uv.push(u/42,v/42);
    }
    if(i)for(let j=0;j<r;j++){
     const a=last+j,b=start+j;idx.push(a,a+1,b,a+1,b+1,b);
    }
    last=start;
   }
  }
  for(const [a,b,v0,v1] of [[-92,-13.9,20,16],[-13.9,13.9,16,15.75],[13.9,38,15.75,14.602]]){
   const near=u=>mix(v0,v1,(u-a)/(b-a));
   // Parameterize the old limits and the measured in-model kerb together.
   // The 3 cm lap stays beneath the kerb so neither grade tessellation nor
   // the rotated kerb boxes can reveal an exposed ribbon of terrain.
   const curbNear=u=>Math.min(near(u),kerbFront(u)-.03);
   const cuts=a===-92?[a,-82,b]:[a,b];
   for(let j=1;j<cuts.length;j++){
    const x=cuts[j-1],xx=cuts[j],frontage=a!==-13.9&&x>=-82;
    rows(x,xx,Math.ceil((xx-x)/step),Math.ceil(22/step),frontage?curbNear:near,far);
   }
   if(a===-13.9)rows(a,b,Math.ceil((b-a)/step),1,()=>14.75,near);
  }
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geom.setIndex(idx);geom.computeVertexNormals();
  const mesh=new T.Mesh(geom,m);mesh.name='Gate 1 / transverse street asphalt';mesh.receiveShadow=true;scene.add(mesh);
 }
 // A transverse street, with the apron opening into it. Walk up to both lanes
 // from the road without crossing an invented raised footpath in the middle.
 a.scene.userData.campusMalinjaRecurve=true;
 streetBed(.076,asphalt);
 // The road follows the grade at each vertex, not the height of its centre.
 // Have the existing grade pass bend the original stripes and shoulders too.
 const dashShape=new T.BoxGeometry(1,1,1,1,1,6);
 for(let i=-85;i<34.6;i+=7.8){
  if(i>-16&&i<16)continue;
  const f=x=>26-x*skew;
  const dash=line(i,f(i),i+3.4,f(i+3.4),.104,white,.084);
  dash.geometry=dashShape;dash.userData.gradeSurface=true;
 }
 for(const [lo,hi] of [[-82,-14.03],[14.03,38]]){
  const edge=x=>kerbGuide(x);
  const far=x=>kerbGuide(x,true);
  const mid=(lo+hi)/2,d=hi-lo,count=Math.ceil(d/.61);
  const yaw=Math.atan(skew),length=Math.hypot(d,d*skew);
  const footwayShape=new T.BoxGeometry(1,1,1,Math.ceil(count/2),1,2);
  for(const [f,s] of [[edge,-1],[far,1]]){
   // Keep the .155/.195 finished heights. Extend only the undersides
   // below ground so the exposed edges no longer hang above the turf.
   const slab=b(mid,.0175,f(mid)+s*1.32,length,.275,2.12,tile,yaw);
   slab.geometry=footwayShape;slab.userData.gradeSurface=true;
   slab.castShadow=slab.receiveShadow=false;
   for(let i=0;i<count;i++){
    const x=lo+(i+.5)*d/count;
    const stone=b(x,.0575,f(x)+s*.27,length/count,.275,.26,(i%2)?curb:dark,yaw);
    stone.userData.gradeSurface=true;
   }
  }
 }
 // Yellow junction box, laid onto the public road rather than Gate 1's salmon pavers.
 const l=-7.2,r=12.2,near=17.3,far=27.6;
 for(const [x,z,xx,zz] of [[l,near,r,near],[l,far,r,far],[l,near,l,far],[r,near,r,far]])line(x,z,xx,zz,.116,yellow,.084);
 for(const dir of [-1,1])for(let offset=-7;offset<17;offset+=4.9){
  const min=dir===1?Math.max(near,near+l-offset):Math.max(near,near+offset-r);
  const max=dir===1?Math.min(far,near+r-offset):Math.min(far,near+offset-l);
  if(max>min)line(offset+dir*(min-near),min,offset+dir*(max-near),max,.106,yellow,.085);
 }
 for(const s of [-1,1]){
  for(let j=0;j<17;j++){
   const z=4.75+j*.58,x=s*(12.32+Math.max(0,j-10)*.27);
   b(x,.124,z,.25,.19,.575,j%2?dark:curb,-s*.03);
   if(j%4===0){b(x-s*.38,.103,z,.32,.018,.44,drain);
    for(let k=-2;k<=2;k++)b(x-s*.38,.117,z+k*.07,.27,.01,.016,steel);
   }
  }
  // Manicured low hedges in the present; gap at each drive mouth is always open.
  b(s*15.62,.12,6.02,5.65,.19,9.52,green);
  barrier(s*15.65,5.6,4.0,8.6);
 }
 if(a.highRelief===true)buildGateEntryEdges(T,a,gx,gz);
 let seed=486431;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const leaf=new T.IcosahedronGeometry(1,1), shade=[0x37452c,0x465434,0x556440,0x626c3f,0x707a47];
 function clusters(n,group,settings){
  const q=new T.InstancedMesh(leaf,new T.MeshStandardMaterial({color:0xffffff,roughness:.97}),n), dummy=new T.Object3D();
  for(let i=0;i<n;i++){
   const {x,z,y,sx,sy,sz,t}=settings();
   dummy.position.set(gx+x,y,gz+z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(rand()*2,rand()*P,rand());dummy.updateMatrix();
   q.setMatrixAt(i,dummy.matrix);q.setColorAt(i,new T.Color(shade[t??(shade.length*rand()|0)]));
  }q.castShadow=true;q.receiveShadow=true;q.computeBoundingSphere();group.add(q);
 }
 clusters(182,scene,()=>{const s=rand()<.5?-1:1;const z=1.5+rand()*8.35;return {x:s*(13.11+rand()*1.62),z,y:.42+rand()*.19,sx:.28+rand()*.32,sy:.26+rand()*.23,sz:.31+rand()*.28};});
 clusters(85,after,()=>({x:(rand()<.5?-1:1)*(13.15+rand()*1.44),z:2+rand()*10,y:.62+rand()*.46,sx:.3+rand()*.4,sy:.29+rand()*.5,sz:.33+rand()*.4,t:1}));
 // Same gate-side barrel vault, now a traversable basketball shelter.
 installGateCourt(T,a,gx,gz);
 // Existing residential envelopes opposite Gate 1; only the visible rear façades change.
 const terracotta=mat('shop terracotta roof','#8e5146'), homes=gateHomeFinishes(T);
 // The existing pitched sheets meet along the centre. Close the gables
 // beneath them and carry the original walls down through the sloping lot.
 const pitch=.205,footing=.70,depth=8.9,halfRun=2.38,lift=.51,roofGauge=.14;
 const heights=[3.6,4.03,4.46];
 const walls=heights.map(h=>{
  const skin=new T.BoxGeometry(1,1,1,1,1,2),p=skin.attributes.position;
  for(let v=0;v<p.count;v++)if(p.getY(v)>0){
   const run=halfRun-depth*Math.abs(p.getZ(v));
   const soffit=lift+run*Math.tan(pitch)-roofGauge*.5/Math.cos(pitch);
   p.setY(v,.5+(soffit+.015)/(h+footing));
  }
  skin.computeVertexNormals();return skin;
 });
 for(let i=0;i<13;i++){
  const x=-41+i*6.05,z=41.1-x*.04,h=heights[i%3],front=z-4.47;
  // All the parts take the original frontage grade, not separate samples
  // for the front and back slopes of one roof.
  const pin=gatePoint(gx+x,gz+front,a.withCampusAxes?gateAngle:0,[gx,gz]);
  const part=(...args)=>{const q=b(x,...args);q.userData.gradeAnchor=pin;return q;};
  part((h-footing)/2,z,5.88,h+footing,depth,mat('street plaster',homes.palette(i).wall)).geometry=walls[i%3];barrier(x,z,5.88,depth);
  homes.add(a,gx+x,gz+front,h,pin,i);
  for(const side of [-1,1]){const roof=part(h+lift,z+side*halfRun,6.02,roofGauge,4.96,i%3===1?copper:terracotta);roof.rotation.x=side*pitch;}
 }
 // Street lighting and one legible sign behind the gate, plus road fixtures.
 for(const [x,z,s] of [[-13.9,13.2,1],[20.8,13.1,-1],[-31.7,32.6,1],[25.7,31.0,-1]]){
  const pole=new T.Mesh(new T.CylinderGeometry(.045,.077,7.6,10),steel);pole.position.set(gx+x,3.86,gz+z);pole.castShadow=true;scene.add(pole);
  const arm=b(x+s*.49,7.43,z,1.07,.066,.065,steel);arm.rotation.z=s*.2;b(x+s*1.01,7.51,z,.36,.087,.22,black);
 }
 const stop=new T.Mesh(new T.CircleGeometry(.40,8,P/8),new T.MeshStandardMaterial({color:0x9b3c35,roughness:.92}));
 const [sx,sz]=o(-7.3,-5.6);stop.position.set(sx,1.83,sz);scene.add(stop);b(-7.3,.84,-5.63,.046,1.62,.049,steel);
 const label=a.sign('BERHENTI',sx,1.83,sz+.005,.67,.155,{background:'#9b3c35'});if(label)label.castShadow=false;
 for(const [x,z] of [[4.8,24],[-12.5,13.1],[17.1,19.6]]){const q=new T.Mesh(new T.CylinderGeometry(.29,.29,.011,18),drain);q.position.set(gx+x,.092,gz+z);q.receiveShadow=true;scene.add(q);}
 // Aftermath: worn paint and windblown material, but neither drive loses its collision route.
 for(let i=0;i<64;i++){
  const s=rand()<.5?-1:1,z=rand()*24,x=s*(9.85+rand()*4.01);
  const q=b(x,.12,z,.075+rand()*.15,.013,.05+rand()*.11,i%2?olive:dark,rand()*P);after.add(q);
 }
}
