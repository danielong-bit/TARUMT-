// Block T. West faces the Arena. Public porch, threshold and floor feed
// directly into the shared collider grid; there is no camera or scene switch.
import {sides} from './bay-kit.mjs';
import {DTAR_LIFT,DTAR_PLANTER,dtarLevels,makeDtarSteps,makeDtarSideApron,dtarPlanterContact,dtarLeafKit} from './dtar-porch.mjs';
import {chair,ceilingLamp,grove,vine,fallen} from './fixtures.mjs';

const cream='#eee6d2', plaster='#f1e9dc',clay='#f8e6dd',white='#ffffff';
const charcoal='#29262b',trim='#644333',steel='#95968a';
const dtar='DEWAN TUNKU ABDUL RAHMAN';
const gilt='#c4ad82';
const gold='#c79648';
const ivory='#ebd69e';
const roomFloor=.135;
const porchFloor=.126;
const bay=3.2;
// Silver letters are hand-painted into the same alpha-tested wayfinding atlas.
// Their slight inset shadow is a separate surface, not a real-time point light.
function chromeTitle(g){
  g.font='bold 95px Arial, sans-serif';
  const ratio=477/Math.max(1,g.measureText(dtar).width);
  g.scale(ratio,1);
  const a=g.createLinearGradient(0,21,0,108);
  [['#f6eddf',0],['#e1dbcb',.377],['#fffdf4',.493],['#9a907e',.558],['#f8f2e3',.844],['#cfc6ae',1]].forEach(([c,n])=>a.addColorStop(n,c));
  g.fillStyle=a;g.fillText(dtar,256/ratio,67);
}
function runner(k){
  // The aisle is narrow wool laid on timber rather than a red solid block.
  const {plane}=k;
  const x=-1.436,w=22.542;
  plane('U',x,.143,0,w,2.03,'#ad354b','cloth','scene',[.92,1.035,1.12,.84]);
  for(const s of sides){
    plane('U',x,.142,s*1.036,w,.057,'#673a39','cloth');
    plane('U',x,.147,s*.981,w,.027,'#d28577','cloth');
    plane('U',x,.148,s*.933,w,.011,'#ca5f63');
    // Edge contact varies within the runner. This lies on the floor itself.
    k.contact(x,s*1.026,w*1.65,.089,.152);
  }
}
function rearDrop(k){
  // The back wall sits behind the curtain reveal. Vary the static diffuse
  // color of the *real cloth* under a few narrow downlights. No global lights
  // are created, and the screen is deliberately blank in both timelines.
  const {face,box}=k;
  box(14.291,3.986,0,.112,5.818,19.98,'#2e2b2e');
  const n=k.lite?28:52,m=k.lite?5:8;
  const dz=19.33/n,dy=5.713/m;
  const point=(j,u)=>{
    const x=14.169+(j%2===0?-.036:.022);
    return [x,1.083+u*dy,-9.665+j*dz];
  };
  const light=(j,u)=>{
    const [,y,z]=point(j,u),h=(y-1.083)/5.713;
    let spill=.29+.17*h+.59*Math.exp(-h*10);
    for(const x of [-6,-2,2,6]){
      const q=(z-x)/(1.98-1.477*h);
      spill+=(.26+.938*h)*Math.exp(-q*q);
    }
    return spill*(.958+.039*Math.cos(j*.984)+.082*(j%2));
  };
  for(let j=0;j<n;j++)for(let u=0;u<m;u++){
    face([point(j,u),point(j+1,u),point(j+1,u+1),point(j,u+1)],'#514f55','cloth','scene',
      [light(j,u),light(j+1,u),light(j+1,u+1),light(j,u+1)],[j*.231,u*.619,(j+1)*.231,(u+1)*.619]);
  }
  box(12.417,6.181,0,3.776,.217,18.63,'#373139');
  for(const z of [-6,-2,2,6]){
    k.ring(13.217,6.019,z,.135,.187,'#2c2827','paint',8,.165);
    k.ring(13.217,5.919,z,.109,.024,'#edd0a2','glow',8,.099,'present');
  }
}
function proscenium(k){
  // Short planters sit on the stage itself so they cannot block the cross aisle.
  // The planting is inspired by the documented convocation dressing.
  for(const s of sides){
    k.box(10.287,1.167,s*4.931,.389,.178,6.998,'#704e37');
    k.plane('U',10.287,1.262,s*4.931,.374,6.92,'#56382b');
    for(let i=0;i<11;i++){
      const z=s*(1.865+i*.599);
      const r=.336+.041*Math.sin(i*2.324);
      grove(k,10.261,1.242,z,r,'scene',i%3===0?1.67:1.18);
      if(i%2===0){
        grove(k,10.316,1.21,z+.142,r*1.493,'after',1.912);
        vine(k,9.841,1.116,z,.728+.139*Math.cos(i*.712),'W');
      }
    }
  }
}
function ceilingDetails(k){
  // Reflecting grid as in the campus hall photograph. Thin chalk seams are
  // planes underneath the strip, not extra shadow-casting boxes.
  for(const x of [-9.3,1.88,10.221]){
    k.plane('D',x,8.087,0,1.02,25.374,'#4b4546');
    k.plane('D',x,8.083,0,.012,25.364,'#8a8076');
    for(let j=-19;j<=19;j++)k.plane('D',x,8.081,j*.637,1.04,.011,'#9a9189');
  }
  for(const x of [-11.831,-6.482,-.271,5.294,9.253]){
    for(const z of [-9,-4.5,0,4.5,9]){
      // Narrow flush housings make the practical easy to read in both eras.
      k.plane('D',x,8.196,z,2.076,.971,'#efe9db','paint','scene',[.89,.91,1.12,1.07]);
    }
  }
}


