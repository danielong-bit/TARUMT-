// Heritage Kitchen · a bounded, photo-informed public walk, not an access plan.
// +Z enters from the pool court. The café and the two shade roofs are fitted
// within the eastern 18 × 13 of the former Club House collision rectangle.
// Nothing here draws a kitchen, access passage, staff room, or new floor.
import {sportKit} from '../sports-kit.mjs';
import {cafeSurfaces,cafeCraft} from './heritage-craft.mjs';

export const HERITAGE_GATE=Object.freeze([77.42,-79.94]);
const [X,Z]=HERITAGE_GATE;
const PI=Math.PI,ink=0x363529,brass=0xc68f49,trim=0xffe4ac,sun=0xe9a23e,
      brick=0xa74129,orange=0xd26d35,reed=0xb27b4d,oak=0x885b37,
      glass=0xbed5cb,cream=0xefe5c9,iron=0x253832,tea=0x834327,wood=0x4d3022;
const court={id:'heritage-court',displayName:'Heritage Kitchen  ·  Courtyard',bounds:[69.74,-79.94,79.55,-66.94],status:'photo-exterior'};
const dining={id:'heritage-dining',displayName:'Heritage Kitchen  ·  Dining Room',bounds:[79.55,-79.39,87.74,-66.94],status:'photo-interior'};

function wordmark(k){
 // Handset café lettering framed by a traditional floral border. Neither a
 // traced logo nor artwork lifted from the campus source photographs.
 const m=k.map('signboard',(g,w,h)=>{
  g.fillStyle='#24271c';g.fillRect(0,0,w,h);
  for(let i=0;i<2;i++){const v=5+5*i;g.lineWidth=i?1.8:3;g.strokeStyle=i?'#b69a52':'#ac7b36';g.strokeRect(v,v,w-2*v,h-2*v);}
  for(const x of [65,w-65]){
   g.save();g.translate(x,h*.5);
   for(let n=0;n<8;n++){
    g.beginPath();g.moveTo(0,-8);g.quadraticCurveTo(-20,-27,0,-43);
    g.quadraticCurveTo(20,-27,0,-8);g.closePath();
    g.fillStyle=n%2?'#b9953a':'#6e9459';g.fill();g.rotate(PI/4);
   }
   g.restore();
  }
  g.textAlign='center';g.textBaseline='middle';
  g.font='italic bold 81px Georgia, serif';g.lineJoin='round';g.lineWidth=4;
  g.strokeStyle='#fff7cc';g.strokeText('Heritage Kitchen',w*.5,h*.52,w-229);
  g.fillStyle='#de6f41';g.fillText('Heritage Kitchen',w*.5,h*.52,w-229);
 },768,144,{roughness:.59,emissive:0x0f0b05,emissiveIntensity:.72});
 const {box,quad}=k;
 box(6.18,2.68,.4,5.86,1.03,.13,wood);
 quad([8.995,2.224,.332],[3.365,2.224,.332],[3.365,3.136,.332],[8.995,3.136,.332],
      typeof document==='undefined'?ink:0xffffff,m);
}

