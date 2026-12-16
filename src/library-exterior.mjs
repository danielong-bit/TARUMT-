/**
 * Official KL Library About Us photograph + supplied diagram. Recessed centre,
 * cream cornices, inset brick, paired inverted-L windows. Unpictured
 * elevations/measurements are extrapolated for the game, not survey data.
 */
const PI=Math.PI, warm='#ead5ae', stone='#eedfbe', trim='#f4e6ca', shade='#aa8b6a', steel='#a8b2b6', port='#dedcd3';
export function libraryExterior(k) {
  const {set,box,face,sign,block,ao}=k;
  set('outer');
  box(0,.011,0,24,.151,33,'#bcb4a5');
  box(0,3.861,-.59,23.44,.31,30.65,stone,0,'plaster');
  box(0,6.75,-1.08,23.2,5.56,24.36,warm,0,'plaster');
  box(0,9.45,-1.08,23.43,.13,24.56,shade);
  box(0,9.64,-1.08,23.73,.31,24.91,stone);
  box(0,9.83,-1.08,23.94,.11,25.13,trim);
  box(0,9.68,11.45,8.5,.45,.075,stone);
  sign('tower',0,9.691,11.505,8.27,.57);
  function sash(u,y,v,w,h,cols,rows,yaw=0) {
    const c=Math.cos(yaw),s=Math.sin(yaw);
    const strip=(x,yy,z,wi,ht,di,co,kind='matte')=>box(u+x*c+s*z,y+yy,v-x*s+c*z,wi,ht,di,co,yaw,kind);
    strip(0,0,0,w+.14,h+.17,.066,shade);
    strip(0,0,.047,w+.036,h+.052,.04,trim);
    strip(0,0,.076,w,h,.038,'#ffffff','glass');
    for(let j=0;j<=cols;j++)strip((j/cols-.5)*w,0,.115,.043,h+.04,.042,steel,'silver');
    for(let j=0;j<=rows;j++)strip(0,(j/rows-.5)*h,.119,w+.054,.05,.05,steel,'silver');
    strip(0,-h*.5-.075,.15,w+.2,.084,.27,trim);
  }
  sash(0,6.56,11.12,6.05,4.72,10,5);
  for(const s of [-1,1]){
    const u=8.01*s;
    box(u,7.43,12.34,7.36,6.91,4.71,warm,0,'plaster');
    box(u,7.43,-14.2,7.36,6.91,3.45,warm,0,'plaster');
    for(const [v,d] of [[12.34,4.71],[-14.2,3.45]]){
      box(u,10.65,v,7.49,.23,d+.24,shade);
      for(let j=0;j<3;j++){
        box(u,10.82+j*.137,v,7.73+j*.105,.11,d+.58+j*.128,trim);
        box(u,10.883+j*.137,v,7.69+j*.105,.027,d+.53+j*.128,'#ae8c6a');
      }
    }
    for(const side of [-1,1]) {
      hookedLight(k,u,side);
      sash(u+side*1.795,7.21,-15.955,1.45,5.03,2,5,PI);
    }
    for(const off of [-3.078,-.769,.769,3.078]){
      const w=Math.abs(off)<1?1.143:.568;
      face('brick',u+off,5.97,14.717,w,3.67,0,'#fff5ec',[0,0,w/2.44,3.67/1.64]);
      box(u+off,7.854,14.765,w+.026,.112,.123,shade);
      box(u+off,7.926,14.797,w+.066,.065,.153,trim);
      box(u+off,7.997,14.777,w+.039,.048,.12,'#d6c2a4');
    }
    for(const off of [-3.52,0,3.52]){
      box(u+off,7.285,14.82,.32,6.63,.25,stone,0,'plaster');
      for(let i=0;i<3;i++)box(u+off,10.28+i*.162,14.958+i*.046,.29+i*.055,.146,.19+i*.063,trim);
    }
    // Deep return running from the two pavilions to the recessed centre.
    for(const [h,l,w] of [[9.17,.17,.22],[9.33,.15,.28],[9.5,.14,.36]]) {
      box(3.997*s,h,11.36,w,l,.46,stone);
    }
    box(3.78*s,6.93,11.167,.09,5.75,.092,'#bcaf95');
    box(3.78*s,6.93,11.208,.055,5.75,.084,'#f1e4cc');
    sash(4.29*s,7.04,12.82,1.85,4.93,3,5,-s*PI/2);
    for(let i=0;i<7;i++){
      const v=-11.1+i*3.67;
      sash(11.72*s,7.03,v,2.68,3.2,4,4,s*PI/2);
      face('brick',11.749*s,4.657,v,3.49,1.21,s*PI/2,'#f4e6da',[0,0,1.48,.83]);
      box(11.716*s,6.87,v+1.76,.207,5.75,.23,stone);
    }
    for(const v of [-11.72,-4.49,2.78,10.67])box(11.57*s,1.88,v,.291,3.63,.48,stone);
    box(s*11.585,.537,-.535,.21,.89,29.87,'#ddd2bc');
    box(s*11.585,3.375,-.535,.215,.66,29.87,'#e8decc');
    box(s*11.58,1.98,-.535,.062,2.14,29.87,'#b3d7e1',0,'clear');
    for(let j=0;j<=20;j++)box(s*11.585,1.97,-15.45+j*1.498,.114,2.18,.058,port,0,'silver');
    for(const h of [1,2.69,3.035])box(s*11.585,h,-.535,.13,.073,29.87,port,0,'silver');
    block(s*11.59,-.52,.268,30.17,'window wall');
    foldedAwnings(k,s);
    for(const d of [5.63,9.58,11.11]){
      box(d*s,1.78,15.567,.112,3.47,.132,'#cfc1aa');
      block(d*s,15.567,.14,.156,'veranda post');
    }
    box(8*s,1.984,14.52,7.11,3.48,.047,'#abcfdf',0,'clear');
    box(8*s,.345,14.515,7.12,.52,.22,'#d2c099');
    for(let j=0;j<6;j++)box((4.47+1.415*j)*s,1.99,14.522,.063,3.49,.115,port,0,'silver');
    for(const h of [.56,2.87,3.57])box(8*s,h,14.527,7.065,.061,.105,port,0,'silver');
    for(const h of [1.054,1.157])box(8*s,h,14.552,7.06,.058,.012,'#eaf6f6',0,'frost');
    block(8*s,14.52,7.12,.2,'flanking window');
    box(s*4.42,1.885,14.01,.182,3.63,1.133,'#d5c6ad');
    block(s*4.42,14.01,.182,1.133,'lobby return');
    planterAndPalm(k,s);
  }
  box(0,1.886,-15.625,23.3,3.648,.326,stone,0,'plaster');
  block(0,-15.625,23.3,.326,'back wall');
  for(let j=-2;j<=2;j++)sash(j*4.35,1.965,-15.81,3.47,1.81,5,2,PI);
  sash(0,6.41,-13.34,7.7,4.63,10,5,PI);
  portico(k);
  for(const s of [-1,1]){
    box(s*4.382,1.859,15.744,.281,3.526,.287,trim,0,'plaster');
    box(s*4.382,.273,15.744,.418,.351,.41,'#bbad96');
    box(s*4.382,.471,15.744,.408,.047,.398,trim);
    box(s*4.382,.517,15.744,.346,.048,.344,'#e1cbad');
    box(s*4.382,3.13,15.744,.346,.064,.366,trim);
    box(s*4.382,3.181,15.744,.323,.047,.344,shade);
    block(s*4.382,15.744,.416,.41,'portico column');
    for(let i=0;i<4;i++)box(s*4.382,3.244+i*.13,15.758,.282+i*.097,.125,.37+i*.098,stone);
    box(s*4.382,3.55,14.577,.322,.237,2.533,stone);
    box(s*3.056,1.938,13.47,2.523,3.41,.052,'#b7d8e0',0,'clear');
    for(let i=0;i<3;i++)box(s*(1.802+i*1.23),1.896,13.5,.071,3.566,.101,port,0,'silver');
    for(const h of [.194,2.931,3.542])box(s*3.04,h,13.5,2.545,.077,.139,port,0,'silver');
    block(s*3.075,13.493,2.605,.164,'glazed entrance');
    box(s*2.612,1.531,13.615,1.635,2.651,.036,'#b0d2dd',0,'clear');
    box(s*1.818,1.507,13.66,.05,2.78,.043,steel,0,'silver');
    box(s*1.841,1.515,13.687,.028,2.754,.016,'#2c3437');
    box(s*2.614,.199,13.645,1.645,.074,.068,steel,0,'silver');
    for(const u of [1.9,3.12])box(s*u,2.8,13.666,.111,.11,.05,'#b2b5ac',0,'silver');
    for(let j=0;j<2;j++)box(s*2.61,1.101+.125*j,13.648,1.57,.049,.011,'#e5f0ec',0,'frost');
  }
  box(0,3.262,13.497,3.578,.654,.04,'#a9ccd6',0,'clear');
  box(0,2.928,13.505,3.652,.102,.155,port,0,'silver');
  box(0,.101,13.478,3.62,.012,.125,steel,0,'silver');
  ao(0,13.444,4.012,.1,.54);
  ao(0,14.03,8.5,.94,.26);
}

