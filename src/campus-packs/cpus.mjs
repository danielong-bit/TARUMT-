// CPUS, Block H. Ground galleries and garden lagoon only. See CPUS-REFERENCES.md.
// The map is schematic: pull the north eave in to leave the walking spine clear.
// Work in local metres; never consume the campus or vegetation RNG.
import {workshop,sides} from '../teaching-courts/bay-kit.mjs';
import {plantCourt} from './cpus-garden.mjs';

export const CPUS_ANCHOR=Object.freeze([262,727.5]);
const grid=[-14.28,-9.52,-4.76,0,4.76,9.52,14.28];
const pitch=3.18;
const tint=['#515c5c','#4d5b5a','#49595d','#455051','#5c6159'];
const cast='#dad8ce',aluminium='#bbbcb5';
const label='Block H · CPUS garden';
const fallbackMap=(u,v)=>[(u-725)*.34,(v-625)*.34];

// Deep gable overhangs with the clipped pale edge seen from the old Canteen 1 garden.
// The two slopes are faces, not a pair of stacked box steps.
function roof(k,s){
 const y=9.71,z0=5.40*s,peak=y+1.09,span=3.36;
 k.box(0,y-.12,z0,30.06,.24,2*span,cast,'stone');
 for(const side of sides){
  const low=z0+span*side;
  const a=[-15.03,y,low],b=[15.03,y,low],c=[15.03,peak,z0],d=[-15.03,peak,z0];
  k.face(side>0?[a,b,c,d]:[b,a,d,c],'#714942','paint','scene',[.8,.79,1,1]);
  k.box(0,y-.064,low,30.07,.22,.085,'#a89f90');
  const ribs=k.lite?26:50;
  for(let i=0;i<ribs;i++){
   const x=-14.86+29.72*i/(ribs-1);
   k.beam([x,y+.018,low],[x,peak+.018,z0],.038,'#875955');
  }
 }
 k.box(0,peak,z0,30.18,.135,.14,'#79564e');
 for(const side of sides){
  const x=15.107*side;
  const end=[[x,y-.27,z0+span],[x,y-.27,z0-span],[x,peak+.046,z0]];
  k.face(side===1?end:[end[1],end[0],end[2]],'#d6d2c7','stone','scene',1,[0,0,4.2,1]);
  for(const t of sides)k.beam([x,y+.016,z0+span*t],[x,peak+.046,z0],.142,'#d0d0c7','stone','scene',.20);
 }
}

// Opaque dark transoms keep private classrooms closed. A few modest variations
// in the glazing and pale reveals break up long, visibly repeating bands.
function bay(k,s,x,j,row){
 const y=row*pitch+.113,side=s===1?'N':'S',reverse=s===1?'S':'N';
 const front=(u,h,w,d,c,off=.043,kind='paint',shade=1)=>k.plane(side,u,h,s*(4.72-off),w,d,c,kind,'scene',shade);
 const outside=(u,h,w,d,c,off=.035)=>k.plane(reverse,u,h,s*(8.18+off),w,d,c);
 const door=(j+row+(s===1?1:0))%2?1:-1;
 const center=x-.52*door;
 front(center,y+1.46,3.65,1.60,'#716f69',.026);
 for(let pane=0;pane<5;pane++){
  const u=center+(pane-2)*.703;
  front(u,y+1.46,.675,1.49,tint[(row+pane+j)%tint.length],.039,'paint',[1.21,1.14,.56,.62]);
  if(row===0&&pane%2===0)front(u,y+2.058,.677,.219,'#657577',.053,'paint',[1,.9,.50,.55]);
 }
 for(let pane=0;pane<=5;pane++){
  const u=center+(pane-2.5)*.703;
  front(u,y+1.46,.042,1.53,aluminium,.074);
 }
 for(const h of [.694,1.91,2.214])k.box(center,y+h,s*4.653,3.59,.046,.04,aluminium);
 k.box(center,y+.673,s*4.639,3.66,.065,.126,'#bab8af','stone');
 const dx=x+door*1.812;
 front(dx,y+1.124,1.028,2.25,'#857f76',.026);
 front(dx,y+1.014,.893,2.016,'#c6b6a1',.04,'paint',[.77,.78,1,1]);
 front(dx,y+.056,.892,.10,'#7a766e',.047);
 front(dx,y+2.121,.897,.162,'#35413f',.05);
 front(dx,y+1.89,.184,.076,'#2c3237',.058);
 if(row===0){
  k.box(dx-door*.346,y+.902,s*4.61,.066,.08,.116,'#cfcfc7','metal');
  if(j%2===1){
   front(dx,y+1.392,.38,.42,'#3a3d40',.058);
   for(let l=0;l<5;l++)front(dx,y+1.523-l*.056,.26-l%2*.081,.014,'#e3d9bf',.066);
  }
 }
 // Street-side ribbon windows sit behind the projecting floor and roof eaves.
 outside(x,y+1.876,4.63,1.082,'#292f31',.038);
 for(let l=0;l<7;l++)outside(x+(l-3)*.637,y+1.868,.582,1.00,tint[(j+l)%tint.length],.052);
 for(let l=0;l<=7;l++)outside(x+(l-3.5)*.637,y+1.867,.041,1.09,'#b7bebb',.073);
 k.box(x,y+1.314,s*8.274,4.70,.066,.246,'#ccc7b8','stone');
 k.box(x,y+2.436,s*8.237,4.70,.053,.12,'#c8c4b5','stone');
}