function portico(k,gradePorch=false){
  const {box,solid,block,plane,sign,ring,contact}=k;
  const [landing,firstStep]=dtarLevels();
  const postFoot=gradePorch?landing.height:.09,bedFoot=gradePorch?firstStep.height-.01:.074;
  // The legacy "Dewan Utama" tour shows a long cream entablature on four
  // round columns, recessed upper strip, and dark-red brick end panels.
  if(gradePorch)makeDtarSteps(k);
  else{
   box(-16.37,.049,0,7.48,.15,25.87,'#b9b1a4','stone');
   plane('U',-16.37,porchFloor,0,7.48,25.87,'#d1c8b9','tile');
  }
  for(const s of sides){
    if(!gradePorch)for(const dz of [2.11,4.16,8.65])plane('U',-16.61,porchFloor+.002,s*dz,6.97,.31,'#b98976','tile');
    const z=DTAR_PLANTER.z*s;
    solid(-14.25,4.45,z,2.41,8.83,4.35,clay,'brick');
    for(const dz of [-2.08,0,2.08])box(-15.492,4.51,z+dz,.24,8.92,.31,plaster,'stone');
    for(const h of [.26,4.27,8.63])box(-15.525,h,z,.25,.42,4.52,cream,'stone');
    box(-14.23,8.87,z,2.96,.21,4.79,cream,'stone');
    box(-14.23,8.98,z,3.02,.057,4.83,'#b5aba0','metal');
    box(-14.7,4.27,s*12.93,1.86,.41,.23,cream);
    // Low retaining edge with a rail and shrubs outside the covered threshold.
    solid(-16.39,(.604+bedFoot)/2,z,1.22,.604-bedFoot,3.07,'#a49480','stone');
    plane('U',-16.39,.609,z,1.11,2.95,'#48392e');
    for(let n=-1;n<=1;n++)grove(k,-16.39,.6,z+n*.94,.69,'scene',1.39);
    for(const d of sides)box(-17.31,(1.09+postFoot)/2,z+d*DTAR_PLANTER.postOffset,.058,1.09-postFoot,.06,steel,'metal');
    for(const h of [.77,1.09])box(-17.31,h,z,.058,.053,3.57,steel,'metal');
    block(-17.31,z,.059,3.55);
    if(gradePorch)dtarPlanterContact(k,z);
    else contact(-16.65,z,2.5,4.9,porchFloor+.006);
  }
  box(-15.42,6.85,0,.25,3.46,17.4,plaster,'stone');
  box(-15.57,6.98,0,.081,1.54,17.13,'#283032','metal');
  for(let i=-16;i<=16;i++)box(-15.631,6.98,i*.52,.048,1.56,.05,'#ddd7ca','metal');
  for(const y of [6.29,7.35,7.72])box(-15.633,y,0,.063,.046,17.19,plaster);
  box(-15.49,8.56,0,.66,.39,17.95,cream,'stone');
  box(-15.55,8.81,0,.83,.093,17.96,'#b4b0a3','metal');
  box(-14.32,5.88,0,2.83,.33,17.8,cream);
  // The metal brow behind the portico is pitched. It is not the building roof.
  k.oriented(-16.04,6.95,0,[1.27,.55,0],[-.035,.079,0],[0,0,11.94],'#9a4f3c','metal');
  box(-16.68,6.62,0,.092,.154,11.99,'#884637');
  box(-16.07,5.02,0,6.33,.35,16.96,'#ded8c9','stone');
  for(const z of [-8.07,-2.69,2.69,8.07]){
    const down=gradePorch?DTAR_LIFT:0;
    ring(-18.78,2.5-down*.5,z,.237,4.82+down,plaster,'paint',k.lite?10:18,.225);
    block(-18.78,z,.53,.53);
    box(-18.78,.225-down,z,.58,.247,.58,gradePorch?'#4d6776':cream,'stone');
    for(let i=0;i<3;i++)box(-18.78,4.56+i*.132,z,.54+i*.15,.14,.54+i*.15,cream);
    box(-16.03,4.835,z,6.32,.271,.335,'#d3ccb9');
    contact(-18.78,z,1.28,1.36,.132-down);
  }
  for(const [x,y,w,h,l] of [[-19.1,5.38,.47,.787,17.35],[-19.21,5.02,.56,.124,17.52],[-19.21,5.749,.65,.117,17.68],[-19.26,5.87,.77,.144,17.94]]){
    box(x,y,0,w,h,l,cream,'stone');
  }
  for(const s of sides){
    box(-16.22,5.37,8.59*s,5.86,.75,.21,cream);
    box(-16.22,5.798,8.65*s,6.19,.12,.29,cream);
  }
  sign('W',-19.348,5.395,0,9.37,.759,dtar,'#273955',null,'heading');
  for(const z of [-5.45,0,5.45])ceilingLamp(k,-16.74,4.78,z,.34,.34);
}

