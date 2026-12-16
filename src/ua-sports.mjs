import {sportKit,stipple} from './sports-kit.mjs';
import {UA} from './sports-plan.mjs';

// Block UA: V6 site envelope, west-side threshold and a south-east return
// suggested by the supplied plan. The sheltered counter and viewing line are
// illustrative; membership, hiring and court access are not simulated.
export function installUaSports(T,api,{map}={}){
  const [cx,cz]=map?map(947,285):[UA.x,UA.z];
  if(Math.abs(cx-UA.x)>.001||Math.abs(cz-UA.z)>.001)throw Error('UA map scale changed');
  const K=sportKit(T,api.scene,'Sports Complex · Block UA'),{box,beam,quad,sign,root,end}=K;
  const half=Math.PI/2,west=-half,light=0xe3decc,framing=0xd8c9ae,white=0xf3eddd,
    dark=0x4c534d,chestnut=0x824d38,shadow=0x473f34,paint=0x266457,
    pale=0x81998e,oxide=0x994935,window=0x426470,copper=0xac6342;
  root.userData.gradeAnchor=[cx,cz];
  const footprints=[];
  function block(x,z,w,d,minY=-.19,maxY=11.37,why='shell'){
    api.block(x,z,w,d,0,{minY,maxY,gradeAnchor:[cx,cz]});footprints.push({x,z,w,d,why});
  }
  const material=K.map('mineral plaster',(g,w,h)=>stipple(g,w,h,'#fffdf3',.12),128,128);
  const plaster=(x,y,z,w,h,d,c=light)=>box(x,y,z,w,h,d,c,0,0,0,material);
  const rail=(x,y,z,w,h,d,c=paint)=>box(x,y,z,w,h,d,c,0,0,0,K.dark);
  const glow=(x,y,z,w,h,d)=>box(x,y,z,w,h,d,0xfff1ca,0,0,0,K.glowing);
  const deck=K.map('concourse stone',(g,w,h)=>{
    stipple(g,w,h,'#cbc3ab',.19);
    g.fillStyle='#817f76';for(let i=0;i<4;i++){g.fillRect(i*w/4,0,1.35,h);g.fillRect(0,i*h/4,w,1.35);}
  },256,256);
  const slab=(x0,x1,z0,z1,y,mat,colour,u,v)=>{
    quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],colour,mat,[0,0,u,0,u,v,0,v]);
  };
  // Draw only a narrow connector over the world pavement. Its projection
  // ends before the pool deck. No road centre-line, Club House or basin moves.
  slab(51.35,58.16,-122.01,-110.18,.064,deck,0xffffff,2.76,4.86);
  slab(57.96,62.21,-121.997,-108.13,.074,deck,0xffffff,1.76,5.76);
  slab(57.96,80.75,-108.15,-102.86,.068,deck,0xe2dfd6,9.2,2.68);
  for(const side of [-1,1]){
    const z=-116.15+side*3.91;
    rail(54.63,.067,z,6.18,.018,.09,0x8b7e68);
    for(let x=51.64;x<57.94;x+=1.05)rail(x,.073,z,.692,.009,.065,0x9d9984);
  }
  // Main body. The western 4.05 units are the playable veranda: north
  // information window, screened view into the sports hall, south pool link.
  block(77.445,-117.9,31.07,19.4,-.3,11.5,'court floor behind rail');
  block(59.98,-124.7,4.0,5.8,-.3,11.3,'counter back rooms');
  block(86.915,-105.9,12.13,4.60,-.3,7.23,'south-east return');
  plaster(75.48,11.054,-117.9,35.62,.31,20.02,0xbebaa8);
  plaster(75.48,10.704,-117.9,35.24,.437,19.79,0xe5ddc6);
  plaster(59.94,1.93,-124.70,3.92,3.87,5.79,0xdac9ab);
  plaster(59.967,3.954,-116.18,4.19,.255,16.15);
  plaster(86.915,3.26,-105.90,12.13,6.52,4.60,0xd8c9b6);
  plaster(86.915,6.66,-105.90,12.35,.29,4.81,0xc9c1a8);
  // Frame the long walls with deeply recessed, softly banded horizontal
  // louvres instead of the old one-size-fits-all block of small windows.
  for(const sz of [-1,1]){
    const z=-117.90+sz*9.594;
    plaster(77.48,2.01,z,30.96,4.02,.205,0xc5b79c);
    plaster(75.48,6.9,z,35.0,5.88,.203,0xd5c7ab);
    plaster(75.48,10.19,z,35,.82,.218);
    for(const y of [3.998,6.878,9.615])plaster(75.42,y,z+sz*.145,35.32,.233,.276);
    for(let j=0;j<8;j++){
      const x=60.18+4.368*j;
      rail(x,6.819,z+sz*.115,4.006,5.445,.048,shadow);
      for(let n=0;n<13;n++)rail(x,4.367+n*.41,z+sz*.202,3.997,.232,.139,n%2?chestnut:0x915740);
      if(j>0){
        rail(x,2.30,z+sz*.119,3.31,1.26,.048,window);
        for(let n=0;n<5;n++)rail(x-1.59+.795*n,2.30,z+sz*.168,.046,1.33,.058,framing);
        plaster(x,1.61,z+sz*.145,3.57,.114,.224);
      }
    }
    for(let j=0;j<=8;j++){
      const x=58.10+4.344*j;
      const cut=j===0&&sz===1?3.984:0;
      plaster(x,(10.47+cut)/2,z+sz*.107,.31,10.47-cut,.353,0xe8dcc2);
    }
  }
  plaster(92.84,5.236,-117.9,.277,10.472,19.18,0xcec6aa);
  for(let i=0;i<5;i++){
    const x=82.293+i*2.31;
    rail(x,2.265,-103.551,1.886,1.54,.063,window);
    rail(x,2.265,-103.507,.043,1.54,.034,0xc9cfbc);
    plaster(x,1.422,-103.485,2.123,.133,.208);
    plaster(x,4.924,-103.496,1.94,1.333,.15,0x796755);
    for(let k=0;k<5;k++)rail(x,4.403+k*.24,-103.382,1.941,.103,.091,copper);
  }
  for(const y of [.386,3.632,6.2])plaster(86.915,y,-103.553,12.14,.186,.19,0xe1d2b8);
  // West face, the old photo's horizontal red-brown screens and ivory beam
  // rhythm. The university name below is a modernized game label, not a copy.
  plaster(58.169,7.183,-117.9,.343,6.484,19.325,0x866444);
  for(let j=0;j<5;j++){
    const z=-125.58+j*3.84;
    rail(57.952,7.206,z,.131,5.387,3.596,shadow);
    for(let k=0;k<15;k++){
      box(57.846,4.618+.354*k,z,.267,.167,3.592,k%3===0?copper:chestnut,0,-.261,0,K.dark);
    }
    rail(57.689,7.237,z,.056,5.46,.082,0xcfc3aa);
  }
  for(let i=0;i<=5;i++){
    const z=-127.498+i*3.835;
    plaster(57.752,7.371,z,.55,6.17,.301,0xe9dcc0);
    plaster(57.726,10.572,z,.607,.276,.484,0xd6c7ac);
  }
  for(const y of [4.235,7.374,10.198])plaster(57.71,y,-117.9,.585,.308,19.582,0xe9dfc9);
  plaster(57.426,9.157,-117.9,.181,.943,19.688,0xf5e8d2);
  sign(57.318,9.164,-117.9,18.91,.858,west,'TUNKU ABDUL RAHMAN UNIVERSITY OF MANAGEMENT AND TECHNOLOGY','',{bare:true,back:false,bg:'#f4e9d2',ink:'#a03224'});
  for(let i=0;i<3;i++){
    const z=-126.386+i*1.691;
    rail(57.936,2.14,z,.114,1.69,1.353,0x39514b);
    for(let j=0;j<5;j++)rail(57.844,1.586+j*.274,z,.22,.163,1.356,0x879a82);
  }
  // Wide green gates slide behind the columns; players walk through the
  // central opening. Its posts and moving leaf pockets are physically solid.
  const axis=-116.15;
  for(const side of [-1,1]){
    const z=axis+side*3.625;
    for(const x of [54.81,58.114]){
      plaster(x,1.793,z,.32,3.581,.335);
      plaster(x,.219,z,.449,.437,.449,0x786b59);
      plaster(x,3.396,z,.446,.175,.431,framing);
      block(x,z,.45,.45,-.16,3.78,'portal posts');
      beam([x,2.778,z],[x,3.395,z-side*.879],.105,framing);
    }
    const zp=axis+side*4.117;
    rail(58.074,1.422,zp,.104,2.582,1.95,0x244c43);
    rail(57.98,1.348,zp,.117,2.35,1.83,0x347161);
    for(let i=0;i<11;i++)rail(57.898,1.361,zp-.83+i*.166,.072,2.366,.044,0x6f9981);
    for(const y of [.224,1.17,2.458])rail(57.887,y,zp,.127,.063,1.9,paint);
    block(58.017,zp,.243,1.98,-.1,3.06,'open gate pockets');
    const dx=56.067;
    box(dx,3.719,axis+side*2.112,5.358,.123,4.337,oxide,0,0,side*.206);
    for(let i=0;i<=12;i++)box(53.47+i*.432,3.793,axis+side*2.112,.063,.059,4.348,i%3===0?0xb16244:0xa1573d,0,0,side*.206, K.dark);
    rail(dx,3.226,axis+side*4.24,5.36,.183,.126,0x773931);
    beam([53.35,3.238,axis+side*4.27],[53.35,4.139,axis],.142,0xf3ebd4);
  }
  rail(56.04,4.214,axis,5.448,.138,.13,0x803d35);
  plaster(53.532,3.196,axis,.211,.231,8.52);
  for(const x of [54.85,58.04])plaster(x,3.37,axis,.213,.19,7.62,0xe2dfc8);
  for(const z of [axis-1.961,axis+1.961])glow(56.206,3.27,z,1.79,.043,.125);
  // Opaque fascia fills the red gable, no street-side visual crack.
  for(let j=0;j<14;j++){
    const z=axis+(j+.5-7)*.579,h=.813-Math.abs(z-axis)*.193;
    rail(53.578,3.3+h/2,z,.117,h,.579,0x7e4434);
  }
  sign(53.285,3.174,axis,5.85,.554,west,'SPORTS COMPLEX    ·    UA','',{bare:true,bg:'#295948'});
  // North side of the accessible, non-booking concourse.
  plaster(60.02,.522,-121.475,3.651,1.033,.84,0xc7b797);
  box(60.02,1.063,-121.51,3.806,.116,.983,0x836444);
  for(let j=0;j<16;j++)rail(58.362+j*.219,.533,-121.035,.114,.884,.037,j%2?0x947550:0x85633d);
  rail(60.014,1.956,-121.742,3.549,1.633,.124,0x3d5556);
  for(let i=0;i<4;i++)rail(58.248+i*1.17,1.951,-121.629,.054,1.592,.081,0x909a92);
  for(const y of [1.24,2.68])rail(59.981,y,-121.617,3.595,.068,.085,pale);
  sign(60.006,2.996,-121.645,3.493,.467,0,'SPORTS COUNTER','',{bare:true,bg:'#204d43'});
  sign(60.024,.62,-120.997,1.825,.351,0,'BADMINTON   ·   TENNIS','',{bare:true,bg:'#25483d'});
  for(let k=0;k<3;k++){
    const x=58.782+k*.324;
    box(x,1.182,-121.353,.275,.129,.404,0x37574c);
    box(x,1.256,-121.362,.24,.023,.353,0xdbd1ae);
  }
  block(60.018,-121.436,3.866,1.039,-.05,2.932,'sports counter');
  // Down the south side a sheltered bench opens to the dry pool deck.
  box(58.74,.527,-109.594,.466,.093,2.445,0xa4764a);
  for(const z of [-110.498,-108.71])plaster(58.74,.28,z,.371,.453,.199);
  for(let i=0;i<3;i++)rail(58.536,.671+i*.122,-109.594,.085,.085,2.457,0x925d36);
  block(58.698,-109.594,.624,2.464,-.05,1.041,'waiting bench');
  for(const z of [-111.835,-108.514]){
    plaster(61.911,1.967,z,.262,3.807,.324,0xe3d9c0);
    block(61.911,z,.266,.324,-.1,3.915,'south arcade column');
  }
  sign(60.127,2.808,-109.048,2.431,.423,Math.PI,'POOL  /  CLUB HOUSE  ↑','',{bare:true,bg:'#265968'});
  for(const x of [59.176,61.089])rail(x,3.418,-109.047,.035,.797,.041,0x4b6156);
  for(const z of [-118.721,-114.551,-110.312]){
    rail(59.998,3.76,z,1.579,.089,.217,0x6b786a);
    glow(59.998,3.707,z,1.462,.04,.135);
  }
  // Unobstructed viewing slot; do not permit entering booked courts.
  for(const z of [-121.71,-117.911,-114.111,-110.311,-108.35])
    rail(61.957,.704,z,.069,1.291,.07,paint);
  for(const y of [.199,.71,1.194])rail(61.948,y,-115.02,.071,.075,13.359,0x446c60);
  rail(61.918,1.259,-115.02,.094,.078,13.359,0x956d4b);
  plaster(61.976,.18,-115.02,.156,.264,13.359);
  // The real sports complex is distinct from the Arena and Club House. The
  // nine ground badminton courts are a documented count, not a copied plan.
  const courtMesh=drawCourts(K,api.lite);
  drawCourtRoof(K,courtMesh,api.lite);
  const leaves=K.finish('sheltered palm foliage',{side:T.DoubleSide});
  for(const [x,z] of [[55.93,-122.03],[55.9,-109.77],[64.17,-107.15],[78.85,-107.07]]){
    plaster(x,.256,z,1.284,.512,1.201,0xb2aa93);
    box(x,.522,z,1.112,.052,1.066,0x504939);
    for(const s of [-1,1]){
      plaster(x+s*.587,.585,z,.114,.137,1.238,0xcdc2ac);
      plaster(x,.585,z+s*.546,1.274,.137,.104,0xcdc2ac);
    }
    block(x,z,1.29,1.24,-.1,.955,'planter');
    const tall=x<57;
    if(tall){
      box(x,1.842,z,.142,2.644,.142,0x766246);
      for(let k=0;k<8;k++)rail(x,1.59+k*.19,z,.16,.034,.16,0x8a795e);
    }
    const fronds=(n,r,h,yTop)=>{
      for(let k=0;k<n;k++){
        const a=k*2.4,dx=Math.cos(a),dz=Math.sin(a),l=r*(.75+.22*Math.sin(k*1.32)),b=.13+((k*7)%5)*.013;
        const edge=(i,dir)=>{
          const t=i/4,width=b*(Math.sin(Math.PI*t)*.79+.13);
          return [x+dx*l*t+dz*width*dir,yTop+h*Math.sin(t*Math.PI*.86)-t*r*.13+Math.cos(k*.64)*.114*t,z+dz*l*t-dx*width*dir];
        };
        for(let j=0;j<4;j++)quad(edge(j,-1),edge(j,1),edge(j+1,1),edge(j+1,-1),[0x4d6f37,0x70964d,0x3b6139,0x829d4c,0x688e49][(j+k)%5],leaves);
      }
    };
    fronds(api.lite?8:15,.841,.69,.66);
    if(tall)fronds(api.lite?7:11,1.79,.521,3.135);
  }
  const info={id:'block-ua',basis:'west photo / map-aligned schematic veranda',cover:[57.98,-127.60,92.98,-103.60],
     hallCount:9,roofTennisCount:3,blockedCourt:true,approach:[47.3,-115.6],counter:[60.02,-120.13],
     viewing:[60.97,-117.9],poolExit:[60.18,-102.93],footprints};
  root.userData.ua=info;
  end();
  return info;
}

