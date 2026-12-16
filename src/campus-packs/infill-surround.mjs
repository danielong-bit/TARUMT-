import {installVtarFrontage} from './vtar-frontage.mjs';
import {onNorthApron} from './north-aprons.mjs';
import {fernGrade} from './fern-grade.mjs';
import {installFernExterior} from './fern-guesthouse.mjs';
/**
 * Diagram-based surrounding shells. Distinct footprint families rather than
 * claiming room-level knowledge of unphotographed spaces. Standalone shelters,
 * colonnades and bridges are navigable; residential and teaching rooms stay shut.
 */
const concrete='#cfc8bd',white='#e2e0d9',navy='#334951',zinc='#788889',red='#8d4b36',clay='#935947';
const nearRoof='#724b42',ivory='#e3d8bf',cream='#d9cbb0',teak='#845439',leaf='#537644';
export const HOUSING=[
 [1342.5,241.0],[1621.3,238],...[295.05,352.05].flatMap(z=>[1342.5,1420.5,1533.05,1621.3].map(x=>[x,z]))
];
export const DK_LAYOUT=[
 ['DK W',645,322.9,0,9.64,9.16],['DK X',700,322.9,0,9.64,9.16],
 ['DK Z',645,369.05,Math.PI,9.6,8.35],['DK Y',700,369.05,Math.PI,9.6,8.35],
 ['DK C',648.4,250.6,0,13.1,10.14],['DK D',696.4,250.6,0,13.1,10.14],
 ['DK E',1021.1,466.4,0,14.25,11.71],
 ['DK ABA / ABB',1150.2,748,.376,20.9,10.1],
 ['DK ABC / ABD',1219,690.5,.814,20.6,10.2],
 ['DK ABE / ABF',1275.3,616.9,1.197,20.65,10.16]
];
export const BLOCK_LAYOUT=[
 // Label, map origin, angle, length, depth, storeys, finish.
 ['BLOCK K',123.6,508.7,0,23.16,6.63,2,'plain'],
 ['',118.9,482.8,Math.PI/2,10.22,6.32,2,'plain'],
 ['BLOCK PA',254.4,357.2,Math.PI/2,29.1,7.24,3,'clay'],
 ['',297.9,357.2,-Math.PI/2,29.1,7.24,3,'clay'],
 ['BLOCK Q',462.9,262.7,0,34.8,7.2,3,'clay'],
 ['',462.9,306.6,Math.PI,34.8,7.2,3,'clay'],
 ['BLOCK R',570.5,262.7,0,27.33,7.2,3,'clay'],
 ['',570.5,306.6,Math.PI,27.33,7.2,3,'clay'],
 ['BLOCK S',841.4,407.5,0,15.51,8.45,2,'plain'],
 ['BLOCK W',980.9,466.5,0,10.68,7.53,2,'clay'],
 ['BLOCK X',1028.0,412.25,-Math.PI/2,19.46,10.5,2,'clay'],
 ['BLOCK Y',1034.4,363,0,14.86,5.94,2,'clay'],
 ['',1070.2,363,Math.PI/2,10.66,8.02,2,'plain'],
 ['BLOCK Z',1097.0,298.3,Math.PI,11.54,5.64,2,'fern-front'],
 ['',1020.3,338.5,Math.PI,6.02,5.12,1,'fern-return'],
 ['TASKA   /   TADIKA CECE',1131,843,Math.PI,32.4,6.28,1,'garden'],
 ['',1131,885,0,32.4,6.28,1,'garden'],
 ['',1099.2,864.2,Math.PI/2,7.68,10.61,1,'garden']
];
const bounds=(p,w,d)=>[p[0]-w/2,p[1]-d/2,p[0]+w/2,p[1]+d/2];
function zone(zones,id,name,p,w,d,status='map-only'){
 zones.push({id:'surround-'+id,displayName:name,status,bounds:bounds(p,w,d)});
}
function teachingWing(b,text,w,d,layers,style,lite){
 const finish=style==='clay'?clay:style==='garden'?'#dbc293':'#c0c2b6',h=3.31*layers;
 b.slab(0,0,w+.53,d+.84,'#aaa49b',.077);
 b.wall(0,h*.5,0,w,h,d,finish);
 b.put(0,h+.12,0,w+.87,.28,d+.89,concrete);
 if(style!=='plain')b.roof(0,h+.19,0,w+.96,Math.min(d*.22,1.84),d+.97,style==='garden'?'#49726a':nearRoof);
 else b.put(0,h+.32,0,w+.83,.122,d+.81,zinc);
 for(const s of [-1,1]){
  const face=s*d*.5;
  for(let i=0;i<layers;i++){
   const row=1.77+i*3.31,count=Math.max(1,Math.floor(w/3.05));
   b.put(0,row-.95,face+s*.05,w+.04,.16,.16,concrete);
   b.put(0,row+.92,face+s*.17,w+.035,.107,.42,white);
   for(let j=0;j<count;j++){
    const x=(j-(count-1)/2)*(w-.73)/count;
    b.pane(x,row,face+s*.061,Math.min(2.15,w/count-.62),1.32,.13,'#405961');
    if(!b.closePane||b.closePane(x,face,i))b.put(x,row,face+s*.145,.064,1.32,.054,navy);
    if(!lite&&j%3===i%3){
     // Two inward condensers project through the end canopies. Rehang
     // them one bay in; outer façades, unit count and sill lines stay put.
     const move=s>0&&b.inboardAC&&i===b.inboardAC.row&&j===b.inboardAC.bay?b.inboardAC.offset:0;
     b.put(x+.61+move*(w-.73)/count,row-.715,face+s*(b.compactAc?.15:.223),.64,.48,b.compactAc?.248:.39,'#cac7be');
    }
    if(s>0&&style==='garden')b.put(x,row-.95,face+.162,1.85,.13,.14,['#588378','#c87845','#e2b458'][j%3]);
   }
  }
  for(const j of [-1,1])b.put(j*(w*.5-.11),h/2,face+s*.068,.19,h,.23,concrete);
 }
 if(text){
  b.put(0,2.93,d/2+.425,Math.min(w-1,text.length*.39+1.35),.704,.176,navy);
  b.word(text,0,2.932,d/2+.522,Math.min(w-1,text.length*.39+1.27),.62,navy,ivory);
 }
}
function lecture(b,name,w,d,wide){
 b.slab(0,0,w+.69,d+.64,'#b3ac9e',.084);
 b.wall(0,2.01,0,w,4.02,d,wide?'#d3cac3':clay);
 b.put(0,3.595,0,w+.2,.95,d+.2,white);
 b.put(0,4.068,0,w+.91,.16,d+.84,nearRoof);
 b.roof(0,4.1,0,w+1.02,Math.min(d*.187,1.87),d+.96,wide?'#665f5c':'#884d3e');
 for(const s of [-1,1]){
  for(let j=1;j<5;j++)b.put(s*(w/2+.12),2.47,-d/2+d*j/5,.265,2.1,.32,ivory);
  b.pane(s*(w/2+.021),2,0,.094,.85,d-1.08,'#374348');
  b.put(0,3.76,s*(d/2+.14),w+.27,.11,.36,zinc);
 }
 for(const x of (wide?[-w*.27,w*.27]:[0])){
  // A threshold on the downhill retaining wall is misleading. This is
  // a closed envelope: show fixed clerestory glass, not a floating exit.
  if(b.highSill?.(x)){
   b.pane(x,1.963,d/2+.071,3.62,1.194,.119,'#495954');
   b.put(x,1.321,d/2+.086,3.76,.095,.282,ivory);
   b.put(x,2.68,d/2+.259,3.79,.126,.629,zinc,0,.075);
   continue;
  }
  b.pane(x,1.33,d/2+.071,2.12,2.57,.119,'#495954');
  b.put(x,1.33,d/2+.16,.064,2.55,.05,concrete);
  b.put(x,2.86,d/2+.74,3.49,.155,1.68,zinc,0,.075);
 }
 b.word(name,0,3.365,d/2+.137,Math.min(w-.4,wide?6.71:3.32),.56,'#40545a',white);
}
function hostel(b,lite,index){
 const w=18.29,d=7.36;
 b.slab(0,0,w+.68,d+.92,'#a19c92',.071);
 b.wall(0,7.48,0,w,14.96,d,'#9b9a94');
 b.put(0,10.74,0,w+.064,8.74,d+.064,'#efd260');
 b.put(0,15.12,0,w+.84,.23,d+.73,'#e1d9c8');
 b.roof(0,15.22,0,w+.99,.811,d+.91,'#969893');
 for(const s of [-1,1]){
  const z=s*d/2;
  for(const x of [-6.08,0,6.08]){
   b.put(x,7.48,z+s*.132,.137,14.95,.25,white);
  }
  for(let floor=0;floor<5;floor++){
   const y=floor*2.99+1.675;
   for(let j=0;j<6;j++){
    const x=(j-2.5)*3.014;
    b.pane(x,y,z+s*.088,1.82,1.21,.078,['#424a48','#456568','#352d25','#315554'][(index+j*3+floor*5)%4]);
    b.put(x,y+.719,z+s*.28,2.13,.105,.645,'#a34e3f',0,s*.154);
    if(!lite)b.put(x,y,z+s*.138,.061,1.19,.04,white);
   }
  }
 }
 // Vertically slotted stair core, not an entrance into private accommodation.
 const face=index%2?1:-1;
 b.wall(face*(w/2+.299),7.4,0,.612,14.68,2.71,'#ded8ca');
 for(let floor=0;floor<5;floor++)for(const oz of [-.55,0,.55])
  b.pane(face*(w/2+.637),floor*2.932+1.89,oz,.068,.753,.25);
}
function overhead(b,x,z,w,d,top,shade){
 b.put(x,top,z,w,.131,d,shade);
 b.put(x,top-.153,z,w-.126,.18,d-.16,concrete);
}
function fern(b,a,T){
 // Interpretive planted link, not a public passage through the guesthouse.
 const fitted=!!(a.highRelief&&T&&fernGrade(T,a,b));
 if(!fitted)b.slab(0,0,18.55,5.76,'#8b9181',.089);
 for(const s of [-1,1]){
  if(fitted){
   // Preserve exactly the existing bed and post keep-outs, in the same order.
   b.block(0,s*1.74,18.7,.91);
   for(let i=-3;i<=3;i++)b.block(i*2.95,s*2.33,.082,.082);
  }else{
   b.wall(0,.455,s*1.74,18.7,.7,.91,'#7b6758');
   b.put(0,2.89,s*1.35,18.95,.088,2.84,'#627976',0,s*.18);
   for(let i=-3;i<=3;i++){
    b.wall(i*2.95,1.38,s*2.33,.082,2.74,.082,navy);
    b.put(i*2.95,2.82,s*1.28,.084,.164,2.64,zinc,0,s*.18);
   }
  }
  for(let j=0;j<25;j++){
   const x=(j-12)*.711;
   const size=.89+Math.cos(j*.81+s)*.18;
   b.put(x,.77,s*1.74+.087*Math.cos(j*.56),size,1.32*size,size,['#7a9b55','#819849','#719854','#88ad5b'][j%4],j*1.46+s,0,0,'fern');
  }
 }
 if(fitted)return;
 b.word('FERNHOUSE  /  WALK',0,2.552,2.432,3.34,.487);
 b.put(0,2.55,2.36,3.44,.548,.142,navy);
}
export function addSurround(kit,a,map,zones,T){
 for(const row of BLOCK_LAYOUT){
  const [label,x,z,yaw,w,d,layers,style]=row;
  const wing=onNorthApron(T,a,kit,row),fernSide=style==='fern-front'||style==='fern-return';
  if(a.highRelief&&label==='BLOCK Q')wing.inboardAC={row:0,bay:0,offset:1};
  if(a.highRelief&&label==='BLOCK R')wing.inboardAC={row:1,bay:7,offset:-1};
  if(fernSide&&a.highRelief&&T){
   installFernExterior(T,a,wing,{width:w,depth:d,tall:style==='fern-front'});
  }else teachingWing(wing,label,w,d,layers,style,a.lite);
  if(label){const rotated=Math.abs(Math.sin(yaw))>.7;
   zone(zones,label.split(' ').at(-1).toLowerCase(),fernSide?'Block Z  ·  Fernhouse exterior':label,map(x,z),(rotated?d:w)+4.1,(rotated?w:d)+4.1,fernSide&&a.highRelief?'photo-exterior':'map-only');}
 }
 // The two parallel wings of Q and R bridge over, not through, the y=285 footpath.
 // Each wall has its own fixed sill datum on the slope. Seat the four
 // projecting soffits at solid spandrels, never through the return glass.
 // Offsets are visual fits for this terrain mesh, not surveyed elevations.
 for(const [x,rise] of [[418,0],[507,.17],[535,.78],[606,.55]]){
  overhead(kit.local(x,285),0,0,2.42,8.32,3.19+(a.highRelief?rise:0),nearRoof);
 }
 for(const py of [327,387])overhead(kit.local(276,py),0,0,8.11,2.04,3.41+(a.highRelief&&py===387?.22:0),nearRoof);
 for(const row of DK_LAYOUT){
  const [name,x,z,,w,d]=row;
  lecture(onNorthApron(T,a,kit,row,true),name,w,d,name.length>5);
  const long=name.length>5;
  const size=long?19.2:13.75;
  zone(zones,name.toLowerCase().replaceAll(/[^a-z0-9]+/g,'-'),name,map(x,z),size,size);
 }
 for(const [i,[x,y]] of HOUSING.entries())hostel(kit.local(x,y),a.lite,i);
 // The large central map label is NOT an 11th residence. Place a low covered
 // common path and a forecourt there, not a made-up private block.
 const c=kit.local(1476.8,245.1);
 c.slab(0,0,45.7,11.11,'#ada79c',.091);
 overhead(c,0,0,45.67,6.18,3.53,'#839390');
 for(const x of [-21.38,-14.23,-7.16,0,7.16,14.23,21.38])for(const z of [-2.6,2.6])c.wall(x,1.716,z,.225,3.38,.225,white);
 c.put(0,3.47,3.17,8.4,.818,.135,navy);c.word('TAR UMT    /    HOSTEL',0,3.473,3.247,8.29,.731,navy,white);
 const f=kit.local(1054.16,317.1,.771);fern(f,a,T);
 installVtarFrontage(T,a,kit);
 zone(zones,'residences','TAR UMT Hostel',map(1478,294),114.4,49.8,'photo-exterior');
 zone(zones,'fern','Fernhouse  ·  Planted walk',map(1054.16,317.1),16.25,15.81);
 zone(zones,'vtar','VTAR Institute',map(1289.5,795.6),34.25,16.2,'photo-exterior');
}

