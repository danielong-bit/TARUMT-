import {MART,miniMart} from "./mini-mart.mjs";
import {washBay,juiceStall} from "./placement.mjs";
import {AF,BX,CN,CT,DR,GL,H,LM,MT,PL,PN,PR,PT,RB,SL,boxes,pieces} from "./kit.mjs";
const pale=0xede9df,st=0xb3b9b7,bk=0x25282c,ir=0x666968;
function frame(k,X,Z,a){
 const c=Math.cos(a),s=Math.sin(a),pt=(u,v)=>[X+c*u+s*v,Z-s*u+c*v];
 const box=(u,y,v,w,h,d,col,t=PT)=>{const [x,z]=pt(u,v);k.box(x,y,z,w,h,d,col,t,a);};
 const shape=(kd,u,y,v,w,h,d,col,t=PT,rx=0)=>{const [x,z]=pt(u,v);k.piece(kd,x,y,z,w,h,d,col,t,a,rx);};
 const sign=(nm,u,y,v,w,h,kd="poster",col=0xffffff)=>{const [x,z]=pt(u,v);k.artFace(nm,x,y,z,w,h,a,kd,col);};
 return{box,bx:(rows,t=PT)=>{for(const r of rows)box(r[0],r[1],r[2],r[3],r[4],r[5],r[6],r[7]??t);},shape,sign,solid:(u,v,w,d)=>k.solid(...pt(u,v),w,d,a)};
}
function stall(k,id,X,Z,w,yaw){
 const {box,bx,shape,sign,solid}=frame(k,X,Z,yaw),ch=id===3,mx=id===4,fin=[0xd2ddd4,0xe7dfce,0xf5eee0,0xee8d4e,0xe9e3d4][id],mw=[1.46,1.44,1.13,.96,2.44][id],off=[0,.22,-.31,-.5,-.045][id],mh=mx?.565:ch?.39:.46,md=2.411-mh/2,tl=(mx?-1:1)*(w/2-.405);
 k.counts.stalls++;k.set(SL);solid(0,-.493,w,1.85);
 bx([[0,1.58,-1.34,w,3.16,.121,fin,CT],[0,2.844,-.211,w,.682,.595,pale,CT],[0,2.49,.065,w-.27,.029,.056,st,MT],[off,md,-.215,mw+.05,mh+.048,.094,bk,MT],[0,.433,-.093,w,.866,.327,0xe5e4de,"column"],[0,.893,.004,w,.097,.5,0x201f21,PL],[tl,1.08,-.03,.095,.267,.089,bk,MT],[tl,1.238,.017,.337,.228,.055,0x20282b,MT],[tl,.98,-.018,.339,.054,.204,0x373e40,MT]]);
 for(const s of [-1,1]){bx([[s*(w/2-.073),1.59,-.615,.15,3.18,1.37,pale,CT],[s*(w/2-.074),1.59,.068,.136,3.18,.114,pale,CT],[off+s*mw*.32,2.47,-.231,.027,.118,.04,bk,MT],[s*w*.334,.648,.235,.046,.126,.316,ir,MT]]);if(mx)box(off+s*mw/6,md,-.156,.023,mh+.02,.031,bk,MT);}
 sign("food"+id,0,2.844,.091,w-.275,.682);if(mx)box(0,.934,.012,w-.224,.076,.525,st,MT);for(let i=0;i<4;i++)box(0,.724,.116+i*.094,w-.214,.028,.028,st,MT);
 k.set(PR);sign("menu"+id,off,md,-.161,mw,mh,"screen");bx([[0,2.424,-.68,w-.426,.034,.146,0xfff1d7,LM],[tl,1.238,.048,.297,.184,.014,0x284b50,PL],[tl,1.28,.056,.19,.013,.004,0xa9d5be,PL]]);
 for(const x of ch?[-.65,.03,.66]:mx?[-.73]:id===2?[]:[-.52,.4])bx([[x,.773,.246,.465,.07,.302,0xbf3028],[x,.81,.246,.423,.009,.257,0x861e1b]],PL);
 if(id===2){
  k.set(SL);for(const x of [-.61,-.073]){shape(DR,x,1.114,-.031,.38,.345,.38,0xa2abad,MT);shape(DR,x,1.298,-.031,.413,.031,.413,st,MT);bx([[x,1.342,-.031,.093,.057,.064,bk],[x-.206,1.192,-.031,.068,.035,.122,bk],[x+.206,1.192,-.031,.068,.035,.122,bk]],MT);}
  k.set(PR);for(let i=0;i<4;i++)shape(CN,.42,1.001+i*.043,.014,.243,.12,.243,i%2?0xe1eadf:0xeee8db,PL,Math.PI);
 }else{
  const u=mx?.206:-.247,ww=mx?1.758:1.365,cp=mx?1.663:ch?1.465:1.568,ds=mx?5:4,pn=ww/ds,fd=[0xce7b34,0xd79e47,0x668636,0xf3dd9b,0x9e4320];
  k.set(SL);box(u,1.002,-.083,ww,.123,.447,0x9eadb3,MT);
  if(id!==1){box(u,cp,-.093,ww+.012,.046,.458,st,MT);for(const s of [-1,1])box(u+s*(ww/2-.016),(cp+1.06)/2,.131,.032,cp-1.06,.035,st,MT);shape(PN,u,(cp+1.036)/2,.131,ww,cp-1.084,1,0xf6ffff,GL);k.set(PR);box(u,cp-.041,.016,ww-.104,.036,.06,0xffedcc,LM);}
  if(mx){k.set(SL);box(u,1.358,-.082,ww-.034,.04,.417,0x94bdb8,MT);k.set(PR);for(let r=0;r<2;r++)for(let i=0;i<6-r;i++)box(u+(i-2.5+r/2)*.258,1.416+r*.073,-.06,.243,.075,.249,[0xc77b31,0xe9c377,0xe5a448][(i+r)%3],PL);}
  if(ch){k.set(SL);bx([[-.719,1.908,-.093,.46,.041,.439,st],[-.914,1.692,.112,.028,.424,.03,st],[-.511,1.692,.112,.028,.424,.03,st]],MT);shape(PN,-.71,1.69,.112,.409,.424,1,0xf6ffff,GL);k.set(PR);box(-.719,1.869,.014,.398,.031,.043,0xffedcc,LM);sign("menu3",-.712,1.289,.149,.4,.234);}
  for(let i=0;i<ds;i++){const x=u+pn*(i+.5-ds/2);k.set(SL);box(x,1.089,-.081,pn-.013,.067,.373,0xc2c7c0,MT);k.set(PR);box(x,1.126,-.081,pn-.046,.031,.32,fd[(i+id)%5],PL);for(let j=0;j<(k.lite?4:8);j++)box(x+Math.sin(j*2.34+i)*(pn-.133)*.48,1.153,-.081+Math.cos(j*1.17)*.106,.067,.036+.014*(j%3),.051,fd[(i+id+(j%3?0:2))%5],PL);}
 }
 k.set("detail");box(0,.893,-1.061,w-.19,.124,.461,0xb8bdbb,MT);k.set(PR);
 for(let i=0;i<3;i++){const x=(id%2?.56:-.87)+i*.137,h=[.215,.254,.197][i];shape(DR,x,.955+h/2,-1.04,.107,h,.107,[0xac3522,0xffc540,0x583126][i],PL);box(x,.978+h,-1.04,.057,.049,.057,0xf5e8c6,PL);box(id%2?-.82:.55,.989+i*.069,-1.053,.31,.062,.27,0xf9f4e5,PL);}
}
function juiceKiosk(k,X,Z,w){
 const ik=0x191b20,pk=0xd5216b,box=(u,y,v,ww,h,d,c=ik,s=MT)=>k.box(X+u,y,Z+v,ww,h,d,c,s),bx=(r,s=MT)=>{for(const q of r)box(q[0],q[1],q[2],q[3],q[4],q[5],q[6]??ik,q[7]??s);},sign=(id,u,y,v,ww,h,s="screen",c)=>k.artFace(id,X+u,y,Z+v,ww,h,0,s,c);
 k.counts.stalls++;k.solid(X,Z-.493,w,1.85,0);k.set(SL);
 bx([[0,1.59,-1.325,w,3.18,.1,0x9cc9b8,CT],[.837,1.59,-1.258,.73,3.18,.032,0xc78d5b,CT],[0,.014,-.5,w,.028,1.82,0xb78966,CT],[0,.43,-1.06,w-.06,.81,.35,0x4a3830,CT],[0,.864,-1.06,w,.06,.417,0xf6dabc],[-.37,1.99,-1.17,1.553,.626,.186],[-.098,2.61,.192,1.686,.477,.126],[-.506,.227,-.036,1.392,.398,.644],[-.986,.649,-.036,.432,.448,.626,0xb6aa99,CT],[-.986,.897,-.036,.446,.058,.658],[-.993,1.101,.078,.312,.355,.076]]);
 if(!k.lite)for(let i=0;i<10;i++)box(.5+i*.074,1.59,-1.237,.014,3.18,.012,0xae744b);
 for(const s of [-1,1])bx([[1.017*s,2.982,.076,.02,.416,.02],[0,2.61+s*.161,.076,w-.04,.036,.12],[s*1.166,2.61,.076,.046,.332,.12]]);
 for(let i=0;i<10;i++){const x=X-1.16+i*.232,dy=i%2?.15:-.15;k.bar([x,2.61+dy,Z+.1],[x+.232,2.61-dy,Z+.1],.019,ik);}
 for(const y of [.44,.733,1.034])box(-.282,y,-.038,.94,.033,.616);for(const x of [-.743,-.282,.179])for(const z of [-.329,.256])box(x,.735,z,.022,.59,.022);
 pieces(k,[[PN,X-.282,.736,Z+.252,.914,.57,1,0xe0fffe,GL],[PN,X+.178,.736,Z-.038,.585,.57,1,0xe0fffe,GL,H]]);k.contact(X-.36,Z-.04,1.68,.91,.032);k.set(PR);
 sign("juiceSign",-.098,2.61,.26,1.658,.453);sign("juiceFruit",-.37,1.99,-1.069,1.53,.598);sign("juiceTill",-.993,1.101,.12,.29,.326);
 for(const [x,dr] of [[-.81,0xff8055],[-.42,0x97c650]]){bx([[x,.98,-1.057,.235,.172,.219,ik],[x,.984,-.943,.123,.05,.012,0x5d676a],[x+.129,1.224,-1.057,.019,.183,.036,ik],[x+.099,1.138,-1.057,.082,.018,.036,ik],[x+.099,1.31,-1.057,.082,.018,.036,ik]],PL);pieces(k,[[CN,X+x,1.213,Z-1.057,.192,.294,.192,dr,PL,0,Math.PI],[DR,X+x,1.376,Z-1.057,.213,.032,.213,ik,PL]]);}
 for(let i=0;i<6;i++)k.piece(CN,X+.03,1+i*.041,Z-1.028,.137,.212,.137,i%2?0xffcedb:0xffeff3,PL,0,Math.PI);
 box(.39,.533,-.071,.333,1.01,.514,0xd68a07,PL);for(let i=0;i<12;i++)box(.39,.1+i*.084,-.071,.362,.03,.541,0xf6bd1f,PL);
 for(const y of [.457,.75]){box(-.282,y+.247,.206,.894,.015,.026,0xffe1a5,LM);for(let i=0;i<(k.lite?4:8);i++){const x=X-.613+i%4*.22,z=Z+.1-.256*Math.floor(i/4);k.piece(CN,x,y+.056,z,.159,.109,.148,[0xf1b654,0xb86430,0xffdd91][i%3],PL);if(!k.lite)k.piece(DR,x,y+.112,z,.068,.023,.061,i%2?0xa23828:0xffeda0,PL);}}
 const cx=X+.879,cz=Z+.057;pieces(k,[[CN,cx,.386,cz,.569,.716,.569,pk,PL,0,Math.PI],[DR,cx,1.022,cz,.572,.563,.572,0xffeff5,PL],[DR,cx,1.309,cz,.64,.072,.64,ik,PL],[CN,cx,1.382,cz,.59,.094,.59,ik,PL],[DR,cx-.068,1.571,cz,.065,.417,.065,ik,PL,0,0,.313]]);
 for(const [z,d,c] of [[.278,.297,0xf5cee6],[.291,.272,pk],[.303,.241,0xffdfec],[.315,.224,pk]])k.piece(DR,cx,.75,cz+z,d,.019,d,c,PL,0,H);
 for(let i=0;i<4;i++)k.piece(BX,cx,.75,cz+.326,.008,.195,.005,0xffdfec,PL,0,0,i*Math.PI/4);
 k.set(AF);sign("juiceSign",-.098,2.61,.26,1.658,.453,"poster",0x6b6c69);k.set(SL);
}
const slots=[-17.39,-14.81,-12.03,-9.35,-6.52];
export const YUM_SERVICE_STALLS=Object.freeze([...slots.slice(1).map((e,i)=>[3-i,-58.28,(slots[i]+e)/2,e-slots[i],H]),[4,-58.16,-19.495,2.94,0],juiceStall].map(row=>Object.freeze(row)));
// Along the outer table row, leaving the cross aisle and Arena approach open.
function handWash(k){
 const {box,sign,solid}=frame(k,washBay.x,washBay.z,0);
 k.set(SL);solid(0,0,1.74,.57);
 box(0,.39,0,1.62,.78,.46,0xc1d2c8,CT);
 box(0,.8,0,1.74,.08,.57,st,MT);
 box(0,1.04,-.24,1.74,.53,.075,0xd7e6df,CT);
 sign('wash',0,1.2,-.198,.83,.15);
 for(const x of [-.42,.42]){
  box(x,.844,.03,.68,.013,.37,0x616f72,MT);
  box(x,.852,.03,.56,.012,.28,0x96acaf,MT);
  box(x,.86,.03,.075,.009,.075,0x384543,MT);
  box(x,.95,-.175,.037,.25,.037,st,MT);
  box(x,1.06,-.091,.037,.038,.195,st,MT);
  box(x,1.035,0,.037,.073,.037,st,MT);
 }
 // Plant troughs sit inside the existing open timber screens.
 for(const [x,z] of [[-46.78,-15.07],[-46.31,3.56]]){
  k.box(x,.19,z,.34,.38,1.41,0x99563b,CT);
  k.box(x,.38,z,.31,.02,1.36,0x453522,CT);
  k.solid(x,z,.34,1.41);
  for(let i=-4;i<=4;i++)for(const side of [-1,1]){
   const h=.2+.034*((i+5)%4);
   k.piece(BX,x+.064*side,.37+h*.44,z+i*.143,.043,h,.091,
    side===1?0x55813e:0x739847,PT,0,0,-side*.51);
  }
 }
}
function bentoCounter(k){
 // Shallow takeaway shelf against the back wall. Keep the corner entrance clear.
 const {box,sign,solid}=frame(k,-55.86,-20.47,0);
 k.set(SL);solid(0,0,1.48,.62);
 box(0,1.55,-.3,1.49,3.11,.06,pale,CT);
 box(0,2.16,-.19,1.49,.45,.27,0x714033,CT);
 sign('bento',0,2.16,-.05,1.43,.32);
 box(0,1.48,-.245,1.45,.94,.044,0x504237,CT);
 for(const x of [-.7,0,.7])box(x,1.48,-.208,.026,.96,.04,st,MT);
 box(0,.45,0,1.48,.9,.62,0x714033,CT);
 box(0,.92,0,1.5,.06,.69,st,MT);
 k.set(PR);
 for(const x of [-.46,0,.46]){
  box(x,.99,0,.39,.08,.26,0x33292c,PL);
  box(x-.077,1.04,0,.17,.04,.21,0xfff4e1,PL);
  box(x+.095,1.04,0,.14,.04,.21,0xc36935,PL);
 }
}
function counters(k){
 handWash(k);bentoCounter(k);
 for(const [id,x,z,w,yaw] of YUM_SERVICE_STALLS)id===5?juiceKiosk(k,x,z,w):stall(k,id,x,z,w,yaw);
 k.set(SL);k.solid(-59.63,-11.76,2.72,9.75);k.box(-60.25,1.504,-11.695,1.156,3.023,9.938,0xc2b8a5,CT);
 for(const [x,z] of [[-56.04,-5.57],[-53.75,7.601]]){
  boxes(k,[[x,.459,z,1.106,.919,.564,0x69756d,MT],[x,1.198,z-.185,1.07,.823,.072,0x9a9e90,MT],[x,.95,z,1.161,.061,.617,0xbab7a8,MT],[x,.99,z,.71,.027,.348,0x222929]]);
  k.artFace("sorting",x,1.337,z-.137,.457,.408);k.solid(x,z,1.162,.618);k.set(PR);for(let i=0;i<3;i++)k.piece("round",x-.13,1.0125+i*.019,z,.54,.018,.31,0x876858,PL);
  k.set(AF);k.piece("round",x+.083,1.0175,z,.46,.028,.27,0x65594e,PL,.125);k.set(SL);
 }
}
function foyer(k){
 const {solid,artFace}=k,{west:x0,east:x1,front:z0}=MART,w=x1-x0,c=(x1+x0)/2,z2=16.818,fH=2.185,fC=3.6775,fX=x0+.032,fZ=z0+.078;
 miniMart(k);
 boxes(k,[[c,fC,z0-.033,w+.118,fH+.117,.161,bk],[c,5.097,z0-.065,w+.171,.658,.095,0x9a9c9a,RB],[x0-.087,fC,(z0+z2)/2,.167,fH+.118,z2-z0+.101,bk],[x0-.116,5.184,(z0+z2)/2,.186,.744,z2-z0+.12,0xa8aaa5,RB],[c,5.266,11.104,w,.058,.047,0xcdd1cf],[c,4.849,11.104,w,.064,.048,0xcdd1cf],[x0-.447,2.508,(z0+z2)/2,.973,.146,z2-z0+.113,0xe0dacb,CT],[x0-.089,3.94,z2,.19,2.91,.139,st]],MT);
 for(let i=0;i<6;i++){const v=(i+.5)*w/6;k.bar([x0+v-w/12,4.848,11.107],[x0+v+w/12,5.265,11.107],.034,0xd4dbce,MT);k.bar([x0+v+w/12,5.265,11.107],[x0+v+w/12,4.85,11.107],.045,0xb6bebd,MT);}
 const dsp=(kd,cl=0xffffff)=>{artFace("openDay",(fX+x1)/2,fC,fZ,x1-fX,fH,0,kd,cl);artFace("campus",fX,fC,(fZ+z2)/2,z2-fZ,fH,H,kd,cl);};
 k.set(PR);dsp("screen");k.set(AF);dsp("poster",0x292934);
 /** @type {Array<[number[],number,(x:number,y:number)=>number[]]>} */
 const faces=[[[c+.46,fC-.04],1.25,(x,y)=>[x,y,fZ+.006]],[[(z0+z2)/2-.48,fC+.055],.88,(z,y)=>[fX+.006,y,z]]];
 for(const [org,sc,pr] of faces)
  for(const ch of [[[0,0],[.28,-.17],[.51,-.12],[.77,-.38],[.9,-.65]],[[.28,-.17],[.37,-.39],[.25,-.62]],[[0,0],[-.31,.13],[-.53,.09],[-.83,.25]],[[.51,-.12],[.52,.17],[.75,.39]]]){const pts=ch.map(([u,y])=>pr(org[0]+u*sc,org[1]+y*sc));for(let i=1;i<pts.length;i++)k.bar(pts[i-1],pts[i],9e-3,0x808183,MT,6e-3);}
 k.set("detail");pieces(k,[[DR,-48.391,.483,11.259,.165,.57,.165,0xad3326],[CN,-48.391,.774,11.259,.161,.067,.161,0xbe3926]],null,PL);
 boxes(k,[[-48.391,.867,11.259,.161,.065,.078,0x493e32,MT],[-48.395,.534,11.342,.098,.167,7e-3,0xe4d7bc],[-48.621,.166,11.58,.41,.298,.38,0xa9693c,"clay"],[-48.04,.634,15.147,.346,.061,.065,0xf1c525,PL]]);
 for(const s of [-1,1])k.piece(BX,-48.04,.313,15.147+s*.084,.34,.631,.031,0xdfb326,PL,0,-.246*s);
 artFace("safe",-48.04,.351,15.294,.245,.357);solid(-48.391,11.271,.16,.16);solid(-48.621,11.58,.41,.38);solid(-48.04,15.147,.34,.335);
}
export{counters,foyer};
