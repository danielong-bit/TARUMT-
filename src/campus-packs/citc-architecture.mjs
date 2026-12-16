// The entrance-side staircase, open gallery, overhead monitor and paired
// glass partitions are modeled from the archived CITC Tour. Exact dimensions,
// door spacing, break in the flight and gallery connections are game design.
import {CITC,citcSteps} from './citc-coordinates.mjs';
import {SKY,roofAt} from './citc-optics.mjs';
const {floor:G,first:F,centre:U,east:E,west:W,inner:I,glazing:R}=CITC;
const plaster=0xf4f0e7, cool=0xe1e7e3, white=0xf7f7ef, silver=0xa4aca9;
const trim=0x65777a,ink=0x2c3a40,orange=0xf75e2a,low=0x989f9a;
const mid=(a,b)=>(a+b)/2;

// Keep the outside shell in the original arrival renderer. It is never
// distance-culled, even when all the indoor details are culled.
export function openCitcEnvelope(k){
  const {box,solid}=k;
  const core=0xadb1ac;
  const depth=38.762,width=30.702,B=-20.422,A=18.34,entry=CITC.entry;
  for(const s of [-1,1])solid(s*15.215,4.348,-1.041,.272,8.696,depth,core,'Cyber Centre flank');
  solid(0,4.348,B+.134,width,8.696,.268,core,'Cyber Centre rear');
  for(const [l,r] of [[-15.35,entry-1.48],[entry+1.48,15.35]]){
    solid(mid(l,r),4.348,A-.135,r-l,8.696,.27,core,'Cyber Centre front return');
  }
  box(entry,6.048,A-.13,2.99,5.30,.26,core);
  // A physical opening in the roof replaces the opaque cover beneath the
  // old decorative glazing. The old monitor fins remain visible from above.
  const {lo,hi,b,f}=SKY;
  for(const [l,r] of [[-15.4365,lo],[hi,15.4665]])
    box(mid(l,r),8.716,-.981,r-l,.306,38.885,0xd3d4cd);
  for(const [v,w] of [[-20.4235,b],[f,18.4615]])
    box(mid(lo,hi),8.716,mid(v,w),hi-lo,.306,w-v,0xd3d4cd);
  // The photo shows a shallow arch and spanning trusses, not a flat
  // translucent lid. Segment the curved glazing and frame on a shared profile.
  const n=k.lite?8:12, roof=roofAt;
  const xAt=i=>lo+(hi-lo)*i/n;
  for(let i=0;i<n;i++){
    const x=xAt(i),X=xAt(i+1),y=roof(i/n),Y=roof((i+1)/n);
    box(mid(x,X),mid(y,Y),mid(b,f),Math.hypot(X-x,Y-y)+.018,.078,f-b+.08,0xcbdedc,0,'skylight',0,Math.atan2(Y-y,X-x));
    if(i%2===0)box(x,y-.164,mid(b,f),.077,.119,f-b,0x899393);
  }
  for(let j=0;j<=11;j++){
    const v=b+(f-b)*j/11;
    k.beam([lo,8.73,v],[hi,8.73,v],.073,0x848f91,'box');
    for(let i=0;i<n;i++){
      const x=xAt(i),X=xAt(i+1),y=roof(i/n)-.072,Y=roof((i+1)/n)-.072;
      k.beam([x,y,v],[X,Y,v],.083,0xb0bab8,'box');
      if(i>0&&i%2===0)k.beam([x,8.762,v],[X,Y,v],.05,silver,'box');
    }
  }
  for(const v of [b,f])for(let i=0;i<n;i++){
    const x=xAt(i),X=xAt(i+1),y=roof(i/n),Y=roof((i+1)/n);
    box(mid(x,X),(8.815+Math.min(y,Y))*.5,v,X-x+.01,Math.min(y,Y)-8.815,.09,0xaebdbe,0,'skylight');
  }
}
export function openCitcEntry(k){
  const {box,doors,block}=k,A=CITC.entry,v=18.481;
  for(const s of [-1,1]){
    const u=A+s*2.239;
    doors(u,v,1.51,3.164,2,0x416d6d,0x888f89);
    block(u,v+.083,1.51,.395,'CITC parked glazed leaves');
    box(A+s*1.486,1.64,v,.049,3.21,.19,silver,0,'metal');
  }
  box(A,3.225,v,3.04,.102,.177,silver,0,'metal');
  box(A,.093,v,2.92,.018,.383,trim,0,'metal');
}

