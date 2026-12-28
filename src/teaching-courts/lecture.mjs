import {buildNow} from "../build-stages.mjs";
import {lectureMap,lectureShellPlan,dk2Roof} from "./lecture-layout.mjs";
import {A,B,G,L,M,P,R,S,T,W,boxes,mid,planes,sides,tau} from "./bay-kit.mjs";
import {chair,ceilingLamp,grove,fallen,vine} from "./fixtures.mjs";
const bl="#273659",ind="#172850",ed="#425877",lt="#e9e4d5",sk="#99c9d0",sa="#4f5f61",br="#f2dfd2",fa="#94a3b8",rf="#bfc5ca",cols=["#b63e3a","#e4af23","#246ecb","#3a9e61","#ca602d","#75527d"];
function fixedChair(k,x,y,z,hue,open=false){
 k.repeated("Molded seat shell",({box,face})=>{
  const w="#ffffff";box(5e-3,.45,0,.413,.049,.419,w);
  for(const [x0,y0,w0,x1,y1,w1,cut] of [[-.182,.451,.182,-.198,.547,.205,0],[-.198,.547,.205,-.204,.604,.208,.139],[-.204,.604,.208,-.241,.809,.214,0],[-.241,.809,.214,-.248,.855,.166,0]])
   for(const s of cut?sides:[1]){
    const [l0,h0,l1,h1]=cut?(s>0?[cut,w0,cut,w1]:[-w0,-cut,-w1,-cut]):[-w0,w0,-w1,w1],f=[[x0,y0,h0],[x0,y0,l0],[x1,y1,l1],[x1,y1,h1]],b=f.map(([a,b2,c])=>[a-.024,b2,c]);
    face(f,w,P,"scene",[.78,.78,1,1]);face([...b].reverse(),w,P,"scene",[.88,.88,.55,.55]);for(let i=0;i<4;i++){const j=(i+1)%4;face([f[i],b[i],b[j],f[j]],w,P,"scene",i===2?1.16:.71);}
   }
 },x,y,z,0,1,hue);
 k.repeated(open?"Writing ledge down":"Writing ledge folded",({box})=>{
  const st="#424748",ik="#27292e";
  for(const r of [[0,.025,0,.167,.043,.216,st],[0,.224,0,.074,.373,.083,ik],[.014,.397,.214,.076,.075,.108,ik],[.035,.53,.235,.055,.28,.052,st],[.01,.665,.234,.38,.037,.057,ik],open?[.145,.704,.079,.324,.038,.327,ik]:[.141,.53,.245,.312,.263,.038,ik]])box(...r);
  if(!k.lite)box(.184,.668,.233,.05,.038,.051,"#b3b4ac");
 },x,y,z);
}
function installLectureBank(k,api){
 const [ox,oz]=k.origin,FL=.124,RR=-1.02,PT=.4,RS=.116;
 const dk=[{id:"front",a:4.569,b:RR,y:FL,d:7.536},...Array.from({length:6},(_,i)=>({id:"step-"+(i+1),a:RR-i*PT,b:RR-(i+1)*PT,y:FL+(i+1)*RS,d:1.6}))];
 dk.push({id:"landing",a:dk.at(-1).b,b:-4.44,y:dk.at(-1).y,d:7.12});
 const sup=(id,x,z,w,d,y,pr=22)=>api.support({id:"dk2-"+id,x:ox+x,z:oz+z,w,d,y,priority:pr,gradeAnchor:k.origin});
 const slab=(a,b,z,d,y)=>{k.box(mid(a,b),mid(y,.113),z,a-b,y-.113,d,"#bebab0",S);k.plane("U",mid(a,b),y+1e-3,z,a-b,d,"#e3ded1",T);};
 for(const s of sides)sup(s<0?"north":"south",2.52,s*3.938,2.087,.72,.1305,24);
 for(const {id,a,b,y,d} of dk){sup(id,mid(a,b),0,a-b,d,y);if(id!=="front"){slab(a,b,0,d,y);if(id!=="landing")planes(k,[["U",a-.024,y+4e-3,0,.034,d-.028,"#6b7171",M],["E",a+1e-3,y-.018,0,d-.028,.032,"#948f81",S]]);}}
 for(const s of sides){
  const cz=s*1.935;k.block(.79,cz,1.448,2.27);k.block(mid(RR,dk.at(-1).a),cz,RR-dk.at(-1).a,2.27);
  for(let r=0;r<5;r++){
   const at=r<2?null:dk[(r-2)*2+2],x=at?at.a:1.19-r*.79,y=at?at.y:FL;if(at)slab(at.a+PT,at.b,s*2.18,2.76,y);
   k.contact(x,cz,.827,2.36,y+5e-3);k.box(x,y+.373,cz,.078,.061,2.173,"#424748");
   for(let j=0;j<4;j++){const z=s*(1.09+.552*j),nt=s>0&&r===1&&j===0;fixedChair(k,x,y,z,cols[(j+r*5+(s>0?2:1)+(r%3===0?3:1))%6],nt||(r*4+j+(s>0?3:0))%7===0);if(nt)k.box(x+.149,y+.736,z+.079,.215,.022,.164,"#e2dac2",P,A,-.12);}
  }
 }
 boxes(k,[[.542,4.868,0,.817,.297,3.216,"#687376"],[.53,4.522,0,.05,.401,.053,"#424748"],[.53,4.286,0,.292,.129,.352,"#ebece6"],[.685,4.286,.086,.04,.085,.091,"#31393a"]]);
 if(!k.lite)for(let i=0;i<5;i++)k.plane("W",.381,4.285,-.087+i*.043,.017,.082,"#696e69");
}
function installDk6(k,api,{hw,hd,h,u}){
 const fl=.124,fi=-.92,pt=.654,rs=.128,hlf=2.196,wt=.17,lid=4.63,al="#b9c2c7",ch="#2e323b",bk="#212331",fr="#626e78",ix=hw-wt,iz=hd-wt,[ox,oz]=k.origin;
 const rows=["#ca3f49","#ff953b","#f5dd35","#19aa84","#516cb3","#9185ad"];
 for(const s of sides){k.solid(s*(hw-wt*.5),h*.5,0,wt,h,hd*2,br,B);k.box(s*(hw+9e-3),.286,0,.035,.49,hd*2+.079,bl);}
 for(const [a,b,s] of [[-ix,ix,-1],[-ix,u-.94,1],[u+.94,ix,1]]){k.solid(mid(a,b),h*.5,s*(hd-wt*.5),b-a,h,wt,br,B);k.box(mid(a,b),.286,s*(hd+.014),b-a,.49,.051,bl);}
 boxes(k,[[u,mid(h,2.64),hd-wt*.5,1.88,h-2.64,wt,br,B],[u,2.592,hd-wt*.5,1.88,.096,.254,fr]]);
 for(const s of sides){
  const x=u+s*.909,z=hd+.416;boxes(k,[[x,1.369,hd-wt*.5,.062,2.488,.251,fr],[x,1.349,z,.038,2.374,.818,"#474044",G],[x,1.422,z,.043,.201,.811,"#857978",G],[x-s*.072,1.267,z+.314,.034,.582,.039,"#c3c5be",M]]);
  for(const t of sides)boxes(k,[[x,1.349,z+t*.427,.064,2.405,.041,fr],[x,1.349+t*1.185,z,.064,.047,.879,fr],[x-s*.043,1.267+t*.268,z+.314,.062,.024,.034,fr]]);
 }
 k.sign("N",u,2.764,iz-.058,.75,.192,"KELUAR","#eaf7eb","#368578");
 const foot=(id,x,z,w,d,y)=>api.support({id:"dk6-"+id,x:ox+x,z:oz+z,w,d,y,priority:24+y,gradeAnchor:k.origin});
 const deck=(a,b,z,d,y,id)=>{const x=mid(a,b);k.box(x,mid(.013,y),z,b-a,y-.013,d,"#bcb8ae",S);k.plane("U",x,y+1e-3,z,b-a,d,"#dedad2",T);if(id)foot(id,x,z,b-a,d,y);};
 k.box(u,.073,mid(iz,hd-.0465),1.88,.115,hd-.0465-iz,"#aaa79b",S);foot("sill",u,mid(iz,hd+.8645),1.84,hd+.8645-iz,.1305);
 const st=fi+.5*pt,bkX=st+5*pt;deck(-ix,st,0,iz*2,fl,"front");deck(bkX,ix,0,iz*2,fl+10*rs,"landing");
 for(const s of sides){const z=s*mid(hlf,iz),d=iz-hlf,ai=s<0?"north":"south";for(let i=0;i<10;i++){const a=st+i*pt/2,y=fl+(i+1)*rs;deck(a,a+.5*pt,z,d,y,`${ai}-${i+1}`);planes(k,[["U",a+.023,y+3e-3,z,.033,d-.017,"#555962",M],["W",a-2e-3,y-.015,z,d-.017,.028,"#808083",M]]);}}
 k.block(mid(fi-pt*.5,bkX),0,bkX-fi+pt*.5,2*hlf);
 const trn={lite:k.lite,repeated:(key,mk,x,y,z,yaw=0,s=1,ik=null)=>k.repeated(key,mk,x,y,z,Math.PI+yaw,s,ik)};
 rows.forEach((hue,i)=>{
  const x=fi+i*pt,y=fl+2*i*rs;if(i)deck(x-.5*pt,x+.5*pt,0,2*hlf,y);k.contact(x,0,.605,2*hlf-.014,y+5e-3);k.box(x,y+.373,0,.077,.06,2*hlf-.19,"#282a32");
  for(let j=0;j<8;j++){const z=(j-3.5)*.544;fixedChair(trn,x,y,z,i===1&&(j===3||j===4)?rows[0]:hue,(j+2*i)%5===1||i===1&&j===4);if(i===1&&j===4)boxes(k,[[x-.146,y+.729,z-.07,.193,9e-3,.146,"#ede4ca",P,A,-.09],[x-.129,y+.739,z-.066,.103,9e-3,.012,"#284477",P,A,.28]]);}
 });
 const join=x=>2.64+1.04*Math.max(0,x+1.03)/(ix+1.03);let wlk=0;
 for(const [wx,wz,dx,dz,r,dr] of [[-ix,0,0,-1,iz],[0,-iz,1,0,ix],[ix,0,0,1,iz],[0,iz,-1,0,ix,true]]){
  const p=(u2,y,t)=>[wx+dx*u2-dz*t,y,wz+dz*u2+dx*t],runs=dr?[[-r,-u-.94],[-u+.94,r]]:[[-r,r]];
  for(const [a,b] of runs){
   const cp=u2=>join(wx+dx*u2),mh=Math.max(cp(a),cp(b)),pv=dx?(-1.03-wx)/dx:NaN,pts=a<pv&&pv<b?[a,pv,b]:[a,b],stp=k.lite?.081:.046,n2=Math.max(1,Math.round((b-a)/.81));
   for(let j=1;j<pts.length;j++)k.face([p(pts[j-1],.121,8e-3),p(pts[j],.121,8e-3),p(pts[j],cp(pts[j]),8e-3),p(pts[j-1],cp(pts[j-1]),8e-3)],"#c6cbd0",P,"scene",[.62,.62,1,1]);
   k.face([p(a,.121,.014),p(b,.121,.014),p(b,.211,.014),p(a,.211,.014)],"#7b7f83");
   for(let y=.229;y<mh-.018;y+=stp){const tp=Math.min(mh-.011,y+stp*.45),ct=tp>2.62?(tp-2.62)*(ix+1.03)/1.04-1.03:-1/0,lo=dx===1?Math.max(a,ct-wx):a,hi=dx===-1?Math.min(b,wx-ct):b;if(hi-lo>1e-3)k.face([p(lo,y,.011),p(hi,y,.011),p(hi,tp,.011),p(lo,tp,.011)],"#979fa6",P,"scene",[.59,.59,1,1]);}
   for(let i=0;i<=n2;i++){const q=a+.019+(b-a-.038)*i/n2;k.face([p(q-.013,.137,.018),p(q+.013,.137,.018),p(q+.013,cp(q+.013),.018),p(q-.013,cp(q-.013),.018)],"#e5e6e2",P,"scene",[.8,.85,1,.93]);}
  }
  const n=k.lite?18:32,eg=u2=>{const a=(wlk+r+u2)*tau/(4*(ix+iz)),lo=join(wx+dx*u2),sp=lid-lo,f=.275+.236*Math.cos(a*7-1.07),g=f+(.57+.386*Math.sin(a*5+1.69))*(1-f);return[lo-9e-3,lo+.021,lo+sp*f,lo+sp*g,lid].map(y=>p(u2,y,.022));};
  let pr=eg(-r);for(let j=1;j<=n;j++){const nx=eg(-r+2*r*j/n);for(let i=0;i<4;i++)k.face([pr[i],nx[i],nx[i+1],pr[i+1]],["#7b8995","#81b6de","#254c91","#b9c8da"][i]);pr=nx;}wlk+=r*2;
 }
 const cw=ix/6,cd=iz/6;k.plane("D",0,lid,0,2*ix,2*iz,"#bfc2bb");
 for(let i=-6;i<6;i++)for(let j=-6;j<6;j++)if((i+1)%4===0||i%4===0)k.plane("D",(i+.5)*cw,lid-4e-3,(j+.5)*cd,cw-.012,cd-.012,"#616e77");
 for(let i=-5;i<6;i++)planes(k,[["D",i*cw,lid-7e-3,0,.012,iz*2,"#858d8d"],["D",0,lid-.01,i*cd,ix*2,.012,"#858d8d"]]);
 for(const x of [-4*cw,0,4*cw])for(const z of [-3.5*cd,.5*cd,3.5*cd])ceilingLamp(k,x,lid-.042,z,1.187,.562);
 for(const x of [-2*cw,2*cw])for(const z of [-2*cd,2*cd]){k.box(x,lid-.042,z,.826,.079,.826,"#d7d4c9");planes(k,[["D",x,lid-.086,z,.716,.716,"#605f58"],["D",x,lid-.089,z,.573,.573,"#c8c7bc"]]);if(!k.lite)for(const s of sides)planes(k,[["D",x+s*.328,lid-.09,z,.014,.675,al],["D",x,lid-.091,z+s*.328,.644,.014,al]]);}
 const sx=-ix+.169,sz=-.44,bx=-ix+.299,bz=2.102,px=-2.748,pz=-.436,wd="#ddac7e";
 boxes(k,[[sx,4.41,sz,.127,.131,2.912,"#d2d7d5"],[sx,3.235,sz,.039,2.238,2.81,ch],[sx,2.097,sz,.078,.055,2.823,bk],[bx,fl+1.544,bz,.065,1.246,2.036,al],[bx+.068,fl+.925,bz,.103,.023,1.872,al],[px,fl+1.086,pz,.626,.047,.77,"#bb8d65",W],[px,fl+1.129,pz,.172,.038,.231,bk],[px,fl+1.226,pz,.047,.19,.039,ch],[px,fl+1.359,pz,.072,.304,.469,bk]]);
 for(const s of sides)boxes(k,[[sx,4.523,sz+s*1.26,.067,.209,.046,"#838d93"],[bx,fl+.544,bz+s*.82,.037,.911,.043,al],[bx,fl+.091,bz+s*.82,.465,.036,.052,al],[bx+.082,fl+.943,bz+.091*s,.022,.017,.128,s>0?"#436190":"#904150"],[px+s*.292,fl+.551,pz,.022,1.1,.743,wd,W]]);
 for(const s of sides)for(const t of sides)k.box(bx+.186*t,fl+.037,bz+s*.82,.058,.074,.059,ch);
 planes(k,[["E",sx+.023,3.235,sz,2.727,2.156,"#dfdfd8"],["E",sx+.028,3.235,sz,2.685,1.538,"#b6cbd2",L,R],["E",bx+.035,fl+1.544,bz,1.974,1.186,"#eeefed"],["E",px+.307,fl+.472,pz,.71,.071,ch],["E",px+.307,fl+.278,pz,.71,.034,ch],["W",px-.039,fl+1.359,pz,.44,.274,"#607a85",L,R]]);
 const drw=(u2,v,w2,h2,tn)=>k.plane("E",sx+.031,v,sz-u2,w2,h2,tn,L,R);drw(-.922,3.773,.562,.062,"#416988");
 for(let i=0;i<3;i++)drw(-.924+i*.037,3.6-i*.082,.554-i*.077,.022,"#688795");
 for(let n=0;n<3;n++){const a=.71-n*.151,b=.447-.091*n;for(const s of sides){drw(.403+s*a,3.217,.014,b*2,"#45617a");drw(.403,3.217+s*b,2*a-.014,.014,"#45617a");}}
 k.block(bx,bz,.49,2.06);k.contact(bx,bz,.579,2.156,fl+5e-3);k.solid(px,fl+.53,pz,.582,1.06,.726,wd,W);k.contact(px,pz,.813,.911,fl+5e-3);
 if(!k.lite){for(let i=0;i<8;i++)k.plane("E",px+.038,fl+1.41,pz-.084+.024*i,.01,.051,"#585963");const cb=[[0,1.277,.093],[.104,1.122,.342],[.17,1.121,.403],[.184,.624,.426],[.128,.197,.438],[.131,.017,.524],[-.148,.017,.55],[-.403,.017,.397],[-.486,.016,.243]];for(let i=0;i<2;i++){const p=cb.map(([a,b,c])=>[px+a-i*.063,fl+b,pz+c+i*.027]);for(let j=1;j<p.length;j++)k.beam(p[j-1],p[j],9e-3,bk);}}
 vine(k,3.369,4.504,iz-.054,1.55,"N");
 return{id:"teaching-dk6",displayName:"DK 6 \xB7 2023 interpretation",status:"photo-interior",referencePeriod:"2017 and 2023 teaching photographs; compressed geometry, route inferred",bounds:[ox-ix,oz-iz,ox+ix,oz+iz]};
}
function hippedRoof(k,x,z,w,d,base){
 const a=w/2,b=d/2,c=Math.min(a,b)*.39,out=[[-a+c,-b],[-a,-b+c],[-a,b-c],[-a+c,b],[a-c,b],[a,b-c],[a,-b+c],[a-c,-b]];
 const r=(sx,sz,y)=>out.map(([u,v])=>[x+sx*u,y,z+sz*v]),bot=r(1,1,base-.015),lip=r(1,1,base+.148),crn=r(.24,.105,base+1.45);
 for(let i=0;i<8;i++){const j=(i+1)%8;k.face([bot[j],bot[i],[x,base-.015,z]],fa,M);k.face([bot[i],bot[j],lip[j],lip[i]],fa,M);k.face([lip[i],lip[j],crn[j],crn[i]],rf,M);k.face([crn[i],crn[j],[x,base+1.45,z]],rf,M);k.beam(lip[i].map((v,ax)=>v+.02*(crn[i][ax]-v)),crn[i],.048,fa,M);}
}
function lectureShell(k,x,z,id,open=false,graded=false){
 const {solid,plane,box,sign}=k,h=id>=5?4.871:4.709,{hw,hd,roofW,roofD}=lectureShellPlan(id),es=id===1||id===4?-1:1,near=es>0?"S":"N",u=x+(id%2?1.971:-1.971),v=z+es*hd;
 if(!open){solid(x,h/2,z,hw*2,h,hd*2,br,B);box(x,.286,z,hw*2+.053,.49,hd*2+.079,bl);}
 for(const sx of sides){
  const ex=x+sx*(hw+.014);box(ex,2.492,z+es*(hd-.63),.168,5.012,.721,ind);
  for(const j of sides){const p=z+j*(hd-.997)*.47;plane(sx>0?"E":"W",ex+sx*3e-3,3.435,p,hd-.978,.756,"#3e5352",P,"scene",[.54,.55,1.42,1.26]);boxes(k,[[ex+sx*.043,3.252,p,.06,.036,hd-.947,sa],[ex+sx*.043,3.525,p,.06,.036,hd-.947,sa],[ex+sx*.067,3.881,p,.272,.086,hd-.734,ed]]);}
 }
 for(const sz of sides)for(const s of [-1,0,1]){const dx=x+s*2.226,zz=z+sz*hd;plane(sz>0?"S":"N",dx,3.451,zz+sz*.011,1.861,.625,"#3e5752",P,"scene",[.51,.55,1.22,1.04]);boxes(k,[[dx,3.465,zz+sz*.037,.052,.652,.042,"#959c95"],[dx,3.841,zz+sz*.128,2.044,.069,.342,bl]]);}
 box(x,h+.027,z,2*hw+.61,.427,2*hd+.668,fa);hippedRoof(k,x,z,roofW,roofD,h+.2405);
 if(!open){box(u,1.336,v+es*.036,1.947,2.613,.092,bl);for(const sx of sides){planes(k,[[near,u+sx*.426,1.341,v+es*.091,.832,2.369,"#68756f"],[near,u+sx*.426,1.732,v+es*.101,.69,.81,"#33474b"]]);box(u+sx*.094,1.176,v+es*.129,.046,.331,.047,"#bcbdbc");}}
 boxes(k,[[u,2.85,v+es*.325,2.676,.15,.891,ed],[u,2.914,v+es*.374,2.763,.058,1.043,lt],graded&&id===3?[u,-.024,v+.221,2.215,.117,.535,"#aaa79b",S]:[u,.072,v+es*.409,2.215,.117,.911,"#aaa79b",S]]);
 sign(near,x+(id%2?-1.832:1.832),1.967,v+es*.03,1.687,.565,"DK "+id,"#f9f5ef","#243255");
 if(id!==3&&id!==1&&id!==4)for(const sx of sides){boxes(k,[[u+sx*1.048,.398,v+es*.529,.041,.686,.07,lt],[u+sx*1.048,.764,v+es*.438,.041,.048,.805,lt]]);k.block(u+sx*1.048,v+es*.438,.051,.807);}
 if(open)return{hw,hd,h,u};if(id===3||id===7)vine(k,x-hw-.089,h-.08,z-.245,2.8,"W");if(id===5||id===8)for(let i=-1;i<=1;i++)grove(k,x+i*.68,.052,z-hd-.29,.569);
}
function dk2(k,api){
 const {box,block,solid,sign,plane}=k,h=5.438;box(0,.057,0,9.28,.128,7.604,"#aaa096",S);plane("U",0,.124,0,9.138,7.536,lt,T);
 for(const s of sides){
  const sd=s>0?"E":"W",ins=s>0?"W":"E",nr=s>0?"S":"N",inr=s>0?"N":"S",z=3.709*s;
  solid(s*4.578,h*.5,0,.227,h,7.632,br,B);plane(ins,s*4.455,h*.5,0,7.335,h-.201,sk);
  boxes(k,[[4.728*s,2.688,-2.917,.261,5.411,.821,ind],[4.713*s,.303,0,.075,.465,7.609,bl],[2.522,4.014,z,1.601,2.864,.243,br,B],[1.744,1.366,z,.067,2.535,.272,ind],[3.299,1.366,z,.067,2.535,.272,ind],[2.523,2.614,z,1.603,.106,.301,ed],[2.52,2.939,z+s*.273,2.776,.131,.907,ed],[2.52,3.026,z+s*.343,2.849,.056,1.023,lt],[2.52,.069,z+s*.229,2.087,.123,.72,"#aaa391",S],[-3.912,2.631,z+s*.197,.653,5.467,.172,ind]]);
  for(const dz of [-1.991,0,1.991]){plane(sd,s*4.715,3.885,dz,1.714,.692,"#435956",P,"scene",[.47,.49,1.25,1.18]);boxes(k,[[s*4.828,4.309,dz,.366,.115,1.956,ind],[s*4.743,3.878,dz,.039,.661,.063,lt]]);}
  for(const [x,w] of [[-1.427,6.313],[3.936,1.267]]){solid(x,h*.5,z,w,h,.243,br,B);plane(inr,x,2.675,z-s*.131,w,5.161,sk);box(x,.291,z+s*.142,w,.48,.067,bl);}
  plane(inr,2.522,4.043,z-s*.134,1.601,2.789,sk);sign(inr,2.524,2.787,z-s*.147,.871,.212,"KELUAR","#eaf7eb","#368578");sign(nr,1.099,1.969,z+s*.133,1.067,.481,"DK 2","#f1f4f7","#1d2950");
  for(const x of [-3.439,-1.23,.972,3.173]){plane(nr,x,3.891,z+s*.138,1.793,.691,"#41575b",P,"scene",[.52,.53,1.38,1.06]);boxes(k,[[x,4.308,z+s*.244,2.08,.095,.329,ind],[x,3.899,z+s*.154,.067,.705,.032,lt]]);}
  if(s<0)for(const a of sides){box(2.521+a*.978,.465,z+s*.772,.051,.821,.051,lt);k.beam([2.521+a*.978,.997,z+s*.162],[2.521+a*.978,.867,z+s*.974],.045,lt);block(2.521+a*.978,z+s*.557,.053,.863);}
  const z2=s*3.557,x2=s*4.438;for(const e of sides)box(e*4.418,2.627,z2,.129,4.974,.112,"#86b8bc");
  for(const xx of [-3.746,-2.042,-.355,1.028]){const y=xx<0?3.759:3.117,dy=5-y;planes(k,[[inr,xx,y+dy*.5,z2,.142,dy,"#3178aa"],[inr,xx+(xx>0?-.409:.572),y,z2-s*4e-3,xx>0?.969:1.278,.149,"#246395"]]);}
  planes(k,[[inr,-1.347,1.064,z2,6.096,1.9,"#c6cfca",T],[inr,3.896,1.056,z2,.988,1.89,"#cfd1c9",T],[inr,-1.364,3.012,s*3.284,1.399,.081,"#394944"],[ins,x2,1.031,0,7.086,1.841,"#cad6cf",T]]);
  for(let j=0;j<13;j++)plane(inr,-1.326,.208+j*.14,z2-s*.013,6.011,.018,"#a1b7ae");
  boxes(k,[[-1.359,3.106,s*3.419,1.638,.346,.255,"#e9eae1"],[-.202,3.172,s*3.505,.099,.394,.097,"#333b40"]]);
  for(const j of [-2,0,2])planes(k,[[ins,x2,4.318,j*1.407,.162,1.39,"#276599"],[ins,x2-s*7e-3,3.644,j*1.407+(j<0?.342:-.342),.841,.149,"#2669a2"]]);
 }
 boxes(k,[[0,5.367,0,9.841,.429,8.294,fa],[0,5.101,0,9.21,.116,7.418,"#c8c6be"],[4.356,3.341,0,.062,2.099,3.655,"#444542"],[4.323,4.438,0,.174,.094,3.847,lt],[3.736,.963,-.232,.557,.067,1.66,"#cbbea8"],[3.741,.536,-.929,.5,.832,.069,"#787e7a"],[3.741,.536,.458,.5,.832,.069,"#787e7a"],[3.748,.728,.795,.612,1.199,.673,"#a47e56",W],[3.763,1.389,.798,.654,.139,.69,"#616b69"]]);
 hippedRoof(k,0,0,dk2Roof.w,dk2Roof.d,5.5815);
 if(api)installLectureBank(k,api);else for(const s of sides){const cz=s*1.933;for(let r=0;r<6;r++){const x=1.099-.907*r,y=.135+r*.095;boxes(k,[[x,mid(y,.119),cz,.909,y-.114,2.269,"#ccbfa8",T],[x,y+.096,cz,.07,.191,2.206,"#383e40"]]);for(let j=0;j<4;j++)chair(k,x,y,s*(1.091+.552*j),0,"lecture",cols[(j+5*r+(s>0?2:1)+(r%3===0?3:1))%6]);}k.contact(-1.22,cz,6.809,3.448,.128);block(-1.224,cz,5.525,2.265);}
 for(let c=0;c<14;c++)for(let r=0;r<12;r++)plane("D",(c-6.5)*.635,5.021,(r-5.5)*.594,.621,.581,c<6&&r%4<2||c>7&&r>1&&r<10?"#555e63":"#adb6b7");
 for(const x of [-3.245,-1.165,1.121,3.399])for(const z of [-2.276,0,2.276])ceilingLamp(k,x,4.965,z,1.056,.463);
 plane("W",4.311,3.336,0,3.533,1.973,"#e2ebe8",P,"scene",[.83,.91,1.11,1.04]);
 for(const s of sides){box(4.104,1.383,s*2.007,.086,1.164,2.674,"#8e9997");plane("W",4.053,1.386,s*2.007,2.571,1.081,"#dce6e0");for(const d of sides)boxes(k,[[4.104,.49,s*2.007+1.184*d,.038,.726,.042,"#68736f"],[4.104,.189,s*2.007+1.184*d,.452,.057,.065,"#666d69"]]);block(4.104,s*2.007,.459,2.67);}
 block(3.815,.031,.799,2.229);if(!api)box(.334,1.013,.938,.224,.029,.179,"#dbd3b8",P,A,-.19);fallen(k,2.687,.147,2.567,1.688,14);vine(k,1.706,4.501,3.445,2.64,"N");
}
function installLectureQuadrangle(...args){return buildNow(installLectureQuadrangleStages(...args));}
export function* installLectureQuadrangleStages(kit,map,api=null){
 const zones=[];
 for(const [grp,lo,hi] of [["DK 1\u20134",1,4],["DK 5\u20138",5,8]]){
  const org=map(277.44,lo===1?565.69:463.38),k=kit.district(grp+" \xB7 lecture court",org,7490+lo);
  for(const [id,u,v] of lectureMap){if(id===2||id<lo||id>hi)continue;const [x2,z2]=map(u,v);if(id===6&&api?.dk6){const h=kit.district("DK 6 \xB7 2023 interpretation",[x2,z2],27164);zones.push(installDk6(h,api,lectureShell(h,0,0,6,true)));h.finish();}else lectureShell(k,x2-org[0],z2-org[1],id,false,!!api);yield;}
  k.finish();yield;
 }
 const [,px,py]=lectureMap.find(([id])=>id===2),[x,z]=map(px,py),int=kit.district("DK 2 \xB7 representative lecture room",[x,z+dk2Roof.zOffset],91131);
 dk2(int,api);int.finish();return zones;
}
export{installLectureQuadrangle,lectureMap};
