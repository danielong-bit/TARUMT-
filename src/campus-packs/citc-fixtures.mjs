// Group layout, charcoal monitors, two-tone workstation bases, black-backed
// chairs and varied seat colours follow the academic tour, not a floor plan.
// The model deliberately compresses station counts to preserve walk widths.
import {CITC} from './citc-coordinates.mjs';
const {floor:G,first:F,centre:U}=CITC;
const metal=0x7e8987,silver=0xc0c5bd,ink=0x252b30,black=0x171c20;
const pale=0xf1efdf,birch=0xe0bc8c,wood=0xd2a972,maroon=0x783f3d;
const red=0xc9363a,green=0x94ae40,gold=0xe6ab45,blue=0x344b63,mango=0xee753d;
const tones=[red,green,mango,blue,gold,0xc9577c];
const HALF=Math.PI/2,PI=Math.PI;
function at(u,v,a,x,z){
  return [u+x*Math.cos(a)+z*Math.sin(a),v-x*Math.sin(a)+z*Math.cos(a)];
}
function seat(b,u,y,v,angle,tone,soft=false){
  const loc=(x,z)=>at(u,v,angle,x,z),[bx,bz]=loc(0,.205);
  b.part(!b.lite&&soft?'soft':'box',u,y+.447,v,.423,.069,.414,tone,angle);
  b.box(bx,y+(b.lite?.643:.679),bz,.43,b.lite?.354:.283,.054,soft?ink:tone,angle,'body','room',.091);
  if(b.lite){
    for(const s of [-1,1]){
      const [x,z]=loc(s*.164,0);b.box(x,y+.232,z,.039,.427,.303,metal,angle);
    }
    return;
  }
  for(const s of [-1,1]){
    for(const d of [-1,1]){
      const [x,z]=loc(s*.172,d*.13),[ax,az]=loc(s*.211,d*.205);
      b.beam([x,y+.43,z],[ax,y+.048,az],.026,silver);
      if(soft)b.box(ax,y+.038,az,.046,.066,.072,ink,angle);
    }
    const [x,z]=loc(s*.146,.192);b.box(x,y+.52,z,.025,.19,.026,metal,angle);
  }
}
function screen(b,u,y,v,angle,idx,seatTone=tones[idx%tones.length]) {
  const point=(x,z)=>at(u,v,angle,x,z);
  const local=(x,h,z,w,h0,d,c)=>{const [a,t]=point(x,z);b.box(a,y+h,t,w,h0,d,c,angle);};
  const [sx,sz]=point(0,.045),[cx,cz]=point(0,.821);
  b.stats.stations++;
  local(0,1.098,0,.504,.322,.071,ink);
  local(0,.891,0,.057,.233,.061,black);
  local(0,.783,.038,.209,.025,.158,black);
  local(-.036,.787,.329,.357,.026,.132,ink);
  local(.222,.787,.317,.059,.027,.092,black);
  local(.276,.376,0,.175,.445,.391,ink);
  b.sticker(['desktop','data','slides','desktop','data'][idx%5],sx,y+1.098,sz,.465,.274,angle,true);
  if(!b.lite){
    const [holeX,holeZ]=point(.151,-.138);
    if(idx%7===0)b.part('leg',holeX,y+.773,holeZ,.081,.012,.081,0x424b4e,angle);
    if(idx%5===0){
      const [x0,z0]=point(.184,-.137),[x1,z1]=point(.201,-.06);
      b.beam([x0,y+.747,z0],[x1,y+.527,z1],.012,0x393b3b);
    }
    const [dx,dz]=point(.17,.04);
    b.face(dx,y+.953,dz,.014,.007,0x73f7c8,angle,'glow','lamp');
    local(.275,.518,.198,.145,.028,.009,metal);
    local(.271,.482,.198,.128,.009,.009,metal);
    for(const j of [-1,0,1]){
      const [x,z]=point(-.04,.321+.029*j);
      b.top(x,y+.801,z,.288-.02*j,.01,0x596264,'body','room',null,angle);
    }
    if(idx%4===1){
      // Occasional headphones looped over a monitor rather than every seat.
      const [x,z]=point(-.196,0);
      b.box(x,y+1.264,z,.039,.018,.091,red,angle);
      for(const d of [-1,1]) {
        const [a,t]=point(-.195,d*.054);
        b.box(a,y+1.207,t,.022,.122,.02,red,angle);
        b.box(a,y+1.146,t,.058,.072,.037,ink,angle);
      }
    }
  }
  seat(b,cx,y,cz,angle,seatTone,true);
}
function bench(b,u,y,v,angle,n,seed,pitch=.929) {
  const length=pitch*n;
  const point=(x,z)=>at(u,v,angle,x,z);
  const [x,z]=point(0,.113),[cx,cz]=point(0,.385);
  b.box(x,y+.733,z,length,.065,.741,birch,angle);
  b.box(x,y+.705,z,length+.016,.023,.758,wood,angle);
  b.shade(cx,y,cz,length+.763,2.094,angle);
  b.contact(cx,cz,length,1.39,y,y+1.278,'computer bench and chairs',angle);
  for(let i=0;i<n;i++){
    const dx=(i-(n-1)/2)*pitch,[a,c]=point(dx,0);
    screen(b,a,y,c,angle,i+seed);
    const [bx,bz]=point(dx+pitch*.43,.074);
    b.box(bx,y+.404,bz,.035,.623,.584,maroon,angle);
    const [tx,tz]=point(dx,.003);
    b.box(tx,y+.411,tz,pitch-.041,.527,.051,maroon,angle);
    if(!b.lite){
      const [jx,jz]=point(dx+pitch*.316,0);
      b.box(jx,y+.129,jz,.208,.032,.485,pale,angle);
      b.box(bx,y+.086,bz,.068,.131,.61,silver,angle);
    }
  }
  for(const s of [-1,1]){
    const [a,c]=point(s*(length/2-.048),.106);
    b.box(a,y+.382,c,.067,.708,.557,0xe1dfd2,angle);
    b.box(a,y+.055,c,.068,.073,.668,0xa6aaa2,angle);
  }
}
function island(b,u,y,v,seed){
  b.part('pod',u,y+.735,v,2.321,.068,2.321,birch);
  b.part('pod',u,y+.702,v,2.343,.026,2.343,wood);
  b.box(u,y+.378,v,.829,.668,.829,maroon);
  for(let j=0;j<4;j++){
    const phi=j*HALF,[x,z]=at(u,v,phi,0,.566);
    screen(b,x,y,z,phi,seed+j);
    const [x1,z1]=at(u,v,phi,-.418,.657);
    b.box(x1,y+.437,z1,.046,.518,.655,maroon,phi);
    b.box(x1,y+.126,z1,.063,.243,.712,pale,phi);
    b.box(x1,y+.061,z1,.092,.086,.828,silver,phi);
  }
  // Rounded approach approximated by a central contact and narrow arms.
  b.contact(u,v,2.25,2.25,y,y+1.266,'workstation pod');
  b.contact(u,v,3.26,.584,y,y+.891,'pod chairs');
  b.contact(u,v,.584,3.26,y,y+.891,'pod chairs');
  b.shade(u,y,v,3.88,3.88,PI/4);
}