// A single pane is a physical solid between pilasters. An opening is an
// actual break in both mesh and contacts; there is no door teleport.
function glazed(b,axis,base,lo,hi,y,head,opts={}) {
  const {sill=0,bar=false,tint=0xbbddd6,frame=trim,spacing=1.31,why='glazing'}=opts;
  const side=axis==='v',yaw=side?Math.PI/2:0;
  const p=t=>side?[base,t]:[t,base];
  const [u,v]=p(mid(lo,hi)),len=hi-lo,clear=head-y-sill;
  const ribbon=(h,thick,depth,c)=>{
    b.box(u,h,v,side?depth:len,thick,side?len:depth,c);
  };
  b.contact(u,v,side?.1:len,side?len:.1,y,head,why);
  if(sill>0)ribbon(y+sill/2,sill,.14,plaster);
  ribbon(y+sill+.044,.088,.097,frame);ribbon(head-.038,.076,.09,frame);
  b.face(u,y+sill+clear/2,v,len,clear,tint,yaw,'glass','room',undefined,[.74,.89,1,1]);
  const n=Math.ceil(len/spacing);
  for(let j=0;j<=n;j++){
    const [a,c]=p(lo+len*j/n);
    b.box(a,y+sill+clear/2,c,side?.102:.045,clear,side?.045:.102,j===0||j===n?silver:frame);
  }
  if(!b.lite){
    ribbon(y+sill+.086,.022,.107,0x565f60);
    ribbon(head-.077,.023,.104,0x565f60);
  }
  if(bar)for(const h of [1.12,1.178,1.236])ribbon(y+h,.029,.023,orange);
}
function lintel(b,axis,base,lo,hi,y,top,col=plaster){
  const side=axis==='v',len=hi-lo;
  b.box(side?base:mid(lo,hi),mid(y,top),side?mid(lo,hi):base,
    side?.17:len,top-y,side?len:.17,col);
}
function sign(b,key,u,y,v,w,yaw=0) {
  b.box(u,y,v,w+.015,w*.143+.011,.044,ink,yaw);
  b.sticker(key,u+.024*Math.sin(yaw),y,v+.024*Math.cos(yaw),w,w*.141,yaw);
}
function vents(b,u,y,v,depth,axis='u') {
  const side=axis==='v';
  b.box(u,y,v,side?.028:depth,.174,side?depth:.028,trim);
  if(!b.lite)for(let j=-1;j<=1;j++)
    b.box(u,y+j*.046,v,side?.039:depth,.016,side?depth:.039,silver);
}
function downlights(b,u,y,v,count,du,dv) {
  for(let i=0;i<count;i++){
    const x=u+du*i,z=v+dv*i;
    b.box(x,y,z,.77,.055,.499,silver);
    b.box(x,y-.03,z,.706,.031,.436,0xb4c2be);
    // Only the fixture underside faces the room.
    b.quad([[x-.355,y-.055,z-.216],[x+.355,y-.055,z-.216],
      [x+.355,y-.055,z+.216],[x-.355,y-.055,z+.216]],0xfcf8f1,'glow','lamp');
    if(!b.lite)for(const d of [-.077,.077])b.box(x,y-.056,z+d,.725,.016,.014,0xc6ccc6);
  }
}

