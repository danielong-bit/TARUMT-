import {buildNow} from "./build-stages.mjs";
import {makeNightMask,nightSign} from "./campus-night-signs.mjs";
import {BOOM_ANCHOR,buildGateBoom} from "./gate1-boom.mjs";
import {gateAngle,gatePoint} from "./gate-alignment.mjs";
import {buildGateApronMotif} from "./gate-apron-motif.mjs";
import {buildGateNotices,drawGateNotices} from "./gate-notices.mjs";
import {gatePlacement} from "./gate-model.mjs";
import {gateGlass,galvanisedRail} from "./campus-materials.mjs";

const apronW=28.1,apronD=23.1,bandW=27.9,bandD=1.58,apronRep=[7,5.75],patSz=240,settSz=256;
const bandRep=[apronRep[0]*patSz*bandW/(apronW*settSz),apronRep[1]*patSz*bandD/(apronD*settSz)];
const HEX=[[0,6],[3.6,0],[10.9,0],[14.5,6],[10.9,12],[3.6,12]];
function paintHex(ctx,w,h,fillAt){
 for(let y=0;y<h;y+=12)for(let x=-18;x<w;x+=24)for(let j=0;j<2;j++){
  const ox=x+j*12+(y%24?6:0),oy=y+(j?6:0),col=fillAt(x,y,j);
  for(const wrap of [-h,0,h]){
   ctx.fillStyle=col;ctx.beginPath();
   for(const [i,[u,k]] of HEX.entries()){const xx=ox+.5+u*.92,yy=oy+wrap+.45+k*.925;i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy);}
   ctx.closePath();ctx.fill();
  }
 }
}
function finishApronInset(T,motif,stone,lite){
 if(typeof document>"u")return;
 const cv=document.createElement("canvas"),w=cv.width=336,h=cv.height=592,c=cv.getContext("2d");
 c.fillStyle="#a1a39e";c.fillRect(0,0,w,h);
 for(let y=0;y<h;y+=10)for(let x=y%20?-6:0;x<w;x+=13){
  const n=(Math.imul(x+73,73244475)^Math.imul(y+17,295559667))>>>0;
  c.fillStyle=`hsl(44,3%,${67+n%5}%)`;c.fillRect(x+.5,y+.5,12,9);
 }
 const uv=motif.geometry.attributes.uv,trace=()=>{c.beginPath();for(let i=0;i<uv.count;i++){const x=uv.getX(i)*w,y=(1-uv.getY(i))*h;i?c.lineTo(x,y):c.moveTo(x,y);}c.closePath();};
 c.save();trace();c.clip();c.strokeStyle="#d0cec5";c.lineWidth=12;
 c.save();c.beginPath();c.rect(0,h*.185,w,h*.62);c.clip();trace();c.stroke();c.restore();
 c.lineWidth=6;c.beginPath();
 for(const [we,ea] of [[.2,.18],[.32,.25],[.45,.36],[.6,.49],[.72,.64],[.82,.81]]){c.moveTo(0,(1-we)*h);c.lineTo(w,(1-ea)*h);}
 c.stroke();c.restore();
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=lite?2:8;motif.material=stone.clone();motif.material.map=t;
}
export function buildGate(...args){return buildNow(buildGateStages(...args));}
export function* buildGateStages(T,a,gx,gz){
 const {scene,present,after,flat,box,mat,block,sign,rng}=a;
 const steel=new T.MeshStandardMaterial({color:"#282c2b",metalness:.43,roughness:.51});
 const roof=new T.MeshStandardMaterial({color:"#727f82",metalness:.5,roughness:.44});
 const [wood,foot,white,whiteboard,asphalt,rust,moss,mullion,sill,desk,monitor,paper]=[
  ["gate soffit","#a09285"],["gate curb concrete","#b0aea2"],["gate road paint","#d3d0c0"],["gate gray metal","#c2c3ba"],
  ["gate asphalt","#575951"],["gate stain rust","#64483a"],["oxide moss","#4c5536"],["tower glass mullions","#313b37"],
  ["brushed metal","#939d98"],["guard laminate","#aaa18c"],["guard electronics","#303335"],["guard paper","#cac5b6"]
 ].map(([n,c])=>mat(n,c));
 const brick=a.canvasMat("Gate 1 terracotta setts","#a08b7f",(ctx,w,h)=>{
  for(let y=0;y<h;y+=12)for(let x=-18;x<w;x+=24){
   const v=49.5+rng()*8.5;
   for(let j=0;j<2;j++){
    const ox=x+j*12+(y%24?6:0),oy=y+(j?6:0);
    for(const wrap of [-h,0,h]){
     ctx.fillStyle=`hsl(17,38%,${v+j*1.3}%)`;ctx.beginPath();
     for(const [i,[u,k]] of HEX.entries()){const xx=ox+.5+u*.92,yy=oy+wrap+.45+k*.925;i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy);}
     ctx.closePath();ctx.fill();
    }
   }
  }
 },bandRep);
 yield;
 let apron=asphalt;
 if(typeof document<"u"){
  const cv=document.createElement("canvas");cv.width=cv.height=settSz;const c=cv.getContext("2d");
  c.scale(settSz/patSz,settSz/patSz);c.fillStyle="#676863";c.fillRect(0,0,patSz,patSz);
  paintHex(c,patSz,patSz,(x,y,j)=>`hsl(40,3%,${45+(((Math.imul(x+319,73244475)^Math.imul(y+j+23,295559667))>>>0)%5)}%)`);
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...apronRep);t.anisotropy=a.lite?2:8;
  apron=asphalt.clone();apron.map=t;
 }
 const darkGlass=gateGlass(T),broken=gateGlass(T,!0),galvanised=galvanisedRail(T);
 const rimY=6.2,rx=10.1,rz=3.65,n=88,cylGeo=new T.CylinderGeometry(1,1,1,64),rodGeo=new T.CylinderGeometry(1,1,1,12),rods=new Map();
 const ellipse=(x,y,z,rx2,rz2,h,m,g=scene)=>{const q=new T.Mesh(cylGeo,m);q.scale.set(rx2,h,rz2);q.position.set(x,y,z);q.castShadow=h>.1;q.receiveShadow=!0;g.add(q);return q;};
 const pole=(x,y,z,r,h,m,g=scene)=>{const q=new T.Mesh(rodGeo,m);q.position.set(x,y,z);q.scale.set(r,h,r);q.castShadow=q.receiveShadow=!0;g.add(q);const k=m.uuid+":"+g.uuid;if(!rods.has(k))rods.set(k,{m,group:g,list:[]});rods.get(k).list.push(q);return q;};
 const rod=(A,B,r,m,g=scene)=>{const va=new T.Vector3(...A),vb=new T.Vector3(...B),q=pole(0,0,0,r,va.distanceTo(vb),m,g);q.position.copy(va).lerp(vb,.5);q.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),vb.sub(va).normalize());return q;};
 const atlas=(w,h,paint)=>{if(typeof document>"u")return null;const c=document.createElement("canvas");c.width=w;c.height=h;paint(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t;};
 flat(gx,gz+3.8,apronW,apronD,apron,.089);
 for(let j=-1;j<=3;j++)flat(gx,gz+1.9+j*3.65,bandW,bandD,brick,.095);
 flat(gx,gz-5.4,bandW,bandD,brick,.095);
 const stone=a.canvasMat("pale entrance herringbone","#beb8a3",(c,w,h)=>{for(let y=0;y<h;y+=12)for(let x=-28;x<w;x+=27){c.fillStyle=`hsl(41,11%,${65+rng()*9}%)`;c.fillRect(x+(y%24?13:0),y,26,11);}},[3,3]);
 const apronInset=buildGateApronMotif(T,stone,gx,gz);finishApronInset(T,apronInset,stone,a.lite);scene.add(apronInset);
 for(const d of [-1,1]){
  for(const off of [4.65,8.35])for(const st of [9.85,12.7])flat(gx+d*off,gz+st,.105,2.25,white,.108);
  for(let j=0;j<4;j++)flat(gx+d*6.2,gz+1.8+j*2.6,.1,1.39,white,.107);
  const clip=gx+d*6.51;flat(clip,gz+4.69,7.45,.151,white,.111);
  for(const x of [clip-1.71,clip+1.71]){
   const sh=flat(x,gz+7.3,.2,1.72,white,.111);if(sh?.isObject3D)sh.name="Gate 1 / lane arrow shaft";
   for(const s of [-1,1]){const arm=flat(x+s*.299,gz+7.3+d*.625,.179,.852,white,.113);if(arm?.rotation){arm.rotation.z=-s*d*Math.PI/4;arm.name="Gate 1 / lane arrow head";}}
  }
 }
 yield;
 const origS=new Set(scene.children),origP=new Set(present.children);
 ellipse(gx,.155,gz,2.74,3.35,.24,foot);ellipse(gx,.283,gz,2.47,3.09,.07,stone);
 for(const d of [-1,1])for(const e of [-1,1]){const xx=gx+d*(a.gateVisual?8.71:8.87),zz=gz+e*(a.gateVisual?1.57:1.82);pole(xx,3.115,zz,.092,6.23,steel);block(xx,zz,.22,.22);}
 ellipse(gx,rimY-.21,gz,rx,rz,.2,wood);ellipse(gx,rimY-.08,gz,rx+.06,rz+.04,.13,roof);ellipse(gx,rimY+.02,gz,rx-.08,rz-.04,.12,roof);
 const rP=[],rU=[],rI=[];
 for(let i=0;i<=n;i++){const th=i/n*2*Math.PI-Math.PI*.5;rP.push(gx+rx*Math.cos(th),rimY-.035,gz+rz*Math.sin(th),gx+rx*Math.cos(th),rimY+.495,gz+rz*Math.sin(th));rU.push(i/n,0,i/n,1);if(i<n){const j=2*i;rI.push(j,j+1,j+3,j,j+3,j+2);}}
 const fasciaMat=new T.MeshStandardMaterial({color:"#343940",side:T.DoubleSide,roughness:.76});
 const f=atlas(4096,128,(c,w,h)=>{c.fillStyle="#343940";c.fillRect(0,0,w,h);c.fillStyle="#697075";c.fillRect(0,94,w,34);c.fillStyle="#8a908e";c.fillRect(0,94,w,2);c.save();c.translate(w*.5,0);c.scale(-1,1);c.fillStyle="#ece8dc";c.font="bold 60px Arial,sans-serif";c.textAlign="center";c.textBaseline="middle";c.fillText("UNIVERSITI PENGURUSAN DAN TEKNOLOGI TUNKU ABDUL RAHMAN",0,54,w*.365);c.restore();});
 if(f){fasciaMat.map=f;fasciaMat.color.set("#ffffff");}
 const fas=new T.Mesh(new T.BufferGeometry().setAttribute("position",new T.Float32BufferAttribute(rP,3)).setAttribute("uv",new T.Float32BufferAttribute(rU,2)).setIndex(rI),fasciaMat);
 fas.geometry.computeVertexNormals();fas.receiveShadow=!0;scene.add(fas);
 ellipse(gx,rimY+.475,gz,rx-.035,rz-.04,.075,roof);
 for(let j=-6;j<=6;j++)box(gx+j*1.31,rimY-.327,gz,.027,.012,rz*Math.sqrt(Math.max(0,1-(j*1.31/rx)**2))*1.94,wood);
 const bx=gx,bz=gz+.15,rr=2.42,rrL=1.55,gZ=1.42,panels=20;
 for(const [y,h] of [[.36,.19],[2.64,.24],[5.25,.18],[5.76,.36]])ellipse(bx,y,bz,(y<.5?rrL:rr)+.11,(y<.5?gZ*.92:gZ)+.09,h,y===2.64?sill:y>5.4?wood:steel);
 for(const sx of [-1,1])for(const sz of [-1,1])box(bx+sx*2.04,1.52,bz+sz*.68,.087,2.32,.11,mullion).castShadow=!0;
 box(bx,1.61,bz-.28,.98,2.45,.72,mat("guard interior","#60796f")).castShadow=!1;
 box(bx,1.1,bz+.52,1.58,.12,.46,wood);box(bx,3.31,bz+.18,1.62,.1,.68,wood);box(bx,2.68,bz+.05,3.61,.07,2.62,sill);
 for(const fl of [0,2.62]){
  box(bx-.62,1.08+fl,bz+.41,1.07,.06,.61,desk);box(bx-.62,.72+fl,bz+.39,1.02,.65,.52,mullion);
  box(bx-.72,1.35+fl,bz+.35,.48,.32,.065,monitor,-.15).rotation.x=-.05;
  box(bx-.72,1.16+fl,bz+.37,.11,.15,.12,monitor);box(bx-.29,1.122+fl,bz+.53,.24,8e-3,.18,paper,.23);
  box(bx+.36,.79+fl,bz-.39,.48,.47,.16,monitor);box(bx+.36,.54+fl,bz-.35,.53,.075,.51,mullion);box(bx+.36,.4+fl,bz-.36,.057,.32,.06,galvanised);
 }
 for(let i=0;i<panels;i++){
  const ang=j=>2*Math.PI*j/panels;
  for(const [lo,hi] of [[.48,2.52],[2.78,5.17]]){
   const nw=lo<1,at=(j,y)=>[bx+(nw?rrL:rr)*Math.cos(ang(j)),y,bz+gZ*(nw?.92:1)*Math.sin(ang(j))],p=at(i,(hi+lo)/2);
   pole(p[0],p[1],p[2],i%5===0?.057:.024,hi-lo,mullion);
   const a0=at(i,lo),a1=at(i+1,lo),b1=at(i+1,hi),b0=at(i,hi),geo=new T.BufferGeometry().setAttribute("position",new T.Float32BufferAttribute([...a0,...a1,...b1,...b0],3)).setAttribute("uv",new T.Float32BufferAttribute([0,1,1,1,1,0,0,0],2)).setIndex([0,1,2,0,2,3]);
   geo.computeVertexNormals();present.add(new T.Mesh(geo,darkGlass));
   if((i+ +(lo>2))%4!==0)after.add(new T.Mesh(geo,broken));
   else{const sh=new T.BufferGeometry().setAttribute("position",new T.Float32BufferAttribute([...a0,...a1,a0[0]*.53+a1[0]*.47,lo+(hi-lo)*.36,a0[2]*.53+a1[2]*.47,...b0,...b1,b0[0]*.64+b1[0]*.36,hi-(hi-lo)*.24,b0[2]*.64+b1[2]*.36],3)).setAttribute("uv",new T.Float32BufferAttribute([0,1,1,1,.47,.64,0,0,1,0,.36,.24],2));sh.computeVertexNormals();after.add(new T.Mesh(sh,broken));}
  }
 }
 block(gx,gz,4.62,4.35);
 for(const dx of [-1.06,0,1.06]){box(bx+dx,1.73,bz+1.3,.036,1.64,.038,mullion);box(bx+dx,3.96,bz+1.46,.033,2.25,.038,mullion);}
 box(bx,1.14,bz+1.32,2.09,.043,.044,galvanised);
 for(const s of [-1,1]){box(bx+s*.112,1.13,bz+1.37,.035,.32,.12,galvanised);box(bx+s*.112,1.29,bz+1.35,.073,.046,.09,mullion);}
 for(let i=0;i<3;i++)box(bx,.282+i*.019,bz+1.97+i*.13,2.23-i*.09,.017,.12,galvanised);
 box(bx,2.63,bz+1.47,2.58,.11,.035,sill);
 const board=atlas(1024,256,(c,w,h)=>{
  c.fillStyle="#e8e4d7";c.fillRect(0,0,w,h);
  if(a.gateMark){const im=a.gateMark,sc=Math.min((w-38)/im.width,(h-25)/im.height);c.drawImage(im,(w-im.width*sc)/2,(h-im.height*sc)/2,im.width*sc,im.height*sc);return;}
  c.textAlign="center";c.textBaseline="middle";c.font="bold 138px Arial,sans-serif";
  c.fillStyle="#a23939";c.fillText("TAR",w*.351,95);c.fillStyle="#266785";c.fillText("UMT",w*.651,95);
  c.fillStyle="#32362f";c.font="bold 34px Arial,sans-serif";c.fillText("TUNKU ABDUL RAHMAN UNIVERSITY",w/2,182,965);c.fillText("OF MANAGEMENT AND TECHNOLOGY",w/2,221,965);
 });
 const word=new T.Mesh(new T.PlaneGeometry(3.56,.97),new T.MeshStandardMaterial({color:"#e0dad0",map:board,roughness:.78}));word.position.set(bx,5.28,bz+1.53);scene.add(word);
 const gatePlate={background:"#2d4250"};
 if(!a.gateVisual){const np=sign("GATE 1",gx-7.35,1.77,gz+1.93,1.4,.45,gatePlate);if(np?.isObject3D)present.add(np);}
 const pX=gx-(a.gateVisual?8.71:8.87),pZ=gz+(a.gateVisual?1.57:1.82),pY=2.43,wp=sign("GATE 1",pX,pY,pZ+.129,1.4,.45,gatePlate);
 if(wp?.isObject3D)after.add(wp);
 for(const y of [pY-.135,pY+.135]){const cl=box(pX,y,pZ+.046,.264,.065,.16,steel);cl.name="Gate 1 / weathered plate clamp";after.add(cl);}
 const noticeTex=atlas(640,144,drawGateNotices),legacyN=buildGateNotices(T,noticeTex);legacyN.position.set(gx,0,gz);scene.add(legacyN);
 for(const dx of [-6,-3,3,6])box(gx+dx,rimY-.322,gz+.11,.52,.025,.17,whiteboard).castShadow=!1;
 for(const s of [-1,1]){const x=gx+s*4.6,z=gz-2.83;rod([x,.134,z],[x+s*1.44,.128,z-.21],.039,rust,after);}
 for(const s of [-1,1])for(let j=0;j<6;j++){const z=gz+5.1+j*.53,x=gx+s*10.87;box(x,.101,z,.27,.032,.478,steel);for(let k=0;k<3;k++)box(x,.12,z+(k-1)*.105,.243,.012,.031,foot);}
 for(let i=0;i<31;i++)after.add(box(gx+(rng()-.5)*21,.126,gz+2+rng()*14,.075+rng()*.22,.022,.055+rng()*.12,rng()<.42?rust:moss,rng()*6.28));
 for(const {m,group,list} of rods.values())if(list.length>=3){
  const mesh=new T.InstancedMesh(rodGeo,m,list.length);mesh.castShadow=mesh.receiveShadow=!0;
  list.forEach((q,i)=>{q.updateMatrix();mesh.setMatrixAt(i,q.matrix);q.removeFromParent();});mesh.computeBoundingSphere();group.add(mesh);
 }
 yield;
 if(a.gateVisual){
  for(const o of [...scene.children])origS.has(o)||after.add(o);
  for(const o of [...present.children])origP.has(o)||o.removeFromParent();
  const cur=a.preparedGate??gatePlacement(a.gateVisual,gx,gz,a.lite,a.gateMark);cur.add(buildGateNotices(T,noticeTex,!0));
  for(const s of [-1,1]){const boom=buildGateBoom(T,s);boom.userData.gradeAnchor=gatePoint(gx+s*BOOM_ANCHOR.u,gz+BOOM_ANCHOR.v,gateAngle,[gx,gz]);cur.add(boom);}
  const pts=[[4.25,5.837,-1.19],[6.53,5.837,-.81],[5.69,5.837,1.21]],housing=new T.MeshStandardMaterial({color:"#555450",roughness:.6});
  const lens=new T.MeshStandardMaterial({color:"#fff6df",emissive:"#ffe8b4",emissiveIntensity:0,roughness:.4});nightSign(lens,3.2,{colour:"#ffe8b4"});
  const triHalo=new T.MeshBasicMaterial({color:"#ffe2a6",transparent:!0,opacity:0,depthWrite:!1,blending:T.AdditiveBlending});nightSign(triHalo,0,{opacityBase:0,opacityMax:.2});
  const light=new T.Group();light.name="Gate 1 / triangular canopy fixture";const unit=new T.BoxGeometry(1,1,1);
  for(let i=0;i<3;i++){
   const p1=new T.Vector3(...pts[i]),p2=new T.Vector3(...pts[(i+1)%3]),ax=p2.clone().sub(p1);
   for(const [m,y,w,h] of [[housing,.015,.076,.031],[lens,-6e-3,.048,.018],[triHalo,-.014,.11,.006]]){
    const st=new T.Mesh(unit,m);st.position.copy(p1).lerp(p2,.5);st.position.y+=y;st.scale.set(ax.length()+.038,h,w);st.rotation.y=-Math.atan2(ax.z,ax.x);light.add(st);
   }
  }
  cur.add(light);
  const rearBrick=a.canvasMat("Gate 1 rear pier brick","#936755",(c,w,h)=>{
   c.fillStyle="#646055";c.fillRect(0,0,w,h);
   for(let j=0;j<32;j++)for(let i=-1;i<4;i++){c.fillStyle=["#a17059","#99674f","#a67964","#936856"][(i+1+j*3)%4];c.fillRect(w/4*(i+j%2*.5)+.6,h*j/32+.6,w/4-1.2,h/32-1.2);}
  },[1,1]);
  const spine=new T.Mesh(new T.BoxGeometry(.94,5.6,.57),rearBrick);spine.name="Gate 1 / campus-facing brick spine";spine.position.set(0,3.04,-1.345);spine.castShadow=spine.receiveShadow=!0;cur.add(spine);
  const drawF=(c,w,h)=>{c.fillStyle="#f8f6ee";c.textBaseline="middle";c.textAlign="center";c.font="bold 80px Arial, sans-serif";c.fillText("UNIVERSITI PENGURUSAN DAN TEKNOLOGI TUNKU ABDUL RAHMAN",w/2,h*.54,w*.97);};
  const title=atlas(3072,128,(c,w,h)=>{c.fillStyle="#2b2e31";c.fillRect(0,0,w,h);drawF(c,w,h);});
  if(title){
   const p=[],uv=[],tri=[];
   for(let i=0;i<=48;i++){const t=i/48,k=(t-.5)*2.11;p.push(10.105*Math.sin(k),6.17,3.676*Math.cos(k),10.105*Math.sin(k),6.555,3.676*Math.cos(k));uv.push(t,0,t,1);if(i<48){const j=i*2;tri.push(j,j+2,j+1,j+1,j+2,j+3);}}
   const g=new T.BufferGeometry().setAttribute("position",new T.Float32BufferAttribute(p,3)).setAttribute("uv",new T.Float32BufferAttribute(uv,2)).setIndex(tri);g.computeVertexNormals();
   const m=new T.MeshStandardMaterial({map:title,roughness:.72,emissive:"#161613"}),ink=makeNightMask(T,3072,128,(c,w,h)=>{c.save();c.shadowColor="#dceeff";c.shadowBlur=8;drawF(c,w,h);c.restore();drawF(c,w,h);});
   ink&&nightSign(m,2.75,{mask:ink,colour:"#f4f8ff"});
   const pr=new T.Mesh(g,m);pr.name="Gate 1 / curved Malay fascia lettering";pr.receiveShadow=!0;cur.add(pr);
  }
  present.add(cur);
 }
 return {center:[gx,gz],radius:[rx,rz],booth:[rr,gZ]};
}