function leaves(k,center){
  const {box,block}=k;
  // A pair of timber leaves, parked outside the travel lane. The original
  // plaque remains on a solid wall *between* the two entry bays.
  for(const s of sides){
    const z=center+s*1.095;
    box(-13.42,1.417,z,1.079,2.565,.082,'#754536');
    block(-13.42,z,1.079,.095);
    box(-12.99,1.414,center+s*1.17,.44,2.59,.124,'#69382a');
    for(const i of sides)for(const j of [0,1,2,3]){
      box(-13.42+i*.227,.49+j*.61,z-s*.057,.382,.473,.044,'#905a43');
      box(-13.42+i*.227,.49+j*.61,z-s*.081,.315,.399,.018,'#79402b');
    }
    box(-13.747,1.27,z-s*.122,.071,.285,.042,'#c4a472','metal');
  }
  box(-12.99,2.755,center,.445,.122,2.46,'#734532');
}
function threshold(k){
  const {box,solid,plane,sign}=k;
  const entryLeft=bay-1.19,entryRight=bay+1.19;
  solid(-12.98,4.32,0,.36,8.61,entryLeft*2,plaster,'stone');
  for(const s of sides){
    solid(-12.98,4.32,s*(12.86+entryRight)/2,.36,8.61,12.86-entryRight,plaster,'stone');
    box(-12.98,5.64,s*bay,.36,5.991,2.38,plaster,'stone');
    leaves(k,s*bay);
    // Narrow relief lines on the pale plaster panels flanking the doors.
    for(const w of [.77,.32])for(const u of sides){
      plane('W',-13.176,3.29+u*w*.5,s*bay,w,.023,'#9f9381');
      plane('W',-13.176,3.29,s*bay+u*w*.5,.023,w,'#9f9381');
    }
    plane('W',-13.187,2.63,s*6.46,3.49,2.86,'#eee2ce','brick');
    for(const z of [1.516,8.23])k.ring(-13.211,2.63,s*z,.149,5.08,cream,'paint',12);
    sign('E',-12.78,3.12,s*bay,1.04,.32,'KELUAR','#f6f7dd','#247344');
  }
  plane('W',-13.17,2.62,0,2.756,2.84,'#f4e8da','brick');
  box(-13.201,2.19,0,.054,1.001,1.32,'#69583e','metal');
  box(-13.235,2.19,0,.035,.965,1.26,'#ccbd99','metal');
  sign('W',-13.256,2.19,0,1.195,.881,'DTAR · commemorative plaque','#463823',null,g=>{
    g.font='bold 16px Arial';g.fillText('TUNKU ABDUL RAHMAN',256,26,482);
    g.font='13px Arial';g.fillText('PUTRA AL-HAJ',256,45,354);
    for(let n=0;n<6;n++)g.fillRect(84,61+n*9,n===5?200:345-(n%2)*18,1.42);
  });
  for(const y of [.86,1.1,4.15])box(-13.174,y,0,.026,.029,3.35,'#a59787');
  // Repeating fret above the two-leaf doors.
  box(-13.178,4.99,0,.019,.674,16.53,'#5d5047');
  for(const y of [4.677,5,5.298])box(-13.209,y,0,.035,.043,16.58,cream);
  for(let i=-16;i<=16;i++)box(-13.204,4.98,i*.5,.036,.631,.034,cream);
}

