/**
 * The Rimba · restored gameplay model, not the original checkpoint bytes.
 * KL campus diagram and 2024–25 public event photographs (see docs/THE-RIMBA).
 * Existing fig: map 382,649. The old garden's second fig belongs at 387,602,
 * NOT 406,660. Do not spawn any additional trees, cameras or global lights here.
 * Roof framing, floor, paths, ring bench and gallery are modelled in 3-D.
 */
import {RIMBA_TILE,rimbaApron} from '../rimba-footing.mjs';
import {radius} from '../motion.mjs';
import {arrivalKit} from './arrival-kit.mjs';
import {materialPrng} from '../campus-materials.mjs';
export const RIMBA_BOUNDS=Object.freeze([-119.22,3.54,-106.58,17.76]);
export const RIMBA_TREE=Object.freeze([-116.62,8.16]);
export const RIMBA_SKYWELL=Object.freeze([-118.92,5.64,-114.18,10.68]);
// Approximate placement: the seven rows ascend behind the lawn-facing edge.
export const RIMBA_BANK=Object.freeze({
 west:-114.20,east:-106.97,front:8.41,rows:7,tread:.51,rise:.312,
 breaks:Object.freeze([-113.00,-108.87]),stairWidth:.954
});
// Fitted inside the existing roof, not a connection to an unverified building.
const bankRear=RIMBA_BANK.front-RIMBA_BANK.tread*RIMBA_BANK.rows;
export const RIMBA_GALLERY=Object.freeze({id:'rimba-gallery',north:3.58,south:bankRear,
 level:RIMBA_TILE.level+RIMBA_BANK.rise*RIMBA_BANK.rows});
