import {redBricksRoof,installWestOutline,roofMetal,parapet,solarRows} from "./red-bricks-plan.mjs";
import {A,B,G,L,M,P,R,S,T,W,boxes,sides,tau} from "./bay-kit.mjs";
import {ceilingLamp,ceilingFan,chair,grove,vine,fallen,notices} from "./fixtures.mjs";
const floor=.112,aisleSlab=Object.freeze({w:14.974,d:24.971}),redBricksFloorSupport=([x,z])=>({id:"red-bricks-dining",x,z,...aisleSlab,y:floor,gradeAnchor:[x,z],priority:12});
const iv="#f5f3ee",wh="#fffdf9",st="#b4bec0",br="#eee3da",ir="#3b3d40",tm="#8c6347",ch="#26282c",yl="#f5c518";
const band=["#f9c6c2","#fbd6be","#fbedb3","#f4f2c2","#d8efd1","#cdebe4","#f5f4f8","#c8e3f6","#a8d2ee"],aprons=["#dfe2e6","#4bb8e8","#f2c633"];
const badge=(g,bg,bar,h,fn)=>{g.save();g.fillStyle=bg;g.fillRect(0,0,512,128);if(bar){g.fillStyle=bar;g.fillRect(0,0,512,h);g.fillRect(0,128-h,512,h);}g.textAlign="center";g.textBaseline="middle";fn();g.restore();};
const signMark=g=>badge(g,"#faf7f0","#c81e2b",7,()=>{g.fillStyle="#20242a";g.font="900 44px Arial";g.fillText("THE",92,42,108);g.fillText("RED",92,87,108);g.font="900 78px Arial";g.lineWidth=5;g.strokeStyle="#2e201c";g.strokeText("BRICKS",308,53,286);g.lineWidth=2;g.strokeStyle="#f5e4cd";g.strokeText("BRICKS",308,53,286);g.fillStyle="#c81e2b";g.fillText("BRICKS",308,53,286);g.font="italic bold 30px Georgia,serif";g.fillStyle="#222428";g.fillText("cafeteria",308,99,175);});
const bilabilaMark=g=>badge(g,yl,"#181a1d",6,()=>{g.translate(256,64);g.scale(4/(4.1/.58),1);g.fillStyle="#d92b2b";g.font="800 28px Arial";g.fillText("KEDAI SERBANEKA",0,-35,380);g.fillStyle="#181a1d";g.font="900 72px Arial";g.fillText("bilabila",-76,17,400);g.fillStyle="#d92b2b";g.font="900 48px Arial";g.fillText("mart",184,22,180);});
const dayPassMark=g=>badge(g,yl,null,0,()=>{g.fillStyle="#181a1d";g.font="900 54px Arial";g.fillText("DAY PASS 8",256,62,380);});
const hoursMark=g=>badge(g,"#faf7f0","#c81e2b",7,()=>{g.fillStyle="#20242a";g.font="900 30px Arial";g.fillText("OPENING HOURS",256,34,452);g.font="700 23px Arial";g.fillText("MON\u2013FRI 7:30 AM \u2013 5:00 PM",256,70,456);g.fillText("SAT 8:00 AM \u2013 4:00 PM",256,100,456);});

