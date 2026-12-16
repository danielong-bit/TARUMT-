import {labelRect} from './arrival-materials.mjs';
const cream=0xfbfaf6,pale=0xeae6d8,teal=0x779997,iron=0x3b4646,dark=0x343536,grey=0x716d63;
const red=0xf0713d;
const FRONT=6.63,R=22.85,LEVEL=2.44,GROUND=3.64,UPPER=GROUND+5*LEVEL;
const sweep=(u,t=0)=>[R*Math.sin(u/R)+t*Math.sin(u/R),FRONT-R+(R+t)*Math.cos(u/R)];
function facade(k){
  const {surface,box,face,label,beam,inLayer,lite}=k;
  const a=-9.27,b=7.56;
  // Lintel, rail, leading edge and underside share the same bowed cross-section.
  // Horizontal glazing is NOT a painted texture: every louvre has a return.
  function band(u,v,low,high,outer,col,inner=null,style='wall'){
    const n=Math.max(1,Math.ceil((v-u)/(lite?1.33:.865)));
    for(let j=0;j<n;j++){
      const left=u+(v-u)*j/n,right=u+(v-u)*(j+1)/n;
      const A=(Y,D=outer)=>{const [x,z]=sweep(left,D);return[x,Y,z];};
      const B=(Y,D=outer)=>{const [x,z]=sweep(right,D);return[x,Y,z];};
      surface(style,[A(low),B(low),B(high),A(high)],col,[.36*j,0,.36,1],[.969,.969,.92,.92]);
      if(inner===null)continue;
      surface('paired',[A(low),A(low,inner),B(low,inner),B(low)],col,[0,0,1,1],[.65,.41,.41,.65]);
      surface('paired',[A(high),B(high),B(high,inner),A(high,inner)],col);
      if(!j)surface('paired',[A(low),A(high),A(high,inner),A(low,inner)],col);
      if(j===n-1)surface('paired',[B(high),B(low),B(low,inner),B(high,inner)],col);
    }
  }
  // Five distinct storey bands, not an arbitrary second facade over a cube.
  band(a,b,GROUND-.26,UPPER+.33,0,cream,-3.95);
  for(let row=0;row<5;row++){
    const y=GROUND+LEVEL*row;
    const strips=[[-9.18,-3.72,.935,1.502,8],[-3.71,1.28,.496,1.941,7],
      [1.55,6.04,.485,1.941,7],[6.035,7.54,1.006,1.941,2]];
    for(const [l,r,bottom,top,n] of strips){
      const lo=y+bottom,hi=y+top;
      for(let i=0;i<n;i++){
        const u=l+(r-l)*i/n,v=l+(r-l)*(i+1)/n;
        band(u,v,lo,hi,.034,((i+row*2)%7===0)?0x648582:row===0?0x426769:teal,null,'glass');
        const [x,z]=sweep(u,.077);
        box(x,(lo+hi)*.5,z,.025,hi-lo,.057,0x435453,u/R);
      }
      band(l,r,hi,hi+.046,.064,0x6b7574,-.002);
      band(l,r,lo-.052,lo,.067,0x66716d,-.002);
    }
    for(const off of [.953,1.646])band(a,b,y+off,y+off+.066,.394,iron,.015);
    for(let j=0;j<=24;j+=lite?2:1){
      const u=a+(b-a)*j/24,[x,z]=sweep(u,.215);
      for(const o of [.94,1.623])box(x,y+o-.047,z,.028,.064,.347,0x364343,u/R);
    }
    const u=6.837,[x,z]=sweep(u,.071);
    label('ttss'+(4-row),x,y+.551,z,.803,.716,u/R);
  }
  band(a,b,UPPER+.31,UPPER+1.412,.045,0x59544e,-3.95);
  for(let j=0;j<10;j++)band(a,b,UPPER+.391+j*.097,UPPER+.405+j*.097,.084,0x706b62);
  band(a-.23,b+.17,UPPER+1.392,UPPER+1.593,.677,0x938f85,-3.9);
  band(a,b,GROUND-.432,GROUND-.234,.50,0x87847d,-3.8);
  const height=UPPER+1.59;
  const begin=-7.3,end=5.89,n=18;
  const endPt=(u,y,d)=>{const [x,z]=sweep(u,d);return[x,y,z];};
  for(let j=0;j<n;j++){
    const u=begin+(end-begin)*j/n,v=begin+(end-begin)*(j+1)/n;
    surface('text',[endPt(u,height,.357),endPt(v,height,.357),endPt(v,height+.807,.357),endPt(u,height+.807,.357)],
      0xffffff,labelRect('ttss',j/n,(j+1)/n));
    if(!(j%2)){
      const [x,z]=sweep(u,.237);box(x,height+.132,z,.041,.294,.045,0x626665);
      beam([x,height+.24,z],[x,height-.113,z-.508],.027,grey);
    }
  }
  // Black service edge and a continuous narrow green-glass corner behind
  // the prominent warm-orange blade, including the side return to the core.
  for(const s of [-1,1]){
    const x=s<0?-9.616:8.748,z=s<0?3.472:3.457;
    const w=s<0?1.33:2.911;
    box(x,10.213,z,w,13.987,4.04,s<0?0x625d53:0x496668);
    box(x,17.315,z,w+.205,.227,4.79,0x938d84);
  }
  const rightX=8.943,rightZ=5.54;
  for(let i=0;i<6;i++)for(let j=0;j<15;j++){
    const x=7.515+(i+.5)*.454,y=3.684+(j+.5)*.898;
    box(x,y,rightZ,.429,.869,.054,[0x60817f,0x799896,0x779391][(j+i%2)%3],0,'glass');
    if(i===0)box(rightX,y-.443,rightZ+.033,2.783,.031,.069,0x687a77);
    if(!j)box(x-.228,10.42,rightZ+.042,.029,13.52,.088,0x76847f);
  }
  for(let i=0;i<4;i++)for(let j=0;j<5;j++){
    const x=10.226,z=5.16-i*.799,y=5.001+j*2.68;
    box(x,y,z,.043,2.61,.776,j%2?0x668b8d:0x577876,0,'glass');
    box(x+.043,y,z+.392,.077,2.68,.036,0x687e7b);
    if(i===0)box(x+.037,y-1.303,3.977,.077,.051,3.245,0x80918b);
  }
  const [x,z]=sweep(b,.128);
  box(x,8.713,z-.258,.571,17.355,1.325,red,b/R);
  k.block(x,z-.258,.571,1.325,'orange facade fin',b/R);
  box(x+.211,8.732,z+.349,.067,17.069,.085,0xf58b4d,b/R);
  // Grey side stair volume with horizontal daylight slots.
  for(const y of [5.18,7.613,10.074,12.476,15.084]){
    box(-9.64,y,5.519,1.264,.538,.086,0x455955,0,'glass');
    box(-10.589,y,-1.491,.086,.585,4.415,0x314e54,0,'glass');
  }
}
function lawnLetters(k){
  const {box,block,label,surface}=k;
  // Hand-drawn extrusions: actual side and rear faces make the large red /
  // blue lawn landmark readable even at an oblique angle along the drive.
  const bar=(x1,y1,x2,y2,width,c)=>box((x1+x2)*.5,.158+(y1+y2)*.5,9.691,width,
    Math.hypot(x2-x1,y2-y1)+.021,.162,c,0,'wall',0,Math.atan2(x1-x2,y2-y1));
  const Z=9.691;
  const A=0xf71b31,B=0x00ade8;
  function T(x,c){bar(x+.312,.016,x+.312,.95,.154,c);bar(x,.905,x+.624,.905,.139,c);bar(x+.122,.073,x+.502,.073,.127,c);
    for(const d of [.06,.561])bar(x+d,.691,x+d,.959,.089,c);}
  T(2.41,A);
  const q=3.104;
  bar(q+.008,.049,q+.297,.949,.151,A);bar(q+.632,.049,q+.338,.949,.159,A);bar(q+.164,.42,q+.501,.42,.123,A);
  const r=3.899;
  bar(r,.047,r,.921,.149,A);bar(r,.895,r+.349,.895,.141,A);bar(r,.503,r+.337,.503,.139,A);
  bar(r+.331,.905,r+.472,.775,.151,A);bar(r+.472,.79,r+.472,.621,.143,A);bar(r+.472,.632,r+.329,.488,.151,A);
  bar(r+.298,.476,r+.565,.027,.152,A);
  const u=4.657;
  bar(u,.205,u,.965,.156,B);bar(u+.511,.205,u+.511,.965,.156,B);bar(u+.143,.075,u+.385,.075,.148,B);
  bar(u,.232,u+.141,.072,.155,B);bar(u+.511,.232,u+.378,.072,.155,B);
  const m=5.418;
  for(const x of [m,m+.697])bar(x,.012,x,.956,.133,B);
  bar(m+.027,.943,m+.346,.069,.121,B);bar(m+.67,.943,m+.351,.072,.121,B);
  T(6.31,B);
  box(4.685,.141,Z,4.75,.054,.255,0x777868);
  for(const x of [7.086,8.127,9.161])box(x,.558,Z-.068,.043,.902,.05,iron);
  for(const y of [.222,.602,.95])box(8.108,y,Z-.043,2.144,.046,.05,0x676b5e);
  label('motto',8.103,.636,Z+.027,2.355,.877);block(5.835,Z,6.92,.211,'TAR UMT lawn landmark');
}
function entry(k){
  const {beam,bar,block,box,solid,pillar,tiles,top,doors,label,hedge,pot,part,inLayer,surface,rail,vine,lite}=k;
  const base=2.321,raised=k.a.highRelief&&typeof k.a.support==='function';
  if(raised){
    // The glazed admin threshold remains a real boundary, not a teleport.
    const matHeight=1.81,dy=1.098;
    inLayer('shell',()=>{
      box(0,dy+matHeight*.5+.07,base,5.788,matHeight,.106,0x253b43);
      for(let i=0;i<6;i++){
        const u=-2.894+(i+.5)*.9647;
        box(u,dy+matHeight*.5+.07,base+.065,.918,matHeight-.105,.032,0x465554,0,'glass');
        box(u-.482,dy+matHeight*.5+.07,base+.097,.041,matHeight,.064,0xaeb6ae,0,'metal');
        if(i===2||i===3)box(u,2.025,base+.128,.03,.32,.048,0xadbbb4,0,'metal');
      }
      const rail=0xb4bcb0;
      for(const h of [dy+.106,dy+1.635,dy+matHeight+.052])box(0,h,base+.092,5.788,.059,.067,rail,0,'metal');
      box(0,3.079,base+.115,5.62,.418,.05,0xe1e1d7);
      label('ttssDoor',0,3.077,base+.144,4.357,.379);
    });
  }else{
    doors(0,base,5.788,2.54,6,0x374d50,0xb1bcb2);
    label('ttssDoor',0,2.884,base+.124,3.806,.481);
  }
  block(0,base+.082,5.879,.257,'TTSS closed doors');
  for(const s of [-1,1]){
    pillar(s*3.622,5.578,.431,.491,3.272,0x4b5152,'TTSS canopy pier');
    pillar(s*6.669,3.739,.367,.422,3.429,0xaaa694);
    pot(s*3.149,2.869,.786);
    box(s*5.028,1.542,base+.015,3.061,2.085,.127,0x314d4f,0,'glass');
    if(s>0)label('plaque',s*5.028,1.60,base+.095,2.96,1.18);
    else for(let j=0;j<4;j++)box(-6.174+j*.764,1.54,base+.098,.027,2.123,.029,0x485759);
    hedge(s*6.776,6.598,4.72,.727,.524);
    box(s*6.776,.319,6.932,4.77,.476,.216,0xb9b8a8);
    if(!raised)rail(s*2.958,3.489,s*2.958,5.648,.982,2,0xb1b1a5);
    // Subtle stepped edges flank the flattened, accessible centre path.
    for(let j=0;!raised&&j<5;j++){
      const h=.123+j*.033;
      box(s*2.324,h*.5,7.21-j*.247,1.395,h,.264,0x9b978c);
    }
  }
  tiles(0,4.232,16.68,3.981,22,6,[0xc6b69c,0xc9bca3,0xbbaf99],0x9a8d7c,.085);
  if(!raised)tiles(0,7.173,3.22,2.145,6,4,[0xaca89a,0xb2ac9e,0xbcb7a7],0x928776,.096);
  top(0,10.293,3.537,4.129,0xaaa694,.071);
  // Low relief joints and darkened nosings preserve a flat collision path.
  // The real stepped rise is compressed; the route itself remains level.
  for(let j=0;!raised&&j<5;j++){
    const z=7.338-j*.247;
    top(0,z,3.166,.038,0x706c66,.111);
    top(0,z-.033,3.166,.023,0xd2cbb4,.109);
  }
  for(let i=-2;i<=2;i++)top(i*.603,10.29,.016,4.137,0x928f85,.076);
  for(let j=0;j<5;j++)top(0,8.664+j*.804,3.514,.013,0x827f76,.076);
  for(let i=-6;i<=6;i++){
    const x=i*1.15,depth=sweep(x)[1]-2.28;
    box(x,3.229,2.30+depth*.5,.077,.143,depth,0x898376);
    box(x,3.138,2.61+depth*.41,.065,.048,depth*.68,0x8a493b);
    if(!(i%2))inLayer('now',()=>box(x,3.105,3.984,.108,.025,1.401,0xfff4cb,0,'lamp'));
  }
  // The shallow dark reflecting rill is on the left of the pedestrian line.
  const rill=raised?-3.371:-2.538;
  box(rill,.124,9.668,.976,.151,3.802,0x303432);
  block(rill,9.668,.976,3.802,'garden water trough');
  box(rill,.21,9.668,.779,.018,3.59,0x4e777a,0,'glass');
  for(let i=0;i<7;i++){
    const z=8.174+i*.48;
    part('pole',rill,.232,z,.08,.062,.08,0x6f817f,0,'metal');
    inLayer('now',()=>{
      const h=.18+Math.sin(i*.71)*.061;
      beam([rill,.242,z],[rill,.249+h,z],.021,0xbeebeb);
      for(let j=0;j<4;j++){
        const a=i+j*1.571;
        beam([rill,.243+h,z],[rill+.052*Math.cos(a),.202+h,z+.049*Math.sin(a)],.012,0xb6dcdd);
      }
    });
  }
  for(const [u,v,s] of [[-6.681,9.085,.93],[raised?3.43:2.173,7.811,.68]]){
    // Paired young rain trees flank the forecourt. Distinct trunk contacts.
    block(u,v,.213,.218,'rain tree');
    beam([u,.06,v],[u+.19*s,2.96*s,v],.174*s,0x795f4a);
    beam([u+.19*s,2.96*s,v],[u+.157,4.098*s+.44,v+.07],.113*s,0x79644d);
    for(let i=0;i<18;i+=lite?2:1){
      const a=i*2.4,r=(.25+i*.115)*s,x=u+Math.cos(a)*r,z=v+Math.sin(a)*r;
      const y=(5.988-i*.134)*s+.882+Math.cos(a)*.284;
      const joint=[u+(x-u)*.734,(y-.396)*.98,v+(z-v)*.76];
      const color=[0x66883d,0x5e7f37,0x87a44a,0x59723d][i%4];
      beam([u+.17*s,Math.max(2.13,(3.586-i*.079)*s),v],joint,.071*s,0x655543);
      beam(joint,[x,y,z],.044*s,0x706049);
      k.crown(x,y,z,2.13*s,1.029*s,1.717*s,color,a,false);
      inLayer('close',()=>{
        for(let j=0;j<(lite?3:5);j++){
          const b=j*2.399,dx=x+s*.672*Math.cos(b),dz=z+s*.59*Math.sin(b),dy=y+Math.cos(j*1.48)*.219;
          beam([x,y-.116,z],[dx,dy,dz],.023*s,0x695743,'box');
          faceTip(dx,dy,dz,b);
        }
        function faceTip(nx,ny,nz,b){
          k.face('spray',nx,ny,nz,s*.968,s*.609,color,b+a,[0,0,1,1],[.46,.65,1.19,1.18]);
        }
      });
    }
  }
  lawnLetters(k);
  for(const [u,d] of [[-7.941,2.98],[-7.65,2.29],[-5.17,2.11],[2.81,1.66],[3.21,1.079],[6.03,1.67]]){
    const [x,z]=sweep(u,.51);vine(x,3.36,z,Math.min(1.265,d));
  }
}
export function buildTTSS(k){
  const {box,solid,face,block,pot,tiles,inLayer,lite}=k;
  solid(-.196,1.753,-2.215,19.74,3.506,8.877,0xc3beb0,'TTSS administrative core');
  box(-.149,10.083,-1.565,19.713,13.851,10.143,0xaaa89f);
  solid(-9.837,8.731,-1.376,1.425,17.456,6.842,0x615e56,'TTSS side bay');
  box(-3.381,17.491,-1.359,8.02,1.042,6.716,0xd8d4c9);
  box(-3.371,18.092,-1.361,7.829,.171,6.503,0xc9c4b5);
  for(const s of [-1,1]){
    box(s*8.015,9.016,-6.789,2.223,14.994,.399,0x827f77);
    block(s*8.015,-6.812,2.245,.391,'rear bay');
    for(const v of [-4.806,-.339]){
      box(s*9.938,9.755,v,.133,12.684,.176,0xddd5c5);
    }
  }
  for(let j=0;j<5;j++){
    const y=GROUND+1.186+j*LEVEL;
    box(0,y,-6.708,13.33,1.071,.161,0x507077,0,'glass');
    box(0,y-.632,-6.838,13.57,.121,.381,0xc1bcb1);
    for(let i=-6;i<=6;i+=lite?2:1)box(i*1.056,y,-6.822,.046,1.069,.047,0x83918b);
    box(9.797,y,-2.094,.304,1.159,6.469,0x57737a,0,'glass');
    box(9.979,y-.659,-2.094,.095,.098,6.592,0xb7b6ab);
  }
  // Bridge the thin undercroft returns without inventing an accessible back room.
  solid(-9.638,1.61,3.765,1.299,3.219,3.191,0x716f69,'west return');
  solid(9.116,1.61,3.765,1.148,3.219,3.191,0xc5c0b1,'east return');
  facade(k);entry(k);
  return k.finish();
}
