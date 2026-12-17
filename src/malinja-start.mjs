import {makeCurve} from './campus-packs/campus-road-math.mjs';
import {roadWriter} from './campus-packs/campus-road-geometry.mjs';
// Public street junction, photo-informed interpretation, not navigation.
// Programme's offsets are in V7 game units, not metre-accurate measurements.
export const MALINJA_START=Object.freeze({x:-158.05,z:168.27,yaw:-1.01615,pitch:-.15276,id:'ground'});
export const MALINJA_ROAD=Object.freeze([[-164.26,172.72],[-156.74,170.62],[-143.24,167.58],[-121.26,159.74],[-107.12,152.77],[-102.13,148.8],[-98.8,143.1]]);
export const TUMBUHAN_LINK=Object.freeze([[-157.08,143.14],[-159.58,156.15],[-156.74,170.62],[-154.48,182.91],[-152.3,197]]);
// Sightline can be on the roadway, but this takes the sidewalk, not the bus lane.
export const MALINJA_WALK=Object.freeze([[-154.3,166.25],[-146.77,162.32],[-126.71,153.5],[-113.7,147.6],[-106.96,142.38],[-98.4,137.48],[-94.39,136.21]]);
export const MALINJA_ROUTE=Object.freeze([[MALINJA_START.x,MALINJA_START.z],...MALINJA_WALK,[-92.6,134.24]]);
const ASPHALT_OFFSET=.077,ROAD_GROUP='Malinja approach · terrain-following roads';

// A short local mesh uses the same terrain sampler, but doesn't grow or
// invalidate the existing campus-wide mesh/index budgets.
export function installMalinjaRoad(T,a,root,grade){
 const g=new T.Group();g.name=ROAD_GROUP;root.add(g);
 const writer=roadWriter(T,{scene:g,lite:a.lite},{cell:64});
 const tumbuhan=makeCurve({points:TUMBUHAN_LINK,width:8.6,round:2.7});
 const malinja=makeCurve({points:MALINJA_ROAD,width:9.1,round:2.7});
 const road=(q,height,color,isWalk=false)=>{const width=q.half*2;
  for(const [i,A] of q.s.slice(0,-1).entries()){
   const B=q.s[i+1],n=Math.max(1,Math.ceil((B-A)/.9));
   for(let k=0;k<n;k++){
    const from=A+(B-A)*k/n,to=A+(B-A)*(k+1)/n;
    const face=(u,v,h,c)=>{
     const poly=[q.at(from,u),q.at(from,v),q.at(to,v),q.at(to,u)];
     const sign=(poly[1][0]-poly[0][0])*(poly[2][1]-poly[0][1])-(poly[1][1]-poly[0][1])*(poly[2][0]-poly[0][0]);
     if(sign>0)poly.reverse();
     writer.face(poly.map(([x,z])=>[x,grade(x,z)+h,z]),c);
    };
    const strips=Math.ceil(width/1.45);
    for(let j=0;j<strips;j++)face(-width/2+j*width/strips,-width/2+(j+1)*width/strips,height,color);
    if(!isWalk&&from>6&&q.length-to>1.3){
     for(const side of [-1,1]){
      const near=side*(width*.5-.13),far=side*(width*.5+.062);
      const other=q===malinja?tumbuhan:malinja;
      if(other.nearest(q.at((from+to)*.5,far)).distance<other.half+.6)continue;
      face(Math.min(near,far),Math.max(near,far),height+.016,Math.floor(from/1.67)%2===0?0xc5c4b5:0x454b4b);
      const line=side*(width*.5-.31);
      if(from<22)face(line-.026,line+.026,height+.013,0xa69050);
     }
     if(from>10&&Math.floor(from/2.6)%3===1)face(-.042,.042,height+.014,0xb9baad);
    }
   }
  }
 };
 road(tumbuhan,.068,0x6d6d6a);
 road(malinja,ASPHALT_OFFSET,0x71736f);
 road(makeCurve({points:MALINJA_WALK,width:1.86,round:.85}),.114,0xa1a094,true);
 // Staggered terracotta and taupe, not a square checkerboard. Mortar and
 // faces track the same terrain as the neighboring walkway.
 const dx=.414,dz=.207;
 for(let j=0;j<27;j++)for(let i=0;i<18;i++){
   const x=-96.64+i*dx+(j%2)*dx*.5,z=133.05+j*dz;
   if(Math.hypot((x+92.93)/3.77,(z-136.45)/3.65)>1.04)continue;
   const quad=(ax,bz,w,d,h)=>[[ax,bz],[ax,bz+d],[ax+w,bz+d],[ax+w,bz]].map(([a,b])=>[a,grade(a,b)+h,b]);
   const seed=((Math.imul(i+35,215773)^Math.imul(j+64,92821))>>>0);
   const palette=[0x987c67,0xa1856d,0xa18e78,0xa99581,0x927b6c,0x9f896e,0xad8f75];
   writer.face(quad(x,z,dx,dz,.109),0x70695b);
   writer.face(quad(x+.007,z+.006,dx-.014,dz-.012,.119),palette[seed%palette.length],0,[.89,.99,.98,.93]);
 }
 return writer.finish();
}