function sofa(b,u,v,angle,n,base,back){
  const len=.788*n;
  const point=(x,z)=>at(u,v,angle,x,z);
  const [cx,cz]=point(0,.299);
  const shape=b.lite?'box':'soft';
  b.part(shape,u,G+.225,v,len,.326,.792,0x384342,angle);
  b.part(shape,u,G+.329,v,len,.117,.789,base,angle);
  if(b.lite)b.part(shape,cx,G+.513,cz,len,.71,.211,back,angle);
  else{
    b.box(cx,G+.345,cz,len-.024,.302,.18,0x414344,angle);
    for(let j=0;j<n;j++){
      const [x,z]=point(.788*(j-(n-1)/2),.299);
      b.part(shape,x,G+.562,z,.774,.604,.208,back,angle);
    }
  }
  for(let j=0;j<n;j++){
    const [x,z]=point(.788*(j-(n-1)*.5),-.086);
    b.part(shape,x,G+.412,z,.783,.118,.621,base,angle);
  }
  for(const i of [-1,1])for(const j of [-1,1]){
    const [x,z]=point((len*.5-.095)*i,.309*j);
    b.box(x,G+.069,z,.047,.133,.042,metal,angle);
  }
  b.contact(u,v,len,.802,G,G+.906,'lounge sofa',angle);
  b.shade(u,G,v,len+.854,1.635,angle);
}
function table(b,u,y,v,w,d,tone=pale) {
  b.box(u,y+.741,v,w,.065,d,tone);
  b.box(u,y+.701,v,w+.005,.029,d+.005,silver);
  for(const s of [-1,1])for(const t of [-1,1])
    b.box(u+(w*.5-.04)*s,y+.348,v+(d*.5-.056)*t,.034,.686,.034,metal);
  b.shade(u,y,v,w+.711,d+.953);
}
function study(b,u,y,v,n=1,tone=pale){
  const w=n*.729+.43;
  table(b,u,y,v,w,.892);
  for(const s of [-1,1])for(let i=0;i<n;i++)
    seat(b,u+(i-(n-1)/2)*.745,y,v+s*.674,s>0?0:PI,s===1?tone:(tone===pale?pale:blue));
  b.contact(u,v,w,1.839,y,y+.877,'study table and chairs');
  b.top(u-.187,y+.779,v-.013,.338,.232,0xb84636,'body','room',null,.151);
  b.top(u-.18,y+.783,v-.004,.329,.226,0xf5f1df,'body','room',null,.151);
  if(n>1){
    b.box(u+.389,y+.782,v+.059,.378,.017,.238,0x969f9c);
    b.box(u+.389,y+.893,v-.047,.378,.229,.015,ink,0,'body','room',-.14);
    b.face(u+.389,y+.897,v-.024,.334,.178,0x81a9c5,0,'glow','lamp');
  }
}
function lounge(b,u,v,s,idx) {
  const colors=[[gold,red,red],[green,gold,gold],[green,green,green],[red,red,gold]][idx];
  sofa(b,u+s*.921,v,s*HALF,3,colors[0],colors[1]);
  sofa(b,u-.201*s,v+.966,0,1,colors[2],colors[2]);
  sofa(b,u-.216*s,v-.956,PI,1,colors[1],colors[1]);
  const x=u-.139*s;
  b.box(x,G+.424,v,.764,.047,.699,red);
  for(const i of [-1,1])for(const j of [-1,1])
    b.box(x+i*.343,G+.21,v+j*.308,.051,.423,.051,red);
  b.shade(x,G,v,1.192,1.22);
  b.contact(x,v,.752,.686,G,G+.44,'low lounge table');
  if(!b.lite){
    b.top(x-.068,G+.455,v,.338,.232,0xe9e4d0,'body','room',null,-.125);
    b.part('leg',x+.22,G+.537,v+.113,.081,.18,.081,0x5a6f76);
  }
}
// Orientation: the teaching wall faces +v; the room remains genuinely
// traversable to both sides of the front row. The screen is unpowered after.
function projector(b,u,y,v,w=2.82) {
  b.box(u,y+1.754,v,w+.082,1.655,.086,ink);
  b.box(u,y+1.754,v+.045,w,1.576,.017,0xc4cac5);
  b.sticker('slide',u,y+1.754,v+.061,w-.017,1.552,0,true);
  b.box(u,y+2.608,v+.016,w+.16,.099,.121,0xe4e8e6);
  b.box(u,y+2.587,v+2.076,.057,.478,.064,metal);
  b.box(u,y+2.376,v+2.076,.452,.156,.303,0xd9dbcd);
  b.box(u+.094,y+2.367,v+1.919,.101,.092,.024,ink);
  b.face(u+.094,y+2.367,v+1.903,.062,.059,0xb7deff,PI,'glow','lamp');
  b.contact(u,v,w+.22,.233,y+.861,y+2.651,'projection screen');
}
function writable(b,u,y,v,w){
  b.box(u,y+1.412,v,w,1.122,.053,0x788584);
  b.box(u,y+1.416,v+.033,w-.076,1.048,.018,0xf2f3ea);
  b.box(u,y+.855,v+.058,w,.054,.127,silver);
  for(const i of [-1,1]){
    const x=u+i*(w/2-.126);
    b.box(x,y+.593,v,.042,1.106,.045,metal);
    b.box(x,y+.107,v,.063,.053,.482,metal);
    if(!b.lite)for(const s of [-1,1])b.box(x,y+.052,v+s*.192,.052,.093,.076,ink);
  }
  b.contact(u,v,w,.487,y,y+2.028,'mobile board');
  if(!b.lite){
    for(let i=0;i<5;i++){
      const h=.074+i*.047;
      b.face(u-.54+i*.177,y+1.306+h*.5,v+.045,.114,h,0x466d7c);
    }
    b.face(u-.191,y+1.282,v+.045,.96,.009,0x826a4e);
    b.box(u+.145,y+.895,v+.082,.191,.022,.025,red);
  }
}

