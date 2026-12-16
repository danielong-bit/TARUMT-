/**
 * Block B · TAR UMT Kuala Lumpur. REBUILT exterior only from April 2015
 * observations and surviving geometry, not the earlier source hash.
 * Original plate, wall, collider and random-stream budget remain in world.
 * No projected pictures, network, extra lights or frame callbacks.
 */
import {arrivalKit} from './arrival-kit.mjs';
import {materialPrng,masonryCell,swatchSample} from '../campus-materials.mjs';
const PI=Math.PI, CHALK=0xe4e0ce, IVORY=0xd5d1be, ASH=0xb6b5a8, BASE=0x87877c, TRIM=0xa4aa9f;
const SHADE=0x4d524c, INK=0x272f2f, RAIN=0x6e7972;
const W={a:0,d:6.40,h:7},N={a:-PI/2,d:7,h:6.40},E={a:PI,d:6.40,h:7},S={a:PI/2,d:7,h:6.40};
export const B_COURT=Object.freeze({id:'block-b',displayName:'Block B · 2015 facade',status:'photo-exterior',
 bounds:[-122.40,23.60,-104.85,39.16],reference:'April 2015 · exterior only'});

function finishes(T,lite){
 const rand=materialPrng(0x501bc2),size=lite?128:256;
 function tile(name,n,pixel){
  const data=new Uint8Array(n*n*4);
  for(let y=0,k=0;y<n;y++)for(let x=0;x<n;x++){
   const v=pixel((x+.5)/n,(y+.5)/n);
   for(let i=0;i<3;i++)data[k++]=Math.round(Math.min(255,Math.max(0,Array.isArray(v)?v[i]:v)));
   data[k++]=255;
  }
  const t=new T.DataTexture(data,n,n,T.RGBAFormat);
  t.name='Block B · '+name;t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;
  t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=lite?2:4;t.needsUpdate=true;
  return t;
 }
 const clay=tile('running bond and lime joints',size,(u,v)=>{
  const {col,row,s,t}=masonryCell(u,v,6,18),key=(row*6+col%6)*23.731;
  const grit=(rand()-.5)*16,shade=Math.sin(key)*15+Math.sin(4.23*key)*7;
  const x=Math.min(s,1-s),y=Math.min(t,1-t),rough=.004*(rand()-.5);
  if(x<.021+rough||y<.057+3*rough)return [171+grit,218+grit,240+grit];
  const chip=(x<.032||y<.088?19:0),patina=swatchSample('clay',s,t,128)-128;
  const q=214+shade+grit+patina*.37-chip+6*Math.sin(t*PI);
  return [q,q*(.97+.07*Math.cos(key+8)),q*(.88+.09*Math.sin(key+7))];
 });
 const powder=tile('mottled cement',lite?64:128,(u,v)=>228+rand()*23+3*Math.cos(u*37.699+Math.sin(v*6.283)*4)+3*Math.sin(v*31.416-u*12.566));
 const metal=tile('rolled aluminium',lite?32:64,(u,v)=>234+rand()*9+9*Math.cos(v*150.796));
 const wear=Array.from({length:64},()=>rand()**3);
 const weather=tile('rain leaching on pale render',size,(u,v)=>{
  const xx=u*64,i=Math.floor(xx),dx=xx-i;
  const value=wear[i]*(1-dx)+wear[(i+1)%64]*dx;
  const fall=Math.min(1,v*v*(.32+.70*value)+Math.exp(-41*(1-v))*.58);
  const weathering=(50+24*Math.sin(u*86*PI)+13*Math.sin(u*374*PI))*fall*value;
  const L=237-22*v**5-weathering+15*(rand()-.5)-18*(v<.015);
  return [L,L-2*fall,L-6*fall];
 });
 const M=(name,p={})=>new T.MeshStandardMaterial({name:'Block B · '+name,vertexColors:true,roughness:.85,...p});
 const glass=M('smoked window lights',{roughness:.28,metalness:.14,emissive:0x182328,emissiveIntensity:.12});
 glass.customProgramCacheKey=()=> 'block-b-glazing-1';
 glass.onBeforeCompile=shader=>{
  const anchor='#include <opaque_fragment>';
  shader.fragmentShader=shader.fragmentShader.replace(anchor,[
   'vec3 bEye=normalize(vViewPosition);',
   'vec3 bRefl=inverseTransformDirection(reflect(-bEye,normal),viewMatrix);',
   'float bD=pow(1.0-clamp(dot(bEye,normal),0.0,1.0),2.5);',
   'float bU=dot(bRefl.xz,vec2(6.21,13.37));',
   'float bL=0.07+0.045*sin(bU)+0.025*sin(bU*6.7)+0.012*cos(bU*13.0);',
   'float bSky=smoothstep(bL-.030,bL+.035,bRefl.y);',
   'outgoingLight+=mix(vec3(.050,.078,.051),vec3(.24,.35,.415),bSky)*(.38+.63*bD);',
    anchor].join('\n'));
 };
 const both={side:T.DoubleSide};
 return {wall:M('painted render',{map:powder,...both}),glass,brick:M('orange clay',{map:clay}),
  metal:M('brushed grey alloy',{map:metal,metalness:.18,roughness:.57}),fascia:M('weathered deep fascia',{map:weather,...both}),
  lamp:M('working lamps',{emissive:0xf4eccc,emissiveIntensity:1.6}),weather:M('after: creeper and run-off',both)};
}

