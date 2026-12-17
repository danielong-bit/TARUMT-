import {makeNightMask,nightSign} from './campus-night-signs.mjs';
import {BOOM_ANCHOR,buildGateBoom} from './gate1-boom.mjs';
import {gateAngle,gatePoint} from './gate-alignment.mjs';
import {buildGateApronMotif} from './gate-apron-motif.mjs';
import {buildGateNotices,drawGateNotices} from './gate-notices.mjs';
import {gatePlacement} from './gate-model.mjs';
import {gateGlass,galvanisedRail} from './campus-materials.mjs';

const apronWidth=28.1, apronDepth=23.1, bandWidth=27.9, bandDepth=1.58;
const apronRepeat=[7,5.75], neutralPatternSize=240, settCanvasSize=256;
// Match the underlying grey pavers' drawing density in both directions.
const bandRepeat=[
 apronRepeat[0]*neutralPatternSize*bandWidth/(apronWidth*settCanvasSize),
 apronRepeat[1]*neutralPatternSize*bandDepth/(apronDepth*settCanvasSize),
];

function finishApronInset(T,motif,stone,lite){
 if(typeof document==='undefined')return;
 // Existing single inset mesh and UVs; the aerial establishes grey panels
 // with pale trim and unbordered rounded ends, not a surveyed panel layout.
 const canvas=document.createElement('canvas'),w=canvas.width=336,h=canvas.height=592;
 const c=canvas.getContext('2d');
 c.fillStyle='#a1a39e';c.fillRect(0,0,w,h);
 for(let y=0;y<h;y+=10)for(let x=(y%20?-6:0);x<w;x+=13){
  const n=(Math.imul(x+73,0x45d9f3b)^Math.imul(y+17,0x119de1f3))>>>0;
  c.fillStyle='hsl(44,3%,'+(67+n%5)+'%)';c.fillRect(x+.5,y+.5,12,9);
 }
 const uv=motif.geometry.attributes.uv;
 const trace=()=>{
  c.beginPath();
  for(let i=0;i<uv.count;i++){
   const x=uv.getX(i)*w,y=(1-uv.getY(i))*h;
   if(i)c.lineTo(x,y);else c.moveTo(x,y);
  }
  c.closePath();
 };
 c.save();trace();c.clip();
 c.strokeStyle='#d0cec5';c.lineWidth=12;
 c.save();c.beginPath();c.rect(0,h*.185,w,h*.62);c.clip();trace();c.stroke();c.restore();
 c.lineWidth=6;c.beginPath();
 // Align the transverse finish to the existing inset's stagger. These
 // proportions are only for the texture and do not alter any geometry.
 for(const [west,east] of [[.20,.18],[.32,.25],[.45,.36],[.60,.49],[.72,.64],[.82,.81]]){
  c.moveTo(0,(1-west)*h);c.lineTo(w,(1-east)*h);
 }
 c.stroke();c.restore();
 const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=lite?2:8;
 motif.material=stone.clone();motif.material.map=t;
}

