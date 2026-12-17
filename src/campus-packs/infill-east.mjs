import {studioBase,studioGround,installStudioFloor} from './se-studios.mjs';
import {cafeLevel,scTutorial} from './sc-tutorial.mjs';
import {facultyLanding,galleryLanding,SA_LIFT} from './east-terraces.mjs';
import {installEastWalks} from './east-walks.mjs';
import {faculty} from './infill-faculty.mjs';
import {makingWorkshop} from './infill-making.mjs';
import {installLinks,lectureArc,roofSolar} from './infill-links.mjs';
/**
 * East Campus: asymmetric SA–SG arcs, Casuarina, the SE/SF louvre elevation
 * and an interpretation of SE004. Shell/cafe/gallery proportions are based on
 * the campus diagram plus public DSA and School of Architecture photographs.
 * Paths are gameplay approximations. See INFILL-REFERENCES.md for confidence.
 */
const wall='#e5dfd5',cool='#8f8f97',soffit='#cfcdc4',steel='#454d50',dark='#283a41',rim='#b3b9bb',warm='#9d6651';
export const EAST_LAYOUT=[
 // ID, diagram centre, front rotation Y, total width, depth, own ground storey
 ['SA',1614.4,602.2,-.144,26.7,10.7,'passage'],
 ['SB',1521.7,575.4,-Math.PI/2,34.6,13.5,'closed'],
 ['SC',1563.1,482.15,0,35.8,10.25,'cafe'],
 ['SD',1678.5,469.2,.151,32.7,10.4,'closed'],
 ['SE',1711.7,507.9,.151,32.8,10.4,'gallery'],
 ['SF',1760.8,548.7,-.069,12.15,12.2,'closed'],
 ['SG',1711,602,.58,28.2,10.9,'arc']
];
const trim=(x,y)=>[x,y].map(n=>+n.toFixed(5));
export function eastLocation(code,u,z,map){
 const [,px,py,yaw]=EAST_LAYOUT.find(([name])=>name===code);
 const [x,k]=map(px,py);
 return trim(x+u*Math.cos(yaw)+z*Math.sin(yaw),k-u*Math.sin(yaw)+z*Math.cos(yaw));
}
function shadeWindow(b,x,y,z,side,w=1.62,full=true){
 const s=side; b.pane(x,y,z+s*.036,w,1.52,.084,dark);
 b.put(x,y,z+s*.094,.05,1.49,.045,rim);b.put(x,y-.773,z+s*.105,w+.16,.088,.24,soffit);
 const louvers=full?6:3;
 for(let k=0;k<louvers;k++)b.put(x,y+.91-k*(full?.113:.209),z+s*(.26+k*.018),w+.34,full?.054:.084,.205,rim,0,-s*.22);
 for(const dx of [-.5,.5])b.put(x+dx*(w+.16),y+.65,z+s*.32,.047,.76,.043,steel);
}
function withSlabSupport(b,a,id,yaw,priority=12){
 const gradeAnchor=b.point(0,0);
 return {...b,slab(u,v,w,d,hex,top){
  b.slab(u,v,w,d,hex,top);
  const [x,z]=b.point(u,v);
  // Match the inset finish built by this slab; leave its exposed outer
  // edge and every approach on the existing ground, not an extra ramp.
  a.support({id,x,z,w:w-.02,d:d-.02,y:top+.01,priority,gradeAnchor,yaw});
 }};
}
function commonWing(b,w,d,{code,type},lite,vertical=false,studios=false){
 const half=d/2,end=w/2,login=type==='gallery';
 b.slab(0,0,w+.5,d+1.05,'#b3aea2',.095);
 if(!login)b.wall(0,1.79,0,w,3.58,d,cool);
 else{

  b.put(.0,3.45,0,4.29,.13,d,soffit);
  for(const s of [-1,1]){
   for(const k of [-1,1])b.put(s*2.128,.28,k*3.38,.16,.36,3.64,steel);
   b.put(0,3.328,s*2,.39,.065,1.68,'#efe7c5');
  }
 }
 if(studios)studioBase(b,w,d);
 else{
  b.put(0,3.64,0,w+.28,.27,d+.36,'#a6a8a8');
  b.put(0,5.84,0,w,4.19,d,wall);
 }
 const span=Math.max(2,Math.round((end-2.8)/2.87));
 for(const s of [-1,1]){
  for(const side of [-1,1]){
   for(let j=0;j<span;j++){
    const x=side*(2.98+(j+.5)*(end-3.2)/span);
    if(studios&&j<3)continue; // upper teaching bays have real louvred openings
    shadeWindow(b,x,5.16,s*half,s,Math.min((end-3.28)/span-.48,1.7),!lite&&s>0);
    if(type==='gallery')continue;
    shadeWindow(b,x,1.73,s*half,s,Math.min((end-3.28)/span-.51,1.66),!lite&&s>0);
    if((j%2===0&&s===-1)||code==='SF'&&s===1){
     b.put(x,.68,s*(half+.35),1.05,.62,.54,'#cbc9c0');
     b.pane(x,.68,s*(half+.63),.53,.51,.033,'#666a6d');
     for(const u of [-.36,.36])b.put(x+u,.33,s*(half+.28),.036,.06,.64,steel);
    }
   }
  }
  b.put(0,7.99,s*(half*.5+.44),w+.86,.16,half+1.06,'#c4c2bd',0,.082*s);
  b.put(0,7.735,s*(half+.94),w+.86,.18,.069,rim);
  for(let i=-end+.35,k=0;i<end;i+=3.14,k++){
   b.put(i,7.57,s*(half+.54),.16,.36,1.14,soffit,0,.084*s);
   if((k+1)%3===0)b.put(i+.62,7.787,s*(half+.47),1.04,.058,.94,warm,0,.08*s);
  }
 }
 for(const side of [-1,1]){
  b.put(side*(end+.08),3.69,0,.21,.29,d+.45,soffit);
  for(const z of [-half+.18,half-.18])b.put(side*(end+.035),3.96,z,.17,7.92,.25,'#d3d1c9');
  for(const z of [-half*.52,0,half*.52])b.pane(side*(end+.037),5.12,z,.091,1.36,1.36);
 }
 b.put(0,3.46,half+.22,6.48,.27,.58,soffit);
 if(login){
  // The compatible flat build retains the original non-playable landing.
  if(!vertical)b.put(.83,3.59,half+1.04,6.3,.25,2.28,soffit);
  if(!studios){
   b.pane(.22,5.02,half+.075,4.15,2.63,.13,'#2f434b');
   for(const x of [-1.85,-.75,.18,1.15,2.25])b.put(x,5.02,half+.164,.061,2.65,.08,steel);
  }
  b.put(.3,6.69,half+.91,5.76,.13,2.05,steel,0,.09);
  if(!vertical){
  for(const y of [3.93,4.23,4.53,4.82])b.put(.66,y,half+2.11,5.95,.044,.044,rim);
  for(const x of [-2.24,-.98,.28,1.54,2.88,3.59])b.put(x,4.21,half+2.11,.052,1.18,.057,rim);
  const n=19,from=8.39,run=4.93,slope=3.6/n;
  for(let j=0;j<n;j++){
   b.put(from-(j+.5)*run/n,.09+(j+.46)*slope,half+1.23,run/n+.009,slope+.012,1.45,soffit);
  }
  b.put(from-run/2,1.735,half+1.23,Math.hypot(run,3.6),.19,1.47,soffit,0,0,-.63);
  b.block(from-run/2,half+1.23,run+.1,1.53,0);
  for(const z of [half+.57,half+1.89]){
   for(let k=0;k<=5;k++){
    const x=from-run*k/5,y=.09+3.6*k/5;
    b.put(x,y+.51,z,.049,1.09,.049,steel);
   }
   for(const dy of [.53,1.06])b.beam([from,.09+dy,z],[from-run,3.69+dy,z],.041,steel);
  }
  }
  b.word('SE    /    STUDIO',-.34,3.072,half+.53,3.52,.55,'#2b4149','#f0ede2');
  b.put(-.34,3.072,half+.486,3.59,.60,.069,steel);
 }else{
  b.put(0,1.47,half+.072,3.1,2.94,.138,steel);
  b.pane(0,1.48,half+.163,2.86,2.64,.052);
  b.put(0,1.48,half+.213,.062,2.71,.059,rim);
  b.put(0,3.16,half+.9,4.23,.14,1.9,steel,0,.087);
  b.word(code==='SB'?'CPSR   /   SB':'BLOCK   '+code,0,2.77,half+.215,2.74,.48);
 }
}
function casuarina(b,lite,room=false){
 const pale='#ede9dc',porcelain='#c6c8c3',mocha='#745949',tile='#d1c9be';
 b.slab(0,0,36.1,11.01,tile,.089);
 // Blue-grey floor grout; walk lane through the centre to the serving counter.
 for(let u=-17;u<=17;u+=1.1)b.put(u,.102,0,.015,.003,10.81,'#a3a3a2');
 for(let v=-5;v<5;v+=1.1)b.put(0,.102,v,35.95,.003,.014,'#9e9993');
 b.wall(0,1.924,-4.44,35.8,3.86,.212,'#898987');
 b.put(0,4.08,0,36.36,.26,11.4,porcelain);
 // Leave the western two bays open for an illustrative classroom only on V7.
 if(room)b.put(4.53,5.852,-.69,26.66,3.42,8.26,'#ded8c4');
 else b.put(0,5.852,-.69,35.72,3.42,8.26,'#ded8c4');
 b.put(0,8.36,-.6,35.76,1.82,8.22,'#b0a796');
 for(const s of [-1,1]){
  b.put(0,8.9,s*2.9,37.18,.14,6.73,'#9d9da1',0,.117*s);
  b.put(0,8.44,s*6.14,37.13,.42,.095,'#736d61');
  b.put(0,7.65,s*4.84,36.46,.24,.84,'#a6947b');
  b.put(0,4.56,s*5.34,35.87,1.085,.19,'#8f8172');
  b.put(0,5.15,s*5.34,35.95,.136,.31,wall);
  for(let x=-17.6;x<=17.7;x+=4.4){
   if(s<0||Math.abs(x)>.1){
   b.wall(x,2.035,s*4.41,.415,4.09,.42,'#bbb6a7');
   b.put(x,6.19,s*5.23,.43,4.83,.53,pale);
   b.put(x,2.24,s*4.41,.44,.091,.446,'#ae7246');
   b.put(x,.27,s*4.41,.446,.36,.454,'#868480');
   }
   if(x<17){
    if(!room||x> -9){
     b.pane(x+2.2,6.15,s>0?3.474:-4.865,3.82,1.89,.135,'#564e44');
     b.put(x+2.2,6.15,s>0?3.56:-4.95,.12,1.94,.072,mocha);
    }
    b.put(x+2.2,3.71,s*3.33,4.4,.25,.37,porcelain);
   }
  }
 }
 for(let x=-17.6;x<=17.7;x+=4.4){
  b.put(x,3.746,0,.32,.52,10.78,pale);
  if(x<17.5){
   for(const z of [2.7,-1.12]){
    b.put(x+2.22,3.925,z,2.32,.07,.31,'#faf6e4');
    b.put(x+2.22,3.631,z,.046,.46,.046,'#cdcabe');
    b.cylinder(x+2.22,3.39,z,.23,.16,.23,'#d5d2ca');
    for(const r of [0,2.0944,4.1888])b.put(x+2.22+Math.cos(r)*.42,3.374,z-Math.sin(r)*.42,.88,.044,.13,'#c8c4b9',r,0,.042);
   }
  }
 }
 // DSA's SC photos show long laminate tables, separate blue shell chairs,
 // pale counter reveals, a dark worktop and a glass-fronted convenience bay.
 // The three named stalls are historical lettering cues, not today's menu.
 const menus=['CONVENIENCE STORE','CASUARINA CAFÉ','MASAKAN MALAYSIA','CHICKEN RICE & NOODLES','MIXED RICE','','',''];
 const white='#f3f0e4',frame='#354449',cash='#242b2c';
 for(let i=0;i<8;i++){
  const x=(i-3.5)*4.4;
  b.wall(x,1.727,-4.128,4.362,3.454,1.116,white);
  b.put(x,1.886,-3.54,4.084,1.676,.078,'#adb7b0');
  b.put(x,2.668,-3.499,3.945,.045,.162,'#fffbe3');
  b.put(x,3.025,-3.51,4.377,.613,.178,white);
  if(menus[i])b.word(menus[i],x,3.023,-3.412,4.131,.463,white,'#333536');
  for(const side of [-1,1])b.put(x+side*2.114,1.503,-3.37,.177,2.891,.528,white);
  b.block(x,-3.22,4.28,.5);
  if(i===0){
   for(let j=0;j<4;j++){
    const u=x-1.48+j*.987;
    b.put(u,1.371,-3.372,.933,2.449,.285,'#46585b');
    b.put(u,2.536,-3.198,.875,.136,.073,'#fbf1b8');
    for(let k=0;k<4;k++){
     const y=.45+k*.48;
     b.put(u,y,-3.188,.931,.049,.167,'#d5cfb8');
     for(let m=0;m<4;m++){
      const h=.227+.112*((m+j+k)%2);
      b.put(u+(m-1.5)*.201,y+.025+h/2,-3.145,.165,h,.119,
       ['#c9984c','#b35244','#7a975b','#5598a4','#efd5af'][(m+j*3+k)%5]);
     }
    }
   }
   b.put(x,2.779,-3.314,3.975,.049,.331,white);
  }else if(i===1){
   b.put(x,1.68,-3.312,3.98,3.122,.554,white);
   b.put(x,1.998,-3.007,2.43,1.381,.097,'#305e45');
   b.word('Casuarina Café',x,1.836,-2.946,2.318,.476,'#305e45','#f5d874');
   for(let j=0;j<4;j++)b.put(x,2.098+j*.121,-2.938,.78-.147*j,.086,.04,white,0,0,.114);
  }else{
   b.put(x,.604,-3.356,4.078,.943,.611,'#ebe5d9');
   b.put(x,1.113,-3.309,4.167,.078,.759,cash);
   b.put(x,.796,-2.982,3.924,.034,.126,'#9d998b');
   for(let j=0;j<3;j++){
    const u=x-.962+j*.904;
    b.put(u,1.213,-3.285,.767,.118,.373,'#999f9c');
    b.put(u,1.27,-3.285,.709,.02,.307,'#a1a6a3');
    if(!lite)b.put(u,1.293,-3.285,.584,.021,.202,['#d4bc84','#b97e56','#789a5b'][(i+j)%3]);
   }
   if(i%2===0)b.word('',x+.73,2.01,-3.479,1.416,.524,white,frame,0,'stall');
   // Small yellow notices are illustrations, not price lists.
   b.put(x-1.853,1.949,-3.191,.374,.701,.037,'#e1b945');
   for(let m=0;m<5;m++)b.put(x-1.85,2.156-.101*m,-3.168,.275,.016,.013,'#966044');
  }
 }
 for(const [i,x] of [-15.35,-12.52,-9.44,-6.15,-3.17,3.17,6.15,9.44,12.52,15.35].entries()){
  for(const z of [-.87,2.37]){
   const ink=i<3?'#df9e48':i<6?'#bc6470':i<8?'#d58547':'#a95060';
   b.put(x,.886,z,.872,.07,1.956,ink);
   b.put(x,.829,z,.826,.054,1.818,'#423c35');
   for(const sign of [-1,1])for(const off of [-.742,.742])b.put(x+sign*.333,.471,z+off,.046,.722,.046,cash);
   for(const side of [-1,1])for(const k of [-1,1]){
    const xx=x+.736*side,zz=z+k*.461;
    const blue=(i+k+side)%3?'#2c5586':'#285f99';
    b.put(xx,.527,zz,.411,.06,.458,blue);
    b.put(xx+side*.188,.644,zz,.051,.244,.366,blue,0,0,-side*.095);
    b.put(xx+side*.206,.804,zz,.056,.187,.446,blue,0,0,-side*.142);
    b.put(xx+side*.219,.907,zz,.057,.043,.372,blue,0,0,-side*.141);
    for(const kx of [-1,1])for(const kz of [-1,1]){
     b.put(xx+kx*.157,.298,zz+kz*.157,.026,.410,.026,cash,0,kz*.049,-kx*.088);
    }
    if(!lite)for(let slit=-1;slit<=1;slit++)
     b.put(xx+side*.219,.621,zz+slit*.06,.007,.133,.015,'#203e64',0,0,-side*.095);
   }
   // Keep the same physical footprint as the pre-terrace seating. The
   // existing through-aisles and deliberate blocked probes stay in place.
   b.block(x,z,2.17,2.01);
  }
 }
 for(const x of [-12.52,3.17,6.15]){
  b.cylinder(x-.21,1.028,2.27,.106,.209,.106,'#e4decf');
  b.cylinder(x-.21,1.136,2.27,.111,.013,.111,steel);
 }
 b.word('CASUARINA   /   SC',0,4.528,5.454,7.86,.836,'#345e48','#fff3c9');
}
function modelGallery(b,lite){
 const paper='#fffbef',birch='#bf9960',graphite='#384349',ivory='#e6e0cf',v=.18;
 b.slab(-9.20,0,14.06,10.18,'#c9bfae',.109);
 // Enter from the central corridor through the full-width door between jambs.
 for(const s of [-1,1]){
  b.wall(-2.265,1.762,s*3.38,v,3.54,3.64,ivory);
  b.wall(-9.294,.674,s*5.07,14.121,1.216,.177,'#9b9b9d');
  b.put(-9.294,3.219,s*5.068,14.12,.49,.202,ivory);
  for(let j=0;j<=7;j++){
   const u=-16.21+j*1.979;
   b.put(u,2.168,s*5.071,.096,1.838,.224,graphite);
   if(j<7){
    // Clear muntin-framed apertures preserve real view parallax.
    b.put(u+.99,2.626,s*5.071,1.97,.076,.179,graphite);
    b.put(u+.99,1.298,s*5.071,1.97,.086,.209,ivory);
   }
  }
  
 }
 b.wall(-16.279,1.784,0,.213,3.58,10.34,ivory);
 b.put(-2.265,3.245,0,.257,.556,3.162,wall);
 // End-of-aisle pin-up and a physical open pavilion model, not flat wallpaper.
 b.word('',-16.141,1.85,0,3.738,2.252,'#e9e7de',graphite,Math.PI/2,'crit');
 b.wall(-15.512,.518,0,.702,.818,3.36,'#93846d');
 b.put(-15.512,.975,0,.831,.08,3.513,'#f3eee1');
 for(let j=-4;j<=4;j++){
  const z=j*.328,y=1.066+.079*Math.cos(j*1.13);
  b.put(-15.503,1.069,z,.521,.078,.287,ivory);
  for(const side of [-1,1])b.put(-15.491+side*.213,y+.169,z,.018,.369,.016,birch);
  b.put(-15.505,y+.371,z,.605,.026,.317,j%2?birch:ivory,0,0,.067+.157*Math.sin(j));
 }
 for(let x=-15.93;x<-2.47;x+=1.17)b.put(x,.117,0,.012,.004,9.878,'#aca89b');
 for(let z=-4.431;z<4.898;z+=1.13)b.put(-9.212,.117,z,13.807,.004,.011,'#aba397');
 for(const z of [-1.18,1.18]){
  b.put(-9.18,3.267,z,13.701,.047,.084,graphite);
  for(let i=0;i<6;i++){
   b.cylinder(-3.87-i*2.14,3.198,z,.123,.152,.123,rim);
   b.cylinder(-3.87-i*2.14,3.113,z,.09,.029,.09,'#fff4d9');
  }
 }
 b.put(-9.329,3.279,0,.902,.09,.852,'#f6f3e7');
 for(let j=-3;j<=3;j++)b.put(-9.324+j*.081,3.218,0,.041,.033,.638,rim);
 b.put(-2.136,2.824,0,.089,.461,2.3,graphite);
 b.word('SE004   GALLERY',-2.078,2.836,0,2.206,.42,graphite,paper,Math.PI/2);
 b.put(-9.24,3.452,0,13.77,.21,10.05,ivory);
 for(const x of [-4.35,-8.66,-12.854]){
  for(const z of [-3.55,0,3.55]){
   b.cylinder(x,3.312,z,.28,.075,.28,'#fffce2');
   b.cylinder(x,3.351,z,.312,.095,.312,rim);
  }
 }
 // Freestanding pin-up panels on wheels + trestles and physical study models.
 for(const s of [-1,1])for(const [i,x] of [-5.43,-9.34,-13.22].entries()){
  const z=s*1.742,k=s*3.76;
  b.put(x,1.421,z,2.67,1.91,.101,'#bcbcb4');
  for(const p of [-1,1]){
   b.word('',x,1.421,z+p*.058,2.542,1.736,'#eee9dc',graphite,p===1?0:Math.PI,'crit');
   b.put(x+p*1.334,1.315,z,.068,2.261,.138,rim);
   b.put(x+p*1.334,.216,z,.113,.101,.749,rim);
   for(const f of [-.28,.28])b.cylinder(x+p*1.334,.154,z+f,.136,.092,.136,steel);
  }
  b.block(x,z,2.75,.69);
  b.put(x,.878,k,2.421,.077,1.047,paper);
  for(const p of [-.96,.96])for(const f of [-.435,.435])b.beam([x+p,.144,k+f],[x+p,.834,k-f],.048,graphite);
  b.block(x,k,2.4,1.05);
  b.put(x,.948,k,1.48,.066,.73,i%2?birch:ivory);
  for(let j=0;j<5;j++){
   const h=.12+.094*((j+2*i)%4),xx=x+(j-2)*.247;
   b.put(xx,1.0+h*.5,k,.19,h,.26,ivory);
   if(!lite)b.put(xx,1.04+h,k,.235,.033,.299,birch);
  }
 }
}
export function addEast(kit,a,map,zones,T){
 const vertical=!!(a.highRelief&&a.support&&T);
 let seFront;
 for(const [code,px,py,yaw,w,d,type] of EAST_LAYOUT){
  const b=kit.local(px,py,yaw);
  const studios=type==='gallery'&&vertical&&!!a.seStudios;
  if(type==='arc'){lectureArc(kit,zones,map);continue;}
  const mainFloor=vertical&&(type==='cafe'||type==='gallery')?
    withSlabSupport(b,a,type==='cafe'?'east-sc-floor':'east-se-breezeway-floor',yaw):b;
  if(type==='cafe'&&vertical&&a.scTutorial){
   casuarina(cafeLevel(mainFloor,a),a.lite,true);
   scTutorial(T,b,a);
  }else if(type==='cafe')casuarina(mainFloor,a.lite);
  else if(code==='SA'){
   faculty(vertical?kit.local(px,py,yaw,SA_LIFT):b,a.lite,vertical);
   if(vertical)facultyLanding(b,a);
  }else{
   commonWing(mainFloor,w,d,{code,type},a.lite,vertical,studios);
   if(vertical&&type==='gallery')galleryLanding(b,a,studios);
  }
  if(['SC','SB','SD'].includes(code))roofSolar(b,code,w,code==='SC'?8.9:7.99);
  if(type==='gallery'){
   if(vertical)seFront=[b,(d+1.05)/2];
   const lower=studios?studioGround(b,a):b;
   modelGallery(vertical?withSlabSupport(lower,a,'east-se004-floor',yaw,13):lower,a.lite);
   makingWorkshop(vertical?withSlabSupport(lower,a,'east-se006-floor',yaw,13):lower);
   if(studios)installStudioFloor(T,b,a);
   const cv=[[2.35,-4.84],[15.93,-4.84],[2.35,4.84],[15.93,4.84]].map(v=>b.point(...v));
   const xx=cv.map(p=>p[0]),zz=cv.map(p=>p[1]);
   zones.push({id:'east-se006',displayName:'Model Making  ·  SE006',status:'photo-interior',bounds:[Math.min(...xx),Math.min(...zz),Math.max(...xx),Math.max(...zz)]});
  }
  const fg=code==='SE'||code==='SC',ext=code==='SF'||code==='SA';
  const displayName=({SA:'FAFB  ·  Block SA',SB:'CPSR  ·  Block SB',SC:'Casuarina Café  ·  SC',SE:'Architecture Gallery  ·  SE004'})[code]||'Block '+code;
  const corners=type==='gallery'?[b.point(-15.9,-4.8),b.point(-2.35,4.8),b.point(-15.9,4.8),b.point(-2.35,-4.8)]:
   [[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,z])=>b.point(u*(w/2+.95),z>0&&code==='SA'?11.41:z*(d/2+1.28)));
  const xx=corners.map(c=>c[0]),zz=corners.map(c=>c[1]);
  zones.push({id:'east-'+code.toLowerCase(),status:fg?'photo-interior':ext?'photo-exterior':'map-only',displayName,bounds:[Math.min(...xx),Math.min(...zz),Math.max(...xx),Math.max(...zz)]});
 }
 if(vertical)installEastWalks(T,kit,a,map,seFront);else installLinks(kit);
}