// A single continuous hooked light. The narrow upper panels fold towards the
// central pier, rather than sitting like a separate transom above the panes.
function hookedLight({box},u,side){
  const left=.183,right=2.793,elbow=(left+right)/2;
  const bottom=4.04,turn=8.633,top=9.846;
  const segment=(a,b,low,high,v,d,c,m)=>box(u+side*(a+b)/2,(low+high)/2,v,b-a,high-low,d,c,0,m);
  for(const [a,b,y] of [[left,elbow,turn],[elbow,right,bottom]]){
    segment(a,b,y,top,14.749,.085,'#53636a');
    segment(a,b,y+.012,top-.018,14.795,.026,'#c0c9d2','glass');
  }
  for(let j=0;j<7;j++){
    const x=left+j*(right-left)/6,y=j<3?turn:bottom;
    segment(x-.017,x+.017,y,top,14.84,.048,'#d8dfde','silver');
  }
  for(let j=0;j<8;j++){
    const y=j<5?bottom+(turn-bottom)*(j/5):turn+(top-turn)*(j-5)/2;
    segment(j<5?elbow:left,right,y-.021,y+.021,14.842,.055,'#d8dfde','silver');
  }
  for(const [a,b,low,high] of [[left,elbow,turn-.105,turn-.018],[right,right+.085,bottom,top+.08],[elbow-.077,elbow,bottom,turn-.08]]){
    segment(a,b,low,high,14.802,.223,trim);
  }
  segment(left,right+.09,top+.024,top+.082,14.79,.172,stone);
  segment(left,elbow,turn-.157,turn-.104,14.755,.115,shade);
}