function drawCourts(K,lite=false){
 const {box,beam,quad,sign}=K;
 const varnish=K.map('varnished hall floor',(g,w,h)=>{
   let state=3752;const r=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
   g.fillStyle='#9f713e';g.fillRect(0,0,w,h);
   for(let i=0;i<80;i++)for(let j=-1;j<10;j++){
     g.fillStyle='hsl('+(29+r()*7)+',46%,'+(51+r()*11)+'%)';
     g.fillRect((j+(i%2)*.5)*w/10,i*h/80,w/10-.8,h/80-.66);
   }
   g.scale(w/30,h/18.72);g.lineWidth=.033;
   for(let j=0;j<3;j++)for(let k=0;k<3;k++){
     g.save();g.translate(5+k*10,3.12+j*6.24);
     g.strokeStyle='#f4f3dc';
     for(const d of [4.02,3.423])g.strokeRect(-4.405,-d/2,8.81,d);
     for(const v of [-1,1]){
       g.beginPath();g.moveTo(v*3.94,-2.01);g.lineTo(v*3.94,2.01);
       g.moveTo(v*1.302,-2.01);g.lineTo(v*1.302,2.01);
       g.moveTo(v*1.302,0);g.lineTo(v*4.405,0);g.stroke();
     }
     g.restore();
   }
 },lite?768:1280,lite?480:800,{roughness:.58,emissive:0x271609,emissiveIntensity:.58});
 quad([62.4,.085,-108.54],[92.4,.085,-108.54],[92.4,.085,-127.26],[62.4,.085,-127.26],varnish.map?0xffffff:0xb58352,varnish);
 const mesh=K.map('badminton net',(g,w,h)=>{
   g.fillStyle='#424944';for(let i=0;i<32;i++){g.fillRect(i*4,0,.91,128);g.fillRect(0,i*4,128,.91);}
 },128,128,{alphaTest:.26});
 for(let row=-1;row<=1;row++)for(let col=-1;col<=1;col++){
   const x=77.4+10*col,z=-117.9+row*6.24;
   for(const s of [-1,1]){
     box(x,.621,z+s*2.042,.049,1.086,.049,0x406654);
     box(x,.14,z+s*2.107,.196,.108,.236,0x1c574d);
   }
   box(x,1.121,z,.037,.039,4.091,0xf4edda);
   quad([x,.538,z-2.04],[x,.538,z+2.04],[x,1.112,z+2.04],[x,1.112,z-2.04],0xffffff,mesh,[0,0,5,0,5,1,0,1]);
 }
 for(const s of [-1,1]){
   const z=-117.9+s*9.424;
   for(const y of [.4,2.316,3.925])box(77.4,y,z,30.645,.17,.124,0x65695b);
   for(let i=0;i<7;i++){
     const x=64.2+i*4.38;
     box(x,4.944,z,.213,9.892,.359,0xc4bea7);
     box(x,1.074,z-s*.108,.442,2.035,.282,0x315f51);
   }
 }
 for(let i=0;i<7;i++){
   const x=63.44+i*4.634;
   box(x,9.833,-117.86,.24,.42,19.214,0xbbbaa5);
   box(x,8.56,-117.86,.117,.13,18.989,0x8d9083);
   if(!lite)for(let j=0;j<9;j++){
     const z=-127.31+j*2.096;
     beam([x,j%2?8.571:9.826,z],[x,j%2?9.826:8.571,z+2.093],.096,0xadb2a0);
   }
   for(const z of [-124.15,-117.91,-111.67]){
     box(x,8.31,z,.37,.188,2.409,0x636e66);
     box(x,8.193,z,.329,.051,2.378,0xfff2cf,0,0,0,K.glowing);
   }
 }
 for(let j=-1;j<=1;j++){
   const z=-117.9+j*6.24;
   box(92.536,2.997,z,.283,5.85,6.221,0x366352);
   for(let k=0;k<11;k++)box(92.362,2.996,z-2.73+k*.545,.107,5.801,.181,0x386654);
   sign(92.161,4.286,z,1.498,1.349,-Math.PI/2,String(j+5),'',{number:true,bare:true,bg:'#f4ebce',ink:'#265649'});
 }
 return mesh;
}