// The university's DTAR "View from Stage" faces two three-light high
// windows, one dark display and curved timber fronts over the visitors.
// These are sealed facings, never a new floor or a route behind a wall.
function returnWall(k){
  const {plane,face,box}=k;
  // Flush wainscot on the inside of solid wall segments only. Leave the
  // trim, open leaves, sill, exit lights and original porch face untouched.
  for(const [z,w] of [[0,3.826],[-8.53,8.012],[8.53,8.012]]){
    plane('E',-12.794,1.352,z,w,2.41,'#cbaa93','wood');
    for(const y of [.23,.664,2.035,2.471])plane('E',-12.789,y,z,w,.104,'#76432e');
    for(const dz of w>4?[-1.99,1.99]:[0]){
      // Vertical and diagonal trim are printed on the wall, never props.
      for(const [x,d,ink] of [[-12.786,.868,'#6e3b27'],[-12.781,.748,'#efba86']])
        k.placard(x,1.351,z+dz,[0,d,-d],[0,d,d],ink,'wood');
    }
  }
  const low=3.445,high=8.235,half=12.57,rise=(high-low)/4,pitch=2*half/18;
  // Keep the edge over the existing exit signs and the double doors below.
  plane('E',-12.787,(low+high)/2,0,2*half,high-low,'#b9a580');
  box(-12.742,low-.057,0,.156,.116,2*half,'#c6ac74');
  // The cream wall has occasional pairs of coffee and ochre triangles,
  // rather than an uninterrupted high-contrast checker pattern.
  const coffee=[[3,4,9,10,16,21,25,26,31],[8,9,18,24,30],[5,14,19,28],[1,2,6,7,12,13,17,23,24,29,30,34]];
  const ochre=[[1,7,8,12,18,19,23,24,27,32],[4,5,12,20,27,28],[7,8,15,20,23,29],[5,9,10,14,15,20,22,26,31,32]];
  for(let row=0;row<4;row++)for(let i=0;i<35;i++){
    const dark=coffee[row].includes(i),accent=ochre[row].includes(i);
    const base=((row+i)%2===0)?0:1;
    const y=low+row*rise,z=half-i*pitch/2;
    const x=-12.773+((dark||accent) ? .023 : 0);
    const a=[x,y+base*rise,z-.011],b=[x,y+base*rise,z-pitch+.011],c=[x,y+(1-base)*rise,z-pitch/2];
    const shade=.98+(i*11+row*3)%7*.012;
    face(base?[b,a,c]:[a,b,c],dark?'#5e4336':accent?'#d4a353':'#f5e3b0','cloth','scene',
      [shade*.96,shade,shade*1.035],[i*.3,row*.41,i*.3+.55,row*.41+.69]);
  }
  // Non-emissive, with a single slim frame; there is no event running.
  box(-12.58,5.735,0,.34,2.716,4.72,'#262429');
  plane('E',-12.402,5.735,0,4.604,2.607,'#53616a','metal','scene',[.59,.71,1.22,.92]);
  for(const s of sides){
    const center=s*6.11;
    box(-12.693,5.73,center,.167,1.232,4.102,'#71442a');
    for(const j of [-1,0,1]){
      const z=center+j*1.341;
      plane('E',-12.598,5.737,z,1.281,1.108,'#353638','metal','scene',[.49,.65,1.43,.81]);
      plane('E',-12.591,5.573,z,1.281,.033,'#3f3429');
    }
    // A shadowed wood lining above each return, with no implied access.
    plane('E',-12.719,5.873,s*10.535,3.876,1.852,'#623421','wood');
    for(let j=0;j<5;j++)plane('E',-12.71,5.244+.286*j,s*10.535,3.85,.029,'#402016');
    // A quarter ellipse meets both walls. Orient timber grain vertically.
    const sections=k.lite?16:32,y0=3.62,y1=5.128;
    const arc=(i,h)=>{
      const t=i/sections*Math.PI/2;
      return [-12.79+2.32*Math.sin(t),h,s*(12.632-4.094*Math.cos(t))];
    };
    const corner=h=>[-12.79,h,s*12.632];
    for(let j=0;j<sections;j++){
      const p=arc(j,y0),q=arc(j+1,y0),r=arc(j,y1),u=arc(j+1,y1);
      const v=.28*j,light=1.05+.14*Math.sin(2.7*j);
      face(s>0?[p,r,u,q]:[q,u,r,p],'#ffc496','wood','scene',[.8*light,1.17*light,light,.76*light],[0,v,.75,v+.31]);
      face(s>0?[corner(y0),p,q]:[corner(y0),q,p],'#977662');
      face(s>0?[corner(y1),u,r]:[corner(y1),r,u],'#633b27');
    }
  }
}

