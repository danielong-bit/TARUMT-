import {frame} from './campus-packs/campus-road-geometry.mjs';

import {paverY} from './pintu-paving.mjs';

const gate=frame([-92.6,134.24]),navy=0x323942,silver=0xc1c7c4,white=0xf1efe6;
const red=0xcd3526;
export const coneRow=[[-5.73,2.38],[-7.17,2.56],[-8.9,3.15]];

function guardhouse(w,a,grade){
 // The campus side faces -Z. The open doorway and sliding windows
 // share a level sill above the kerbed traffic island.
 const f=frame([-89.24,126.83]),y=grade(...f(0,0))+.43;
 const box=(u,v,h,wid,d,dy,c,m=1)=>w.box(f,u,v,y+h,wid,d,dy,c,m);
 const orange=0xdf612e, trim=0x949a96, glass=0x475f65;
 box(0,0,-.43,3.32,3.08,.86,0x878579);
 a.block(...f(0,0),3.32,3.08);
 for(let i=0;i<8;i++)box(-1.47+i*.42,-1.58,-.19,.418,.12,.24,i%2?white:navy);
 for(let i=0;i<3;i++){
  box(.65,-1.71-i*.28,-.14*(i+1)-.26,.91,.28,.52,0x99978b);
 }
 a.block(...f(.65,-1.96),.91,.84);
 // Front opening and service window, with white returns at the corners.
 for(const [u,width] of [[-1.35,.26],[.06,.28],[1.27,.30]]){
  box(u,-1.21,.43,width,.16,.86,orange);
  box(u,-1.21,1.65,width,.16,1.58,white);
 }
 box(-.65,-1.21,.43,1.14,.16,.86,orange);
 box(-.65,-1.21,1.55,1.14,.07,1.38,glass,2);
 for(const u of [-1.2,-.66,-.1])box(u,-1.26,1.55,.045,.06,1.38,trim);
 for(const h of [.88,2.06,2.24])box(-.65,-1.27,h,1.14,.12,.05,trim);
 box(.66,-1.22,2.22,.92,.18,.07,trim);
 box(.66,-1.22,2.34,.92,.12,.17,glass);
 box(-.65,-1.21,2.34,1.14,.16,.2,white);
 box(0,-1.21,2.61,2.96,.16,.34,white);
 for(const sign of [-1,1]){
  const u=1.39*sign;
  box(u,0,.43,.18,2.26,.86,orange);
  for(const v of [-.94,.94])box(u,v,1.65,.18,.38,1.58,white);
  box(u,0,1.55,.096,1.5,1.38,glass,2);
  for(const v of [-.72,0,.72])box(u+sign*.063,v,1.55,.055,.043,1.38,trim);
  box(u,0,2.34,.18,1.5,.2,white);
  box(u,0,2.61,.18,2.26,.34,white);
 }
 box(0,1.21,.43,2.96,.16,.86,orange);
 box(0,1.21,1.57,2.96,.12,1.42,glass,2);
 for(const u of [-1.35,-.45,.45,1.35])box(u,1.25,1.57,.093,.10,1.42,white);
 box(0,1.21,2.53,2.96,.16,.5,white);
 box(0,0,2.84,3.51,3.08,.12,white);
 box(0,0,2.95,3.55,3.11,.10,0x51585a);
 box(0,.54,.47,2.40,.66,.94,0x484646);
 box(.59,-.14,.255,.37,.37,.51,0x275080);
 for(const [u,h,label,bg,ink,width,height,subtitle] of [
  [0,2.53,'PINTU 2','#23548d','#fff9ed',1.42,.38,'KESELAMATAN   /   SECURITY'],
  [-.94,1.49,'PERHATIAN','#e8bd51','#392e24',.63,.59,'TAR UMT']
 ]){
  box(u,1.33,h,width+.07,.06,height+.05,navy);
  const [x,z]=f(u,1.385);
  a.sign?.(label,x,y+h,z,width,height,{background:bg,color:ink,subtitle});
 }
 if(a.after)for(const u of [-1.28,-.28,.1,1.21])
  box(u,-1.299,.68,.045,.014,.35,0x8f6144,3);
}

