// The original V6 frontage and FM Café remain. Vertical-capable V7 builds
// open the Cyber Centre; a 2-D fallback stays closed rather than putting an
// unwalkable stair or invisible upper-room obstacles across a flat route.
import {makeCitcKit} from './citc-kit.mjs';
import {constructCitc,openCitcEntry,openCitcEnvelope} from './citc-architecture.mjs';
import {furnishCitc} from './citc-fixtures.mjs';
const silver=0xb9c1be,pewter=0x68716c,white=0xeeeadd,marble=0xd3d4cd,teal=0x627e7a,graphite=0x303d40;
const red=0xe56539,ochre=0xc97347,green=0x46564b,ebony=0x313530;
const W=18.34;
function drive(k){
  const {box,pillar,beam,tiles,label,doors,block,part,inLayer,top,vine}=k;
  const A=2.74,L=A-9,R=A+9,back=W-.15,far=36.26;
  const mid=(back+far)*.5,span=far-back;
  // The transparent bay sits within opaque white wings, rather than a
  // billboard of reflected sky. The drive and crossing beneath are road-owned.
  box(A,5.07,back+3.266,18.42,.259,6.811,white);
  box(A,5.126,34.614,18.42,.466,3.308,white);
  box(A,5.105,36.281,18.452,.533,.175,marble);
  box(A,4.863,36.246,18.452,.047,.197,0xbdbbb3);
  for(const u of [L-.037,R+.037])box(u,5.087,mid,.217,.57,span,white);
  for(let i=0;i<=9;i++){
    const u=L+i*2;
    box(u,4.857,mid,.119,.269,span,0xe6e3d9);
    box(u,5.21,28.998,.078,.093,8.095,0xc6cbc8);
    if(i!==9){
      box(u+1,5.175,28.998,1.936,.039,8.065,0xb5ccc0,0,'skylight');
      box(u+1,4.966,(back+24.962)/2,.05,.073,6.731,silver);
    }
  }
  for(let j=0;j<10;j++)box(A,5.184,24.961+j*.896,18.127,.092,.065,marble);
  // In game scale the bus loop meets the public drive under the east lip.
  // Place the three uprights to the west, cantilevering the glazed roof so
  // the through route and zebra remain fully walkable on both timelines.
  for(const [u,v] of [[-4.296,24.243],[5.06,25.001],[10.95,24.214]]){
    pillar(u,v,.461,.467,4.863,0x686f70,'covered drive column');
    box(u,4.623,v,.705,.493,.854,0x7a8080);
    box(u,4.367,v,.484,.283,.492,0x6b7374);
    box(u,1.034,v+.243,.295,.103,.044,0xe9d38b);
    box(u,4.683,(35.875+v)*.5,.221,.295,35.875-v,0xc7c8c2);
    beam([u,4.179,v],[u,4.669,v+2.175],.149,0xcfd3cd,'box');
  }
  for(const u of [L-.989,A-3.314,A+4.225,R-.63]){
    pillar(u,19.037,.378,.397,4.97,0x828780,'covered entrance pier');
    beam([u,3.51,19.016],[u,4.844,20.25],.144,marble,'box');
  }
  for(const j of [1,3,5,7]){
    const u=L+j*2;
    box(u,4.716,22.965,.315,.052,1.157,0x5b6565);
    inLayer('now',()=>box(u,4.681,22.965,.279,.031,1.061,0xfff1cf,0,'lamp'));
  }
  box(A,5.567,20.391,13.873,.339,4.489,marble);
  box(A,6.23,20.639,13.083,.858,.319,0xd7d5ca);
  for(let j=0;j<6;j++)box(A,5.88+j*.132,20.821,13.095,.044,.081,0x8b9491);
  // Blue building name above the long, ribbed glass monitor in the 2024
  // aerial. A bold orange portal frames the north end of this elevation.
  box(A,7.16,18.777,13.049,3.991,1.54,0xdcded8);
  box(A,7.249,19.565,11.95,1.81,.116,teal,0,'glass');
  for(let i=0;i<=18;i++)box(A-5.994+i*.666,7.232,19.67,.052,1.84,.090,silver);
  box(A,7.135,19.672,12.09,.045,.095,silver);
  label('cyber',A,8.664,19.584,11.575,.683);
  if(typeof k.a.support==='function')openCitcEntry(k);
  else {
    doors(A+.187,W+.141,5.992,3.164,8,0x416d6d,0x888f89);
    block(A+.187,W+.239,6.15,.444,'CITC closed doors');
  }
  box(A+.187,3.746,W+.201,6.648,.761,.209,0x344345);
  label('gate',A+.187,3.737,W+.331,4.028,.571);
  box(A+3.719,1.783,W+.221,.864,3.484,.218,red);block(A+3.719,W+.187,.884,.334,'CITC orange jamb');
  box(A-3.329,1.79,W+.191,.721,3.47,.241,red);block(A-3.329,W+.191,.743,.412,'CITC orange jamb');
  for(let i=0;i<14;i++)for(const u of [8.728,-2.136]){
    box(u,.31+i*.274,W+.097,3.41,.075,.105,0x84958e);
  }
  tiles(5.18,22.374,11.134,8.005,13,10,[0xbfbdac,0xbab9ae,0xc2bfaf,0xb9b4a7],0x8a8577,.089);
  for(let i=0;i<3;i++)top(A,21.68+i*.147,6.118,.046,0x7f7a6d,.109);
  for(const u of [10.518,11.047,-1.085,-2.146,5.084,6.594])vine(u,5.271,36.413,1.1+Math.abs(u)%1);
}
function planter(k,u,v){
  const {box,pot}=k;
  for(let j=0;j<3;j++)pot(u-.65+j*.648,v,.799+(j%2)*.087,.113);
}
function table(k,u,v,n,wire=false){
  const {box,beam,part,block,inLayer,lite}=k,depth=n*.66;
  const woods=[0xb18f71,0xd1b696,0xb09272,0xd4bd9f,0xc09e7b,0xd4c2a3,0xc6ad8e,0xc5ae91,0xceb894,0xe0ccb1,0xd8bf9e,0xbca289,0xedd7b1];
  // Lamellae run across the short edge, following the butcher-block tables.
  const tabletop=0xcca67b,frame=wire?0xe5e6d8:0x2d312e;
  block(u,v,1.819,depth+.059,'FM Café table and seats');
  k.top(u,v,1.514,depth*.89,0x8d4e33,.109,'wall',[0,0,1,1],[1.18,.92,.91,1.13]);
  box(u,.83,v,.748,.064,depth,tabletop);
  for(let i=0;i<8*n;i++){
    const z=v-depth*.5+(i+.5)*.0825;
    const idx=(i*11+3+Math.round(-u*3.38))%woods.length;
    box(u,.866,z,.751,.014,.0817,woods[idx]);
    if(!lite&&i%2===0){
      const t=.148*Math.sin(i*5.16);
      k.top(u+t,z+.023,.376,.005,0xa78e72,.874);
      k.top(u-t,z-.022,.341,.003,0xe7d2ba,.874);
    }
  }
  for(const s of [-1,1]){
    box(u,.462,v+s*(depth*.5-.201),.098,.682,.109,ebony);
    box(u,.13,v+s*(depth*.5-.201),.587,.048,.412,ebony);
    for(let j=0;j<n;j++){
      const z=v-depth/2+(j+.5)*.66,x=u+s*.681;
      box(x,.555,z,.4,.052,.391,wire?0xe2e3d9:tabletop);
      for(const side of [-1,1]){
        for(const sign of [-1,1]){
          if(lite&&side===sign)continue;
          beam([x+sign*.186,.092,z+side*.171],[x+sign*.151,.534,z+side*.149],.034,frame,'box');
        }
        if(!wire)box(x,.226,z+side*.173,.34,.033,.031,frame);
      }
      if(wire){
        box(x+s*.237,.884,z,.034,.053,.448,frame);
        for(let i=-2;i<=2;i++){
          beam([x+s*.165,.538,z+i*.07],[x+s*.232,.887,z+i*.102],.023,frame,'box');
          if(i<2&&!lite)beam([x+s*.169,.552,z+i*.07],[x+s*.227,.88,z+(i+1)*.102],.019,frame,'box');
        }
      }
    }
  }
  inLayer('now',()=>{
    const x=u+.126;
    part('taper',x,.956,v,.13,.155,.13,0xf1e7cc);
    for(const j of [-1,0,1])part('bud',x+j*.051,1.076,v,.085,.154,.075,0x58854e,.5,'leaf',j*.55,.52*j);
  });
  inLayer('after',()=>{
    for(let i=0;i<4;i++)box(u+Math.sin(i*7)*.26,.88,v+.42*Math.cos(i*5),.067,.009,.152,0x9a744a,i*.891);
  });
}
function fm(k){
  const {pillar,pot,rail,box,solid,block,doors,tiles,label,part,beam,inLayer,vine,top}=k;
  const left=-11.06,right=-.97,width=right-left,mid=(left+right)/2,near=24.414;
  tiles(mid,21.515,width+.204,6.215,19,11,[0xc46c43,0xb36745,0xb95d36,0xb7663a],0x633622,.098);
  box(mid,.063,near,width+.302,.093,.207,0xad957d);
  box(mid,3.376,21.48,width+.314,.193,6.374,green);
  for(let j=0;j<=5;j++)box(left+j*width/5,3.234,21.595,.074,.139,6.171,0x394741);
  for(let i=0;i<4;i++){
    const u=[left+.11,-7.822,-4.296,-1.08][i];
    if(i===2)continue; // shared canopy pier above
    pillar(u,near-.149,.102,.115,3.281,green,'terrace beam');
  }
  // Folded glazed door wall and olive roll blinds, never an opening into a
  // guessed floor plan. Touching a glazed panel should stop the avatar.
  doors(mid,W+.139,width-.71,2.79,19,0x415253,0x676c6a);
  for(const u of [mid-.62,mid+.62]){
    box(u,1.528,W+.204,.042,.535,.047,0xc0c5c5,0,'metal');
    box(u,1.19,W+.21,.034,.055,.051,0xd2d7d4,0,'metal');
  }
  for(const u of [mid-3.14,mid-1.69,mid+1.68,mid+3.17])
    label('fm',u,1.57,W+.203,.21,.21);
  inLayer('now',()=>{
    for(const u of [-9.4,-6.25,-3.35]){
      box(u,3.198,20.741,1.57,.051,.075,0x434846);
      box(u,3.164,20.741,1.471,.021,.044,0xe8efeb,0,'lamp');
    }
  });
  block(mid,W+.26,width-.48,.418,'FM Café closed folding wall');
  for(const [u,w,h] of [[-10.545,3.449,.62],[-7.003,3.438,.88],[-3.069,4.264,.502]]){
    box(u,3.122-h*.5,18.828,w,h,.068,0x9faa69);
    box(u,3.128-h,18.851,w,.045,.093,0xe2e1bd);
    for(let j=0;j<7;j++)box(u-w/2+(j+.6)*w/7,3.122-h*.5,18.87,.026,h-.066,.016,0xa6ad73);
  }
  // Pleated cloth at the south end filters glancing light. The opening
  // below is outside the fenced edge and never implies entry to the lab.
  for(const [u,w,h] of [[left+.19,2.131,1.06],[left+.19,2.901,.744]]){
    const v=w<2.2?19.831:22.349;
    box(u,3.165-h*.5,v,.044,h,w,0x83915f);
    box(u,3.187-h,v,.074,.059,w,0xb8bb91);
    for(let i=0;i<10;i++)box(u+.022,3.162-h*.5,v+(i-4.5)*w/10,.012,h-.09,.027,0x98a76b);
  }
  // Two open sides share a continuous aisle past both kinds of seating.
  rail(left,18.574,left,near,.948,4,0xe9e8df,'terrace end rail');
  rail(left,near,-6.914,near,.941,3,0xe9e8df,'terrace fascia');
  rail(-4.697,near,right,near,.941,2,0xe9e8df,'terrace fascia');
  rail(right,18.794,right,22.125,.941,2,0xe9e8df,'terrace return');
  planter(k,-9.483,23.813);
  pot(-7.94,23.827,.86,.116);pot(-1.504,22.032,.749,.114);
  table(k,-9.884,21.33,3,true);table(k,-7.783,21.36,3,true);
  table(k,-4.508,21.355,3);table(k,-2.424,21.16,2);
  // Circular double-sided street badge with a subtle rim, standing out in
  // silhouette against the white glass drive. Coin axis is parallel to u.
  const a=-1.177,v=23.196;
  part('coin',a,2.491,v,.827,.157,.827,0x50483c,Math.PI/2,'metal',Math.PI/2);
  for(const s of [-1,1]){
    label('fm',a+s*.088,2.491,v,.815,.815,s*Math.PI/2);
    beam([a,2.829,v+s*.211],[a,3.341,v+s*.211],.021,0x433f34);
  }
  const m=-10.512;
  box(m,.638,19.248,.624,.766,.06,0x997445,-.165);
  block(m,19.249,.681,.566,'FM Café chalkboard',-.165);
  label('menu',m-.015,.656,19.303,.568,.649,-.165);
  for(const x of [m-.276,m+.276])for(const s of [-1,1])
    beam([x,.103,19.252+s*.238],[x,1.086,19.257],.041,0xa57d54,'box');
  // Fans and downlights are passive geometry. No mobile update cost.
  for(const u of [-9.937,-6.206,-2.931]){
    const z=21.994;
    part('pole',u,3.046,z,.067,.446,.067,graphite);
    part('pole',u,2.862,z,.258,.12,.258,graphite);
    for(let j=0;j<4;j++){
      const t=u+j*Math.PI/2;
      box(u+.372*Math.cos(t),2.851,z-.372*Math.sin(t),.574,.03,.101,0x3a4141,t,'wall',.23);
    }
    part('pole',u,3.137,20.093,.186,.236,.186,0x333633);
    inLayer('now',()=>part('pole',u,3.013,20.093,.146,.021,.146,0xffe1a7,0,'lamp'));
  }
  for(const u of [-8.92,-3.69,-1.837]){
    part('pole',u,3.151,22.987,.193,.241,.193,graphite);
    inLayer('now',()=>part('pole',u,3.027,22.987,.159,.018,.159,0xffedbd,0,'lamp'));
  }
  for(const u of [-10.76,-10.29,-9.993,-8.55,-4.695,-4.50,-3.92,-2.851])vine(u,3.486,24.708,1.21+Math.abs(u)%1);
}
// The 2024 aerial looking over the covered drive shows a dark planted
// edge beyond Gate 2. This offset line is ambient game geometry: not a
// field survey, nor a claim about the position or species of any tree.
// Roots stand beyond the playable Z maximum (+144); keep the road opening.
function southCanopy(k){
  const {beam,ground,crown,part,lite}=k;
  const groups=[[-133.1,148.5,9.33],[-126.46,150.3,10.1],[-119.89,147.1,7.66],
    [-114.12,145.8,9.2],[-108.71,147.56,7.8],[-104.04,149.1,11.31],
    [-99.29,147.6,6.71],[-95.06,159.3,8.1],[-87.68,158.4,9.17],[-84.15,147.46,8.06],
    [-80.79,149.91,7.32],[-77.31,147.72,10.19]];
  for(let j=0;j<groups.length;j++){
    // The V7 Gate 2 streetscape supplies the far lane planting itself.
    if((j===5||j>=6) && k.a.gate2Street===true)continue;
    const [x,z,h]=groups[j],[u,v]=ground(x,z),lean=.321*Math.sin(j*6.11);
    const crotch=[u-.34,h*.41,v+lean];
    beam([u,-.06,v],crotch,.109+h*.026,0x584337,'box');
    const limbs=lite?4:6;
    for(let i=0;i<limbs;i++){
      const t=i*2.399+j*.77,r=(i/(limbs-1))*.285*h;
      const px=u+Math.cos(t)*r,py=h-(r*.669)+.26*Math.sin(t),pz=v+Math.sin(t)*r;
      const bend=[u+(px-u)*.72,py*.745,v+(pz-v)*.52];
      beam(crotch,bend,.141,0x67533d,'box');beam(bend,[px,py,pz],.082,0x594735,'box');
      crown(px,py,pz,h*.632,h*.572,h*.654,[0x537333,0x597b42,0x648536,0x425d2f,0x3e6435][(i+3*j)%5],t);
    }
    for(let a=-2;a<=2;a+=lite?2:1){
      if(k.a.gate2Street===true&&j>=1&&j<=4)continue; // clear the new public sidewalk
      const d=Math.cos(j*1.6+a*3.7);
      crown(u+.214*d,.723+.34*d,v+1.31*a,1.84,1.716+.21*d,lite?3.793:2.66,0x68803a,j+a,!lite);
    }
  }
}
export function buildCITC(k){
  const {box,solid,face,block,top,tiles,label,pot,inLayer,beam,lite}=k;
  // Keep an irregular map silhouette: recessed monitor, long body, short
  // south return and a taller charcoal service bay on the north.
  const indoor=typeof k.a.support==='function';
  if(indoor)k.onPad(k.anchor,()=>openCitcEnvelope(k));
  else {
    solid(0,4.348,-1.041,30.702,8.696,38.762,0xadb1ac,'Cyber Centre closed core');
    box(.015,8.716,-.981,30.903,.306,38.885,marble);
  }
  solid(-15.63,2.896,-5.648,2.532,5.79,18.362,0xa1a39f,'Cyber Centre south return');
  box(-15.63,5.823,-5.648,2.813,.174,18.848,0xc3c2b7);
  if(!indoor)box(1.39,8.94,-.671,11.373,.237,34.117,0x6e8582,0,'glass');
  if(!indoor)for(let i=0;i<23;i++)box(1.39,9.086,-16.443+i*1.49,11.472,.096,.059,silver);
  solid(13.91,5.552,6.071,3.406,11.105,11.719,0x716f6c,'CITC north stair volume');
  box(13.917,10.047,15.126,4.693,1.706,6.457,0xafaca4);
  box(13.902,11.098,6.074,3.525,.188,11.835,marble);
  box(13.546,4.49,18.529,3.733,8.984,.485,0x747c7c);
  block(13.546,18.533,3.754,.482,'north orange portal');
  box(13.636,4.629,18.843,3.244,8.508,.22,0x6f9595,0,'glass');
  box(11.871,4.585,18.88,.267,9.17,.604,red);
  block(11.871,18.888,.279,.599,'orange portal upright');
  box(13.503,9.138,18.99,3.712,.333,.986,red);
  for(let j=0;j<7;j++)box(13.612,.406+j*1.367,18.985,3.248,.055,.08,marble);
  for(let j=0;j<4;j++)box(12.248+j*.914,4.661,18.993,.066,8.826,.093,white);
  // The service elevation in the paving report is punctuated by dark louvres,
  // white fins, short awnings and banks of pale grey condenser housings.
  for(const s of [-1,1]){
    const u=s*15.443;
    for(const y of [2.86,6.115]){
      box(u,y,-4.149,.174,1.652,29.786,0x626d70,0,'glass');
      for(let i=0;i<=17;i+=lite?2:1)box(u+s*.108,y,-18.861+i*1.723,.108,1.927,.125,silver);
      for(const j of [-1,0,1])box(u+s*.156,y+j*.484,-4.157,.092,.082,29.77,0x899692);
    }
    for(const y of [2.053,7.098])box(u,y,-4.154,.436,.174,29.898,white);
    box(u+s*.126,4.162,-1.84,.412,1.182,34.31,0xc6c9c1);
  }
  for(let i=0;i<=4;i++){
    const u=-13.871+i*6.887;
    box(u,4.192,-20.602,1.83,8.43,.737,0x656e6d);
    block(u,-20.587,1.823,.743,'service return');
    for(let j=0;j<15;j+=lite?2:1)box(u,1.114+j*.406,-20.994,1.59,.087,.054,0x373e3c);
  }
  for(const y of [3.497,7.095])box(0,y,-20.611,30.63,.198,.895,marble);
  inLayer('close',()=>{
    for(let i=0;i<10;i++)for(const row of [0,1]){
      const x=-11.242+i*.922,y=1.019+row*.814;
      box(x,y,-20.611,.845,.635,.521,0xb8b6ab);
      box(x,y,-20.889,.766,.512,.064,0x546061);
      for(let j=-2;j<=2;j+=lite?2:1)box(x,y+j*.089,-20.931,.746,.024,.045,0xb8b6ab);
    }
  });
  block(-7.245,-20.674,9.372,.613,'external condenser housings');
  box(-7.098,2.716,-20.906,9.796,.129,1.466,0xb2b4ad);
  for(let i=0;i<2;i++){
    const y=4.61+i*2.193;
    box(-8.541,y,18.464,12.877,1.592,.122,0x616f70,0,'glass');
    for(let j=0;j<20;j+=lite?2:1)box(-14.873+j*.654,y,18.556,.071,1.626,.086,silver);
    box(-8.541,y-.834,18.595,12.881,.091,.214,marble);
  }
  top(0,21.734,30.313,6.824,0x9a9b8f,.072);
  tiles(.36,25.318,24.702,1.811,21,2,[0xaaa89e,0xaeafa4],0x868578,.074);
  if(indoor)k.onPad(k.anchor,()=>drive(k));else drive(k);
  fm(k);southCanopy(k);
  const site=k.finish();
  if(indoor){
    const interiors=makeCitcKit(k);
    constructCitc(interiors);
    furnishCitc(interiors);
    site.citc=interiors.finish();
    for(const p of ['draws','triangles','instances'])site.stats[p]+=site.citc.stats[p];
    Object.assign(site.stats.levels,site.citc.stats.levels);
    site.collision.push(...site.citc.collision);
  }
  return site;
}