function galleryDeck(b) {
  // Footing and visible floor share a datum. The open slab is partitioned
  // around both the stair cut and the central well, never a hidden full lid.
  const deck=(id,l,r,back,front,priority=15)=>{
    const u=mid(l,r),v=mid(back,front),w=r-l,d=front-back;
    b.box(u,F-.149,v,w,.289,d,plaster);
    b.top(u,F,v,w,d,0xe1e2dd,'tile');
    b.support({id:'citc-'+id,u,v,w,d,y:F,priority});
    // Allow the avatar's capsule to overlap the lip by a tread, without a
    // collision against the landing while still one step below its top.
    b.contact(u,v,w,d,F-.294,id==='south-landing'?F-.212:F-.005,'first-floor slab');
  };
  deck('east-gallery',-15.15,15.15,E,14.17,18);
  deck('west-gallery',-15.15,15.15,-20.18,W);
  deck('south-gallery',-15.15,U-I,W,E);
  deck('north-gallery',U+I,15.15,W,E);
  deck('south-landing',-15.15,-8.87,14.17,16.67);
  deck('east-landing',-1.27,15.15,14.17,16.67);
  deck('entry-mezzanine',-15.15,15.15,16.67,18.16);
  // Edge parapets are opaque white, unlike the lower glazed partitions.
  for(const s of [-1,1]){
    const u=U+s*(I+.075);
    b.wall(u,mid(W,E),.161,E-W,F-.55,F+1.01,white,'first-floor parapet');
    b.box(u,F+1.035,mid(W,E),.19,.053,E-W,0xc8d0ca);
    b.box(u,F-.367,mid(W,E),.186,.032,E-W,silver);
    for(let j=0;j<11;j++)
      vents(b,u-s*.09,F-.213,W+.82+j*2.2,.275,'v');
    // The third band visible above the first gallery is scenic only.
    b.box(u+s*.08,6.63,mid(W,E),.32,.584,E-W,plaster);
    b.box(u+s*1.20,6.422,mid(W,E),2.18,.147,E-W,white);
    const x=U+s*(R-.111);
    b.box(x,7.675,mid(W,E),.09,1.618,E-W,0x63797a);
    for(let j=0;j<19;j++)
      b.box(x-s*.082,7.653,W+.42+1.274*j,.068,1.72,.077,0xc6d2ce);
    b.box(x-s*.097,7.08,mid(W,E),.077,.134,E-W,silver);
    for(let j=0;j<16;j++){
      b.box(u,7.338,W+.74+j*1.489,.048,.923,.047,silver);
    }
    b.box(u,7.806,mid(W,E),.05,.055,E-W,silver);
    downlights(b,U+s*5.35,6.327,W+1.72,7,0,3.38);
    downlights(b,U+s*5.41,F-.329,W+1.54,8,0,2.98);
  }
  b.wall(U,E+.075,2*I+.08,.16,F-.49,F+1.018,white,'east gallery overlook');
  b.box(U,F+1.044,E+.075,2*I+.15,.06,.2,0xc3c9c5);
  b.box(U,6.571,E+.049,2*I+.115,.554,.26,white);
  b.box(U,7.701,E+.125,2*I+.17,1.677,.144,0x52666b);
  for(let i=-3;i<=3;i++)b.box(U+i*1.19,7.715,E+.029,.065,1.674,.099,0xa1b1ad);
  b.box(U,6.963,E+.004,8.52,.111,.084,silver);
  // A square orange return spanning two horizontal glazing bands, the most
  // legible identity cue in the archival first-floor view.
  const front=W+.055;
  for(const s of [-1,1]){
    b.wall(U+s*3.835,front,.843,.246,F-.389,8.572,orange,'orange end return');
    b.box(U+s*3.355,5.954,front+.024,.085,4.336,.148,silver);
  }
  b.wall(U,front,6.84,.244,F-.391,F+.37,orange,'training-room sill');
  b.box(U,8.355,front,6.83,.455,.25,orange);
  glazed(b,'u',front,U-3.326,U+3.326,F+.36,6.2,{frame:silver,spacing:1.7,why:'training room glass'});
  b.box(U,6.401,front-.024,6.671,.439,.18,0x738b8c);
  b.box(U,7.338,front-.041,6.634,1.643,.143,0x41545b);
  for(let j=-2;j<=2;j++)b.box(U+j*1.651,7.325,front+.064,.056,1.637,.079,silver);
  for(const h of [3.91,6.154,6.581,7.287,8.112])b.box(U,h,front+.073,6.73,.059,.088,0xc9d4d0);
  // A sliver of the interior ceiling catches the daylight behind the dark
  // framed bridge glazing; the orange element remains architectural glass,
  // not a made-up video billboard.
  for(const u of [U-2.53,U-.87,U+.87,U+2.53]){
    b.box(u,5.988,front-.347,1.19,.039,.242,0xd5e1dd);
    b.box(u,5.96,front-.343,1.08,.021,.177,0xdfebe5,0,'glow','lamp');
  }
  // Block under the return on both sides, retain the real central pier.
  b.box(U,F-.431,front,8.54,.213,.31,white);
  b.wall(U,front,.354,.455,G,F-.31,white,'atrium pier');
  b.box(U,G+.105,front,.398,.21,.492,low);
  b.shade(U,G,front,1.25,1.35);
  // Solid lids over end and side rooms, not across the open light well.
  for(const [l,r,back,f] of [[-15.25,U-I,W,E],[U+I,15.25,W,E],[-15.25,15.25,E,18.2],[-15.25,15.25,-20.22,W]]){
    b.box(mid(l,r),6.63,mid(back,f),r-l,.493,f-back,cool);
  }
  for(const x of [U-2.78,U,U+2.78])downlights(b,x,6.34,13.373,1,0,0);
}

