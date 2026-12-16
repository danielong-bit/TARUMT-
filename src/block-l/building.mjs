import {H,PI} from './kit.mjs';
import {subtractEntryFloor} from './front-pocket.mjs';

const cream=0xefeadd,steel=0xc8c9c2,iron=0x696b6c,edge=0x8d8a83;
const roofRed=0xb34d42,oxide=0xa5473d,shade=0x524943;
function flooring(k){
  const {box,support,horizontal}=k;
  function part(id,x0,x1,z0,z1){
    const x=(x0+x1)/2,z=(z0+z1)/2;
    support(id,x0,x1,z0,z1);
    box(x,-.123,z,x1-x0,.23,z1-z0,0xb4b3a9,'coat');
  }
  part('yum-rear',-61.36,-45.81,-23.35,-6.41);
  const parts=(id,x,X,z,Z)=>{const rs=k.a.highRelief?subtractEntryFloor(x,X,z,Z):[[x,X,z,Z]];
    for(const [i,r] of rs.entries())part(i?id+'-'+i:id,...r);
  };
  parts('yum-east',-45.81,-40.79,-13.47,7.15);
  part('yum-hall',-57.03,-45.81,-6.41,7.15);
  part('yum-south',-57.03,-48.80,7.15,20.44);
  parts('yum-foyer',-48.80,-40.79,7.15,20.44);
  // Keep the alternating dark tiles along the food counters only; the
  // 2024 dining image has a largely pale main floor.
  for(const [x0,x1,z0,z1,style,tint]of [
    [-61.36,-56.75,-23.35,-20.07,'ceramic'],
    [-61.36,-56.75,-20.07,-6.41,'checker'],
    [-56.75,-45.81,-23.35,-6.41,'ceramic'],
    [-57.03,-45.81,-6.41,7.15,'ceramic'],
    [-57.03,-48.80,7.15,20.44,'ceramic'],
    [-48.80,-44.13,7.15,11.19,'ceramic'],
    [-45.81,-43.20,-13.47,7.15,'pavers'],
    [-43.20,-40.79,-13.47,7.15,'ceramic',0xf4e0d0],
    [-44.13,-40.79,7.15,11.19,'pavers'],
    [-48.80,-40.79,11.19,20.44,'pavers']
  ])for(const rect of k.a.highRelief?subtractEntryFloor(x0,x1,z0,z1):[[x0,x1,z0,z1]])
    horizontal(...rect,0,tint??(style==='pavers'?0xf9f5ed:0xfffdf6),style,style==='pavers'?1.99:2.42);
  for(const [x,z,w,d]of [[-48.92,15.80,.22,9.22],[-55.2,18.87,3.52,.18],[-52.16,17.65,6.35,.19],
      [-55.24,7.11,3.51,.17],[-46.15,.87,.18,12.57],[-46.15,-9.99,.18,6.94],[-46.03,11.11,5.52,.13]]){
    horizontal(x-w/2,x+w/2,z-d/2,z+d/2,.0018,0xd89b87,'ceramic');
  }
}
export function pier(k,x,z,h=3.2,size=.368,inside=true){
  const {box,contact,solid}=k;
  box(x,h*.5,z,size,h,size,cream,'coat');
  const s=size+.041;
  box(x,.625,z,s,1.25,s,inside?0xbcb5a8:0xb1ac9d,'column');
  box(x,.053,z,s+.018,.106,s+.018,0x817b74,'poly');
  box(x,1.25,z,s+.005,.019,s+.005,0xd8d2c7,'poly');
  contact(x,z,size+.59,size+.6);solid(x,z,s+.018,s+.018);
}
function ceiling(k,x0,x1,z0,z1,y=3.19){
  const {horizontal,box}=k;
  const nx=Math.round((x1-x0)/1.17),nz=Math.round((z1-z0)/.59),w=(x1-x0)/nx,d=(z1-z0)/nz;
  // Painted grid and oblong, acoustic infills. They belong to the interior,
  // below the red weather roofs and vertical air gaps.
  const tones=[0xf6f1df,0xe6e1cb,0xdadfca,0xa6c7bc,0x76b3af,0xcee6d4,0xf0efdc,0xe9eddf];
  box((x0+x1)/2,y+.066,(z0+z1)/2,x1-x0,.119,z1-z0,0xb9b8a8,'paint');
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    const x=x0+i*w,z=z0+j*d;
    const hash=((i*167+j*43+i*j*61)%37+37)%37;
    const col=tones[(hash+(i%3)*2)%8];
    horizontal(x+.005,x+w-.005,z+.005,z+d-.005,y,col,'coat',.64,.97+hash*.001);
  }
}
function ridge(k,x0,x1,z0,z1,y,rise,c=roofRed){
  const {panel,box,bar}=k;
  const x=(x1+x0)*.5,z=(z1+z0)*.5,r=y+rise,L=z1-z0;
  for(const side of [-1,1]){
    const a=side<0?x0:x1;
    panel([[a,y,z0],[a,y,z1],[x,r,z1],[x,r,z0]],c,'rib',[z0/1.82,0,z1/1.82,1]);
    box(a,y-.072,z,.118,.177,L+.08,0xd4c7b8,'metal');
    box(a,y-.199,z,.097,.072,L+.08,0x81574e,'metal');
    for(const v of [z0,z1]){
      bar([a,y,v],[x,r,v],.133,oxide,'metal');
      panel([[a,y,v],[x,r,v],[x,y,v]],0xb35548,'rib');
    }
  }
  box(x,r+.025,z,.184,.097,L+.17,0xae5341,'metal');
  box(x,y-.108,z,x1-x0-.053,.145,L,0xa5a29a,'coat');
}
function louvers(k,x,z,span,height,base,faceEast=false){
  const {box}=k,w=faceEast?.062:span,d=faceEast?span:.062;
  box(x,base+height/2,z,w,height,d,0x394249,'metal');
  const n=Math.max(2,Math.round(height/.115));
  for(let i=0;i<n;i++){
    const y=base+(i+.5)*height/n;
    box(x+(faceEast?-.045:0),y,z+(faceEast?0:.045),faceEast?.115:w,.049,faceEast?d:.115,0x818687,'metal');
  }
}
function lattice(k,x,z,w,height,base=0,transverse=false){
  // Recessed fired-clay sun baffles. Open slots let the brighter exterior
  // read through, unlike a solid brick wall with slots painted onto it.
  const {box,solid}=k,n=Math.max(3,Math.round(height/.156));
  const size=(v)=>transverse?[w,v]:[v,w];
  function put(x,z,y,thick,h,col){
    const [dx,dz]=size(thick);box(x,y,z,dx,h,dz,col,'paint');
  }
  put(x,z,base+.095,.167,.19,0xd8cbac);
  for(let i=0;i<n;i++){
    const y=base+.19+(.5+i)*(height-.2)/n;
    put(x,z,y,.166,.070,i%3?0xb45e3b:0xaa5337);
  }
  const steps=Math.ceil(w/.63);
  for(let j=0;j<=steps;j++){
    const u=w*(j/steps-.5);
    box(x+(transverse?u:0),base+height/2,z+(transverse?0:u),transverse?.049:.143,height,transverse?.143:.049,0x914628,'paint');
  }
  solid(x,z,...size(.17));
}
function northernService(k){
  const {box,wall,solid,panel,artFace,piece}=k;
  // Northern service strip. From the parking side this sits on a lower bank,
  // exposing a deeper frame and an annex with a distinct low sheet roof.
  wall(-59.05,1.95,-21.44,4.60,4.19,1.00,0xd3c8b7);
  wall(-51.32,1.59,-21.43,10.94,3.44,.93,cream);
  wall(-61.19,1.75,-13.11,.33,4.68,17.53,0xd6cabb);
  wall(-59.02,1.63,-5.49,4.70,3.52,2.00,0xded8c8);
  wall(-65.07,1.14,-7.41,.25,5.91,5.44,0xddd8cb);
  wall(-63.24,1.10,-9.99,4.05,5.65,.26,0xddd8cb);
  wall(-63.26,1.10,-4.72,4.04,5.65,.26,0xddd8cb);
  solid(-63.27,-7.34,3.92,5.35);
  box(-63.27,2.07,-7.34,3.89,3.82,5.33,0xb9ad9e,'coat');
  for(let i=0;i<4;i++){
    const z=-21.65+i*2.82;
    box(-61.443,1.866,z+1.42,.081,3.97,2.87,0xffffff,'clay');
    louvers(k,-61.504,z+1.42,2.42,.82,2.45,true);
    box(-61.52,1.46,z,.204,4.96,.219,0xe2d9c9,'coat');
  }
  for(let i=0;i<3;i++){
    const z=-9.76+i*2.47;
    box(-65.26,1.10,z,.18,5.6,.21,cream,'coat');
  }
  for(let i=0;i<2;i++){
    const z=-8.51+i*2.47;
    box(-65.217,1.33,z,.038,3.92,2.27,0xffffff,'clay');
    louvers(k,-65.25,z,2.04,.96,1.42,true);
    louvers(k,-65.25,z,1.89,.77,-.39,true);
  }
  box(-65.26,.716,-7.32,.17,.23,5.4,cream,'coat');
  box(-63.19,.715,-4.52,4.22,.22,.18,cream,'coat');
  box(-63.19,3.535,-7.39,4.48,.277,5.99,0xd2c7b7,'coat');
  louvers(k,-63.34,-4.55,2.72,1.18,1.67);
  wall(-63.20,.268,-4.52,1.39,2.34,.11,iron,'metal');
  box(-63.22,.036,-4.443,.017,2.19,.039,0xd7ccae,'metal');
  ridge(k,-65.56,-61.20,-10.35,-4.25,3.81,.337,oxide);
  for(let i=0;i<3;i++){
    const x=-64.62+1.25*i;
    piece('drum',x,4.73,-8.54,.39,1.95,.39,0xa8ada9,'metal');
    piece('drum',x,5.58,-8.54,.49,.104,.49,0x8f9696,'metal');
    piece('cone',x,5.89,-8.54,.71,.24,.71,0xc4c6bd,'metal');
  }
  // North-facing DFM access is indicated on the campus diagram. No invented
  // office rooms or employee access are represented.
  box(-58.99,1.29,-21.97,2.33,2.61,.091,edge,'metal');
  for(let i=0;i<2;i++){
    const x=-59.55+i*1.12;
    box(x,1.23,-22.03,1.06,2.42,.05,0x607176,'metal');
    box(x,1.5,-22.065,.848,1.145,.03,0x405059,'metal');
  }
  artFace('dfm',-59,2.97,-22.06,1.22,.57,PI,'poster');
  box(-57.05,2.696,-22.23,8.43,.12,.92,0xc4bdb3,'metal');
  for(let i=0;i<4;i++){
    const x=-55.41+i*2.29;
    box(x,1.771,-21.935,2.136,1.29,.12,0x6a807f,'metal');
    box(x,1.61,-22.02,.063,1.74,.06,0xd6d1c5,'metal');
    box(x,1.38,-22.02,2.146,.068,.06,0xe7ddce,'metal');
  }
  // Solid hall end wall and a lit name sign, away from the newer east LEDs.
  box(-50.02,2.248,-20.921,5.14,.978,.096,0x342d2b,'metal');
  k.set('present');artFace('yum',-50.02,2.248,-20.861,5,.928,0,'screen');
  k.set('after');artFace('yum',-50.02,2.248,-20.869,5,.928,0,'poster',0x938466);
  k.set('shell');
  for(let i=0;i<6;i++){
    const x=-60.34+i*2.439;
    box(x,3.614,-23.30,2.32,.75,.113,0x747c76,'metal');
    box(x,3.713,-23.40,2.31,.094,.084,cream,'metal');
    box(x,3.614,-23.41,.055,.745,.075,cream,'metal');
  }
  // The deeper north roof has a small rectangular roof well. The middle and
  // southern ridges are narrower; the east edge remains a separate sheet roof.
  ridge(k,-61.59,-45.43,-23.67,-15.18,4.154,.822);
  ridge(k,-61.59,-45.43,-11.76,-6.19,4.154,.836);
  for(const [x0,x1]of [[-61.59,-55.46],[-51.67,-45.43]]){
    const xMid=x0< -60?x1:x0, xEdge=x0< -60?x0:x1;
    panel([[xEdge,4.154,-15.18],[xEdge,4.154,-11.76],[xMid,4.80,-11.76],[xMid,4.80,-15.18]],roofRed,'rib',[0,0,2.02,1]);
    box(xMid,4.348,-13.47,.124,.89,3.424,0xa05c50,'metal');
  }
  for(const z of [-15.18,-11.76])box(-53.57,4.35,z,3.89,.97,.111,0x8d5f4e,'metal');
  box(-53.56,3.895,-13.47,3.95,.16,3.52,0x677e81,'metal');
  for(let i=0;i<4;i++)box(-54.98+i*.935,4.03,-13.47,.14,.174,3.48,0xd0cbbf,'metal');
}
function spine(k){
  const {box,bar,artFace,solid}=k;
  // Slatted intercolumn panels on the long daylight side. Leave the two NE
  // turns and the east-west aisle open, and do not fill the front apron.
  for(const [z,w]of [[-19.31,2.58],[-15.07,3.02],[-8.00,.88],[-5.52,1.62],[-.08,2.55],[3.56,1.99]]){
    lattice(k,z< -12?-46.43:-45.96,z,w,2.66);
  }
  for(const z of [-20.67,-16.84,-12.36,-7.66,-2.32,1.28,4.82])pier(k,z< -12?-46.51:-45.96,z,3.79,.275);
  for(const z of [-16.84,-12.36,-7.66,-3.20,1.28,9.29,13.81])pier(k,-53.41,z,3.22,.343);
  for(const z of [-5.92,-1.14,3.92,9.61,14.08,18.72])pier(k,-56.82,z,3.936,.29,false);
  for(const [z,w]of [[-3.53,4.34],[1.33,4.50],[11.84,4.09],[16.46,4.20]])lattice(k,-56.81,z,w,1.18);
  for(const z of [-7.86,-2.29,2.33]){
    const d=z< -6?1.99:3.87;
    box(-45.975,3.012,z,.176,.308,d,cream,'coat');
  }
  // A broken line of clerestory and duct rails on the parking side.
  for(const [x,z,d]of [[-56.78,-1.04,10.72],[-56.78,13.61,10.64],[-46.064,-10.106,19.9]]){
    box(x,3.44,z,.126,.437,d,0x615955,'metal');
    for(let i=0;i<4;i++)box(x-.048,3.27+i*.104,z,.241,.026,d,0xbdafa0,'metal');
    box(x,3.811,z,.284,.236,d,cream,'coat');
  }
  ceiling(k,-60.96,-45.86,-20.92,-6.41);
  ceiling(k,-56.82,-45.86,-6.41,4.82);
  ceiling(k,-56.82,-48.78,7.75,18.72);
  ridge(k,-57.184,-45.739,-6.54,4.91,3.96,.71);
  ridge(k,-57.184,-48.985,7.59,19.15,3.96,.61,oxide);
  // An inset overhang leaves a square recess for the large shop displays.
  ridge(k,-48.61,-44.38,7.66,10.77,3.80,.41);
  ridge(k,-53.27,-49.12,4.81,7.81,4.232,.295,oxide);
  for(const x of [-56.80,-52.72,-49.21,-46.11]){
    box(x,3.27,6.32,.145,.183,3.12,0xdcd8ca,'metal');
    for(let j=0;j<3;j++)bar([x,3.36,4.79+j],[x,3.86,5.67+j],.052,steel);
  }
  box(-51.53,3.969,6.335,11.76,.098,3.11,0xcacbc1,'rib');
  for(const z of [4.85,7.72])box(-51.48,3.63,z,11.54,.671,.153,0xd9cebd,'coat');
  for(const z of [4.85,7.72])box(-51.49,3.16,z,11.32,.275,.132,cream,'coat');
  // West threshold steps into the connector. Lower seat arcade, open to the
  // court, stays visible beneath the southern gable.
  box(-52.80,3.39,18.76,8.48,.627,.263,cream,'coat');
  for(const x of [-54.22,-51.48,-49.03])pier(k,x,18.51,3.41,.259);
  box(-52.86,3.29,19.40,8.11,.14,1.39,0xd3d2c5,'rib');
  for(const x of [-54.22,-51.48,-49.03])bar([x,2.672,18.82],[x,3.189,19.92],.057,0x888276);
  for(const x of [-53.13,-50.98]){
    box(x,.443,18.45,1.63,.083,.405,0xb4ae96,'coat');
    for(const dx of [-.60,.60])box(x+dx,.199,18.45,.115,.401,.302,0xa79d8b,'coat');
    solid(x,18.45,1.63,.405);
  }
  // Additional high-level extraction at the north edge.
  for(const [x,z]of [[-58.82,-17.25],[-59.65,-13],[-58.97,-9.93]]){
    box(x,4.97,z,.61,1.72,.52,0xa7aaa5,'metal');
    box(x+.23,5.83,z,1.08,.37,.55,0xb9bab5,'metal');
    box(x+.72,5.47,z,.31,.44,.471,0x939b98,'metal');
  }
  artFace('label',-51.64,3.175,4.93,1.912,.352,0,'poster');
}
function eastShed(k){
  const {box,bar,panel}=k;
  function roof(x0,x1,z0,z1,y0,y1,bays,front=true){
    const mid=(x0+x1)/2,y=(y0+y1)/2,w=x1-x0;
    panel([[x0,y0,z0],[x0,y0,z1],[x1,y1,z1],[x1,y1,z0]],0xcacbcb,'rib',[z0/1.48,0,z1/1.48,1]);
    const run=(z1-z0)/bays;
    for(let i=0;i<=bays;i++){
      const z=z0+run*i,span=w/7;
      bar([x0,y0-.066,z],[x1,y1-.066,z],.118,steel);
      bar([x0,y0-.518,z],[x1,y1-.518,z],.084,0xe1e0d2);
      for(let j=0;j<7;j++){
        const x=x0+j*span,uy=y0+(y1-y0)*j/7,vy=y0+(y1-y0)*(j+1)/7;
        bar([x,uy-(j%2?.469:.126),z],[x+span,vy-(j%2?.126:.469),z],.052,0xdadbd4);
      }
      if(i===0||i===bays)box(mid,y-.126,z,w,.102,.123,0xe6e3d9,'metal');
      if(front){
        const px=-40.84;
        pier(k,px,z,y1-.24,.219,false);
        bar([px,y1-1.06,z],[px-.68,y1-.534,z],.078,0x959696);
      }
      if(i<bays)for(let j=1;j<5;j++){
        const p=z+run*j/5;
        bar([x0,y0-.098,p],[x1,y1-.098,p],.067,0xd8d9d2);
      }
    }
    for(const [x,sy]of [[x0,y0],[x1,y1]]){
      box(x,sy-.142,(z0+z1)/2,.090,.326,z1-z0+.13,steel,'metal');
      box(x,sy-.33,(z0+z1)/2,.144,.123,z1-z0+.13,0x989f9f,'metal');
    }
  }
  // Drop the outer posts around the covered road link, not in its centre.
  roof(-46.018,-40.76,-13.339,4.04,4.71,4.58,4);
  roof(-46.018,-40.76,4.04,10.85,4.71,4.58,2,false);
  roof(-48.871,-40.76,10.85,19.748,5.816,5.535,2);
  box(-41.05,4.761,10.86,.111,1.008,.117,steel,'metal');
  box(-45.914,4.801,10.85,.105,.986,.114,steel,'metal');
  // Front-edge gutter and two downpipes, directly behind the columns.
  for(const z of [-13.28,19.67])box(-40.933,2.31,z,.067,4.60,.067,iron,'metal');
}
export function building(k){
  k.set('shell');flooring(k);northernService(k);spine(k);eastShed(k);
}
