// Two outdoor galleries held apart by a high bridge: a compact adaptation of
// the two horizontal bars and connector in the July 2026 KL Main Campus map.
// The related treatment at D is an inference, not a surveyed facade.
import {sides} from './bay-kit.mjs';
import {aircon,ceilingLamp,stoneTable,notices,grove,vine,fallen} from './fixtures.mjs';
import {installLabs} from './laboratories.mjs';
import {d108Bay} from './d108.mjs';

const lime='#f1ebde',roof='#d9d7cf',light='#f6efe4',shade='#a39f95';
const brick='#ffede2', cooler='#dae2df',dark='#3f514f';
const basin='#b6ad95', white='#f5f4eb';

function closedBay(k,s,t,w){
  const {solid,box,plane}=k;
  const a=t>0?'N':'S',b=t>0?'S':'N';
  const len=w-1.86,x=s*(w+1.86)/2;
  solid(x,1.712,t*8.573,len,3.414,6.78,lime,'stone');
  plane(b,x,1.676,t*11.971,len,3.334,brick,'brick');
  plane(s>0?'E':'W',s*(w+.006),1.676,t*8.572,6.78,3.395,brick,'brick');
  for(let i=0;i<3;i++){
    const u=s*(2.05+len*(i+.5)/3);
    plane(a,u,2.264,t*5.166,3.117,.482,dark,'metal','scene',[.43,.51,1.52,1.13]);
    for(const j of [-1,0,1])box(u+j*.798,2.264,t*5.137,.028,.489,.024,roof);
    box(u,2.659,t*5.029,3.258,.057,.421,lime);
    plane(b,u,1.881,t*11.985,2.579,1.129,'#4d645f','metal','scene',[.48,.71,1.19,1.45]);
    for(const j of [-1,0,1])box(u+j*.638,1.88,t*12.01,.036,1.122,.049,cooler);
    box(u,1.304,t*12.075,2.809,.138,.254,lime,'stone');
  }
  // Dark exterior joinery on *closed* teaching bays only.
  const x0=s*4.068;
  box(x0,1.27,t*5.041,1.523,2.35,.138,'#5b5443');
  plane(a,x0,1.34,t*4.963,1.338,2.155,'#736550');
  for(const j of sides){
    plane(a,x0+j*.346,1.931,t*4.958,.544,.566,dark,'metal');
    box(x0+j*.064,1.186,t*4.915,.044,.177,.067,roof,'metal');
  }
  box(x0,1.292,t*4.932,.041,2.231,.039,'#554c42');
  k.block(x0,t*5.034,1.581,.199);
  notices(k,a,s*7.349,1.418,t*5.154,2.181,1.039,'TAR UMT');
}

function handrail(k,x,z,w,y){
  k.box(x,y+.496,z,w,.906,.153,brick,'brick');
  k.box(x,y+.982,z,w+.044,.061,.229,lime);
  k.box(x,y+.104,z,w,.129,.186,'#ae8e77');
}

