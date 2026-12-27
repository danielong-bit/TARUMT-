import {CT,DR,GL,H,LM,MT,PI,PL,PN,PR,SH,SL,boxes} from "./kit.mjs";
export const MART=Object.freeze({west:-48.71,east:-44.28,back:7.748,front:11.025,leftJamb:-47.85,rightJamb:-46.38});
const sv=0xc8ceca,ch=0x33434a,jd=0x126957,mk=0xf3f2e7,wr=[0xd94939,0xf1af38,0x2b8060,0x375586,0x7c4338,0xe7cc83,0xd26924,0x4299ac];
function frontage(k){
 const {box,solid,wall,piece,artFace}=k,{west:w0,east:e0,back:b0,front:f0,leftJamb:lJ,rightJamb:rJ}=MART,w=e0-w0,d=f0-b0,x=(w0+e0)/2,z=(f0+b0)/2,dX=(lJ+rJ)/2;
 k.set(SH);wall(x,1.295,b0,w,2.59,.15,mk);wall(w0+.04,1.295,z,.132,2.59,d,mk);
 boxes(k,[[x,2.589,z,w+.08,.146,d+.096,mk,CT],[e0-.064,3.59,10.91,.151,2.02,.189,sv],[x,3.128,10.83,w,.986,.104,0xb5b6b3,"rib"],[x,2.324,f0,w+.06,.414,.123,jd],[e0-.02,2.324,z,.1,.414,d,jd],[x,2.519,f0+.021,w+.09,.041,.16,sv],[e0-.02,2.519,z,.14,.041,d,sv],[rJ+.105,1.08,f0+.066,.026,.59,.034,ch],[dX,.006,f0,1.4,.012,.09,sv]],MT);
 artFace("miniMart",dX,2.323,f0+.064,1.65,.356);artFace("store",e0+.034,2.318,z,2.76,.368,H);artFace("welcome",dX,2.318,f0-.064,1.3,.2,PI);
 for(const [a,b,n] of [[w0,lJ,1],[rJ,e0,2]]){solid((a+b)/2,f0,b-a,.099);box((a+b)/2,.058,f0,b-a,.116,.103,ch,MT);for(let i=0;i<=n;i++){const u=a+(b-a)*i/n,wd=(b-a)/n-.043,m=u+(b-a)/(2*n);box(u,1.06,f0,.05,2.12,.077,sv,MT);if(i<n){piece(PN,m,1.106,f0,wd,2.018,1,0xdcf4f6,GL);artFace("storeStickers",m,.415,f0+.009,wd,.518);artFace(a===w0?"welcome":"brand",m,1.151,f0+.01,wd,.13);box(m,1.151,f0-.003,wd,.128,.009,jd,MT);}}}
 solid(e0-.02,z,.091,d);box(e0-.02,.058,z,.107,.116,d,ch,MT);
 for(let i=0;i<3;i++){const v=b0+d*i/3,m=v+d/6,wd=d/3-.05;box(e0-.02,1.06,v,.078,2.12,.05,sv,MT);piece(PN,e0-.02,1.11,m,wd,2.014,1,0xdcf4f6,GL,H);artFace("storeStickers",e0-.009,.415,m,wd,.518,H);artFace("brand",e0-.009,1.151,m,wd,.13,H);box(e0-.026,1.151,m,.009,.128,wd,jd,MT);}
 for(const v of [8.76,10.34]){k.set(SL);box(x,2.491,v,3.82,.055,.166,sv,MT);k.set(PR);box(x,2.46,v,3.74,.012,.117,0xfff9e9,LM);}k.set(SL);
}
export function miniMart(k){
 const {box,piece,solid,artFace}=k;frontage(k);
 for(const [x,z,w,rows,cols,cold=false] of [[-47.5,8.07,2.06,5,11],[-45.36,8.121,2.025,5,10,true],[-45.22,9.62,1.49,3,8]]){
  const h=.256+.322*rows,d=cold?.54:.379,ed=z+d/2;k.set(SL);solid(x,z,w,d);
  boxes(k,[[x,h/2,z-d/2+.024,w,h,.048,cold?ch:0xe1d8c8],[x,.082,z,w,.164,d,ch],[x-w/2+.021,h/2,z,.042,h,d,sv],[x+w/2-.021,h/2,z,.042,h,d,sv]],MT);
  if(cold){boxes(k,[[x,h-.076,z,w,.152,d,ch],[x,h/2,ed,.045,h,.055,ch]],MT);for(const s of [-1,1]){piece(PN,x+s*w/4,h/2,ed-.009,w/2-.058,h-.3,1,0xcbe8ec,GL);box(x+s*.071,1.07,ed+.022,.031,.56,.033,sv,MT);}k.set(PR);box(x,h-.076,ed+.002,w-.124,.058,.012,0xdeffff,LM);k.set(SL);}
  for(let r=0;r<rows;r++){
   const y=.177+r*.322,sp=(w-.123)/cols;boxes(k,[[x,y,z,w,.036,d,0xeae5d8],[x,y-.003,ed-.004,w,.036,.022,cold?ch:jd]],MT);k.set(PR);
   for(let j=0;j<cols;j++){const X=x+sp*(j+.5-cols/2),v=ed-.136,fl=(r*3+Math.floor(j/3)+(cold?3:0))%8,ht=.158+(j*7+r)%4*.021,wd=sp-.022;if(cold){piece(DR,X,y+.112,v,.104,.188,.104,wr[fl],PL);box(X,y+.226,v,.055,.04,.055,0xf6f6ef,PL);piece(DR,X,y+.111,v,.107,.079,.107,r%2?0xd8f0dc:0xffe8bf,PL);}else{box(X,y+.018+ht/2,v,wd,ht,.108,wr[fl],PL);artFace("snack"+fl,X,y+.018+ht/2,v+.055,wd,ht);if(!k.lite)box(X,y+.018+ht*.92,v,wd,.014,.119,0xf4c56a,PL);}if(j%3===1)box(X,y,ed+.011,.12,.028,.004,0xfff1b3,PL);k.counts.shopItems++;}
   k.set(SL);
  }
 }
 solid(-48.276,9.894,.617,1.659);boxes(k,[[-48.276,.438,9.894,.55,.876,1.607,jd],[-48.276,.913,9.894,.617,.074,1.659,0xeae3d1,PL],[-48.34,1.032,9.815,.121,.165,.121,ch],[-48.317,1.186,9.815,.068,.244,.346,ch],[-48.167,.981,10.248,.222,.061,.312,ch],[-48.755,.216,12.975,.478,.432,2.74,0xccc5b8,CT],[-48.841,1.23,11.15,.135,2.46,.16,ch],[-48.841,1.23,14.66,.135,2.46,.16,ch],[-48.964,.721,11.726,.055,.616,.053,ch],[-48.964,.721,14.224,.055,.616,.053,ch]],MT);
 k.set(PR);boxes(k,[[-48.281,1.186,9.815,.009,.204,.298,0xa7ddcf,LM],[-48.167,1.014,10.248,.14,.008,.185,0xbfc9cc,PL]]);artFace("brand",-47.997,.608,9.894,1.104,.196,H);k.set(SL);
 solid(-48.841,11.15,.135,.16);solid(-48.841,14.66,.135,.16);solid(-48.753,12.975,.56,2.77);
 for(let i=0;i<4;i++)box(-48.976+i*.145,.455,12.975,.131,.055,2.77,0xa97449,PL);for(let i=0;i<3;i++)box(-48.923,.673+.132*i,12.975,.063,.115,2.74,0x986647,PL);k.set(SH);
}
