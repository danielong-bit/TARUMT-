import {materialPrng,skyReflection} from "./campus-materials.mjs";
import {marketStreet} from "./bayu-market.mjs";
import {bayuLights,bayuRadius,bayuDecay,bayuDayColor,bayuDuskColor} from "./bayu-lighting.mjs";

const {sin,cos,hypot,PI}=Math,E=6.28,Z=21;
export const clearEnd=i=>i>=10&&i<14||i>=42&&i<46;
export function bayuEdge(i,y){
 i=(i%64+64)%64;
 if(i>=10&&i<=14)return [-E+(i-10)*E*.5,y,Z];
 if(i>=42&&i<=46)return [E-(i-42)*E*.5,y,-Z];
 if(i>14&&i<42){const j=i-14;return [E-[0,1.36,2.72,1.36][j%4],y,Z-j*1.5];}
 return [-E,y,-Z+(i<10?i+18:i-46)*1.5];
}
export function buildBayuWalk(T,ctx){
 const {root,growth,B,quad,panel,material,put,path,zinc,concrete,columnFinish,podiumClay,wild,H,dy,bottom,api}=ctx;
 const now=api.present||root,lite=!!api.lite,rng=materialPrng(41124);
 const info={version:6,structuralSpan:E*2,axialClearWidth:5.44,upperDecks:5,facetsPerDeck:7,endBridgesPerDeck:2,balusters:0,lamps:0,market:[],fans:[]};
 const trim=material("Bayu · painted hardware",16777215);trim.userData.bayuTrim=!0;
 const rod=(x,y,z,w,h,d,c,a=0,ph=root)=>B(x,y,z,w,h,d,c,a,0,0,ph,trim);
 const connect=(a,b,w,h,c,ph=root,fin=trim)=>{const dx=b[0]-a[0],dy2=b[1]-a[1],dz=b[2]-a[2];B((a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,hypot(dx,dy2,dz),h,w,c,Math.atan2(-dz,dx),Math.atan2(dy2,hypot(dx,dz)),0,ph,fin);};
 const warm=new T.MeshStandardMaterial({name:"Bayu · linear lamps",color:15065301,roughness:.56,emissive:16769468,emissiveIntensity:1.25,side:T.DoubleSide});
 const strip=warm.clone();strip.name="Bayu · concealed edge uplights";
 const signLight=warm.clone();signLight.name="Bayu · festoon lamps";signLight.emissiveIntensity=2.6;
 for(const m of [warm,strip,signLight])m.userData.bayuTrim=!0;
 const glass=new T.MeshStandardMaterial({name:"Bayu · clear laminated panels",color:8626585,transparent:!0,opacity:.27,depthWrite:!1,metalness:.21,envMap:skyReflection(T),envMapIntensity:.28,roughness:.19,side:T.DoubleSide});glass.forceSinglePass=!0;
 const upperGlass=new T.MeshStandardMaterial({name:"Bayu · recessed upper corridor",color:4345934,roughness:.28,metalness:.17,envMap:skyReflection(T),envMapIntensity:.106,emissive:5793121,emissiveIntensity:.25,side:T.DoubleSide});
 const nosing=concrete.clone();nosing.name="Bayu · raw board-marked beam";nosing.emissive.set(16769472);
 const rebated=material("Bayu · fluted steel soffit",10391159,128,256,(g,w,h)=>{
  const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,"#8f8477");gr.addColorStop(.4,"#c0ac92");gr.addColorStop(1,"#e2dacc");g.fillStyle=gr;g.fillRect(0,0,w,h);
  for(let j=0;j<w;j+=8){g.fillStyle="#8f8778";g.fillRect(j,0,1,h);g.fillStyle="rgba(249,229,209,.50)";g.fillRect(j+1,0,1,h);}
 });rebated.emissive.set(16771279);
 const wall=material("Bayu · recessed wayfinding",3292730,1024,192,(g,w,h)=>{
  g.fillStyle="#273233";g.fillRect(0,0,w,h);g.fillStyle="#d99142";g.fillRect(0,0,15,h);g.fillStyle="#efe7d8";g.font="bold 96px Arial,sans-serif";g.textBaseline="middle";g.fillText("BAYU WALK",60,101,710);
  g.fillStyle="#d5d6c9";g.fillRect(791,37,2,116);g.font="600 40px Arial,sans-serif";g.textAlign="center";g.fillText("ARENA",903,77,170);g.fillStyle="#f2ab5d";g.fillText("G",903,128);
 });wall.emissive.set(3884352);
 const warmDusk=new T.Color(bayuDuskColor),lamps=bayuLights.map(({position,day,dusk})=>{
  const l=new T.PointLight(bayuDayColor,day,bayuRadius,bayuDecay);l.name="Bayu · market cross-string";l.position.fromArray(position);root.add(l);return [l,day,dusk];
 });
 info.lamps=lamps.length;
 const pad=new T.PlaneGeometry(),pc=new T.Object3D(),pads=[],shade=(x,z,w,d,y=.046,yaw=0)=>{pc.position.set(x,y,z);pc.scale.set(w,d,1);pc.rotation.set(-PI/2,yaw,0,"YXZ");pc.updateMatrix();pads.push(pc.matrix.clone());};
 // The horizontal members end inside the uprights. On touch devices
 // reuse one open-ended box for both rails, keeping every baluster.
 const rail=lite?new T.BoxGeometry():null;
 if(rail){rail.clearGroups();rail.setIndex(Array.from(rail.index.array.slice(12)));}
 function parapet(a,b,y,skip=0){
  const [x,,z]=a,[X,,Z2]=b,dx=X-x,dz=Z2-z,len=hypot(dx,dz),nx=-dz/len,nz=dx/len,p=(t,r,v)=>[x+t*dx+r*nx,y+v,z+t*dz+r*nz];
  quad(nosing,p(0,0,-.22),p(1,0,-.22),p(1,0,.16),p(0,0,.16),0,len/2,0,.43);quad(rebated,p(0,-.015,-.215),p(1,-.015,-.215),p(1,-.015,.046),p(0,-.015,.046),0,len/1.15);
  for(const [r,v,w,h,c] of [[-.013,.17,.098,.052,9869717],[-.018,.194,.057,.021,5461842],[0,1.238,.053,.044,15197915],[0,.247,.035,.033,10264729]]){
   if(rail&&r===0)put(rail,x+dx*.5,y+v,z+dz*.5,len,h,w,c,Math.atan2(-dz,dx),0,0,root,trim);
   else connect(p(0,r,v),p(1,r,v),w,h,c);
  }
  skip||connect(p(0,-.058,-.245),p(1,-.058,-.245),.079,.039,16777215,root,strip);
  const n=Math.max(3,Math.round(len/(lite?.185:.11))),k=(lite?.014:95e-4)/len;
  for(let i=0;i<n;i++){const t=(i+.5)/n;quad(zinc,p(t-k,0,.246),p(t+k,0,.246),p(t+k,0,1.24),p(t-k,0,1.24),0,1,0,1);info.balusters++;}
  rod(x,y+.73,z,.042,1.014,.042,11908522);
 }
 for(let row=0;row<5;row++){
  const y=bottom+dy*row;
  for(let i=0;i<64;i++){
   if(i===10||i===42)parapet(bayuEdge(i,y),bayuEdge(i+4,y),y);
   else if(i===46)parapet(bayuEdge(46,y),bayuEdge(10,y),y,!0);
   else if(i>=14&&i<42)parapet(bayuEdge(i,y),bayuEdge(i+1,y),y);
   else if(i<10||i>46){const [x2,,z2]=bayuEdge(i,y);rod(x2,y+.74,z2,.046,1.02,.046,12499892);}
   const [x,z,ang]=path(i+.5,26.31);
   if(clearEnd(i)||i===27||i===28||i===59||i===60){
    const len=i>=24&&i<32||i>=56?3.12:3.42;
    for(let j=-5;j<=5;j++){const d=len*j/11,pt=(w,h)=>[x+cos(ang)*(d+w),y+h,z-sin(ang)*(d+w)];quad(zinc,pt(-.013,.16),pt(.013,.16),pt(.013,1.05),pt(-.013,1.05));}
   }
  }
  for(const s of [-1,1]){
   const x=s*(E+.12),bk=s*8.75;
   for(let j=0;j<=7;j++){
    const z=Z-j*6;B(x,y+1.52,z,.57,3.13,.5,16184043,0,0,0,root,columnFinish);rod(bk,y+1.52,z,.37,2.8,.31,11709084);
    if(j===7)continue;
    rod(x,y+2.84,z-3,.59,.31,6.04,12498858);rod(x+s*.44,y+2.51,z-3,.085,.075,6.03,9846060);
    panel(upperGlass,bk,y+1.43,z-3,5.98,2.55,-s*PI*.5);
    for(let k=1;k<5;k++)rod(bk-.055*s,y+1.45,z-1.2*k,.1,2.58,.047,6055526);
    rod(bk-.04*s,y+2.54,z-3,.11,.08,5.96,8882817);rod(bk-.65*s,y+2.88,z-3,.09,.037,3.22,16777215,0,root);
    if(j%2===row%2){const x2=x+s*.49;rod(x2,y+.54,z-3,.14,.76,1.35,4936785);rod(x2-.4*s,y+.52,z-3,.75,.075,1.35,10057304);}
   }
  }
  if(row>0)for(let i=0;i<64;i++)if((i*11+row*3)%23<5){
   const [x,,z]=bayuEdge(i,y),[X,,zz]=bayuEdge(i+1,y),over=1.28+rng()*1.4;
   quad(wild,[x,y-over,z],[X,y-over,zz],[X,y+.18,zz],[x,y+.18,z],i*.092,(i+1)*.092,0,1,growth);
  }
  for(const sg of [-1,1]){for(const a of [-1,1])rod(a*5.73,y+1.56,sg*24.1,.41,2.78,.49,12303025);rod(0,y+2.77,sg*23.61,12.3,.26,.24,12104617);}
 }
 for(let z=-21;z<=21;z+=3){
  rod(0,H-.82,z,16.1,.47,.28,12563880);
  for(const s of [-1,1]){rod(s*5.46,H-1.26,z,.023,.4,.023,9211008);rod(s*5.46,H-1.49,z,.23,.062,.12,6644829);B(s*5.46,H-1.545,z,.18,.029,.08,16777215,0,0,0,root,warm);}
 }
 for(let i=14;i<42;i++){const a=bayuEdge(i,H-1.72);connect(a,bayuEdge(i+1,H-1.72),.059,.052,16777215,root,warm);(i&1)===0&&rod(a[0],H-1.34,a[2],.019,.79,.019,9079427);}
 for(const s of [-1,1])for(const e of [-1,1]){
  const z=e*15,fr=s*6.15;api.block(s*10.65,z,9,12);
  if(s<0){B(-10.65,2.1,z,9,4.2,12,16774120,0,0,0,root,podiumClay);rod(-6.11,.19,z,.09,.29,11.91,8944232);}
  else{
   B(11.8,2.1,z,6.7,4.2,12,15722716,0,0,0,root,podiumClay);B(7.28,.13,z,2.36,.19,11.94,12303280);B(7.28,3.9,z,2.36,.55,11.94,11111798);panel(glass,fr,1.93,z,11.93,3.49,-PI/2);
   for(let i=0;i<=8;i++){
    const q=z-6+1.5*i;rod(6.126,1.87,q,.122,3.67,.063,3425347);if(i===8)continue;
    rod(7.72,.68,q+.75,.51,.97,1.42,8677198);rod(7.72,1.2,q+.75,.58,.075,1.48,14276300);
    i%3===1&&B(7.73,2.95,q+.75,.23,.064,1.07,16777215,0,0,0,root,warm);
    for(let j=0;j<3;j++)rod(7.68,1.44+j*.084,q+.36+i*.06,.3,.076,.32,9732708);
   }
   for(const y of [.19,2.66,3.6])rod(6.102,y,z,.16,.092,11.94,4608592);
   for(const q of [z-5.96,z+5.96]){panel(glass,7.29,1.91,q,2.26,3.46,q>z?0:PI);rod(7.28,2.66,q,2.39,.087,.09,4477006);}
  }
  for(const ed of [9,21]){
   const face=e*(ed===21?21.027:8.973),out=e*(ed===21?1:-1),ct=s*(ed===21?10.86:11.43),w=s<0?5.11:4.63;
   panel(upperGlass,ct,1.79,face,w,3.16,out>0?0:PI);
   for(const h of [.2,2.59,3.39])rod(ct,h,face+out*.034,w+.1,.072,.088,8687755);
   for(let i=-2;i<=2;i++)rod(ct+w*i*.25,1.8,face+out*.051,.062,3.16,.066,10857633);
   for(const k of [-1,1]){rod(ct+k*.105,1.26,face+out*.123,.025,.53,.045,14211017);rod(ct+k*w*.348,1.51,face+out*.078,w*.21,.14,.03,11255221);}
   B(s*14.7,2.1,face,.53,4.13,.51,14933974,0,0,0,root,columnFinish);api.block(s*14.7,face,.52,.52);
  }
 }
 for(const s of [-1,1])for(let z=-21;z<=21;z+=6){
  const x=s*6.28;B(x,2.116,z,.58,4.16,.58,16118763,0,0,0,root,columnFinish);api.block(x,z,.58,.58);B(x,.115,z,.62,.17,.62,9407356);shade(x,z,1.72,1.72);z!==21&&rod(x,3.94,z+3,.62,.45,6.04,13682616);
 }
 for(const s of [-1,1]){
  for(const z2 of [27.5,34.2])for(const sd of [-1,1]){
   const x=sd*(z2===27.5?6:5.91);B(x,2.118,s*z2,.67,4.16,.7,16381934,0,0,0,root,columnFinish);api.block(x,s*z2,.67,.7);shade(x,s*z2,1.77,1.8);rod(x,.236,s*z2,.72,.39,.75,9801604);rod(x,3.84,s*z2,.83,.51,.82,13616565);
  }
  for(let j=0;j<6;j++){const z2=s*(21.45+j*3.31);rod(0,3.962,z2,14.25,.435,.29,13419445);for(const x of [-4.96,4.96]){rod(x,3.725,z2,.164,.073,.34,5263435);B(x,3.676,z2,.104,.033,.28,16777215,0,0,0,root,warm);}}
  for(const x of [-5.58,5.58])rod(x,3.626,s*29.35,.075,.071,16.25,10373430);
  const z=s*23.45;B(0,3.283,z,3.73,.728,.107,3621952);
  for(const sd of [-1,1]){panel(wall,0,3.283,z+sd*.061,3.71,.696,sd>0?0:PI);rod(1.45*sd,3.9,z,.035,.571,.035,3750199);}
  for(const x of [-3.13,3.13]){
   s===1&&rod(x,.043,0,.029,7e-3,41.8,10063740);
   for(let i=0;i<7;i++){const zz=s*(22.65+2.25*i),xx=x+Math.sign(x)*(i%2?-.88:.88),nx=x+Math.sign(x)*(i%2?.88:-.88);rod(xx,3.907,zz,.016,.49,.018,7894121);i<6&&connect([xx,3.646,zz],[nx,3.646,zz+s*2.25],.059,.063,16777215,root,warm);}
  }
 }
 for(const s of [-1,1]){
  for(let k=0;k<7;k++){const x=(6.28+3*k)*s,zz=k%2?-1.57:1.57;rod(x,3.96,0,.28,.436,17.8,12432808);k<6&&connect([x,3.622,zz],[x+3*s,3.622,-zz],.056,.053,16777215,root,warm);rod(x,3.71,zz,.028,.217,.028,9323834);}
  for(const z of [-4.45,4.45]){rod(16.5*s,3.704,z,19.92,.11,.086,9653558);for(const i of [10,15.84,21.68])rod(i*s,3.83,z,.087,.23,.138,6514529);}
 }
 addTower(T,ctx,rod,shade);
 const fans=addFans(T,ctx,info,connect,trim),market=marketStreet(T,{...ctx,now,shade,rod,connect,trim,warm,signLight,glass,info,rng});
 if(typeof document<"u"&&pads.length){
  const c=document.createElement("canvas");c.width=c.height=128;const g=c.getContext("2d"),gr=g.createRadialGradient(64,64,4,64,64,64);
  for(const [t,col] of [[0,"rgba(19,19,16,.86)"],[.49,"rgba(19,19,16,.55)"],[.8,"rgba(19,19,16,.10)"],[1,"rgba(19,19,16,0)"]])gr.addColorStop(t,col);
  g.fillStyle=gr;g.fillRect(0,0,128,128);
  const obj=new T.InstancedMesh(pad,new T.MeshBasicMaterial({name:"Bayu · contact",map:new T.CanvasTexture(c),transparent:!0,opacity:.49,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),pads.length);
  pads.forEach((m,n)=>obj.setMatrixAt(n,m));obj.name="Bayu · contact";obj.computeBoundingSphere();root.add(obj);
 }
 let old=-1;
 return {info,update(blend,time=0,active=!0){
  if(blend!==old){
   const on=1-blend;warm.emissiveIntensity=1.68*on;strip.emissiveIntensity=1.22*on;signLight.emissiveIntensity=3.45*on+.36*blend;
   upperGlass.emissiveIntensity=.29*on;wall.emissiveIntensity=.65*on;nosing.emissiveIntensity=.022*on;rebated.emissiveIntensity=.105*on;
   for(const [l,day,dusk] of lamps){l.intensity=day*on+dusk*blend;l.color.set(bayuDayColor).lerp(warmDusk,blend);}
   market?.update(blend);old=blend;
  }
  fans(blend,time,active);
 }};
}
function addTower(T,ctx,rod,shade){
 const {B,C,panel,material,towerX:x,towerZ:z,path,wild,growth}=ctx,mx=x+2.126;
 const vents=material("Bayu · perforated clay grille",10248775,160,1024,(g,w,h)=>{
  const r=materialPrng(7799);g.fillStyle="#9c7663";g.fillRect(0,0,w,h);
  for(let j=0;j<128;j++)for(let k=-1;k<=8;k++){
   const u=k*20+j%2*10,v=j*8;g.fillStyle=["#ae7156","#b47e64","#ab7253","#b47555","#a2674e"][Math.floor(r()*5)];g.fillRect(u+.55,v+.45,19,7.3);
   if(j%2){g.fillStyle="#5a3b30";g.fillRect(u+6,v+.55,7,6.2);g.clearRect(u+6.1,v+1.7,6,5.2);}
  }
 },.34);
 for(const s of [-1,1]){const zz=z+s*2.596;rod(x-1.315,10.42,zz,1.28,18.28,.043,4730665);panel(vents,x-1.315,10.42,zz+s*.035,1.29,18.28,s>0?0:PI);}
 rod(mx+.025,10.15,z-1.52,.064,19.2,1.41,3614498);panel(vents,mx+.067,10.15,z-1.52,1.434,19.2,PI/2);rod(mx+.032,1.42,z+.72,.068,2.76,2.29,3158059);
 for(const k of [-1,1]){
  rod(mx+.086,1.36,z+.72+k*.508,.062,2.56,.979,5660250);rod(mx+.129,1.16,z+.72+k*.508,.066,.076,.71,11579297);
  rod(mx+.129,2.08,z+.72+k*.352,.038,.44,.21,2307640);rod(mx+.139,.197,z+.72+k*.508,.069,.246,.942,7566446);rod(mx+.11,1.423,z+.72+k*1.04,.103,2.77,.086,9540492);
 }
 rod(mx+.109,2.795,z+.72,.114,.092,2.2,10724248);B(mx+.288,.076,z+.72,.57,.071,2.27,8814449);rod(mx+.085,3.156,z+.72,.18,.14,.646,4805713);rod(mx+.18,3.156,z+.72,.017,.079,.59,11779736);
 shade(mx+.16,z+.72,1.52,3.9);C(mx+.123,2.068,z+2.15,.124,4.08,.124,7562580);
 for(const y of [.32,1.75,3.22])rod(mx+.105,y,z+2.15,.197,.051,.16,10196361);
 for(const i of [2,4,6,8,10,12,14,16,18,20,22,26,30,33,37,42,45,49,54,57,61]){
  const [px,pz,a]=path(i+.5,28.7),dx=sin(a),dz=cos(a),base=ctx.apron?.delta(px,pz)??0,ct=ctx.apron?ctx.apron.groundShade(px,pz):.046;
  ct!==null&&shade(px,pz,2.6,2.6,ct);rod(px-dx*.454,1.93+base,pz-dz*.454,.197,.258,.104,5527635,a);rod(px-dx*.51,1.928+base,pz-dz*.51,.146,.202,.036,13421762,a);
  base<1.8&&B(px-dx*1.48,4.135,pz-dz*1.48,.244,.21,2.95,12433579,a);i%4===0&&panel(wild,px-dx*.56,2.39+base,pz-dz*.56,.54,2.29,a,growth);
 }
}
function addFans(T,{api,root,put},info,connect,trim){
 const frame=new T.TorusGeometry(.776,.032,5,api.lite?18:32),inner=new T.TorusGeometry(.518,9e-3,3,api.lite?16:26),hub=new T.CylinderGeometry(.125,.125,.32,12);
 const shaft=new T.Object3D(),temp=new T.Object3D(),vec=new T.Vector3(),mat=new T.Matrix4(),basis=[],p=[],idx=[];
 for(let j=0;j<8;j++){const a=j*PI/4,k=p.length/3;for(const [u,v,w] of [[.08,-.036,.046],[.724,-.083,.023],[.693,.11,-.04],[.081,.036,-.035]])p.push(u*cos(a)-v*sin(a),u*sin(a)+v*cos(a),w);idx.push(k,k+1,k+2,k,k+2,k+3);}
 const rotor=new T.BufferGeometry().setAttribute("position",new T.Float32BufferAttribute(p,3)).setIndex(idx);rotor.computeVertexNormals();
 const fans=[[-5.65,5.12,15,1.04],[-5.65,5.12,3,1.07],[-5.65,5.12,-9,1.13],[-5.65,5.12,-19,2.06]];
 for(const [x,y,z,yaw] of fans){
  const tilt=.154;shaft.position.set(x,y,z);shaft.rotation.set(tilt,yaw,0,"YXZ");shaft.updateMatrix();basis.push(shaft.matrix.clone());
  const world=(dx,dy,dz)=>vec.set(dx,dy,dz).applyMatrix4(shaft.matrix).toArray();
  for(const dz of [-.112,.126])put(frame,...world(0,0,dz),1,1,1,1645596,yaw,0,tilt,root,trim);
  put(inner,...world(0,0,.126),1,1,1,3553074,yaw,0,tilt,root,trim);put(hub,x,y,z,1,1,1,2436137,yaw,0,tilt+PI/2,root,trim);
  for(let j=0;j<16;j++){const a2=j*PI/8,c=cos(a2),s=sin(a2);connect(world(.095*c,.095*s,.126),world(.766*c,.766*s,.126),.013,.014,2830641);(j&1)===0&&connect(world(.763*c,.763*s,-.112),world(.763*c,.763*s,.126),.024,.025,1514781);}
  connect([-6.42,y-.41,z],world(0,0,-.168),.078,.081,2830382);connect([-6.42,y+.33,z],world(0,0,-.168),.076,.074,2830382);info.fans.push([x,y,z]);
 }
 const blades=new T.InstancedMesh(rotor,new T.MeshStandardMaterial({name:"Bayu · axial fan blades",color:1514521,roughness:.53,side:T.DoubleSide}),fans.length);
 blades.receiveShadow=!0;blades.name="Bayu · axial fan blades";let old=NaN,acc=0,last=0;
 function turn(blend,time,active=!0){
  const dt=Math.max(0,Math.min(.09,time-last));last=time;acc+=dt*(1-blend);
  if(active && blades.layers.mask !== 0 && old!==acc){old=acc;for(let i=0;i<fans.length;i++){temp.rotation.z=acc*(1.38+.082*i)+.12*i;temp.updateMatrix();blades.setMatrixAt(i,mat.multiplyMatrices(basis[i],temp.matrix));}blades.instanceMatrix.needsUpdate=!0;}
 }
 turn(0,0);blades.computeBoundingSphere();root.add(blades);return turn;
}