function galleries(k,t,w,letter,bim=null) {
  const {plane,box,solid,block}=k;
  const inner=t>0?'N':'S',outer=t>0?'S':'N';
  // Three storeys: shade deepens in the open strip behind the brick guard.
  const depth=9.451;
  for(const y of [3.469,6.623,9.781]){
    box(0,y,t*7.544,2*w+.36,.203,depth,roof,'stone');
    box(0,y+.004,t*2.831,2*w+.391,.246,.148,'#e5ded0');
    box(0,y-.007,t*12.268,2*w+.377,.249,.129,light);
  }
  box(0,10.018,t*7.542,2*w+.61,.38,9.673,lime,'stone');
  box(0,10.253,t*7.527,2*w+.721,.104,9.796,'#babbb4','metal');
  box(0,10.364,t*7.559,2*w-.217,.109,9.118,'#acab9f');
  for(const x of [-(w-.524),-9.303,-5.616,-2.357,2.357,5.616,9.303,w-.524]){
    solid(x,4.978,t*3.164,.226,9.691,.251,light,'stone');
    box(x,.337,t*3.164,.279,.476,.306,'#b9b7ae');
    k.contact(x,t*3.164,1.302,1.26,.121);
  }
  for(const level of [0,1]){
    const y=3.569+3.154*level;
    const open=!!bim&&level===0;
    if(!open)box(0,y+1.473,t*8.621,2*w,2.944,6.687,'#d9dfd3','stone');
    plane(outer,0,y+1.468,t*11.981,2*w,2.956,brick,'brick');
    if(open)bim.splitRail(handrail,w-.473,y);
    else handrail(k,0,t*3.072,w*2-.946,y);
    for(const side of sides){
      const sideDirection=side>0?'E':'W';
      plane(sideDirection,side*(w+.007),y+1.466,t*8.625,6.694,2.945,brick,'brick');
      box(side*(w-.547),y+.497,t*4.176,.184,.897,2.151,brick,'brick');
      box(side*(w-.547),y+.973,t*4.174,.233,.066,2.176,lime);
      for(let j=0;j<2;j++){
        const z=t*(6.582+j*3.461);
        plane(sideDirection,side*(w+.036),y+1.638,z,2.062,1.204,'#455452','metal','scene',[.59,.62,1.33,1.53]);
        box(side*(w+.222),y+2.348,z,.629,.097,2.568,white,'stone');
        box(side*(w+.066),y+1.655,z,.036,1.232,.071,'#c4c6bc');
        box(side*(w+.118),y+1.014,z,.269,.086,2.221,'#e4dbd1');
      }
    }
    const count=8,pitch=(2*w-.87)/count;
    for(let j=0;j<count;j++){
      const x=pitch*(j-.5*(count-1));
      const ink=j%3===1?'#425852':j%4?'#425354':'#546967';
      if(!open){
        plane(inner,x,y+1.661,t*5.254,pitch-.164,1.415,ink,'metal','scene',[.41,.56,1.38,1.14]);
        for(const u of [-.31,0,.31])box(x+pitch*u,y+1.657,t*5.221,.034,1.423,.042,shade);
        box(x,y+1.916,t*5.229,pitch-.166,.044,.023,'#c4c6bc');
        box(x,y+2.515,t*5.075,pitch-.141,.067,.333,'#e8e6da');
      }
      plane(outer,x,y+1.652,t*12.007,pitch-.514,1.286,ink,'metal','scene',[.412,.63,1.44,1.79]);
      box(x,y+1.621,t*12.022,.068,1.263,.061,light);
      box(x,y+2.435,t*12.236,pitch-.27,.097,.646,lime);
      box(x,y+.934,t*12.039,pitch-.257,.096,.267,roof);
    }
  }
  for(const s of sides){
    const x=s*(w-.317),z=t*11.736;
    box(x+.099*s,5.018,z,.591,9.894,.665,'#f1dfd1','brick');
    // Downpipes and restrained condenser runs; not cast as broad solid walls.
    box(x-.54*s,4.914,t*12.285,.079,9.719,.083,'#989e9c');
    for(const y of [1.068,3.356,6.523,9.593])box(x-.54*s,y,t*12.289,.141,.068,.145,'#797d7a');
    for(const y of [3.867,6.983])aircon(k,s*7.66,y,t*12.341,t,1.01);
    aircon(k,s*10.71,2.848,t*4.792,-t,.842);
    box(s*10.71,2.561,t*4.729,.066,.477,.042,'#64706b');
    box(s*11.723,2.338,t*4.732,2.076,.044,.036,'#a2a49d');
    // A narrow sheltered walk rather than an extra floor at the entrance.
    ceilingLamp(k,s*7.794,3.289,t*4.016,1.044,.362);
  }
  for(const i of [-12.77,-5.119,2.811,7.972]){
    if(Math.abs(i)<w-1)vine(k,i,6.61,t*2.771,1.4+k.rand()*2.565,inner);
  }
  // The lower expanded north–south route remains visibly open.
  box(0,3.261,t*11.823,3.971,.343,.553,'#d8d7cd');
  box(0,3.041,t*11.921,2.841,.52,.188,'#374946');
  k.sign(outer,0,3.023,t*12.025,2.424,.378,'BLOCK '+letter,'#f9f8ed',null);
  for(const x of [-1.714,1.714]){
    box(x,1.527,t*11.868,.153,2.993,.403,white,'stone');
    block(x,t*11.868,.158,.411);
  }
}