function wing(k,s){
 const {box,solid,plane}=k;
 solid(0,4.806,s*6.45,29.16,9.59,3.46,'#f4e5cc','stone');
 for(const p of sides)box(p*14.58,4.82,s*6.47,.076,9.48,3.52,'#dbcabd','brick');
 // An inset plinth and drain under the actual continuous covered gallery.
 box(0,.042,s*3.669,29.23,.118,2.30,'#afaba2','stone');
 plane('U',0,.104,s*3.668,29.23,2.285,'#f0f0e9','tile','scene',[.72,.71,.88,.86]);
 box(0,.036,s*2.403,29.15,.031,.225,'#2e312a');
 box(0,.054,s*2.488,29.15,.026,.06,'#736e60');
 box(0,.062,s*2.28,29.15,.053,.076,'#a8a599','stone');
 box(0,.137,s*4.68,29.06,.093,.091,'#aaa398');
 for(const row of [0,1,2]){
  const y=row*pitch;
  for(let j=0;j<grid.length-1;j++)bay(k,s,(grid[j]+grid[j+1])/2,j,row);
  for(const x of grid)box(x,2.94+y,s*3.59,.144,.20,2.74,'#dddace','stone');
  if(row){
   box(0,y+2.611,s*4.617,28.82,.033,.047,'#a84a38');
   // The exposed-aggregate parapet is a slotted pair, not a painted black stripe.
   box(0,y+.006,s*3.615,29.19,.218,2.82,'#dedbd1','stone');
   box(0,y+.182,s*2.457,29.19,.244,.183,cast,'stone');
   box(0,y+.719,s*2.457,29.19,.646,.183,cast,'stone');
   box(0,y+1.044,s*2.457,29.2,.044,.197,'#e9e5dd');
   box(0,y-.026,s*8.252,29.13,.134,.331,'#d1d0c2','stone');
  }
 }
 for(let i=0;i<grid.length;i++){
  const x=grid[i];
  solid(x,4.8,s*2.444,.255,9.48,.259,cast,'stone');
  k.contact(x,s*2.632,.914,1.09,.108);
  box(x,.143,s*2.444,.262,.129,.278,'#c7c5b9','stone');
  box(x,4.8,s*8.214,.125,9.41,.127,'#c5bfb0','stone');
  if(i%2===0){
   k.ring(x+.047,4.8,s*2.256,.061,9.28,'#d8d3c6','paint',7);
   k.beam([x+.047,.185,s*2.256],[x+.047,.102,s*2.078],.108,'#c3bdb0');
   for(const h of [.786,3.844,7.183,8.983])box(x+.047,h,s*2.258,.144,.043,.148,'#938e83');
  }
 }
 // A continuous red utility line and suspended light rail below the breezeway.
 box(0,2.585,s*4.617,28.72,.036,.047,'#a44532');
 for(let i=0;i<6;i++){
  const x=grid[i]+2.38;
  if(i%2===0)box(x+2.17,2.735,s*4.608,.044,.362,.054,'#a44532');
  box(x,2.698,s*3.812,3.42,.071,.163,'#bcb9a8');
  for(const n of [-1,0,1])box(x+n*1.37,2.836,s*3.812,.019,.238,.02,'#675e52');
  plane('D',x,2.655,s*3.813,2.98,.095,'#ebe8d1','glow','present');
 }
 roof(k,s);
}