export function installMalinjaStart(T,a,grade){
 const root=new T.Group();root.name='Jalan Tumbuhan × Jalan Malinja / reference scene';a.scene.add(root);
 installMalinjaRoad(T,a,root,grade);
 const asphalt=root.getObjectByName(ROAD_GROUP);
 asphalt.updateWorldMatrix(true,true);
 const tireRay=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,3);
 const tirePos=new T.Vector3(),tireBox=new T.Box3(),tireUp=new T.Vector3(0,1,0);
 const tireNormal=new T.Vector3(),tireTilt=new T.Quaternion();
 function pavement(x,z){
  const y=grade(x,z);tireRay.ray.origin.set(x,y+2,z);
  return tireRay.intersectObject(asphalt,true)
   .find(hit=>Math.abs(hit.point.y-y-ASPHALT_OFFSET)<.006)?.point.y;
 }
 function seatOnRoad(car,wheels,bearing){
  const {x,y,z}=car.position,c=Math.cos(bearing),s=Math.sin(bearing);
  const ax=Math.abs(wheels[0].position.x),az=Math.abs(wheels[0].position.z);
  let h=0,dx=0,dz=0;
  // Use the rendered road under both axles, never a level fit through the
  // car centre. The authored position, yaw and collision stay unchanged.
  for(const {position:{x:u,z:v}} of wheels){
   const top=pavement(x+c*u+s*v,z-s*u+c*v);
   if(!Number.isFinite(top))return;
   h+=top/4;dx+=Math.sign(u)*top/(4*ax);dz+=Math.sign(v)*top/(4*az);
  }
  car.quaternion.setFromAxisAngle(tireUp,bearing)
   .multiply(tireTilt.setFromUnitVectors(tireUp,tireNormal.set(-dx,1,-dz).normalize()));
  car.position.y=h;car.updateMatrixWorld(true);
  let adjust=0;
  for(const wheel of wheels){
   wheel.getWorldPosition(tirePos);
   const top=pavement(tirePos.x,tirePos.z);
   if(!Number.isFinite(top)){car.rotation.set(0,bearing,0);car.position.y=y;return;}
   adjust+=(tireBox.setFromObject(wheel,true).min.y-top)/4;
  }
  car.position.y-=adjust;
 }
 const boxGeo=new T.BoxGeometry(1,1,1),leafGeo=new T.IcosahedronGeometry(1,a.lite?1:2);
 const cache=new Map();
 const box=(x,y,z,w,h,d,c,r=0)=>add(boxGeo,x,y,z,w,h,d,c,r);
 function add(g,x,y,z,w,h,d,c,r=0){
  const key=g.uuid+c;
  let o=cache.get(key);if(!o){o={g,mat:new T.MeshStandardMaterial({color:c,roughness:c==='#263d43'?.37:.85,flatShading:g===leafGeo}),matrices:[]};cache.set(key,o);}
  const temp=new T.Object3D();temp.position.set(x,y,z);temp.rotation.y=r;temp.scale.set(w,h,d);temp.updateMatrix();o.matrices.push(temp.matrix.clone());
 }
 function ab(ax,az,bx,bz,height,thick,col){
  const x=(ax+bx)/2,z=(az+bz)/2,y=grade(x,z);
  return box(x,y+height,z,Math.hypot(bx-ax,bz-az),thick,thick,col,Math.atan2(az-bz,bx-ax));
 }
 function ground(p,h,w,d,c,rotation=0){
  return box(p[0],grade(...p)+h/2,p[1],w,h,d,c,rotation);
 }
 // Distinctive corner fence with low stone footing, white caps and grey rails.
 // Segment breaks leave the sidewalk approach open; these are contour-picked,
 // not a purported recreation of any private access or campus fencing system.
 const fence=[[-153.91,160.64],[-149.1,158.66],[-144.2,157.1],[-137.94,154.38],[-132.5,151.95],[-127.5,149.75],[-122.7,147.67],[-117.76,144.4],[-112,140.65],[-107.25,137.95],[-102.1,134.88],[-98.18,131.43]];
 for(let i=1;i<fence.length;i++){
  const A=fence[i-1],B=fence[i],len=Math.hypot(B[0]-A[0],B[1]-A[1]),n=Math.floor(len/.34);
  let previous=A;
  for(let j=1;j<=n;j++){
   const k=j/n,p=[A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k];
   if(j<n)ground(p,1.11,.047,.06,'#828d87');
   for(const [h,d,c] of [[.15,.103,'#c2c5b9'],[.27,.068,'#7c877f'],[1.025,.069,'#919891']])ab(...previous,...p,h,d,c);
   previous=p;
  }
  a.block((A[0]+B[0])/2,(A[1]+B[1])/2,len,.26,Math.atan2(A[1]-B[1],B[0]-A[0]));
 }
 for(const p of fence){
  ground(p,1.31,.25,.271,'#deded0');
  box(p[0],grade(...p)+1.33,p[1],.265,.085,.27,'#eeebe1');
 }
 const sign=-.48;
 const p=[-152.15,161.68],base=grade(...p);
 for(const i of [-.78,.78])ground([p[0]+i,p[1]+i*.3],2.94,.055,.079,'#786d59');
 box(p[0],base+2.64,p[1],2.26,.64,.13,'#805b35',sign);
 a.sign('TAR UMT',p[0]-.025,base+2.65,p[1]+.086,2.09,.52,{yaw:sign,background:'#eeeacb',color:'#993e2f'});
 a.sign('JALAN MALINJA',p[0]+.29,base+1.97,p[1]+.106,1.76,.281,{yaw:sign,background:'#264d75',color:'#fbf7e8'});
 // Low utility cabinets and a straight pale lamppost on the campus verge.
 for(const [x,z,h,w] of [[-151.7,162.42,1.02,.66],[-153.63,162.9,.86,.56],[-151.1,162.55,.43,.31]]){
  ground([x,z],h,w,.34,'#949a97');
  box(x,grade(x,z)+h*.55,z+.176,w*.89,h*.72,.036,'#7c8585');
  a.block(x,z,w+.014,.376);
 }
 const LP=[-148.98,161.9];ground(LP,7.55,.18,.177,'#a2a8a3');ground(LP,.53,.38,.38,'#afb1a7');
 box(LP[0],grade(...LP)+7.46,LP[1]+.46,.16,.15,1.03,'#979f9e');
 box(LP[0],grade(...LP)+7.38,LP[1]+.92,.23,.119,.366,'#bac0b4');
 a.block(...LP,.29,.29);
 // The grass bank and layered branches are seen from the start, but never
 // protrude into the walking strip. Retaining wall/houses flank the uphill road.
 for(let j=0;j<16;j++){
  const x=-155+j*3.9,z=157.6-j*1.52+Math.sin(j*1.9)*1.4;
  const tree=[x,z],h=3.4+(j%4)*.72,base=grade(x,z);
  ground(tree,h,.26,.28,j%2?'#635c45':'#4a4f39');
  a.block(x,z,.31,.31);
  for(let k=0;k<(a.lite?3:6);k++){
   const angle=k*2.39+j*.4,r=.45+k*.38;
   add(leafGeo,x+Math.cos(angle)*r,base+h+Math.cos(k)*.7,z+Math.sin(angle)*r,1.9+(j%3)*.29,1.33+(k%2)*.38,1.84,['#384d2b','#506236','#69764a'][(j+k)%3],angle);
  }
 }
 for(let j=0;j<22;j++){
  const x=-144+j*1.73,z=176.32-j*.586;
  const y=grade(x,z);
  box(x,y+.53,z,1.82,1.06,.51,j%3===0?'#777d72':'#656d63',.328);
  box(x,y+1.072,z,1.83,.095,.64,'#929285',.328);
  for(let k=0;k<3;k++)box(x,y+.19+k*.285,z-.265,1.62,.022,.043,'#4e574e',.328);
  a.block(x,z,1.82,.52,.328);
 }
 const houseWidth=4.13,houseDepth=5.5,houseYaw=.328;
 for(let j=0;j<8;j++){
  const x=-136.5+j*4.13,z=180.1-j*1.522,y=grade(x,z);
  box(x,y+1.87,z,houseWidth,3.74,houseDepth,j%2?'#dccbb2':'#ded8c1',houseYaw);
  // Closed scenery houses have no doors; keep their solid wall footprints
  // in the same frame as the mesh without extending to the verge or roofs.
  a.block(x,z,houseWidth,houseDepth,houseYaw);
  // Roof pitch silhouette is built with shaped triangular endcaps/sloped planes.
  const roof=new T.Mesh(new T.ConeGeometry(2.5,1.38,4),new T.MeshStandardMaterial({color:j%2?0x855046:0x935d4d,roughness:.86}));
  roof.rotation.y=houseYaw+Math.PI/4;roof.scale.set(1.437,1,1.745);roof.position.set(x,y+4.34,z);roof.castShadow=!a.lite;root.add(roof);
  for(const i of [-1.03,.93])box(x+i,y+2.61,z-2.62-i*.32,.83,.97,.085,'#384a4c',houseYaw);
 }
 function vehicle(x,z,w,h,l,bearing,isBus=false,paint='#b4bbb9'){
  const v=new T.Group(),y=grade(x,z);v.position.set(x,y+.012,z);v.rotation.y=bearing;
  const wheels=[];
  const m=(s)=>new T.MeshStandardMaterial({color:s,roughness:s==='#263d43'?.32:.58});
  const P=(dx,b,c,ww,hh,ll,color)=>{const o=new T.Mesh(boxGeo,m(color));o.position.set(dx,b,c);o.scale.set(ww,hh,ll);o.castShadow=!a.lite;o.receiveShadow=true;v.add(o);};
  const body=isBus?'#b5496d':paint;
  P(0,h*.345,0,w,h*.53,l,body);
  P(0,h*.746,isBus?0:-.13,w*.947,h*.287,isBus?l*.95:l*.63,'#263d43');
  if(isBus){
   P(0,h*.752,l*.482,w*.86,h*.244,.024,'#405865');
   P(0,h*.866,l*.493,w*.46,.089,.03,'#9c5570');
   P(-w*.542,h*.736,l*.421,.153,.196,.149,'#454646');
   P(w*.542,h*.736,l*.421,.153,.196,.149,'#454646');
  }else{P(0,h*.626,.35,w*.82,.105,l*.62,body);}
  P(0,h*.906,isBus?0:-.13,w*.94,h*.088,isBus?l*.95:l*.65,body);
  for(const s of [-1,1]){
   for(const z of [-l*.29,l*.29]){
    const o=new T.Mesh(new T.CylinderGeometry(h*.156,h*.156,.19,10),m('#292d2b'));o.rotation.z=Math.PI/2;o.position.set(s*w*.495,h*.155,z);v.add(o);wheels.push(o);
    if(!a.lite){
     const hub=new T.Mesh(new T.CylinderGeometry(h*.099,h*.099,.021,10),m('#92999b'));
     hub.rotation.z=Math.PI/2;hub.position.set(s*(w*.495+.098),h*.155,z);v.add(hub);
    }
   }
   P(s*w*.33,h*.46,l*.501,w*.175,.12,.041,'#efede0');
   P(s*w*.35,h*.443,-l*.501,w*.152,.102,.038,'#8c3835');
   if(!isBus)P(s*w*.498,h*.65,l*.15,.136,.071,.15,'#343d41');
   if(isBus)for(const i of [-2,-1,0,1,2])P(s*w*.453,h*.722,i*l*.159,.026,h*.34,.043,'#ba597b');
  }
  P(0,h*.32,l*.501,w*.9,.16,.036,'#414444');
  seatOnRoad(v,wheels,bearing);root.add(v);a.block(x,z,w,l,bearing);
 }
 vehicle(-133.4,166.84,1.63,2.33,5.82,-1.21,true);
 vehicle(-141.76,169.55,1.42,1.10,2.79,-1.26);
 vehicle(-125.8,163.75,1.41,1.17,2.74,-1.18);
 // Same roadside pattern farther up the slope: parked cars outside the
 // footway, separated from the pedestrian path by a full verge strip.
 for(const [i,[x,z,y]] of [[-145.05,166.96,-1.28],[-139.32,164.45,-1.22],[-127.95,160.77,-1.21],[-121.87,158.41,-1.16],[-115.12,156.15,-1.10],[-110.42,153.56,-.95]].entries())
  vehicle(x,z,1.18,i%3===1?1.17:1.029,2.45,y+Math.PI,false,['#343943','#53636d','#ccc8b7','#635257','#7d8382','#3c4b52'][i]);
 // Roadside October 2021 reference: pavers and cones, not a transverse wall.
 // Place markers on the drive margins with both existing walking lines clear.
 const coneGeo=new T.CylinderGeometry(.024,.199,.43,9);
 for(const [x,z] of [[-87.35,134.9],[-87.8,136.37],[-88.65,138.24],[-89.95,140.05]]){
  const y=grade(x,z)+.065;
  box(x,y+.024,z,.34,.043,.34,'#353639');
  add(coneGeo,x,y+.237,z,1,1,1,'#c8784d');
  a.block(x,z,.28,.28);
 }
 for(const [x,z,az,label] of [[-95.71,131.68,-.32,'↖  CITC  /  GATE 2'],[-95.1,119.34,0,'←  CYBER CENTRE']]){
  ground([x-.61,z],2,.054,.054,'#646c68');ground([x+.61,z],2,.054,.054,'#646c68');
  a.sign(label,x,grade(x,z)+2.03,z+.037,1.96,.427,{yaw:az,background:'#31556b',color:'#fbf5e4'});
 }
 for(const o of cache.values()){
  const mesh=new T.InstancedMesh(o.g,o.mat,o.matrices.length);
  o.matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.castShadow=!a.lite;mesh.receiveShadow=true;mesh.computeBoundingSphere();root.add(mesh);
 }
 const paint=new T.BufferGeometry(),coords=[],faces=[],colors=[];
 function stripe(A,B,width){
  const l=Math.hypot(B[0]-A[0],B[1]-A[1]),dx=(B[1]-A[1])/l*width/2,dz=(A[0]-B[0])/l*width/2;
  const n=Math.ceil(l/.55);
  const f=(i,s)=>[A[0]+(B[0]-A[0])*i/n+s*dx,A[1]+(B[1]-A[1])*i/n+s*dz];
  for(let i=0;i<n;i++){
   const j=coords.length/3;
   for(const [x,z] of [f(i,-1),f(i,1),f(i+1,1),f(i+1,-1)]){
    coords.push(x,grade(x,z)+.126,z);
    const fade=.72+.23*Math.sin(x*21.0+z*13.1)**2;colors.push(fade,fade,fade*.98);
   }
   faces.push(j,j+1,j+2,j,j+2,j+3);
  }
 }
 // Worn yellow box corner just in front of the road camera, not a fake zebra.
 stripe([-161.25,164.89],[-154.67,167.3],.236);
 stripe([-161.25,164.89],[-160.32,170.88],.214);
 stripe([-161.25,164.89],[-157.62,170.19],.166);
 stripe([-158.27,165.98],[-155.32,169.11],.121);
 paint.setAttribute('position',new T.Float32BufferAttribute(coords,3));paint.setAttribute('color',new T.Float32BufferAttribute(colors,3));paint.setIndex(faces);paint.computeVertexNormals();
 const marking=new T.Mesh(paint,new T.MeshStandardMaterial({color:'#b6a253',vertexColors:true,roughness:1,side:T.DoubleSide}));marking.receiveShadow=true;root.add(marking);
 return {id:'malinja-start',displayName:'Jalan Tumbuhan · Jalan Malinja',status:'photo-exterior',bounds:[-173,150,-134,183]};
}
