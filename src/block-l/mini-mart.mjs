import { H, PI } from "./kit.mjs";

// The shop occupies the ceramic tile under the short arm of the LED corner.
// The longer arm shelters the cafeteria. Both sides share this one threshold.
export const MART = Object.freeze({
 west: -48.71, east: -44.28, back: 7.748, front: 11.025,
 leftJamb: -47.85, rightJamb: -46.38
});
const silver = 0xc8ceca, charcoal = 0x33434a, jade = 0x126957, milk = 0xf3f2e7;
const wrappers = [0xd94939,0xf1af38,0x2b8060,0x375586,0x7c4338,0xe7cc83,0xd26924,0x4299ac];

function frontage(k) {
 const {box,solid,wall,piece,artFace} = k;
 const {west,east,back,front,leftJamb,rightJamb} = MART;
 const w=east-west, d=front-back, x=(west+east)/2, z=(front+back)/2;
 k.set("shell");
 wall(x,1.295,back,w,2.59,.15,milk);
 wall(west+.04,1.295,z,.132,2.59,d,milk);
 box(x,2.589,z,w+.08,.146,d+.096,milk,"coat");
 box(east-.064,3.59,10.91,.151,2.02,.189,silver,"metal");
 box(x,3.128,10.83,w,.986,.104,0xb5b6b3,"rib");
 // Set the continuous fascia on the same plane as the LED backing.
 box(x,2.324,front,w+.06,.414,.123,jade,"metal");
 box(east-.02,2.324,z,.1,.414,d,jade,"metal");
 box(x,2.519,front+.021,w+.09,.041,.16,silver,"metal");
 box(east-.02,2.519,z,.14,.041,d,silver,"metal");
 artFace("miniMart",(leftJamb+rightJamb)/2,2.323,front+.064,1.65,.356);
 artFace("store",east+.034,2.318,z,2.76,.368,H);
 // A fully retracted glass door. No invisible shop-sized blocker or low sill.
 for (const [a,b,n] of [[west,leftJamb,1],[rightJamb,east,2]]) {
  solid((a+b)/2,front,b-a,.099);
  box((a+b)/2,.058,front,b-a,.116,.103,charcoal,"metal");
  for (let i=0;i<=n;i++) {
   const u=a+(b-a)*i/n, width=(b-a)/n-.043;
   box(u,1.06,front,.05,2.12,.077,silver,"metal");
   if(i===n)continue;
   const mid=u+(b-a)/(2*n);
   piece("plane",mid,1.106,front,width,2.018,1,0xdcf4f6,"glass");
   artFace("storeStickers",mid,.415,front+.009,width,.518);
   artFace(a===west?"welcome":"brand",mid,1.151,front+.01,width,.13);
   box(mid,1.151,front-.003,width,.128,.009,jade,"metal");
  }
 }
 solid(east-.02,z,.091,d);
 box(east-.02,.058,z,.107,.116,d,charcoal,"metal");
 for (let i=0;i<3;i++) {
  const v=back+d*i/3, mid=v+d/6, width=d/3-.05;
  box(east-.02,1.06,v,.078,2.12,.05,silver,"metal");
  piece("plane",east-.02,1.11,mid,width,2.014,1,0xdcf4f6,"glass",H);
  artFace("storeStickers",east-.009,.415,mid,width,.518,H);
  artFace("brand",east-.009,1.151,mid,width,.13,H);
  box(east-.026,1.151,mid,.009,.128,width,jade,"metal");
 }
 box(rightJamb+.105,1.08,front+.066,.026,.59,.034,charcoal,"metal");
 box((leftJamb+rightJamb)/2,.006,front,1.4,.012,.09,silver,"metal");
 artFace("welcome",(leftJamb+rightJamb)/2,2.318,front-.064,1.3,.2,PI);
 // Strip lights only use existing instancing batches. They go out in 2126.
 k.set("salon");
 for(const v of [8.76,10.34]){
  box(x,2.491,v,3.82,.055,.166,silver,"metal");
  k.set("present");
  box(x,2.46,v,3.74,.012,.117,0xfff9e9,"lamp");
  k.set("salon");
 }
}