function staircase(b) {
  const {stair:s}=CITC,steps=citcSteps();
  const dz=s.width*.5;
  for(let i=0;i<steps.length;i++){
    const st=steps[i],{u,v,w,d,y}=st;
    b.box(u,(y+G)/2,v,w,y-G,d,0xe6e2d8);
    b.box(u+w/2-.026,y-.022,v,.054,.039,d+.02,0x614738);
    b.box(u,y-.008,v,w-.06,.014,d-.021,0xe1ded6);
    b.support({...st,priority:45+i});
    // Stair boundaries are constrained by continuous sides below. Keeping
    // the solid lower than the stair run allows the capsule radius to sweep.
    if(y-G>.536)b.contact(u,v,w,d,-.05,y-.514,'stair undercroft');
  }
  // Glass balustrade sits on the inside edge. Facial steps climb to the
  // visitor's left; the larger second-flight landing is deliberately fitted.
  const ranges=[[-1.27,-4.32,G,F/2+G/2],[-4.32,-5.82,(G+F)/2,(G+F)/2],[-5.82,-8.87,(G+F)/2,F]];
  for(const sign of [-1,1]){
    const v=s.v+sign*(dz+.036);
    b.contact(-5.07,v,7.63,.095,G,F+1.05,'stair glass and edge rail');
    for(const [l,r,bottom,top] of ranges){
      const frames=bottom===top?2:4;
      for(let i=0;i<frames;i++){
        const p=i/frames,q=(i+1)/frames;
        const x1=l+(r-l)*p-.005,x2=l+(r-l)*q+.005;
        const y1=bottom+(top-bottom)*p,y2=bottom+(top-bottom)*q;
        b.quad([[x2,y2+.055,v],[x1,y1+.055,v],[x1,y1+1.018,v],[x2,y2+1.018,v]],
          0x75b5a5,'glass','room',undefined,[.52,.61,1,.97]);
        b.box(x1,y1+.528,v,.037,1.066,.047,0x7c918f);
        if(!b.lite)for(const q of [.184,.864])b.box(x1,y1+q,v,.102,.053,.079,trim);
      }
      b.beam([l,bottom+1.051,v],[r,top+1.051,v],.066,0x70817f,'body','room',.072);
      b.beam([l,bottom+.056,v],[r,top+.056,v],.062,0x938b7e,'body','room',.066);
    }
    // Upper crossing protects both sides of the stair opening. Segmenting
    // the rail makes the pitch and depth readable from the top landing.
    for(let i=0;i<=9;i++){
      const u=-8.87+i*7.6/9;
      b.box(u,F+.525,v,.052,1.061,.055,silver);
    }
    for(const h of [.433,.73,1.058])b.box(-5.07,F+h,v,7.65,.05,.061,trim);
  }
  b.contact(-1.265,s.v,.115,2.53,F-.22,F+1.09,'upper landing end guard');
  for(const h of [.44,.758,1.058])b.box(-1.27,F+h,s.v,.072,.049,2.53,trim);
  b.box(-1.26,F+.542,s.v,.059,1.09,.059,silver);
  b.contact(-8.923,s.v,.094,2.449,-.25,F-.26,'upper stair return');
  b.box(-8.921,mid(F,G),s.v,.095,F-G,2.36,cool);
  // Stair end at large level numeral. The wall stops short of the circulation
  // band so visitors can turn freely off the upper landing.
  b.wall(-11.46,15.50,.17,5.35,F,6.391,orange,'stair end wall');
  b.sticker('upper',-11.37,F+1.65,s.v,1.96,.49,Math.PI/2);
  b.box(-11.346,F+.132,s.v,.088,.263,5.05,low);
  downlights(b,-10.05,6.34,s.v,4,2.96,0);
  // Nothing can spawn in the unused strip behind this end wall or beneath
  // the top landing. These are not furnished/claimed private rooms.
  b.wall(-13.22,15.51,3.49,5.30,F,6.39,plaster,'upper landing return');
  b.wall(-12.04,15.292,6.35,5.672,G,F-.3,plaster,'lobby return');
}

