import {hangingPlant,shadeVines} from './arena-foliage.mjs';
import {solarBay} from "./solar-bay.mjs";
import {buildNow} from "./build-stages.mjs";
import {makeNightMask,nightSign} from "./campus-night-signs.mjs";
import {crown,portico} from "./arena-2026.mjs";
import {buildArenaMark} from "./arena-mark.mjs";
import {bayuEdge,clearEnd,buildBayuWalk} from "./bayu-walk.mjs";
import {fairConcrete,runningBrick,galvanisedRail,dampRind,bayuPaving} from "./campus-materials.mjs";
import {arenaHeightAPI,clipCore,corePost} from "./arena-vertical.mjs";
import {buildSkyField,stipple,skyPaint} from "./sky-field.mjs";
import {buildArenaApron} from "./arena-apron.mjs";
import {campusProfile} from "./campus-height.mjs";

export function buildArena(...args){return buildNow(buildArenaStages(...args));}
export function* buildArenaStages(THREE,host){
 const api=arenaHeightAPI(host),T=THREE,{sin,cos,PI}=Math,root=new T.Group(),growth=new T.Group();
 root.name="Arena · colonnade, Bayu Walk & roof athletics";growth.name="Arena · monsoon growth";api.scene.add(root);api.after?.add(growth);
 const H=20.5,L=12.5,N=64,dy=3.22,bottom=4.4;let seed=952631;
 const rnd=()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
 function material(name,color,w,h,paint,cut=0){
  const p={color,roughness:.93,side:T.DoubleSide};
  if(paint&&typeof document<"u"){const c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d",{willReadFrequently:!0});if(g){paint(g,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;p.map=t;p.color=16777215;p.alphaTest=cut;}}
  if(cut>0)p.alphaTest=cut;const m=new T.MeshStandardMaterial(p);m.name="Arena / "+name;return m;
 }
 const plain=material("stone, aluminium and paint",16777215),damp=dampRind(T);
 const timber=material("terracotta screen",12088150,512,256,(g,w,h)=>{
  g.fillStyle="#6c4135";g.fillRect(0,0,w,h);const cs=["#aa5b40","#b06747","#be6c4c","#9d523e","#b55c46","#a25a41","#bb714d"];
  for(let j=0;j<16;j++)for(let i=-1;i<16;i++){const x=i*32+16*(j%2),y=16*j;g.fillStyle=cs[Math.floor(rnd()*cs.length)];g.fillRect(x+1,y+1,30,14);j%2&&(g.fillStyle="#502b20",g.fillRect(x+7,y+1,18,13),g.clearRect(x+8,y+2,16,9));}
 },.5);
 const concrete=fairConcrete(T),columnFinish=fairConcrete(T,{column:!0}),zinc=galvanisedRail(T),firedClay=runningBrick(T,{x:2.2,y:10.9}),podiumClay=firedClay.clone();
 for(const k of ["map","bumpMap","roughnessMap"]){podiumClay[k]=firedClay[k].clone();podiumClay[k].repeat.set(4.5,2.4);}
 yield;
 const plants=[];
 const vineMap=over=>material(over?"wild creepers":"curtains of vines",6850359,1024,256,(g,w,h)=>{
  const pal=over?["#465227","#58612d","#333f1d","#81913a","#94a342","#768b33"]:["#496530","#647e38","#829a40","#97ae49","#aec659","#c3d469","#d9e78d"];
  for(let k=0;k<320;k++){
   const st=rnd()*w,s=rnd()*7,max=over?.18+.55*rnd()+.13*sin(st*.025)+.13*cos(st*.07):.58+.31*rnd()+.08*sin(st*.036)+.093*cos(st*.087),en=Math.min(.995,max)*h;
   g.strokeStyle="#354722";g.lineWidth=1.4;g.beginPath();g.moveTo(st,0);g.lineTo(st+3*sin(s+en*.06),en);g.stroke();
   const tn=Math.floor(rnd()*(pal.length-2));
   for(let y=0;y<en;y+=6+rnd()*5){const side=rnd()<.5?-1:1;g.fillStyle=pal[tn+(rnd()*3|0)];g.beginPath();g.ellipse(st+4*sin(s+y*.052)+side*3,y,2.8+1.8*rnd(),4+rnd()*3,-side*.67,0,PI*2);g.fill();}
  }
  if(!over)g.clearRect(0,h-2,w,2);
 },.32);
 const vines=vineMap(!1),wild=vineMap(!0),meshNet=material("roof ball-stop net",9607828,128,128,(g,w,h)=>{g.fillStyle="rgba(71,86,86,.85)";for(let i=0;i<8;i++){g.fillRect(i*16,0,1,w);g.fillRect(0,i*16,h,1);}},.32);
 const floor=bayuPaving(T);floor.color.set("#e4e3e1");floor.roughness=.555;
 const rails=material("balcony balusters",0x495255,512,128,(g,w,h)=>{for(let x=0;x<w;x+=16){g.fillStyle="#3c4445";g.fillRect(x,0,4,h);g.fillStyle="#879190";g.fillRect(x,0,1,h);}},.38);rails.userData.bayuTrim=!0;
 const shadow=material("recesses",4474691),slab=material("balcony slab",12236460),soffit=fairConcrete(T),steel=zinc;soffit.color.set("#eae6de");
 yield;
 const surfaces=new Map(),instances=new Map(),temp=new T.Object3D(),cuboid=new T.BoxGeometry(),column=new T.CylinderGeometry(.5,.5,1,14),bush=new T.IcosahedronGeometry(.5,0),sleeve=new T.CylinderGeometry(.5,.5,1,14,1,!0);
 const put=(geo,x,y,z,w,h,d,col,ry=0,rz=0,rx=0,group=root,fin=plain)=>{
  const k=geo.uuid+group.uuid+fin.uuid;let row=instances.get(k);if(!row)instances.set(k,row={geo,group,rows:[],finish:fin});
  temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(rx,ry,rz,"YXZ");temp.updateMatrix();row.rows.push([temp.matrix.clone(),new T.Color(col)]);
 };
 const B=(...a)=>put(cuboid,...a),C=(...a)=>put(column,...a),towerZ=28,towerX=-24.6;
 B(towerX,10.2,towerZ,4.25,20.4,5.15,16777215,0,0,0,root,firedClay);B(towerX,20.45,towerZ,4.69,.3,5.46,11576986);
 for(let i=0;i<6;i++)B(towerX-2.15,2+i*3.21,towerZ,.063,.93,2.38,5459267);api.block(towerX,towerZ,4.25,5.15);
 const getSurf=(m,g)=>{const k=m.uuid+g.uuid;let s=surfaces.get(k);if(!s)surfaces.set(k,s={m,group:g,p:[],uv:[],idx:[]});return s;};
 const quad=(m,A,B2,C2,D,u0=0,u1=1,v0=0,v1=1,g=root)=>{const a=getSurf(m,g),i=a.p.length/3,uv=[u0,v0,u1,v0,u1,v1,u0,v1];clipCore(a,[A,B2,C2,D],uv)||(a.p.push(...A,...B2,...C2,...D),a.uv.push(...uv),a.idx.push(i,i+1,i+2,i,i+2,i+3));};
 const tri=(m,A,B2,C2,uv=[0,0,.5,1,1,0],g=root)=>{const a=getSurf(m,g),i=a.p.length/3;clipCore(a,[A,B2,C2],uv)||(a.p.push(...A,...B2,...C2),a.uv.push(...uv),a.idx.push(i,i+1,i+2));};
 const path=(i,r,l=L)=>{i=(i+64)%64;if(i<24){const a=PI*(i/24-.5);return [sin(a)*r,l+cos(a)*r,a];}if(i<32)return [r,l*(1-(i-24)/4),PI/2];if(i<56){const a=PI*(.5+(i-32)/24);return [sin(a)*r,-l+cos(a)*r,a];}return [-r,l*((i-56)/4-1),-PI/2];};
 const pt=(i,r,y)=>{if(r===-1){const e=bayuEdge(i,y);i>=14&&i<=42&&(e[0]=bayuEdge(14,y)[0]);return e;}const [x,z]=path(i,apron?apron.rim(i,r,y):r);return [x,y,z];};
 const skin=(m,r0,y0,r1,y1,rep=1,off=0,g=root,show=()=>!0)=>{for(let i=0;i<N;i++)show(i)&&quad(m,pt(i,r0,y0),pt(i+1,r0,y0),pt(i+1,r1,y1),pt(i,r1,y1),i*rep+off,(i+1)*rep+off,0,1,g);};
 const plate=(m,r,y,grid=0)=>{for(let i=0;i<N;i++){const p=pt(i,r,y),q=pt(i+1,r,y);tri(m,[0,y,0],p,q,grid?[0,0,p[0]/grid,p[2]/grid,q[0]/grid,q[2]/grid]:void 0);}};
 const panel=(m,x,y,z,w,h,a=0,g=root)=>{const u=cos(a)*w/2,v=-sin(a)*w/2;quad(m,[x-u,y-h/2,z-v],[x+u,y-h/2,z+v],[x+u,y+h/2,z+v],[x-u,y+h/2,z-v],0,1,0,1,g);};
 yield;
 const apron=api.highRelief?buildArenaApron(T,root,campusProfile,[floor,steel,soffit],api.lite):null;
 apron||(plate(floor,30.28,.039,4.6),skin(steel,29.83,.043,30.26,.043),skin(soffit,26,.044,26.14,.044));
 plate(soffit,30.5,H-.59);skin(concrete,30.5,H-.59,30.5,H,.65);skin(slab,29.91,H-.73,30.5,H-.59);skin(steel,30.53,H-.11,30.53,H+.04);
 for(let i=0;i<N;i++){
  const [x,z,a]=path(i+.5,28.7),ft=apron?.footing(x,z)??{y:0,low:0};
  C(x,(H-.45+ft.low)/2,z,.88,H-.45-ft.low,.88,16316663,0,0,0,root,columnFinish);
  api.block(x,z,.81,.81,0,apron?{minY:Math.min(-.24,ft.low-.08),maxY:H-.45}:void 0);
  for(const y of [3.3,7.62,11.88,16.15])put(sleeve,x,y,z,.889,.025,.889,9868685,0,0,0,root,columnFinish);
  C(x,.21+(ft.y+ft.low)/2,z,1.03,.4+ft.y-ft.low,1.03,14605264,0,0,0,root,columnFinish);
  (i<24||i%4===0)&&C(x,.42+ft.y,z,1.037,.81,1.037,16777215,i*.78,0,0,growth,damp);
  i*7%13<9&&C(x,1.02+ft.y,z,.886,1.14,.886,16777215,i*.43,0,0,growth,damp);
  C(x,H-.75,z,1.08,.42,1.08,15789801,0,0,0,root,columnFinish);
  const [u,v]=path(i+.5,26.95);u<-24&&v>8.5&&v<15.5||B(u,H-.77,v,.36,.44,5.75,11842474,a);
  const [j,k]=path(i+.5,22.55);corePost(j,k)||B(j,(H+bottom)/2,k,.39,H-bottom,.52,10788752,a);
 }
 skin(shadow,20.76,bottom,20.76,H-.61,1,0,root,i=>!clearEnd(i));
 for(let row=0;row<5;row++){
  const y=bottom+dy*row;skin(soffit,-1,y-.22,26.35,y-.22);skin(slab,26.35,y-.22,26.35,y+.16);skin(slab,26.35,y+.16,-1,y+.16);
  for(let i=14;i<42;i+=4){const a=y-.22,b=y+.16;tri(soffit,bayuEdge(i,a),bayuEdge(i+2,a),bayuEdge(i+4,a));tri(slab,bayuEdge(i+4,b),bayuEdge(i+2,b),bayuEdge(i,b));}
  skin(rails,26.31,y+.16,26.31,y+1.03);skin(timber,21,y+.17,21,y+2.84,.84,row*.37,root,i=>!clearEnd(i));skin(shadow,26.2,y+.15,26.2,y+.67);
  for(const [a,b] of [[.98,1.053],[.77,.809],[.85,.888]])skin(steel,26.28,y+a,26.28,y+b);
  for(let i=0;i<N;i++){const [x,z,a]=path(i,apron?apron.rim(i,26.28,y):26.28);B(x,y+.76,z,.058,.58,.06,14475739,a,0,0,root,zinc);}
  if(row>0)for(let i=0;i<64;i++){
   if(i===12||i>=40&&i<=48||i>23&&i<31&&i%3===0)continue;const [x,z,a]=path(i,26.62),w=i>=56||i>=24&&i<=32?2.44:2.82;
   const plant=hangingPlant(i,row-1);
   plants.push(plant);
   B(x,y+.57,z,w,.235,.365,4081713,a);
   panel(vines,x+.19*sin(a),y-.469,z+.19*cos(a),w,2.42,a);
   panel(vines,x+.26*sin(a)+plant.offset*cos(a),y+.72-plant.length/2,
    z+.26*cos(a)-plant.offset*sin(a),w*.94,plant.length,a+.036);
  }
  skin(wild,26.96,y-(row?2.57:4.13),26.71,y+.74,.185,row*.3,growth,i=>(i*19+row*5)%13<10&&!clearEnd(i)&&!(row===0&&[27,28,59,60].includes(i)));
 }
 for(const sx of [-1,1])for(const sz of [-1,1]){
  const tx=23*sx,tz=12*sz;(tx!==-23||tz!==12)&&(api.block(tx,tz,4,5),B(tx,H*.5,tz,4,H,5,16248548,0,0,0,root,firedClay));
  B(tx+sx*2.01,H*.5,tz,.08,H-.67,.63,3554875);
  for(let j=0;j<5;j++){const y=bottom+dy*j;panel(timber,tx+sx*2.05,y+1.48,tz,4.86,2.93,sx*PI/2);B(tx+sx*2.14,y,tz,.36,.21,5.12,11839896);}
 }
 const drainSteel=material("recessed drainage / dark casting",3817789);
 for(const z of [18.2,22.65,27.1,31.5]){B(2.78,.055,z,.28,.016,1.58,13158591,0,0,0,root,drainSteel);for(let j=0;j<15;j++)B(2.78,.065,z-.7+j*.1,.24,8e-3,.024,10329753,0,0,0,root,zinc);}
 for(const idx of [3,5,7,9,11,13,15,17,19,21]){const [x,z,a]=path(idx+.5,28.7);for(const s of [-1,1]){const px=x+s*.48*cos(a),pz=z-s*.48*sin(a);B(px,.043+(apron?.delta(px,pz)??0),pz,.105,.062,.093,13224121,a,0,0,root,zinc);}}
 yield;
 const wood=material("cafe table hardwood",12161120,128,256,(g,w,h)=>{
  g.fillStyle="#a88660";g.fillRect(0,0,w,h);for(let i=0;i<480;i++){g.globalAlpha=.1+rnd()*.16;g.fillStyle=i%2?"#5a422f":"#e5c49f";g.fillRect(rnd()*w,rnd()*h,.28+rnd()*1.27,8+rnd()*110);}g.globalAlpha=1;
 });
 const bayu=buildBayuWalk(THREE,{api,root,growth,B,C,quad,panel,material,put,path,slab,zinc,apron,concrete,columnFinish,soffit,wood,shadow,plain,cut:timber,podiumClay,firedClay,wild,H,dy,bottom,towerX,towerZ});
 root.userData.bayu=bayu.info;apron?.groundLeaves(growth);
 plate(material("sky terrace",10134690,192,192,(g,w,h)=>stipple(g,w,h,"#96a5a1",.19)),30.5,H+6e-3,3.5);plate(skyPaint(material,api.lite),21.33,H+.016,1);
 const Y=H+.024;
 for(const s of [-1,1]){for(const j of [-1,1])B(j*1.33,Y+.51,s*18.75,.073,.99,.074,15264482);B(0,Y+1,s*18.75,2.72,.074,.074,15264482);}
 skin(meshNet,30.13,H+.03,30.13,H+3.11,1.6);for(let i=0;i<64;i++){const [x,z]=path(i,30.13);C(x,H+1.62,z,.072,3.24,.072,7765888);}
 for(let i=0;i<4;i++)skin(steel,30.14,H+.11+i,30.14,H+.145+i);
 for(let n=0;n<7;n++){const y=Y+1.181+n*.291;B(20.65+n*.9,(Y+y)*.5,0,.894,y-Y,27.89,6316900);}
 for(let j=-3;j<=3;j++){const z=j*4.85;B(27.19,Y+2.83,z,.19,5.66,.19,3160640);B(24.85,Y+5.59,z,8.8,.21,.16,2568763,0,-.08);B(25.57,Y+5.03,z,3.52,.14,.14,3686988,0,-.45);}
 B(24.85,Y+5.79,0,8.97,.18,30.4,2305076,0,-.08);
 const standPanel=(z,y,x,d,h,w,t,p=0)=>B(x,y,z,w,h,d,t,0,-p);
 for(const s of [-1,1]){solarBay(standPanel,s*7.28,Y+5.79+.09/Math.cos(.08)+1.4*Math.tan(.08),23.45,13.92,5.48,.08,api.lite,.08);solarBay(standPanel,2.05+s*6.77,H+8.65,28.45,12.82,2.95,.1,api.lite);}
 const newKit={root,H,B,C,material,path,panel,growth,wild,api,brick:podiumClay,quad,apron};crown(T,newKit);portico(T,newKit);
 yield;
 root.userData.skyField=buildSkyField(T,api,root,{firedClay,concrete,path});const sky=root.userData.skyField;
 const metal=material("night fixture housings",3817796),cool=nightSign(material("cool corridor lenses",12963280),2.4,{colour:"#d9edff"}),warm=nightSign(material("warm lower recess lenses",10588264),1.28,{colour:"#ffcb73"});
 for(const i of [6,10,14,18,22,27,30]){const [x,z,a]=path(i,30.04),y=H+2.12;B(x,y,z,.29,.14,.125,16777215,a,0,0,root,metal);B(x+.083*sin(a),y-.063,z+.083*cos(a),.23,.041,.071,16777215,a,0,0,root,cool);}
 for(const i of [5,7,9,11,13,15,17,19,21,23,25,27,29]){const [x,z,a]=path(i+.3,27.9);B(x,H-.632,z,.16,.08,.17,16777215,a,0,0,root,metal);B(x,H-.685,z,.092,.027,.1,16777215,a,0,0,root,cool);}
 for(let row=1;row<5;row++)for(const i of [4,7,10,13,16,19,22,25,28])if((row+i)%5){const [x,z,a]=path(i+.65,24.8);B(x,bottom+dy*row-.26,z,.1,.046,.13,16777215,a,0,0,root,cool);}
 for(const i of [6,8,10,12,14,16,18,20,22,24]){const [x,z,a]=path(i+.42,23.95);B(x,bottom-.354,z,.34,.035,.064,16777215,a,0,0,root,warm);}
 const letters=(g,w,col)=>{g.fillStyle=col;g.textAlign="center";g.textBaseline="middle";g.font='bold 141px "Noto Sans CJK SC","Microsoft YaHei","PingFang SC",sans-serif';[..."拉曼理工大学"].forEach((ch,i)=>g.fillText(ch,w/2,134+253*i));};
 const banner=material("ribbed entrance column sign",8620945,192,1536,(g,w,h)=>{g.fillStyle="#7e8992";g.fillRect(0,0,w,h);g.fillStyle="#53626c";for(let y=0;y<h;y+=15)g.fillRect(0,y,w,3);g.fillStyle="#54616a";for(let i=1;i<6;i++)g.fillRect(1,253*i-4,w-2,5);letters(g,w,"#154283");});
 const bannerInk=makeNightMask(T,192,1536,(g,w)=>letters(g,w,"#327eff"));bannerInk&&nightSign(banner,3.25,{mask:bannerInk});
 const [sx,sz,sa]=path(13.5,29.23);panel(banner,sx,H*.529,sz,1.18,9.44,sa);
 yield;
 const angle=.246,xm=8.23,zm=43.39,entry=apron?.delta(xm,zm)??0;
 const frontage=material("street-side parking apron",5658967,768,320,(g,w,h)=>{g.fillStyle="#4b4f4e";g.fillRect(0,0,w,h);for(let j=0;j<17e3;j++){g.fillStyle=j%2?"#575b58":"#444845";g.fillRect(j*223%w,(j*67+(j/w|0)*13)%h,j%4?1:2,1);}});
 const pk=(u,v)=>{const x=xm+u*cos(angle)+v*sin(angle),z=zm-u*sin(angle)+v*cos(angle);return [x,(apron?.delta(x,z)??0)+.065,z];};
 for(let i=0;i<8;i++)for(let j=0;j<4;j++){const u=-4.6+i*1.15,v=.75+j*.983;quad(frontage,pk(u,v+.983),pk(u+1.15,v+.983),pk(u+1.15,v),pk(u,v),i/8,(i+1)/8,1-(j+1)/4,1-j/4);}
 const plinth=material("entrance foreground kerb",9670528),presentPlinth=new T.Color(9670528),formerPlinth=new T.Color(14145231);
 B(xm,.25+entry,zm,10.63,.49,1.49,16777215,angle,0,0,root,plinth);
 for(let i=-4;i<=4;i++){const d=i*1.17;api.block(xm+d*cos(angle),zm-d*sin(angle),1.29,1.46,0,apron?{minY:entry-.24,maxY:entry+1.06}:void 0);}
 const maintained=new T.Group(),overgrown=new T.Group();
 maintained.name="Arena / entrance planting";overgrown.name="Arena / reclaimed entrance planting";maintained.userData.gradeAnchor=[0,0];(api.present??root).add(maintained);growth.add(overgrown);
 B(xm,.535+entry,zm,10.51,.11,1.41,16777215,angle,0,0,maintained,material("white gravel",15395298,512,68,(g,w,h)=>stipple(g,w,h,"#f4f3ee",.72)));
 const greens=[5599017,7901489,8824381,4414755];B(xm,.59+entry,zm,10.51,.28,1.41,4217649,angle,0,0,overgrown);
 for(let i=0;i<76;i++){
  const d=(rnd()-.5)*10.36,k=(rnd()-.5)*1.44,y=.67+entry+rnd()*.14,w=.63+rnd()*.6,h=.4+rnd()*.42,dep=.58+rnd()*.48;
  put(bush,xm+d*cos(angle)+k*sin(angle),y,zm-d*sin(angle)+k*cos(angle),w,h,dep,greens[i%4],0,0,0,overgrown);
  if(i>=33)continue;const rear=i<23,u=rear?(i-11)*.396+d*.012:(i<28?-4.78:4.78)+d*.015,v=rear?-.46+k*.03:((i-23)%5-2)*.2;
  put(bush,xm+u*cos(angle)+v*sin(angle),entry+.59+.28*h,zm-u*sin(angle)+v*cos(angle),w*.65,h*(rear?1:1.35),dep*.44,greens[i%4],angle,0,0,maintained);
 }
 const entryLetters=buildArenaMark(T,root,xm,entry,zm,angle);skin(wild,30.75,H-4.33,30.53,H-.19,.18,.1,growth,i=>i%17<8);
 for(let i=0;i<N;i++)if(i%5<3&&!clearEnd(i)){
  const [x,z,a]=path(i+.5,29.22);panel(wild,x,13.89,z,1.72,12.3,a,growth);
  for(let j=0;j<4;j++){const px=x+(rnd()-.5)*1.2,pz=z+(rnd()-.5)*1.2,w=.78+rnd(),h=.39+.36*rnd(),d=.93+rnd();apron&&Math.abs(px+30.3)<1.25&&pz>-1.15&&pz<7.15||put(bush,px,.19+(apron?.delta(px,pz)??0),pz,w,h,d,j%2?4874281:6847799,a,0,0,growth);}
 }
 yield;
 for(const {m,group,p,uv,idx} of surfaces.values()){
  const g=new T.BufferGeometry().setAttribute("position",new T.Float32BufferAttribute(p,3)).setAttribute("uv",new T.Float32BufferAttribute(uv,2)).setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
  if(m===vines)shadeVines(T,g,m,plants);
  const mesh=new T.Mesh(g,group===root?m:m.clone());mesh.name=m.name;mesh.receiveShadow=!0;mesh.castShadow=group===root&&(m===soffit||m===concrete||m===slab);group.add(mesh);
 }
 for(const {geo,group,rows,finish} of instances.values()){
  const mesh=new T.InstancedMesh(geo,group===root?finish:finish.clone(),rows.length);if(finish===damp)mesh.renderOrder=2;
  rows.forEach(([mat,col],i)=>{mesh.setMatrixAt(i,mat);mesh.setColorAt(i,col);});mesh.computeBoundingSphere();mesh.castShadow=(group===root||group===maintained||group===overgrown)&&!finish.userData.bayuTrim;mesh.receiveShadow=!0;mesh.name="Arena / "+geo.type;group.add(mesh);
 }
 const pockets=[];for(const layer of new Set([root,growth,api.present].filter(Boolean))){
  const d=new T.Group();d.name="Bayu · near fixtures";for(const o of layer.children.slice())o.isMesh&&(o.material.userData.bayuTrim||/^Bayu · /.test(o.material.name))&&d.add(o);
  d.children.length&&(pockets.push(d),layer.add(d));
 }
 let visible=!0,lastBlend=-1;
 root.userData.updateLighting=(blend,time=0,player)=>{
  const dist=player?Math.hypot(player.x,player.z):0,next=visible?dist<97:dist<83;
  if(next!==visible){for(const g of pockets)g.visible=next;visible=next;}
  entryLetters.visible=root.userData.entranceDetail.visible=visible;root.userData.standDetail.visible=!player||player.y>14&&dist<91;sky.update(player);bayu.update(blend, time, visible);
  if (blend !== lastBlend) {lastBlend=blend;entryLetters.userData.updateFinish(blend);root.userData.updatePorticoLenses(blend);plinth.color.copy(presentPlinth).lerp(formerPlinth,blend);}
 };
 return root;
}
