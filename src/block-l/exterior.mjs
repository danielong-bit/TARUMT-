import {drop,flight,ramp} from "./front-pocket.mjs";
import {campusProfile} from "../campus-height.mjs";
import {top,tile} from "./placement.mjs";
import {CR,CT,DR,H,LM,MT,PL,PR,PT,RB,SH,boxes,pieces} from "./kit.mjs";
const wh=0xf6f5ed,mt=0xbac6c9,dk=0x293842,bl=0x123e78;
function upper(k){
 const {box,bar,artFace,panel}=k,x=-46.3,s=10.85;
 for(const z of [-16.84,-12.36,-7.66,-2.32,1.28,4.82])box(-46.51,4.395,z,.26,1.21,.26,wh,CT);
 for(const z of [-18,-12,-6,0,6,11])box(-46.25,7.91,z,.15,.5,.16,wh,MT);
 boxes(k,[[-46.29,4.57,-4.425,.16,.86,30.55,wh],[-56.71,4.57,-4.1,.16,.86,31.2,wh],[-51.55,4.75,10.8,10.1,.5,.1,wh],[-51.55,5.09,-4.1,10.5,.18,31.2,wh],[-51.55,5.52,-4.1,10.5,.68,31.2,0xb86d4c,"clay"],[-51.55,6.76,-4.1,10.5,1.8,31.2,0xf2efe4],[x+.1,7.6,-11.9,.2,.96,15.6,wh],[x+.11,7.42,3.7,.22,.62,15.6,wh],[-40.72,3.77,15.3,.12,.52,8.74,bl,MT],[-40.69,3.47,15.3,.14,.065,8.78,0xe6be2e,MT],[-40.69,4.07,15.3,.14,.065,8.78,0xe6ebe6,MT]],CT);
 panel([[-46.19,4.16,-4.8],[-46.19,4.16,s],[-46.19,4.96,s],[-46.19,4.96,-4.8]],0xb4bba8,RB,[0,0,10,1]);
 for(let i=0;i<10;i++){const z=-18.14+3.12*i;boxes(k,[[x+.04,6.44,z,.08,1.17,2.78,dk],[x+.11,6.44,z,.035,.045,2.78,0xf5f4ec],[x+.15,5.82,z,.28,.1,2.91,wh,CT]],MT);for(const o of [-.69,0,.69])box(x+.1,6.44,z+o,.04,1.17,.048,0xf5f4ec,MT);if(!k.lite)for(const dy of [-.34,.34])box(x+.11,6.44+dy,z,.03,.032,2.78,0xf5f4ec,MT);if(i%2===0)box(x+.085,6.42,z-1.49,.17,2.48,.14,wh,CT);}
 for(const az of [.05,1.4,2.75,4.1,5.45]){boxes(k,[[x+.39,7.38,az,.34,.5,.68,0xe6e7e2],[x+.565,7.38,az-.1,.02,.34,.34,0x2a3136],[x+.24,7.11,az-.24,.34,.04,.04,0x6e7578],[x+.24,7.11,az+.24,.34,.04,.04,0x6e7578]],MT);if(!k.lite)for(const dy of [-.29,-.25])box(x+.31,7.38+dy,az,.24,.03,.58,0x8a9194,MT);}
 artFace("estates",x+.226,7.59,-11.9,12.8,.84,H);artFace("yes",-40.637,3.77,15.3,8.65,.48,H);
 for(const sd of [-1,1]){const ed=-51.55+sd*6.52;panel([[ed,8.25,-20.72],[ed,8.25,12.5],[-51.55,9.17,12.5],[-51.55,9.17,-20.72]],wh,RB,[0,0,24,1]);box(ed,8.16,-4.11,.095,.18,33.22,wh,MT);for(let i=0;i<=10;i++){const z=-19.7+i*3.12,pt=n=>[ed-sd*n*6.52/6,8.14+(n%2?n*.15:0),z];bar([ed,8.18,z],[-51.55,9.1,z],.11,wh);bar([ed,8.14,z],[-51.55,8.14,z],.09,wh);for(let j=0;j<6;j++)bar(pt(j),pt(j+1),.055,wh);}}
 for(const z of [-19.7,11.5]){box(-51.55,6.45,z+Math.sign(z)*.05,9.84,1.17,.1,dk,MT);for(let n=-4;n<=4;n++)box(-51.55+n,6.45,z+Math.sign(z)*.13,.059,1.17,.06,mt,MT);}
 for(const z of [11.21,14,17,19.45])box(-40.72,4.57,z,.053,.95,.054,wh,MT);
}
function kapcai(k,z,c){
 const y=.58,x=-41.57,at=(u,h,v=0)=>[x+u*Math.sin(y)+v*Math.cos(y),drop+h,z+u*Math.cos(y)-v*Math.sin(y)];
 for(const u of [-.57,.57])pieces(k,[[...at(u,.285),.57,.117,.57,0x202327,MT,y,0,H],[...at(u,.285),.39,.13,.39,mt,MT,y,0,H],[...at(u,.285),.28,.14,.28,dk,MT,y,0,H]],DR);
 k.bar(at(-.57,.29),at(.28,.47),.084,dk);k.bar(at(.57,.285),at(.35,1.05),.072,mt);
 boxes(k,[[...at(-.2,.585),.32,.19,.81,c,PL,y],[...at(-.29,.744),.36,.125,.78,0x20232b,PL,y],[...at(.36,.728),.35,.44,.22,c,PL,y,-.22],[...at(.4,.937),.25,.14,.14,wh,PL,y],[...at(.34,1.04),.65,.045,.05,dk,MT,y]]);k.solid(x,z,.62,1.74,y);
}
function terrace(k){
 const {box,horizontal,solid,support,panel}=k,ed=-42.4;
 for(const [a,b] of [[-12.52,flight.north-.06],[flight.south+.06,ramp.north-.06]]){
  const len=b-a,md=(a+b)/2,n=Math.ceil(len/1.52);horizontal(ed,-40.79,a,b,drop,0xffe6c2,CR,2.2);support("estates-"+(a<-5?"parking":"seats"),ed,-40.79,a,b,drop);
  boxes(k,[[-41.595,drop-.62,md,1.61,1.22,len,0xd7c7b5,CT],[-40.36,drop+.004,md,.22,.008,len,0x1d2226],[-40.82,drop+2.43,md,.06,.11,len,0x1f5633],[ed,drop+.16,md,.06,.06,len,mt],[ed,drop+1.01,md,.06,.06,len,mt]],MT);solid(ed,md,.1,len);
  if(a<-5){boxes(k,[[-41.595,drop+.16,a,1.61,.06,.06,mt],[-41.595,drop+1.01,a,1.61,.06,.06,mt],[-40.8,drop+.5,a,.06,1,.06,mt],[-40.8,drop/2,-12.985,.15,drop,.93,wh,CT]],MT);solid(-41.595,a,1.61,.08);solid(-40.8,-12.985,.15,.93);}
  for(let i=0;i<n*2;i++){const z=a+(i+.5)*len/(n*2);panel([[-41.54,drop+.016,z-.29],[-41.83,drop+.016,z],[-41.54,drop+.016,z+.29],[-41.25,drop+.016,z]],0xb36445,CR);box(-40.13,drop+.026,z,.14,.052,len/(2*n)-.01,i%2?0xf5f5ef:0x1d2226,CT);}
  for(let i=0;i<len/.12-1;i++)box(-40.36,drop+.011,a+.06+i*.12,.22,.006,.038,0x616769,MT);
  panel([[-42.44,drop+2.68,a],[-42.44,drop+2.68,b],[-40.82,drop+2.48,b],[-40.82,drop+2.48,a]],0x2e7d47,RB,[a/1.4,0,b/1.4,1]);
  for(let i=0;i<=n;i++){
   const z=a+i*len/n,zm=z+.5*len/n,bw=len/n-.12;box(ed,drop+1.24,z,.061,2.48,.061,0x26312a,MT);
   if(i<n)if(i%3===1){boxes(k,[[ed-.02,drop+1.22,zm,.04,2.38,bw,0x2b3630],[ed+.025,drop+1.06,zm+bw*.34,.03,.16,.03,0xd2c4a6]],MT);for(let s=0;s<6;s++)box(ed+.006,drop+.48+s*.28,zm,.025,.08,bw-.18,0x44524a,MT);k.set(PR);box(ed+.03,drop+2.36,zm,.05,.045,.26,0xfff2cc,LM);k.set(SH);}
   else{box(ed+.01,drop+1.26,zm,.03,2.32,bw+.02,0x223823,CT);k.artFace("ivyWall",ed+.038,drop+1.26,zm,bw+.02,2.32,H);}
  }
 }
 [bl,0xa52f24,0x434951,0x146c71].forEach((c,i)=>kapcai(k,-11.55+1.56*i,c));
 for(const z of [-1.4,1.4,3.42]){for(const ox of [-.14,0,.14])box(-42+ox,drop+.45,z,.11,.055,1.62,0x8e5e38,CT);for(const dz of [-.59,.59])boxes(k,[[-42,drop+.21,z+dz,.38,.42,.09,0x2a3136],[-42.2,drop+.6,z+dz,.055,.32,.07,0x2a3136]],MT);box(-42.21,drop+.72,z,.052,.22,1.62,0x7d502d,CT);solid(-42,z,.48,1.62);}
 boxes(k,[[-42,drop+.06,5.37,.48,.12,.48,0x363b40],[-42,drop+.24,5.37,.32,.26,.32,0x9e1d20],[-42,drop+.62,5.37,.47,.52,.47,0xc8282b],[-42,drop+.91,5.37,.52,.07,.52,0xd63235],[-41.76,drop+.7,5.37,.02,.08,.28,0x1e2226],[-41.76,drop+.52,5.37,.015,.16,.24,0xf0ede6,CT]],MT);solid(-42,5.37,.51,.51);
}
function island(k){
 const {box,solid,artFace,panel,bar,piece}=k,y=(x,z)=>campusProfile(x,z)-top-tile,pts=[[-48.9,21],[-45.7,21],[-46.1,26.4]];
 panel(pts.map(([x,z])=>[x,y(x,z)+.17,z]),0x789445);
 for(let i=0;i<3;i++){const [x,z]=pts[i],[u,v]=pts[(i+1)%3],n=Math.ceil(Math.hypot(x-u,z-v)/.65),ed=t=>[x+(u-x)*t,y(x+(u-x)*t,z+(v-z)*t)+.13,z+(v-z)*t];for(let j=0;j<n;j++)bar(ed(j/n),ed((j+1)/n),.15,j%2?wh:dk,CT);}
 for(const x of [-47.95,-46.12]){const b=y(x,24.42)-.13;box(x,(1.36+b)/2,24.42,.073,1.36-b,.073,dk,MT);}
 box(-47.035,1.73,24.42,2.26,.74,.09,bl,MT);artFace("directions",-47.035,1.73,24.49,2.19,.69);solid(-47.035,24.42,2.26,.12);
 for(const [x,z] of [[-47.08,22.53],[-50.9,21.76]]){
  const b=y(x,z)+.44;boxes(k,[[x,b-.39,z,1.32,.78,1.32,wh,"clay"],[x,b+.025,z,1.39,.05,1.39,0xad5940,CT],[x,b+.062,z,1.13,.024,1.13,0x564532]]);
  solid(x,z,1.39,1.39);piece("stem",x,b+1.6,z,.19,3.2,.19,0x684f39);
  for(let j=0;j<9;j++){const a=j*2.4,u=x+Math.sin(a)*.86,v=z+Math.cos(a)*.86,h=b+4.34+j*.19,lf=[0x3b5f31,0x58783c,0x688649][j%3];bar([x,b+2.18,z],[u,h,v],.08,0x684f39);piece("crown",u,h,v,1.92,1.53,1.91,lf,PT,a,.22,.34);for(let i=0;i<(k.lite?8:32);i++){const an=i*2.4+a,dx=Math.sin(an),dz=Math.cos(an),dy=Math.sin(i*3.93)*.56,p=(r,t,e)=>[u+r*dx+t*dz,h+dy+e,v+r*dz-t*dx];panel([p(.4,0,0),p(.88,.23,.17),p(1.19,0,-.09),p(.92,-.21,.08)],lf,PT,undefined,[.65,1.15,1.28,.92]);}}
 }
 for(let i=0;i<12;i++){const pt=(n,z)=>[-44.65-1.17*Math.cos(n*Math.PI/12),3.05+.53*Math.sin(n*Math.PI/12),z];panel([pt(i,20),pt(i,26),pt(i+1,26),pt(i+1,20)],0xb7bec0,RB,[0,0,5,1]);for(const z of [20.45,23,25.8])bar(pt(i,z),pt(i+1,z),.052,mt);}
 for(const x of [-45.77,-43.53])for(const z of [20.65,23,25.8]){const b=y(x,z)-.12;box(x,(3.05+b)/2,z,.082,3.05-b,.082,wh,MT);solid(x,z,.09,.09);}
}
export function exterior(k){k.set(SH);upper(k);if(k.a.highRelief){terrace(k);island(k);}}