function foldedAwnings({box,face},s) {
  // Fold the cladding around the short return; the columns meet the dark
  // soffit. The palms are on the outer edge of the planter, clear of the lip.
  for(const [a,b,y,v] of [[6.913,11.785,3.62,15.571],[3.985,6.936,3.294,15.663]]){
    const u=s*(a+b)*.5,w=b-a;
    box(u,y+.135,(v+14.43)*.5,w,.126,v-14.43,'#63372d');
    box(u,y-.057,v,w,.47,.075,'#8c3d30');
    box(u,y+.191,v+.029,w+.022,.052,.087,'#65332e');
    box(u,y-.293,v+.009,w+.023,.044,.097,'#6e2c20');
    const n=Math.round(w/.091);
    for(let l=0;l<n;l++)box(s*(a+(l+.5)*w/n),y-.057,v+.043,.026,.452,.026,'#ac503a');
    for(const x of [a,b]){
      const sign=x===a?-s:s;
      box(s*x,y-.057,(v+14.47)*.5,.066,.47,v-14.47,'#793327');
      for(let i=1;i<12;i++)face('matte',s*x+sign*.037,y-.057,14.49+i*.09,.026,.436,sign*PI/2,'#9d4736');
    }
  }
}

function portico(k){
  const {box,sign,piece,face}=k;
  // Cast concrete slab with a recessed fan-shaped fanlight at the doors.
  // The broad folded fascia aligns to the university About Us header; the
  // glazed metal detail is interpreted from the earlier campus-life closeup.
  box(0,3.781,14.383,11.61,.194,3.72,stone);
  box(0,4.047,14.47,11.786,.429,3.56,warm,0,'plaster');
  box(0,4.269,15.462,11.835,.076,1.575,trim);
  for(let i=0;i<3;i++) {
    box(0,3.846+i*.249,16.306,11.87,.229,.17,trim);
    box(0,3.974+i*.249,16.316,11.81,.028,.122,shade);
    for(const s of [-1,1]){
      box(s*5.923,3.846+i*.249,15.47,.091,.229,1.708,stone);
      box(s*5.909,3.974+i*.249,15.47,.086,.033,1.716,shade);
    }
  }
  sign('entrance',0,4.1,16.423,6.48,.759);
  // A single tilted floodlight on its shoe, not a rectangle floating above it.
  box(0,4.358,15.617,.27,.109,.308,'#394246',0,'silver');
  for(const s of [-1,1])box(s*.184,4.516,15.616,.038,.275,.069,'#646d70',0,'silver');
  box(0,4.618,15.631,.432,.311,.129,'#384441',0,'matte',.23);
  box(0,4.599,15.705,.345,.242,.03,'#d1d4c7',0,'silver',.23);
  box(0,3.578,16.046,8.753,.219,.396,'#d6bf9a');
  box(0,3.675,15.876,8.32,.043,.104,'#826a52');
  box(0,3.575,13.542,8.641,.244,.217,'#dfcfb3');
  // Slightly cool, shallow pane bed, with glazed leaves, spoke caps, and
  // outer baffles visible from below the projecting roof.
  box(0,3.664,14.731,7.86,.035,2.232,'#99b6c1',0,'silver');
  box(0,3.634,14.731,7.84,.017,2.222,'#80b2c5',0,'clear');
  const radius=2.14,v0=13.648,coeff=1.19;
  const bar=(x,z,b,d,w,h,y,c)=>box((x+b)/2,y,(z+d)/2,Math.hypot(x-b,z-d)+.014,h,w,c,Math.atan2(z-d,b-x),'silver');
  for(let j=0;j<=16;j++){
    const angle=PI*j/16,dx=coeff*Math.cos(angle),dz=Math.sin(angle);
    bar(0,v0,radius*dx,v0+radius*dz,.043,.085,3.585,'#d1dddd');
    if(j)for(const r of [1.036,radius]){
      bar(r*dx,v0+r*dz,r*coeff*Math.cos(angle-PI/16),v0+r*Math.sin(angle-PI/16),.048,.086,3.592,'#b6cacd');
    }
  }
  for(const s of [-1,1]){
    for(const i of [2.61,3.197,3.905]){
      box(s*i,3.569,14.721,.058,.111,2.275,'#cdd4ce',0,'silver');
    }
    for(let i=0;i<=4;i++)box(s*3.277,3.569,13.654+i*.544,1.356,.104,.044,'#bec9c8',0,'silver');
    for(const v of [14.166,15.303]){
      box(s*4.033,3.593,v,.302,.168,.456,trim);
      box(s*4.033,3.509,v,.185,.016,.184,'#726659');
      piece('disc',s*4.033,3.498,v,.132,.023,.132,'#fff2d3',0,'lamp');
    }
  }
  piece('disc',0,3.526,v0,.308,.055,.308,'#fff7db',0,'lamp');
  // Door sensor centred on the silver horizontal slider, black rubber stop.
  box(0,2.983,13.58,3.73,.118,.173,'#b9c4c6',0,'silver');
  box(0,2.915,13.625,3.607,.032,.06,'#41444a');
  box(0,3.012,13.696,.227,.091,.065,'#232d30');
  face('matte',0,3.013,13.732,.072,.021,0,'#779666');
  for(const x of [-.954,.954])box(x,3.25,13.54,.04,.455,.05,port,0,'silver');
  porchStorage(k);
}