function building(k,mat,lite,block){
 const {box,quad,beam}=k;
 function wall(x,z,w,d,c,y=1.765,h=3.45){
  box(x,y,z,w,h,d,c,0,0,0,mat.paint);block(x,z,w,d,'wall');
 }
 // A single courtyard doorway, width 2.67. The rear is solid, including
 // everything behind the public-facing closed counter.
 wall(10.21,6.756,.19,12.39,cream);
 wall(6.218,12.898,8.135,.19,cream);
 wall(6.218,.65,8.14,.19,sun);
 wall(2.238,2.36,.20,3.596,cream);
 wall(2.238,9.9,.20,6.154,cream);
 box(2.237,3.025,5.49,.20,.92,2.69,sun);
 for(const z of [4.165,6.82]){
  box(2.238,1.344,z,.317,2.586,.09,wood);
  box(2.091,1.336,z,.04,2.568,.215,oak);
  block(2.238,z,.32,.22,'jamb');
 }
 box(2.228,2.55,5.49,.33,.14,2.82,wood);
 for(const h of [.2,1.03,2.56,3.28])box(10.087,h,6.75,.058,.068,12.25,wood);
 for(const z of [2.36,9.78]){
  const w=z<4?3.54:6.02;
  box(2.106,1.383,z,.068,2.62,w,sun);
  for(const h of [.22,1.05,2.56])box(2.38,h,z,.058,.068,w,wood);
 }
 // Single gable, tiled roof, shaded soffits and fascia, plus a thin band of
 // ventilation slats over the public entrance. Hip angles are game fittings.
 const pitch=.29,span=4.56,sy=3.37,apex=sy+Math.tan(pitch)*span;
 for(const s of [-1,1]){
  const x=6.218+s*span*.5;
  box(x,(sy+apex)*.5,6.6,span/Math.cos(pitch),.114,13.12,0xbf5530,0,-s*pitch,0,mat.roof);
  for(const z of [.041,13.135])box(x,(sy+apex)*.5-.055,z,span/Math.cos(pitch)+.025,.17,.12,cream,0,-s*pitch);
  box(6.218+s*span,sy-.066,6.58,.092,.149,13.14,wood);
 }
 for(const z of [.583,12.88]){
  quad([2.05,3.18,z],[10.388,3.18,z],[6.229,apex-.05,z],[6.207,apex-.05,z],sun,mat.paint);
  for(let n=-4;n<=4;n++)box(6.22+n*.154,3.795,z+(z<1?-.024:.024),.074,.34,.048,ink);
 }
 box(6.218,apex+.045,6.602,.172,.112,13.16,brick);
 box(6.22,3.275,6.762,8.23,.126,12.4,0xf4ebd6);
 for(let i=0;i<10;i++)box(2.34+i*.864,3.201,6.72,.021,.022,12.24,0xbcb49f);
 for(let i=0;i<15;i++)box(6.22,3.199,.89+i*.84,7.83,.021,.022,0xbcb49f);
 // Green glass, timber frames and slim dark grilles.
 function window(x,z,yaw,w,h=1.32){
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const add=(dx,y,dz,W,H,D,col,m)=>box(x+dx*c+dz*s,y,z+dz*c-dx*s,W,H,D,col,yaw,0,0,m);
  add(0,1.614,0,w,h,.065,wood);
  for(const d of [-1,1])add(d*w*.249,1.613,.036,w*.451,h-.15,.022,glass,mat.windowTint);
  add(0,1.597,.078,w-.04,.034,.036,iron);
  for(let n=-3;n<=3;n++)add(n*w*.125,1.626,.075,.023,h-.12,.027,iron);
  add(0,1.62-h/2,.071,w+.072,.079,.192,trim);
  if(!lite)for(const y of [1.165,1.985]){
   for(const t of [-1,1])add(t*w*.25,y,.071,.318,.017,.032,0x7e7658);
  }
 }
 for(const x of [3.716,6.218,8.722]){
  window(x,.513,PI,2.19,1.316);window(x,.784,0,2.146,1.276);
 }
 for(const z of [2.35,4.76,7.17,9.58]){
  window(10.072,z,-PI/2,1.92);window(10.342,z,PI/2,1.92);
 }
 for(const z of [2.406,8.314,10.82]){
  window(2.028,z,-PI/2,1.827);window(2.424,z,PI/2,1.83);
 }
 // Small framed wall panels and the perimeter timber band sit flush;
 // nothing protrudes into the seats or the cross-aisle.
 for(const z of [1.19,3.58,5.966,8.381,10.72])box(10.044,1.75,z,.059,2.812,.068,tea);
 for(const z of [2.34,4.77,7.17,9.58]){
  box(10.025,.593,z,.041,.601,1.976,wood);
  box(9.994,.593,z,.039,.542,1.88,0xa57240,0,0,0,mat.timber);
  if(!lite)for(let i=-6;i<=6;i++){
   box(9.969,.592,z+.139*i,.024,.523,.023,tea);
  }
  box(10.018,2.641,z,.074,.24,2.03,tea);
  box(9.968,2.641,z,.044,.156,1.881,0xc48d5b,0,0,0,mat.timber);
  box(9.944,2.646,z,.038,.048,.702,brass);
 }
 wordmark(k);
 box(2.044,2.846,5.487,.126,.476,2.577,wood);
 k.sign(1.962,2.844,5.487,2.523,.415,-PI/2,'Heritage Kitchen','',{bare:true,bg:'#2d3426',ink:'#ffe2a0'});
 // A short projecting rain hood on the side entrance only.
 box(1.581,3.071,5.49,1.18,.076,3.242,brick,0,.189,0,mat.roof);
 box(1.007,2.944,5.49,.081,.117,3.25,tea);
 for(const z of [4.043,6.94])beam([2.08,2.43,z],[1.068,2.895,z],.07,wood);
 // Timber counter, service shutter and small, individual printed menu frames.
 block(6.218,11.781,7.93,2.314,'counter');
 box(6.218,.492,11.122,7.88,.881,.815,wood,0,0,0,mat.timber);
 box(6.218,.984,11.09,7.92,.11,.924,0xc09c70,0,0,0,mat.timber);
 for(let j=0;j<18;j++)box(2.596+j*.426,.507,10.706,.383,.62,.042,j%2?tea:oak,0,0,0,mat.timber);
 box(6.218,1.942,11.601,7.89,1.96,.15,wood,0,0,0,mat.timber);
 for(let j=0;j<12;j++)box(6.218,1.174+j*.092,11.479,7.616,.076,.056,j%2?0xb4aea0:0xbdb8ad);
 box(6.218,2.83,11.173,7.90,.326,1.316,wood,0,0,0,mat.timber);
 for(const x of [2.723,4.228,8.328,9.782])box(x,1.79,11.168,.162,1.73,.16,wood);
 for(let j=0;j<6;j++){
  const x=3.076+j*1.26;
  box(x,2.432,11.382,1.17,.435,.081,0xead8b7);
  box(x,2.434,11.334,.888,.284,.027,[0xb56b3b,0xc7a75f,0xa9693d][j%3]);
  if(!lite)for(let u=0;u<3;u++)box(x+.185,2.501-u*.067,11.316,.37-.028*u,.017,.009,0xf7ebcd);
 }
 box(4.875,1.135,10.962,.398,.182,.305,iron);
 box(4.856,1.316,10.966,.344,.228,.065,ink,0,0,-.12);
 box(4.856,1.316,10.929,.306,.194,.01,0x344b43,0,0,-.12);
 box(6.218,2.731,10.488,7.846,.066,.066,0xb58b49);
 if(!lite){
  // Polished tea service silhouette, small pitchers on the countertop.
  for(const x of [3.451,3.82,8.83,9.191]){
   box(x,1.195,10.98,.221,.304,.196,0xa49b87,0,0,0,k.dark);
   box(x,1.355,10.98,.253,.035,.22,iron);
   box(x,1.391,10.981,.072,.067,.069,iron);
   box(x+.137,1.225,10.985,.071,.121,.085,iron);
  }
 }
}