function drawCourtRoof(K,mesh,lite){
 // DSA: three rooftop tennis courts. Visual only; no UA roof support or entry.
 // Reuse one small mipmapped paint tile and the hall's alpha-tested net material.
 const {box,quad,floor}=K,z=-117.9,y=11.233,w=11.54,d=19.01;
 const paint=K.map('roof tennis',(g,W,H)=>{
   g.scale(W/w,H/d);g.fillStyle='#72b3a8';g.fillRect(0,0,w,d);
   g.translate(w/2,d/2);g.fillStyle='#4399b2';g.fillRect(-3.48,-7.52,6.96,15.04);
   g.strokeStyle='#e3efdd';g.lineWidth=.061;g.strokeRect(-3.48,-7.52,6.96,15.04);
   g.strokeRect(-2.61,-4.02,5.22,8.04);g.beginPath();
   for(const x of [-2.61,2.61]){g.moveTo(x,-7.52);g.lineTo(x,7.52);}
   g.moveTo(0,-4.02);g.lineTo(0,4.02);g.stroke();
 },lite?160:256,lite?264:424);
 for(let j=-1;j<=1;j++){
   const cx=75.48+j*w;
   floor(cx,z,w,d,y,paint.map?0xffffff:0x56a39f,0,paint);
   for(const s of [-1,1])box(cx+s*3.976,y+.353,z,.057,.706,.057,0x246750);
   box(cx,y+.631,z,7.964,.035,.038,0xf8f2de);
   quad([cx-3.97,y+.038,z],[cx+3.97,y+.038,z],[cx+3.97,y+.622,z],[cx-3.97,y+.622,z],0xb0ceb7,mesh,[0,0,7,0,7,1,0,1]);
 }
 for(const s of [-1,1]){
   const divider=75.48+s*w*.5;
   for(let i=-2;i<=2;i++)box(divider,12.391,z+i*4.734,.058,2.352,.058,0x416b5c);
   box(divider,13.54,z,.042,.046,18.976,0x456d60);
   for(const y of [11.48,12.667,13.809]){
     box(75.48,y,-117.90+s*9.546,34.697,.049,.049,0x687b72,0,0,0,K.dark);
     box(75.48+s*17.35,y,-117.90,.049,.049,19.092,0x687b72,0,0,0,K.dark);
   }
   for(let j=0;j<12;j++)box(58.13+j*3.155,12.484,-117.90+s*9.546,.068,2.685,.068,0x667c70);
   for(let j=1;j<7;j++)box(75.48+s*17.35,12.484,-127.44+j*2.727,.069,2.685,.069,0x667c70);
 }
}
