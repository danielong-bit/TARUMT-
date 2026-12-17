import {installHeritageKitchen} from './campus-packs/heritage-kitchen.mjs';
import {fitRimbaEastCanopy} from './rimba-east-link.mjs';
import {rimbaWalk} from './rimba-walk.mjs';
import {installArenaEastCourts} from './arena-east-courts.mjs';
import {seatHillsideBlock,clearWindowBay} from './hillside-footing.mjs';
import {installUaSports} from './ua-sports.mjs';
import {installSouthCourts} from './south-courts.mjs';
import {buildYumYum} from './yum-yum.mjs';
import {installTeachingCourts} from './teaching-courts/index.mjs';
import {fitWestShelters} from './west-covered.mjs';
import {installCampusLibrary} from './campus-library.mjs';
// Infill package owns Q, R, W, Fern House, DK AB, East Campus, hostel, and the fitted central ridges.
import {gateAssembly,gatePoint} from './gate-alignment.mjs';
import {buildMelati,GATE3,MELATI_START} from './melati.mjs';
import {campusCompact} from './traces.mjs';
import {buildGate} from './gate.mjs';
import {buildStreet} from './street.mjs';
export const map=(x,y)=>[(x-725)*.34,(y-625)*.34];
export const landmarks=[
 ['Gate 1',671,793],['South courts',566,826],['Bus Stops 1–5',497,862],['TAR UMT Arena',725,625],
 ['Pickleball & Futsal',865,662],['Bus Stop LRT Wangsa Maju',815,746],['DTAR · Block T',874,552],
 ['Yum Yum · Block L',568,616],['Block C',464,624],['The Rimba',396,659],['Block B',396,716],['Block A',376,757],['Block H · CPUS',263,723],['Red Bricks · Block G',182,606],['DK 1–8',278,518],['DK A',477,513],['Block D',385,510],['Block M',566,496],['Library',568,413],
 ['Bangunan Tun Tan Siew Sin',285,850],['CITC · FM Café',361,986],['Club House',935,407],['Swimming Pool',933,348],['Sports Complex · UA',943,281],['Fern House',1061,315],
 ['TAR UMT Hostel',1479,246],['Casuarina Café · SC',1563.1,482.15],['SE004 · Architecture Gallery',1684,512],['FAFB · SA',1614,602.2],['VTAR Institute',1289.5,789],['Gate 7',1374,808],['East Campus',1607,559]
].map(([name,x,y])=>({name,p:map(x,y)})).concat([{name:'Gate 3 · Red Bricks',p:GATE3},{name:'Taman Melati covered approach',p:MELATI_START}]);
export function buildWorld(T,a){
 const {scene,after,present,box,mat,block,sign,flat,canvasMat,rng}=a;
 const gray=mat('paving','#716f65'), dark=mat('asphalt','#555951'), curb=mat('curb','#b4ac97'), paint=mat('chalk','#eee4c7'), concrete=mat('cement','#c9c0aa'), cream=mat('cream','#ded3b8'), red=mat('red oxide','#733d33'), roof=mat('roof','#734038'), moss=mat('moss','#5d603a'), green=mat('grass','#797e45'), steel=mat('steel','#3a433c'), rust=mat('rust','#633d2f'), window=mat('fumed glass','#3d5651'), metal=mat('rail','#878d78'), board=mat('school bus ivory','#c7b587'), plastic=mat('canteen chair','#3f584e'), rgb=mat('court','#b16b4d'), blue=mat('blue court','#647e7c');
 const brick=canvasMat('brick','#87604c',(c,w,h)=>{for(let y=0;y<h;y+=16){for(let x=-32;x<w;x+=53){const l=28+rng()*16;c.fillStyle='hsl('+Math.round(14+rng()*12)+',27%,'+l+'%)';c.fillRect(x+(y%32?27:0),y,51,14);}}},[3,2]);
 const tile=canvasMat('walk tile','#817e6c',(c,w,h)=>{for(let y=0;y<h;y+=32)for(let x=0;x<w;x+=32){c.fillStyle='hsl(40,10%,'+(47+rng()*11)+'%)';c.fillRect(x+1,y+1,30,30);}},[7,7]);
 const ground=a.mat('laterite','#737d4a');flat(0,0,1500,1500,ground,-.032);
 // Roads pack owns the campus centre-lines and crossings.
 function bld(name,px,py,w,d,h,options={}){
   const [x,z]=map(px,py),layers=Math.max(1,Math.round(h/3.5));
   const apron=flat(x,z,w+2.4,d+2.4,tile,.029);
   const foot=options.hillside&&a.highRelief&&apron?.isMesh,first=scene.children.length;
   box(x,h*.5,z,w,h,d,options.body||brick); box(x,h+.16,z,w+.7,.34,d+.74,concrete);block(x,z,w,d);
   if(options.peak){box(x,h+.6,z,w+.9,1.05,d+.9,roof); for(let i=0;i<4;i++)box(x,h+1+i*.32,z,w*(1-i*.19),.35,d*.88,roof);}
   for(const side of [-1,1]) for(let row=0;row<layers;row++){
    const yy=1.98+row*(h/layers); if(yy>h-.4)continue;
    for(let f=-w*.5+2;f<w*.5-1.1;f+=3.1){
      const ac=rng()<.17;
      if(foot&&!clearWindowBay(x,z,f,side,d,yy-.82))continue;
      box(x+f,yy,z+side*(d*.5+.014),2,1.32,.045,window);box(x+f,yy-.75,z+side*(d*.5+.08),2.15,.09,.17,cream);
      box(x+f,yy,z+side*(d*.5+.042),.07,1.3,.045,metal);
      if(ac)box(x+f+.55,yy-.11,z+side*(d*.5+.21),.57,.48,.36,concrete);
    }
    box(x,yy-1.07,z+side*(d*.5+.09),w,.15,.25,options.body||curb);
   }
   if(options.front!==false)sign(name,x,Math.min(h-0.45,3.25),z+d*.5+.08,Math.min(w-1,14),.72,{background:'#3d4740'});
   if(options.entry){box(x-.05,1.33,z+d*.5+.06,2.6,2.66,.12,steel);box(x,2.9,z+d*.5+1,4,.16,2.4,roof);}
   if(foot)seatHillsideBlock(T,a,{code:options.hillside,x,z,w,d,first,apron,concrete,curb});
 }
 const teaching=installTeachingCourts(T,a,{map});for(let i=0;i<54;i++)rng();
 for(let i=0;i<42;i++)rng();
 // B's apron sits 0.012 game units above A's so overlapping equal planes do not flicker.
 {const [x,z]=map(396,718);flat(x,z,15.2,16.4,tile,.041);box(x,3.6,z,12.8,7.2,14,brick);block(x,z,12.8,14);for(let i=0;i<16;i++)rng();} for(let i=0;i<60;i++)rng(); /* Block A is in campus-arrivals */ flat(...map(262,723),30.4,17.4,ground,.029);for(let i=0;i<36;i++)rng(); /* H in cpus.mjs */
 for(let i=0;i<36;i++)rng();bld('DK A',477,510,14,15,5.8,{peak:true,hillside:'DK A'});bld('BLOCK M · FOET & FOBE',565,493,27,19,11.5,{hillside:'M'});
 installCampusLibrary(T,a,{preserveV5Seed:true});bld('BLOCK N',475,407,17,22,7,{peak:true,hillside:'N'});bld('BLOCK P',356,329,16,26,9,{peak:true});
 bld('DK B',205,487,10,10,5.4);for(let i=0;i<32;i++)rng();
 // Reserve the v5 window draws. campus-arrivals owns these exteriors.
 for(let i=0;i<56;i++)rng(); // Tun Tan Siew Sin
 for(let i=0;i<84;i++)rng(); // Cyber Centre / FM
 // Keep the closed western wing and its old outer edge. The shortened
 // 14-unit façade consumes 16 window draws instead of the original 40.
 bld('CLUB HOUSE',936-9/.34,409,14,13,7,{peak:true});for(let i=0;i<24;i++)rng();
 const heritage=installHeritageKitchen(T,a);
 installUaSports(T,a,{map}); for(let i=0;i<66;i++)rng(); /* preserve V6 east facade RNG */ bld('BLOCK V',990,524,29,15,8.4,{hillside:'V'});
 
 
 // Pool replaced by a two-basin public deck in campus-packs/club-pool.mjs.
 for(const [j,x,z,h] of [[0,-108,-157,53],[1,-135,-177,61],[2,-95,-174,66],[3,-155,-165,50]]){
   const creamTower=mat('apartment panel','#d1d1cf'), towerGlass=mat('apartment glazing','#46535e'), wall=mat('tower weathered','#919592');
   box(x,h/2,z,19,h,15,creamTower);box(x,h+.35,z,19.8,.7,15.8,wall);
   for(let row=0;row<Math.round(h/2.9)-1;row++){
    const y=2.5+row*2.9;
    for(let col=0;col<7;col++){const xx=x+(col-3)*2.44;
     box(xx+1.18,y,z+7.75,.15,2.79,.48,creamTower);
     box(xx,y,z+7.52,1.92,2.10,.043,towerGlass);
     if(col%3===1)box(xx,y-.85,z+7.81,2.09,.12,.67,wall);
    }
    box(x,y-1.01,z+7.68,19.4,.14,.58,creamTower);
   }
 }
 function covered(q1,q2){
   const [x,z]=map(...q1),[xx,zz]=map(...q2),l=Math.hypot(xx-x,zz-z),aY=Math.atan2(xx-x,zz-z);
   box((x+xx)/2,3.08,(z+zz)/2,3.85,.18,l,roof,aY);box((x+xx)/2,2.95,(z+zz)/2,3.55,.11,l,concrete,aY);
   for(let j=0;j<=l;j+=4.1){const t=j/l;{const p=x+(xx-x)*t+Math.cos(aY)*1.67,q=z+(zz-z)*t-Math.sin(aY)*1.67;box(p,1.48,q,.23,2.96,.23,steel);block(p,q,.26,.26);}}
 }
 if(a.highRelief)fitRimbaEastCanopy(a,{roof,concrete,steel});
 else covered([423.5,624],[393,629]);
 if(a.highRelief)rimbaWalk(T,a,{roof,concrete,steel});
 else covered([371,630],[371,700]);
 if(a.highRelief)fitWestShelters(a,{roof,concrete,steel},map);
 else{covered([365,700],[272,701]);covered([252,570],[332,570]);covered([337,573],[337,641]);}
 function canteen(label,px,py,w,d,shade){
   const [x,z]=map(px,py);flat(x,z,w,d,tile,.068);
   box(x,3.65,z,w+.8,.17,d+.65,shade);box(x,3.83,z,w+.9,.18,d+.75,shade);
   for(let j=-w*.5+1;j<=w*.5;j+=4)for(const s of [-1,1]){box(x+j,1.78,z+s*(d*.5-.35),.31,3.56,.31,concrete);block(x+j,z+s*(d*.5-.35),.33,.33);}
   box(x,1.6,z-d*.5+.5,w,3.2,1,brick);block(x,z-d*.5+.5,w,1);
   if(label.startsWith('YUM')){const fascia=mat('canteen green','#3d5141');box(x,3.56,z+d*.5+.36,w+.78,.54,.12,fascia);box(x,3.91,z,w+.82,.24,d+.71,roof);
  for(let i=0;i<6;i++)box(x,4.05+i*.18,z,(w+.85)*(1-i*.149),.19,d*(.98-i*.095),roof);
 }else{
  for(let i=0;i<6;i++)box(x,4.04+i*.25,z,(w+.83)*(1-i*.16),.25,d+.82,roof);
 }
 sign(label,x,3.50,z+d*.5+.43,Math.min(w-1,label.length*.52),.51,{background:'#3d5141',color:'#f8db92'});
   for(let j=-w*.5+2;j<w*.5-1;j+=4){
     box(x+j,1.68,z-d*.5+1.1,2.8,1.6,.26,metal);for(let s=0;s<8;s++)box(x+j,1.04+s*.16,z-d*.5+1.26,2.8,.022,.025,steel);
     box(x+j,.8,z-.9,1.45,.1,.9,plastic);box(x+j,.39,z-.9,.13,.8,.13,steel);
     for(const s of [-1,1]){box(x+j+s*.97,.47,z-.9,.48,.11,.5,shade);box(x+j+s*.97,.22,z-.9,.15,.45,.16,steel);}
     const c=box(x+j+.7,.525,z-.75,.58,.04,.075,paint);c.material=paint;
     const damage=box(x+j+1.1,.16,z+1.5,.51,.15,.52,rust,rng()*3);damage.rotation.x=.72;after.add(damage);
   }
 }
 const campusYum=buildYumYum(T,a,{map});for(let i=0;i<3;i++)rng();
 // Retain the local fig/root datum. Do not project a flat grass rectangle
 // over the sloping southern approach or its crossing footpath.
 if(a.highRelief)flat(-113,10.6,12,13.9,green,.041);
 else flat(...map(394,659),12,16,green,.041);
 // Gate 1: matched campus photos and aerial; entrance remains passable on both sides.
 const gate=gateAssembly(T,a,...map(669,782),buildGate,buildStreet);
 buildMelati(T,a);
 // Court 1 is emitted during the Gate pass; the other four pitches follow.
 installSouthCourts(T,a,map);
 installArenaEastCourts(T,a,map);
 a.scene.userData.campusBusArcade=true;
 // Keep the Gate 6 / Wangsa boarding point on the kerb. The shelter
 // itself sits in the adjacent recess, clear of the footway and drive.
 {
  const [x,z]=map(806,734);
  box(x,2.55,z,4.4,.16,1.38,red);
  box(x,.48,z,3,.13,.45,concrete);block(x,z,3,.45);
  for(const side of [-1,1]){
   box(x+side*1.06,.19,z,.20,.47,.34,concrete);
   box(x+side*1.93,1.225,z-.48,.10,2.54,.11,steel);
   block(x+side*1.93,z-.48,.10,.11);
  }
  sign('LRT WANGSA MAJU',x,2.32,z+.72,3.8,.34,{background:'#41555c'});
 }
 function bus(x,z,yaw=0){
  const begin=[present.children.length,after.children.length];
  const shared=box(x,.71,z,2.4,1.1,8.3,steel);after.add(shared);present.add(box(x,.71,z,2.4,1.1,8.3,steel));
  for(const s of [-1,1])for(const dz of [-2.6,2.8]){const tire=new T.Mesh(new T.CylinderGeometry(.43,.43,.22,12),steel);tire.rotation.z=Math.PI/2;tire.position.set(x+s*1.2,.46,z+dz);after.add(tire);present.add(tire.clone());}
  const add=(px,py,pz,w,h,d,m)=>{after.add(box(px,py,pz,w,h,d,m));present.add(box(px,py,pz,w,h,d,m===rust?cream:m));};
  add(x,1.27,z,2.45,1.24,8.65,board);add(x,2.56,z,2.46,.24,8.64,rust);
  for(const s of [-1,1])for(let j=0;j<6;j++){add(x+s*1.21,2.05,z-3.42+j*1.36,.065,.85,1.21,window);add(x+s*1.23,1.19,z-3.5+j*1.39,.035,.12,1.27,rust);}
  add(x,2.02,z+4.31,2.12,.87,.04,window);add(x,2.05,z-4.31,2.04,.82,.04,window);block(x,z,2.45,8.65,yaw);
  if(yaw){
   const up=new T.Vector3(0,1,0),origin=new T.Vector3(x,0,z);
   [present,after].forEach((host,i)=>{
    for(const item of host.children.slice(begin[i])){
     item.position.sub(origin).applyAxisAngle(up,yaw).add(origin);
     item.rotateOnWorldAxis(up,yaw);
    }
   });
  }
 }
 bus(-81.66,91.4);bus(43.23751,43.58332,1.5465453);
 // Ordinary campus drives are visually smaller than the roadside shuttle.
 if(a.highRelief){
  // Fit the two decorative parked cars, not the road. At the original
  // farther slot one tire straddled the raised kerb while three floated.
  // This small shift clears the kerb; then fit the rigid body to that asphalt.
  campusCompact(T,a,-28.7504,32.132,-.06,{lift:-.079174,roadPose:{pitch:.028676,roll:-.006027}});
  campusCompact(T,a,-13.46,46.5,.055,{lift:-.024});
 }else{
  campusCompact(T,a,-28.55,32,-.06);campusCompact(T,a,-13.46,46.5,.055);
 }
 // Elevated railway, a horizon landmark, not a walkable track.
 const track=new T.Group();track.rotation.y=.74;track.position.set(-288,0,-81);scene.add(track);
 const tb=(x,y,z,w,h,d,m)=>track.add(box(x,y,z,w,h,d,m));
 tb(0,11,0,6.4,1.44,242,concrete);for(const s of [-1,1])tb(s*2.55,11.86,0,.36,.78,242,concrete);
 const pierProfile=new T.Shape();
 pierProfile.moveTo(-1.03,.05);pierProfile.lineTo(1.03,.05);pierProfile.lineTo(1.03,8.53);
 pierProfile.lineTo(2.06,9.87);pierProfile.lineTo(2.06,10.29);pierProfile.lineTo(-2.06,10.29);
 pierProfile.lineTo(-2.06,9.87);pierProfile.lineTo(-1.03,8.53);pierProfile.closePath();
 const pier=new T.ExtrudeGeometry(pierProfile,{depth:2.08,bevelEnabled:false,steps:1});
 const pierMat=new T.MeshStandardMaterial({name:'Viaduct poured concrete',color:'#a9aaa0',roughness:.93});
 for(let i=-112;i<=112;i+=19){
  const o=new T.Mesh(pier,pierMat);o.position.z=i-1.04;o.castShadow=o.receiveShadow=true;track.add(o);
  tb(0,10.29,i,3.44,.17,2.63,steel);
 }
 const screen=new T.MeshStandardMaterial({color:'#888f90',roughness:.8});
 for(let i=-64;i<=32;i+=3.2){
  tb(-2.58,13.01,i,.09,1.42,.06,steel);
  for(let j=0;j<5;j++)tb(-2.57,12.43+j*.24,i+1.6,.041,.224,3.17,screen);
 }
 function train(group,m){const t=new T.Group();t.position.copy(track.position);t.rotation.copy(track.rotation);group.add(t);const body=new T.Group();t.add(body);for(let n=-1;n<=1;n++){body.add(box(0,13,9*n,3.1,2.13,8.8,m));for(const s of [-1,1])for(let j=-3;j<=3;j++)body.add(box(s*1.565,13.33,9*n+j*1.08,.035,.75,.85,window));}return body;}
 const activeTrain=train(present,cream);train(after,rust);
 // Register the lamp on the south verge, not inside the basketball floor.
 const courtLamp=[608,a.highRelief===true?826:815];
 if(a.highRelief===true)block(...map(...courtLamp),.09,.09);
 const lamps=[];for(const [px,py] of [[512,858],courtLamp,[673,736],[635,567],[543,544],[430,541],[308,609],[806,748],[917,713],[947,755],[1315,461]]){const [x,z]=map(px,py);box(x,2.62,z,.09,5.3,.09,steel);box(x+.45,5.18,z,.96,.11,.27,steel);box(x+.62,5.13,z,.45,.035,.23,cream);lamps.push([x,z]);}
 for(const [px,py] of [[-120,50],[1026,-80]]){const [x,z]=map(px,py);const h=new T.Mesh(new T.SphereGeometry(1,20,12),moss);h.scale.set(32+rng()*27,13+rng()*21,29+rng()*18);h.position.set(x,-4,z);scene.add(h);}
 return {teaching,zones:[...teaching.zones,...campusYum.zones,...heritage.zones],tick(t){campusYum.tick(t);activeTrain.position.z=85-Math.abs(t*9%340-170);},
   trainSound(out){const u=activeTrain.position.z;out[0]=track.position.x+Math.sin(track.rotation.y)*u;out[1]=track.position.z+Math.cos(track.rotation.y)*u;return out;}
 };
}