function foyer(b){
  const front=12.26;
  const segments=[[-15.1,-.97],[5.636,15.1]];
  for(const [l,r] of segments){
    b.wall(mid(l,r),front,r-l,.186,G,F-.27,plaster,'lobby backing');
    b.box(mid(l,r),G+.066,front+.105,r-l,.127,.026,low);
  }
  glazed(b,'u',front,-.97,.31,G,2.872,{bar:true,frame:trim});
  glazed(b,'u',front,3.385,5.639,G,2.872,{bar:true,frame:trim});
  lintel(b,'u',front,-.97,5.638,2.865,F-.27);
  for(const x of [-.902,.31,3.385,5.557])b.box(x,1.483,front,.058,2.83,.138,silver);
  for(let j=0;j<3;j++)vents(b,-.49+2.858*j,3.092,front+.092,1.515);
  sign(b,'hall',2.029,3.092,front+.141,1.699);
  b.box(2.91,2.864,17.966,1.184,.358,.067,ink,Math.PI);
  b.sticker('exit',2.91,2.864,17.929,1.157,.337,Math.PI);
  b.sticker('entry',2.91,2.864,18.003,1.157,.337);
  b.sticker('stairs',-2.851,2.248,front+.105,2.594,.365);
  b.box(-2.87,1.701,front+.111,1.396,.063,.052,orange);
  for(const d of [-1,1])b.box(-3.457,1.70+d*.115,front+.113,.32,.06,.057,orange,0,'body','room',0,d*.784);
  b.box(7.49,1.727,front+.123,2.773,.988,.073,silver);
  b.sticker('note',7.49,1.727,front+.164,2.678,.882);
  b.wall(9.124,15.172,.208,5.835,G,F-.291,cool,'lobby east return');
  b.wall(12.146,15.174,5.895,5.835,G,F-.295,cool,'lobby back wall');
  b.wall(-.055,17.527,.113,1.14,G,F-.3,plaster,'stair wall');
  b.box(1.827,G+.004,16.442,2.893,.01,1.124,0x707674);
  for(const x of [1.641,5.793])downlights(b,x,F-.325,13.41,2,0,3.334);
  b.box(8.402,.623,15.452,.895,1.045,2.87,0x718286);
  b.contact(8.411,15.452,1.068,2.907,G,1.195,'information counter');
  b.box(8.35,1.131,15.452,1.021,.091,2.97,0xd5bea2);
  b.box(7.948,.844,15.452,.061,.097,2.837,orange);
  b.sticker('service',8.997,1.80,15.452,2.134,.30,-Math.PI*.5);
  b.shade(8.323,G,15.452,1.83,3.619);
}