function acousticWall(k,side){
  const {face,plane,box}=k;
  const dir=side===1?'N':'S';
  const pitch=1.31,step=1.305;
  // Recessed wood dado, shadow joint, then a raised tessellation of
  // alternating acoustic wedges; no material planes borrowed from a photo.
  plane(dir,0,5.48,side*12.623,25.86,5.433,ivory);
  for(let i=0;i<20;i++){
    for(let j=0;j<4;j++){
      const a=-13.12+pitch*i+(j%2)*pitch*.5,y=2.86+step*j;
      const d=j%2===1?-1:1;
      for(let m=0;m<2;m++){
        const q=a+m*pitch*.5;
        const base=y+m*step;
        const hi=y+(1-m)*step;
        // Adjacent wedges share a face color in selected cells, creating the
        // quadrilaterals and occasional single diamonds visible under angled light.
        const offset=side>0?0:3,cell=i+offset,term=(cell*5+j*13+Math.floor(cell/4)*7)%29;
        const pick=term<7?term:(term+13*m+5*Math.round(Math.sin((cell+j)*.9))+29)%29;
        const pale=['#ead69d','#eedca9','#ebd49f','#eddbab','#e8d69f','#e6d2a4'];
        const col=pick<4?'#5c4440':pick<8?'#d2a75d':pale[(cell*7+j*11+m*5)%pale.length];
        const z=side*(12.609-(pick<8?.053:.01));
        const a0=[q+.01,base+.007*(1-2*m),z],a1=[q+pitch-.01,base+.007*(1-2*m),z],a2=[q+pitch/2,hi-.01*(1-2*m),z];
        // High edge is offset for the odd rows.
        if(d<0){a0[0]-=pitch*m;a1[0]-=pitch*m;a2[0]-=pitch*m;}
        if(Math.min(a0[0],a1[0],a2[0])<-13.04||Math.max(a0[0],a1[0],a2[0])>12.88)continue;
        const glow=.934+.068*Math.cos((i-.1)*1.314+j*.562)+j*.031;
        face((m===0)===(side>0)?[a0,a2,a1]:[a0,a1,a2],col,'cloth','scene',
          [glow*.943,glow*1.048,glow*.972],[i*.384,j*.517,i*.384+.618,j*.517+.618]);
        if(pick<8)face([a0,a1,[a1[0],a1[1],side*12.622],[a0[0],a0[1],side*12.622]],'#9a784b');
      }
    }
  }
  box(0,2.7,side*12.563,26.06,.223,.116,gilt,'metal');
  for(const [x,w] of [[-2.56,20.43],[11.42,3.42]]){
    plane(dir,x,1.36,side*12.619,w,2.49,'#c6ab92','wood');
    for(const y of [.263,2.47])box(x,y,side*12.594,w,.079,.091,'#734432');
  }
  for(let i=-12;i<=6;i+=2){
    box(i,1.35,side*12.58,.055,2.21,.077,'#613b2b');
    if(i%4)for(const t of sides)for(const u of sides)k.beam([i+.82*t,1.356,side*12.526],[i,1.356+.72*u,side*12.526],.064,'#9f6643');
  }
  signExit(k,side);
}
function signExit(k,side){
  const dir=side===1?'N':'S';
  k.sign(dir,8.63,2.71,side*12.488,1.028,.317,'KELUAR','#eaffdf','#207439');
  for(const s of sides){
    k.box(8.63+s*1.01,1.32,side*12.76,.113,2.48,.435,'#704337');
    k.box(8.63+s*1.035,1.32,side*13.31,.075,2.43,.865,'#6c392a');
    k.block(8.63+s*1.035,side*13.31,.09,.87);
  }
}

