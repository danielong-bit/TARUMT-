import {addEastPlanting} from "./east-planting.mjs";
import {mapRoad as eastMap} from "./campus-packs/campus-road-plan.mjs";
import {createRoadPlantFit} from "./campus-packs/campus-road-ecology.mjs";

export function buildEcology(THREE,api){
 const {scene,present,after}=api,cfg=api.ecology??{
  palms:[[-33,34],[-33,24],[-33,14],[-33,4],[33,-14],[33,-24],[33,-34]],figs:[[-113,11,1.1],[-121,7,.84],[-123,16,.9],[88,2,1.18],[98,-24,1.1]],
  beds:[[-33,23,1.75,28],[-119,11,6,11],[86,6,12,4]],groves:[[139,-79,36,62,56],[123,-27,26,36,30],[103,9,42,23,22]],debris:[[-32,30,2.1],[-113,7,2],[35,-26,2.2]]
 };
 const tau=Math.PI*2,{sin,cos}=Math,trunks=[],meshes=[],O=[0,0,0],Y=[0,1,0],materials=new Set(),palette=new Map();
 let state=(cfg.seed??178408)>>>0;
 const rand=()=>(state=Math.imul(state,1664525)+1013904223>>>0)/4294967296,between=(a,b)=>a+(b-a)*rand(),pick=a=>a[Math.floor(rand()*a.length)];
 const at=(p,a,r,h=0)=>[p[0]+cos(a)*r,p[1]+h,p[2]+sin(a)*r],add=(a,b,m=1)=>[a[0]+b[0]*m,a[1]+b[1]*m,a[2]+b[2]*m];
 const mix=(a,b,t)=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),a[2]+t*(b[2]-a[2])];
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const n=Math.hypot(...a)||1;return a.map(x=>x/n);};
 const leafMaterial=new THREE.MeshLambertMaterial({vertexColors:!0,side:THREE.DoubleSide});
 leafMaterial.name="Setapak • hand-coloured foliage";leafMaterial.emissive.setHex(1185805);leafMaterial.emissiveIntensity=.42;materials.add(leafMaterial);
 const floors=[],hills=[],walls=[];let base=0;
 for(const o of scene.children){
  if(!o.isMesh||o.isInstancedMesh)continue;
  const {x,y,z}=o.position,g=o.geometry,p=g.parameters||{},sc=o.scale;
  if(g.type==="SphereGeometry"&&y<0&&sc.x>8&&sc.z>8){hills.push([x,y,z,sc.x*p.radius,sc.y*p.radius,sc.z*p.radius]);continue;}
  const plane=g.type==="PlaneGeometry"&&Math.abs(Math.cos(o.rotation.x))<.01;if(!plane&&g.type!=="BoxGeometry")continue;
  const w=sc.x*p.width,d=plane?sc.y*p.height:sc.z*p.depth,h=plane?0:p.height*sc.y;if(w<.45||d<.45)continue;
  const row=[x,z,w/2,d/2,cos(o.rotation.y),sin(o.rotation.y),y+h/2];
  w>65&&d>65&&y<.1?base=y:y+h/2<=.115&&y+h/2>=-.15?floors.push(row):h>2.2&&y-h/2<.2&&w>2&&d>2&&walls.push(row);
 }
 const covers=(x,z,[a,b,u,v,c,s],m=0)=>Math.abs((x-a)*c-(z-b)*s)<u+m&&Math.abs((x-a)*s+(z-b)*c)<v+m;
 const level=(x,z,y)=>{if(y!==void 0)return y;let r=base;for(const f of floors)f[6]>r&&covers(x,z,f)&&(r=f[6]);return r;};
 const hillTop=(x,z,y)=>{let h=y;for(const [a,b,c,rx,ry,rz] of hills){const q=1-((x-a)/rx)**2-((z-c)/rz)**2;if(q>0)h=Math.max(h,b+Math.sqrt(q)*ry);}return h;};
 function prototype(draw){
  const pos=[],rgb=[];
  const tri=(a,b,c,col,v=1)=>{pos.push(...a,...b,...c);let cl=palette.get(col);if(!cl)palette.set(col,cl=new THREE.Color(col));for(let k=0;k<3;k++)rgb.push(cl.r*v,cl.g*v,cl.b*v);};
  const quad=(a,b,c,d,col,v=1)=>{tri(a,b,c,col,v);tri(c,d,a,col,v);};
  function rod(a,b,r0,r1,col,n=5){
   const ax=norm(add(b,a,-1)),i=norm(cross(ax,Math.abs(ax[1])>.94?[1,0,0]:Y)),j=cross(ax,i),rim=(p,r,t)=>add(add(p,i,r*cos(t)),j,r*sin(t));
   let A=rim(a,r0,0),B=rim(b,r1,0);
   for(let k=1;k<=n;k++){const ang=k*tau/n,C=rim(a,r0,ang),D=rim(b,r1,ang);quad(A,C,D,B,col,k%3?.89:1);A=C;B=D;}
  }
  function crown(p,rx,ry,rz,col,n=7,ang=!1){
   const r=rand()*tau,rim=Array.from({length:n},(_,k)=>{const a=r+k*tau/n,s=between(.78,1.22);return [p[0]+rx*s*cos(a),p[1]+ry*between(-.32,.19),p[2]+rz*s*sin(a)];});
   const tip=[p[0]+rx*.16,p[1]+ry,p[2]-rz*.1],b2=[p[0],p[1]-ry*.78,p[2]];
   for(let k=0;k<n;k++){
    const a=rim[k],b=rim[(k+1)%n];tri(b2,a,b,col,between(.48,.75));
    if(ang)tri(tip,b,a,col,between(.94,1.13));
    else{const u=add(mix(a,tip,.26),Y,ry*.31),v=add(mix(b,tip,.26),Y,ry*.31);quad(a,b,v,u,col,between(.78,.98));tri(tip,v,u,col,between(.96,1.16));}
   }
  }
  function blade(p,a,len,rise,arch,w,col,lite=!1){
   const mid=at(p,a,len*.48,rise*.5+arch),tip=at(p,a,len,rise),l=at(mid,a+tau*.25,w,-w*.37),r=at(mid,a-tau*.25,w,-w*.42);
   if(lite){tri(p,l,tip,col,.96);tri(p,tip,r,col,.82);return;}
   tri(p,l,mid,col,.83);tri(l,tip,mid,col,1.05);tri(p,mid,r,col,.69);tri(mid,tip,r,col,.91);
  }
  function frond(p,a,len,rise,arch,w,col,n){
   const ct=t=>at(p,a,len*t,rise*t+4*arch*t*(1-t));
   for(let j=0;j<n;j++){
    const t=j/n,q=(j+1)/n,U=ct(t),V=ct(q),m=(t+q)*.5,side=a+tau*.25,s=w*(.3+.7*sin(Math.PI*m))*(1-.38*m),L=at(U,side,.032*len*(1-t)),R=at(V,side,.032*len*(1-q));
    j===n-1?tri(U,L,V,col,.84):quad(U,L,R,V,col,.84);
    for(const sg of [-1,1]){
     const off=side+sg*.23,rt=sg===1?L:U,en=sg===1?R:V,tip=at(at(ct(Math.min(1,m+.046)),off,sg*s),a,len*.045,-s*.56),el=at(at(U,off,sg*s*.67),a,len*.047,-s*.27),cs=between(.83,1.13);
     tri(rt,el,en,col,cs*.86);tri(el,tip,en,col,cs);
    }
   }
  }
  draw({tri,quad,rod,crown,blade,frond});
  const g=new THREE.BufferGeometry().setAttribute("position",new THREE.Float32BufferAttribute(pos,3)).setAttribute("color",new THREE.Float32BufferAttribute(rgb,3));
  g.computeVertexNormals();g.computeBoundingSphere();return g;
 }
 const m4=new THREE.Matrix4(),sv=new THREE.Vector3(),shade=new THREE.Color();
 const place=(x,y,z,s=1,yaw=rand()*tau,sy=s,sz=s,tone=between(.82,1.12))=>[x,y,z,s,yaw,sy,sz,tone];
 function batch(group,name,locs,draw,casts=!1,mat=leafMaterial){
  if(!locs.length)return;
  const mesh=new THREE.InstancedMesh(typeof draw=="function"?prototype(draw):draw,mat,locs.length);
  mesh.name="Setapak • "+name;mesh.castShadow=casts&&cfg.shadows!==!1;mesh.receiveShadow=cfg.shadows!==!1&&mat===leafMaterial;
  for(let i=0;i<locs.length;i++){const [x,y,z,s,a,sy,sz,v]=locs[i];m4.makeRotationY(a).scale(sv.set(s,sy,sz)).setPosition(x,y,z);mesh.setMatrixAt(i,m4);mat===leafMaterial&&mesh.setColorAt(i,shade.setRGB(v,v,v));}
  mesh.computeBoundingSphere?.();group.add(mesh);meshes.push(mesh);
 }
 const roadFitter=createRoadPlantFit({recurve:scene.userData.campusMalinjaRecurve===!0,open:(x,z,r)=>!walls.some(f=>covers(x,z,f,r))&&!floors.some(f=>covers(x,z,f,r))});
 const roadFit=roadFitter.fit,palms=[],figs=[],forest=[],beds=[],flowers=[],weeds=[],wild=[],dry=[],chips=[],paper=[],shadePads=[],wall=[];
 const clearBoles=cfg.clearBoles===!0,figR=clearBoles?.3:.6,figFP=clearBoles?.5:.94;
 for(const [type,rows,locs] of [["palm",cfg.palms,palms],["fig",cfg.figs,figs]])
  for(const [px,pz,s=1,fl] of rows??[]){
   const fig=type==="fig",[x,z]=roadFit(type,px,pz,(fig?figFP:.46)*s),y=level(x,z,fl),ang=rand()*tau;
   locs.push(place(x,y,z,s,ang,s*between(.92,1.08)));trunks.push({x,y,z,r:(fig?figR:.25)*s,type});
   shadePads.push(place(x,y+.024,z,s*(fig?4.6:1.7),ang,1,s*(fig?3.9:1.45)));
   const ct=fig?5:2;for(let j=0;j<ct;j++){const a=ang+j*tau/ct,r=between(.32,fig?1.26:.67)*s;wild.push(place(x+cos(a)*r,y,z+sin(a)*r,between(.65,1.21)*s));}
   fig||dry.push(place(x,y+.035,z,s*.87,ang));
  }
 for(const [x,z,w,d,ct=25,fl] of cfg.groves??[]){
  const nx=Math.max(1,Math.round(Math.sqrt(ct*w/d))),nz=Math.ceil(ct/nx);
  for(let j=0;j<ct;j++){
   const u=x+w*((j%nx+between(.13,.87))/nx-.5),v=z+d*((Math.floor(j/nx)+between(.13,.87))/nz-.5),sy=between(.72,1.48),s=sy*between(.8,1.21),ang=rand()*tau,y0=level(u,v,fl),top=fl===void 0?hillTop(u,v,y0):fl,slope=top>y0+.16,y=slope?top-.46:y0;
   if(!slope&&(walls.some(b=>covers(u,v,b,1.3))||floors.some(b=>covers(u,v,b,.55))))continue;
   const [tx,tz]=roadFit("canopy",u,v,.5*s),gr=tx===u&&tz===v?y:level(tx,tz,fl),ty=tx===u&&tz===v?y:fl!==void 0?gr:Math.max(gr,hillTop(tx,tz,gr)-.46);
   forest.push(place(tx,ty,tz,s,ang,sy,s,between(.61,1.14)));trunks.push({x:tx,y:ty,z:tz,r:.38*s,type:"canopy"});
   !slope&&(shadePads.push(place(tx,ty+.022,tz,s*3.8,ang,1,s*3.3)),j%3===0&&wild.push(place(tx+.8,ty,tz,between(.7,1.3))));
  }
 }
 for(const [px,pz,w,d,fl,ang=0,sp=1.65] of cfg.beds??[]){
  const [x,z]=roadFit("bed",px,pz,Math.hypot(w,d)*.5+.25),cell=Number.isFinite(sp)&&sp>=1?sp:1.65,nx=Math.max(1,Math.ceil(w/cell)),nz=Math.max(1,Math.ceil(d/cell));
  const cd=(a,b)=>[x+a*cos(ang)+b*sin(ang),fl,z-a*sin(ang)+b*cos(ang)];
  for(let j=0;j<nx*nz;j++){
   const u=(j%nx+.5)/nx-.5,v=(Math.floor(j/nx)+.5)/nz-.5,[a,,b]=cd(u*w+between(-.08,.08),v*d+between(-.08,.08)),y=level(a,b,fl),sc=Math.min(1.24,(w/nx+d/nz)*.41);
   beds.push(place(a,y,b,w/nx*.89,ang+between(-.55,.55),between(.74,.98)*sc,d/nz*.89));j%3!==2&&flowers.push(place(a,y,b,sc,rand()*tau,sc*.92));
   const [wx,,wz]=cd(u*w+between(-.46,.46)*sc,v*d+between(-.46,.46)*sc);(j%3===1?wild:weeds).push(place(wx,level(wx,wz,fl),wz,between(.94,1.6)*sc));
  }
 }
 for(const [x,z,r=2,fl] of cfg.debris??[]){
  const sc=(s,l,h)=>{const a=tau*rand(),d=Math.sqrt(rand())*r,u=x+cos(a)*d,v=z+sin(a)*d;l.push(place(u,level(u,v,fl)+h,v,s));};
  for(let j=0;j<6;j++)sc(between(.54,1.28),chips,7e-3);for(let j=0;j<2;j++)sc(between(.93,1.2),paper,.024+rand()*.012);for(let j=0;j<3;j++)sc(between(.32,.78),weeds,0);
 }
 for(const [x,z,top,w,drop,yaw=0] of cfg.vines??[]){
  const ct=Math.max(1,Math.ceil(w/1.4));
  for(let j=0;j<ct;j++){const a=w*((j+between(.35,.65))/ct-.5),len=drop*between(.4,1),sz=between(.85,1.24);wall.push(place(x+a*cos(yaw)+sin(yaw)*.08,top,z-a*sin(yaw)+cos(yaw)*.08,w/ct/1.4,yaw,len/3,sz,between(.77,1.07)));}
 }
 const figSkirt=[],groveSkirt=[],edge=(list,p,rx,ry,rz,n,top=!1)=>{for(let j=0;j<n;j++){const a=tau*(j+.17)/n,t=top?j%2?-.42:-.61:j%2?.53:.24;list.push([[p[0]+rx*cos(a)*.81,p[1]-ry*t,p[2]+rz*sin(a)*.82],a,rx*1.04,ry*1.15]);}};
 for(const [i,[x,z]] of (scene.userData.dtarPalms??[]).entries()){const s=1.12+.04*(i%3);palms.push(place(x,.72,z,s,i*2.4,s,s,.96));trunks.push({x,y:.72,z,r:.25*s,type:"palm"});}
 batch(scene,"royal palms",palms,({rod,frond,crown})=>{
  const stem=t=>[.53*t*t-.17*t,7.35*t,.2*sin(3*t)];
  for(let j=0;j<10;j++){const t=j/10,r=.21+.095*Math.exp(-11*t)-.074*t;rod(stem(t),stem(t+.1),r,r-8e-3,j>=8?8492115:j%3?11706500:9734261,5);j<8&&rod(stem(t),stem(t+9e-3),r+5e-3,r+5e-3,7956819,5);}
  const hd=stem(1);
  for(let j=0;j<12;j++)frond(hd,j*2.39996,j<10?between(2.78,3.52):1.95,j<5?between(-1.92,-1.24):j<10?between(-.63,.23):between(1.14,1.8),between(.91,1.31),between(.44,.62),j<5?pick([4221250,5534784]):pick([6523712,8825164,6659154]),8);
  for(let j=0;j<5;j++)crown(at(hd,j*2.4,.18,-.33-j%2*.13),.14,.19,.14,11639875,4,!0);
 },!0);
 batch(scene,"strangler figs",figs,({rod,crown,blade})=>{
  const fork=[.27,3.37,.08];rod([0,-.08,0],fork,clearBoles?.3:.62,clearBoles?.27:.45,7888195,8);
  for(let k=0;k<7;k++){
   const a=k*tau/7,rt=at(O,a,between(1.1,1.8),.018),hl=at(O,a,.46,.86);
   clearBoles||(rod(rt,hl,.053,.23,8940624),rod(hl,at(fork,a+.48,.37,-.34),.23,.106,8676935));
   const kn=at(fork,a,between(1,1.92),between(.86,1.38)),bo=at(kn,a+.24,between(1.23,1.88),between(1.13,1.9)),br=at(kn,a-.75,1.47,1.41);
   rod(fork,kn,.32,.21,7888195);rod(kn,bo,.21,.116,7297094);rod(kn,br,.127,.048,7888195,4);
   edge(figSkirt,bo,2.61,1.55,2.07,8);edge(figSkirt,bo,2.84,1.62,2.26,7,!0);
   for(let j=0;j<5;j++)edge(figSkirt,at(bo,a+j*1.37,.64+j*.28,.24+j%2*.63),.62,.48,.59,3,j%2===0);
   for(let j=0;j<13;j++){
    const a2=j*2.399963+k,bud=at(bo,a2,.39+Math.sqrt(j/12)*1.72,.14+between(-.27,.84)),tn=pick([4943170,5797702,5729862,6520649]);
    crown(bud,between(.38,.75),between(.34,.67),between(.41,.71),tn,6,!0);
    for(let l=0;l<3;l++){const ra=a2+l*2.094;blade(at(bud,ra,between(.18,.64),between(-.2,.39)),ra,between(.16,.34),between(-.1,.06),.031,between(.07,.115),tn,!0);}
   }
   for(let j=0;j<7;j++)crown(at(br,j*2.4,between(.22,.78),between(-.21,.56)),.51,.46,.57,4679746,5,!0);
   for(let j=0;j<2;j++){const p=mix(kn,bo,.19+j*.17),fl=k%3===0&&j===0?0:between(2.11,3.61);clearBoles||rod([p[0]+.086,fl,p[2]],p,fl?.008:.069,.046,7494211,3);}
  }
  edge(figSkirt,[.27,7.55,.14],3.62,1.66,3.06,12,!0);
  for(let j=0;j<30;j++){
   const a=j*2.399963,f=Math.sqrt(j/29),pt=at([.27,7.55,.14],a,f*3.45,between(.1,.92)-f*.59);
   crown(pt,between(.49,.89),between(.42,.86),between(.45,.82),pick([6850123,5994820,7702859]),6,!0);
   for(let l=0;l<2;l++){const ra=a+l*3.14;blade(at(pt,ra,between(.23,.61),between(.08,.54)),ra,.26,-.016,.025,.088,7440199,!0);}
  }
 },!0);
 batch(scene,"hillside canopy",forest,({rod,crown})=>{
  rod(O,[.65,6.2,.19],.41,.16,6510404,5);
  for(let j=0;j<4;j++){const p=at([.48,5.35,.12],j*2.4,1.8,between(.4,1.69));rod([.38,3.88,.11],p,.19,.081,6510404,3);edge(groveSkirt,p,2.88,1.74,2.52,5);crown(p,2.92,1.95,2.54,pick([4484681,5405259,3958857]),5,!0);}
  edge(groveSkirt,[.51,7.9,.1],3.62,2.17,3.28,9,!0);crown([.51,7.9,.1],3.41,1.82,3.14,7573836,6,!0);
 });
 let sprays;
 if(typeof document<"u"&&(forest.length||figs.length)&&cfg.sprays!==!1){
  const c=document.createElement("canvas");c.width=384;c.height=256;const ctx=c.getContext("2d");
  if(ctx){
   const eg=list=>{
    const pos=[],uv=[];
    for(const [p,a,w,h] of list){const lo=at(p,a,.18*w,-.46*h),hi=at(p,a,-.06*w,.54*h),l=at(lo,a+Math.PI/2,-.51*w),r=at(lo,a+Math.PI/2,.51*w),tl=at(hi,a+Math.PI/2,-.53*w),tr=at(hi,a+Math.PI/2,.53*w);pos.push(...l,...r,...tr,...l,...tr,...tl);uv.push(0,0,1,0,1,1,0,0,1,1,0,1);}
    return new THREE.BufferGeometry().setAttribute("position",new THREE.Float32BufferAttribute(pos,3)).setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));
   };
   const saved=state;state=350024;ctx.lineCap="round";
   for(let j=0;j<31;j++){
    const x=between(86,302),y=between(30,126),a=tau*j/31,r=between(43,98),tx=Math.max(26,Math.min(354,x+cos(a)*r)),ty=Math.max(21,Math.min(228,y+sin(a)*r+37));
    ctx.strokeStyle="#506238";ctx.lineWidth=1.35;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo((tx+x)/2,y+20,tx,ty);ctx.stroke();
    for(let k=0;k<13;k++){
     const u=k/12,l=between(11,27),w=between(3,8);ctx.save();ctx.translate(x+(tx-x)*u,y+(ty-y)*u);ctx.rotate(a+(k%2?1:-1)*between(.52,1.19));
     ctx.fillStyle=pick(["#597442","#74894b","#637d43","#929950","#657e3b","#485f3e"]);ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(l*.3,-w,l*.7,-w,l,0);ctx.bezierCurveTo(l*.72,w,l*.39,w,0,0);ctx.fill();
     ctx.fillStyle="rgba(30,64,30,.22)";ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(l,0);ctx.bezierCurveTo(l*.72,w,l*.39,w,0,0);ctx.fill();ctx.restore();
    }
   }
   state=saved;sprays=new THREE.CanvasTexture(c);sprays.colorSpace=THREE.SRGBColorSpace;
   const fr=new THREE.MeshLambertMaterial({map:sprays,side:THREE.DoubleSide,alphaTest:.41,emissive:1385996,emissiveIntensity:.68});materials.add(fr);
   if(figs.length){const g=eg(figSkirt);g.computeVertexNormals();batch(scene,"fig branchlets",figs,g,!1,fr);}
   if(forest.length){const g=eg(groveSkirt);g.computeVertexNormals();batch(scene,"canopy branchlets",forest,g,!1,fr);}
  }
 }
 batch(scene,"bird’s-nest ferns",beds,({blade})=>{for(let j=0;j<16;j++){const inn=j>10;blade(O,j*2.39996,inn?between(.16,.47):between(.54,.91),inn?between(.61,.94):between(.13,.45),.21,between(.1,.17),inn?9219665:pick([4815953,3763270,6723908]),!0);}});
 batch(present,"scarlet ixora",flowers,({crown,blade,rod})=>{for(let j=0;j<3;j++){const a=j*tau/3,p=at(O,a,.31,between(.76,.95));rod(O,p,.018,.013,5668933,3);blade(mix(O,p,.7),a+.7,.26,.15,.06,.089,4353344,!0);for(let k=0;k<3;k++)crown(at(p,k*tau/3,.062,k===1?.05:0),.095,.086,.092,k===1?16751948:15487294,4,!0);}});
 batch(after,"wild ginger and velvet ferns",wild,({frond,blade})=>{for(let j=0;j<7;j++){const a=j*2.4;j<4?frond(O,a,between(.85,1.31),between(.23,.49),.47,.236,5403965,3):blade(O,a,between(.31,.75),between(.78,1.29),.27,.157,pick([6718782,9544011]),!0);}});
 batch(after,"lalang and seed heads",weeds,({tri,rod,blade})=>{for(let j=0;j<21;j++){const a=j*2.4,p=at(O,a,rand()*.27),sz=between(.24,.87),tip=at(p,a,sz*.7,sz),kn=at(p,a,sz*.14,sz*.57),rm=at(kn,a+1.57,.04),col=pick([8753223,7961410,9611610,5400629]);tri(p,kn,rm,col,.68);tri(kn,tip,rm,col);j<3&&(rod(p,tip,9e-3,6e-3,11116385,3),blade(tip,a,.11,.17,.022,.024,14731912));}});
 batch(after,"fallen palm fronds",dry,({frond})=>{frond([.07,.02,.02],.23,2.47,.047,.145,.44,9465915,8);});
 batch(after,"pothos on eaves",wall,({rod,tri})=>{
  const ht=(p,sg,s,col)=>{const sd=sg*s,a=add(p,[.22*sd,.028*s,.067]),b=add(p,[-.092*sd,-.17*s,.04]),mid=add(p,[.112*sd,-.139*s,.133]),tip=add(p,[.168*sd,-.37*s,.085]);tri(p,a,mid,col,.91);tri(mid,b,p,col,.7);tri(a,tip,mid,col,1.08);tri(b,mid,tip,col,.89);};
  for(let j=0;j<3;j++){
   const st=[(j-1)*.46,0,.08],len=j===1?3:between(1.12,2.62);let prev=st;
   for(let k=1;k<=10;k++){const p=[st[0]+.103*sin(k*1.6+j),-len*k/10,.097+.035*cos(k)],sg=k%2?1:-1,s=(1-k*.048)*between(.88,1.21);rod(prev,p,.019,.015,4346673,3);ht(mix(prev,p,.21),sg,s,pick([6719041,9346113,5337921]));k<=6&&ht(mix(prev,p,.63),-sg,s*.85,pick([4288826,7639869]));prev=p;}
  }
 });
 batch(after,"weathered concrete chips",chips,({crown})=>{for(let j=0;j<5;j++){const s=between(.054,.147);crown(at(O,j*2.48,rand()*.4,s*.28),s,s*.51,s*.68,pick([10062707,7499360,12302246]),5,!0);}});
 batch(after,"rain-curled notices",paper,({quad,tri})=>{
  quad([-.11,0,-.15],[-.11,0,.15],[.11,0,.15],[.11,0,-.15],13551527);tri([.035,0,.15],[.11,.044,.175],[.11,0,.081],15918524);
  for(let i=0;i<5;i++){const z=-.1+.023*i;quad([-.084,3e-3,z],[-.084,3e-3,z+7e-3],[i?.085:.061,3e-3,z+7e-3],[i?.085:.061,3e-3,z],i?7499104:10042420);}
 });
 if(shadePads.length&&cfg.contacts!==!1){
  const pos=[],rgba=[];for(let k=0;k<14;k++){const a=k*tau/14,b=(k+1)*tau/14;pos.push(0,0,0,cos(b),0,sin(b),cos(a),0,sin(a));rgba.push(.035,.058,.04,.51,.035,.058,.04,0,.035,.058,.04,0);}
  const sm=new THREE.MeshBasicMaterial({vertexColors:!0,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1});materials.add(sm);
  batch(scene,"soft contact shadows",shadePads,new THREE.BufferGeometry().setAttribute("position",new THREE.Float32BufferAttribute(pos,3)).setAttribute("color",new THREE.Float32BufferAttribute(rgba,4)),!1,sm);
 }
 const nature={trunks,meshes,roadPlantMoves:roadFitter.moved,dispose(){for(const m of meshes){m.removeFromParent();m.geometry.dispose();m.dispose?.();}for(const m of materials)m.dispose();sprays?.dispose();}};
 (cfg.eastPlanting??cfg.groves?.some(([x])=>x>224))&&(nature.east=addEastPlanting(THREE,nature,eastMap));
 return nature;
}
