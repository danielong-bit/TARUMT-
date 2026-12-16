// KL · Arena / Bayu Walk. Procedural, not a projected photograph.
// November 2026 overhead, April school event and July architect views are
// cross-checked in BAYU-REFERENCES.md. Compass side, lengths and furniture
// are interpretive; proportions fit the original campus-scale stadium.
import {materialPrng,skyReflection} from './campus-materials.mjs';
import {marketStreet} from './bayu-market.mjs';
import {bayuLights,bayuRadius,bayuDecay,bayuDayColor,bayuDuskColor} from './bayu-lighting.mjs';
const {sin,cos,hypot,PI}=Math;
const E=6.28,Z=21;

// The winding of the 64 vertices matches the existing outside stadium skin.
// Eight edge spans are end bridges. Each of seven bays on ONE side steps
// towards the void; the opposite gallery is flat, with wall-mounted fans.
export const clearEnd=i=>(i>=10&&i<14)||(i>=42&&i<46);
export function bayuEdge(i,y){
  i=((i%64)+64)%64;
  if(i>=10 && i<=14)return [-E+(i-10)*E*.5,y,Z];
  if(i>=42 && i<=46)return [E-(i-42)*E*.5,y,-Z];
  if(i>14 && i<42){
    const j=i-14;
    return [E-[0,1.36,2.72,1.36][j%4],y,Z-j*1.5];
  }
  return [-E,y,-Z+(i<10?i+18:i-46)*1.5];
}