function hydrant(w,a,grade,road,t){
 const A=road.at(t-15.65,-7.48),B=road.at(t-18.25,-7.48);
 const yaw=Math.atan2(A[1]-B[1],B[0]-A[0]),l=Math.hypot(B[0]-A[0],B[1]-A[1]);
 const f=frame(A,yaw),h=grade(...A)+1.02;
 const pipe=(x,y,z,r)=>{const [X,Z]=f(x,z);return [X,h+y+r,Z]};
 // Red hydrant main with two blue valve collars on the rising verge.
 const cross=(x,i,r)=>pipe(x,0,Math.sin(i*Math.PI/5)*r,Math.cos(i*Math.PI/5)*r);
 for(const u of [0,l]){
  const y=grade(...f(u,0))-.15;
  w.box(f,u,0,(y+h-.073)/2,.132,.132,h-y-.073,red,2);
  w.box(f,u,0,h,.146,.146,.146,0x9d2922,2);
 }
 const sections=[.073,.28,.46,l-.46,l-.28,l-.073];
 for(let k=1;k<sections.length;k++){
  const x=sections[k-1],X=sections[k],valve=k%2===0,r=valve?.104:.058;
  for(let j=0;j<10;j++)w.face([cross(x,j,r),cross(X,j,r),cross(X,j+1,r),cross(x,j+1,r)],valve?0x235795:red,2);
  if(valve){
   w.box(f,(x+X)/2,0,h+.145,.065,.064,.093,0x262f36);
   w.box(f,(x+X)/2,0,h+.212,.236,.094,.041,0x3362a7,2);
  }
 }
 a.block(...f(l/2,0),l+.16,.23,yaw);
}

// Contoured rubber feet keep props in contact across the road crossfall.
function sole(w,f,grade,u,v,width,depth,lift,thickness){
 const h=grade(...f(u,v))+lift+thickness;
 const foot=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([i,j])=>f(u+i*width/2,v+j*depth/2));
 const bottom=foot.map(([x,z])=>[x,grade(x,z)+lift,z]),top=foot.map(([x,z])=>[x,h,z]);
 w.face(top,0x303034,1);
 for(let i=0;i<4;i++){const j=(i+1)%4;w.face([bottom[i],bottom[j],top[j],top[i]],0x303034,1)}
 return h;
}

function checkpoint(T,root,a,w,grade){
 const f=gate;
 // Portable disc and the separate red folding NO ENTRY board.
 const [x,z]=f(-3.96,1.36),y=sole(w,f,grade,-3.96,1.36,.406,.36,paverY,.061);
 for(let i=0;i<6;i++)w.box(f,-3.96,1.36,y+.158*(i+.5),.044,.044,.158,i%2?white:navy);
 const disk=new T.Mesh(new T.CylinderGeometry(.234,.234,.045,28),new T.MeshStandardMaterial({color:red}));
 disk.name='Pintu 2 / no entry';disk.position.set(x,y+1.18,z);disk.rotation.x=Math.PI/2;root.add(disk);
 w.box(f,-3.96,1.401,y+1.18,.338,.037,.076,0xfff9ef);
 a.block(x,z,.47,.36);
 const stand=frame(f(-4.69,2.15),.48),floor=grade(...stand(0,0))+paverY;
 for(const i of [-1,1])for(const j of [-1,1]){
  const leg=(s,k)=>{const [x,z]=stand(.274*i+s*.017,j*(.25-.22*k));return [x,k?floor+1.06:grade(x,z)+paverY,z]};
  w.face([leg(-1,0),leg(1,0),leg(1,1),leg(-1,1)],0x8d3932,1);
 }
 w.box(stand,0,.029,floor+1.078,.617,.09,.036,red);
 w.box(stand,0,.162,floor+.787,.608,.043,.49,0xb13932);
 const [X,Z]=stand(0,.206);
 a.sign?.('NO',X,floor+.787,Z,.562,.435,{yaw:.48,subtitle:'ENTRY',background:'#f4eadc',color:'#bc2e24'});
 a.block(...stand(0,0),.61,.50,.48);
 const u=-5.68,v=.83,h=sole(w,f,grade,u,v,.38,.38,paverY,.075);
 w.box(f,u,v,h+1.39,.043,.043,2.78,navy);
 a.block(...f(u,v),.38,.38);
 function fan(i,r,dy){const [x,z]=f(u+r*Math.cos(i*Math.PI/6),v+r*Math.sin(i*Math.PI/6));return [x,h+dy,z]}
 for(let i=0;i<12;i++){
  const hue=[0x16579f,0xf7d25c,0xf7f3e6][(i>>1)%3];
  w.face([fan(i,0,2.78),fan(i,.49,2.68),fan(i+1,.49,2.68)],hue,1);
  w.face([fan(i,.49,2.68),fan(i,.86,2.48),fan(i+1,.86,2.48),fan(i+1,.49,2.68)],hue,1);
  w.face([fan(i,.86,2.48),fan(i,.86,2.405),fan(i+1,.86,2.405),fan(i+1,.86,2.48)],hue,1);
 }
}