function envelope(k,gradePorch=false){
  const {solid,box,plane}=k;
  box(1.065,.042,0,28.04,.177,25.62,'#a58b74');
  plane('U',1.05,roomFloor,0,28.02,25.54,white,'wood');
  runner(k);
  for(const s of sides){
    // Ground exit just before the dais, with a true clear opening.
    for(const [x,w] of [[-2.685,20.57],[12.09,4.82]]){
      solid(x,4.31,s*12.813,w,8.61,.34,'#f1e7dc','stone');
    }
    box(8.64,5.58,s*12.813,2.08,6.121,.34,plaster,'stone');
    for(let i=-12;i<14;i+=4){
      if(i===8)continue;
      box(i,4.33,s*13.036,.392,8.65,.201,clay,'brick');
      plane(s<0?'N':'S',i+2,3.58,s*12.994,3.675,.306,'#d0b7a4');
    }
    for(const y of [3.29,8.565])box(.377,y,s*13.035,28.49,.241,.375,cream,'stone');
    box(8.63,3.145,s*13.528,2.76,.161,1.264,cream,'stone');
    if(gradePorch)makeDtarSideApron(k,s);
    else box(8.63,.058,s*13.816,3.15,.106,1.996,'#bbb5ac','stone');
    acousticWall(k,s);
  }
  solid(14.59,4.35,0,.43,8.66,25.91,clay,'brick');
  for(const z of [-12.62,-6.31,0,6.31,12.62])box(14.84,4.3,z,.167,8.55,.32,plaster,'stone');
  box(.23,8.484,0,29.84,.397,26.665,'#e3dccc','stone');
  box(.23,8.74,0,29.012,.143,25.757,'#b2a998','metal');
  for(const x of [-9.3,1.88,10.221]){
    box(x,8.2,0,1.017,.178,25.36,'#514849');
    for(let i=-9;i<=9;i++)box(x,8.08,i*1.226,.074,.078,.074,'#fff5d4','glow','present');
  }
  for(const x of [-11.923,-6.416,-.337,5.418,9.266])for(const z of [-9,-4.5,0,4.5,9]){
    ceilingLamp(k,x,8.127,z,1.42,.516);
  }
}