function roomGlazing(b){
  // Repeated lower glass and upper laboratory windows enclosing a light well.
  for(const s of [-1,1]){
    const x=U+s*R,face=-s*Math.PI/2;
    for(const [floor,head,cap] of [[G,2.83,F-.296],[F,6.096,6.401]]){
      const lower=floor===G;
      const cuts=lower?[[-14.25,-9.224],[-7.423,6.38],[8.34,E]]:
        s<0?[[-11.78,-8.80],[-7.07,6.38],[8.34,E]]:
          [[-19.8,-11.78],[-11.78,6.38],[8.34,E]];
      for(const [l,r] of cuts)
        glazed(b,'v',x,l,r,floor,head,{sill:lower?.015:.44,frame:silver,spacing:1.655,why:'open lab glass'});
      for(const [l,r] of [[lower?-14.25:-19.82,E]])lintel(b,'v',x,l,r,head,cap,plaster);
      for(const z of [7.36,...(lower?[-8.32]:s<0?[-7.935]:[])]){
        sign(b,lower?'open':'training',x-s*.106,head+.137,z,1.655,face);
      }
      for(const z of [-10.426,-4.168,2.176,10.6]){
        b.wall(x,z,.308,.366,floor,cap,white,'lab upright');
        b.box(x,floor+.087,z,.351,.171,.409,silver);
      }
    }
    // Head return at far end of lower lab.
    const out=s<0?-14.112:14.927;
    b.wall((out+x)/2,-14.248,Math.abs(out-x),.161,G,F-.297,cool,'open lab return');
    // Upper lab ends at a real cross-aisle to the training room.
    b.wall(mid(x,out),-11.78,Math.abs(out-x),.182,F,6.378,plaster,'teaching wall');
    b.wall(mid(x,out),E,Math.abs(out-x),.18,F,6.378,plaster,'east teaching wall');
    b.wall(x,-15.89,.17,8.0,F,6.352,plaster,'far gallery wall');
    for(const z of [-13.2,-16.62,-19.34])
      b.box(x-s*.101,F+1.648,z,.056,1.94,.159,0xadbdba);
    if(s>0){
      b.box(x-.054,1.565,4.702,.022,2.132,1.393,silver);
      b.sticker('lettering',x-.069,1.565,4.702,1.36,2.1,face);
    }
    downlights(b,U+s*8.633,F-.33,10.975,8,0,-3.253);
    downlights(b,U+s*8.824,6.337,10.87,7,0,-3.276);
  }
  // Fill the thin recess between the south lining and the original outer
  // wall, so the field cannot return a spawn in a closed air gap.
  b.wall(-14.677,-3.474,.842,33.19,G,6.39,cool,'south lining return');
  // The outside silhouette retains the original service volume on +u.
  for(const y of [G,F]){
    const cap=y===G?F-.299:6.385;
    b.wall(-14.185,-.88,.17,26.94,y,cap,cool,'south room return');
    b.wall(12.103,6.125,.15,12.176,y,cap,cool,'north room return');
    b.wall(13.536,.114,2.943,.157,y,cap,cool,'room return');
    b.wall(14.966,-7.069,.129,14.349,y,cap,cool,'outer room return');
    // Bright blinds, with stepped openings through the alternating slats.
    for(const [x,a,c,s] of [[-14.06,-13.546,10.19,1],[14.839,-13.596,-.393,-1],[11.986,.71,10.206,-1]]){
      const len=c-a,v=mid(a,c),pitch=b.lite?.283:.173;
      b.face(x,y+1.68,v,len,1.89,0xcddedb,s*Math.PI/2,'glow','room',undefined,[.54,.55,.96,1.01]);
      for(let j=0;j<Math.floor(len/pitch);j++){
        const z=a+j*pitch+.5*pitch;
        b.box(x+s*.046,y+1.676,z,.022,1.917,pitch*.75,0xdce8e8,.25*s);
      }
      b.box(x+s*.059,y+.715,v,.146,.092,len+.16,white);
      b.box(x+s*.047,y+2.641,v,.096,.055,len+.09,silver);
    }
  }
}