function elevation(k,side){
 const c=Math.cos(side.a),s=Math.sin(side.a);
 const pt=(u,y,v)=>[c*u+s*(v+side.d),y,c*(v+side.d)-s*u];
 return {wide:side.h,
  box:(u,y,v,w,h,d,t,kind='wall')=>k.box(...pt(u,y,v),w,h,d,t,side.a,kind),
  face:(material,u,y,v,w,h,t,rect,shades)=>k.face(material,...pt(u,y,v),w,h,t,side.a,rect,shades),
  poly:(material,p,t,shades)=>k.surface(material,p.map(a=>pt(...a)),t,undefined,shades),
  beam:(a,b,d,t)=>k.beam(pt(...a),pt(...b),d,t,'box'),
  fan:(u,y,v,d,t)=>k.part('coin',...pt(u,y,v),d,.031,d,t,side.a,'wall',PI/2)
 };
}
function facadeBase(e){
 const w=e.wide*2;
 e.face('brick',0,3.60,.014,w,7.117,0xd0734d,[0,0,w/1.45,5.22],[.75,.89,.97,.81]);
 e.box(0,.123,.04,w,.16,.071,BASE);
 for(const x of [-1,1])e.box(x*(w/2-.112),3.634,.049,.214,7.11,.102,IVORY);
}
function bay(k,e,x,y,w,h,index,n,vent=false){
 const {box,face}=e;box(x,y,.046,w+.048,h+.054,.045,INK);
 const pane=w/n;
 for(let i=0;i<n;i++){
  const u=x+(i-(n-1)/2)*pane;
  face('glass',u,y,.083,pane-.016,h-.035,(index+i)%4?0x414e51:0x455557);
  if(i<n-1)box(u+pane/2,y,.104,.028,h,.036,0x9b9e8f,'metal');
  if(!k.lite&&i%3===0)box(u+pane/2-.045,y-.075,.114,.019,.128,.017,SHADE);
 }
 for(const s of [-1,1]){
  box(x+w*s/2,y,.096,.048,h+.074,.077,ASH);
  box(x,y+h*s/2,.096,w+.09,.055,.092,0xbebba9);
 }
 box(x,y-h/2-.105,.135,w+.164,.092,.249,0xb0ad9e);
 if(vent)box(x,y+h*.328,.105,w,.022,.043,TRIM);
}
function air(k,e,x,y,w=.84,h=.631){
 e.box(x,y,.253,w,h,.422,0xd5d2bd);
 e.box(x,y-h*.5-.04,.231,w+.076,.061,.447,0x64665d);
 e.fan(x-w*.113,y,.477,h*.821,0x303633);
 e.box(x+w*.318,y+.147,.476,.14,.045,.041,0x7c8b89);
 k.inLayer('close',()=>{
  if(!k.lite) for(let i=-4;i<=4;i++){
   e.box(x-w*.113+i*h*.078,y,.496,.012,h*Math.sqrt(.62-i*i*.023),.014,0x96988a);
   e.box(x-w*.113,y+i*h*.078,.503,h*Math.sqrt(.62-i*i*.023),.011,.015,0x7f837a);
  }
  for(const s of [-1,1])e.beam([x+s*w*.34,y-h*.5-.06,.407],[x+s*w*.34,y-h*.5-.212,.09],.033,RAIN);
  e.beam([x+w*.5,y,.179],[x+w*.55,y-.149,.128],.04,TRIM);
 });
}
function northFace(k){
 const e=elevation(k,N);facadeBase(e);
 for(const y of [1.875,5.812]){
  for(let j=0;j<3;j++)bay(k,e,-1.657+j*3.045,y,2.931,1.945,j,5);
  for(const [x,w,h] of [[-3.652,.792,1.865],[-4.685,.81,.447],[-5.591,.81,.447]]){
   e.box(x,y+(h<1?.532:0),.074,w,h,.108,0x252f2e);
   for(let j=0;j<Math.ceil(h/.127);j++)e.box(x,y+(h<1?.532:0)+h*.5-.042-j*.127,.162,w,.038,.154,0x93978c);
  }
 }
 for(const y of [3.22,4.41])e.box(.987,y,.096,10.341,.093,.211,IVORY);
 for(const x of [-3.156,5.989])e.box(x,3.72,.078,.091,6.84,.111,ASH);
 for(const x of [-2.634,-1.956,-1.04,1.04,2.281,3.58,4.818])air(k,e,x,3.759,x===-2.634?.597:.811,.657);
}
function sideFaces(k){
 for(const side of [S,E]){
  const e=elevation(k,side);facadeBase(e);
  for(const y of [1.884,5.817])for(let i=-1;i<=1;i++)bay(k,e,i*3.78,y,3.39,1.88,i+4,5);
  e.box(0,3.434,.074,side.h*2,.174,.144,IVORY);
 }
}
function entryCases(k,e,x,y){
 const width=1.893,h=.944;
 e.box(x,y,.09,width,h,.09,0x303735);
 k.inLayer('close',()=>{
  for(let i=-1;i<=1;i++){
   const a=x+i*.556;
   e.face('wall',a,y,.142,.473,.621,0xe3dec7);
   e.face('wall',a,y+.184,.147,.423,.127,[0x46647a,0xad723d,0x727c49][i+1]);
   for(let j=0;j<4;j++)e.face('wall',a,y+.045-j*.07,.151,j===3?.211:.388,.022,0x6c7168);
  }
  for(const s of [-1,1]){
   e.box(x+s*(width*.5-.014),y,.14,.039,h,.029,0xb0b2a9,'metal');
   e.box(x,y+s*(h*.5-.013),.14,width,.039,.029,0xb0b2a9,'metal');
  }
 });
}
function doorway(k,e,u=.28){
 const {box,face}=e,w=3.135,head=2.63;
 box(u,1.34,.069,w+.268,2.61,.086,0x73756f);
 box(u,1.327,.117,w,2.55,.013,INK);
 for(const part of [-1,1]){
  for(const [offset,width,colour] of [[.424,.826,0x33484c],[1.18,.613,0x3f514f]]){
   const x=u+part*offset;
   face('glass',x,1.139,.132,width,2.018,colour,[0,0,1,1],[.56,.59,1.068,1.12]);
   face('glass',x,2.397,.132,width,.319,0x304343);
   box(x,1.026,.135,width,.043,.015,0x6d756c);
   box(x,.166,.133,width,.136,.024,0x585e59);
  }
  box(u+part*.861,1.348,.143,.059,2.516,.05,0x7f8782);
  box(u+part*1.528,1.348,.134,.074,2.602,.063,0x9a9d91);
  const x=u+part*.12;
  box(x,1.165,.202,.033,.537,.043,0xc3c6b8);
  for(const y of [.929,1.401])box(x,y,.17,.038,.034,.078,TRIM);
  for(const y of [.261,1.72])box(u+part*.813,y,.177,.061,.117,.038,0x686d66);
 }
 box(u,1.336,.141,.047,2.52,.056,0x8c948c);
 for(const h of [.092,2.192,head-.028])box(u,h,.142,w+.025,.064,.068,0x888f87);
 box(u,.077,.157,w+.096,.043,.273,0x9c9a90);
 // A single B avoids obsolete department signage.
 const p=u-1.969;
 box(p,1.905,.121,.447,.526,.123,0x69281e);
 face('wall',p,1.905,.187,.421,.501,0xad3f2d);
 for(const [x,y,w,h] of [[-.094,0,.039,.308],[0,.132,.169,.036],[-.017,0,.144,.035],[0,-.132,.169,.036],[.083,.066,.037,.104],[.089,-.068,.037,.103]]){
  face('wall',p+x,1.905+y,.193,w,h,0xfff3d9);
 }
 box(u,2.63,.181,3.53,.276,.129,0x334340);
 box(u,2.825,.473,3.613,.091,.893,0x5b625d);
 box(u,2.814,.899,3.642,.106,.048,IVORY);
 if(k.a.sign){
  const [x,z]=k.world(4.343,6.516);
  k.a.sign('BLOCK B',x,2.323,z,1.483,.362,{background:'#e0dfd2',color:'#33494e',yaw:-PI/2});
 }
}
function westFace(k){
 const e=elevation(k,W);
 facadeBase(e);
 e.face('wall',0,1.881,.025,13.98,1.957,0xe1ddca,[0,0,7,1],[.94,.91,.78,.77]);
 e.box(0,.901,.066,13.92,.068,.109,0xc9c5b1);
 e.box(0,2.939,.078,14,.170,.134,0xbcb8a8);
 for(let i=0;i<4;i++){
  const x=(i-1.5)*3.322;
  bay(k,e,x,5.842,3.126,1.911,i+5,5,i===3);
  if(i<3)e.box(x+1.661,5.853,.076,.224,2.106,.099,0xe0dece);
 }
 for(const x of [-6.716,-4.634,-1.473,2.041,6.68]){
  e.box(x,1.509,.084,.205,2.841,.151,0xd3d0be);
  e.box(x,.207,.108,.227,.204,.165,BASE);
 }
 bay(k,e,-5.64,1.883,1.663,1.486,1,3);
 entryCases(k,e,-3.426,1.992);
 e.face('wall',4.355,1.862,.054,4.243,1.79,0xe0dfd2,[0,0,2,1],[1,.96,.92,.91]);
 e.box(4.359,2.736,.069,4.215,.032,.067,0xc9c9b9);
 e.box(4.359,1.004,.069,4.215,.032,.067,0xb9b7a6);
 k.inLayer('close',()=>{
  for(let i=0;i<4;i++){
   const x=2.838+i*1.009;
   e.face('wall',x,1.578,.069,.827,.524,0xcfd4ca);
   e.face('wall',x,1.683,.075,.655,.151,[0x7e9e66,0xc0986f,0x87726c,0x69849d][i]);
   for(let j=0;j<2;j++)e.face('wall',x,1.483-j*.061,.075,.552-.131*j,.021,0x6a7774);
  }
 });
 doorway(k,e);
 for(const x of [-3.92,1.92,4.51])air(k,e,x,3.800,.958,.708);
 e.box(-.04,4.391,.082,13.416,.106,.159,IVORY);
 for(const x of [-6.644,-2.61,2.719,6.664]){
  e.box(x,5.226,.089,.084,3.878,.109,0xb8bdac);
  for(const y of [3.596,5.899])e.box(x,y,.147,.122,.044,.049,RAIN);
 }
 e.box(-.08,3.53,.085,13.25,.087,.112,0xc7bdab);
}
function cloth(k){
 const angle=Math.atan2(-31.62,.34);
 for(let j=0;j<3;j++){
  const x=-122.4+Math.sin(angle)*j*4.1+Math.cos(angle)*1.67;
  const z=25.5+Math.cos(angle)*j*4.1-Math.sin(angle)*1.67;
  const [u,v]=k.ground(x,z);
  k.box(u,1.476,v,.249,2.864,.249,j===0?IVORY:0xdbd6bd);
  k.box(u,.192,v,.253,.271,.253,BASE);
  k.box(u,2.801,v+.368,.061,.035,.819,SHADE);
  const color=[0x994333,0x2f7084,0xbd872b][j];
  k.inLayer('now',()=>{
   for(let f=0;f<4;f++){
    const p=(i,h)=>[u+.024+.027*Math.sin(i*1.7+h*.73),2.795-.910*h,v+.156+i*.122+.023*h];
    for(let r=0;r<3;r++){
     const start=[0,.138,.168][r],end=[.138,.168,1][r];
     k.surface('wall',[p(f,start),p(f+1,start),p(f+1,end),p(f,end)],r===1?CHALK:color,[0,0,1,1],[.81,.88,1,.91]);
    }
   }
  });
 }
}
function westCanopy(k){
 const a=-6.12,b=6.962,x=(a+b)*.5,len=b-a;
 k.box(x,3.069,7.998,len,.197,3.203,0x726963);
 k.box(x,2.936,7.995,len,.092,3.072,0xc6c3b4);
 k.box(-5.157,3.074,10.083,1.926,.192,.969,0x70655e);
 k.box(-5.157,2.938,10.011,1.923,.101,.973,0xb9b6a5);
 k.box(x+.96,3.061,9.594,len-1.921,.292,.1,IVORY);
 k.box(x+.96,2.908,9.557,len-1.925,.049,.069,0x6a6a5e);
 k.box(-4.177,3.057,10.056,.088,.263,1.054,IVORY);
 k.box(b,3.062,7.999,.092,.278,3.27,IVORY);
 k.box(x,3.197,8.002,len,.067,3.18,0x7b7971);
 for(const u of [-5.815,-4.552,-1.475,2.043,4.76,6.672]){
  k.box(u,2.846,8.004,.094,.092,3.072,0xb6ad9a);
  k.beam([u,2.369,6.537],[u,2.818,7.61],.064,0xbbb6a4,'box');
  k.box(u,2.786,6.59,.154,.358,.143,0xd7cdb9);
 }
 k.inLayer('close',()=>{
  const n=k.lite?13:26;
  for(let i=1;i<n;i++){
   const x=a+(b-a)*i/n;
   k.box(x,3.242,8.003,.035,.036,3.191,0x88877b,0,'metal');
  }
  for(const v of [7.503,8.696])k.box(x,2.884,v,len,.034,.046,0x918e81,0,'metal');
 });
 for(const u of [-3.04,.255,3.508,5.75]){
  k.box(u,2.836,8.074,1.164,.095,.151,0x8b8e83);
  k.inLayer('now',()=>k.box(u,2.781,8.074,1.085,.041,.118,0xf5eed5,0,'lamp'));
  k.inLayer('after',()=>k.box(u,2.782,8.074,1.085,.041,.118,0x655d4f));
 }
 const end=8.565;
 k.box((b+end)/2,3.106,7.927,end-b,.175,2.747,0x766d61);
 k.box((b+end)/2,2.997,7.927,end-b,.075,2.632,0xb5b4a8);
 for(const v of [6.572,9.299])k.box((b+end)/2,3.078,v,end-b,.244,.084,IVORY);
 k.box((b+end)/2,2.961,8.97,end-b,.057,.055,RAIN);
 k.box((b+end)/2,2.951,6.895,end-b,.061,.072,IVORY);
 k.box(end-.045,3.049,7.927,.088,.233,2.762,0x706d63);
 k.box(end-.079,3.166,7.927,.144,.039,2.770,0xb8b8ad);
 const shades=[0xcfcdbd,0xc2bda9,0xbdbeb1,0xd6d3c1];
 k.tiles(x,8.022,len,3.282,23,6,shades,0x85857b,.067);
 k.tiles(-5.162,10.10,1.91,.86,3,2,shades,0x85857b,.067);
 cloth(k);
}
function foldedRoofs(k){
 k.box(0,7.201,0,16.618,.165,15.240,0xcac4b4);
 const U=8.314,V=7.625,P=7.819,Q=7.13;
 for(const s of [-1,1]){
  k.surface('fascia',[[-U,7.184,V*s],[U,7.184,V*s],[P,8.733,Q*s],[-P,8.733,Q*s]],0xd9d6c8,[0,0,3,1],[.84,.92,1,.98]);
  k.surface('fascia',[[U*s,7.184,-V],[U*s,7.184,V],[P*s,8.733,Q],[P*s,8.733,-Q]],0xd7d7ca,[0,0,3,1],[.83,.91,1,.99]);
  k.box(0,7.139,V*s,2*U,.077,.074,0xb3b29f);
  k.box(U*s,7.141,0,.075,.077,2*V,0xb3b29f);
  k.box(0,8.746,Q*s,2*P,.042,.062,0x77776c);
  k.box(P*s,8.746,0,.061,.042,2*Q,0x77776c);
  for(let i=0;i<6;i++)k.box((i-2.5)*2.735,7.105,s*7.033,.043,.047,1.211,0x9c9b8f);
 }
 k.box(0,7.313,0,15.49,.127,14.26,0xbbb5a6);
 for(const s of [-1,1]){
  k.box(s*7.724,7.342,0,.092,.245,14.315,IVORY);
  k.box(0,7.341,s*7.115,15.495,.239,.096,CHALK);
  k.box(0,7.193,s*7.068,15.468,.051,.077,0x706961);
  k.box(s*7.698,7.193,0,.073,.051,14.19,0x706961);
 }
 for(const i of [-1,1]){
  const mid=3.86*i,edge=3.859,U=7.091,R=3.573,y=7.456,high=8.738;
  const a=[mid-edge,y,U],b=[mid+edge,y,U],c=[mid+edge,y,-U],d=[mid-edge,y,-U];
  const left=[mid,high,U-R],right=[mid,high,-U+R];
  k.surface('wall',[a,left,right,d],0x8f4e39,[0,0,3,7],[.87,1.04,1,.82]);
  k.surface('wall',[left,b,c,right],0x9c5c46,[0,0,3,7],[.99,.84,.89,1.09]);
  k.surface('wall',[a,b,left],0x99523d,[0,0,4,3],[.83,.94,1.02]);
  k.surface('wall',[d,right,c],0x8b4e3b,[0,0,4,3],[.88,1.03,.93]);
  for(const [p,q] of [[left,right],[a,left],[b,left],[d,right],[c,right]])k.beam(p,q,.138,0xab6849,'box');
  k.inLayer('close',()=>{
   const count=k.lite?7:13;
   for(let t=1;t<count;t+=3){
    const k0=t/count,Y=y+(high-y)*k0+(.025-.006*k0),Z=U-R*k0,X=edge*(1-k0);
    for(const s of [-1,1]){
     k.box(mid+s*X,Y,0,.039,.043,Z*2,0x7e4636);
     k.box(mid,Y,s*Z,X*2,.043,.039,0x85503c);
    }
   }
  });
 }
 k.box(.001,7.471,0,.117,.062,14.347,0x806659);
}
function retreat(k){
 const west=elevation(k,W),north=elevation(k,N);
 k.inLayer('after',()=>{
  for(const [e,x,y,z,len] of [[west,-5.69,3.13,3.21,.93],[west,4.62,3.12,3.21,.84],[west,5.11,3.11,3.215,.54],
     [west,-2.56,7.15,1.242,1.64],[west,3.82,7.15,1.240,1.50],[north,-5.56,7.15,1.294,1.74],[north,-5.19,7.15,1.297,1.17]]){
   const n=k.lite?5:11;
   let last=[x,y,z];
   for(let j=1;j<=n;j++){
    const U=x+Math.sin(j*.82+x)*.091,V=y-len*j/n,D=z+.023*Math.cos(.35*j);
    const next=[U,V,D];e.beam(last,next,.016,0x635e38);
    for(const s of [-1,1]){
     const w=s*(.057+.069*k.rng()),h=.045+.098*k.rng();
     e.poly('weather',[[U,V,D],[U+w*.82,V+.01,D+.035],[U+w,V-h,D+.093],[U+w*.16,V-h*.73,D+.057]],
       k.rng()<.50?0x4f6926:0x87913c,[.62,1.06,1.2,.91]);
    }
    last=next;
   }
  }
  for(const [e,x]of [[west,-4.68],[west,-1.46],[west,6.606],[north,-5.902],[north,6.072]]){
   for(let i=0;i<5;i++){
    const q=x-.15+.067*i,H=.08+.379*k.rng();
    e.poly('weather',[[q,.253,.122],[q+.066,.254,.122],[q+.047,.25+H,.123],[q+.014,.29+H,.121]],i%2?0x6d633c:0x655842);
   }
  }
 });
}
export function installBlockB(T,a,{map=(x,y)=>[(x-725)*.34,(y-625)*.34],lite=a.lite??false}={}){
 const anchor=map(396,718);
 const k=arrivalKit(T,{...a,lite},finishes(T,lite),'block-b',anchor,-PI/2,0x1776b5);
 westFace(k);northFace(k);sideFaces(k);westCanopy(k);foldedRoofs(k);retreat(k);
 const site=k.finish();
 return {zones:[B_COURT],site};
}