function link(k,s,a){
 const {box,solid}=k,mid=s*10.87;
 for(const row of [1,2,3]){
  const y=pitch*row;
  box(mid,y,0,2.89,.211,4.69,'#d4d1c8','stone');
  for(const d of sides){
   if(row===3)continue;
   const x=mid+1.37*d;
   box(x,y+.707,0,.121,.61,4.76,cast,'stone');
   box(x,y+.164,0,.131,.278,4.76,cast,'stone');
  }
 }
 // Brick stair return and vertical, screened spine. Not a usable stair.
 solid(mid,4.849,0,2.174,9.58,1.704,'#daccc3','brick');
 for(const end of sides){
  const x=mid+1.12*end;
  box(x,4.84,0,.118,9.54,1.624,'#524a40');
  for(const edge of sides)box(x+end*.084,4.836,edge*.825,.173,9.58,.208,'#e5ded1','stone');
  const count=k.lite?28:48;
  for(let i=0;i<count;i++)k.plane(end>0?'E':'W',x+end*.165,.192+i*9.295/(count-1),0,1.488,9.19/(count*2),'#a39c8f','paint','scene',[.7,.76,1.21,1.17]);
 }
 // Keep the middle of the west shaft in brick, like the red garden-facing pier.
 if(s<0)box(mid+1.353,4.824,0,.192,9.534,1.966,'#ccbfb6','brick');
 box(mid,9.774,0,2.883,.206,4.56,'#d2cabc','stone');
 const u=mid+1.503*s;
 box(u,3.78,0,.092,.645,2.705,'#303636');
 a.sign?.('BLOCK H  ·  CPUS',k.origin[0]+u+.051*s,3.78,k.origin[1],2.61,.583,
    {yaw:s*Math.PI*.5,background:'#35443e',color:'#fff8df'});
}

function approach(k,s){
 const {box,plane}=k;
 // Join existing northern walks by two side spurs. The inset cap keeps clear of
 // the east-west through path, allowing a loop back under either gallery.
 const x=17.42*s;
 // Paved returns under the crossovers tie the two parallel gallery levels together.
 for(const sign of sides){
  box((13.49+sign*.596)*s,.043,0,1.14,.071,5.04,'#bbb7ab','stone');
 }
 box(x,.043,-3.22,2.457,.072,12.09,'#bdb3a0','stone');
 for(let j=0;j<8;j++)plane('U',x,.082,-8.58+1.514*j,2.402,1.458,j%3?'#bdb7ac':'#c6c1b6','stone');
 for(const d of sides){
  box(16.527*s,.044,d*3.589,3.81,.088,2.176,'#beb7a6','stone');
  plane('U',16.527*s,.092,d*3.589,3.82,2.156,'#e2dfd7','tile');
  // A low precast nosing takes the last step up to the arcade.
  box(14.70*s,.097,d*3.58,.207,.041,2.216,'#999587','stone');
 }
}

export function installCpusCourt(T,a,{map=fallbackMap,lite=a.lite??false,recordOccluder}={}){
 const kit=workshop(T,{...a,lite},{recordOccluder}),origin=map(...CPUS_ANCHOR);
 const k=kit.district('CPUS · Block H',origin,20260727);
 for(const s of sides){wing(k,s);link(k,s,a);approach(k,s);}
 plantCourt(k);
 k.finish();
 const [x,z]=origin;
 return {...kit.finish(),zones:[{id:'cpus-court',displayName:label,status:'photo-exterior',
   bounds:[x-14.65,z-8.23,x+14.65,z+8.23]}]};
}