function rearRooms(b){
  // Two separate glazed discussion rooms behind the atrium pier.
  const l=U-5.616,r=U+5.616,v=-14.21,back=-19.433;
  for(const x of [l,U,r])b.wall(x,mid(v,back),.179,v-back,G,F-.302,plaster,'group study side');
  b.wall(U,back,r-l,.144,G,F-.302,white,'study rear wall');
  for(const s of [-1,1]){
    const x=U+s*2.802;
    glazed(b,'u',v,x-2.76,x-1.124,G,2.719,{sill:.698,frame:silver,why:'study window'});
    glazed(b,'u',v,x+.63,x+2.763,G,2.719,{sill:.698,frame:silver,why:'study window'});
    lintel(b,'u',v,x-2.78,x+2.78,2.704,F-.292);
    sign(b,'discuss',x-.245,2.894,v+.107,1.652);
    downlights(b,x,F-.327,-15.675,2,0,-2.163);
    const a=s<0?-14.11:r,c=s<0?l:14.96;
    b.wall(mid(a,c),mid(v,back),c-a,v-back,G,F-.3,plaster,'study wing return');
  }
  b.wall(0,-19.814,30.29,.737,G,F-.28,0xd9dfdd,'rear perimeter lining');
  // The first-floor training room sits *behind* the orange glazed face. Both
  // sides are accessible from the gallery; the front remains real glass.
  const left=U-I,right=U+I;
  for(const s of [-1,1]){
    const x=U+s*I;
    b.wall(x,-14.208,.145,4.889,F,6.385,plaster,'training partition');
    b.wall(x,-19.281,.145,1.726,F,6.385,plaster,'training partition');
    lintel(b,'v',x,-18.422,-16.652,6.04,6.378);
    sign(b,'training',x+s*.112,6.183,-17.54,1.506,s*Math.PI/2);
    downlights(b,U+s*2.108,6.334,-12.961,3,0,-2.64);
    downlights(b,U+s*5.251,6.334,-13.056,3,0,-2.95);
    b.box(x,F+1.274,-16.646,.16,2.548,.058,silver);
    b.box(x,F+1.274,-18.407,.16,2.548,.058,silver);
  }
  b.wall(U,-19.884,right-left,.162,F,6.385,white,'upper rear lining');
  // Solid lateral returns prevent spawning inside decorative closures.
  for(const [l,r] of [[-15.15,U-R],[U+R,15.15]])
    b.contact(mid(l,r),-15.966,r-l,8.283,F,6.281,'upper return');
}

export function constructCitc(b){
  b.support({id:'citc-ground',u:0,v:-.885,w:30.53,d:39.36,y:G,priority:12});
  b.top(0,G,-1.03,30.27,38.87,0xe0dfd9,'tile');
  // Preserve the run from the original entry tile to the glazed vestibule.
  b.top(2.91,G+.001,18.45,3.09,.84,0xdadad3,'tile');
  b.top(U,G+.002,-1.01,9.465,26.12,white,'tile', 'room',[.91,1,.97,.92]);
  for(const s of [-1,1]){
    const x=U+s*5.622;
    b.top(x,G+.003,-1.008,1.779,26.463,0xabaeac,'tile');
    for(let j=0;j<84;j++){
      b.top(x,G+.005,-14.081+j*.315,1.777,j%4===2?.16:.123,0xc9cbc6,'body');
    }
  }
  galleryDeck(b);staircase(b);foyer(b);roomGlazing(b);rearRooms(b);
}