export function buildBayuWalk(T,ctx){
  const {root,growth,B,C,quad,panel,material,put,path,zinc,concrete,columnFinish,
    wood,shadow,plain,podiumClay,wild,H,dy,bottom,towerX,towerZ,api}=ctx;
  const now=api.present||root,lite=!!api.lite;
  const rng=materialPrng(41124);
  const info={version:6,structuralSpan:E*2,axialClearWidth:5.44,
    upperDecks:5,facetsPerDeck:7,endBridgesPerDeck:2,balusters:0,lamps:0,market:[],fans:[]};
  // Small construction members share one untextured batch. Mark as trim
  // so hundreds of thin bars aren't redrawn into the sun's moving shadow.
  const trim=material('Bayu · painted hardware',0xffffff);
  trim.userData.bayuTrim=true;
  const rod=(x,y,z,w,h,d,color,angle=0,phase=root)=>B(x,y,z,w,h,d,color,angle,0,0,phase,trim);
  const connect=(a,b,w,h,color,phase=root,finish=trim)=>{
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
    B((a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,
      hypot(dx,dy,dz),h,w,color,Math.atan2(-dz,dx),Math.atan2(dy,hypot(dx,dz)),0,phase,finish);
  };
  const warm=new T.MeshStandardMaterial({name:'Bayu · linear lamps',color:0xe5e0d5,roughness:.56,
    emissive:0xffe1bc,emissiveIntensity:1.25,side:T.DoubleSide});
  const strip=warm.clone();strip.name='Bayu · concealed edge uplights';
  const signLight=warm.clone();signLight.name='Bayu · festoon lamps';signLight.emissiveIntensity=2.6;
  for(const m of [warm,strip,signLight])m.userData.bayuTrim=true;
  const glass=new T.MeshStandardMaterial({name:'Bayu · clear laminated panels',
    color:0x83a199,transparent:true,opacity:.27,depthWrite:false,metalness:.21,
    envMap:skyReflection(T),envMapIntensity:.28,roughness:.19,side:T.DoubleSide});
  glass.forceSinglePass=true;
  const upperGlass=new T.MeshStandardMaterial({name:'Bayu · recessed upper corridor',
    color:0x42504e,roughness:.28,metalness:.17,envMap:skyReflection(T),envMapIntensity:.106,
    emissive:0x586561,emissiveIntensity:.25,side:T.DoubleSide});
  // A thin bronze carrier catches the cove light under each projecting slab.
  // The reflected band only brightens the inner faces, never the whole stadium.
  const nosing=concrete.clone();nosing.name='Bayu · raw board-marked beam';
  nosing.emissive.set(0xffe1c0);
  const rebated=material('Bayu · fluted steel soffit',0x9e8e77,128,256,(g,w,h)=>{
    const grad=g.createLinearGradient(0,0,0,h);
    grad.addColorStop(0,'#8f8477');grad.addColorStop(.4,'#c0ac92');grad.addColorStop(1,'#e2dacc');
    g.fillStyle=grad;g.fillRect(0,0,w,h);
    for(let j=0;j<w;j+=8){g.fillStyle='#8f8778';g.fillRect(j,0,1,h);
      g.fillStyle='rgba(249,229,209,.50)';g.fillRect(j+1,0,1,h);}
  });
  rebated.emissive.set(0xffe8cf);
  const wall=material('Bayu · recessed wayfinding',0x323e3a,1024,192,(g,w,h)=>{
    g.fillStyle='#273233';g.fillRect(0,0,w,h);g.fillStyle='#d99142';g.fillRect(0,0,15,h);
    g.fillStyle='#efe7d8';g.font='bold 96px Arial,sans-serif';g.textBaseline='middle';
    g.fillText('BAYU WALK',60,101,710);
    g.fillStyle='#d5d6c9';g.fillRect(791,37,2,116);
    g.font='600 40px Arial,sans-serif';g.textAlign='center';g.fillText('ARENA',903,77,170);
    g.fillStyle='#f2ab5d';g.fillText('G',903,128);
  });
  wall.emissive.set(0x3b4540);
  const lamps=[];
  const warmDusk=new T.Color(bayuDuskColor);
  for(const {position,day,dusk} of bayuLights){
    const lamp=new T.PointLight(bayuDayColor,day,bayuRadius,bayuDecay);
    lamp.name='Bayu · market cross-string';
    lamp.position.fromArray(position);root.add(lamp);lamps.push([lamp,day,dusk]);
  }
  info.lamps=lamps.length;
  // Contact darkening is local to actual geometry; it never occludes the
  // path, never enters the light baker, and has no external raster source.
  const pad=new T.PlaneGeometry(),pc=new T.Object3D(),pads=[];
  const shade=(x,z,w,d,y=.046,yaw=0)=>{pc.position.set(x,y,z);pc.scale.set(w,d,1);
    pc.rotation.set(-PI/2,yaw,0,'YXZ');pc.updateMatrix();pads.push(pc.matrix.clone());};

  const EAVE=E-.06;
  function parapet(a,b,y,skip=0){
    const [x,,z]=a,[X,,Z]=b,dx=X-x,dz=Z-z,len=hypot(dx,dz),nx=-dz/len,nz=dx/len;
    const p=(t,r,v)=>[x+t*dx+r*nx,y+v,z+t*dz+r*nz];
    // Winding follows the inner void. Solid concrete does NOT reach the
    // handrail: standing and sitting silhouettes behind it stay visible.
    quad(nosing,p(0,0,-.22),p(1,0,-.22),p(1,0,.16),p(0,0,.16),0,len/2,0,.43);
    quad(rebated,p(0,-.015,-.215),p(1,-.015,-.215),p(1,-.015,.046),p(0,-.015,.046),0,len/1.15);
    connect(p(0,-.013,.17),p(1,-.013,.17),.098,.052,0x969995);
    connect(p(0,-.018,.194),p(1,-.018,.194),.057,.021,0x535752);
    connect(p(0,0,1.238),p(1,0,1.238),.053,.044,0xe7e6db);
    connect(p(0,0,.247),p(1,0,.247),.035,.033,0x9ca099);
    if(!skip)connect(p(0,-.058,-.245),p(1,-.058,-.245),.079,.039,0xffffff,root,strip);
    const n=Math.max(3,Math.round(len/(lite?.185:.11))),k=(lite?.014:.0095)/len;
    // Actual vertical flat-steel blades, not one dark solid backsplash.
    for(let i=0;i<n;i++){
      const t=(i+.5)/n;
      quad(zinc,p(t-k,0,.246),p(t+k,0,.246),p(t+k,0,1.24),p(t-k,0,1.24),0,1,0,1);
      info.balusters++;
    }
    rod(x,y+.73,z,.042,1.014,.042,0xb5b5aa);
  }
  for(let row=0;row<5;row++){
    const y=bottom+dy*row;
    for(let i=0;i<64;i++){
      // Three straight runs have one continuous capping each, not a
      // separate stack of four boxes at every mesh tessellation seam.
      if(i===10||i===42)parapet(bayuEdge(i,y),bayuEdge(i+4,y),y);
      else if(i===46)parapet(bayuEdge(46,y),bayuEdge(10,y),y,true);
      else if(i>=14&&i<42)parapet(bayuEdge(i,y),bayuEdge(i+1,y),y);
      else if(i<10||i>46){const [x,,z]=bayuEdge(i,y);rod(x,y+.74,z,.046,1.02,.046,0xbebbb4);}
      // Gaps between planted surfaces let the stair and open end read.
      const [x,z,angle]=path(i+.5,26.31);
      if(clearEnd(i)||i===27||i===28||i===59||i===60){
        const len=i>=24&&i<32||i>=56?3.12:3.42;
        for(let j=-5;j<=5;j++){
          const d=len*j/11;
          const pt=(w,h)=>[x+cos(angle)*(d+w),y+h,z-sin(angle)*(d+w)];
          quad(zinc,pt(-.013,.16),pt(.013,.16),pt(.013,1.05),pt(-.013,1.05));
        }
      }
    }
    // Upper galleries: structural white piers, glass reveals, toe channels,
    // and a small number of blue-green openings, instead of an opaque wall.
    for(const side of [-1,1]){
      const x=side*(E+.12),back=side*8.75;
      for(let j=0;j<=7;j++){
        const z=Z-j*6;
        B(x,y+1.52,z,.57,3.13,.5,0xf6f2eb,0,0,0,root,columnFinish);
        rod(back,y+1.52,z,.37,2.8,.31,0xb2aa9c);
        if(j===7)continue;
        rod(x,y+2.84,z-3,.59,.31,6.04,0xbeb7aa);
        rod(x+side*.44,y+2.51,z-3,.085,.075,6.03,0x963d2c);
        panel(upperGlass,back,y+1.43,z-3,5.98,2.55,-side*PI*.5);
        for(let k=1;k<5;k++)rod(back-.055*side,y+1.45,z-1.2*k,.1,2.58,.047,0x5c6666);
        rod(back-.04*side,y+2.54,z-3,.11,.08,5.96,0x878a81);
        rod(back-.65*side,y+2.88,z-3,.09,.037,3.22,0xffffff,0,root);
        if(j%2===row%2){
          const x2=x+side*.49;
          rod(x2,y+.54,z-3,.14,.76,1.35,0x4b5451);
          rod(x2-.4*side,y+.52,z-3,.75,.075,1.35,0x997658);
        }
      }
    }
    if(row>0)for(let i=0;i<64;i++)if((i*11+row*3)%23<5){
      const [x,,z]=bayuEdge(i,y),[X,,zz]=bayuEdge(i+1,y);
      const over=1.28+rng()*1.4;
      quad(wild,[x,y-over,z],[X,y-over,zz],[X,y+.18,zz],[x,y+.18,z],i*.092,(i+1)*.092,0,1,growth);
    }
    // End corridors deliberately remain open above each bridge: standing
    // within the market reveals bright views through the complete building.
    for(const sign of [-1,1]){
      for(const a of [-1,1])rod(a*5.73,y+1.56,sign*24.1,.41,2.78,.49,0xbbbab1);
      rod(0,y+2.77,sign*23.61,12.3,.26,.24,0xb8b3a9);
    }
  }
  // Broad concrete joists under the pitch; the zig-zag lamps in the
  // architectural photo are suspended from these, not floating at head height.
  for(let z=-21;z<=21;z+=3){
    rod(0,H-.82,z,16.1,.47,.28,0xbfb5a8);
    for(const s of [-1,1]){
      rod(s*5.46,H-1.26,z,.023,.4,.023,0x8c8c80);
      rod(s*5.46,H-1.49,z,.23,.062,.12,0x65645d);
      B(s*5.46,H-1.545,z,.18,.029,.08,0xffffff,0,0,0,root,warm);
    }
  }
  for(let i=14;i<42;i++){
    const a=bayuEdge(i,H-1.72),b=bayuEdge(i+1,H-1.72);
    connect(a,b,.059,.052,0xffffff,root,warm);
    if((i&1)===0)rod(a[0],H-1.34,a[2],.019,.79,.019,0x8a8a83);
  }

  // Ground-floor walls: staggered market-side glass bays and opposite
  // continuous running bond. Recessed retail interior, no false door to enter.
  for(const side of [-1,1])for(const end of [-1,1]){
    const z=end*15,front=side*6.15;
    api.block(side*10.65,z,9,12);
    if(side<0){
      B(-10.65,2.1,z,9,4.2,12,0xfff3e8,0,0,0,root,podiumClay);
      rod(-6.11,.19,z,.09,.29,11.91,0x887a68);
    }else{
      B(11.8,2.1,z,6.7,4.2,12,0xefe8dc,0,0,0,root,podiumClay);
      B(7.28,.13,z,2.36,.19,11.94,0xbbbbb0);
      B(7.28,3.9,z,2.36,.55,11.94,0xa98d76);
      panel(glass,front,1.93,z,11.93,3.49,-PI/2);
      for(let i=0;i<=8;i++){
        const q=z-6+1.5*i;
        rod(6.126,1.87,q,.122,3.67,.063,0x344443);
        if(i===8)continue;
        rod(7.72,.68,q+.75,.51,.97,1.42,0x84674e);
        rod(7.72,1.20,q+.75,.58,.075,1.48,0xd9d6cc);
        if(i%3===1)B(7.73,2.95,q+.75,.23,.064,1.07,0xffffff,0,0,0,root,warm);
        for(let j=0;j<3;j++)rod(7.68,1.44+j*.084,q+.36+i*.06,.3,.076,.32,0x948264);
      }
      for(const y of [.19,2.66,3.6])rod(6.102,y,z,.16,.092,11.94,0x465250);
      for(const q of [z-5.96,z+5.96]){
        panel(glass,7.29,1.91,q,2.26,3.46,q>z?0:PI);
        rod(7.28,2.66,q,2.39,.087,.09,0x44504e);
      }
    }
    // Glazed end wall with aluminum frame and translucent joinery. Maintain
    // the two clear cross-passages from west to east and south to north.
    for(const edge of [9,21]){
      const face=end*(edge===21?21.027:8.973),out=end*(edge===21?1:-1);
      const center=side*(edge===21?10.86:11.43),width=side<0?5.11:4.63;
      panel(upperGlass,center,1.79,face,width,3.16,out>0?0:PI);
      for(const h of [.2,2.59,3.39])rod(center,h,face+out*.034,width+.1,.072,.088,0x84908b);
      for(let i=-2;i<=2;i++)rod(center+width*i*.25,1.8,face+out*.051,.062,3.16,.066,0xa5aca1);
      for(const k of [-1,1])rod(center+k*.105,1.26,face+out*.123,.025,.53,.045,0xd8d7c9);
      for(const k of [-1,1]){
        const x=center+k*width*.348;
        rod(x,1.51,face+out*.078,width*.21,.14,.03,0xabbdb5);
      }
      const x=side*14.7;
      B(x,2.1,face,.53,4.13,.51,0xe3dfd6,0,0,0,root,columnFinish);
      api.block(x,face,.52,.52);
    }
  }
  for(const side of [-1,1])for(let z=-21;z<=21;z+=6){
    const x=side*6.28;
    B(x,2.116,z,.58,4.16,.58,0xf5f3eb,0,0,0,root,columnFinish);api.block(x,z,.58,.58);
    B(x,.115,z,.62,.17,.62,0x8f8b7c);shade(x,z,1.72,1.72);
    if(z!==21)rod(x,3.94,z+3,.62,.45,6.04,0xd0c7b8);
  }
  for(const s of [-1,1]){
    for(const z of [27.5,34.2]){
      for(const side of [-1,1]){
        const x=side*(z===27.5?6:5.91);
        B(x,2.118,s*z,.67,4.16,.7,0xf9f7ee,0,0,0,root,columnFinish);
        api.block(x,s*z,.67,.7);shade(x,s*z,1.77,1.8);
        rod(x,.236,s*z,.72,.39,.75,0x958f84);
        rod(x,3.84,s*z,.83,.51,.82,0xcfc5b5);
      }
    }
    for(let j=0;j<6;j++){
      const z=s*(21.45+j*3.31);
      rod(0,3.962,z,14.25,.435,.29,0xccc3b5);
      for(const x of [-4.96,4.96]){
        rod(x,3.725,z,.164,.073,.34,0x50504b);
        B(x,3.676,z,.104,.033,.28,0xffffff,0,0,0,root,warm);
      }
    }
    for(const x of [-5.58,5.58])rod(x,3.626,s*29.35,.075,.071,16.25,0x9e4936);
    // A short suspended navigation board, readable from either approach.
    const z=s*23.45;
    B(0,3.283,z,3.73,.728,.107,0x374440);
    for(const side of [-1,1]){
      panel(wall,0,3.283,z+side*.061,3.71,.696,side>0?0:PI);
      rod(1.45*side,3.9,z,.035,.571,.035,0x393937);
    }
    for(const x of [-3.13,3.13]){
      if(s===1)rod(x,.043,0,.029,.007,41.8,0x998f7c);
      for(let i=0;i<7;i++){
        const zz=s*(22.65+2.25*i);
        const xx=x+Math.sign(x)*(i%2===0?.88:-.88);
        const next=x+Math.sign(x)*(i%2===0?-.88:.88);
        rod(xx,3.907,zz,.016,.49,.018,0x787469);
        if(i<6)connect([xx,3.646,zz],[next,3.646,zz+s*2.25],.059,.063,0xffffff,root,warm);
      }
    }
  }
  // On the west-east link, run ribs from one support to the next. Gate 3's
  // separate covered walk and the street builders own everything off the rim.
  for(const side of [-1,1]){
    for(let k=0;k<7;k++){
      const x=(6.28+3*k)*side;
      rod(x,3.96,0,.28,.436,17.8,0xbdb5a8);
      if(k<6){
        const z=k%2===0?1.57:-1.57;
        connect([x,3.622,z],[x+3*side,3.622,-z],.056,.053,0xffffff,root,warm);
      }
      const zz=k%2===0?1.57:-1.57;
      rod(x,3.71,zz,.028,.217,.028,0x8e453a);
    }
    for(const z of [-4.45,4.45]){
      rod(16.5*side,3.704,z,19.92,.11,.086,0x934d36);
      for(const i of [10,15.84,21.68])rod(i*side,3.83,z,.087,.23,.138,0x636761);
    }
  }
  addTower(T,ctx,rod,shade);
  const fans=addFans(T,ctx,info,connect,trim);
  const market=marketStreet(T,{...ctx,now,shade,rod,connect,trim,warm,signLight,glass,info,rng});
  if(typeof document!=='undefined'&&pads.length){
    const c=document.createElement('canvas');c.width=128;c.height=128;
    const g=c.getContext('2d'),grad=g.createRadialGradient(64,64,4,64,64,64);
    grad.addColorStop(0,'rgba(19,19,16,.86)');grad.addColorStop(.49,'rgba(19,19,16,.55)');
    grad.addColorStop(.8,'rgba(19,19,16,.10)');grad.addColorStop(1,'rgba(19,19,16,0)');
    g.fillStyle=grad;g.fillRect(0,0,128,128);
    const m=new T.MeshBasicMaterial({name:'Bayu · contact',map:new T.CanvasTexture(c),transparent:true,opacity:.49,
      depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
    const obj=new T.InstancedMesh(pad,m,pads.length);pads.forEach((matrix,n)=>obj.setMatrixAt(n,matrix));
    obj.name='Bayu · contact';obj.computeBoundingSphere();root.add(obj);
  }
  let old=-1;
  return {info,update(blend,time=0){
    if(blend!==old){
      const on=1-blend;
      warm.emissiveIntensity=1.68*on;strip.emissiveIntensity=1.22*on;signLight.emissiveIntensity=3.45*on+.36*blend;
      upperGlass.emissiveIntensity=.29*on;wall.emissiveIntensity=.65*on;
      nosing.emissiveIntensity=.022*on;rebated.emissiveIntensity=.105*on;
      for(const [lamp,day,dusk] of lamps){
        lamp.intensity=day*on+dusk*blend;
        lamp.color.set(bayuDayColor).lerp(warmDusk,blend);
      }
      market?.update(blend);
      old=blend;
    }
    fans(blend,time);
  }};
}

// Brick stair tower at the south-west colonnade. Preserve the V5 tower
// footprint and alignment to the Blender gate. A recessed second skin suggests
// the open mortar joints without baking thousands of solid bars as a wall.
function addTower(T,ctx,rod,shade){
  const {root,growth,B,C,panel,material,towerX:x,towerZ:z,path,api,put,wild,wood}=ctx;
  const mx=x+2.126,mz=z+2.576;
  const vents=material('Bayu · perforated clay grille',0x9c6247,160,1024,(g,w,h)=>{
    const r=materialPrng(7799);
    g.fillStyle='#9c7663';g.fillRect(0,0,w,h);
    for(let j=0;j<128;j++)for(let k=-1;k<=8;k++){
      const u=k*20+(j%2)*10,v=j*8;
      g.fillStyle=['#ae7156','#b47e64','#ab7253','#b47555','#a2674e'][Math.floor(r()*5)];
      g.fillRect(u+.55,v+.45,19,7.3);
      if(j%2===1){g.fillStyle='#5a3b30';g.fillRect(u+6,v+.55,7,6.2);g.clearRect(u+6.1,v+1.7,6,5.2);}
    }
  },.34);
  for(const side of [-1,1]){
    const zz=z+side*2.596;
    rod(x-1.315,10.42,zz,1.28,18.28,.043,0x482f29);
    panel(vents,x-1.315,10.42,zz+side*.035,1.29,18.28,side>0?0:PI);
  }
  rod(mx+.025,10.15,z-1.52,.064,19.2,1.41,0x372722);
  panel(vents,mx+.067,10.15,z-1.52,1.434,19.2,PI/2);
  // The landing at grade is a closed threshold, not a door interaction.
  rod(mx+.032,1.42,z+.72,.068,2.76,2.29,0x30302b);
  for(const k of [-1,1]){
    rod(mx+.086,1.36,z+.72+k*.508,.062,2.56,.979,0x565e5a);
    rod(mx+.129,1.16,z+.72+k*.508,.066,.076,.71,0xb0afa1);
    rod(mx+.129,2.08,z+.72+k*.352,.038,.44,.21,0x233638);
    rod(mx+.139,.197,z+.72+k*.508,.069,.246,.942,0x73746e);
    rod(mx+.11,1.423,z+.72+k*1.04,.103,2.77,.086,0x91938c);
  }
  rod(mx+.109,2.795,z+.72,.114,.092,2.2,0xa3a398);
  B(mx+.288,.076,z+.72,.57,.071,2.27,0x867f71);
  rod(mx+.085,3.156,z+.72,.18,.14,.646,0x495451);
  rod(mx+.18,3.156,z+.72,.017,.079,.59,0xb3be98);
  shade(mx+.16,z+.72,1.52,3.9);
  // Lower rain leader and guard bands; clear of the public axis.
  C(mx+.123,2.068,z+2.15,.124,4.08,.124,0x736554);
  for(const y of [.32,1.75,3.22])rod(mx+.105,y,z+2.15,.197,.051,.16,0x9b9589);
  // Angled greys at the rim match the original column runs.
  for(const i of [2,4,6,8,10,12,14,16,18,20,22,26,30,33,37,42,45,49,54,57,61]){
    const [px,pz,a]=path(i+.5,28.7),dx=sin(a),dz=cos(a);
    // Fit only these external column tags and ledgers to the ground apron.
    const base=ctx.apron?.delta(px,pz)??0;
    const contact=ctx.apron?ctx.apron.groundShade(px,pz):.046;
    if(contact!==null)shade(px,pz,2.6,2.6,contact);
    rod(px-dx*.454,1.93+base,pz-dz*.454,.197,.258,.104,0x545853,a);
    rod(px-dx*.51,1.928+base,pz-dz*.51,.146,.202,.036,0xccccc2,a);
    if(base<1.8)B(px-dx*1.48,4.135,pz-dz*1.48,.244,.21,2.95,0xbdb8ab,a);
    if(i%4===0)panel(wild,px-dx*.56,2.39+base,pz-dz*.56,.54,2.29,a,growth);
  }
}

// Projecting, caged black axial fans are mounted along the straight wall.
// Blades form one instanced draw; guards and supports remain stationary.
// Time comes from the host simulation, not Date.now or requestAnimationFrame.
function addFans(T,ctx,info,connect,trim){
  const {api,root,B,put}=ctx;
  const frame=new T.TorusGeometry(.776,.032,5,api.lite?18:32);
  const inner=new T.TorusGeometry(.518,.009,3,api.lite?16:26);
  const hub=new T.CylinderGeometry(.125,.125,.32,12);
  const shaft=new T.Object3D(),temp=new T.Object3D(),basis=[],vec=new T.Vector3(),mat=new T.Matrix4();
  const p=[],idx=[];
  for(let j=0;j<8;j++){
    const a=j*Math.PI/4;
    const k=p.length/3;
    for(const [u,v,w] of [[.08,-.036,.046],[.724,-.083,.023],[.693,.11,-.04],[.081,.036,-.035]])
      p.push(u*cos(a)-v*sin(a),u*sin(a)+v*cos(a),w);
    idx.push(k,k+1,k+2,k,k+2,k+3);
  }
  const rotor=new T.BufferGeometry();
  rotor.setAttribute('position',new T.Float32BufferAttribute(p,3));rotor.setIndex(idx);rotor.computeVertexNormals();
  const fans=[[-5.65,5.12,15,1.04],[-5.65,5.12,3,1.07],[-5.65,5.12,-9,1.13],[-5.65,5.12,-19,2.06]];
  for(const [x,y,z,a] of fans){
    const yaw=a,tilt=.154;
    shaft.position.set(x,y,z);shaft.rotation.set(tilt,yaw,0,'YXZ');shaft.updateMatrix();
    basis.push(shaft.matrix.clone());
    const world=(dx,dy,dz)=>vec.set(dx,dy,dz).applyMatrix4(shaft.matrix).toArray();
    for(const dz of [-.112,.126])put(frame,...world(0,0,dz),1,1,1,0x191c1c,yaw,0,tilt,root,trim);
    put(inner,...world(0,0,.126),1,1,1,0x363732,yaw,0,tilt,root,trim);
    put(hub,x,y,z,1,1,1,0x252c29,yaw,0,tilt+PI/2,root,trim);
    for(let j=0;j<16;j++){
      const a=j*PI/8,c=cos(a),s=sin(a);
      connect(world(.095*c,.095*s,.126),world(.766*c,.766*s,.126),.013,.014,0x2b3131);
      if((j&1)===0)connect(world(.763*c,.763*s,-.112),world(.763*c,.763*s,.126),.024,.025,0x171d1d);
    }
    connect([-6.42,y-.41,z],world(0,0,-.168),.078,.081,0x2b302e);
    connect([-6.42,y+.33,z],world(0,0,-.168),.076,.074,0x2b302e);
    info.fans.push([x,y,z]);
  }
  const blades=new T.InstancedMesh(rotor,new T.MeshStandardMaterial({
    name:'Bayu · axial fan blades',color:0x171c19,roughness:.53,side:T.DoubleSide
  }),fans.length);blades.receiveShadow=true;blades.name='Bayu · axial fan blades';
  let old=NaN,acc=0,last=0;
  function turn(blend,time){
    const dt=Math.max(0,Math.min(.09,time-last));last=time;
    acc+=dt*(1-blend);
    if(old===acc)return;
    old=acc;
    for(let i=0;i<fans.length;i++){
      temp.rotation.z=acc*(1.38+.082*i)+.12*i;temp.updateMatrix();
      blades.setMatrixAt(i,mat.multiplyMatrices(basis[i],temp.matrix));
    }
    blades.instanceMatrix.needsUpdate=true;
  }
  turn(0,0);blades.computeBoundingSphere();root.add(blades);return turn;
}
