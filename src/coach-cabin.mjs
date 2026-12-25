import {addCoachDetails} from './coach-details.mjs';
import {coachDoorZ,coachDoorHalfWidth} from './coach-layout.mjs';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
// Touring-coach motifs fitted to the existing 7.72m shuttle envelope.
const rows=[-2.67,-1.70,-.73,.24,1.21];
export const coachRider=Object.freeze({x:-.43,y:1.98,z:-2.50});
export const coachFrontRider=Object.freeze({x:.43,y:1.93,z:1.40});
export const coachCabinLayout=Object.freeze({rows:Object.freeze(rows),seatCount:20,aisleWidth:.43});
// Seats are local to the coach, not the ground or the walking NPC routes.
export const coachPassengerSeats=Object.freeze([
 {x:.43,z:rows[0],look:-.56},{x:.81,z:rows[1],look:-.22},{x:-.81,z:rows[2],look:.32},
 {x:.43,z:rows[3],look:-.36},{x:-.43,z:rows[4],look:.18},{x:.81,z:rows[4],look:-.28}
].map(Object.freeze));
// Procedural fabric, vinyl, rubber and local indirect illumination. Coordinates
// stay in bus space as the vehicle moves, so weave never swims over upholstery.
// Only these two material programs change; no expensive campus-wide new lights.
export function coachSurfaceMaterial(T,kind){
 const seat=kind==='seat',material=new T.MeshStandardMaterial({vertexColors:true,roughness:seat?.88:.77,metalness:.025});
 material.name='Coach '+kind+' / woven texture + local bounce';
 material.customProgramCacheKey=()=> 'coach-local-surface-v3-'+kind;
 material.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 vCoachLocal;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvCoachLocal=position;');
  shader.fragmentShader='varying vec3 vCoachLocal;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 cp=vCoachLocal;
    float cu=(cp.x+cp.z*.31), cv=(cp.y+cp.z*.47);
    float aa=1.0-smoothstep(.008,.025,max(fwidth(cu),fwidth(cv)));
    float coachWeave=sin(cu*490.0)*sin(cv*520.0)*aa;
    float cool=smoothstep(.008,.065,diffuseColor.b-diffuseColor.r);
    float pattern=sin(cu*74.0+sin(cv*35.0)*.8)*sin(cv*86.0);
    float grain=fract(sin(dot(floor(cp.xz*145.0),vec2(12.9898,78.233)))*43758.5453)-.5;
    ${seat?'diffuseColor.rgb*=1.0+.13*coachWeave+.16*pattern*cool;':'diffuseColor.rgb*=1.0+.10*coachWeave*cool+.09*grain*(1.0-smoothstep(.67,.80,cp.y));'}
    // Roof blocks direct skylight; localized racks and seat bases occlude the
    // interior. Window pillars cast repeating, soft bands onto the trim.
    float rowD=abs(mod(cp.z+2.67+.485,.97)-.485);
    float underSeat=(1.0-smoothstep(.12,.36,rowD))*smoothstep(.25,.62,abs(cp.x))*(1.0-smoothstep(.72,1.18,cp.y));
    float rackShade=smoothstep(1.88,2.28,cp.y)*smoothstep(.42,.88,abs(cp.x));
    float windowD=abs(mod(cp.z+2.38+.59,1.18)-.59);
    float windowBeam=smoothstep(.14,.34,windowD)*smoothstep(.21,.89,abs(cp.x))*smoothstep(.78,1.43,cp.y)*(1.0-smoothstep(2.20,2.47,cp.y));
    float coachOcclusion=clamp(1.0-.56*underSeat-.34*rackShade-.16*(1.0-smoothstep(.68,1.45,cp.y)),.22,1.0);
    float coachLamp=exp(-3.2*abs(abs(cp.x)-.48))*exp(-1.8*abs(cp.y-2.36));
    float readingPool=exp(-8.0*rowD)*exp(-4.0*abs(abs(cp.x)-.73))*exp(-1.85*abs(cp.y-1.48));
    float coachBounce=.060+.30*coachLamp+.12*readingPool;`
   ).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    totalEmissiveRadiance += diffuseColor.rgb*(vec3(1.0,.81,.55)*coachBounce+vec3(.43,.64,1.0)*(.07*windowBeam))*coachOcclusion;
   `).replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
    // Coupled with actual cast/receive shadows from the roof and furnishings.
    // Do not let the outdoor hemisphere light illuminate a covered cabin as
    // if its roof was missing; retain softer window-side reflected daylight.
    reflectedLight.directDiffuse *= (.29+.43*windowBeam)*coachOcclusion;
    reflectedLight.indirectDiffuse *= (.54+.28*windowBeam+.15*coachLamp)*coachOcclusion;
    reflectedLight.directSpecular *= .35+.45*windowBeam;
    reflectedLight.indirectSpecular *= .55*coachOcclusion;
   `);
 };
 return material;
}
export function buildCoachCabin(T,cabin,batch,resources,lite){
 cabin.userData={...coachCabinLayout,passengerSeats:coachPassengerSeats};
 const cream=0xd9d8ce,blue=0x274f70,navy=0x202c3f,cloth=0x3f6384,silver=0xb9bec0,black=0x303941;
 const shape=new T.Shape();shape.moveTo(-.37,-.37);shape.lineTo(.37,-.37);shape.lineTo(.37,.37);shape.lineTo(-.37,.37);shape.closePath();
 const soft=new T.ExtrudeGeometry(shape,{depth:.74,bevelEnabled:true,bevelSize:.13,bevelThickness:.13,bevelSegments:lite?1:3,steps:1,curveSegments:1});soft.translate(0,0,-.37);soft.computeVertexNormals();
 const padded=new RoundedBoxGeometry(1,1,1,lite?2:3,.24);
 const cylinder=new T.CylinderGeometry(.5,.5,1,lite?8:16),wheel=new T.TorusGeometry(.5,.065,lite?6:10,lite?16:28),m=new T.Matrix4(),q=new T.Quaternion(),v=new T.Vector3(),s=new T.Vector3();
 const solid=(add,g,color,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>{q.setFromEuler(new T.Euler(rx,ry,rz));m.compose(v.set(x,y,z),q,s.set(w,h,d));add(g,color,m);};
 const glowMat=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}),cabinMat=coachSurfaceMaterial(T,'trim'),seatMat=coachSurfaceMaterial(T,'seat');resources.push(glowMat,cabinMat,seatMat);
 function part(name,fn,mat=cabinMat){const o=batch(cabin,name,fn,true);o.material=mat;o.castShadow=mat!==glowMat;o.receiveShadow=mat!==glowMat;return o;}
 part('Shuttle / cabin trim and racks',(b,f,a)=>{
  const sb=(x,y,z,w,h,d,c,rx=0,rz=0)=>solid(a,soft,c,x,y,z,w,h,d,rx,0,rz);
  b(0,.55,-.04,2.06,.12,7.08,0x454a50);b(0,.621,-.15,.54,.014,6.83,0x505b63);
  for(const side of [-1,1])b(side*.236,.632,-.16,.013,.006,6.79,0xa8b4be);
  for(let i=0;i<26;i++)b(0,.631,-3.33+i*.245,.515,.003,.011,0x414b53);
  for(const side of [-1,1]){
   b(side*.66,.641,-.71,.82,.08,5.62,0x64696d);b(side*.255,.686,-.71,.022,.025,5.62,silver);
   // Wheel humps leave a real clearance behind the visible outer tyre shoulders.
   for(const [a,c] of [[-3.60,-2.49],[-1.55,1.55],...(side>0?[[2.49,coachDoorZ-coachDoorHalfWidth],[coachDoorZ+coachDoorHalfWidth,3.48]]:[[2.49,3.48]])])if(c-a>.01)b(side*1.083,.94,(a+c)/2,.086,.64,c-a,0xc1c5c1);
   for(const axle of [-2.02,2.02]){b(side*1.083,1.085,axle,.086,.35,.94,0xc1c5c1);b(side*.89,.85,axle,.28,.20,.87,0x41484f);}
   b(side*1.034,1.26,-.06,.13,.09,7.08,navy);
   b(side*1.08,2.43,-.18,.09,.20,6.78,cream);b(side*1.057,2.34,-.18,.06,.039,6.78,0x676e70);
   // Open luggage shelf, sculpted front edge, passenger service modules.
   sb(side*.78,2.263,-.32,.55,.088,6.38,cream,0,side*.035);
   sb(side*.496,2.313,-.32,.11,.24,6.38,0xbfc6c4,0,side*.18);
   b(side*.78,2.302,-.32,.40,.018,6.12,0x4b585f);b(side*.496,2.390,-.32,.06,.023,6.35,silver);
   for(const z of rows){
    sb(side*.73,2.203,z,.41,.066,.34,0x7f898f,0,side*.10);
    for(const x of [side*.64,side*.84]){
     
     solid(a,cylinder,cream,x,2.16,z+.108,.057,.027,.057);
    }
    b(side*.74,2.168,z-.102,.15,.016,.055,0x404a4f);for(let j=0;j<5;j++)b(side*.74-.06+j*.03,2.155,z-.102,.009,.009,.039,0x7c888b);
   }
   // Window gaps show the moving world. Gathered pleated blue curtains sit behind pillars.
   for(const z of [-3.48,-2.38,-1.20,0,1.18,2.36,3.48]){
    if(z===3.48){sb(side*1.005,1.83,3.30,.075,1.12,.064,navy);continue;}
    sb(side*1.065,1.83,z,.104,1.16,.086,cream);
    for(let j=0;j<(lite?5:9);j++){const n=lite?5:9,zz=z+.06+j*(.18/(n-1));const xx=side*(1.01+.018*Math.cos(j*Math.PI));
     sb(xx,1.84,zz,.048,.98-.07*Math.sin(j/n*Math.PI),.040,j%2?0x2f648f:0x17446d);}
    sb(side*.98,1.72,z+.15,.075,.077,.215,0xaeb9bd);
   }
   b(side*1.028,1.251,-.05,.07,.034,6.96,silver);
  }
  b(0,2.566,-.18,1.06,.11,6.88,cream);
  for(const side of [-1,1]){sb(side*.713,2.514,-.18,.58,.13,6.80,0xc9ccc7,0,-side*.13);b(side*.395,2.494,-.18,.04,.025,6.80,0x8d999d);}
  for(let j=0;j<6;j++){const z=-2.89+j*1.14;b(0,2.503,z,.265,.027,.43,0xa5aeae);for(let k=0;k<6;k++)b(0,2.481,z-.16+k*.067,.205,.014,.014,0x606e73);}
  b(0,1.52,-3.57,2.16,1.95,.11,cream);sb(0,1.91,-3.495,1.52,.66,.035,0x56717d);b(0,1.91,-3.468,1.43,.56,.025,0x2e4656);
  sb(0,1.54,-3.443,.35,.08,.035,0xc84236);b(0,.78,-3.46,2.08,.12,.12,navy);
  b(0,2.47,3.36,2.14,.16,.10,cream);
 });
 part('Shuttle / reclining seats',(b,_f,a)=>{
  const sb=(x,y,z,w,h,d,c,rx=0,rz=0)=>solid(a,soft,c,x,y,z,w,h,d,rx,0,rz);
  for(const z of rows)for(const side of [-1,1])for(const xx of [.43,.81]){const x=side*xx;
   sb(x,.77,z,.24,.20,.33,black);sb(x,.99,z,.345,.16,.54,navy);
   sb(x,1.425,z-.245,.35,.76,.16,navy,-.115);
   
   
   sb(x,1.405,z-.359,.278,.43,.048,0x526477,-.115);
   sb(x,1.208,z-.374,.244,.216,.043,black,-.08);b(x,1.319,z-.402,.236,.021,.012,0x849199);
   for(let i=0;i<5;i++)b(x-.092+i*.046,1.207,z-.405,.009,.156,.008,0x798992,0,(i%2?.07:-.07));
   for(let j=0;j<3;j++)b(x,1.155+j*.058,z-.414,.225,.008,.006,0x78858c);
   sb(x,.779,z-.378,.245,.047,.09,0x303d45);b(x,.772,z-.399,.18,.008,.038,silver);
   for(const edge of [-1,1]){const ax=x+edge*.176;sb(ax,1.208,z+.015,.066,.077,.43,black);sb(ax,1.105,z-.13,.043,.18,.055,0x69777c);}
   b(x+side*.12,1.10,z+.10,.055,.031,.071,0x40474a);b(x+side*.12,1.12,z+.10,.038,.012,.036,0xb53c38);
  }
 },seatMat);
 part('Shuttle / padded upholstery',(b,_f,a)=>{
  const pad=(x,y,z,w,h,d,c,rx=0,rz=0)=>solid(a,padded,c,x,y,z,w,h,d,rx,0,rz);
  for(const z of rows)for(const side of [-1,1])for(const xx of [.43,.81]){const x=side*xx;
   pad(x,1.033,z+.025,.342,.149,.515,navy,-.035);
   pad(x,1.083,z+.05,.285,.060,.43,cloth,-.035);
   pad(x,1.447,z-.129,.272,.555,.142,blue,-.115);
   pad(x,1.80,z-.285,.314,.213,.190,navy,-.115);
   pad(x,1.80,z-.181,.255,.155,.057,cream,-.115);
   pad(x,1.80,z-.386,.255,.155,.038,cream,-.115);
   for(const edge of [-1,1]){
    pad(x+edge*.125,1.435,z-.095,.079,.50,.125,cloth,-.115,edge*.045);
    pad(x+edge*.143,1.078,z+.03,.071,.076,.434,blue);
    // Curved piping catches the window light; micro-stitches follow the top fabric edges.
    b(x+edge*.125,1.111,z+.04,.011,.010,.34,0x587a94);
    for(let j=0;j<9;j++)b(x+edge*.125,1.118,z-.109+j*.036,.010,.004,.013,0x9aadc1);
   }
   b(x,1.106,z+.246,.238,.010,.010,0x6b8095);
  }
 },seatMat);
 part('Shuttle / adjustable circular air vents',(b,_f,a)=>{
  for(const side of [-1,1])for(const z of rows)for(const x of [side*.64,side*.84]){
   // Radiused car-style nozzle: outer rim, recessed dark ball, concentric ring,
   // directional louvers and a central finger tab. Downward-facing geometry.
   solid(a,cylinder,0x9ba5aa,x,2.164,z,.145,.037,.145);
   solid(a,wheel,0x343c43,x,2.143,z,.131,.131,.131,Math.PI/2);
   solid(a,cylinder,0x192329,x,2.143,z,.110,.022,.110);
   solid(a,wheel,0xa8b1b4,x,2.130,z,.108,.108,.108,Math.PI/2);
   for(let j=-2;j<=2;j++){const k=j*.016,span=2*Math.sqrt(.046*.046-k*k);b(x+k,2.124,z,.008,.009,span,0x465159,0,j*.08);}
   solid(a,padded,0x7a858b,x,2.116,z,.043,.018,.024);
  }
 });
 part('Shuttle / cockpit',(b,_f,a)=>{
  const sb=(x,y,z,w,h,d,c,rx=0,rz=0)=>solid(a,soft,c,x,y,z,w,h,d,rx,0,rz);
  sb(-.67,.95,2.51,.49,.24,.56,black);sb(-.67,1.36,2.23,.48,.74,.18,navy,-.10);sb(-.67,1.76,2.18,.33,.22,.17,navy);
  sb(0,.93,3.34,2.07,.41,.43,black,-.05);sb(-.68,1.19,3.19,.67,.18,.35,0x46535b,-.20);
  sb(-.67,1.245,3.04,.50,.105,.034,0x1d262a,-.25);
  
  sb(.05,1.13,3.14,.34,.17,.31,0x444c53,-.15);
  for(const x of [-.10,.10]){b(x,1.17,2.983,.14,.072,.035,0x1b2429);for(let j=0;j<4;j++)b(x,1.146+j*.016,2.961,.12,.008,.010,0x65747b);}for(let j=0;j<4;j++)b(.05-.105+j*.07,1.228,3.11,.044,.02,.041,j===1?0xae5433:0x8b979b);
  sb(0,2.31,3.25,.29,.125,.055,black);b(0,2.31,3.218,.244,.087,.016,0x8099a5);
  b(.83,.46,coachDoorZ,.49,.21,.85,0x3c454b);b(.78,.58,coachDoorZ,.36,.075,.85,0x747b7c);b(.64,.632,coachDoorZ,.035,.031,.87,0xdac16b);
  b(.43,1.16,coachDoorZ+.34,.045,1.04,.045,silver);b(.43,1.67,coachDoorZ+.14,.055,.047,.40,silver);b(.46,1.13,coachDoorZ-.58,.10,.80,.13,0xb8bfbd);
  for(const side of [-1,1])sb(side*.985,1.85,3.37,.09,1.15,.10,navy,0,side*.02);
 });
 part('Shuttle / cabin lighting',(b)=>{
  for(const side of [-1,1]){b(side*.378,2.484,-.13,.028,.022,6.76,0xfff1cf);b(side*.515,2.191,-.32,.026,.012,6.28,0xc2e2ff);b(side*.26,.692,-.71,.012,.012,5.57,0x81bbd2);
   for(const z of rows)for(const x of [side*.64,side*.84])b(x,2.143,z+.108,.047,.009,.046,0xffebc2);
  }
  b(0,2.418,3.40,.34,.018,.066,0xa4d4b4);
 },glowMat);
 const steeringWheel=new T.Group();steeringWheel.name='Shuttle / steering wheel pivot';steeringWheel.position.set(-.67,1.33,2.92);steeringWheel.rotation.x=-.66;cabin.add(steeringWheel);
 const steeringMesh=batch(steeringWheel,'Shuttle / steering rim and spokes',(b,_f,a)=>{
  solid(a,wheel,black,0,0,0,.37,.37,.37);
  b(0,0,0,.28,.040,.037,0x33393f);b(0,-.071,0,.044,.17,.042,0x373d42);
  solid(a,padded,0x22292e,0,0,-.012,.137,.102,.054);b(0,0,-.041,.049,.015,.012,silver);
 },true);steeringMesh.castShadow=true;steeringMesh.receiveShadow=true;
 const details=addCoachDetails(T,cabin,batch,resources,{rows,trimMat:cabinMat,seatMat,lite});
 soft.dispose();padded.dispose();cylinder.dispose();wheel.dispose();return {steeringWheel,details};
}