// TAR UMT Space Rental / Event Halls, "Audience View": a red centre
// flight, dark grilles and timber flanks. Recess it into the old raised
// dais, never into the public cross aisle. The stage remains scenery.
function stageFront(k){
  const {box,plane,block}=k;
  const front=9.888,back=14.738,deck=1.082,half=1.24,wing=24.967/2-half;
  block(12.313,0,4.85,24.967); // same solid footprint, no added floor
  for(const s of sides){
    const z=s*(half+wing/2);
    box(12.313,.599,z,4.85,.951,wing,'#965d42');
    plane('U',12.313,deck,z,4.85,wing,white,'wood');
    // Timber fascia, dark toe and narrow nosing.
    plane('W',front-.003,.604,z,wing,.868,'#efc4b3','wood');
    plane('W',front-.007,.184,z,wing,.089,'#522916');
    plane('W',front-.007,1.036,z,wing,.087,'#9c5741');
    for(const offset of [2.254,4.103,7.216,9.065]){
      const at=s*offset;
      plane('W',front-.009,.598,at,1.818,.516,'#451f16');
      plane('W',front-.014,.598,at,1.731,.461,'#251a16');
      for(let j=0;j<5;j++)
        plane('W',front-.021,.421+j*.089,at,1.723,.036,'#875947','paint','scene',[.48,.48,1,1]);
    }
  }
  // The exact tread count is estimated. Fit all rises between the model's
  // existing hall and deck heights; the upper tread ends flush with the deck.
  const n=6,tread=.27,rise=(deck-roomFloor)/n,join=front+n*tread;
  box((join+back)/2,.599,0,back-join,.951,2*half,'#965d42');
  plane('U',(join+back)/2,deck,0,back-join,2*half,white,'wood');
  for(let i=0;i<n;i++){
    const edge=front+i*tread,top=roomFloor+(i+1)*rise;
    plane('W',edge,top-rise/2,0,2*half,rise,'#c6324c','cloth','scene',[.65,.65,1.08,1.08]);
    plane('U',edge+tread/2,top,0,tread,2*half,'#cf394f','cloth','scene',[1.08,.76,.76,1.08]);
    plane('W',edge-.003,top-.011,0,2*half,.022,'#ec7468','cloth');
  }
}