function season(b){
  // No game collision changes between timelines. Only the skylight edges
  // and unoccupied sill show the fictional rainy aftermath.
  for(const flank of [-1,1])for(let j=0;j<8;j++){
    let x=U+flank*4.177,v=-9.58+2.69*j;
    const n=b.lite?4:8;
    let a=[x,6.396,v];
    for(let i=0;i<n;i++){
      const p=[x+.091*Math.sin(i*1.71+j),6.361-i*(.179+.017*j),v+.072*Math.cos(3.3*j+i)];
      b.beam(a,p,.017,0x51603a,'leaf','aged');a=p;
      for(const s of [-1,1]){
        const [q,y,t]=p;
        b.quad([[q,y,t],[q+.065*flank,y-.043,t+s*.124],
          [q-.091*flank,y-.196,t+s*.162],[q-.076*flank,y-.101,t+s*.052]],
          (i+j)%2?0x66833c:0x8c9c52,'leaf','aged',undefined,[.64,1,.72,.9]);
      }
    }
  }
  for(let j=0;j<(b.lite?12:25);j++){
    const s=j%2?1:-1;
    b.top(U+s*(3.21+.689*Math.cos(j*2.51)),G+.012,-7.26+11.25*Math.sin(.24*j),
      .095,.206,j%3?0xa27b49:0x7e8144,'leaf','aged',null,j*1.12);
  }
}