export function gateDetails(T,root,a,w,grade,road,t){
 guardhouse(w,a,grade);hydrant(w,a,grade,road,t);checkpoint(T,root,a,w,grade);
 const stripe=(u,v,U,V,width,lift=paverY+.024)=>{
  const len=Math.hypot(U-u,V-v),n=Math.ceil(len/.25),dx=(U-u)/len,dz=(V-v)/len;
  const corner=(i,s)=>{const [x,z]=gate(u+i*dx*len/n-s*dz*width*.5,v+i*dz*len/n+s*dx*width*.5);return [x,grade(x,z)+lift,z]};
  for(let i=0;i<n;i++)w.face([corner(i,-1),corner(i,1),corner(i+1,1),corner(i+1,-1)],0xf7bf42);
 };
 for(let i=0;i<4;i++)stripe(-3.64+.17*i,2.73-i*.80,-.56+.15*i,2.34-i*.80,.31);
 stripe(-.49,2.51,.09,-.64,.081);
 // A short yellow box inside the driveway, past the rumble strips.
 for(const [x,z,X,Z] of [[-3,-1.67,.12,-2.5],[-3,-1.67,-2.64,-3.9],[-2.64,-3.9,.39,-4.16],[.39,-4.16,.12,-2.5],
  [-2.93,-1.78,.26,-4.04],[-2.51,-3.81,.014,-2.59]])stripe(x,z,X,Z,.074,.158);
 const sites=[...coneRow.map(p=>[...gate(...p),paverY]),
  ...[11.65,13.2,14.85].map(d=>[...road.at(t-d,-3.21),.066])];
 const coords=[],colors=[],ring=(i,h)=>[(.141-.216*h)*Math.cos(i*Math.PI/5),h,(.141-.216*h)*Math.sin(i*Math.PI/5)];
 for(let i=0;i<10;i++)for(const [lo,hi,c] of [[0,.29,0xf46726],[.29,.39,0xfbf6e2],[.39,.53,0xf47432]]){
  const A=ring(i,lo),B=ring(i,hi),C=ring(i+1,hi),D=ring(i+1,lo);
  coords.push(...A,...B,...C,...A,...C,...D);
  const rgb=new T.Color(c).toArray();
  for(let j=0;j<6;j++)colors.push(...rgb);
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
 const cones=new T.InstancedMesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.71}),sites.length);
 cones.name='Pintu 2 / cones';cones.castShadow=!a.lite;cones.receiveShadow=true;
 sites.forEach(([x,z,lift],i)=>{
  const y=sole(w,frame([x,z]),grade,0,0,.34,.34,lift,.043);
  cones.setMatrixAt(i,new T.Matrix4().makeTranslation(x,y,z));a.block(x,z,.34,.34);
 });
 cones.computeBoundingSphere();root.add(cones);
}