function stage(k){
  const {box,plane,face,sign}=k;
  stageFront(k);
  // Red theatrical drops formed from folded strips, with a clear central stage.
  for(const s of sides){
    const n=k.lite?17:32;
    for(let i=0;i<n;i++){
      const z=s*(7.921+i*3.969/n),v=z+s*3.969/n;
      const x=10.704+.082*(i%2),q=10.704+.082*(1-i%2);
      const pts=[[x,1.1,z],[q,1.1,v],[q,5.93,v],[x,5.93,z]];
      face(s>0?pts:pts.reverse(),i%3?'#c4334e':'#a62a40','cloth','scene',[.54,.82,1.11,.89],[i*.24,0,(i+1)*.24,4.891]);
    }
    for(const z of [s*8.12,s*11.83])box(11.75,3.504,z,1.81,4.911,.122,'#791b37');
    box(11.412,3.558,s*12.173,2.215,4.943,.85,'#88513b');
    // Unlit presentation screens are intentional in the empty hall.
    box(10.493,4.762,s*9.736,.086,1.678,2.95,'#201e1f');
    plane('W',10.441,4.762,s*9.736,2.844,1.572,'#354149','metal','scene',[.55,.6,1.32,1.6]);
    for(let j=0;j<3;j++)box(9.704,5.99-j*.287,s*7.97,.345,.258,.508,'#252525');
    box(9.75,7.17,s*7.97,.028,2.136,.029,charcoal);
  }
  rearDrop(k);
  box(10.581,6.046,0,.331,.739,24.851,'#9f243d');
  const n=k.lite?40:86;
  for(let i=0;i<n;i++)plane('W',10.406,6.01,(i+.5)*24.76/n-12.38,24.76/n,.676,i%2?'#811b38':'#9b1f3b','paint','scene',[.64,.76,1,.9]);
  box(10.533,7.287,0,.342,1.871,25.193,ivory);
  for(let i=0;i<15;i++) {
    const z=i*1.64-12.31;
    face([[10.34,6.378,z],[10.34,6.378,z+1.626],[10.34,8.19,z+.814]],i%5===2?'#503731':i%3?gold:'#f2dfa7');
    if(i<14)face([[10.34,8.19,z+.82],[10.34,6.378,z+1.633],[10.34,8.19,z+2.453]],i%4?'#e9cf88':'#4e3630');
  }
  sign('W',10.288,7.259,-.034,13.42,1.01,dtar,'#33271f',null,'heading');
  sign('W',10.27,7.305,0,13.42,1.01,dtar,'#f4f2df',null,chromeTitle);
  // A single lectern; no event/signage from a particular ceremony.
  box(11.02,1.629,6.32,.524,1.103,.667,'#805139','wood');
  box(11.02,2.201,6.32,.661,.108,.797,'#9f6e43');
  k.beam([11.05,2.23,6.1],[11.23,2.54,6.25],.021,'#171c20');
  box(11.23,2.547,6.25,.09,.042,.043,'#272629');
}

function auditorium(k){
  const {block,plane}=k;
  for(const side of sides)for(const lane of [0,1]){
    const z0=side*(1.58+5.117*lane);
    for(let section=0;section<2;section++) {
      const x0=section===0?-7.946:1.04;
      const n=section===0?6:5,count=lane?7:7;
      const w=(n-1)*1.2+.576,d=(count-1)*.594+.499;
      const cx=x0+(n-1)*.6,cz=z0+side*(count-1)*.297;
      block(cx,cz,w,d);
      for(let i=0;i<n;i++){
        for(let j=0;j<count;j++){
          const x=x0+i*1.2,z=z0+j*side*.594;
          chair(k,x,roomFloor,z,0,'banquet','#88314b');
        }
        k.contact(x0+i*1.2-.045,cz,.985,d*1.54,.141);
      }
    }
    plane('U',-.53,.138,side*6.076,19.794,.094,'#c09b6e');
  }
  // Story traces sit on the seats. No furniture shifts between the two eras.
  for(const [x,z] of [[1.04,1.58],[3.44,-5.144],[-5.546,6.697]]){
    k.box(x+.03,.648,z,.319,.027,.256,'#ada58d','paint','after',.118);
    k.box(x+.025,.666,z,.306,.019,.235,'#ded5be','paint','after',.119);
  }
}

export function installHall(kit,at,{gradePorch=false}={}) {
  const k=kit.district('DTAR · Block T',at,40583);
  envelope(k,gradePorch);portico(k,gradePorch);threshold(k);returnWall(k);stage(k);auditorium(k);ceilingDetails(k);proscenium(k);
  for(const z of [-8.43,-7.98,-5.7,2.86,7.983,8.26])vine(k,-19.636,5.814,z,2.3+k.rand()*2.98,'W');
  const porchLeaves=gradePorch?dtarLeafKit(k):k;
  for(const s of sides) {
    vine(k,9.32,7.37,12.23*s,5.996,s>0?'N':'S');
    for(let i=0;i<4;i++)grove(k,9.461,.154,s*(5.321+i*.498),.52+k.rand()*.3,'after',.87);
    fallen(porchLeaves,-16.63,gradePorch?.006:.152,3.2*s,2.37,18);
    for(const x of [-11.14,7.129])fallen(k,x,.152,3.2*s,2.37,18);
  }
  k.finish();
}
