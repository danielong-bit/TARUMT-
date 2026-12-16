import {gatePlacement} from './gate-model.mjs';
import {gateGlass,galvanisedRail} from './campus-materials.mjs';
// Gate 1, redrawn from the June 2026 photograph and matching aerial photograph.
// Meshes, text atlas and lighting are original. No photographs are projected in-game.
export function buildGate(T,a,gx,gz){
const {scene,present,after,flat,box,mat,block,sign,rng}=a;
const steel=new T.MeshStandardMaterial({color:'#282c2b',metalness:.43,roughness:.51});
const roof=new T.MeshStandardMaterial({color:'#727f82',metalness:.5,roughness:.44});
const wood=mat('gate soffit','#a09285'), foot=mat('gate curb concrete','#b0aea2'), white=mat('gate road paint','#d3d0c0'), whiteboard=mat('gate gray metal','#c2c3ba');
const rubber=mat('black asphalt paint','#414643'), asphalt=mat('gate asphalt','#575951');
const brick=a.canvasMat('Gate 1 terracotta setts','#a28477',(ctx,w,h)=>{
 for(let y=0;y<h;y+=12)for(let x=-18;x<w;x+=24){
  const v=46+rng()*14;
  ctx.fillStyle='hsl(15,49%,'+v+'%)';
  ctx.fillRect(x+((y/12|0)%2)*12,y,23,11);
 }
},[7,1]);

const rust=mat('gate stain rust','#64483a'), moss=mat('oxide moss','#4c5536');
const darkGlass=gateGlass(T), broken=gateGlass(T,true), galvanised=galvanisedRail(T);
const rimY=6.2, rx=10.1, rz=3.65, n=88;
function ellipse(x,y,z,rx,rz,h,m,group=scene){
 const q=new T.Mesh(new T.CylinderGeometry(1,1,h,64),m);q.scale.set(rx,1,rz);q.position.set(x,y,z);q.castShadow=h>.1;q.receiveShadow=true;group.add(q);return q;
}
const rodGeo=new T.CylinderGeometry(1,1,1,12), rods=new Map();
function pole(x,y,z,r,h,m,group=scene){
 const q=new T.Mesh(rodGeo,m);q.position.set(x,y,z);q.scale.set(r,h,r);q.castShadow=true;q.receiveShadow=true;group.add(q);
 const key=m.uuid+':'+group.uuid;
 if(!rods.has(key))rods.set(key,{m,group,list:[]});
 rods.get(key).list.push(q);return q;
}
function rod(A,B,r,m,group=scene){const va=new T.Vector3(...A), vb=new T.Vector3(...B), h=va.distanceTo(vb);const q=pole(0,0,0,r,h,m,group);q.position.copy(va).lerp(vb,.5);q.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),vb.sub(va).normalize());return q;}
// Wide apron, stripes and pale central island read the same from both directions.
flat(gx,gz+3.8,28.1,23.1,asphalt,.089);
for(let j=-1;j<=3;j++)flat(gx,gz+1.9+j*3.65,27.9,1.58,brick,.095);
ellipse(gx,.103,gz+9.2,2.68,4.86,.012,foot);
const stone=a.canvasMat('pale entrance herringbone','#beb8a3',(c,w,h)=>{for(let y=0;y<h;y+=12)for(let x=-28;x<w;x+=27){c.fillStyle='hsl(41,11%,'+(65+rng()*9)+'%)';c.fillRect(x+(y%24?13:0),y,26,11);}},[3,3]);
ellipse(gx,.109,gz+8.9,2.50,4.59,.009,stone);

