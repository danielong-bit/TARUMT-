import {buildNow} from "../build-stages.mjs";
import {solarEave,teachingPanel} from "../solar-bay.mjs";
import {TEACHING_WING_SITES,WING_ROOF,BRIDGE_SLAB} from "./teaching-wing-plan.mjs";
import {B,E,G,M,P,S,T,W,boxes,mid,planes,sides,tau} from "./bay-kit.mjs";
import {aircon,ceilingFan,ceilingLamp,stoneTable,notices,grove,vine,fallen} from "./fixtures.mjs";
import {d108Bay} from "./d108.mjs";
const lm="#f1ebde",rf="#d9d7cf",lt="#f6efe4",sh="#a39f95",br="#ffede2",cl="#dae2df",dk="#3f514f",bs="#b6ad95",wh="#f5f4eb",st="#a1a59b",lw="#f5f3e8",mn="#badbc9",gr="#56605c";
const labName={C002:"BUILDING WORKSHOP",C004:"STRUCTURAL ANALYSIS",C005:"BUILDING SERVICES"},flip={E:"W",W:"E",N:"S",S:"N"};
function local(k,sx,sz){
 const pos=([x,y,z])=>[x*sx,y,z*sz],sd=n=>"EW".includes(n)?(sx>0?n:flip[n]):"NS".includes(n)?(sz>0?n:flip[n]):n;
 return{lite:k.lite,rand:k.rand,box:(x,y,z,w,h,d,c,m,e,a=0)=>k.box(x*sx,y,z*sz,w,h,d,c,m,e,sx*sz*a),block:(x,z,w,d,a=0)=>k.block(x*sx,z*sz,w,d,sx*sz*a),sign:(n,x,y,z,...a)=>k.sign(sd(n),x*sx,y,z*sz,...a),plane:(n,x,y,z,...a)=>k.plane(sd(n),x*sx,y,z*sz,...a),ring:(x,y,z,...a)=>k.ring(x*sx,y,z*sz,...a),beam:(p,q,...a)=>k.beam(pos(p),pos(q),...a),face:(pts,...a)=>k.face((sx!==sz?pts.slice().reverse():pts).map(pos),...a),contact:(x,z,...a)=>k.contact(x*sx,z*sz,...a),repeated:(id,mk,x,y,z,yaw,s,ik)=>k.repeated(id,mk,x*sx,y,z*sz,(sx<0?Math.PI:0)+sx*sz*(yaw||0),s,ik)};
}
const dblPane=(k,a,b,z)=>{const x=mid(a,b),w=b-a;boxes(k,[[x,2.102,z,w,1.458,.036,"#badbd6",G],[x,1.331,z,w+.071,.063,.213,"#dce5d6"]]);for(let i=0;i<=6;i++)k.box(a+w*i/6,2.102,z,.047,1.503,.055,gr);for(const dy of [1.373,2.102,2.831])k.box(x,dy,z,w,.046,.058,gr);k.plane("N",x,2.742,z-.032,w,.124,"#a6c9c6",G);};
const brd=(k,x,y,z,w,h)=>{boxes(k,[[x,y,z,w,h,.055,"#7d867e"],[x,y-h/2,z+.064,w,.04,.143,"#999f95"],[x+.17,y-h/2+.03,z+.108,.178,.023,.023,"#315680"]]);k.plane("S",x,y,z+.032,w-.059,h-.072,"#e3e9df");};
function labShell(k,room){
 const {box,plane,block,sign}=k,ws=room==="C002",cer=room==="C005";
 plane("U",7.84,.126,8.5,11.868,6.86,ws?"#b7bab1":cer?"#efeee6":"#f5f1e8",ws?E:T);
 if(cer)for(let i=0;i<24;i++)for(let j=0;j<14;j++)if((i+j)%2===0)plane("U",2.16+i*.48,.1275,5.32+j*.48,.477,.477,"#919699",T);
 for(const [a,b] of [[1.89,6.79],[8.91,13.84]]){
  const x=mid(a,b),w=b-a;block(x,5.099,w,.207);boxes(k,[[x,1.74,5.099,w,3.435,.19,mn,S],[x,.184,5.099,w,.131,.238,"#90897d"]]);plane("N",x,1.77,4.996,w,3.338,lw,S);
  if(a===1.89){plane("N",x,2.31,4.977,w-.59,.378,"#405957",M,"scene",[.72,.66,1,1.41]);for(const j of [-1,0,1])box(x+1.09*j,2.317,4.958,.039,.4,.036,"#d1d6d2");box(x,2.584,4.887,w-.31,.076,.263,lw);}
 }
 boxes(k,[[7.85,2.978,5.099,2.121,.957,.191,mn],[6.816,1.296,5.099,.067,2.46,.275,"#575f56",M],[8.884,1.296,5.099,.067,2.46,.275,"#575f56",M],[7.85,2.535,5.099,2.12,.089,.248,gr],[1.918,2.965,8.327,.179,.97,1.827,lw,S],[7.85,.703,11.889,11.982,1.346,.208,mn,S],[7.85,3.11,11.889,11.982,.661,.208,mn,S],[7.86,2.944,12.208,11.999,.1,.621,lw,S],[7.86,1.317,12.077,11.996,.082,.301,"#d8d2c2"],[13.754,1.766,8.508,.229,3.496,6.991,"#ecd3c2",B],[7.85,2.989,11.701,11.537,.033,.041,"#8eb7a6"],[7.85,3.019,5.271,11.813,.034,.037,"#d6e1d7"]]);
 planes(k,[["N",7.85,2.977,4.996,2.124,.95,lw,S],["W",13.633,1.752,8.499,6.914,3.473,mn,S]]);
 sign("N",7.85,2.873,4.971,1.676,.447,room+" \xB7 "+labName[room],"#fbf9ee","#2c504a",g=>{g.font="bold 71px Arial";g.fillText(room,256,46,362);g.font="bold 31px Arial";g.fillText(labName[room],256,99,463);});
 sign("S",7.85,2.726,5.208,.647,.19,"KELUAR","#eef4e7","#338558");
 for(const [a,b] of [[5.097,7.431],[9.222,11.978]]){const z=mid(a,b),d=b-a;boxes(k,[[1.919,1.76,z,.179,3.43,d,mn,S],[1.916,.205,z,.222,.139,d,gr]]);plane("W",1.823,1.729,z,d,3.411,lw,S);block(1.914,z,.206,d);}
 for(const z of [7.458,9.212]){boxes(k,[[1.918,1.32,z,.231,2.396,.047,gr,M],[2.381,1.321,z,.89,2.387,.039,"#838d83"]]);plane(z<8.2?"S":"N",2.381,1.639,z+(z<8.2?.027:-.027),.731,1.26,"#5e7978",M);block(2.381,z,.887,.05);}
 block(7.85,11.889,12.018,.231);block(13.754,8.508,.237,6.991);for(const x of [2.27,7.862,13.421])box(x,2.08,11.889,.794,1.414,.201,mn,S);
 dblPane(k,2.655,7.483,11.856);dblPane(k,8.241,13.039,11.856);
 for(const x of [2.098,6.63,9.965,13.238])boxes(k,[[x,3.284,8.56,.213,.401,6.779,"#cedfd3"],[x,1.681,11.781,.22,3.284,.212,"#c1ded1"]]);
 for(const z of [6.771,10.39])for(const x of [3.859,7.96,11.588])ceilingLamp(k,x,3.351,z,1.289,.539);
 if(ws)for(const x of [5.387,10.832])ceilingFan(k,x,3.369,8.293,.648);else for(const x of [4.371,11.378]){boxes(k,[[x,2.988,11.461,1.403,.307,.417,"#f0eae0"],[x,2.956,11.233,1.229,.023,.051,"#e1e0d3"]]);plane("N",x,2.925,11.243,1.224,.112,"#3e514d");}
 for(const x of [4.361,11.591])k.contact(x,11.696,6.691,.835,.133);for(const z of [6.126,10.299])k.contact(13.451,z,1.037,4.043,.133);for(const x of [5.11,11.39])fallen(k,x,.141,5.924,1.352,7);
}
function workshopLab(k){
 const {box,plane,sign,beam,block,ring}=k;
 for(const x of [8.427,10.126]){
  const z=10.818,s2="#d1c8ac";for(const u of sides)for(const v of sides)box(x+u*.638,1.49,z+v*.519,.049,2.76,.045,s2,M);for(let i=0;i<5;i++)box(x,.372+i*.548,z,1.287,.062,1.064,s2,M);
  for(const s of sides)for(let i=0;i<4;i++){const b=.376+.548*i,j=i%2?-1:1;beam([x+s*.638,b,z+.49*j],[x+s*.638,b+.547,z-.49*j],.036,"#beaf94",M);}
  block(x,z,1.302,1.066);k.contact(x,z,2.691,1.875,.133);
  for(let i=0;i<8;i++)box(x-.286+i%3*.296,.443+Math.floor(i/3)*.09,z+i%2*.012,.241,.077,.816,"#8c705f");
  for(let i=0;i<3;i++){ring(x+.347-i*.369,1.671,z,.113,.307,["#9e7562","#d7b364","#e6e1d0"][i],P,9,.149);boxes(k,[[x-.159,.995+i*.081,z,.749,.077,.693,i%2?"#7c7770":"#9a9381"],[x-.432,.446+i*.062,z-.402,.272,.062,.118,"#78726b"]]);}
  for(let i=0;i<4;i++)box(x+(i-1.5)*.273,2.229,z,.254,.346,.675,i%2?"#827d74":"#8b8e7d");box(x+.025,2.73,z,.78,.241,.626,"#64675f");
 }
 for(const x of [8.014,8.324,8.634])box(x,.214,9.843,.128,.153,.79,"#907345");
 for(let i=0;i<4;i++)boxes(k,[[8.325,.305,9.556+i*.189,.89,.045,.176,"#ba9663"],[12.801,.455,7.199+i*1.034,1.635,.641,.124,"#afa896",S]]);
 boxes(k,[[8.287,.398,9.822,.648,.143,.449,"#bfb090",P,"scene",-.148],[8.287,.481,9.822,.193,.021,.384,"#567561",P,"scene",-.148],[12.033,.248,8.764,.138,.282,3.296,"#b1a895",S],[12.823,.428,9.83,1.39,.611,.782,"#7d7973",S],[12.331,.469,10.975,1.703,.676,1.062,"#9c988e",S],[4.059,1.035,11.241,1.96,.122,.764,"#a5aaa3",M],[4.057,.875,11.279,.706,.201,.499,"#929b91",M],[4.04,.552,11.311,.056,.784,.06,"#d5dcd2"],[3.88,1.242,11.538,.043,.346,.047,st,M],[3.88,1.412,11.451,.043,.047,.207,st,M]]);
 for(const r of [[8.317,9.852,.911,.825],[12.806,8.729,1.68,3.35],[12.331,10.99,1.731,1.064],[3.245,5.803,1.847,.63],[4.062,11.243,1.997,.774],[5.9,11.187,1.226,.425]])block(...r);
 for(let i=0;i<5;i++)for(let j=0;j<3;j++)box(12.346+i%3*.288,.181+j*.117,7.451+Math.floor(i/3)*.28,.245,.109,.227,["#8f5641","#a65943","#aa7e64"][(i*17+j*5)%7%3]);
 for(let i=0;i<6;i++)beam([12.179,.189,8.518+i*.108],[13.438,.965,8.502+i*.108],.063,i%2?"#aa865f":"#a07752",P,"scene",.089);
 const wx=11.826,wz=6.288,lip=(u,v)=>[wx+.511*u,.754,wz+.343*v],low=(u,v)=>[wx+.32208*u,.43,wz+.218428*v],wp=(i,r,d)=>[wx+.562+Math.cos(i*tau/14)*r,.312+Math.sin(i*tau/14)*r,wz+d];
 for(const s of sides){
  for(const p of [[lip(s,-1),lip(s,1),low(s,1),low(s,-1)],[lip(-1,s),lip(1,s),low(1,s),low(-1,s)]]){k.face(p,"#929789");k.face(p.reverse(),"#79796e");}
  beam(lip(-1,s),lip(1,s),.024,"#929789",M);beam([wx-.904,.612,wz+.168*s],[wx+.563,.327,wz+.135*s],.033,"#72786d",M);beam([wx-.333,.533,wz+.167*s],[wx-.274,.136,wz+.211*s],.026,"#929789",M);beam([wx-.274,.136,wz+.211*s],[wx+.026,.451,wz+.169*s],.026,"#929789",M);
 }
 plane("U",wx,.441,wz,.651,.44,"#9b998a");
 for(let i=0;i<14;i++){for(const v of sides){const f=[wp(i,.18,v*.045),wp(i+1,.18,v*.045),wp(i+1,.098,v*.045),wp(i,.098,v*.045)];k.face(v>0?f:f.reverse(),"#383833");k.face([wp(i,.098,v*.043),wp(i+1,.098,v*.043),[wx+.562,.312,wz+v*.043]],st,"leaf");}k.face([wp(i,.178,-.045),wp(i+1,.178,-.045),wp(i+1,.178,.045),wp(i,.178,.045)],"#383833");}
 k.contact(wx,wz,2.049,1.206,.133);block(wx-.073,wz,1.683,.686);brd(k,11.642,1.826,5.232,2.923,1.164);
 for(const x of [3.408,4.984]){box(x,1.421,5.266,1.429,1.179,.077,"#8c8273",S);for(const s of sides)box(x+s*.678,1.059,5.31,.069,1.923,.081,"#8f6d4d");}
 sign("S",4.194,2.569,5.256,1.181,.308,"UTAMAKAN KESELAMATAN","#f4f7df","#28734e",g=>{g.font="bold 39px Arial";g.fillText("SAFETY        FIRST",256,40,484);g.fillRect(235,30,54,15);g.fillRect(254,11,16,52);g.font="bold 29px Arial";g.fillText("UTAMAKAN KESELAMATAN",256,92,479);});
 for(let i=0;i<3;i++){const x=2.63+i*.615;ring(x,.363,5.794,.229,.454,"#3e403e",P,12,.279);ring(x,.582,5.794,.285,.049,"#2f3533",P,12);box(x,.624,5.794,.218,.039,.077,"#292c2e");}
 plane("U",4.072,1.098,11.241,.621,.391,"#66766e");for(const x of [3.266,4.879])for(const z of [10.964,11.555])box(x,.594,z,.037,.883,.033,st,M);
 for(const x of [5.498,5.922,6.319])ring(x,.333,11.187,.15,.421,x<5.78?"#d7bc55":"#d5dbcf",P,10,.19);
}
function classroom(k,srv){
 const stool=(x,z)=>k.repeated("Circular timber lab stool",({box,ring,beam})=>{ring(0,.583,0,.176,.046,"#c4975b",P,12);ring(0,.305,0,.036,.518,"#2f3033",P,6);for(let i=0;i<4;i++){const dx=Math.cos(i*tau/4),dz=Math.sin(i*tau/4);beam([0,.179,0],[.21*dx,.016,.21*dz],.027,"#333333");box(.21*dx,.018,.21*dz,.044,.044,.044,"#2d3030");}for(let i=0;i<8;i++){const p=a=>[Math.cos(a)*.143,.169,Math.sin(a)*.143];beam(p(i*tau/8),p((i+1)*tau/8),.011,"#292e2f");}},x,.126,z);
 for(const [x,z,kd] of [[4.879,10.597,srv?3:2],[10.817,10.597,srv?4:1],[11.581,6.553],[4.646,6.41]]){
  boxes(k,[[x,1.038,z,2.515,.079,.979,"#e4dccd",W],[x,.424,z,2.321,.052,.875,"#c69e71"]]);
  for(const u of sides){stool(x+u*.712,z-.666);for(const v of sides)k.box(x+u*1.155,.571,z+v*.418,.054,.861,.064,"#33373a");}
  k.contact(x,z,3.911,2.574,.133);k.block(x,z-.169,2.561,1.511);
  if(kd===1){boxes(k,[[x,1.139,z,1.943,.107,.391,st,M],[x,1.328,z,1.897,.036,.048,"#b26043"],[x,1.834,z,1.897,.036,.048,"#b26043"],[x,2.059,z,1.955,.061,.057,st,M]]);for(const s of sides)k.box(x+s*.931,1.59,z,.052,.953,.064,st,M);for(let j=0;j<5;j++)k.beam([x-.913+j*.365,j%2?1.834:1.328,z],[x-.913+(j+1)*.365,j%2?1.328:1.834,z],.025,"#e2ded4",M);}
  else if(kd===2){boxes(k,[[x,1.148,z,1.734,.125,.376,st,M],[x,1.882,z,1.688,.043,.041,"#a44e4b"]]);for(const dx of [-.76,.026,.781])k.box(x+dx,1.529,z,.055,.761,.053,st,M);for(let j=0;j<11;j++){const a=j/11,p=t=>[x-.74+t*1.517,1.712-1.076*t*(1-t),z];k.beam(p(a),p(a+1/11),.013,"#6f7775",M);k.box(x-.739+1.517*a,mid(1.887,p(a)[1]),z,.012,1.883-p(a)[1],.012,"#647172");}}
  else if(kd===3){k.box(x,1.461,z,1.263,.777,.17,"#7d817d",M);planes(k,[["N",x,1.464,z-.092,1.18,.681,"#9ba8a4"],["N",x-.291,1.62,z-.101,.393,.227,"#e4ddc5"]]);for(let j=0;j<3;j++)k.box(x-.362+j*.14,1.345,z-.144,.091,.084,.107,"#ebede9");boxes(k,[[x+.109,1.286,z-.156,.211,.282,.158,"#637373",M],[x+.397,1.286,z-.156,.211,.282,.158,"#637373",M],[x+.103,1.671,z-.113,.137,.139,.091,"#af413b"],[x+.404,1.671,z-.113,.137,.139,.091,"#af413b"]]);}
  else if(kd===4){for(let i=0;i<3;i++){const z1=z+(i-1)*.224;for(const s of sides)k.box(x+.514*s,1.515,z1,.047,.827,.043,st,M);k.box(x,1.918,z1,1.072,.032,.046,st,M);}k.box(x,1.161,z,1.134,.184,.58,gr,M);}
 }
 brd(k,4.729,1.861,5.264,2.762,1.204);brd(k,11.316,1.868,5.264,2.984,1.209);
 for(const z of [6.352,10.697]){k.box(13.24,1.244,z,.763,2.212,1.342,"#b5b2a3");k.plane("W",12.849,1.467,z,.53,.918,"#706f63");for(const s of sides){k.plane("W",12.851,1.466,z+s*.308,.56,1.655,"#44514c",M,"scene",[.42,.49,1.56,1.18]);k.box(12.837,1.337,z+s*.041,.026,.175,.021,"#dbdace",M);}for(const y of [.951,1.424,1.961])k.box(12.83,y,z,.024,.019,1.161,"#919789");k.block(13.24,z,.764,1.342);}
 if(srv){k.beam([7.812,3.385,8.477],[7.812,2.968,8.477],.031,"#aaa9a6");k.box(7.812,2.966,8.477,.343,.143,.262,"#c9cbc1");k.plane("N",7.944,2.974,8.34,.057,.053,"#65726e");}
}
const handrail=(k,x,z,w,y)=>boxes(k,[[x,y+.496,z,w,.906,.153,br,B],[x,y+.982,z,w+.044,.061,.229,lm],[x,y+.104,z,w,.129,.186,"#ae8e77"]]);
function closedBay(k,s,t,w){
 const a=t>0?"N":"S",b=t>0?"S":"N",len=w-1.86,x=s*mid(w,1.86),x0=s*4.068;
 k.solid(x,1.712,t*8.573,len,3.414,6.78,lm,S);planes(k,[[b,x,1.676,t*11.971,len,3.334,br,B],[s>0?"E":"W",s*(w+6e-3),1.676,t*8.572,6.78,3.395,br,B],[a,x0,1.34,t*4.963,1.338,2.155,"#736550"]]);
 for(let i=0;i<3;i++){const u=s*(2.05+len*(i+.5)/3);planes(k,[[a,u,2.264,t*5.166,3.117,.482,dk,M,"scene",[.43,.51,1.52,1.13]],[b,u,1.881,t*11.985,2.579,1.129,"#4d645f",M,"scene",[.48,.71,1.19,1.45]]]);for(const j of [-1,0,1])boxes(k,[[u+j*.798,2.264,t*5.137,.028,.489,.024,rf],[u+j*.638,1.88,t*12.01,.036,1.122,.049,cl]]);boxes(k,[[u,2.659,t*5.029,3.258,.057,.421,lm],[u,1.304,t*12.075,2.809,.138,.254,lm,S]]);}
 boxes(k,[[x0,1.27,t*5.041,1.523,2.35,.138,"#5b5443"],[x0,1.292,t*4.932,.041,2.231,.039,"#554c42"]]);
 for(const j of sides){k.plane(a,x0+j*.346,1.931,t*4.958,.544,.566,dk,M);k.box(x0+j*.064,1.186,t*4.915,.044,.177,.067,rf,M);}
 k.block(x0,t*5.034,1.581,.199);notices(k,a,s*7.349,1.418,t*5.154,2.181,1.039,"TAR UMT");
}
function galleries(k,t,w,ltr,bim=null){
 const {plane,box,solid,block}=k,inr=t>0?"N":"S",otr=t>0?"S":"N";
 for(const y of [3.469,6.623,9.781])boxes(k,[[0,y,t*7.544,2*w+.36,.203,9.451,rf,S],[0,y+4e-3,t*2.831,2*w+.391,.246,.148,"#e5ded0"],[0,y-7e-3,t*12.268,2*w+.377,.249,.129,lt]]);
 boxes(k,[[0,10.018,t*7.542,2*w+.61,.38,9.673,lm,S],[0,10.253,t*WING_ROOF.z,2*w+WING_ROOF.overhang,.104,WING_ROOF.depth,"#babbb4",M],[0,10.364,t*7.559,2*w-.217,.109,9.118,"#acab9f"],[0,3.261,t*11.823,3.971,.343,.553,"#d8d7cd"],[0,3.041,t*11.921,2.841,.52,.188,"#374946"]]);
 solarEave(teachingPanel(k),2*w-.96,WING_ROOF.z+WING_ROOF.depth/2,10.4185,t,k.lite);
 for(const x of [-(w-.524),-9.303,-5.616,-2.357,2.357,5.616,9.303,w-.524]){solid(x,4.978,t*3.164,.226,9.691,.251,lt,S);box(x,.337,t*3.164,.279,.476,.306,"#b9b7ae");k.contact(x,t*3.164,1.302,1.26,.121);}
 for(const lv of [0,1]){
  const y=3.569+3.154*lv,op=!!bim&&lv===0,pt=(2*w-.87)/8;if(!op)box(0,y+1.473,t*8.621,2*w,2.944,6.687,"#d9dfd3",S);
  plane(otr,0,y+1.468,t*11.981,2*w,2.956,br,B);op?bim.splitRail(handrail,w-.473,y):handrail(k,0,t*3.072,w*2-.946,y);
  for(const s of sides){const sd=s>0?"E":"W";plane(sd,s*(w+7e-3),y+1.466,t*8.625,6.694,2.945,br,B);boxes(k,[[s*(w-.547),y+.497,t*4.176,.184,.897,2.151,br,B],[s*(w-.547),y+.973,t*4.174,.233,.066,2.176,lm]]);for(let j=0;j<2;j++){const z=t*(6.582+j*3.461);plane(sd,s*(w+.036),y+1.638,z,2.062,1.204,"#455452",M,"scene",[.59,.62,1.33,1.53]);boxes(k,[[s*(w+.222),y+2.348,z,.629,.097,2.568,wh,S],[s*(w+.066),y+1.655,z,.036,1.232,.071,"#c4c6bc"],[s*(w+.118),y+1.014,z,.269,.086,2.221,"#e4dbd1"]]);}}
  for(let j=0;j<8;j++){const x=pt*(j-3.5),ik=j%3===1?"#425852":j%4?"#425354":"#546967";if(!op){plane(inr,x,y+1.661,t*5.254,pt-.164,1.415,ik,M,"scene",[.41,.56,1.38,1.14]);for(const u of [-.31,0,.31])box(x+pt*u,y+1.657,t*5.221,.034,1.423,.042,sh);boxes(k,[[x,y+1.916,t*5.229,pt-.166,.044,.023,"#c4c6bc"],[x,y+2.515,t*5.075,pt-.141,.067,.333,"#e8e6da"]]);}plane(otr,x,y+1.652,t*12.007,pt-.514,1.286,ik,M,"scene",[.412,.63,1.44,1.79]);boxes(k,[[x,y+1.621,t*12.022,.068,1.263,.061,lt],[x,y+2.435,t*12.236,pt-.27,.097,.646,lm],[x,y+.934,t*12.039,pt-.257,.096,.267,rf]]);}
 }
 for(const s of sides){const x=s*(w-.317);boxes(k,[[x+.099*s,5.018,t*11.736,.591,9.894,.665,"#f1dfd1",B],[x-.54*s,4.914,t*12.285,.079,9.719,.083,"#989e9c"],[s*10.71,2.561,t*4.729,.066,.477,.042,"#64706b"],[s*11.723,2.338,t*4.732,2.076,.044,.036,"#a2a49d"]]);for(const y of [1.068,3.356,6.523,9.593])box(x-.54*s,y,t*12.289,.141,.068,.145,"#797d7a");for(const y of [3.867,6.983])aircon(k,s*7.66,y,t*12.341,t,1.01);aircon(k,s*10.71,2.848,t*4.792,-t,.842);ceilingLamp(k,s*7.794,3.289,t*4.016,1.044,.362);}
 for(const i of [-12.77,-5.119,2.811,7.972])if(Math.abs(i)<w-1)vine(k,i,6.61,t*2.771,1.4+k.rand()*2.565,inr);
 k.sign(otr,0,3.023,t*12.025,2.424,.378,"BLOCK "+ltr,"#f9f8ed",null);for(const x of [-1.714,1.714]){box(x,1.527,t*11.868,.153,2.993,.403,wh,S);block(x,t*11.868,.158,.411);}
}
function bridge(k,w,ltr){
 k.box(0,.051,0,2*w,.132,6.04,"#c4beb3",S);planes(k,[["U",0,.119,0,2*w,6.033,"#d0c9b6",T],["U",0,.12,0,2*w,2.803,"#e4dfd3",T]]);
 for(const t of sides){
  k.box(0,.052,t*8.376,2*w,.127,10.806,"#bbb3aa",S);planes(k,[["U",0,.119,t*8.376,2*w,10.754,"#d2cbbd",T],["U",0,.121,t*7.149,3.564,12.822,"#dbd4c4",T]]);
  for(const y of [3.46,6.63,9.798])boxes(k,[[0,y,t*BRIDGE_SLAB.z,BRIDGE_SLAB.width,.312,BRIDGE_SLAB.halfDepth,wh,S],[t*4.101,y+.062,0,.246,.427,5.872,rf]]);
  for(const x of [-3.663,3.663])boxes(k,[[x,6.529,t*2.37,.19,6.395,.236,wh],[x,6.519,t*.99,.152,6.386,.218,wh]]);
  for(const y of [3.673,6.821])boxes(k,[[t*3.813,y+.512,0,.197,.952,5.651,br,B],[t*3.817,y+1.017,0,.249,.073,5.673,lm]]);
  k.box(t*4.201,3.506,0,.124,.491,3.211,"#304f4b");k.sign(t>0?"E":"W",t*4.271,3.519,0,2.569,.402,"BLOCK "+ltr,"#fbf9f1",null);ceilingLamp(k,t*2.573,3.233,.116,.633,.523);
 }
 for(const [a,b,c] of [[-1,-1,"#9f5452"],[1,1,"#697e4f"]])stoneTable({...k,repeated:(key,fn,x2,y,z2,...r)=>k.repeated(key,fn,x2,y+.055,z2,...r),contact:(x2,z2,w2,d)=>k.contact(x2,z2,w2,d,.179)},(w-2.71)*a,3.257*b,c);
 for(const s of sides){const x=(w-2.8)*s,z=-3.209*s;k.solid(x,.324,z,1.94,.436,.796,bs,S);k.plane("U",x,.544,z,1.815,.681,"#6b513c");for(const dx of [-.546,0,.546])grove(k,x+dx,.552,z,.506,"scene",1.156);k.contact(x,z,2.861,1.898,.123);fallen(k,x,.13,z*.592,1.353,8);}
}
function installTeachingWings(...args){return buildNow(installTeachingWingsStages(...args));}
export function* installTeachingWingsStages(kit,map,api){
 let zones;
 for(const {letter,diagram,halfWidth:w} of TEACHING_WING_SITES){
  const k=kit.district(`Block ${letter} \xB7 Teaching court`,map(...diagram),letter==="C"?616035:616048);
  const bim=letter==="D"&&api?.d108===true&&typeof api.support==="function"?d108Bay(kit,k,api):null;
  bridge(bim?.lower??k,w,letter);yield;
  for(const t of sides){const up=t>0?bim:null;galleries(k,t,w,letter,up);for(const s of sides)if(letter==="D"||s===-1&&t===-1)closedBay(up?.lower??k,s,t,w);yield;}
  if(letter==="C")for(const [rm,sx,sz] of [["C002",1,-1],["C004",-1,1],["C005",1,1]]){const u=local(k,sx,sz);labShell(u,rm);rm==="C002"?workshopLab(u):classroom(u,rm==="C005");yield;}
  if(bim)bim.build();yield;
  k.finish();yield;zones=bim?.zones??[];
 }
 return zones;
}
export{installTeachingWings};