// Gate 1, redrawn from the June 2026 photograph and matching aerial photograph.
// Meshes, text atlas and lighting are original. No photographs are projected in-game.
export function buildGate(T,a,gx,gz){
const {scene,present,after,flat,box,mat,block,sign,rng}=a;
const steel=new T.MeshStandardMaterial({color:'#282c2b',metalness:.43,roughness:.51});
const roof=new T.MeshStandardMaterial({color:'#727f82',metalness:.5,roughness:.44});
const wood=mat('gate soffit','#a09285'), foot=mat('gate curb concrete','#b0aea2'), white=mat('gate road paint','#d3d0c0'), whiteboard=mat('gate gray metal','#c2c3ba');
const rubber=mat('black asphalt paint','#414643'),asphalt=mat('gate asphalt','#575951');
const brick=a.canvasMat('Gate 1 terracotta setts','#a08b7f',(ctx,w,h)=>{
 // The apron photos show interlocking blocks, not long brick setts.
 // Preserve the random sample count so downstream weathered props stay put.
 const hex=[[0,6],[3.6,0],[10.9,0],[14.5,6],[10.9,12],[3.6,12]];
 for(let y=0;y<h;y+=12)for(let x=-18;x<w;x+=24){
  const v=49.5+rng()*8.5;
  for(let j=0;j<2;j++){
   const ox=x+j*12+(y%24?6:0),oy=y+(j?6:0);
   for(const wrap of [-h,0,h]){
    ctx.fillStyle='hsl(17,38%,'+(v+j*1.3)+'%)';ctx.beginPath();
    for(const [i,[u,k]] of hex.entries()){
     const xx=ox+.5+u*.92,yy=oy+wrap+.45+k*.925;
     if(i)ctx.lineTo(xx,yy);else ctx.moveTo(xx,yy);
    }
    ctx.closePath();ctx.fill();
   }
  }
 }
},bandRepeat);

// The February/June front angles and the reverse photo show grey
// interlocking blocks between the salmon bands, not a second asphalt sheet.
// Generate the neutral infill independently of the scene RNG.
let apron=asphalt;
if(typeof document!=='undefined'){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=settCanvasSize;
 const c=canvas.getContext('2d'),w=neutralPatternSize,h=w;c.scale(settCanvasSize/w,settCanvasSize/h);
 c.fillStyle='#676863';c.fillRect(0,0,w,h);
 const hex=[[0,6],[3.6,0],[10.9,0],[14.5,6],[10.9,12],[3.6,12]];
 for(let y=0;y<h;y+=12)for(let x=-18;x<w;x+=24){
  for(let j=0;j<2;j++){
   const ox=x+j*12+(y%24?6:0),oy=y+(j?6:0);
   const code=(Math.imul(x+319,0x45d9f3b)^Math.imul(y+j+23,0x119de1f3))>>>0;
   c.fillStyle='hsl(40,3%,'+(45+code%5)+ '%)';
   for(const wrap of [-h,0,h]){
    c.beginPath();
    for(const [i,[u,k]] of hex.entries()){
     const xx=ox+.5+u*.92,yy=oy+wrap+.45+k*.925;
     if(i)c.lineTo(xx,yy);else c.moveTo(xx,yy);
    }
    c.closePath();c.fill();
   }
  }
 }
 const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;
 t.repeat.set(...apronRepeat);t.anisotropy=a.lite?2:8;
 apron=asphalt.clone();apron.map=t;
}

const rust=mat('gate stain rust','#64483a'), moss=mat('oxide moss','#4c5536');
const darkGlass=gateGlass(T), broken=gateGlass(T,true), galvanised=galvanisedRail(T);
const rimY=6.2, rx=10.1, rz=3.65, n=88;
// Local positions of the installed gate-front leaves, measured from its
// embedded Blender mesh. The no-asset fallback has a wider procedural leaf.
const fittedLeaf={start:7.40,pitch:.39,tips:12,z:1.72};
const fittedEnd=fittedLeaf.start+fittedLeaf.pitch*(fittedLeaf.tips-1);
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
// The wide apron, stripe bands and decorative inset are common to both eras.
flat(gx,gz+3.8,apronWidth,apronDepth,apron,.089);
for(let j=-1;j<=3;j++)flat(gx,gz+1.9+j*3.65,bandWidth,bandDepth,brick,.095);
// First inside stripe: 41974 shows more red paving between booth and
// the already modelled speed hump. Keep it on the flat apron.
flat(gx,gz-5.4,bandWidth,bandDepth,brick,.095);
const stone=a.canvasMat('pale entrance herringbone','#beb8a3',(c,w,h)=>{for(let y=0;y<h;y+=12)for(let x=-28;x<w;x+=27){c.fillStyle='hsl(41,11%,'+(65+rng()*9)+'%)';c.fillRect(x+(y%24?13:0),y,26,11);}},[3,3]);
const apronInset=buildGateApronMotif(T,stone,gx,gz);
finishApronInset(T,apronInset,stone,a.lite);
scene.add(apronInset);

for(const d of [-1,1]){
 for(const offset of [4.65,8.35])for(const start of [9.85,12.7])flat(gx+d*offset,gz+start,.105,2.25,white,.108);
 for(let j=0;j<4;j++)flat(gx+d*6.2,gz+1.8+j*2.6,.10,1.39,white,.107);
}
// Broad apron's stop bars and directional arrows on both sides of the island.
for(const s of [-1,1]){
 const clip=gx+s*6.51;
 flat(clip,gz+4.69,7.45,.151,white,.111);
 for(const x of [clip-1.71,clip+1.71]){
   const shaft=flat(x,gz+7.3,.2,1.72,white,.111);
   if(shaft?.isObject3D)shaft.name='Gate 1 / lane arrow shaft';
   for(const side of [-1,1]){
     const arm=flat(x+side*.299,gz+7.3+s*.625,.179,.852,white,.113);
     if(arm?.rotation){arm.rotation.z=-side*s*Math.PI/4;arm.name='Gate 1 / lane arrow head';}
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
const noticeTexture=atlas(640,144,drawGateNotices);
const legacyNotice=buildGateNotices(T,noticeTexture);legacyNotice.position.set(gx,0,gz);scene.add(legacyNotice);
// Recessed soffit lights on the concrete underside, thin open folding fence edges.
for(const dx of [-6,-3,3,6]){
 const lit=box(gx+dx,rimY-.322,gz+.11,.52,.025,.17,whiteboard);lit.castShadow=false;
}
const weatheredLeaves=a.gateVisual?new T.Group():scene;
if(a.gateVisual){
 weatheredLeaves.name='Gate 1 / aligned weathered stowed leaves';
 scene.add(weatheredLeaves);
}
for(const s of [-1,1]){
 const bays=a.gateVisual?fittedLeaf.tips-1:20;
 const start=a.gateVisual?fittedLeaf.start:7.55,span=a.gateVisual?fittedLeaf.pitch:.32;
 const z=gz+(a.gateVisual?fittedLeaf.z:2.1);
 for(let k=0;k<bays;k++){
  const x=gx+s*(start+k*span),nx=x+s*span;
  for(const y of [.09,.48,.86]){rod([x,y,z],[nx,y+.35,z],.015,steel,weatheredLeaves);rod([x,y+.35,z],[nx,y,z],.015,steel,weatheredLeaves);}
  const upright=pole(x,.66,z,.019,1.25,steel,weatheredLeaves);upright.rotation.z=s*.06;
 }
 if(a.gateVisual){
  pole(gx+s*fittedEnd,.66,z,.019,1.25,steel,weatheredLeaves);
  // Both visible eras use the measured leaf span, not the longer fallback.
  // .05 clearance covers lattice ends and the visual caps before body radius.
  block(gx+s*(fittedLeaf.start+fittedEnd)*.5,z,fittedEnd-fittedLeaf.start+.10,.10);
 }else block(gx+s*10.72,z,6.34,.16);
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
 // The weathered booth remains in Aftermath; its stowed gates and shared
 // collision align with the present model rather than the no-GLB fallback.
 for(const o of [...scene.children])if(!originalScene.has(o))after.add(o);
 for(const o of [...present.children])if(!originalPresent.has(o))o.removeFromParent();
 const current=gatePlacement(a.gateVisual,gx,gz,a.lite,a.gateMark);
 const boom=buildGateBoom(T);
 boom.userData.gradeAnchor=gatePoint(gx+BOOM_ANCHOR.u,gz+BOOM_ANCHOR.v,gateAngle,[gx,gz]);
 current.add(buildGateNotices(T,noticeTexture,true),boom);
 // The June reference shows pale tips on the two dark accordion leaves.
 // Cap only the existing stowed leaf nodes: the open lanes and all existing
 // footprints stay untouched, and the coating is not applied to the canopy.
 const caps=new T.InstancedMesh(new T.ConeGeometry(.036,.075,4),
   mat('Gate 1 folded steel tips','#727976'),2*fittedLeaf.tips),tip=new T.Matrix4();
 let i=0;
 for(const side of [-1,1])for(let j=0;j<fittedLeaf.tips;j++)
  caps.setMatrixAt(i++,tip.makeTranslation(side*(fittedLeaf.start+fittedLeaf.pitch*j),1.27,fittedLeaf.z));
 caps.name='Gate 1 / stowed leaf tips';caps.receiveShadow=true;
 caps.computeBoundingSphere();current.add(caps);
 const points=[[4.25,5.837,-1.19],[6.53,5.837,-.81],[5.69,5.837,1.21]];
 const housing=new T.MeshStandardMaterial({color:'#555450',roughness:.6});
 const lens=new T.MeshStandardMaterial({color:'#f1e5cb',emissive:'#ffe1a8',emissiveIntensity:0,roughness:.59});
 nightSign(lens,1.85,{colour:'#ffe1a8'});
 const light=new T.Group();light.name='Gate 1 / triangular canopy fixture';
 const unit=new T.BoxGeometry(1,1,1);
 for(let i=0;i<3;i++){
  const a=new T.Vector3(...points[i]),b=new T.Vector3(...points[(i+1)%3]),axis=b.clone().sub(a);
  for(const [m,y,w,h] of [[housing,.015,.076,.031],[lens,-.006,.041,.014]]){
   const strip=new T.Mesh(unit,m);strip.position.copy(a).lerp(b,.5);
   strip.position.y+=y;strip.scale.set(axis.length()+.034,h,w);
   strip.rotation.y=-Math.atan2(axis.z,axis.x);light.add(strip);
  }
 }
 current.add(light);
 // The campus-facing photograph shows a narrow brick spine through both
 // storeys. Set its limits against the GLB glass/soffit and existing island.
 const rearBrick=a.canvasMat('Gate 1 rear pier brick','#936755',(c,w,h)=>{
  c.fillStyle='#646055';c.fillRect(0,0,w,h);
  for(let j=0;j<32;j++)for(let i=-1;i<4;i++){
   const x=w/4*(i+(j%2)*.5),y=h*j/32;
   c.fillStyle=['#a17059','#99674f','#a67964','#936856'][(i+1+j*3)%4];
   c.fillRect(x+.6,y+.6,w/4-1.2,h/32-1.2);
  }
 },[1,1]);
 const spine=new T.Mesh(new T.BoxGeometry(.94,5.60,.57),rearBrick);
 spine.name='Gate 1 / campus-facing brick spine';spine.position.set(0,3.04,-1.345);
 spine.castShadow=spine.receiveShadow=true;current.add(spine);
 // Keep the long Malay name legible on the original curved fascia.
 const drawFascia=(c,w,h)=>{
  c.fillStyle='#f2ecdc';c.textBaseline='middle';c.textAlign='center';
  c.font='bold 80px Arial, sans-serif';
  c.fillText('UNIVERSITI PENGURUSAN DAN TEKNOLOGI TUNKU ABDUL RAHMAN',w/2,h*.54,w*.97);
 };
 const title=atlas(3072,128,(c,w,h)=>{c.fillStyle='#3b3d3b';c.fillRect(0,0,w,h);drawFascia(c,w,h);});
 if(title){
  const p=[],uv=[],tri=[];
  for(let i=0;i<=48;i++){
   const t=i/48,k=(t-.5)*2.11,x=10.105*Math.sin(k),z=3.676*Math.cos(k);
   p.push(x,6.17,z,x,6.555,z);uv.push(t,0,t,1);
   if(i<48){const j=i*2;tri.push(j,j+2,j+1,j+1,j+2,j+3);}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(tri);g.computeVertexNormals();
  const m=new T.MeshStandardMaterial({map:title,roughness:.85,emissive:'#161613'});
  const ink=makeNightMask(T,3072,128,drawFascia);if(ink)nightSign(m,1.1,{mask:ink,colour:'#f3f5ff'});
  const print=new T.Mesh(g,m);print.name='Gate 1 / curved Malay fascia lettering';print.receiveShadow=true;
  current.add(print);
 }
 present.add(current);
}
return {center:[gx,gz],radius:[rx,rz],booth:[rr,guardZ]};
}
