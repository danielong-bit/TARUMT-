import {buildNow} from "../build-stages.mjs";
import {solarBay,teachingPanel} from "../solar-bay.mjs";
import {A,B,C,L,M,P,R,S,T,W,boxes,mid,planes,sides} from "./bay-kit.mjs";
import {DTAR_LIFT,DTAR_PLANTER,dtarLevels,makeDtarSteps,makeDtarSideApron,dtarPlanterContact,dtarLeafKit} from "./dtar-porch.mjs";
import {chair,ceilingLamp,grove,vine,fallen} from "./fixtures.mjs";
const cr="#eee6d2",pl="#f1e9dc",cl="#f8e6dd",wh="#ffffff",ch="#29262b",st="#95968a",dtar="DEWAN TUNKU ABDUL RAHMAN",gl="#c4ad82",gd="#c79648",iv="#ebd69e",rf=.135,pf=.126,bay=3.2;
function chromeTitle(g){
 g.font="bold 95px Arial, sans-serif";const r=477/Math.max(1,g.measureText(dtar).width);g.scale(r,1);const a=g.createLinearGradient(0,21,0,108);
 for(const [c,n] of [["#f6eddf",0],["#e1dbcb",.377],["#fffdf4",.493],["#9a907e",.558],["#f8f2e3",.844],["#cfc6ae",1]])a.addColorStop(n,c);g.fillStyle=a;g.fillText(dtar,256/r,67);
}
function rearDrop(k){
 const n=k.lite?28:52,m=k.lite?5:8,dz=19.33/n,dy=5.713/m,pt=(j,u)=>[14.169+(j%2?.022:-.036),1.083+u*dy,-9.665+j*dz];
 const lit=(j,u)=>{const [,y,z]=pt(j,u),h=(y-1.083)/5.713;let sp=.29+.17*h+.59*Math.exp(-h*10);for(const x of [-6,-2,2,6]){const q=(z-x)/(1.98-1.477*h);sp+=(.26+.938*h)*Math.exp(-q*q);}return sp*(.958+.039*Math.cos(j*.984)+.082*(j%2));};
 k.box(14.291,3.986,0,.112,5.818,19.98,"#2e2b2e");
 for(let j=0;j<n;j++)for(let u=0;u<m;u++)k.face([pt(j,u),pt(j+1,u),pt(j+1,u+1),pt(j,u+1)],"#514f55",C,"scene",[lit(j,u),lit(j+1,u),lit(j+1,u+1),lit(j,u+1)],[j*.231,u*.619,(j+1)*.231,(u+1)*.619]);
 k.box(12.417,6.181,0,3.776,.217,18.63,"#373139");
 for(const z of [-6,-2,2,6]){k.ring(13.217,6.019,z,.135,.187,"#2c2827",P,8,.165);k.ring(13.217,5.919,z,.109,.024,"#edd0a2",L,8,.099,R);}
}
function portico(k,gp=false){
 const {box,solid,block,plane,sign,ring,contact}=k,[ln,fs]=dtarLevels(),pF=gp?ln.height:.09,bF=gp?fs.height-.01:.074,dn=gp?DTAR_LIFT:0;
 if(gp)makeDtarSteps(k);else{box(-16.37,.049,0,7.48,.15,25.87,"#b9b1a4",S);plane("U",-16.37,pf,0,7.48,25.87,"#d1c8b9",T);}
 for(const s of sides){
  if(!gp)for(const dz of [2.11,4.16,8.65])plane("U",-16.61,pf+2e-3,s*dz,6.97,.31,"#b98976",T);
  const z=DTAR_PLANTER.z*s;solid(-14.25,4.45,z,2.41,8.83,4.35,cl,B);
  for(const dz of [-2.08,0,2.08])box(-15.492,4.51,z+dz,.24,8.92,.31,pl,S);for(const h of [.26,4.27,8.63])box(-15.525,h,z,.25,.42,4.52,cr,S);
  boxes(k,[[-14.23,8.87,z,2.96,.21,4.79,cr,S],[-14.23,8.98,z,3.02,.057,4.83,"#b5aba0",M],[-14.7,4.27,s*12.93,1.86,.41,.23,cr],[-17.31,.77,z,.058,.053,3.57,st,M],[-17.31,1.09,z,.058,.053,3.57,st,M]]);
  solid(-16.39,mid(.604,bF),z,1.22,.604-bF,3.07,"#a49480",S);plane("U",-16.39,.609,z,1.11,2.95,"#48392e");
  for(let n=-1;n<=1;n++)grove(k,-16.39,.6,z+n*.94,.69,"scene",1.39);
  for(const d of sides)box(-17.31,mid(1.09,pF),z+d*DTAR_PLANTER.postOffset,.058,1.09-pF,.06,st,M);
  block(-17.31,z,.059,3.55);gp?dtarPlanterContact(k,z):contact(-16.65,z,2.5,4.9,pf+6e-3);
 }
 boxes(k,[[-15.42,6.85,0,.25,3.46,17.4,pl,S],[-15.57,6.98,0,.081,1.54,17.13,"#283032",M],[-15.49,8.56,0,.66,.39,17.95,cr,S],[-15.55,8.81,0,.83,.093,17.96,"#b4b0a3",M],[-14.32,5.88,0,2.83,.33,17.8,cr],[-16.68,6.62,0,.092,.154,11.99,"#884637"],[-16.07,5.02,0,6.33,.35,16.96,"#ded8c9",S],[-19.1,5.38,0,.47,.787,17.35,cr,S],[-19.21,5.02,0,.56,.124,17.52,cr,S],[-19.21,5.749,0,.65,.117,17.68,cr,S],[-19.26,5.87,0,.77,.144,17.94,cr,S]]);
 for(let i=-16;i<=16;i++)box(-15.631,6.98,i*.52,.048,1.56,.05,"#ddd7ca",M);for(const y of [6.29,7.35,7.72])box(-15.633,y,0,.063,.046,17.19,pl);
 k.oriented(-16.04,6.95,0,[1.27,.55,0],[-.035,.079,0],[0,0,11.94],"#9a4f3c",M);
 for(const z of [-8.07,-2.69,2.69,8.07]){
  ring(-18.78,2.5-dn*.5,z,.237,4.82+dn,pl,P,k.lite?10:18,.225);block(-18.78,z,.53,.53);box(-18.78,.225-dn,z,.58,.247,.58,gp?"#4d6776":cr,S);
  for(let i=0;i<3;i++)box(-18.78,4.56+i*.132,z,.54+i*.15,.14,.54+i*.15,cr);box(-16.03,4.835,z,6.32,.271,.335,"#d3ccb9");contact(-18.78,z,1.28,1.36,.132-dn);
 }
 for(const s of sides)boxes(k,[[-16.22,5.37,8.59*s,5.86,.75,.21,cr],[-16.22,5.798,8.65*s,6.19,.12,.29,cr]]);
 sign("W",-19.348,5.395,0,9.37,.759,dtar,"#273955",null,"heading");for(const z of [-5.45,0,5.45])ceilingLamp(k,-16.74,4.78,z,.34,.34);
}
function threshold(k){
 const {box,solid,block,plane,sign}=k;solid(-12.98,4.32,0,.36,8.61,4.02,pl,S);
 for(const s of sides){
  const c=s*bay;solid(-12.98,4.32,s*8.625,.36,8.61,8.47,pl,S);box(-12.98,5.64,c,.36,5.991,2.38,pl,S);
  for(const ds of sides){
   const z=c+ds*1.095;boxes(k,[[-13.42,1.417,z,1.079,2.565,.082,"#754536"],[-12.99,1.414,c+ds*1.17,.44,2.59,.124,"#69382a"],[-13.747,1.27,z-ds*.122,.071,.285,.042,"#c4a472",M]]);block(-13.42,z,1.079,.095);
   for(const i of sides)for(let j=0;j<4;j++)boxes(k,[[-13.42+i*.227,.49+j*.61,z-ds*.057,.382,.473,.044,"#905a43"],[-13.42+i*.227,.49+j*.61,z-ds*.081,.315,.399,.018,"#79402b"]]);
  }
  box(-12.99,2.755,c,.445,.122,2.46,"#734532");
  for(const w of [.77,.32])for(const u of sides)planes(k,[["W",-13.176,3.29+u*w*.5,c,w,.023,"#9f9381"],["W",-13.176,3.29,c+u*w*.5,.023,w,"#9f9381"]]);
  plane("W",-13.187,2.63,s*6.46,3.49,2.86,"#eee2ce",B);for(const z of [1.516,8.23])k.ring(-13.211,2.63,s*z,.149,5.08,cr,P,12);
  sign("E",-12.78,3.12,c,1.04,.32,"KELUAR","#f6f7dd","#247344");
 }
 plane("W",-13.17,2.62,0,2.756,2.84,"#f4e8da",B);
 boxes(k,[[-13.201,2.19,0,.054,1.001,1.32,"#69583e",M],[-13.235,2.19,0,.035,.965,1.26,"#ccbd99",M],[-13.178,4.99,0,.019,.674,16.53,"#5d5047"]]);
 sign("W",-13.256,2.19,0,1.195,.881,"DTAR \xB7 commemorative plaque","#463823",null,g=>{g.font="bold 16px Arial";g.fillText("TUNKU ABDUL RAHMAN",256,26,482);g.font="13px Arial";g.fillText("PUTRA AL-HAJ",256,45,354);for(let n=0;n<6;n++)g.fillRect(84,61+n*9,n===5?200:345-n%2*18,1.42);});
 for(const y of [.86,1.1,4.15])box(-13.174,y,0,.026,.029,3.35,"#a59787");for(const y of [4.677,5,5.298])box(-13.209,y,0,.035,.043,16.58,cr);for(let i=-16;i<=16;i++)box(-13.204,4.98,i*.5,.036,.631,.034,cr);
}
function returnWall(k){
 const {plane,face,box}=k;
 for(const [z,w] of [[0,3.826],[-8.53,8.012],[8.53,8.012]]){
  plane("E",-12.794,1.352,z,w,2.41,"#cbaa93",W);for(const y of [.23,.664,2.035,2.471])plane("E",-12.789,y,z,w,.104,"#76432e");
  for(const dz of w>4?[-1.99,1.99]:[0])for(const [x,d,ink] of [[-12.786,.868,"#6e3b27"],[-12.781,.748,"#efba86"]])k.placard(x,1.351,z+dz,[0,d,-d],[0,d,d],ink,W);
 }
 const low=3.445,rise=1.1975,pitch=25.14/18;plane("E",-12.787,5.84,0,25.14,4.79,"#b9a580");box(-12.742,3.388,0,.156,.116,25.14,"#c6ac74");
 const cf=[[3,4,9,10,16,21,25,26,31],[8,9,18,24,30],[5,14,19,28],[1,2,6,7,12,13,17,23,24,29,30,34]],oc=[[1,7,8,12,18,19,23,24,27,32],[4,5,12,20,27,28],[7,8,15,20,23,29],[5,9,10,14,15,20,22,26,31,32]];
 for(let r=0;r<4;r++)for(let i=0;i<35;i++){
  const dk=cf[r].includes(i),ac=oc[r].includes(i),b=(r+i)%2,y=low+r*rise,z=12.57-i*pitch/2,x=-12.773+(dk||ac?.023:0),p0=[x,y+b*rise,z-.011],p1=[x,y+b*rise,z-pitch+.011],p2=[x,y+(1-b)*rise,z-pitch/2],sh=.98+(i*11+r*3)%7*.012;
  face(b?[p1,p0,p2]:[p0,p1,p2],dk?"#5e4336":ac?"#d4a353":"#f5e3b0",C,"scene",[sh*.96,sh,sh*1.035],[i*.3,r*.41,i*.3+.55,r*.41+.69]);
 }
 box(-12.58,5.735,0,.34,2.716,4.72,"#262429");plane("E",-12.402,5.735,0,4.604,2.607,"#53616a",M,"scene",[.59,.71,1.22,.92]);
 for(const s of sides){
  const c=s*6.11,sec=k.lite?16:32,arc=(i,h)=>[-12.79+2.32*Math.sin(i/sec*Math.PI/2),h,s*(12.632-4.094*Math.cos(i/sec*Math.PI/2))],cor=h=>[-12.79,h,s*12.632];
  box(-12.693,5.73,c,.167,1.232,4.102,"#71442a");plane("E",-12.719,5.873,s*10.535,3.876,1.852,"#623421",W);
  for(const j of [-1,0,1])planes(k,[["E",-12.598,5.737,c+j*1.341,1.281,1.108,"#353638",M,"scene",[.49,.65,1.43,.81]],["E",-12.591,5.573,c+j*1.341,1.281,.033,"#3f3429"]]);
  for(let j=0;j<5;j++)plane("E",-12.71,5.244+.286*j,s*10.535,3.85,.029,"#402016");
  for(let j=0;j<sec;j++){const p=arc(j,3.62),q=arc(j+1,3.62),r=arc(j,5.128),u=arc(j+1,5.128),v=.28*j,li=1.05+.14*Math.sin(2.7*j);face(s>0?[p,r,u,q]:[q,u,r,p],"#ffc496",W,"scene",[.8*li,1.17*li,li,.76*li],[0,v,.75,v+.31]);face(s>0?[cor(3.62),p,q]:[cor(3.62),q,p],"#977662");face(s>0?[cor(5.128),u,r]:[cor(5.128),r,u],"#633b27");}
 }
}
function acousticWall(k,s){
 const {face,plane,box}=k,dir=s===1?"N":"S",pale=["#ead69d","#eedca9","#ebd49f","#eddbab","#e8d69f","#e6d2a4"];
 plane(dir,0,5.48,s*12.623,25.86,5.433,iv);
 for(let i=0;i<20;i++)for(let j=0;j<4;j++){
  const a=-13.12+1.31*i+j%2*.655,y=2.86+1.305*j,d=j%2?-1:1,cell=i+(s>0?0:3);
  for(let m=0;m<2;m++){
   const q=a+m*.655-(d<0?1.31*m:0),bs=y+m*1.305,hi=y+(1-m)*1.305,tm=(cell*5+j*13+Math.floor(cell/4)*7)%29,pk=tm<7?tm:(tm+13*m+5*Math.round(Math.sin((cell+j)*.9))+29)%29;
   const col=pk<4?"#5c4440":pk<8?"#d2a75d":pale[(cell*7+j*11+m*5)%6],z=s*(12.609-(pk<8?.053:.01)),a0=[q+.01,bs+7e-3*(1-2*m),z],a1=[q+1.3,bs+7e-3*(1-2*m),z],a2=[q+.655,hi-.01*(1-2*m),z];
   if(Math.min(a0[0],a1[0],a2[0])<-13.04||Math.max(a0[0],a1[0],a2[0])>12.88)continue;
   const glw=.934+.068*Math.cos((i-.1)*1.314+j*.562)+j*.031;
   face(m===0===(s>0)?[a0,a2,a1]:[a0,a1,a2],col,C,"scene",[glw*.943,glw*1.048,glw*.972],[i*.384,j*.517,i*.384+.618,j*.517+.618]);
   if(pk<8)face([a0,a1,[a1[0],a1[1],s*12.622],[a0[0],a0[1],s*12.622]],"#9a784b");
  }
 }
 box(0,2.7,s*12.563,26.06,.223,.116,gl,M);
 for(const [x,w] of [[-2.56,20.43],[11.42,3.42]]){plane(dir,x,1.36,s*12.619,w,2.49,"#c6ab92",W);for(const y of [.263,2.47])box(x,y,s*12.594,w,.079,.091,"#734432");}
 for(let i=-12;i<=6;i+=2){box(i,1.35,s*12.58,.055,2.21,.077,"#613b2b");if(i%4)for(const t of sides)for(const u of sides)k.beam([i+.82*t,1.356,s*12.526],[i,1.356+.72*u,s*12.526],.064,"#9f6643");}
 k.sign(dir,8.63,2.71,s*12.488,1.028,.317,"KELUAR","#eaffdf","#207439");
 for(const d of sides){boxes(k,[[8.63+d*1.01,1.32,s*12.76,.113,2.48,.435,"#704337"],[8.63+d*1.035,1.32,s*13.31,.075,2.43,.865,"#6c392a"]]);k.block(8.63+d*1.035,s*13.31,.09,.87);}
}
function envelope(k,gp=false){
 const {solid,box,plane}=k;box(1.065,.042,0,28.04,.177,25.62,"#a58b74");plane("U",1.05,rf,0,28.02,25.54,wh,W);plane("U",-1.436,.143,0,22.542,2.03,"#ad354b",C,"scene",[.92,1.035,1.12,.84]);
 for(const s of sides){
  planes(k,[["U",-1.436,.142,s*1.036,22.542,.057,"#673a39",C],["U",-1.436,.147,s*.981,22.542,.027,"#d28577",C],["U",-1.436,.148,s*.933,22.542,.011,"#ca5f63"]]);k.contact(-1.436,s*1.026,37.1943,.089,.152);
  for(const [x,w] of [[-2.685,20.57],[12.09,4.82]])solid(x,4.31,s*12.813,w,8.61,.34,"#f1e7dc",S);
  boxes(k,[[8.64,5.58,s*12.813,2.08,6.121,.34,pl],[.377,3.29,s*13.035,28.49,.241,.375,cr],[.377,8.565,s*13.035,28.49,.241,.375,cr],[8.63,3.145,s*13.528,2.76,.161,1.264,cr]],S);
  for(let i=-12;i<14;i+=4)if(i!==8){box(i,4.33,s*13.036,.392,8.65,.201,cl,B);plane(s<0?"N":"S",i+2,3.58,s*12.994,3.675,.306,"#d0b7a4");}
  gp?makeDtarSideApron(k,s):box(8.63,.058,s*13.816,3.15,.106,1.996,"#bbb5ac",S);acousticWall(k,s);
 }
 solid(14.59,4.35,0,.43,8.66,25.91,cl,B);for(const z of [-12.62,-6.31,0,6.31,12.62])box(14.84,4.3,z,.167,8.55,.32,pl,S);
 boxes(k,[[.23,8.484,0,29.84,.397,26.665,"#e3dccc",S],[.23,8.74,0,29.012,.143,25.757,"#b2a998",M]]);
 const panel=teachingPanel(k);for(const s of sides)for(const r of [-2,-1,1,2])solarBay(panel,.23+s*6.84,8.8115,Math.sign(r)*(Math.abs(r)*5-2),11.78,4.12,Math.sign(r)*.1,k.lite);
 for(const x of [-9.3,1.88,10.221]){box(x,8.2,0,1.017,.178,25.36,"#514849");for(let i=-9;i<=9;i++)box(x,8.08,i*1.226,.074,.078,.074,"#fff5d4",L,R);}
 for(const x of [-11.923,-6.416,-.337,5.418,9.266])for(const z of [-9,-4.5,0,4.5,9])ceilingLamp(k,x,8.127,z,1.42,.516);
}
function stage(k){
 const {box,plane,face,sign}=k,fr=9.888,wing=11.2435,rise=(1.082-rf)/6;k.block(12.313,0,4.85,24.967);
 for(const s of sides){
  const z=s*(1.24+wing/2),n2=k.lite?17:32;box(12.313,.599,z,4.85,.951,wing,"#965d42");
  planes(k,[["U",12.313,1.082,z,4.85,wing,wh,W],["W",fr-3e-3,.604,z,wing,.868,"#efc4b3",W],["W",fr-7e-3,.184,z,wing,.089,"#522916"],["W",fr-7e-3,1.036,z,wing,.087,"#9c5741"],["W",10.441,4.762,s*9.736,2.844,1.572,"#354149",M,"scene",[.55,.6,1.32,1.6]]]);
  for(const o of [2.254,4.103,7.216,9.065]){planes(k,[["W",fr-9e-3,.598,s*o,1.818,.516,"#451f16"],["W",fr-.014,.598,s*o,1.731,.461,"#251a16"]]);for(let j=0;j<5;j++)plane("W",fr-.021,.421+j*.089,s*o,1.723,.036,"#875947",P,"scene",[.48,.48,1,1]);}
  for(let i=0;i<n2;i++){const zz=s*(7.921+i*3.969/n2),v=zz+s*3.969/n2,x=10.704+.082*(i%2),q=10.704+.082*(1-i%2),pts=[[x,1.1,zz],[q,1.1,v],[q,5.93,v],[x,5.93,zz]];face(s>0?pts:pts.reverse(),i%3?"#c4334e":"#a62a40",C,"scene",[.54,.82,1.11,.89],[i*.24,0,(i+1)*.24,4.891]);}
  boxes(k,[[11.75,3.504,s*8.12,1.81,4.911,.122,"#791b37"],[11.75,3.504,s*11.83,1.81,4.911,.122,"#791b37"],[11.412,3.558,s*12.173,2.215,4.943,.85,"#88513b"],[10.493,4.762,s*9.736,.086,1.678,2.95,"#201e1f"],[9.75,7.17,s*7.97,.028,2.136,.029,ch]]);
  for(let j=0;j<3;j++)box(9.704,5.99-j*.287,s*7.97,.345,.258,.508,"#252525");
 }
 box(13.123,.599,0,3.23,.951,2.48,"#965d42");plane("U",13.123,1.082,0,3.23,2.48,wh,W);
 for(let i=0;i<6;i++){const ed=fr+i*.27,tp=rf+(i+1)*rise;planes(k,[["W",ed,tp-rise/2,0,2.48,rise,"#c6324c",C,"scene",[.65,.65,1.08,1.08]],["U",ed+.135,tp,0,.27,2.48,"#cf394f",C,"scene",[1.08,.76,.76,1.08]],["W",ed-3e-3,tp-.011,0,2.48,.022,"#ec7468",C]]);}
 rearDrop(k);const n=k.lite?40:86;for(let i=0;i<n;i++)plane("W",10.406,6.01,(i+.5)*24.76/n-12.38,24.76/n,.676,i%2?"#811b38":"#9b1f3b",P,"scene",[.64,.76,1,.9]);
 boxes(k,[[10.581,6.046,0,.331,.739,24.851,"#9f243d"],[10.533,7.287,0,.342,1.871,25.193,iv],[11.02,1.629,6.32,.524,1.103,.667,"#805139",W],[11.02,2.201,6.32,.661,.108,.797,"#9f6e43"],[11.23,2.547,6.25,.09,.042,.043,"#272629"]]);
 for(let i=0;i<15;i++){const z=i*1.64-12.31;face([[10.34,6.378,z],[10.34,6.378,z+1.626],[10.34,8.19,z+.814]],i%5===2?"#503731":i%3?gd:"#f2dfa7");if(i<14)face([[10.34,8.19,z+.82],[10.34,6.378,z+1.633],[10.34,8.19,z+2.453]],i%4?"#e9cf88":"#4e3630");}
 sign("W",10.288,7.259,-.034,13.42,1.01,dtar,"#33271f",null,"heading");sign("W",10.27,7.305,0,13.42,1.01,dtar,"#f4f2df",null,chromeTitle);k.beam([11.05,2.23,6.1],[11.23,2.54,6.25],.021,"#171c20");
}
function installHall(...args){return buildNow(installHallStages(...args));}
export function* installHallStages(kit,at,{gradePorch=false}={}){
 const k=kit.district("DTAR \xB7 Block T",at,40583);
 envelope(k,gradePorch);yield;
 portico(k,gradePorch);yield;
 threshold(k);returnWall(k);stage(k);yield;
 for(const s of sides)for(const lane of [0,1]){
  yield;
  const z0=s*(1.58+5.117*lane);
  for(const [x0,n] of [[-7.946,6],[1.04,5]]){const d=4.063,cz=z0+s*1.782;k.block(x0+(n-1)*.6,cz,(n-1)*1.2+.576,d);for(let i=0;i<n;i++){for(let j=0;j<7;j++)chair(k,x0+i*1.2,rf,z0+j*s*.594,0,"banquet","#88314b");k.contact(x0+i*1.2-.045,cz,.985,d*1.54,.141);}}
  k.plane("U",-.53,.138,s*6.076,19.794,.094,"#c09b6e");
 }
 for(const [x,z] of [[1.04,1.58],[3.44,-5.144],[-5.546,6.697]])boxes(k,[[x+.03,.648,z,.319,.027,.256,"#ada58d",P,A,.118],[x+.025,.666,z,.306,.019,.235,"#ded5be",P,A,.119]]);
 for(const x of [-9.3,1.88,10.221]){planes(k,[["D",x,8.087,0,1.02,25.374,"#4b4546"],["D",x,8.083,0,.012,25.364,"#8a8076"]]);for(let j=-19;j<=19;j++)k.plane("D",x,8.081,j*.637,1.04,.011,"#9a9189");}
 for(const x of [-11.831,-6.482,-.271,5.294,9.253])for(const z of [-9,-4.5,0,4.5,9])k.plane("D",x,8.196,z,2.076,.971,"#efe9db",P,"scene",[.89,.91,1.12,1.07]);
 for(const s of sides){
  k.box(10.287,1.167,s*4.931,.389,.178,6.998,"#704e37");k.plane("U",10.287,1.262,s*4.931,.374,6.92,"#56382b");
  for(let i=0;i<11;i++){const z=s*(1.865+i*.599),r=.336+.041*Math.sin(i*2.324);grove(k,10.261,1.242,z,r,"scene",i%3===0?1.67:1.18);if(i%2===0){grove(k,10.316,1.21,z+.142,r*1.493,A,1.912);vine(k,9.841,1.116,z,.728+.139*Math.cos(i*.712),"W");}}
 }
 for(const z of [-8.43,-7.98,-5.7,2.86,7.983,8.26])vine(k,-19.636,5.814,z,2.3+k.rand()*2.98,"W");
 const plK=gradePorch?dtarLeafKit(k):k;
 for(const s of sides){vine(k,9.32,7.37,12.23*s,5.996,s>0?"N":"S");for(let i=0;i<4;i++)grove(k,9.461,.154,s*(5.321+i*.498),.52+k.rand()*.3,A,.87);fallen(plK,-16.63,gradePorch?6e-3:.152,3.2*s,2.37,18);for(const x of [-11.14,7.129])fallen(k,x,.152,3.2*s,2.37,18);}
 yield;
 k.finish();
}
export{installHall};
