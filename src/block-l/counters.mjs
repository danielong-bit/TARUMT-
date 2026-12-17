import {PI,H} from './kit.mjs';
const pale=0xede9df,steel=0xb3b9b7,black=0x25282c;
const snacks=[0xd45c35,0xd8ad3c,0x7f9e48,0x7695a0,0x9f3740,0xf5db93,0xf4eddc,0x478683,0x974626];

// Local u is along the counter; v points towards the customer. solids close
// the back-of-house space even where service windows or shelves are visible.
function frame(k,X,Z,a){
  const c=Math.cos(a),s=Math.sin(a);
  const point=(u,v)=>[X+c*u+s*v,Z-s*u+c*v];
  function box(u,y,v,w,h,d,col,style='paint'){
    const [x,z]=point(u,v);k.box(x,y,z,w,h,d,col,style,a);
  }
  function shape(kind,u,y,v,w,h,d,col,style='paint',rx=0){
    const [x,z]=point(u,v);k.piece(kind,x,y,z,w,h,d,col,style,a,rx);
  }
  function sign(name,u,y,v,w,h,kind='poster',col=0xffffff){
    const [x,z]=point(u,v);k.artFace(name,x,y,z,w,h,a,kind,col);
  }
  function solid(u,v,w,d){k.solid(...point(u,v),w,d,a);}
  return {point,box,shape,sign,solid};
}
function stall(k,id,X,Z,width,yaw){
  const {box,shape,sign,solid}=frame(k,X,Z,yaw),w=width,dark=[0x795339,0x5e4f3c,0x835034,0xac6a47,0x966b3d,0x373839][id];
  k.counts.stalls++;
  k.set('salon');
  solid(0,-.493,w,1.85);
  box(0,1.58,-1.34,w,3.16,.121,dark,'coat');
  box(0,.433,-.093,w,.866,.327,pale,'column');
  box(0,.895,.026,w,.088,.469,0x252222,'poly');
  box(0,.946,.162,w-.107,.027,.104,steel,'metal');
  for(const s of [-1,1]){
    box(s*(w*.5-.073),1.558,-.615,.15,3.115,1.37,pale,'coat');
    box(s*(w*.5-.074),1.579,.068,.136,3.157,.114,pale,'coat');
  }
  box(0,2.844,-.211,w,.682,.595,pale,'coat');
  const labelWidth=Math.min(w-.16,id===0?2.29:id===3||id===4?2.04:1.53);
  sign('food'+id,0,2.764,.098,labelWidth,.313);
  const menuWidth=w*(id===5?.553:.84);
  const offset=id===5?-.324:0;
  box(offset,2.166,-.289,menuWidth+.074,.638,.082,black,'metal');
  box(0,2.445,-.261,w-.21,.053,.36,steel,'metal');
  for(const s of [-1,1])box(s*w*.225,2.457,-.362,.031,.247,.031,black,'metal');
  k.set('present');sign('menu'+id,offset,2.167,-.238,menuWidth,.578,'screen');
  box(0,2.423,-.68,w-.426,.034,.146,0xffd390,'lamp');
  k.set('salon');
  box(0,.694,.258,w-.264,.036,.342,0x939c9d,'metal');
  for(let i=0;i<3;i++)box(0,.727,.134+i*.124,w-.214,.028,.023,steel,'metal');
  for(const s of [-1,1])box(s*w*.301,.611,.245,.061,.124,.271,iron,'metal');
  if(id===5){
    box(.81,2.137,-.252,.651,.533,.065,0x161b26,'metal');
    k.set('present');sign('orders',.81,2.137,-.205,.61,.486,'screen');k.set('salon');
  }
  // Stainless bain-marie, sneeze screen, tray rails and an order terminal.
  const glassWidth=id===4?w*.85:w*.542,u=id===4?0:-.224;
  box(u,1.027,-.149,glassWidth,.135,.446,0xb1b9b8,'metal');
  if(id!==1&&id!==5){
    box(u,1.675,-.175,glassWidth+.014,.058,.508,0xcac6bd,'metal');
    for(const sd of [-1,1])box(u+sd*(glassWidth*.5-.017),1.354,.053,.037,.687,.039,steel,'metal');
    shape('plane',u,1.366,.053,glassWidth,.538,1,0xf6ffff,'glass');
    k.set('present');box(u,1.625,-.144,glassWidth-.104,.043,.073,0xffcb81,'lamp');k.set('salon');
  }
  const stack=id===4?6:4;
  for(let i=0;i<stack;i++){
    const a=u+glassWidth*((i+.5)/stack-.5),b=glassWidth/stack-.017;
    box(a,1.083,-.133,b,.066,.319,0x95988f,'metal');
    k.set('present');
    shape('round',a,1.131,-.131,b-.042,.052,.269,[0xd2a941,0x8e4d24,0x6e9535,0xeec659,0xc36531,0xab771e][(id+i)%6]);
    k.set('salon');
  }
  if(id!==4){
    box(.348*w,1.089,.029,.115,.31,.083,0x343539,'metal');
    box(.348*w,1.26,.055,.351,.242,.041,0x22272a,'metal');
    box(.348*w,1.26,.081,.29,.172,.011,0x466266,'poly');
    box(.367*w,.964,.123,.315,.062,.122,0x4a4842,'metal');
  }
  k.set('present');
  for(let i=0;i<4;i++)shape('round',-.27,.754+i*.022,.258,.502,.022,.291,i%2?0x9a3427:0xb73b1c,'poly');
  k.set('detail');box(0,.892,-1.061,w-.14,.124,.461,0xadaba4,'metal');
  for(let i=0;i<6;i++){
    const u=w*((i+.5)/6-.5)*.8;
    shape('drum',u,1.044,-1.094,.164,.176,.164,snacks[(id+i)%snacks.length],'poly');
    shape('drum',u,1.146,-1.094,.174,.046,.174,steel,'metal');
  }
}
export function counters(k){
  // The older references show Chicken Rice beside Mixed Rice at a right
  // angle. More recent images establish a Bento service window, not its bay.
  const slots=[-17.39,-14.81,-12.03,-9.35,-6.52];
  for(let i=0;i<4;i++)stall(k,3-i,-58.28,(slots[i]+slots[i+1])/2,slots[i+1]-slots[i],H);
  stall(k,4,-59.72,-17.39,2.94,PI);
  stall(k,5,-53.812,-19.575,2.42,0);
  k.set('salon');
  k.solid(-59.63,-11.76,2.72,9.75);
  k.box(-60.25,1.504,-11.695,1.156,3.023,9.938,0xc2b8a5,'coat');
  // The first return sits beside, not inside, the service wall's end.
  // Preserve a clear west aisle between the station and seating.
  for(const [x,z]of [[-56.04,-5.57],[-53.75,7.601]]){
    k.box(x,.459,z,1.106,.919,.564,0x69756d,'metal');
    k.box(x,1.198,z-.185,1.07,.823,.072,0x9a9e90,'metal');
    k.box(x,.95,z,1.161,.061,.617,0xbab7a8,'metal');
    k.box(x,.99,z,.71,.027,.348,0x222929);
    k.artFace('sorting',x,1.337,z-.137,.457,.408,0,'poster');
    k.solid(x,z,1.162,.618);
    // Use the existing footprint: no new object in the collection aisle.
    k.set('present');
    for(let i=0;i<3;i++)k.piece('round',x-.13,1.0125+i*.019,z,.54,.018,.31,0x876858,'poly');
    k.set('after');
    k.piece('round',x+.083,1.0175,z,.46,.028,.27,0x65594e,'poly',.125);
    k.set('salon');
  }
}
const iron=0x666968;

