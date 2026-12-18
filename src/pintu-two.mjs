import {frame} from './campus-packs/campus-road-geometry.mjs';

import {paverY} from './pintu-paving.mjs';

const gate=frame([-92.6,134.24]),navy=0x323942,silver=0xc1c7c4,white=0xf1efe6;
const red=0xcd3526;
export const coneRow=[[-5.73,2.38],[-7.17,2.56],[-8.9,3.15]];

function guardhouse(w,a,grade){
 // Independent of the CITC drive roof. Use one level sill and vary the
 // post lengths to avoid the old floating windows on the uphill side.
 const f=frame(gate(3.54,-6.13)),y=grade(...f(0,0))+.26;
 const box=(u,v,h,width,d,dy,c,m=1)=>w.box(f,u,v,y+h,width,d,dy,c,m);
 const panel=(u,v,h,label,bg,ink,width,dy,subtitle)=>{
  const [x,z]=f(u,v);
  a.sign?.(label,x,y+h,z,width,dy,{background:bg,color:ink,subtitle});
 };
 // White service kiosk with dark wraparound hatch, concrete kick and vents.
 box(.42,-.27,.02,1.76,1.18,.54,0x8d8d84);
 box(.42,-.27,.695,1.76,1.18,.81,white);
 box(.42,-.27,1.15,1.91,1.32,.10,0x515659);
 box(.42,-.27,1.78,1.76,1.18,1.16,0x344852,2);
 for(const i of [-1,0,1])box(.42+i*.83,.348,1.78,.052,.056,1.16,white);
 for(const v of [-.81,-.27,.27])box(-.49,v,1.78,.06,.062,1.16,white);
 box(.42,-.27,2.48,1.82,1.24,.24,white);
 for(let i=0;i<6;i++)box(.42,.34,.53+i*.073,.84,.04,.036,0x778386);
 a.block(...f(.42,-.27),1.82,1.24);
 for(const [u,v] of [[-1.38,.55],[-1.38,-.85],[1.55,.55],[1.55,-.85]]){
  const foot=grade(...f(u,v))-y-.1;
  box(u,v,(foot+2.6)/2,.108,.11,2.6-foot,white);
  a.block(...f(u,v),.11,.11);
 }
 // Standing seams on the sloping zinc hood and a folded lower drip edge.
 box(.08,-.18,2.65,3.62,2.25,.1,navy);
 const ridge=(u,t)=>{const [x,z]=f(u,-.7+t*1.74);return [x,y+3.27-.57*t,z]};
 w.face([ridge(-1.73,0),ridge(-1.73,1),ridge(1.89,1),ridge(1.89,0)],0x41464c,1);
 for(const u of [-1.73,1.89])w.face([ridge(u,0),ridge(u,1),[...ridge(u,0)].map((v,i)=>i===1?v-.57:v)],navy,1);
 box(.08,-.7,3.30,3.73,.14,.06,silver);
 box(.08,1.04,2.665,3.68,.09,.07,0x8c9293);
 for(let i=1;i<8;i++){
  const u=-1.73+i*.4525;
  const raised=t=>{const p=ridge(u,t);p[1]+=.024;return p};
  w.face([ridge(u,0),raised(0),raised(1),ridge(u,1)],0x777d83,1);
 }
 // The yellow board is clamped to the post, both blue boards to the kiosk.
 box(-1.23,.645,1.46,.77,.08,1.02,navy);
 panel(-1.23,.707,1.64,'PERHATIAN','#e8bd51','#392e24',.711,.46,'TAR UMT');
 for(let i=0;i<4;i++)box(-1.23,.706,1.11+i*.069,.59,.042,.022,0xcfa947);
 box(.42,.414,1.77,1.60,.076,.65,navy);
 panel(.42,.475,1.77,'PINTU 2','#23548d','#fff9ed',1.51,.565,'KESELAMATAN   /   SECURITY');
 a.block(...f(-1.23,.645),.77,.08);
 if(a.after)for(const u of [-.34,-.28,1.1,1.18]){
  const h=.21+.18*Math.abs(Math.sin(u*18));
  w.box(f,u,.344,y+1.097-h/2,.035,.015,h,0x8f6144,3);
 }
}

function hydrant(w,a,grade,road,t){
 const A=road.at(t-12.18,-7.22),B=road.at(t-14.78,-7.22);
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