// The old west wing used one stretched brick swatch over both storeys.
// This shallow contact skin closes that wall behind the shade roofs. No
// doorway is implied and the original west collision boundary is retained.
function westWall(k,mat,lite){
 const {box}=k;
 box(-7.659,3.241,6.493,.06,6.43,12.96,0xefd6a0,0,0,0,mat.paint);
 box(-7.622,.52,6.493,.031,.955,12.94,0x587562);
 for(const y of [.199,.99,2.586,3.49,6.381])box(-7.588,y,6.49,.109,.087,12.971,wood);
 for(let i=0;i<4;i++){
  const z=1.621+i*3.238;
  box(-7.574,1.824,z,.077,1.308,2.493,wood);
  box(-7.537,1.815,z,.031,1.223,2.341,iron);
  for(const dir of [-1,1]){
   const zz=z+.565*dir;
   box(-7.5,1.811,zz,.051,1.166,1.023,0x526249);
   if(!lite)for(let n=0;n<8;n++)box(-7.462,1.314+n*.14,zz,.042,.097,.943,0x738067,0,.265);
  }
  box(-7.522,1.137,z,.176,.066,2.559,trim);
  box(-7.556,2.558,z,.122,.099,2.618,trim);
 }
 for(let i=0;i<=4;i++)box(-7.593,1.864,.06+i*3.215,.103,3.67,.12,0x8c532e);
}