for(const d of [-1,1]){
 for(const offset of [4.65,8.35])for(const start of [8.2,12.7])flat(gx+d*offset,gz+start,.105,2.25,white,.108);
 for(let j=0;j<4;j++)flat(gx+d*6.2,gz+1.8+j*2.6,.10,1.39,white,.107);
}
// Broad apron's stop bars and directional arrows on both sides of the island.
for(const s of [-1,1]){
 const clip=gx+s*6.51;
 flat(clip,gz+4.69,7.45,.151,white,.111);
 for(const x of [clip-1.71,clip+1.71]){
   flat(x,gz+7.3,.2,1.72,white,.111);
   for(const side of [-1,1]){
     const arm=flat(x+side*.257,gz+7.3+s*.625,.179,.852,white,.113);
     if(arm?.rotation)arm.rotation.z=side*s*.785;
   }
 }
}
const originalScene=new Set(scene.children),originalPresent=new Set(present.children);
ellipse(gx,.155,gz,2.74,3.35,.24,foot);
ellipse(gx,.283,gz,2.47,3.09,.07,stone);
for(const d of [-1,1]){
 for(const end of [-1,1]){
  const xx=gx+d*(a.gateVisual?8.71:8.87),zz=gz+end*(a.gateVisual?1.57:1.82);
  pole(xx,3.115,zz,.092,6.23,steel);block(xx,zz,.22,.22);
 }
}
ellipse(gx,rimY-.21,gz,rx,rz,.20,wood);
ellipse(gx,rimY-.08,gz,rx+0.06,rz+.04,.13,roof);
ellipse(gx,rimY+.02,gz,rx-.08,rz-.04,.12,roof);
const ringPos=[],ringUv=[],ringIDs=[];
for(let i=0;i<=n;i++){const th=i/n*2*Math.PI-Math.PI*.5;
 const x=gx+rx*Math.cos(th),z=gz+rz*Math.sin(th);
 ringPos.push(x,rimY-.035,z,x,rimY+.495,z);ringUv.push(i/n,0,i/n,1);
 if(i<n){let j=2*i;ringIDs.push(j,j+1,j+3,j,j+3,j+2);}
}
const fasciaGeo=new T.BufferGeometry();fasciaGeo.setAttribute('position',new T.Float32BufferAttribute(ringPos,3));fasciaGeo.setAttribute('uv',new T.Float32BufferAttribute(ringUv,2));fasciaGeo.setIndex(ringIDs);fasciaGeo.computeVertexNormals();
const fasciaMat=new T.MeshStandardMaterial({color:'#343940',side:T.DoubleSide,roughness:.76});
function atlas(w,h,paint){if(typeof document==='undefined')return null;const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t;}
const f=atlas(4096,128,(c,w,h)=>{c.fillStyle='#343940';c.fillRect(0,0,w,h);c.fillStyle='#697075';c.fillRect(0,94,w,34);c.fillStyle='#8a908e';c.fillRect(0,94,w,2);
c.save();c.translate(w*.5,0);c.scale(-1,1);c.fillStyle='#ece8dc';c.font='bold 60px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('UNIVERSITI PENGURUSAN DAN TEKNOLOGI TUNKU ABDUL RAHMAN',0,54,w*.365);c.restore();});
if(f){fasciaMat.map=f;fasciaMat.color.set('#ffffff');}
const fas=new T.Mesh(fasciaGeo,fasciaMat);fas.receiveShadow=true;scene.add(fas);
ellipse(gx,rimY+.475,gz,rx-.035,rz-.04,.075,roof);
for(let j=-6;j<=6;j++){const depth=rz*Math.sqrt(Math.max(0,1-Math.pow(j*1.31/rx,2)))*1.94;box(gx+j*1.31,rimY-.327,gz,.027,.012,depth,wood);}
const bx=gx, bz=gz+.15, rr=2.42, rrLower=1.55, guardZ=1.42, panels=20;
const mullion=mat('tower glass mullions','#313b37'), sill=mat('brushed metal','#939d98');
for(const [y,h] of [[.36,.19],[2.64,.24],[5.25,.18],[5.76,.36]])ellipse(bx,y,bz,(y<.5?rrLower:rr)+.11,(y<.5?guardZ*.92:guardZ)+.09,h,y===2.64?sill:y>5.4?wood:steel);
for(const sx of [-1,1])for(const sz of [-1,1]){
 const o=box(bx+sx*2.04,1.52,bz+sz*.68,.087,2.32,.11,mullion);o.castShadow=true;
}
const center=box(bx,1.61,bz-.28,.98,2.45,.72,mat('guard interior','#60796f'));center.castShadow=false;
box(bx,1.1,bz+.52,1.58,.12,.46,wood);box(bx,3.31,bz+.18,1.62,.1,.68,wood);
const desk=mat('guard laminate','#aaa18c'), monitor=mat('guard electronics','#303335'), paper=mat('guard paper','#cac5b6');
box(bx,2.68,bz+.05,3.61,.07,2.62,sill);
for(const floor of [0,2.62]){
 box(bx-.62,1.08+floor,bz+.41,1.07,.06,.61,desk);
 box(bx-.62,.72+floor,bz+.39,1.02,.65,.52,mullion);
 const display=box(bx-.72,1.35+floor,bz+.35,.48,.32,.065,monitor,-.15);display.rotation.x=-.05;
 box(bx-.72,1.16+floor,bz+.37,.11,.15,.12,monitor);
 box(bx-.29,1.122+floor,bz+.53,.24,.008,.18,paper,.23);
 box(bx+.36,.79+floor,bz-.39,.48,.47,.16,monitor);
 box(bx+.36,.54+floor,bz-.35,.53,.075,.51,mullion);
 box(bx+.36,.40+floor,bz-.36,.057,.32,.06,galvanised);
}
for(let i=0;i<panels;i++){
 const ang=j=>2*Math.PI*j/panels;
 for(const [lo,hi] of [[.48,2.52],[2.78,5.17]]){
 const narrow=lo<1;
 const at=(j,y)=>[bx+(narrow?rrLower:rr)*Math.cos(ang(j)),y,bz+guardZ*(narrow?.92:1)*Math.sin(ang(j))];
 const p=at(i,(hi+lo)/2);pole(p[0],p[1],p[2],i%5===0?.057:.024,hi-lo,mullion);
 const v=[...at(i,lo),...at(i+1,lo),...at(i+1,hi),...at(i,hi)];
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex([0,1,2,0,2,3]);geo.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,1,0,0,0],2));geo.computeVertexNormals();
 present.add(new T.Mesh(geo,darkGlass));
 if((i+Number(lo>2))%4!==0)after.add(new T.Mesh(geo,broken));
 else{
  const a0=at(i,lo),a1=at(i+1,lo),b1=at(i+1,hi),b0=at(i,hi);
  const sh=new T.BufferGeometry(), pp=[...a0,...a1,a0[0]*.53+a1[0]*.47,lo+(hi-lo)*.36,a0[2]*.53+a1[2]*.47,
                       ...b0,...b1,b0[0]*.64+b1[0]*.36,hi-(hi-lo)*.24,b0[2]*.64+b1[2]*.36];
  sh.setAttribute('position',new T.Float32BufferAttribute(pp,3));sh.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,.47,.64,0,0,1,0,.36,.24],2));sh.computeVertexNormals();after.add(new T.Mesh(sh,broken));
 }
 }
}
block(gx,gz,4.62,4.35);
for(const dx of [-1.06,0,1.06]){
 box(bx+dx,1.73,bz+1.30,.036,1.64,.038,mullion);
 box(bx+dx,3.96,bz+1.46,.033,2.25,.038,mullion);
}
box(bx,1.14,bz+1.32,2.09,.043,.044,galvanised);
for(const side of [-1,1]){
 box(bx+side*.112,1.13,bz+1.37,.035,.32,.12,galvanised);
 box(bx+side*.112,1.29,bz+1.35,.073,.046,.09,mullion);
}
for(let i=0;i<3;i++){
 const h=.012+i*.019;
 box(bx,h+.27,bz+1.97+i*.13,2.23-i*.09,.017,.12,galvanised);
}
box(bx,2.63,bz+1.47,2.58,.11,.035,sill);
// Custom wordmark (not the official coat of arms), signage and small fixtures.
const board=atlas(1024,256,(c,w,h)=>{c.fillStyle='#e8e4d7';c.fillRect(0,0,w,h);
if(a.gateMark){const im=a.gateMark,sc=Math.min((w-38)/im.width,(h-25)/im.height);c.drawImage(im,(w-im.width*sc)/2,(h-im.height*sc)/2,im.width*sc,im.height*sc);return;}
c.textAlign='center';c.textBaseline='middle';
c.font='bold 138px Arial,sans-serif';c.fillStyle='#a23939';c.fillText('TAR',w*.351,95);c.fillStyle='#266785';c.fillText('UMT',w*.651,95);
c.fillStyle='#32362f';c.font='bold 34px Arial,sans-serif';c.fillText('TUNKU ABDUL RAHMAN UNIVERSITY',w/2,182,965);c.fillText('OF MANAGEMENT AND TECHNOLOGY',w/2,221,965);});
const word=new T.Mesh(new T.PlaneGeometry(3.56,.97),new T.MeshStandardMaterial({color:'#e0dad0',map:board,roughness:.78}));word.position.set(bx,5.28,bz+1.53);scene.add(word);
// The low legacy sign hung into an otherwise valid sidestep. Keep the
// normal fallback as it was; clamp the Aftermath plate to the existing west
// approach-side canopy post, above the walking envelope and facing arrival.
const gatePlate={background:'#2d4250'};
if(!a.gateVisual){
 const normalPlate=sign('GATE 1',gx-7.35,1.77,gz+1.93,1.4,.45,gatePlate);
 if(normalPlate?.isObject3D)present.add(normalPlate);
}
const plateX=gx-(a.gateVisual?8.71:8.87),plateZ=gz+(a.gateVisual?1.57:1.82),plateY=2.43;
const weatheredPlate=sign('GATE 1',plateX,plateY,plateZ+.129,1.4,.45,gatePlate);
if(weatheredPlate?.isObject3D)after.add(weatheredPlate);
for(const y of [plateY-.135,plateY+.135]){
 const clamp=box(plateX,y,plateZ+.046,.264,.065,.160,steel);
 clamp.name='Gate 1 / weathered plate clamp';after.add(clamp);
}
sign('PARK AT YOUR OWN RISK',bx-.58,.86,bz+1.33,1.10,.39,{background:'#443c49'});
sign('NO ENTRY WITHOUT PASS',bx+.56,.86,bz+1.331,1.12,.39,{background:'#d2d0c6',color:'#3e3532'});
// Recessed soffit lights on the concrete underside, thin open folding fence edges.
for(const dx of [-6,-3,3,6]){
 const lit=box(gx+dx,rimY-.322,gz+.11,.52,.025,.17,whiteboard);lit.castShadow=false;
}
for(const s of [-1,1]){
 for(let k=0;k<20;k++){const x=gx+s*(7.55+k*.32),z=gz+2.1;const nx=x+s*.32;
  for(const y of [.09,.48,.86]){rod([x,y,z],[nx,y+.35,z],.015,steel);rod([x,y+.35,z],[nx,y,z],.015,steel);}
  const upright=pole(x,.66,z,.019,1.25,steel);upright.rotation.z=s*.06;
 }
 block(gx+s*10.72,gz+2.1,6.34,.16);
 for(let k=0;k<4;k++){
 const x=gx+s*(2.85+k*1.07),z=gz+2.95+(k%2===0?.42:-.16);
 const base=box(x,.10,z,.30,.048,.30,rubber);present.add(base);
 const cone=new T.Mesh(new T.CylinderGeometry(.045,.135,.48,11),mat('orange cone','#ab4c2c'));cone.position.set(x,.354,z);present.add(cone);
 const tape=new T.Mesh(new T.CylinderGeometry(.075,.090,.10,11),white);tape.position.set(x,.39,z);present.add(tape);
 }
 const pivot=[gx+s*4.6,.97,gz-2.83];pole(pivot[0],.56,pivot[2],.082,.96,steel);
 rod(pivot,[pivot[0]+s*.38,3.22,pivot[2]-.79],.044,white,present);
 // Both weathered arms have snapped off their hinges. Rest them on
 // the .089 apron (plus .039 radius), below a walking stride, without
 // changing their plan outlines, hinge posts or the Present barriers.
 rod([pivot[0],.134,pivot[2]],[pivot[0]+s*1.44,.128,pivot[2]-.21],.039,rust,after);
}
for(const s of [-1,1]){
 for(let j=0;j<6;j++){
  const z=gz+5.1+j*.53,x=gx+s*10.87;
  box(x,.101,z,.27,.032,.478,steel);
  for(let n=0;n<3;n++)box(x,.12,z+(n-1)*.105,.243,.012,.031,foot);
 }
}
for(let i=0;i<31;i++){
 const x=gx+(rng()-.5)*21,z=gz+2+rng()*14;const o=box(x,.126,z,.075+rng()*.22,.022,.055+rng()*.12,rng()<.42?rust:moss,rng()*6.28);after.add(o);
}
for(const {m,group,list} of rods.values()){
 if(list.length<3)continue;const mesh=new T.InstancedMesh(rodGeo,m,list.length);mesh.castShadow=true;mesh.receiveShadow=true;
 list.forEach((q,i)=>{q.updateMatrix();mesh.setMatrixAt(i,q.matrix);q.removeFromParent();});
 mesh.computeBoundingSphere();group.add(mesh);
}
if(a.gateVisual){
 // The existing weathered booth is still available in Aftermath. Apron and
 // all original collision registrations remain shared by the two timelines.
 for(const o of [...scene.children])if(!originalScene.has(o))after.add(o);
 for(const o of [...present.children])if(!originalPresent.has(o))o.removeFromParent();
 present.add(gatePlacement(a.gateVisual,gx,gz,a.lite,a.gateMark));
}
return {center:[gx,gz],radius:[rx,rz],booth:[rr,guardZ]};
}
