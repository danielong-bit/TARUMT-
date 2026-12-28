import {buildNow} from "./build-stages.mjs";
const PI=Math.PI,ivory="#efeae0",ash="#daba8e",oak="#c69263",graphite="#292b31",silver="#aeaead",black="#242429";
const gum=["#8ca1ab","#ced7d8","#bda8aa","#667882","#505157","#c9aea5"],plum=["#bb919f","#a87988","#9d737c","#d1a9ad"];
const drawBoxes=(fn,rows)=>{for(const r of rows)fn(...r);};

export function libraryInterior(...args){return buildNow(libraryInteriorStages(...args));}
export function* libraryInteriorStages(k){
 const {set,box,tube,disc,block,sign,piece,oval,pole}=k;
 const spaces={cafeSeats:0,studySeats:0,desk:0,books:0,exhibits:0},bits=items(k,spaces);
 set("fit");
 for(const s of [-1,1]){
  drawBoxes(box,[
   [s*7.19,1.891,4.203,8.66,3.589,.222,ivory,0,"plaster"],[s*2.603,1.87,4.192,.546,3.551,.065,"#cfecfa",0,"clear"],
   [s*2.324,1.87,4.223,.065,3.551,.102,silver,0,"silver"],[s*2.904,1.87,4.223,.104,3.551,.132,silver,0,"silver"],
   [s*1.432,.612,4.037,.232,1.023,1.175,"#b7babc",0,"silver"],[s*1.432,1.158,4.037,.247,.092,1.176,"#5d6e78"],
   [s*4.29,1.866,7.84,.439,3.56,.494,ash,0,"oak"],[s*4.29,.166,7.84,.474,.144,.534,"#534035"],
   [s*4.29,3.303,7.84,.598,.11,.656,"#977350",0,"oak"],[s*2.256,3.282,6.218,.525,.141,3.525,"#323135"],
   [s*2.256,3.194,6.586,.639,.027,.46,"#9d9d98"],[s*7.842,3.448,8.013,6.52,.31,.133,"#f2e5d0"],
   [s*7.842,3.565,8.111,6.52,.032,.091,"#c8bcac"]
  ]);
  drawBoxes(block,[
   [s*7.19,4.203,8.66,.222,"café partition"],[s*2.603,4.192,.656,.114,"interior glass"],
   [s*1.432,4.037,.245,1.182,"lobby pedestal"],[s*4.29,7.84,.439,.494,"wood pier"]
  ]);
  for(let j=-2;j<=2;j++)box(s*4.29+.077*j,1.923,8.092,9e-3,3.348,.011,"#997249");
  for(let j=0;j<5;j++)box(s*2.256,3.274,4.576+j*.809,.544,.156,.03,"#4b4b4e");
  for(let j=0;j<7;j++)box(s*2.256,3.173,6.408+j*.058,.578,.021,.032,"#25272a");
 }
 drawBoxes(box,[
  [0,3.373,4.203,4.661,.672,.087,"#d1e3eb",0,"clear"],[0,3.06,4.216,5.816,.107,.153,silver,0,"silver"],
  [0,3.587,6.184,8.225,.226,4.28,"#353438"],[0,2.961,7.837,2.775,.027,.047,"#7a6650"]
 ]);
 for(let j=0;j<7;j++)box(0,3.394,4.445+j*.59,8.182,.1,.097,"#1c1c1e");
 for(let j=0;j<3;j++)box(-3.4+j*3.4,3.399,6.05,.068,.192,3.813,black);
 for(const u of [-1.19,1.19])tube(u,3.147,7.856,.019,.57,"#af9159");
 sign("chill",0,2.911,7.897,2.71,.58);
 for(const [u,v,w] of [[-2.94,6.98,1.64],[2.91,6.91,1.35],[-1.05,5.77,.92],[1.18,5.26,1.14]]){
  for(const x of [u-w*.42,u+w*.42])tube(x,3.42,v,.024,.3,"#5f6169");
  box(u,3.27,v,w,.051,.05,"#aaaeb3");box(u,3.237,v,w-.05,.017,.028,"#e5eef0",0,"lamp");
 }
 for(const v of [5.48,7.723,8.57,11.21,13.32]){
  const col=v<8?graphite:ivory;box(0,3.376,v,20.27,.039,.051,col);
  for(let j=-5;j<=5;j++){const u=j*1.91;tube(u,3.308,v,.041,.12,silver);tube(u,3.184,v,.095,.17,col);disc(u,3.091,v,.08,.014,"#fff2bf","lamp");}
 }
 yield;
 cafe(k,bits,spaces);set("fit");yield;
 [[-9.15,11.94],[-6.13,11.91],[-3.1,11.61],[3.1,11.64],[6.2,11.91],[9.16,11.94],[-2.82,6.68]].forEach(([u,v],i)=>{
  bits.roundTable(u,v,.52,i*.27+.15,i);spaces.cafeSeats+=4;
 });
 drawBoxes(box,[
  [10.914,.998,7.254,.704,.082,4.06,ash,0,"oak"],[11.193,.521,7.254,.113,.918,4.059,oak,0,"oak"],
  [7.19,1.44,4.425,4.462,2.405,.209,"#b18d67",0,"oak"],[7.19,1.59,4.571,4.547,.065,.109,"#ffdc88",0,"lamp"],
  [7.19,2.604,4.517,4.578,.076,.259,"#806047",0,"oak"]
 ]);
 block(10.693,6.917,1.189,4.732,"window laptop bar and end clearance");
 block(7.19,5.497,4.917,2.152,"banquette");
 oval(7.185,.455,4.978,4.69,.42,.793,"#d4ae63");oval(7.185,.904,4.612,4.69,.868,.229,"#edbd61");
 for(let j=0;j<5;j++){
  const v=5.643+j*.783,u=5.45+.86*j,bx=5.33+j*.929;
  bits.stool(10.26,v,.743,j%2?"#edede3":"#e5e5db");
  box(11.079,1.071,v,.133,.063,.181,"#e2e0d2");box(11.005,1.087,v,.013,.019,.065,"#404b52");
  if(j%2===0){bits.pendant(10.917,v,2.38);bits.pendant(u,5.678,2.202);}
  disc(u,.831,5.669,.724,.058,"#e4c69a","oak");tube(u,.456,5.669,.073,.691,silver,"silver");disc(u,.121,5.669,.351,.038,silver,"silver");
  bits.chair(u,6.351,PI+(j-2)*.065,gum[j]);
  box(bx,.682,5.026,.917,.086,.664,"#e6b562");box(bx,.965,4.737,.92,.534,.06,"#ecc36f");
  spaces.cafeSeats+=3;
 }
 for(const u of [4.927,9.441])box(u,1.452,4.586,.068,2.402,.239,"#8a6946",0,"oak");
 bits.cup(6.212,.864,5.604);bits.book(8.088,.866,5.711,.046,"#5c7e73");bits.bookcase(4.426,4.685,.785,2.927,3,!1);
 bits.sofa(2.981,5.102,2.468,0,"#b98a9c");bits.armchair(2.01,7.431,PI-.41,"#b5999b");bits.armchair(3.291,7.32,PI+.21,"#a38490");
 block(2.814,6.036,2.42,2.67,"entrance lounge");block(2.599,7.476,2.291,1.074,"curved lounge seat backs");
 disc(2.811,.506,6.19,.81,.066,"#c28c69","oak");tube(2.811,.291,6.19,.172,.398,"#744934");
 for(const [u,v] of [[1.966,6.128],[3.681,6.157]]){disc(u,.345,v,.487,.485,"#757574");disc(u,.582,v,.481,.041,"#969393");}
 spaces.cafeSeats+=7;yield;
 levelG(k,bits,spaces);yield;
 studyTraces(k);thenAndNow(k);return spaces;
}
function items(k,spaces){
 const {lite,box,tube,disc,block,piece,oval,pole,rng,ao}=k;
 const palette=["#93804a","#7c5239","#234a68","#c9945b","#b6aaa0","#692f29","#607657","#ded3be","#2a374a","#5b7383","#a85a4c"];
 function chair(u,v,yaw,c,wood=ash){
  const cs=Math.cos(yaw),sn=Math.sin(yaw),rel=(x,z)=>[u+x*cs+z*sn,v-x*sn+z*cs];
  (lite?box:oval)(u,.55,v,.491,lite?.09:.091,lite?.461:.487,c,yaw);
  const [bu,bv]=rel(0,-.205);piece("shell",bu,.769,bv,.502,.516,.24,c,yaw);
  for(const x of [-1,1])for(const z of [-1,1]){
   const [tx,tz]=rel(x*.137,z*.125),[bx,bz]=rel(x*.224,z*.221);
   pole(tx,.519,tz,bx,.097,bz,.034,wood,"matte","box");lite||ao(bx,bz,.057,.057,.52);
  }
  ao(u,v,.527,.502,.37);
 }
 function stool(u,v,y,c){
  disc(u,y,v,.397,.073,c);
  for(const x of [-1,1])for(const z of [-1,1])pole(u+x*.107,y-.02,v+z*.107,u+x*.181,.095,v+z*.181,.042,oak);
  box(u-.137,.369,v,.036,.032,.266,"#aca688",0,"silver");ao(u,v,.5,.5,.55);
 }
 function roundTable(u,v,r,turn,i){
  disc(u,.831,v,2*r,.07,"#dec29d","oak");tube(u,.473,v,.089,.681,silver,"silver");disc(u,.128,v,.431,.049,"#a9a7a2","silver");
  for(let j=0;j<4;j++){const a=turn+j*PI*.5,t=r+.221;chair(u+Math.sin(a)*t,v+Math.cos(a)*t,PI+a+rng()*.176-.088,gum[(i+j)%6]);}
  v<4.2?block(u,2.21,1.976,3.256,"corner seating to window return"):block(u,v,1.872,1.872,"study table and chairs");
  i%3!==1&&book(u+.106,.868,v+.042,-turn);i%2===0&&cup(u-.178,.867,v-.153);
 }
 function sofa(u,v,w,yaw,c){
  const cs=Math.cos(yaw),sn=Math.sin(yaw),n=Math.round(w/.81);
  oval(u,.264,v,w-.09,.256,.694,"#443735",yaw);oval(u,.45,v,w,.363,.813,c,yaw);
  oval(u-.312*sn,.788,v-.312*cs,w,.693,.217,c,yaw);
  for(const s of [-1,1])oval(u+(w*.5-.078)*s*cs,.626,v-(w*.5-.078)*s*sn,.154,.415,.753,c,yaw);
  for(let j=0;j<n;j++){const t=(j-(n-1)*.5)*(w-.25)/n;oval(u+t*cs+.061*sn,.606,v-t*sn+.061*cs,(w-.33)/n,.119,.569,c,yaw);}
  ao(u,v,w,.871);
 }
 function armchair(u,v,yaw,c){
  const cs=Math.cos(yaw),sn=Math.sin(yaw);
  for(const x of [-1,1])for(const z of [-1,1]){const dx=x*.29*cs+z*.248*sn,dz=-x*.29*sn+z*.248*cs;pole(u+dx,.108,v+dz,u+dx*.86,.359,v+dz*.86,.05,"#4b3a2e");}
  oval(u,.443,v,.804,.308,.747,c,yaw);oval(u-.287*sn,.917,v-.287*cs,.851,.873,.22,c,yaw);
  for(const s of [-1,1]){oval(u+s*.353*cs,.633,v-s*.353*sn,.146,.517,.783,c,yaw);oval(u+s*.354*cs-.212*sn,.986,v-s*.354*sn-.212*cs,.148,.628,.296,c,yaw);}
  oval(u+.054*sn,.589,v+.054*cs,.609,.149,.599,c,yaw);ao(u,v,.867,.778,.71);
 }
 const pendant=(u,v,h)=>{tube(u,(3.423+h)*.5,v,.015,3.429-h,"#5e5d59");piece("shade",u,h,v,.281,.253,.281,ivory);disc(u,h-.114,v,.244,.026,"#ffe7a8","lamp");};
 const book=(u,y,v,a=0,col="#31576a")=>{box(u,y+.021,v,.186,.036,.253,col,a);box(u,y+.023,v,.184,.021,.257,"#f7ead2",a);box(u,y+.042,v,.186,8e-3,.253,col,a);};
 const cup=(u,y,v)=>{piece("taper",u,y+.066,v,.083,.132,.083,ivory,0,"matte",PI);disc(u,y+.137,v,.093,.017,"#3f3d39");tube(u,y+.072,v,.077,.057,"#9d795b");};
 function bookcase(u,v,w,ht,rows,books=!0){
  const h=(ht-.16)/rows;box(u,.1+ht*.5,v-.136,w,ht,.104,"#8d7057",0,"oak");
  for(const s of [-1,1])box(u+s*(w*.5-.026),.1+ht*.5,v,.051,ht,.409,"#b09973",0,"oak");
  block(u,v,w,.431,"bookcase");
  for(let i=0;i<=rows;i++){
   const y=.172+i*h;box(u,y,v,w,.044,.414,ash,0,"oak");if(i===rows)break;
   if(!books){
    i===1?(oval(u,y+.175,v+.02,.259,.303,.257,"#b7a18d"),tube(u,y+.378,v,.11,.196,"#b7a18d")):piece("leaf",u,y+.242,v,.351,.302,.349,"#596f36",i,"green");
    box(u,y+h-.046,v+.13,w-.1,.039,.086,"#ffdb89",0,"lamp");continue;
   }
   for(let x=u-w*.5+.06;x<u+w*.5-.12;){
    const bw=.034+rng()*.052,bh=(h-.065)*(.69+rng()*.289),bd=.183+rng()*.092,col=palette[Math.floor(rng()*palette.length)];
    box(x+bw*.5,y+.022+bh*.5,v+.04,bw,bh,bd,col);
    !lite&&rng()<.72&&k.face("inset",x+bw*.5,y+.094,v+.047+bd*.5,bw*.844,.021,0,"#d9cdb7");
    x+=bw+6e-3;spaces.books++;
   }
  }
 }
 return {chair,stool,roundTable,sofa,armchair,pendant,book,cup,bookcase};
}
function cafe(k,bits,spaces){
 const {set,box,tube,disc,block,sign,piece,oval,pole,rng}=k;set("fit");
 for(let j=0;j<12;j++)box(-7.42,.284+j*.24,4.371,6.79,.018,.041,"#cabfb0");
 drawBoxes(box,[
  [-7.42,1.956,4.48,3.77,1.387,.058,"#3e3430"],[-7.43,.21,5.751,5.81,.214,1.039,"#655443"],
  [-7.43,.712,5.757,5.824,.851,1.09,"#e0dbd3",0,"plaster"],[-7.43,1.143,5.754,5.913,.096,1.241,"#d7c9af",0,"plaster"],
  [-7.43,1.063,6.322,5.826,.031,.028,"#99846a"],[-5.45,1.239,5.813,1.496,.118,.662,graphite],
  [-5.45,1.557,5.802,1.489,.585,.656,"#ccedea",0,"clear"],[-7.43,.241,6.287,5.8,.222,.026,"#725544"],
  [-9.551,1.487,5.618,1.153,.563,.581,graphite],[-9.551,1.624,5.912,1.184,.213,.126,silver,0,"silver"],
  [-7.284,1.46,5.896,.513,.342,.061,"#3d4146",0,"matte",-.147],[-7.284,1.32,5.843,.079,.237,.079,silver,0,"silver"],
  [-7.284,1.205,5.843,.286,.033,.22,graphite],[-7.574,.862,8.097,2.771,.075,.747,"#d5b080",0,"oak"]
 ]);
 sign("menu",-7.42,1.956,4.53,3.69,1.349);sign("sunny",-7.42,2.862,5.361,2.196,.499);sign("open",-7.381,.968,6.348,.781,.154);
 for(const s of [-1,1])tube(-7.42+s*.756,3.104,5.27,.018,.902,"#ad9260");
 oval(-7.42,2.856,5.274,2.36,.556,.146,"#fffbe3",0,"lamp");
 for(let j=0;j<14;j++){const u=-10.126+j*.39;pole(u,.383,6.307,u+.283+rng()*.4,1.016,6.307,.014,"#bdb5ac","matte","box",6e-3);}
 block(-7.428,5.324,5.951,2.074,"Sunnydae counter");
 for(const h of [1.312,1.537,1.828]){box(-5.45,h,5.807,1.51,.022,.68,silver,0,"silver");box(-5.45,h,6.156,1.516,.027,.018,"#ffda83",0,"lamp");}
 for(const u of [-6.18,-4.72])box(u,1.568,6.13,.041,.562,.039,silver,0,"silver");
 for(let i=0;i<5;i++){const u=-5.979+i*.269;disc(u,1.391,6.025,.158,.134,i%2?"#b87842":"#e6c18d");disc(u,1.462,6.025,.161,.018,"#eddbb1");piece("leaf",u,1.601,5.964,.201,.116,.174,"#bb7838",0,"matte");}
 for(const u of [-9.32,-7.87,-6.38])bits.pendant(u,5.91,2.473);
 for(let j=0;j<47;j++)box(-10.27+j*.124,.241,6.312,.059,.218,.032,j%5?"#735342":"#8a6350");
 for(let j=0;j<3;j++)box(-8.645+j*1.237,1.948,4.54,.027,1.32,.012,"#927a5b");
 for(const y of [1.333,1.563,1.803])box(-5.45,y,5.802,1.408,.015,.57,"#9caaab",0,"silver");
 for(let i=0;i<5;i++)bits.cup(-9.981+i*.169,1.772,5.645);
 for(let i=0;i<6;i++)bits.cup(-8.65+i*.129,1.198,6.078);
 for(const u of [-8.643,-6.494])for(const v of [7.799,8.394])box(u,.468,v,.063,.775,.063,graphite);
 for(let i=0;i<3;i++){bits.chair(-8.493+i*.917,7.433,.082*(i-1),plum[i],"#453936");bits.chair(-8.449+i*.902,8.738,PI+.082*(i-1),gum[i]);}
 bits.chair(-9.214,8.111,PI*.5,"#938990");block(-7.804,8.087,3.302,1.792,"common table");
 bits.book(-7.633,.901,8.114,-.12,"#964031");bits.cup(-8.742,.9,8.117);spaces.cafeSeats+=7;
}
function levelG(k,bits,spaces){
 const {set,box,tube,block,sign,pole,face}=k;set("fit");box(0,3.48,-5.575,23.11,.154,19.435,"#e9eadd");
 for(let i=0;i<=28;i++)box(-11.242+i*.806,3.39,-5.575,.019,.023,19.431,"#a5a69e");
 for(let i=0;i<=24;i++)box(0,3.389,-15.211+i*.801,23.061,.022,.019,"#a5a69e");
 for(let i=0;i<7;i++)for(let j=0;j<5;j++){
  const u=-9.629+i*3.224,v=-13.21+j*4.005;
  box(u,3.368,v,1.605,.03,.767,"#b4b8b3");box(u,3.348,v,1.52,.026,.681,"#c7ccc3");
  set("now");box(u,3.327,v,1.449,.026,.632,"#fffdf0",0,"lamp");set("fit");
 }
 waitingLounge(k,bits);box(6.791,.878,2.332,2.63,.057,.79,"#e1d2be",0,"oak");
 for(const u of [5.665,7.917])for(const v of [2.04,2.625])box(u,.475,v,.064,.761,.062,"#383b3e");
 [5.925,6.791,7.657].forEach((u,i)=>{bits.chair(u,1.532,.03*(i-1),"#8d4349");bits.chair(u,3.114,PI+.03*(i-1),"#46494d");spaces.studySeats+=2;});
 block(6.791,2.332,3.738,3.132,"G open study table");bits.roundTable(9.829,1.558,.447,.187,1);spaces.studySeats+=4;
 drawBoxes(box,[
  [3.62,.152,3.54,.837,.117,.679,graphite],[3.62,.96,3.552,.926,1.527,.722,"#9685b3"],
  [3.468,1.398,3.171,.461,.4,.035,"#514759"],[3.954,1.576,3.16,.097,.102,.057,"#312b34"],
  [3.916,1.202,3.167,.211,.017,.037,graphite],[3.758,1.097,3.126,.136,.131,.141,"#2d3233",0,"matte",.14],
  [3.584,.923,3.162,.513,.165,.057,"#171820"],[3.584,.846,3.087,.528,.03,.191,"#aaa7ae",0,"silver"],
  [-6.986,.574,-4.899,5.884,.955,1.129,"#dedbd0",0,"plaster"],[-6.986,1.142,-4.89,6.003,.119,1.278,"#282828"],
  [-6.986,.225,-4.89,5.928,.161,1.174,"#292a29"],[-6.986,.618,-4.332,5.834,.562,.029,"#e3ded4",0,"plaster"],
  [-6.06,.876,-4.31,3.78,.028,.025,"#dabf95"],[-8.82,1.576,-4.833,.547,.326,.019,"#192936"],
  [-3.374,1.681,-8.011,1.752,3.167,.112,ivory],[-3.412,1.222,-7.943,1.301,2.256,.062,"#666861"],
  [-3.412,2.498,-7.929,.368,.145,.069,graphite],[-2.681,1.203,-7.923,.098,.31,.076,"#9e9c96",0,"silver"],
  [-7.029,.621,-8.122,8.999,1.038,.147,"#d6d5ca"],[-7.029,2.953,-8.122,8.999,.812,.153,"#ebe7db"],
  [-7.029,1.872,-8.122,8.999,1.485,.061,"#83b4ce",0,"clear"],[-2.52,1.711,-11.803,.218,3.211,7.449,"#d9dace"],
  [-7.211,.904,-10.755,4.052,.082,1.373,"#e8e8df"],[-6.712,1.872,-15.426,3.601,1.246,.062,ivory],
  [2.304,1.703,-8.969,.661,3.217,.822,ivory]
 ]);
 sign("returnSkin",3.62,.961,3.183,.921,1.519,PI);sign("drop",3.861,1.383,3.167,.278,.094,PI);
 set("now");
 drawBoxes(box,[
  [3.468,1.399,3.147,.443,.382,9e-3,"#efe5d0",0,"lamp"],[3.468,1.573,3.139,.443,.035,8e-3,"#d45d4c",0,"lamp"],
  [3.468,1.409,3.138,.163,.127,9e-3,"#738292"],[3.468,1.406,3.129,.128,.035,.011,graphite],
  [3.468,1.289,3.136,.239,.013,.011,"#746856"],[-8.82,1.491,-4.818,.519,.111,.013,"#b4cad3",0,"lamp"],
  [-8.82,1.491,-4.804,.394,.049,.012,"#fbf9ed",0,"lamp"],[-8.646,1.491,-4.795,.047,.042,9e-3,"#3274a3",0,"lamp"]
 ]);
 sign("discover",-8.82,1.638,-4.818,.528,.179);sign("g",-3.413,2.495,-7.889,.109,.113);set("fit");
 block(3.62,3.483,.931,.97,"book drop");
 for(const v of [-4.49,-8.861])for(const u of [5.725,9.346]){
  box(u,.88,v,1.579,.069,.95,"#d3b28a",0,"oak");
  for(const sg of [-1,1])for(const r of [-1,1]){
   box(u+sg*.671,.473,v+r*.399,.051,.767,.049,"#eee9df");
   bits.chair(u+sg*.392,v+r*.741,r===1?PI:0,sg===r?"#eceae3":"#b8bfc1");spaces.studySeats++;
  }
  block(u,v,1.798,2.075,"reading table");bits.book(u+.327,.917,v+.152,.037);bits.book(u-.392,.918,v-.166,-.31,"#946549");
 }
 for(const [x1,y1,x2,y2] of [[-4.1,.966,-8.02,.966],[-8.02,.966,-8.79,.31],[-8.79,.31,-9.89,.31]])pole(x1,y1,-4.298,x2,y2,-4.298,.1,"#282828","matte","box",.025);
 sign("counter",-9.31,.795,-4.278,1.05,.21);sign("counterSub",-9.31,.565,-4.278,1.05,.21);
 for(const u of [-9.15,-7.18,-5.17])box(u,1.207,-4.446,.665,.023,.319,"#d0ae79",0,"oak");
 block(-6.486,-4.89,7.034,1.284,"service counter");spaces.desk++;selfCheck(k,bits,-3.469,-4.909);
 for(const u of [-8.82,-6.784,-4.77]){
  drawBoxes(box,[[u,1.578,-4.886,.575,.354,.087,"#343a42"],[u,1.35,-4.894,.059,.296,.066,silver,0,"silver"],[u,1.228,-4.88,.282,.041,.205,black],[u,1.209,-5.146,.366,.017,.137,graphite]]);
  bits.book(u-.446,1.205,-4.756,.175);for(let j=0;j<5;j++)face("inset",u,1.631-.018*j,-4.838,.189,8e-3,0,"#666f72");
 }
 for(const [u,id] of [[6.866,"reader"],[5.378,"campus"]]){box(u,1.639,3.998,1.195,1.304,.069,"#765b3f");sign(id,u,1.64,3.955,1.14,1.244,PI);}
 for(const s of [-1,1]){box(-3.412+s*.307,1.206,-7.903,.599,2.197,.048,silver,0,"silver");box(-3.412+s*.39,1.206,-7.874,.043,2.19,.012,"#bfc1bb",0,"silver");}
 for(let i=0;i<=6;i++)box(-11.433+1.478*i,1.872,-8.098,.061,1.46,.109,silver,0,"silver");
 sign("room",-7.655,2.904,-8.032,3.473,.59);
 drawBoxes(block,[[-3.374,-7.999,1.752,.27,"closed lift recess"],[-7.031,-11.759,9.243,7.45,"discussion-room backdrop"],[0,-12.106,3.762,6.926,"non-playable stair"],[2.304,-8.969,.661,.822,"level marker"]]);
 for(const u of [-8.942,-5.478])for(const v of [-11.334,-10.188])box(u,.477,v,.073,.791,.074,"#969897");
 for(let i=0;i<5;i++)bits.chair(-8.882+i*.836,-11.669,0,"#984f5c");
 for(let i=0;i<13;i++){const h=.179*(i+1);box(0,.097+h*.5,-8.843-i*.326,3.708,h,.338,"#44413f");box(0,.105+h,-8.811-i*.326,3.718,.024,.343,"#cec9b5");}
 for(const u of [-1.803,0,1.803]){for(let i=0;i<=4;i++)tube(u,.709+i*.537,-8.8-i*.978,.046,.968,silver,"silver");pole(u,1.152,-8.656,u,3.335,-12.63,.077,"#adaba2","silver");}
 sign("g",2.302,2.217,-8.548,.451,.496);
 [[4.344,-14.888,3.099],[7.556,-14.888,3.099],[10.249,-14.888,2.048],[5.081,-11.65,2.195],[9.821,-11.65,2.681]].forEach(([u,v,w],i)=>{
  block(u,v,w,.431,"G-level exhibit (representative position)");
  box(u,.49,v,w-.06,.788,.368,"#c1c3bc");box(u,.889,v,w-.018,.064,.422,"#e6e4d9");
  if(i<3){
   box(u,1.537,v-.073,w-.21,1.19,.056,"#363836");
   for(let j=0;j<3;j++){
    const x=u+(j-1)*w*.258;box(x,1.54,v-.039,w*.211,1.027,.011,j===1?"#b8c481":"#e1dfcf");
    for(let n=0;n<4;n++)box(x,1.5-n*.105,v-.03,w*.153,.017,7e-3,j===1?"#565f45":"#a5a398");
    box(x,1.822,v-.025,w*.154,.155,.01,j===1?"#6e784c":"#737f81");
   }
  }else for(let j=0;j<5;j++){const x=u+(j-2)*w*.15,h=.11+.048*((j*7+i)%5);box(x,.927+h*.5,v,.193,h,.159,j===2?"#c2a67a":"#f3ead4");box(x,.927+h,v,.217,.027,.191,"#eee5d2");}
  spaces.exhibits++;
 });
}
function waitingLounge(k,bits){
 const box=(u,y,v,w,h,d,c,a=0,...r)=>k.box(-u,y,v,w,h,d,c,-a,...r),tube=(u,...r)=>k.tube(-u,...r),disc=(u,...r)=>k.disc(-u,...r),oval=(u,y,v,w,h,d,c,a=0)=>k.oval(-u,y,v,w,h,d,c,-a),face=(id,u,y,v,w,h,a,c)=>k.face(id,-u,y,v,w,h,-a,c);
 box(6.81,2.985,.92,4.18,.064,.055,"#313438");box(6.795,.1,2.328,3.49,.013,2.936,"#41464a");
 for(const u of [4.92,8.7])tube(u,3.189,.92,.023,.411,"#45464c");
 for(let i=0;i<8;i++)box(5.064+i*.498,2.814,.92,.14,.276,.201,i%2?"#aeb33b":"#963a35");
 for(const u of [6.06,7.59]){oval(u,.312,2.273,.62,.305,.49,"#477d79");oval(u,.472,2.273,.617,.059,.483,"#5b938b");}
 const ct=7.131;box(ct,1.929,4.052,4.427,1.625,.067,"#b1bfc0");
 for(const x of [-2.201,2.201])box(ct+x,1.929,3.995,.058,1.694,.099,ivory);
 for(const h of [1.116,2.742])box(ct,h,3.995,4.445,.053,.099,ivory);
 for(const h of [1.49,2.534])face("inset",ct,h,4.012,4.34,.144,PI,"#82999f");
 for(let j=0;j<64;j++)face("inset",ct-2.131+j*.06766,1.929,4.001,.032,1.559,PI,"#e8e6e1");
 k.sign("lounge",-ct,1.964,3.971,1.847,1.024,PI);
 for(const u of [4.473,9.854])drawBoxes(box,[
  [u,1.413,4.05,.827,2.621,.065,"#c6c4bd"],[u,1.408,4.009,.788,2.545,.042,"#e2dfd3"],
  [u,1.796,3.979,.555,1.211,.04,"#a3b1b2"],[u,1.835,3.952,.536,.183,.018,"#d9e0dc"],
  [u-.272,1.045,3.931,.149,.037,.126,silver,0,"silver"],[u+.147,2.653,3.945,.233,.061,.124,"#848583",0,"silver"]
 ]);
 bits.sofa(-6.809,3.389,3.108,PI,"#2a7590");bits.armchair(-5.589,1.389,-.43,"#c79637");bits.armchair(-7.948,1.389,.4,"#d2a347");
 disc(6.824,.562,2.278,.82,.072,"#3e3333","oak");tube(6.824,.327,2.278,.108,.417,graphite);disc(6.824,.119,2.278,.396,.04,graphite);
 for(const [x,a] of [[5.589,.43],[7.948,-.4]])for(const s of [-1,1]){
  const dx=.329*s*Math.cos(a)-.397*Math.sin(a),dz=-.329*s*Math.sin(a)-.397*Math.cos(a);
  box(x+dx,.936,1.389+dz,.018,.705,.023,"#996e2f",a);
 }
 bits.book(-6.87,.599,2.31,-.344,"#458285");k.block(-6.791,2.332,3.738,3.132,"waiting lounge");
}
function selfCheck(k,bits,u,v){
 const {set,box,sign}=k,tilt=-.189,cs=Math.cos(tilt),sn=Math.sin(tilt);
 const panel=(x,y,z,w,h,d,c,st="matte")=>box(u+x,1.527+y*cs-z*sn,v-.052+y*sn+z*cs,w,h,d,c,0,st,tilt);
 drawBoxes(box,[
  [u,.164,v,.759,.138,.865,"#3b3e44"],[u,.606,v-.09,.662,.856,.578,"#c6c7c8",0,"silver"],
  [u,1.011,v+.054,.822,.074,.852,"#364757"],[u,1.054,v+.189,.66,.012,.537,"#146199"],
  [u,1.364,v-.181,.601,.763,.199,"#858485"],[u,1.133,v-.059,.624,.136,.06,"#1f2531"],
  [u+.341,1.242,v+.055,.073,.089,.263,black],[u+.341,1.188,v+.216,.11,.183,.113,"#353a41",0,"matte",-.414]
 ]);
 drawBoxes(panel,[[0,0,0,.648,.68,.102,"#d1d2cf","silver"],[-.068,0,.056,.449,.611,.017,"#252e34"],[.23,-.21,.057,.084,.117,.02,"#20252c"],[.23,.05,.057,.084,.117,.02,"#20252c"],[.234,.213,.056,.114,.146,.017,"#f4eee6"],[.234,.258,.067,.093,.016,.011,"#c54c47"]]);
 sign("checkout",u,.826,v+.209,.498,.123);bits.book(u-.081,1.061,v+.198,-.084,"#964a41");set("now");
 drawBoxes(panel,[[-.068,0,.068,.426,.6,.012,"#dae5df","lamp"],[-.068,.244,.078,.426,.059,9e-3,"#527e93","lamp"],[-.068,.059,.078,.395,.014,9e-3,"#b8615e","lamp"]]);
 for(let j=0;j<4;j++)panel(-.102,-.033-.025*j,.078,.26-.051*j,9e-3,9e-3,"#495f65");
 for(const s of [-1,1])panel(-.068+s*.091,-.229,.078,.141,.047,9e-3,"#996675","lamp");set("fit");
}
function studyTraces({box,set}){
 set("now");
 for(const [u,v,y,d] of [[-8.32,8.08,.9,1],[5.625,-4.52,.915,1],[9.437,-8.87,.915,-1],[6.146,11.872,.866,1]]){
  drawBoxes(box,[
   [u,y+.012,v,.351,.021,.24,"#788087"],[u,y+.024,v-.03*d,.307,5e-3,.123,"#2e3740"],[u,y+.024,v+.073*d,.106,5e-3,.053,"#565d63"],
   [u,y+.126,v-.126*d,.352,.227,.018,"#2e3740",0,"matte",-.148*d],[u,y+.126,v-.114*d,.334,.206,9e-3,"#aac3cf",0,"lamp",-.148*d],[u,y+.126,v-.106*d,.157,.18,6e-3,"#efe7d6",0,"lamp",-.148*d]
  ]);
  for(let j=0;j<4;j++)box(u-.012,y+.182-.018*j,v-(.104-27e-4*j)*d,.103-j*6e-3,4e-3,5e-3,"#586c7c",0,"matte",-.148*d);
 }
 for(const [u,v,y] of [[6.096,-8.989,.915],[8.991,-4.31,.915],[-3.34,11.808,.866],[9.751,1.541,.866]]){
  box(u,y+4e-3,v,.177,7e-3,.249,"#faf1d8",.18);
  for(let j=0;j<6;j++)box(u-.014+3e-3*j,y+9e-3,v-.067+j*.019,.119,2e-3,3e-3,"#9cb1b1",.18);
  box(u+.09,y+.015,v+.028,.012,.011,.149,"#ecb34a",-.15);
 }
 set("fit");
}
function thenAndNow({lite,set,box,piece,surface,pole,rng}){
 set("now");
 drawBoxes(box,[[10.927,1.054,6.139,.296,.018,.403,"#636b70"],[11.055,1.176,6.139,.016,.246,.403,"#303d43",0,"matte",0,-.116],[-9.516,1.643,5.978,.051,.04,.017,"#ace7b3",0,"lamp"]]);
 set("then");
 for(let i=0;i<(lite?24:48);i++){const u=i%2===0?2.41+rng()*6.56:-1.93-rng()*6.46;piece("box",u,.108+i%5*1e-3,4.61+rng()*8.44,.154,5e-3,.202,i%3?"#c6b89b":"#93897a",rng()*6.28);}
 for(const s of [-1,1])for(let i=0;i<(lite?7:12);i++){
  const u=s*(1.89+rng()*2.45),v=13.106+rng()*.587,steps=3+Math.floor(rng()*12);let prev=[u,3.62,v];
  for(let j=1;j<=steps;j++){
   const x=u+Math.sin(i+j*.44)*.11,y=3.613-j*.145,z=v+.092*Math.cos(j*.39);pole(...prev,x,y,z,.014,"#4b542b","matte","box");prev=[x,y,z];
   const d=(j%2?1:-1)*(.087+.108*rng());
   surface("green",[[x,y,z],[x+d*.38,y+.022,z+.061],[x+d,y-.157,z+.12],[x+d*.32,y-.135,z+.107]],["#687232","#465832","#788241"][j%3]);
  }
 }
}