function fence(k,x0,x1,z,block,lite,front=true){
 const {box,beam}=k,w=x1-x0;
 const bays=Math.ceil(w/3.37);
 const face=front?-1:1;
 block(x0+w/2,z,w,.224,'railing');
 box(x0+w/2,.171,z,w,.268,.22,0xd4bb86);
 for(let n=0;n<=bays;n++){
  const x=x0+n*w/bays;
  box(x,.846,z,.21,1.61,.203,sun);
  box(x,1.65,z,.248,.103,.228,cream);
  box(x,.34,z,.24,.19,.233,0x996044);
 }
 for(const y of [.383,1.205,1.377])box(x0+w/2,y,z+face*.013,w,.041,.058,iron);
 const count=bays*(lite?9:14),step=w/count;
 for(let n=0;n<count;n++){
  const x=x0+(n+.5)*step;
  box(x,.963,z,.025,1.22,.031,iron);
  if(!lite&&n%3===1){
   beam([x-step*.5,1.216,z],[x,1.315,z],.019,iron);
   beam([x,1.315,z],[x+step*.5,1.216,z],.019,iron);
   box(x,1.57,z,.072,.088,.034,brass,0,.785);
  }
 }
}
function roofedTables(k,mat,block,contacts,{x,z,w,d,h,c,post}){
 const {box,beam}=k,slope=.226;
 for(const side of [-1,1]){
  const roofW=w/2/Math.cos(slope);
  box(x+side*w*.25,h+Math.tan(slope)*w*.25,z,roofW,.098,d,c,0,-side*slope,0,mat.roof);
  box(x+side*(w/2-.044),h-.083,z,.124,.158,d,wood);
  box(x+side*(w/2+.021),h-.047,z,.121,.106,d,0x795638);
  for(const q of [1,2])box(x+side*q*w/6,h+Math.tan(slope)*(w/2-q*w/6)-.109,z,.08,.126,d-.157,0x905633);
  for(const q of [-1,1])box(x+side*w*.25,h+Math.tan(slope)*w*.25-.061,z+q*d*.5,roofW,.186,.069,trim,0,-side*slope);
 }
 box(x,h+Math.tan(slope)*w*.5+.071,z,.16,.124,d+.058,c);
 for(const s of [-1,1]){
  const Z=z+s*(d/2-.394);
  box(x,h-.211,Z,w-.382,.189,.192,wood);
  for(const t of [-1,1]){
   const X=x+t*(w/2-.426);
   block(X,Z,.317,.317,'post');
   contacts.push([X,Z,.543,.543]);
   box(X,h*.5,Z,.221,h,.221,post);
   box(X,.235,Z,.317,.437,.317,0xb5774d);
   box(X,h-.358,Z,.318,.146,.318,cream);
   beam([X,h-.831,Z],[X-t*.621,h-.244,Z],.091,tea);
  }
 }
}