export const RIMBA_ARRIVAL=Object.freeze({x:-113.10,z:15.25,yaw:0,pitch:.045});
export const RIMBA_ROOTS=Object.freeze([[1.29381,.01897],[-1.10952,.73148],[.79277,-.66124]]);
const PI=Math.PI, TAU=2*PI, FL=RIMBA_TILE.level, STEEL=0x393f3b, DARK=0x242926;
const FOG=0xe5e1d6, WHITE=0xf3ebdc, SILVER=0xaab4ac, WARM=0xffdfa0, ANTHRACITE=0x4a504d;
const W=-119.22,E=-106.58,N=3.54,S=17.76,R=-110.66;
const [ax,az]=RIMBA_TREE, [x0,z0,x1,z1]=RIMBA_SKYWELL;
const rise=x=>x<R?4.43+(x-W)*.135:4.43+(R-W)*.135-(x-R)*.222;
function finishPalette(T,lite){
 const rng=materialPrng(0x10ef67);
 const make=(name,opt={})=>new T.MeshStandardMaterial({name:'Rimba · '+name,side:T.DoubleSide,vertexColors:true,roughness:.77,...opt});
 const size=lite?64:128;
 function texture(title,pixel){
  const data=new Uint8Array(size*size*4);
  for(let j=0,k=0;j<size;j++)for(let i=0;i<size;i++){
   const col=pixel((i+.5)/size,(j+.5)/size,rng());
   data[k++]=data[k++]=data[k++]=Math.round(Math.max(15,Math.min(255,col)));data[k++]=255;
  }
  const t=new T.DataTexture(data,size,size,T.RGBAFormat);t.name='The Rimba / '+title;
  t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;
  t.generateMipmaps=true;t.anisotropy=lite?2:4;t.needsUpdate=true;return t;
 }
 const cast=texture('aged powder coat',(u,v,r)=>238+10*(r-.5)-13*Math.sin(u*PI*12+3*v)*Math.cos(v*TAU)-19*v**15);
 const porcelain=texture('staggered limestone',(u,v,r)=>{
  const d=Math.min(u,v,1-u,1-v);
  return 225+r*17+6*Math.cos((v*.7+u)*27+Math.sin(v*18)*2)-57*(d<.011)+10*(d>.011&&d<.02);
 });
 const wood=texture('grooved timber',(u,v,r)=>210+15*r+19*Math.sin(PI*(v*34+Math.cos(u*5+v*2)*.94))+11*Math.cos(v*116+Math.sin(u*17))-58*(v<.015||v>.985));
 const turf=texture('short artificial lawn',(u,v,r)=>166+r*75+16*Math.sin((v+u)*PI*88)+8*Math.cos(u*37-v*33));
 return {
  wall:make('paint and structural members',{map:cast}),tile:make('main floor',{map:porcelain,roughness:.61}),
  timber:make('warm seat boards',{map:wood}),grass:make('tier facing',{map:turf,roughness:.98}),
  skylight:make('opal roof inserts',{color:0xe5f6fa,emissive:0x9daea7,emissiveIntensity:.44,roughness:.53}),
  lamp:make('present battens',{emissive:0xffce77,emissiveIntensity:2.08,roughness:.53}),
  leaf:make('fictional sprouting vines',{roughness:.95})
 };
}
function floor(k){
 // Narrow mortar edges in the texture avoid unstable sub-pixel cracks.
 const {left,right,top,bottom}=RIMBA_TILE;
 if(k.a.highRelief)rimbaApron(k);
 const span=right-left,l=bottom-top,palette=[0xb3aaa0,0xb9b6a6,0xd1c2ab,0xa2a39c,0x979894,0xbfb9ae,0xc8c1b6];
 k.box((left+right)/2,.061,(bottom+top)/2,span,.046,l,0x767973);
 const u=span/12,v=l/23;
 for(let j=0;j<23;j++)for(let i=0;i<12;i++){
  const x=left+(i+.5)*u,z=top+(j+.5)*v;
  const tint=palette[Math.floor(k.rng()*palette.length)];
  const shadow=1-.20*Math.max(0,1-Math.abs(x+110.45)/1.05)-.19*Math.max(0,1-Math.abs(Math.hypot(x-ax,z-az)-1.27)/.92);
  const edge=.99-.04*((j%5)/4);
  k.top(x,z,u+.0001,v+.0001,tint,FL,'tile',[0,0,1,1],[shadow*.959,shadow,shadow*edge,shadow*.94]);
 }
 for(const z of [N+.122,S-.156])k.box((left+right)/2,.089,z,span,.014,.087,0x9a9488);
}
function ring(k){
 // The three breaks are computed at seat height from the actual seeded fig,
 // not arbitrary locations on a flat circular decal.
 const segments=56;
 const p=(a,r,y)=>[ax+r*Math.cos(a),y,az+r*Math.sin(a)];
 const angles=RIMBA_ROOTS.map(([x,z])=>[Math.atan2(z,x),Math.hypot(x,z)]);
 const near=(angle,r1,r2)=>angles.some(([b,r])=>
    r>r1-.095&&r<r2+.095&&Math.abs(Math.atan2(Math.sin(b-angle),Math.cos(b-angle)))<.143);
 const board=[0x9f5937,0xb26842,0x905638,0x995b40,0xb57548,0x95583c];
 for(let i=0;i<segments;i++){
  const a=i*TAU/segments+.003,b=(i+1)*TAU/segments-.003,h=(a+b)/2;
  const col=board[(i*11+2)%board.length];
  // Soil and circular inner edging, with an open central trunk.
  k.surface('wall',[p(a,.51,.111),p(b,.51,.111),p(b,.853,.111),p(a,.853,.111)],0x594733);
  for(let j=0;j<3;j++){
   const inner=.813+j*.222,outer=inner+.217;
   if(near(h,inner,outer))continue;
   k.surface('timber',[p(a,inner,.493),p(a,outer,.493),p(b,outer,.493),p(b,inner,.493)],col,[0,0,1,1],[.77,.96,1,.83]);
   const threshold=i=>k.surface('timber',[p(i,inner,.455),p(i,outer,.455),p(i,outer,.493),p(i,inner,.493)],0x6c4632);
   if(near(h-TAU/segments,inner,outer))threshold(a);
   if(near(h+TAU/segments,inner,outer))threshold(b);
   if(j===0)k.surface('timber',[p(a,inner,.114),p(b,inner,.114),p(b,inner,.493),p(a,inner,.493)],0x72503c);
   if(j===2){
    k.surface('timber',[p(a,outer,.119),p(b,outer,.119),p(b,outer,.486),p(a,outer,.486)],col,[0,0,1,1],[.32,.52,.82,.79]);
    for(const [y,t,c] of [[.125,.067,DARK],[.463,.047,0x704029]]){
     k.surface('wall',[p(a,outer+.007,y),p(b,outer+.007,y),p(b,outer+.007,y+t),p(a,outer+.007,y+t)],c);
    }
   }
  }
 }
 // An octagonal collision ring contains the three descending roots and seat.
 for(let i=0;i<8;i++){
  const a=i*TAU/8,[x,,z]=p(a,1.069,.12);
  k.block(x,z,1.166,.798,'Rimba · fig ring',PI/2-a);
 }
}
// The deck is high enough for the existing ground-level north lane to pass
// below it. Limit the rail colliders to the upper level, not the whole site.
function gallery(k,lift){
 const {west:w,east:e}=RIMBA_BANK;
 const {north,south,level:y,id}=RIMBA_GALLERY;
 const cx=(w+e)/2,cz=(south+north)/2,width=e-w,depth=south-north;
 k.a.support?.({id,x:cx,z:cz,w:width,d:depth,y:y+lift,priority:7});
 k.box(cx,y-.083,cz,width,.154,depth,0x888c86);
 k.box(cx,y-.119,north+.052,width,.143,.093,STEEL);
 const cols=12;
 for(let j=0;j<cols;j++)for(const s of [-1,1]){
  k.top(w+(j+.5)*width/cols,cz+s*depth/4,width/cols,depth/2,
   [0xbdb9a8,0xc7bdab,0xc5baa8,0xb1aa9a][(j*3+s+1)%4],y,'tile');
 }
 // Use a tight picket rhythm and a continuous timber handrail. The return
 // rails run along the edges only. Nothing crosses the top of either stair.
 function rail(x1,z1,x2,z2,count){
  const dx=x2-x1,dz=z2-z1,x=(x1+x2)/2,z=(z1+z2)/2;
  // Butt the returns into the back rail instead of overlapping two
  // coplanar caps at the corners (visible from the last tread).
  const bar=(h,t,b,c)=>k.box(x,y+h,z+(dz?b/2:0),Math.abs(dx)+b,t,dz||b,c);
  bar(.112,.045,.043,0xc4c7bb);
  bar(.966,.045,.05,0xe4e3da);
  bar(1.023,.077,.099,0x976139);
  bar(1.066,.012,.091,0xc58e59);
  for(let i=0;i<=count;i++){
   if(dz&&i===0)continue;
   const main=i%8===0||i===count;
   if(k.lite&&!main&&i%2)continue;
   const size=main?.051:.023;
   k.box(x1+dx*i/count,y+(main?.49:.54),z1+dz*i/count,size,main?.985:.846,size,main?0xb9bdb5:0xefece0);
  }
  k.a.block(x,z,Math.abs(dx)+.1,Math.abs(dz)+.1,0,{minY:y+lift-.16,maxY:y+lift+1.08});
 }
 const left=w+.05,right=e-.05,end=north+.05;
 rail(left,end,right,end,48);
 for(const x of [left,right])rail(x,end,x,south,8);
}
function bank(k){
 const {west:w,east:e,front:a,rows,tread:d,rise:h,breaks:[l,r],stairWidth}=RIMBA_BANK;
 const n=bankRear,half=stairWidth/2,lift=k.a.highRelief?RIMBA_TILE.lift:0;
 const spans=[[w,l-half,false],[l-half,l+half,true],[l+half,r-half,false],[r-half,r+half,true],[r+half,e,false]];
 // Horizontal collision tools with no floor callback cannot model stairs.
 if(!k.a.support)k.block((w+e)/2,(a+n)/2,e-w+.09,a-n+.11,'Rimba · solid bank (plan view)');
 else for(const [start,end,stair] of spans){
  const x=(start+end)/2;
  if(!stair){
   k.block(x,(a+n+.04)/2,end-start,a-n+.04,'Rimba · seating bay');
   continue;
  }
  // Prevent ground-level entry through the underside from the north. The
  // player's capsule reaches the front riser just before the solid starts.
  const stop=a-radius-.002;
  k.a.block(x,(stop+n)/2,end-start,stop-n,0,{maxY:lift+FL+h/2-.01});
  if(!k.a.highRelief)k.a.support({id:'rimba-sill-'+(x<R?'west':'east'),
    x,z:a+.2,w:stairWidth,d:.4,y:FL,priority:4});
 }
 const cap=[0xded9cd,0x756d61,0xb38056,0x61584f,0xcab994,0xb18c62,0xb5b09d];
 for(const [start,end,stair] of spans){
  const l=end-start-.005,x=(end+start)/2;
  const count=stair?rows*2:rows,depth=stair?d/2:d;
  for(let i=0;i<count;i++){
   const z=a-i*depth,y=FL+(i+1)*(stair?h/2:h),c=stair?0xa5a29b:cap[i];
   k.box(x,(FL+y-.043)/2,z-depth/2,l,y-FL-.043,depth-.003,stair?0x888981:0x506338);
   k.box(x,y-.027,z-depth/2+.014,l,.055,depth+.03,c);
   if(stair){
    k.a.support?.({id:'rimba-'+(x<R?'west':'east')+'-'+(i+1),
      x,z:z-depth/2,w:stairWidth,d:depth,y:y+lift,stair:true,priority:6});
    k.box(x,y+.002,z-.017,l-.055,.007,.034,0xede2bc);
    k.box(x,y-.06,z+.012,l,.093,.008,0x787b73);
    continue;
   }
   k.face('grass',x,y-.166,z+.003,l,h-.053,0x73a241,0,[0,0,Math.ceil(l/.47),1],[.62,.61,1,.99]);
   k.box(x,y-.059,z+.034,l,.029,.025,0x474c36);
   const divisions=Math.max(1,Math.floor(l));
   for(let j=0;j<divisions;j++){
    const offset=(j+.5)*l/divisions;
    k.top(start+offset,z-.217,l/divisions-.008,.441,c,y+.004,i%2?'tile':'timber',[0,0,2,1]);
   }
   for(let slot=start+.78;slot+.075<end;slot+=2.51){
    k.box(slot,y-.178,z+.016,.149,.126,.021,0x475244);
    k.box(slot,y-.178,z+.029,.119,.103,.007,0xdcd8c9);
   }
  }
 }
 for(const x of [w+.046,e-.046]){
  for(let i=0;i<4;i++){
   const z=a-.146-i*1.05,y=FL+h*(i*2+1);
   k.box(x,y+.493,z,.049,.995,.049,STEEL);
  }
  for(const hgt of [.664,1.126]){
   const end=[x,FL+hgt+2.04,a-3.296];
   k.beam([x,FL+hgt+.17,a-.146],end,.054,STEEL,'box');
   k.beam(end,[x,end[1],n],.054,STEEL,'box');
  }
 }
 gallery(k,lift);
}
function roof(k){
 const {box,surface,beam}=k;
 // Two shallow pitches meet over the seated edge. Omit whole matching bays
 // from both skin and structure over the fig. No dark layer spans the hole.
 const rows=[N,4.39,z0,6.82,8.2,9.45,z1,11.56,12.81,14.19,15.42,16.52,S];
 const strips=[W,x0,x1,-112.46,R,-108.63,E];
 const bar=(a,b,y,c=STEEL,d=.077,w=d)=>beam([a[0],rise(a[0])+y,a[1]],[b[0],rise(b[0])+y,b[1]],d,c,'box','wall',w);
 for(let j=0;j<rows.length-1;j++){
  const z=rows[j],z2=rows[j+1];
  for(let i=0;i<strips.length-1;i++){
   const x=strips[i],x2=strips[i+1];
   if(x===x0&&z>=z0&&z2<=z1)continue;
   const opal=(j===1||j===4||j===7||j===10)&&i!==0&&i!==4;
   const q=(x,z)=>[x,rise(x)+.091,z];
   surface(opal?'skylight':'wall',[q(x,z),q(x,z2),q(x2,z2),q(x2,z)],opal?0xe5e8d9:j%2?0xd8d6c9:0xd2cfc1,[0,0,1,2],[.94,.93,1,.88]);
   bar([x,z],[x2,z],-.023,STEEL,.101,.096);
   if(!k.lite)for(let k0=1;k0<5;k0++)bar([x,z+(z2-z)*k0/5],[x2,z+(z2-z)*k0/5],.058,opal?0xb5bfb8:0xadafa5,.024,.03);
  }
 }
 for(const z of [N,S])for(const [x,u]of [[W,R],[R,E]]){
  bar([x,z],[u,z],.089,ANTHRACITE,.116,.27);
  const bottom=4.018;
  box((u+x)/2,bottom,z,u-x,.125,.124,DARK);
  const cnt=x===W?12:6;
  for(let j=0;j<cnt;j++){
   const p=x+(u-x)*j/cnt,b=x+(u-x)*(j+1)/cnt;
   beam([p,j%2?rise(p):bottom,z],[b,j%2?bottom:rise(b),z],.057,STEEL,'box');
  }
 }
 for(const x of [W,x0,x1,R,E])box(x,rise(x)-.064,(N+S)/2,.124,.216,S-N+.126,STEEL);
 for(const x of [-117.54,-116.45,-115.32,-113.08,-111.83,-109.62,-108.481,-107.52]){
  const spans=x>x0&&x<x1?[[N,z0],[z1,S]]:[[N,S]];
  for(const [from,to] of spans)box(x,rise(x)-.092,(from+to)/2,.073,.145,to-from,STEEL);
 }
 for(const z of [z0,z1])bar([x0,z],[x1,z],.093,ANTHRACITE,.136,.232);
 for(const x of [x0,x1])box(x,rise(x)+.12,(z1+z0)/2,.134,.21,z1-z0,0x77786b);
 for(const x of [W,E]){
  box(x,rise(x)+.037,(N+S)/2,.193,.196,S-N+.252,0x494f4a);
  box(x,rise(x)+.121,(N+S)/2,.208,.031,S-N+.308,0x93958b);
 }
 // Where the low roof returns to the old western walk it rests on a
 // taller alignment; the existing low walkway remains below the eave.
 // Seat the centre mast in the upper seating bay rather than in the
 // crossing. Its upper bracket still picks up the original roof beam.
 const mastZ=bankRear+.156;
 box(R+.21,rise(R+.21)-.17,(mastZ+4.462)/2,.174,.145,mastZ-4.462+.1,STEEL);
 const supports=[[W+.244,[4.462,14.731,17.314]],[R+.21,[mastZ,16.356]],[E-.101,[4.462,7.154,10.615,14.125,17.314]]];
 for(const [x,zs] of supports){
  for(const z of zs){
   const height=rise(x)-.101;
   box(x,height/2+.013,z,.15,height,.157,STEEL);
   box(x,.221,z,.30,.274,.30,0x7f7c70);
   box(x,.388,z,.277,.062,.28,ANTHRACITE);
   box(x,height-.114,z,.251,.154,.271,ANTHRACITE);
   k.block(x,z,.306,.306,'Rimba · roof mast');
   if(!k.lite)for(const dx of [-1,1])for(const dz of [-1,1])box(x+dx*.109,.43,z+dz*.108,.034,.037,.033,0x9c9f96);
   const zz=z>12?-1:1;
   beam([x,height-.918,z],[x,height-.121,z+.82*zz],.082,STEEL,'box');
  }
 }
 // Halves of sloping truss carried by the rear support, not the walk.
 for(const z of [7.154,10.615,14.125]){
  bar([R,z],[E,z],-.29,STEEL,.103,.123);
  bar([R,z],[E,z],-.129,STEEL,.082,.106);
 }
 for(const z of [4.462,17.314])for(const [a,b]of [[W,R],[R,E]])bar([a,z],[b,z],-.16,DARK,.127,.165);
 function batten(a,b){
  bar(a,b,-.267,0x4a4c44,.091,.099);
  function strip(y,c,style){
   beam([a[0],rise(a[0])+y,a[1]],[b[0],rise(b[0])+y,b[1]],.057,c,'box',style,.065);
  }
  k.inLayer('now',()=>strip(-.329,WARM,'lamp'));
  k.inLayer('after',()=>strip(-.329,0x7f7969,'wall'));
 }
 // Warm luminous corners track the photographic L and T profiles.
 for(const [x,z,dx,dz]of [[-118.378,4.468,2.476,.865],[-117.324,11.574,2.156,1.286],
  [-118.204,14.562,2.128,1.14],[-114.053,7.585,2.362,1.725],[-113.483,11.174,1.986,1.338],
  [-113.686,15.477,2.463,1.466],[-109.762,5.464,2.224,2.444],[-109.371,10.177,1.316,1.845],[-109.738,14.01,1.896,1.766]]){
  batten([x,z],[x+dx,z]);batten([x+dx,z],[x+dx,z+dz]);
  if(z>11.51)batten([x+dx,z],[x+dx,z-.74]);
 }
 // Under-eave rain return, downpipe and horizontal joints.
 for(const x of [W+.119,E-.178]){
  box(x,2.25,4.451,.085,4.36,.085,0x858d89);
  for(const y of [.453,1.649,3.37])box(x,y,4.451,.109,.069,.103,0xa5aaa4);
 }
}
function aging(k){
 k.inLayer('after',()=>{
  for(const [x,z]of [[x0,z1],[x1,z0],[x1,z1],[E,6.27],[E,14.07],[W,12.26],[R,17.71]]){
   let p=[x,rise(x)-.027,z];
   const count=k.lite?5:11;
   for(let i=0;i<count;i++){
    const a=[x+.078*Math.sin(i*.69),p[1]-(k.lite?.191:.098),z+.051*Math.cos(i)];
    k.beam(p,a,.015,0x5c5038,'box');
    for(const s of [-1,1]){
     const dx=s*(.06+k.rng()*.115);
     k.surface('leaf',[a,[a[0]+dx*.8,a[1]+.017,a[2]+.03],[a[0]+dx,a[1]-.116,a[2]+.045],[a[0]+dx*.12,a[1]-.087,a[2]+.09]],
      k.rng()<.5?0x537330:0x759140);
    }
    p=a;
   }
  }
  for(let j=0;j<(k.lite?23:73);j++){
   const a=TAU*k.rng(),d=1.71+1.89*k.rng(),x=Math.cos(a)*d+ax,z=Math.sin(a)*d+az;
   if(x<W+.10)continue;
   const s=.043+k.rng()*.067;
   k.surface('leaf',[[x-s,.103,z],[x,.107,z-.038],[x+s,.11,z+.019],[x,.114,z+.047]],
    [0x8a6b36,0x79783e,0x867338][j%3]);
  }
 });
}
export function installRimba(T,a,{lite=a.lite??false}={}){
 // Keep all coordinates in world space to preserve route/diagram registration.
 const parents=[...new Set([a.scene,a.present,a.after].filter(Boolean))];
 const start=parents.map(p=>p.children.length);
 const k=arrivalKit(T,{...a,lite},finishPalette(T,lite),'rimba',[0,0],0,0x18fbc84);
 floor(k);ring(k);bank(k);roof(k);aging(k);
 const site=k.finish();
 // The pack is authored in absolute coordinates; give LOD selection a
 // nearby reference while compensating the child transform exactly.
 const cx=(W+E)/2,cz=(N+S)/2;
 for(let i=0;i<parents.length;i++)for(const o of parents[i].children.slice(start[i])){
  if(a.highRelief)o.position.y+=RIMBA_TILE.lift;
  if(!o.isLOD)continue;
  o.position.set(cx,o.position.y,cz);
  for(const child of o.children)child.position.set(-cx,0,-cz);
 }
 return {site,zones:[{id:'rimba',displayName:'The Rimba',status:'photo-exterior',bounds:[...RIMBA_BOUNDS]}]};
}