export function furnishCitc(b) {
  // Open labs on both sides. Aisles between worktops and glass are generous
  // and passages link the two doors within each laboratory.
  for(const s of [-1,1]){
    lounge(b,U+s*2.893,7.515,s,s>0?1:0);
    lounge(b,U+s*2.896,-8.398,s,s>0?3:2);
    study(b,U+s*2.905,G,2.616,2,s>0?mango:blue);
    study(b,U+s*2.822,G,-2.468,2,s>0?pale:mango);
    study(b,U+s*2.802,G,-16.716,2,pale);
  }
  writable(b,U-2.802,G,-18.95,1.971);
  projector(b,U+2.802,G,-19.203,2.293);
  for(const [i,v] of [7.0,1.47,-4.03,-9.62].entries())
    island(b,-9.168,G,v,4*i);
  for(const v of [7.293,-.536,-8.493])
    bench(b,-13.69,G,v,HALF,6,Math.round(v+20));
  bench(b,11.563,G,6.357,-HALF,9,3);
  bench(b,14.433,G,-7.59,-HALF,9,4);
  island(b,10.245,G,-3.836,3);island(b,10.245,G,-9.555,7);
  // First-floor glass-fronted computer classroom behind the orange return.
  for(let j=0;j<3;j++)for(const s of [-1,1])
    bench(b,U+s*2.241,F,-13.398-j*1.756,0,3,j*6+(s>0?3:0),.966);
  projector(b,U,F,-19.627,2.953);
  writable(b,U+2.709,F,-19.252,1.946);
  // The second training context is deliberately different: radial desks,
  // pale walls and mobile board, like the other course-room arrangement.
  for(const [i,v] of [6.423,.725,-4.965].entries())
    island(b,-9.975,F,v,8+4*i);
  projector(b,-9.934,F,-11.473,2.715);
  writable(b,-12.524,F,-11.257,1.907);
  for(const v of [6.128,-.247,-6.393])bench(b,11.504,F,v,-HALF,5,3+Math.round(v+9));
  for(let j=0;j<3;j++)bench(b,13.042,F,-2.495-3.02*j,PI,2,4+j);
  // The return projection on the north exterior is solid in V6, so the
  // wider rear bay alone receives the cross desks.
  writable(b,9.576,F,-11.356,2.438);
  season(b);
}