function tables(k,mat,craft,x,z,inside,block,contacts,lite){
 const {box}=k,deck=inside?.061:.054;
 const t=inside?reed:oak,plank=(a,h,b,w,d,l,c=t)=>box(x+a,deck+h,z+b,w,d,l,c,0,0,0,mat.timber);
 const width=inside?1.455:1.821;
 contacts.push([x,z,width*.842,1.583]);
 block(x,z,width+.081,inside?2.03:1.861,inside?'table and chairs':'bench pair');
 plank(0,.742,0,width,.081,.792,inside?0xe2ac6f:0xb0804f);
 for(const side of [-1,1]){
  const a=(width/2-.117)*side;
  plank(a,.343,0,.093,.714,.626,tea);
  plank(0,.641,.308*side,width-.063,.129,.084);
  if(!inside){
   plank(0,.429,.73*side,width,.095,.36,0xb88250);
   for(const q of [-1,1])plank(a*q,.21,.73*side,.114,.412,.318);
  }else{
   for(const q of [-1,1]){
    const xx=q*.356,b=.714*side;
    plank(xx,.442,b,.404,.069,.413);
    for(const p of [-1,1]){
     plank(xx+p*.169,.454,b+.171*side,.046,.913,.052,oak);
     plank(xx+p*.169,.205,b-.163*side,.046,.42,.052,oak);
    }
    plank(xx,.833,b+.171*side,.405,.128,.062);
    if(!lite)for(let d=-1;d<=1;d++)plank(xx+d*.09,.626,b+.17*side,.033,.325,.029);
   }
  }
 }
 // Two folded napkin holders and occasional tea cups are visual scale marks.
 const dx=x<0?.51:-.444;
 box(x+dx,deck+.887,z,.151,.208,.107,0x914b32);
 box(x+dx,deck+1.013,z,.12,.046,.039,0xf3eed9);
 if(!lite||inside)craft.cup(x-dx,deck+.784,z+.15);
}