function porchStorage({box,block,ao,pole}){
  // Small mesh-backed bag shelf beside the entrance, never in the opening.
  // Size and position are illustrative; the public guidance lists both items.
  const rack='#505c60',lip='#9fa9a5';
  box(3.455,.817,13.7,.94,1.398,.044,'#424849');
  for(const u of [2.999,3.909])for(const v of [13.717,14.016])
    box(u,.807,v,.04,1.426,.047,rack,0,'silver');
  for(let j=0;j<=4;j++){
    const y=.182+j*.333;
    box(3.451,y,13.865,.95,.025,.368,rack,0,'silver');
    box(3.451,y,14.043,.941,.052,.025,lip,0,'silver');
    if(j<4)box(3.451,y+.166,13.865,.026,.317,.334,rack);
  }
  const umb=4.122;
  box(umb,.134,13.859,.333,.054,.364,rack);
  for(const dx of [-.144,.144])for(const dz of [-.143,.143])
    box(umb+dx,.365,13.859+dz,.022,.477,.023,rack,0,'silver');
  for(const y of [.284,.58]){
    for(const d of [-.152,.152]){
      box(umb,y,13.859+d,.32,.032,.022,lip,0,'silver');
      box(umb+d,y,13.859,.022,.032,.299,lip,0,'silver');
    }
  }
  pole(umb,.163,13.815,umb+.075,.84,13.788,.075,'#303947');
  pole(umb+.075,.83,13.788,umb+.089,.99,13.784,.027,'#665043');
  pole(umb+.089,.99,13.784,umb+.153,.99,13.784,.032,'#665043');
  block(3.65,13.866,1.36,.391,'porch bag rack and umbrella stand');
  ao(3.65,13.984,1.45,.302,.35);
}
function planterAndPalm(k,s){
  const {lite,box,pole,piece,face,block,surface,ao,rng}=k;
  const uc=8.16*s;
  box(uc,.38,15.425,6.17,.583,1.37,'#783c2d');
  box(uc,.702,15.425,6.24,.087,1.45,'#b59577');
  face('brick',uc,.38,16.122,6.17,.579,0,'#e7c5af',[0,0,2.98,.42]);
  face('brick',uc-3.092*s,.38,15.425,1.37,.579,-s*PI/2,'#e7c5af',[0,0,.68,.42]);
  block(uc,15.425,6.17,1.37,'brick planter');
  for(let i=0;i<18;i++){
    const u=uc-2.86+i*.336;
    piece('leaf',u,1.011+rng()*.058,15.53,.72,.715+rng()*.138,1.12,['#607631','#798f40','#53722e'][i%3],rng()*6.2,'green');
  }
  for(let i=0;i<4;i++){
    const u=s*(5.58+i*1.57);
    pole(u,.762,15.33,u,1.792,15.31,.057,'#6e5631');
    for(let j=0;j<5;j++)piece('leaf',u+(rng()-.5)*.51,1.794+.13*rng(),15.33+(rng()-.5)*.51,.886,.584,.824,['#4c692f','#556f28','#476123'][j%3],rng()*5.1,'green');
  }
  for(let i=0;i<(lite?135:360);i++){
    const u=uc+(rng()-.5)*6.05,v=15.8+.226*rng(),y=.92+.41*rng(),l=.04+.115*rng();
    surface('green',[[u,y,v],[u+l*.4,y-.022,v+.026],[u+l*.57,y+l*.74,v+.064],[u-.004,y+l,v+.019]],['#8e9e3d','#667f35','#728832','#537531'][i%4]);
  }
  // Trunks rise on the public side of the valance, not through its roof.
  const x=8.89*s,z=15.941,h=10.93+(s>0?1.16:0);
  pole(x,.72,z,x+s*.44,h,z-.24,.311,'#726d52');
  for(let j=1;j<24;j++){
    const t=j/25;
    pole(x+.44*s*t,.72+(h-.72)*t,z-.24*t,x+.44*s*t,.76+(h-.72)*t,z-.24*t,.328,j%4?'#8b8466':'#52533a');
  }
  const n=lite?10:17;
  for(let i=0;i<n;i++){
    const angle=i*2.4,len=2.3+rng()*1.52,fall=(i%4)*.76+rng()*.51,dx=Math.cos(angle),dz=Math.sin(angle);
    const at=(t,wing=0,drop=0)=>[x+.44*s+len*dx*t+wing*dz,h+Math.sin(t*2.57)*1.05-fall*t-drop,z-.24+len*dz*t-wing*dx];
    const segments=lite?7:12;
    for(let j=0;j<segments;j++){
      const t=j/segments,end=(j+1)/segments;
      const w=Math.sin(t*2.9)*.42+.059;
      surface('green',[at(t,-.038),at(t,.038),at(end,.026),at(end,-.026)],'#6a7240');
      for(const side of [-1,1])surface('green',[at(t),at(t+.06,w*side,.146),at(end+.018,w*side*.804,.25),at(end-.008)],['#526b31','#718337','#447039','#728144'][(i+j)%4]);
    }
  }
  ao(uc,15.51,6.44,1.429,1);
}