function bridge(k,w,letter){
  const {box,plane}=k;
  // The middle bridge only occupies the upper floors, leaving both axes open.
  box(0,.051,0,2*w,.132,6.04,'#c4beb3','stone');
  plane('U',0,.119,0,2*w,6.033,'#d0c9b6','tile');
  plane('U',0,.12,0,2*w,2.803,'#e4dfd3','tile');
  for(const t of sides){
    box(0,.052,t*8.376,2*w,.127,10.806,'#bbb3aa','stone');
    plane('U',0,.119,t*8.376,2*w,10.754,'#d2cbbd','tile');
    plane('U',0,.121,t*7.149,3.564,12.822,'#dbd4c4','tile');
    for(const y of [3.46,6.63,9.798]){
      box(0,y,t*1.43,8.482,.312,2.861,white,'stone');
      box(t*4.101,y+.062,0,.246,.427,5.872,roof);
    }
    for(const x of [-3.663,3.663]){
      box(x,6.529,t*2.37,.19,6.395,.236,white);
      box(x,6.519,t*.99,.152,6.386,.218,white);
    }
    for(const y of [3.673,6.821]){
      box(t*3.813,y+.512,0,.197,.952,5.651,brick,'brick');
      box(t*3.817,y+1.017,0,.249,.073,5.673,lime);
    }
    const n=t>0?'E':'W';
    box(t*4.201,3.506,0,.124,.491,3.211,'#304f4b');
    k.sign(n,t*4.271,3.519,0,2.569,.402,'BLOCK '+letter,'#fbf9f1',null);
    ceilingLamp(k,t*2.573,3.233,.116,.633,.523);
  }
  // Shade outside the courtyards falls on a pair of terrazzo picnic settings.
  // Their central stone pad is flush to the common floor, not a stair.
  for(const [a,b,c]of [[-1,-1,'#9f5452'],[1,1,'#697e4f']]){
    const x=(w-2.71)*a,z=3.257*b;
    const shifted={...k,repeated:(key,fn,x,y,z,...rest)=>k.repeated(key,fn,x,y+.055,z,...rest),contact:(x,z,w,d)=>k.contact(x,z,w,d,.179)};
    stoneTable(shifted,x,z,c);
  }
  for(const s of sides){
    const x=(w-2.8)*s,z=-3.209*s;
    // A low raised planting bed on the opposite two aprons.
    k.solid(x,.324,z,1.94,.436,.796,basin,'stone');
    plane('U',x,.544,z,1.815,.681,'#6b513c');
    for(const dx of [-.546,0,.546])grove(k,x+dx,.552,z,.506,'scene',1.156);
    k.contact(x,z,2.861,1.898,.123);
    fallen(k,x,.13,z*.592,1.353,8);
  }
}

function wing(kit,at,w,letter,api){
  const k=kit.district('Block '+letter+' · Teaching court',at,letter==='C'?616035:616048);
  const bim=letter==='D'&&api?.d108===true&&typeof api.support==='function'?d108Bay(kit,k,api):null;
  bridge(bim?.lower??k,w,letter);
  for(const t of sides){
    const upper=t>0?bim:null;
    galleries(k,t,w,letter,upper);
    for(const s of sides)if(letter==='D'||s===-1&&t===-1)closedBay(upper?.lower??k,s,t,w);
  }
  if(letter==='C')installLabs(k);
  if(bim)bim.build();
  k.finish();
  return bim?.zones??[];
}

export function installTeachingWings(kit,map,api){
  wing(kit,map(465,624),13.9,'C');return wing(kit,map(388,508),13.4,'D',api);
}