export function installHeritageKitchen(T,a){
 const lite=!!a.lite;
 const k=sportKit(T,a.scene,'Heritage Kitchen'),after=sportKit(T,a.after,'Heritage Kitchen · monsoon'),
       light=sportKit(T,a.present??a.scene,'Heritage Kitchen · lights');
 const {box,beam}=k;
 for(const group of [k.root,after.root,light.root]){
  group.position.set(X,0,Z);group.userData.gradeAnchor=[X,Z];
 }
 const mat=cafeSurfaces(k,lite),craft=cafeCraft(T,k,after,lite),contacts=[];
 const bodies=[];
 const block=(x,z,w,d,kind)=>{
  bodies.push({kind,x:X+x,z:Z+z,w,d});
  a.block(X+x,Z+z,w,d,0);
 };
 // The new court reaches only over the former building's tile perimeter,
 // and meets the old pool apron flush. No collision volume extends over it.
 box(1.316,-.026,6.075,17.982,.154,13.918,0xa99078);
 const pot=(x,z,tall=false)=>{
  const d=tall?.771:.574;block(x,z,d,d,'planter');contacts.push([x,z,d,d]);craft.potted(x,z,tall);
 };
 building(k,mat,lite,block);
 westWall(k,mat,lite);
 fence(k,-7.55,-1.508,.173,block,lite);fence(k,1.508,10.206,.173,block,lite);
 fence(k,-7.565,2.144,12.869,block,lite,false);
 // Gate leaves stay folded alongside the aisle. The clear middle path is
 // never pinched by a decorative arch or an invisible billboard.
 for(const side of [-1,1]){
  const x=1.544*side;
  block(x,.9,.118,1.485,'gate leaf');
  for(const h of [.237,1.637])box(x,h,.89,.058,.064,1.491,iron);
  for(let n=0;n<9;n++)box(x,.916,.21+n*.174,.036,1.426,.029,iron);
 }
 roofedTables(k,mat,block,contacts,{x:-4.898,z:3.622,w:5.352,d:6.203,h:2.883,c:0x539673,post:sun});
 roofedTables(k,mat,block,contacts,{x:-2.93,z:9.807,w:9.151,d:5.864,h:2.808,c:0xd26432,post:orange});
 for(const [x,z] of [[-4.93,2.199],[-4.93,5.282],[-5.16,9.71],[-.725,9.71]])tables(k,mat,craft,x,z,false,block,contacts,lite);
 for(const x of [4.228,8.342])for(const z of [2.551,8.234])tables(k,mat,craft,x,z,true,block,contacts,lite);
 for(const [x,z] of [[-1.976,1.064],[-1.878,5.873],[1.37,3.087],[-6.66,11.712],[1.121,11.876],[9.523,1.298]]){
  pot(x,z,z>4);
 }
 block(-1.638,3.178,.707,.707,'shade tree');contacts.push([-1.638,3.178,1.23,1.115]);
 box(-1.638,.227,3.178,.703,.371,.702,0x95633d);
 box(-1.638,.42,3.178,.681,.042,.68,0x524127);
 craft.tree(-1.638,3.178);
 for(const [x,z,w,h,shade] of [[-4.878,3.675,4.7,2.76,0x4ca580],[-3.135,9.817,8.28,2.73,0xefaf3a],[.019,1.974,4.61,3.03,0xf3bd45]]){
  const n=x<0?3:4;
  const dz=x<0?.1:.7;
  const pos=u=>[x+w*(u-.5),h-.173*Math.sin(PI*u),z+dz*(u-.5)];
  // Each lantern run has a physical fixing at both ends.
  for(const p of [pos(0),pos(1)]){
   if(x<0)beam(p,[p[0],h+(x< -4?.26:.38),p[2]],.027,iron);
   else beam(p,[p[0]<0?-2.273:2.206,p[0]<0?2.816:3.136,p[2]],.032,iron);
  }
  for(let j=0;j<n;j++){
   const a=pos(j/n),b=pos((j+1)/n),c=pos((j+.5)/n);
   beam(a,c,.013,iron);beam(c,b,.013,iron);
   craft.silk(c[0],c[1]-.298,c[2],c[1],.794,j%2?0x4f9b78:shade);
  }
 }
 for(const x of [4.167,6.29,8.417])for(const z of [2.434,5.104,8.069]){
  craft.silk(x,2.594,z,3.198,x<5?.93:1.08);
 }
 for(const x of [3.34,6.277,9.186])for(const z of [3.784,7.012,10.262]){
  box(x,3.156,z,.674,.041,.196,cream);
  light.box(x,3.123,z,.586,.026,.123,cream,0,0,0,light.glowing);
 }
 for(const z of [4.24,7.18]){
  const x=5.263;
  box(x,3.003,z,.076,.391,.076,iron);
  box(x,2.844,z,.273,.138,.243,ink);
  for(let n=0;n<3;n++){
   const u=n*PI*2/3+.14*z;
   box(x+.355*Math.sin(u),2.816,z+.355*Math.cos(u),.128,.036,.588,0x6c533d,u,0,.045);
  }
 }
 mat.floor('interlocking ochre pavers',false,-7.67,-.89,10.316,13,.054,contacts);
 mat.floor('dining tile',true,2.216,.719,10.21,12.866,.061,contacts);
 // The fictional second timeline adds vines only along closed boundaries.
 // No projected debris, vegetation or new collider crosses the walking aisle.
 for(const x of [3.065,3.341,5.052,7.479,7.722,9.412])craft.vines(x,3.324,.264,.78);
 for(const x of [-7.17,-6.711,-4.976,-3.021,-2.891])craft.vines(x,1.373,12.826,.92);
 for(const z of [1.48,1.788,3.458,8.149,9.28,10.791])craft.vines(2.037,3.308,z,.93);
 craft.end();k.end();after.end();light.end();
 return {zones:[court,dining].map(o=>({...o,bounds:o.bounds.slice()})),bodies,root:k.root,after:after.root,light:light.root};
}