function stock(k) {
 const {box,piece,solid,artFace}=k;
 // Keep stock out of both cross aisles. The shorter centre rack sits below
 // eye level so the cooler and checkout read from the entrance.
 function rack(x,z,w,rows,cols,cold=false) {
  const h=.256+.322*rows, depth=cold ? .54 : .379, edge=z+depth/2;
  k.set("salon");
  solid(x,z,w,depth);
  box(x,h/2,z-depth/2+.024,w,h,.048,cold?charcoal:0xe1d8c8,"metal");
  box(x,.082,z,w,.164,depth,charcoal,"metal");
  for(const side of [-1,1])box(x+side*(w/2-.021),h/2,z,.042,h,depth,silver,"metal");
  if(cold) {
   box(x,h-.076,z,w,.152,depth,charcoal,"metal");
   box(x,h/2,edge,.045,h,.055,charcoal,"metal");
   for(const side of [-1,1]) {
    piece("plane",x+side*w/4,h/2,edge-.009,w/2-.058,h-.3,1,0xcbe8ec,"glass");
    box(x+side*.071,1.07,edge+.022,.031,.56,.033,silver,"metal");
   }
   k.set("present");
   box(x,h-.076,edge+.002,w-.124,.058,.012,0xdeffff,"lamp");
   k.set("salon");
  }
  for(let r=0;r<rows;r++) {
   const y=.177+r*.322;
   box(x,y,z,w,.036,depth,0xeae5d8,"metal");
   box(x,y-.003,edge-.004,w,.036,.022,cold?charcoal:jade,"metal");
   k.set("present");
   const spacing=(w-.123)/cols;
   for(let j=0;j<cols;j++) {
    const X=x+spacing*(j+.5-cols/2), v=edge-.136;
    const flavour=(r*3+Math.floor(j/3)+(cold?3:0))%wrappers.length;
    const color=wrappers[flavour];
    const height=.158+((j*7+r)%4)*.021, width=spacing-.022;
    if (cold) {
     piece("drum",X,y+.112,v,.104,.188,.104,color,"poly");
     box(X,y+.226,v,.055,.04,.055,0xf6f6ef,"poly");
     piece("drum",X,y+.111,v,.107,.079,.107,r%2?0xd8f0dc:0xffe8bf,"poly");
    } else {
     box(X,y+.018+height/2,v,width,height,.108,color,"poly");
     artFace("snack"+flavour,X,y+.018+height/2,v+.055,width,height);
     if(!k.lite)box(X,y+.018+height*.92,v,width,.014,.119,0xf4c56a,"poly");
    }
    if(j%3===1)box(X,y,edge+.011,.12,.028,.004,0xfff1b3,"poly");
    k.counts.shopItems++;
   }
   k.set("salon");
  }
 }
 rack(-47.50,8.07,2.06,5,11);
 rack(-45.36,8.121,2.025,5,10,true);
 rack(-45.22,9.62,1.49,3,8);
 // Till and scanner face the clear entry aisle.
 solid(-48.276,9.894,.617,1.659);
 box(-48.276,.438,9.894,.55,.876,1.607,jade,"metal");
 box(-48.276,.913,9.894,.617,.074,1.659,0xeae3d1,"poly");
 box(-48.34,1.032,9.815,.121,.165,.121,charcoal,"metal");
 box(-48.317,1.186,9.815,.068,.244,.346,charcoal,"metal");
 box(-48.167,.981,10.248,.222,.061,.312,charcoal,"metal");
 k.set("present");
 box(-48.281,1.186,9.815,.009,.204,.298,0xa7ddcf,"lamp");
 box(-48.167,1.014,10.248,.14,.008,.185,0xbfc9cc,"poly");
 artFace("brand",-47.997,.608,9.894,1.104,.196,H);
}

// A shaded pause spot under the long return of the display. Keep its
// western side open for the through aisle and the south end for the turn.
function recess(k) {
 const {box,solid} = k;
 k.set("salon");
 for(const v of [11.15,14.66]) {
  box(-48.841,1.23,v,.135,2.46,.16,charcoal,"metal");
  solid(-48.841,v,.135,.16);
 }
 solid(-48.753,12.975,.56,2.77);
 box(-48.755,.216,12.975,.478,.432,2.74,0xccc5b8,"coat");
 for(let i=0;i<4;i++)box(-48.976+i*.145,.455,12.975,.131,.055,2.77,0xa97449,"poly");
 for(const z of [11.726,14.224])box(-48.964,.721,z,.055,.616,.053,charcoal,"metal");
 for(let i=0;i<3;i++)box(-48.923,.673+.132*i,12.975,.063,.115,2.74,0x986647,"poly");
 k.set("shell");
}

export function miniMart(k) {
 frontage(k);
 stock(k);
 recess(k);
}
