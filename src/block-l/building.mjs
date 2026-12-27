import {AF,CR,CT,H,MT,PI,PL,PR,RB,SH,SL,boxes,pieces} from "./kit.mjs";
import {rampScreenX,subtractEntryFloor} from "./front-pocket.mjs";
const cr=0xefeadd,st=0xc8c9c2,ir=0x696b6c,ed=0x8d8a83,rr=0xb34d42,ox=0xa5473d;
export const yumFloorParts=hr=>[["yum-rear",-61.36,-45.81,-23.35,-6.41],["yum-east",-45.81,-40.79,-13.47,7.15],["yum-hall",-57.03,-45.81,-6.41,7.15],["yum-south",-57.03,-48.8,7.15,20.44],["yum-foyer",-48.8,-40.79,7.15,20.44]].flatMap(([id,...r])=>(hr?subtractEntryFloor(...r):[r]).map((b,i)=>[i?id+"-"+i:id,...b]));
function flooring(k){
 for(const [id,x0,x1,z0,z1] of yumFloorParts(k.a.highRelief)){k.support(id,x0,x1,z0,z1);k.box((x0+x1)/2,-.123,(z0+z1)/2,x1-x0,.23,z1-z0,0xb4b3a9,CT);}
 const pv="pavers",ck="checker";
 for(const [x0,x1,z0,z1,s,tn] of [[-61.36,-45.81,-23.35,-19.5,CR],[-61.36,-58.2,-19.5,-6.41,CR],[-58.2,-55.8,-19.5,-6.41,ck],[-55.8,-52.5,-19.5,-17.7,ck],[-55.8,-52.5,-17.7,-6.41,CR],[-52.5,-45.81,-19.5,-6.41,CR],[-57.03,-55.8,-6.41,4.8,ck],[-55.8,-45.81,-6.41,4.8,CR],[-57.03,-45.81,4.8,7.15,CR],[-57.03,-48.8,7.15,20.44,CR],[-48.8,-44.13,7.15,11.19,CR],[-45.81,-43.2,-13.47,7.15,pv],[-43.2,-40.79,-13.47,7.15,CR,0xf4e0d0],[-44.13,-40.79,7.15,11.19,pv],[-48.8,-40.79,11.19,20.44,pv]])
  for(const r of k.a.highRelief?subtractEntryFloor(x0,x1,z0,z1):[[x0,x1,z0,z1]])k.horizontal(...r,0,tn??(s===pv?0xf9f5ed:0xe7e5de),s,s===pv?1.99:2.4);
 for(const [x,z,w,d] of [[-48.92,15.8,.22,9.22],[-55.2,18.87,3.52,.18],[-52.16,17.65,6.35,.19],[-55.24,7.11,3.51,.17],[-46.15,.87,.18,12.57],[-46.15,-9.99,.18,6.94],[-46.03,11.11,5.52,.13]])k.horizontal(x-w/2,x+w/2,z-d/2,z+d/2,18e-4,0xd89b87,CR);
}
function pier(k,x,z,h=3.2,sz=.368,inn=true){
 const s=sz+.041,cl="column";
 if(inn){boxes(k,[[x,h/2,z,s,h,s,0xc8b9a7,cl],[x,.064,z,s+.018,.128,s+.018,0x79726d,PL]]);if(x===-53.41){const sd=s/2+.003,f=z<-8||z>8?"lunchPoster":"bluePoster";k.artFace(f,x+sd,1.61,z,.253,.398,H);k.artFace(f,x,1.61,z-sd,.253,.398,PI);}}
 else boxes(k,[[x,(h+1.62)/2,z,sz,h-1.62,sz,cr,cl],[x,.81,z,s,1.62,s,0x9c958d,cl],[x,.053,z,s+.018,.106,s+.018,0x6f6963,PL],[x,1.62,z,s+.006,.022,s+.006,0xd8d3ca,PL]]);
 k.contact(x,z,sz+.59,sz+.6);k.solid(x,z,s+.018,s+.018);
}
function ridge(k,x0,x1,z0,z1,y,rs,c=rr){
 const x=(x1+x0)*.5,z=(z1+z0)*.5,r=y+rs,L=z1-z0;
 for(const a of [x0,x1]){k.panel([[a,y,z0],[a,y,z1],[x,r,z1],[x,r,z0]],c,RB,[z0/1.82,0,z1/1.82,1]);boxes(k,[[a,y-.072,z,.118,.177,L+.08,0xd4c7b8],[a,y-.199,z,.097,.072,L+.08,0x81574e]],MT);for(const v of [z0,z1]){k.bar([a,y,v],[x,r,v],.133,ox,MT);k.panel([[a,y,v],[x,r,v],[x,y,v]],0xb35548,RB);}}
 boxes(k,[[x,r+.025,z,.184,.097,L+.17,0xae5341,MT],[x,y-.108,z,x1-x0-.053,.145,L,0xa5a29a,CT]]);
}
function louvers(k,x,z,sp,h,b,e=false){
 const w=e?.062:sp,d=e?sp:.062,n=Math.max(2,Math.round(h/.115));k.box(x,b+h/2,z,w,h,d,0x394249,MT);
 for(let i=0;i<n;i++)k.box(x+(e?-.045:0),b+(i+.5)*h/n,z+(e?0:.045),e?.115:w,.049,e?d:.115,0x818687,MT);
}
function lattice(k,x,z,w,h){
 const n=Math.max(3,Math.round(h/.156)),sn=Math.ceil(w/.63);k.box(x,.095,z,.167,.19,w,0xd8cbac);
 for(let i=0;i<n;i++)k.box(x,.19+(.5+i)*(h-.2)/n,z,.166,.07,w,i%3?0xb45e3b:0xaa5337);
 for(let j=0;j<=sn;j++)k.box(x,h/2,z+w*(j/sn-.5),.143,h,.049,0x914628);k.solid(x,z,.17,w);
}
function northernService(k){
 for(const w of [[-59.05,1.95,-21.44,4.6,4.19,1,0xd3c8b7],[-51.32,1.59,-21.43,10.94,3.44,.93,cr],[-61.19,1.75,-13.11,.33,4.68,17.53,0xd6cabb],[-59.02,1.63,-5.49,4.7,3.52,2,0xded8c8],[-65.07,1.14,-7.41,.25,5.91,5.44,0xddd8cb],[-63.24,1.1,-9.99,4.05,5.65,.26,0xddd8cb],[-63.26,1.1,-4.72,4.04,5.65,.26,0xddd8cb],[-63.2,.268,-4.52,1.39,2.34,.11,ir,MT]])k.wall(...w);
 k.solid(-63.27,-7.34,3.92,5.35);
 boxes(k,[[-63.27,2.07,-7.34,3.89,3.82,5.33,0xb9ad9e],[-65.26,.716,-7.32,.17,.23,5.4,cr],[-63.19,.715,-4.52,4.22,.22,.18,cr],[-63.19,3.535,-7.39,4.48,.277,5.99,0xd2c7b7],[-63.22,.036,-4.443,.017,2.19,.039,0xd7ccae,MT],[-58.99,1.29,-21.97,2.33,2.61,.091,ed,MT],[-57.05,2.696,-22.23,8.43,.12,.92,0xc4bdb3,MT],[-49.86,2.25,-20.899,3.966,1.236,.166,0x1b2123,MT],[-49.237,.075,-20.944,6.74,.15,.062,0x817a72,MT],[-53.56,3.895,-13.47,3.95,.16,3.52,0x677e81,MT]],CT);
 for(let i=0;i<4;i++){const z=-21.65+i*2.82;boxes(k,[[-61.443,1.866,z+1.42,.081,3.97,2.87,0xffffff,"clay"],[-61.52,1.46,z,.204,4.96,.219,0xe2d9c9,CT]]);louvers(k,-61.504,z+1.42,2.42,.82,2.45,true);}
 for(let i=0;i<3;i++){const x=-64.62+1.25*i;k.box(-65.26,1.1,-9.76+i*2.47,.18,5.6,.21,cr,CT);pieces(k,[["drum",x,4.73,-8.54,.39,1.95,.39,0xa8ada9],["drum",x,5.58,-8.54,.49,.104,.49,0x8f9696],["cone",x,5.89,-8.54,.71,.24,.71,0xc4c6bd]],null,MT);}
 for(let i=0;i<2;i++){const z=-8.51+i*2.47,x=-59.55+i*1.12;boxes(k,[[-65.217,1.33,z,.038,3.92,2.27,0xffffff,"clay"],[x,1.23,-22.03,1.06,2.42,.05,0x607176,MT],[x,1.5,-22.065,.848,1.145,.03,0x405059,MT]]);louvers(k,-65.25,z,2.04,.96,1.42,true);louvers(k,-65.25,z,1.89,.77,-.39,true);}
 louvers(k,-63.34,-4.55,2.72,1.18,1.67);ridge(k,-65.56,-61.2,-10.35,-4.25,3.81,.337,ox);k.artFace("dfm",-59,2.97,-22.06,1.22,.57,PI);
 for(let i=0;i<4;i++){const x=-55.41+i*2.29;boxes(k,[[x,1.771,-21.935,2.136,1.29,.12,0x6a807f],[x,1.61,-22.02,.063,1.74,.06,0xd6d1c5],[x,1.38,-22.02,2.146,.068,.06,0xe7ddce],[-54.98+i*.935,4.03,-13.47,.14,.174,3.48,0xd0cbbf]],MT);}
 k.set(PR);k.artFace("yum",-49.86,2.25,-20.81,3.86,1.13,0,"screen");k.set(AF);k.artFace("yum",-49.86,2.25,-20.811,3.86,1.13,0,"poster",0x77716a);k.set(SH);
 for(let i=0;i<6;i++){const x=-60.34+i*2.439;boxes(k,[[x,3.614,-23.3,2.32,.75,.113,0x747c76],[x,3.713,-23.4,2.31,.094,.084,cr],[x,3.614,-23.41,.055,.745,.075,cr]],MT);}
 ridge(k,-61.59,-45.43,-23.67,-15.18,4.154,.822);ridge(k,-61.59,-45.43,-11.76,-6.19,4.154,.836);
 for(const [xE,xM] of [[-61.59,-55.46],[-45.43,-51.67]]){k.panel([[xE,4.154,-15.18],[xE,4.154,-11.76],[xM,4.8,-11.76],[xM,4.8,-15.18]],rr,RB,[0,0,2.02,1]);k.box(xM,4.348,-13.47,.124,.89,3.424,0xa05c50,MT);}
 for(const z of [-15.18,-11.76])k.box(-53.57,4.35,z,3.89,.97,.111,0x8d5f4e,MT);
}
function spine(k){
 for(const [z,w] of [[-19.31,2.58],[-15.07,3.02],[-8,.88],[-5.52,1.62],[-.08,2.55],[3.56,1.99]])lattice(k,z<-12?-46.43:-45.96,z,w,2.66);
 for(const z of [-20.67,-16.84,-12.36,-7.66,-2.32,1.28,4.82])pier(k,z<-12?-46.51:-45.96,z,3.79,.275);
 for(const z of [-16.84,-12.36,-7.66,-3.2,1.28,9.29,13.81])pier(k,-53.41,z,3.22,.343);
 for(const z of [-5.92,-1.14,3.92,9.61,14.08,18.72])pier(k,-56.82,z,3.936,.29,false);
 for(const [z,w] of [[-3.53,4.34],[1.33,4.5],[11.84,4.09],[16.46,4.2]])lattice(k,-56.81,z,w,1.18);
 const pots=[0xf0c419,0xd6352e,0x5aa83c,0xf3d13d,0x3c8e3c,0xc82d28],gr=[0x38773b,0x7eb646,0x419645,0x6eae37,0x2f7735,0x92be54],px=-56.71;
 for(const [z,w] of [[-2.9,3.16],[1.33,4.5],[11.84,4.09],[16.4,4.24]]){
  k.set(SH);k.box(px,3.15,z,.08,.08,w-.08,0xe8e5dc,CT);k.set(SL);
  const cols=Math.max(3,Math.round(w/(k.lite?1:.54))),rows=k.lite?2:3;
  for(let c=0;c<cols;c++){
   const pz=z-(w-.44)*.5+(c+.5)*(w-.44)/cols;for(const s of [-1,1])k.box(px,2.33,pz+s*.095,.009,1.64,.009,0x5d6157,MT);
   for(let r=0;r<rows;r++){
    const py=1.51+r*(k.lite?.68:.46),col=pots[(c*3+r*5)%6],tn=c*1.37+r*2.3,rg=(lv,rd)=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([dx,dz])=>[px+dx*rd,lv,pz+dz*rd]),bs=rg(py-.14,.066),sh=rg(py-.023,.095),rm=rg(py,.104);
    k.panel([...bs].reverse(),col,undefined,undefined,.65);k.panel(rm,0x392b1c);
    for(let i=0;i<4;i++){const n=(i+1)%4;k.panel([bs[i],bs[n],sh[n],sh[i]],col,undefined,undefined,[.62,.62,.94,.94]);k.panel([sh[i],sh[n],rm[n],rm[i]],col,undefined,undefined,[1,1,1.26,1.26]);}
    for(let i=0;i<6;i++){const a=tn+i*PI/3,dx=Math.cos(a),dz=Math.sin(a),rc=i%2?.073:.145,rs=i%2?.157:.076,lf=(rd,h,s)=>[px+dx*rd-dz*s,py+h,pz+dz*rd+dx*s];k.panel([lf(0,0,0),lf(rc*.53,rs*.74,-.037),lf(rc,rs,0),lf(rc*.53,rs*.74,.037)],gr[i],undefined,undefined,[.45,.87,1.3,1]);}
   }
  }
 }
 k.set(SH);k.artFace("bluePoster",-47.96,1.56,7.648,.72,1.24,PI);k.box(-46.9,2.26,7.655,.86,.54,.06,0x1b2025,MT);
 k.set(PR);k.artFace("wallTv",-46.9,2.26,7.618,.78,.46,PI,"screen");k.set(SH);
 for(const z of [-7.86,-2.29,2.33])k.box(-45.975,3.012,z,.176,.308,z<-6?1.99:3.87,cr,CT);
 for(const [x,z,d] of [[-56.78,-1.04,10.72],[-56.78,13.61,10.64],[-46.064,-10.106,19.9]]){boxes(k,[[x,3.44,z,.126,.437,d,0x615955,MT],[x,3.811,z,.284,.236,d,cr,CT]]);for(let i=0;i<4;i++)k.box(x-.048,3.27+i*.104,z,.241,.026,d,0xbdafa0,MT);}
 for(const [x0,x1,z0,z1] of [[-60.96,-45.86,-20.92,-6.41],[-56.82,-45.86,-6.41,7.75],[-56.82,-48.78,7.75,18.72]]){k.box((x0+x1)/2,3.256,(z0+z1)/2,x1-x0,.119,z1-z0,0xc3c9cc);k.horizontal(x0,x1,z0,z1,3.19,0xffffff,"acoustic",4.8);}
 for(const r of [[-57.184,-45.739,-6.54,4.91,3.96,.71],[-57.184,-48.985,7.59,19.15,3.96,.61,ox],[-48.61,-44.38,7.66,10.77,3.8,.41],[-53.27,-49.12,4.81,7.81,4.232,.295,ox]])ridge(k,...r);
 for(const x of [-56.8,-52.72,-49.21,-46.11]){k.box(x,3.27,6.32,.145,.183,3.12,0xdcd8ca,MT);for(let j=0;j<3;j++)k.bar([x,3.36,4.79+j],[x,3.86,5.67+j],.052,st);}
 boxes(k,[[-51.53,3.969,6.335,11.76,.098,3.11,0xcacbc1,RB],[-52.8,3.39,18.76,8.48,.627,.263,cr,CT],[-52.86,3.29,19.4,8.11,.14,1.39,0xd3d2c5,RB]]);
 for(const z of [4.85,7.72])boxes(k,[[-51.48,3.63,z,11.54,.671,.153,0xd9cebd],[-51.49,3.16,z,11.32,.275,.132,cr]],CT);
 for(const x of [-54.22,-51.48,-49.03]){pier(k,x,18.51,3.41,.259);k.bar([x,2.672,18.82],[x,3.189,19.92],.057,0x888276);}
 for(const x of [-53.13,-50.98]){boxes(k,[[x,.443,18.45,1.63,.083,.405,0xb4ae96],[x-.6,.199,18.45,.115,.401,.302,0xa79d8b],[x+.6,.199,18.45,.115,.401,.302,0xa79d8b]],CT);k.solid(x,18.45,1.63,.405);}
 for(const [x,z] of [[-58.82,-17.25],[-59.65,-13],[-58.97,-9.93]])boxes(k,[[x,4.97,z,.61,1.72,.52,0xa7aaa5],[x+.23,5.83,z,1.08,.37,.55,0xb9bab5],[x+.72,5.47,z,.31,.44,.471,0x939b98]],MT);
}
export function eastShed(k){
 const roof=(x0,x1,z0,z1,y0,y1,bays,fr=true)=>{
  const md=(x0+x1)/2,y=(y0+y1)/2,w=x1-x0,run=(z1-z0)/bays;k.panel([[x0,y0,z0],[x0,y0,z1],[x1,y1,z1],[x1,y1,z0]],z0===-2.62?0x265a46:0xf6f6ed,RB,[z0/1.48,0,z1/1.48,1]);
  for(let i=0;i<=bays;i++){
   const z=z0+run*i,sp=w/7;k.bar([x0,y0-.066,z],[x1,y1-.066,z],.118,st);k.bar([x0,y0-.518,z],[x1,y1-.518,z],.084,0xe1e0d2);
   for(let j=0;j<7;j++){const x=x0+j*sp;k.bar([x,y0+(y1-y0)*j/7-(j%2?.469:.126),z],[x+sp,y0+(y1-y0)*(j+1)/7-(j%2?.126:.469),z],.052,0xdadbd4);}
   if(i===0||i===bays)k.box(md,y-.126,z,w,.102,.123,0xe6e3d9,MT);if(fr){pier(k,-40.84,z,y1-.24,.219,false);k.bar([-40.84,y1-1.06,z],[-41.52,y1-.534,z],.078,0x959696);}
   if(i<bays)for(let j=1;j<5;j++)k.bar([x0,y0-.098,z+run*j/5],[x1,y1-.098,z+run*j/5],.067,0xd8d9d2);
  }
  for(const [x,sy] of [[x0,y0],[x1,y1]])boxes(k,[[x,sy-.142,(z0+z1)/2,.09,.326,z1-z0+.13,st],[x,sy-.33,(z0+z1)/2,.144,.123,z1-z0+.13,0x989f9f]],MT);
 };
 for(const r of [[-46.018,-40.76,-13.339,-4.81,4.85,4.58,2],[-46.018,-40.76,-4.81,-2.62,3.72,4.58,1,false],[-46.018,-40.76,-2.62,4.04,4.71,4.58,2],k.a.highRelief?[-46.018,rampScreenX-.14,4.04,10.85,4.71,4.58,1,false]:[-46.018,-40.76,4.04,10.85,4.71,4.58,2,false],[-48.871,-40.76,10.85,19.748,5.816,5.535,2]])roof(...r);
 boxes(k,[[-41.05,4.761,10.86,.111,1.008,.117,st],[-45.914,4.801,10.85,.105,.986,.114,st],[-40.933,2.31,-13.28,.067,4.6,.067,ir],[-40.933,2.31,19.67,.067,4.6,.067,ir]],MT);
}
const building=k=>{k.set(SH);flooring(k);northernService(k);spine(k);eastShed(k);};
export{building,pier};