function structure(k){
 const {box,solid,plane,sign,block,contact}=k,sil="#cbd5e1",folds=k.lite?48:96,ed=(i,f)=>[-3.56+7.98*i/folds,(f?2.61:2.77)+i%2*.041,f?-14.02:-12.42];
 box(0,.049,0,15,.122,25,"#c2b9aa",S);plane("U",0,floor,0,aisleSlab.w,aisleSlab.d,"#f5f2ea",T);
 for(const z of [-11.53,-7.28,-2.886,2.886,7.28,11.53]){
  plane("U",0,floor+2e-3,z,14.836,.22,"#4f5358",T);
  for(const x of [.862,7.175]){solid(x,1.863,z,.322,3.54,.325,wh,S);box(x,.176,z,.384,.172,.388,"#bab5a6",S);contact(x,z,.925,1.015,floor+6e-3);}
  if(Math.abs(z)>11)box(-.032,3.383,z,14.954,.566,.382,wh,S);
 }
 for(const x of [-3.53,.212,6.95])plane("U",x,floor+5e-3,0,.19,23.25,"#4d5257",T);
 for(const [tx,tz] of [[-2.4,-9.2],[-1.2,-5.6],[-2,-1.6],[-1,2.4],[-2.6,5.8],[-.8,9.4],[1.8,-6.2],[3.6,-2.2],[4.4,3.8],[2.4,7.6],[5.2,-9.6]])plane("U",tx,floor+4e-3,tz,.88,.88,"#d8d8d3",T);
 for(const s of sides){
  box(-.27,3.238,s*12.378,9.35,.885,.426,iv,S);for(const x of [-3.75,.862,4.168])box(x,3.483,s*11.91,.228,.409,.961,iv,S);
  boxes(k,[[-.012,3.864,s*12.426,15.368,.478,.144,parapet,B],[-.012,4.126,s*12.426,15.42,.07,.213,"#e8e0d6"],[s*7.365,3.375,0,.315,.773,24.862,wh,S],[s*7.39,3.878,0,.263,.393,25.018,parapet,B],[s*7.428,4.136,0,.377,.113,25.19,"#c4bcb5"]]);
  solid(-5.555,1.82,s*12.28,3.8,3.5,.31,br,B);notices(k,s>0?"S":"N",-5.53,1.754,s*12.444,2.551,1.309,"");box(-5.53,2.568,s*12.526,2.698,.081,.345,"#dfd5c5");
 }
 for(const [sd,x,y,z,w,h] of [["N",-.22,3.24,-12.603,3.637,.783],["S",-.22,3.24,12.603,3.637,.783],["E",7.537,3.312,0,3.008,.623]])sign(sd,x,y,z,w,h,"THE RED BRICKS cafeteria","#c81e2b","#faf7f0",signMark);
 for(const x of [-1.65,-.22,1.21]){box(x,3.648,-12.603,.065,.112,.033,"#5c5652",M);k.beam([x,3.663,-12.61],[x,3.699,-12.803],.028,"#4d4c49",M);k.beam([x,3.731,-12.768],[x,3.644,-12.865],.085,"#414345",M,"scene",.053);}
 for(let i=0;i<folds;i++){const st2=[ed(i,false),ed(i+1,false),ed(i+1,true),ed(i,true)];k.face(st2,sil,M);k.face(st2.slice().reverse(),sil,M,"scene",.78);}
 for(const x of [-3.47,-.22,4.33])k.beam([x,2.74,-12.4],[x,2.58,-14.02],.07,st,M);
 boxes(k,[[.43,2.605,-14.04,8.03,.115,.09,sil,M],[-.22,2.5,-14.105,2.16,.42,.064,"#1d4ed8",M],[-3.02,-.048,-14.04,.88,.226,2.16,"#b8b5ad",S],[-3.41,.111,-14.04,.1,.092,2.16,"#aaa89e",S],[.864,3.58,0,.314,.258,23.272,iv],[6.92,2.55,2.886,.34,.64,.42,"#1c1f24",M],[6.74,2.55,2.886,.02,.5,.3,"#31363d",M]]);
 sign("N",-.22,2.5,-14.14,2.1,.39,"KANTIN 1","#ffffff","#1d4ed8");sign("N",3,3.24,-12.603,2.5,.6,"OPENING HOURS","#20242a","#faf7f0",hoursMark);
 ["#2563eb","#92400e","#ea580c"].forEach((c,i)=>{const z=-13.36-i*.68;solid(-3.02,.505,z,.54,.88,.55,c);box(-3.02,.995,z,.6,.1,.61,c,M);plane("U",-3.02,1.047,z,.18,.37,ch);plane("E",-2.748,.685,z,.35,.14,wh);});
 for(let i=0;i<13;i++)box(1.85+i*.65,-.021,-13.27,.6,.12,.6,"#b8b5ad",S);
 k.beam([7.02,3.34,-11.55],[7.02,3.34,11.55],.065,"#c82328",M);solid(-7.27,1.791,0,.359,3.54,24.93,br,B);
 for(const z of [-7.28,7.28]){k.ring(.851,.472,z+.364,.091,.612,"#ba3938",P,10);k.ring(.851,.859,z+.364,.074,.147,"#6b4c3a",P,7,.042);box(.851,.948,z+.364,.17,.041,.056,ch);block(.851,z+.353,.213,.206);}
 ["#d62828","#1e6db8","#2e8c40","#d62828","#2e8c40"].forEach((c,i)=>{const bz=8.3+i*.62;boxes(k,[[6.2,floor+.44,bz,.46,.88,.48,c],[6.2,floor+.9,bz,.5,.08,.52,"#24282c",M]]);block(6.2,bz,.48,.5);});
 for(const [z,v] of [[-11.53,-.168],[7.28,.168]]){plane(v<0?"N":"S",.862,2.091,z+v,.241,.31,"#f0ecc8");plane(v<0?"N":"S",.862,2.207,z+v*1.02,.193,.042,"#944238");}
}
function serving(k,z,line,closed=false){
 const {box,plane,beam}=k;
 boxes(k,[[-3.774,2.846,z,.148,.524,4.42,"#ede9dc"],[-6.487,1.463,z,.705,2.948,4.57,"#e6e1d5",T],[-4.125,.593,z,.875,.923,4.51,"#efece4",T],[-4.125,1.091,z,.951,.075,4.512,ch,M]]);
 k.sign("E",-3.693,2.819,z,line==="MIXED RICE"?2.48:3.595,.365,line,"#342829",null,"heading");
 if(closed){
  boxes(k,[[-4.482,1.721,z,.109,2.95,4.52,"#aeb3b5",M],[-4.376,.263,z,.142,.17,4.45,"#93989c"],[-4.379,.635,z,.05,.062,.38,"#cfd3d6"]]);
  for(let i=0;i<27;i++){plane("E",-4.422,.327+i*.099,z,4.406,.021,"#dde1e4");plane("E",-4.421,.299+i*.099,z,4.406,9e-3,"#7a8085");}
 }else{
  const bins=k.lite?4:6;
  for(let i=0;i<bins;i++){const zz=z+(i-(bins-1)*.5)*.54;box(-4.146,1.153,zz,.56,.07,.524,st,M);plane("U",-4.146,1.191,zz,.473,.453,"#727c77");if(i%2===0)plane("U",-4.166,1.198,zz,.411,.39,"#cbcaba",M);}
  for(const n of [-1,0,1]){beam([-3.712,1.121,z+1.89*n],[-3.995,1.923,z+1.89*n],.05,st,M);beam([-4.548,1.122,z+1.89*n],[-4.513,1.925,z+1.89*n],.04,st,M);}
  k.placard(-3.84,1.535,z,[0,0,-3.777],[-.283,.793,0],"#c0d4d4",G);for(const s of sides){const a=z+s*1.882;k.face([[-3.709,1.13,a],[-3.994,1.92,a],[-4.518,1.92,a],[-4.546,1.13,a]],"#cfe4e6",G);}
  boxes(k,[[-3.995,1.915,z,.084,.046,3.857,st,M],[-4.516,1.915,z,.084,.046,3.857,st,M],[-4.236,1.925,z,.529,.022,3.821,"#cfe4e8",G],[-5.891,.957,z,.681,.063,4.037,st,M],[-5.904,1.725,z,.39,.046,3.815,st,M]]);
  for(let j=-2;j<=1;j++)for(let c=0;c<3;c++)k.ring(-5.823,1.819+c*.056,z+j*.45,.079,.068,c===1?"#cdceb8":"#e7ebd9",P,8,.139);
  for(const s of sides)notices(k,"E",-6.116,2.359,z+1.335*s,.931,.721,"MENU");
 }
 for(let j=0;j<3;j++)box(-3.628+j*.061,.825,z,.035,.034,4.49,st,M);for(const j of [-1.724,0,1.724])beam([-3.692,.653,z+j],[-3.498,.811,z+j],.027,st,M);
}
function bakery(k){
 const {box,plane,sign,ring}=k,z=-8.365,zc=-7.695;
 boxes(k,[[-4.25,1.654,z,.846,3.112,5.84,"#684127",W],[-3.807,1.387,zc,.131,2.356,4.231,"#927451",W],[-3.65,.335,-7.692,.733,.414,4.165,tm,W],[-3.65,2.883,-7.692,.74,.329,4.264,tm,W],[-3.49,1.675,-10.451,.403,3.12,1.228,"#dac7b5",W]]);
 for(const s of sides)box(-3.647,1.546,zc+2.057*s,.346,2.847,.072,"#775234",W);
 for(let i=0;i<4;i++){
  const y=.536+i*.426;boxes(k,[[-3.583,y,zc,.422,.068,4.042,"#e8c493",W],[-3.616,y+.355,zc,.12,.024,4.022,"#ffefc4",L,R],[-3.367,y+.041,zc,.024,.037,4.006,"#ac7d40",M]]);plane("E",-3.731,y+.198,zc,3.969,.341,"#f3ead8",T,R);
  for(let j=0;j<7;j++)if((j*2+i)%4!==2){const zz=z-.933+j*.532;box(-3.55,y+.052,zz,.28,.018,.34,"#8e9396",M,R);ring(-3.577,y+.115,zz,.118,.096,["#d48c3e","#c2712c","#ecc17a","#a6622b"][(i+j)%4],P,8,.088,R);}
 }
 plane("E",-3.357,1.516,zc,4.048,2.468,"#b9d1d5",G);for(const i of [-1,0,1])box(-3.361,1.514,-7.707+i*1.323,.027,2.471,.022,st);
 sign("E",-3.281,2.27,-10.451,1.027,.956,"88 \u9762\u5305\u5C4B","#e6f4ff","#343c43",g=>{
  g.save();g.scale(1,.25);g.font="bold 227px Arial";g.fillText("88",256,147);g.lineWidth=13;g.lineJoin="round";g.strokeStyle="#e6f4ff";
  for(const [x2,pts] of [[37,[[0,0],[101,0]]],[37,[[45,0],[36,23]]],[37,[[6,106],[6,23],[96,23],[96,106],[6,106]]],[37,[[31,25],[31,106]]],[37,[[71,25],[71,106]]],[37,[[31,49],[71,49]]],[37,[[31,77],[71,77]]],[194,[[22,-6],[16,10],[0,33]]],[194,[[14,12],[91,12],[91,75],[74,85]]],[194,[[17,34],[64,34],[64,60],[19,60]]],[194,[[19,34],[19,98],[31,105],[95,105],[103,87]]],[352,[[0,108],[10,82],[14,1],[99,1],[99,22],[13,22]]],[352,[[25,37],[103,37]]],[352,[[48,38],[28,61],[91,57]]],[352,[[77,42],[101,67]]],[352,[[65,61],[65,107]]],[352,[[30,81],[96,81]]],[352,[[13,107],[109,107]]]]){g.beginPath();for(const [u,v] of pts)g.lineTo(x2+u*1.22,280+v*1.46);g.stroke();}g.restore();
 });
 sign("E",-3.274,1.32,-10.451,.96,.26,"FRESH BUNS","#6b3f20","#f4ecd8","heading");
}
function market(k){
 const {box,plane,sign}=k,goods=["#e53935","#1e88e5","#43a047","#fb8c00","#fdd835","#f4f5f0"];
 k.block(-5.19,.036,3.81,23.047);
 for(const z of [-11.4,-5.213,-.543,4.089,11.631])boxes(k,[[-5.427,1.658,z,3.56,3.147,.17,wh,T],[-3.643,1.611,z,.287,3.032,.229,z===4.089?yl:wh,S]]);
 box(-3.82,3.325,.034,.462,.561,23.145,wh,S);bakery(k);serving(k,-2.885,"MASAKAN MALAYSIA",true);serving(k,1.765,"MIXED RICE");
 boxes(k,[[-3.65,3,7.85,.26,.64,7.42,yl],[-5.85,1.56,7.85,.28,3.04,7.36,"#f6f6f2",T],[-4.72,2.66,7.85,2.15,.08,7.28,"#f0f2f4",L,R],[-5.32,1.24,9.95,.58,2.16,2.38,"#e6edf2",M],[-3.72,.14,7.85,.12,.22,7.36,"#c6c9cb",M],[-3.36,.72,4.78,.34,1.38,.44,yl],[-3.18,1.04,4.78,.02,.44,.34,"#16202a",L,R],[-5.58,2.38,7.65,.22,.28,.88,"#f4f4f0",M],[-5.64,2.24,7.22,.055,.048,1.15,"#e2e2dc",M]]);
 sign("E",-3.512,3,7.85,4.1,.58,"bilabila mart","#181a1d",yl,bilabilaMark);sign("E",-3.512,3,10.7,1.35,.42,"G/S11","#181a1d",yl);sign("E",-3.175,1.335,4.78,.36,.1,"DAY PASS 8","#181a1d",yl,dayPassMark);
 plane("E",-5.01,1.24,9.95,2.2,1.98,"#e8f7ff",L,R);
 for(let r=0;r<4;r++){
  const sy=.52+r*.44,gy=.5+r*.42;box(-4.98,sy,9.95,.08,.04,2.22,st,M);for(let j=0;j<7;j++)box(-4.95,sy+.13,9.02+j*.31,.09,.2,.14,goods[(r*2+j)%6],P,R);
  box(-4.58,gy,6.18,.42,.045,3.65,"#f0f1ed",M);for(let j=0;j<(k.lite?6:10);j++){const gh=.14+j%3*.055;box(-4.52,gy+.025+gh*.5,4.65+j*(k.lite?.55:.32),.18,gh,.16,goods[(r*3+j)%6],P,R);}
 }
 for(const mz of [4.22,5.55,6.88,8.21,9.54,11.46])box(-3.72,1.4,mz,.048,2.52,.05,st,M);for(const [gz,gw] of [[5.55,2.62],[9.84,3.2]])plane("E",-3.725,1.42,gz,gw,2.48,"#cfe6ec",G);
}
function installRedBricks(kit,at){
 const k=kit.district("The Red Bricks \xB7 Block G",at,918362);structure(k);
 boxes(k,[[0,3.813,0,redBricksRoof.w,.236,redBricksRoof.d,parapet,B],[0,4.027,0,15.582,.178,25.616,roofMetal,M],[0,3.681,0,14.86,.063,24.68,"#eeece6"]]);solarRows(k,0,4.116,0,3.14,18);
 for(let i=0;i<16;i++){const x=(i-7.5)*.902,c=band[Math.min(8,Math.max(0,Math.floor((i-3)*.775)))];for(let j=0;j<26;j++)k.plane("D",x,3.634,(j-12.5)*.938,.888,.924,j%2===0?"#f8f6f0":c);}
 for(const x of [-5.75,-2.47,2.446,5.9])for(let j=0;j<6;j++)ceilingLamp(k,x,3.571,-9.353+j*3.74,1.042,.594);
 for(const x of [-.52,3.922])for(const z of [-9.11,-4.926,0,4.926,9.11])ceilingFan(k,x,3.63,z,.6);
 installWestOutline(k);market(k);
 for(let row=0;row<2;row++)for(const s of sides){
  const x=2.226+row*3.197;
  for(let j=0;j<4;j++){
   const z=s*(2.74+j*2.018);boxes(k,[[x,.875,z,.835,.073,2.008,aprons[(j+row+(s>0?1:0))%3]],[x,.817,z,.759,.06,1.956,"#4b4c45"],[x,.935,z,.055,.048,.14,"#f5f1e6"]]);
   for(const u of sides){k.box(x+u*.327,.326,z,.036,.039,1.755,ir);for(const v of sides)k.box(x+u*.326,.462,z+v*.874,.042,.703,.046,ir);}
   k.block(x,z,2.21,2.013);k.contact(x,z,3.406,2.681,floor+6e-3);
   for(let i=0;i<3;i++)for(const sd of sides){const mv=.048+.105*k.rand();chair(k,x+sd*(.673+mv),floor,z+(i-1)*.633,(sd===1?Math.PI:0)+(k.rand()-.5)*.151,"stack",(i+3*j+row*7+(sd===1?1:4))%3===0?"#d9a426":"#1e4273");}
  }
 }
 for(const [x,z] of [[2.151,2.978],[5.31,-5.075],[2.364,-8.476]]){k.ring(x,.992,z,.043,.161,"#b5c4bc",P,8,.056,R);boxes(k,[[x,1.127,z,.014,.112,.015,"#e5d7ba",P,R],[x-.19,.917,z+.235,.201,6e-3,.292,"#f5e3c0",P,A,.543]]);}
 for(const s of sides){
  const z0=s*7.594;k.box(7.469,.238,z0,.436,.447,8.71,"#bcad97",S);k.plane("U",7.473,.465,z0,.435,8.661,"#4b4034");k.block(7.462,z0,.58,8.81);
  for(let i=0;i<(k.lite?6:13);i++){
   const z=s*(3.912+7.2*k.rand()),x=7.71+k.rand()*.31,yaw=tau*k.rand(),dr=.13+k.rand()*.42,h=3.1+k.rand()*2.9,pp=(u,v=0,r=0)=>[x+Math.cos(yaw)*dr*u+v,u*h+.139,z+Math.sin(yaw)*dr*u+r];
   k.beam(pp(0),pp(1),.049,i%3?"#857e45":"#566638",P,"scene",.043);
   for(let j=1;j<=7;j++){const u=j/8;if(!k.lite)k.beam(pp(u),pp(u+4e-3),.065,"#66613c",P,"scene",.056);if(j>=2)for(const a of sides){const v=.13+k.rand()*.294,rt=pp(u),m=pp(u+.062,-v*.69,a*.267),en=pp(u+.044,-v,a*.399);k.face([rt,[m[0],m[1]+.051,m[2]],en,[m[0],m[1]-.029,m[2]]],j%2?"#657e43":"#79924d","leaf","scene",[.35,.76,1,.86]);}}
  }
  for(let i=0;i<10;i++)grove(k,7.37,.443,s*(3.676+.854*i),.321,"scene",1.42);for(const z of [4.321,6.631,9.207,10.412])vine(k,7.127,3.322,z*s,1.538+k.rand()*1.78,"W");
  fallen(k,.105,.123,3.115*s,2.884,18);fallen(k,5.51,.124,.974*s,1.861,11);
 }
 k.finish();
}
export{installRedBricks,redBricksFloorSupport};