export function foyer(k){
  // Southeast corner, projected metal roof outside and a lower tiled run on
  // the coffee side. The right-hand glass frontage is a display, not a second
  // walkable room. Its depth comes from modeled shelving and transoms.
  const {box,piece,wall,solid,artFace,counts}=k;
  const x0=-48.71,x1=-44.18,z0=11.025,w=x1-x0,c=(x1+x0)/2;
  k.set('shell');
  solid(c,9.378,w,3.436);
  box(c,1.295,7.748,w,2.59,.15,pale,'coat');
  box(x0+.04,1.339,9.376,.132,2.69,3.354,pale,'coat');
  box(x1-.047,1.339,9.376,.104,2.69,3.354,pale,'coat');
  box(x1+.006,1.166,9.376,.065,2.26,3.017,0xe8e1d5,'column');
  box(x1+.051,.117,9.376,.065,.214,3.17,0xa39e8e,'coat');
  box(x1+.067,1.843,9.376,.098,.61,2.39,0x293633,'metal');
  artFace('label',x1+.123,1.843,9.376,2.32,.54,H,'poster');
  // The short end of the display is boxed in; it must not float over a
  // black void when approached from under the Arena link.
  box(x1-.064,3.59,10.91,.151,2.02,.189,0xa8a29a,'metal');
  box(c,3.128,10.83,w,.986,.104,0xadae9f,'rib');
  box(c,2.661,9.376,w+.081,.153,3.41,0xd3cebe,'coat');
  box(c,2.594,9.376,w,.145,3.415,0xd3cbbd,'coat');
  box(c,.047,z0,w,.103,.111,0xbdb8a9,'metal');
  box(c,2.501,z0,w+.074,.085,.124,0xccc7b7,'metal');
  box(c,2.137,z0,w,.043,.067,steel,'metal');
  for(let i=0;i<=6;i++){
    const x=x0+i*w/6;
    box(x,1.283,z0,.036,2.462,.082,0xc9cec8,'metal');
    if(i<6){
      const u=x+w/12;
      piece('plane',u,1.279,z0+.003,w/6-.014,2.442,1,0xd3f4fb,'glass');
      artFace(i===1?'welcome':'brand',u,1.096,z0+.048,w/6-.021,.184,0,'poster');
      if(i!==1)box(u,.057,z0+.01,w/6-.02,.115,.118,steel,'metal');
    }
  }
  artFace('store',x0+1.06,2.319,z0+.044,1.817,.281,0,'poster');
  artFace('bin',x0+.381,.521,z0+.052,.722,.905,0,'poster');
  for(const h of [.813,1.347])box(x0+.879,h,z0+.093,.021,.141,.053,steel,'metal');
  box(x0+.879,1.069,z0+.139,.021,.685,.031,0xc2b58d,'metal');
  box(c,2.598,z0+.007,w+.16,.151,.21,0xbcbcb6,'metal');
  // Stock is intentionally generic and unbranded. Three rows, endcaps and
  // ceiling lights continue past the glass, rather than a painted wall.
  k.set('salon');
  for(const [s,z]of [8.158,9.146,10.14].entries()){
    const a=s===2?-47.043:x0+.21,b=x1-.217,n=s===0?5:4;
    const span=b-a,x=(a+b)/2;
    box(x,.606,z-.155,span,1.168,.054,0xc2bca4,'metal');
    for(const xx of [a,b])box(xx,.694,z,.047,1.393,.392,0xbcb8a7,'metal');
    for(let i=0;i<n;i++){
      const iy=.217+i*.327;
      box(x,iy,z,span,.054,.363,0xe4d8bc,'metal');
      box(x,iy,z+.187,span,.03,.022,0xc1944f,'poly');
      k.set('present');
      const items=Math.floor(span/(k.lite?.199:.151));
      for(let j=0;j<items;j++){
        const xx=a+span*(j+.5)/items,h=.144+.125*k.rand(),wd=span/items-.024;
        const tone=snacks[(i+s+Math.floor(j/3))%snacks.length];
        if((i+2*s)%4===0&&j%2){
          piece('drum',xx,iy+.021+h*.48,z,.096,h*.92,.096,tone,'poly');
          box(xx,iy+h+.026,z,.054,.052,.054,0xefe0b9);
        }else{
          box(xx,iy+.022+h*.50,z,wd,h,.11,tone,'poly');
          if(!k.lite)box(xx,iy+.021+h*.58,z+.059,wd*.68,h*.196,.007,0xf9ebc3);
        }
        counts.shopItems++;
      }
      k.set('salon');
    }
  }
  for(const z of [8.38,9.59,10.60])for(let i=0;i<4;i++){
    const x=x0+.61+i*.981;
    piece('drum',x,2.507,z,.178,.062,.178,0x857966,'metal');
    k.set('present');piece('drum',x,2.468,z,.153,.033,.153,0xffdfaa,'lamp');k.set('salon');
  }
  // Corner kiosk faces the apron. A half-width recessed counter leaves the
  // photographed open passage at its left, below the shorter screen.
  const coffee=frame(k,-48.82,12.805,H);
  coffee.solid(0,-.055,3.39,.845);
  coffee.box(0,1.246,-.40,3.66,2.492,.141,0xbdbcb5,'coat');
  coffee.box(.075,.397,.044,2.367,.811,.571,pale,'column');
  coffee.box(.075,.843,.099,2.447,.071,.588,0x353130,'poly');
  coffee.box(1.675,1.234,-.017,.184,2.467,.778,pale,'coat');
  coffee.box(.636,2.103,-.038,1.823,.67,.65,0xece6db,'coat');
  coffee.box(-1.226,1.171,.093,.835,2.331,.531,0xc9bcb2,'coat');
  coffee.sign('drinks',-1.222,1.173,.372,.757,1.935,'poster');
  coffee.box(-.224,2.182,.276,1.624,.349,.129,0x17262b);
  coffee.box(0,2.511,-.039,3.57,.131,.856,cream,'coat');
  coffee.box(.079,1.117,.007,.597,.411,.315,0x252724,'metal');
  coffee.box(.101,1.274,.189,.471,.065,.058,0xa4b3a8,'metal');
  for(const u of [-.519,.584,.97]){
    coffee.shape('drum',u,1.014,.162,.162,.242,.162,0x272625,'poly');
    coffee.shape('drum',u,1.194,.162,.16,.119,.16,0x725946,'poly');
  }
  k.set('present');coffee.sign('coffee',-.224,2.186,.349,1.533,.274,'screen');
  k.set('shell');
  // Two different arm lengths wrap an interior corner. Silvery panels above
  // the display close to the trusses; no freestanding advertising billboard.
  const z2=16.818,low=2.585,hi=4.77,fHeight=hi-low,fCenter=(hi+low)*.5;
  box(c,fCenter,z0-.033,w+.118,fHeight+.117,.161,black,'metal');
  box(c,5.097,z0-.065,w+.171,.658,.095,0x9a9c9a,'rib');
  box(x0-.087,fCenter,(z0+z2)/2,.167,fHeight+.118,z2-z0+.101,black,'metal');
  box(x0-.116,5.184,(z0+z2)/2,.186,.744,z2-z0+.12,0xa8aaa5,'rib');
  for(let i=0;i<6;i++){
    const v=(i+.5)*w/6;
    k.bar([x0+v-w/12,4.848,11.107],[x0+v+w/12,5.265,11.107],.034,0xd4dbce,'metal');
    k.bar([x0+v+w/12,5.265,11.107],[x0+v+w/12,4.85,11.107],.045,0xb6bebd,'metal');
  }
  box(c,5.266,11.104,w,.058,.047,0xcdd1cf,'metal');
  box(c,4.849,11.104,w,.064,.048,0xcdd1cf,'metal');
  box(x0-.447,2.508,(z0+z2)/2,.973,.146,z2-z0+.113,0xe0dacb,'coat');
  box(x0-.089,3.94,z2,.19,2.91,.139,steel,'metal');
  const display=(kind,color=0xffffff)=>{
    artFace('openDay',c,fCenter,z0+.069,w+.029,fHeight,0,kind,color);
    artFace('campus',x0+.016,fCenter,(z0+z2)/2,z2-z0,fHeight,H,kind,color);
  };
  k.set('present');display('screen');
  k.set('after');display('poster',0x292934);
  // Two dim fractures on the existing screen planes; nothing freestanding.
  function fissure(origin,scale,project){
    for(const chain of [[[0,0],[.28,-.17],[.51,-.12],[.77,-.38],[.90,-.65]],
      [[.28,-.17],[.37,-.39],[.25,-.62]],[[0,0],[-.31,.13],[-.53,.09],[-.83,.25]],
      [[.51,-.12],[.52,.17],[.75,.39]]]){
      const points=chain.map(([u,y])=>project(origin[0]+u*scale,origin[1]+y*scale));
      for(let i=1;i<points.length;i++)k.bar(points[i-1],points[i],.009,0x808183,'metal',.006);
    }
  }
  fissure([c+.46,fCenter-.04],1.25,(x,y)=>[x,y,z0+.075]);
  fissure([(z0+z2)/2-.48,fCenter+.055],.88,(z,y)=>[x0+.022,y,z]);
  k.set('detail');
  // Small objects in the entrance reference: one extinguisher, delivery crate,
  // yellow caution sign, a cup stack. Keep them against the glazed edge.
  piece('drum',-48.391,.483,11.259,.165,.57,.165,0xad3326,'poly');
  piece('cone',-48.391,.774,11.259,.161,.067,.161,0xbe3926,'poly');
  box(-48.391,.867,11.259,.161,.065,.078,0x493e32,'metal');
  box(-48.395,.534,11.342,.098,.167,.007,0xe4d7bc);
  solid(-48.391,11.271,.16,.16);
  box(-48.621,.166,11.58,.41,.298,.38,0xa9693c,'clay');
  solid(-48.621,11.58,.41,.38);
  const x=-48.04,z=15.147;
  for(const s of [-1,1])piece('box',x,.313,z+s*.084,.34,.631,.031,0xdfb326,'poly',0,-.246*s);
  artFace('safe',x,.351,z+.147,.245,.357,0,'poster');
  box(x,.634,z,.346,.061,.065,0xf1c525,'poly');
  solid(x,z,.34,.335);
  k.set('present');
  for(let i=0;i<6;i++)piece('cone',-48.542,.975+.034*i,12.694,.084,.132,.084,0xeee3d6,'poly',0,PI);
}
const cream=0xe3ddcb;
