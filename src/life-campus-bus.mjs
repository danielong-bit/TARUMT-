// A local service circuit on existing asphalt, not a claim about the university timetable.
import {CatmullRomCurve3,Vector3} from 'three';
import {campusProfile} from './campus-height.mjs';
import {vehiclePavement} from './vehicle-pavement.mjs';
import {buildCoachCabin,coachRider,coachFrontRider} from './coach-cabin.mjs';
import {makeCoachPath,coachPlayerPath,createCoachBoarders} from './coach-boarding.mjs';
import {createCoachPassengers} from './coach-passengers.mjs';

const W=2.34,L=7.72,R=.415,AXLE=2.02;
const stops=[[ -82.44,69.8 ]];
// +Z points toward Gate 2. Pull in to the east kerb at Bay 2, move out BEFORE
// the permanently parked coach in the higher-numbered bays, then return via the
// existing CITC/TTSS single-lane drive. The join is a driving arc, not a reset.
const marks=[[-82.44,69.8],[-82.42,73.0],[-83.12,78],[-85.02,84],[-85.06,95],[-84.35,104],[-84.6,110.8],[-85.55,115.05],[-86.86,117.12],[-88.62,118.33],[-90.25,118.21],[-91.65,117.07],[-92.43,115.19],[-92.7,112.97],[-93.35,111.32],[-97.5,104.6],[-100.8,101.55],[-109,101.24],[-117,101.24],[-121,100.4],[-124.15,96.5],[-124.6,93.35],[-122.6,87],[-119.2,77],[-115.75,65.2],[-113.5,61.1],[-109.3,59.48],[-96,59.45],[-90.2,59.48],[-88.00,59.78],[-85.97,60.88],[-84.46,62.53],[-83.62,64.7],[-82.65,67.6]];
const curve=new CatmullRomCurve3(marks.map(([x,z])=>new Vector3(x,0,z)),true,'centripetal');curve.arcLengthDivisions=marks.length*80;curve.updateArcLengths();
export const busCircuitLength=curve.getLength();
const cycle=s=>(s%busCircuitLength+busCircuitLength)%busCircuitLength, vec=new Vector3(),prior=new Vector3(),next=new Vector3();
export function campusBusPose(s,out={}){
 const len=busCircuitLength;curve.getPointAt(cycle(s)/len,vec);curve.getPointAt(cycle(s-.34)/len,prior);curve.getPointAt(cycle(s+.34)/len,next);
 const ds=Math.hypot(next.x-prior.x,next.z-prior.z);
 out.x=vec.x;out.z=vec.z;out.dx=(next.x-prior.x)/ds;out.dz=(next.z-prior.z)/ds;
 out.yaw=Math.atan2(out.dx,out.dz);return out;
}
export const busDimensions=Object.freeze({width:W,length:L,wheelRadius:R,axle:AXLE,stop:stops[0]});

const ROAD_SKIN=.066, HALF_WHEEL_TRACK=1.015, STOP_DWELL=14.5, NORMAL_DWELL=5.5;
const pick=(a,b,w)=>a+(b-a)*w,clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
// A single colored geometry for the shell, separate small moving subassemblies.
// White coach, dark continuous glazing and purple sweeps: international guide p.23.
function makeBus(T,root,lite,badgeUrl){
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.69,metalness:.12});
 const resources=[mat],rect=new T.BoxGeometry(1,1,1),tmp=new T.Vector3(),col=new T.Color(),rot=new T.Quaternion(),xf=new T.Matrix4(),axis=new T.Vector3(),sc=new T.Vector3();
 function batch(host,name,build,smooth=false){
  const xyz=[],rgb=[],indices=[],normals=[],normalMatrix=new T.Matrix3();
  function add(g,color,matrix){
   const p=g.getAttribute('position'),n=g.getAttribute('normal'),idx=g.index,base=xyz.length/3;col.set(color);if(smooth&&n)normalMatrix.getNormalMatrix(matrix);
   for(let i=0;i<p.count;i++){tmp.fromBufferAttribute(p,i).applyMatrix4(matrix);xyz.push(tmp.x,tmp.y,tmp.z);rgb.push(col.r,col.g,col.b);if(smooth&&n){tmp.fromBufferAttribute(n,i).applyNormalMatrix(normalMatrix);normals.push(tmp.x,tmp.y,tmp.z);}}
   for(let i=0;i<(idx?.count??p.count);i++)indices.push(base+(idx?idx.getX(i):i));
  }
  function box(x,y,z,w,h,d,c,rx=0,rz=0){
   rot.setFromEuler(new T.Euler(rx,0,rz));xf.compose(axis.set(x,y,z),rot,sc.set(w,h,d));add(rect,c,xf);
  }
  function face(points,c){const b=xyz.length/3;for(let i=0;i<points.length;i++){col.set(Array.isArray(c)?c[i]:c);xyz.push(...points[i]);rgb.push(col.r,col.g,col.b);}for(let i=2;i<points.length;i++)indices.push(b,b+i-1,b+i);}
  build(box,face,add);const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(indices);if(smooth&&normals.length===xyz.length)g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));else g.computeVertexNormals();g.computeBoundingSphere();
  const mesh=new T.Mesh(g,mat);mesh.name=name;host.add(mesh);mesh.receiveShadow=true;resources.push(g);return mesh;
 }
 const shell=new T.Group();root.add(shell);shell.rotation.order='ZXY';
 const pearl=0xe6e7df,lip=0xc6c7c1,ink=0x161c20,glass=0x142e3e,purple=pearl,plum=0xd9dbd5,light=0xe3e4dc;
 const xs=1.16,zf=3.85,zr=-3.85;
 batch(shell,'Shuttle / coachwork',(b,f)=>{
  // Tapered front; inset windscreen is deliberately dark, not an emissive panel.
  b(0,.63,-.03,2.22,.37,7.43,ink);b(0,1.13,-.06,2.32,.91,7.56,pearl);
  b(0,2.04,-.18,2.27,1.03,7.26,ink);
  // Stepped perimeter rings are real camber, not a white box on top of a black box.
  function ring(w,front,rear,corner,y){return [[w-corner,front],[w,front-corner],[w,rear+corner],[w-corner,rear],[-w+corner,rear],[-w,rear+corner],[-w,front-corner],[-w+corner,front]].map(([x,z])=>[x,y,z]);}
  const rings=[ring(1.152,3.52,-3.77,.18,2.51),ring(1.149,3.49,-3.765,.20,2.61),ring(1.104,3.40,-3.72,.24,2.705),ring(1.012,3.275,-3.62,.28,2.755)];
  for(let j=0;j<3;j++)for(let i=0;i<8;i++){const n=(i+1)%8;f([rings[j][i],rings[j][n],rings[j+1][n],rings[j+1][i]],[lip,pearl,0xe5e4df][j]);}
  f(rings[3],0xddddd9);
  b(0,2.77,-.95,1.5,.16,2.29,lip);for(let j=0;j<7;j++)b(0,2.858,-1.82+j*.26,1.12,.01,.067,0x888a87);
  b(0,1.08,3.737,2.23,.73,.20,pearl);
  b(0,1.96,3.598,2.18,1.14,.12,glass,-.27);
  b(0,2.555,3.428,2.18,.15,.13,ink,-.27);
  for(const side of [-1,1]){
   const x=side*xs,sideFace=(outline,color,offset)=>{let p=outline.map(([z,y])=>[side*(xs+offset),y,z]);f(side===1?p:p.reverse(),color);};
   // Quad points move upward then forward (+Y x +Z points to +X).
   sideFace([[zr+.14,.88],[zr+.14,1.57],[-1.48,1.49],[.64,1.04],[2.75,.92],[2.75,.84],[-.40,.87]],purple,.004);
   sideFace([[zr+.14,.76],[zr+.14,.89],[-1.32,.99],[.77,.89],[2.8,.84],[2.8,.78]],plum,.006);
   sideFace([[zr+.18,1.33],[zr+.18,1.4],[-1.87,1.29],[-.52,1.08]],light,.008);
   for(const z of [-3.16,-2.05,-.94,.17,1.28,2.39]){if(side===1&&z>1.4)continue;b(side*1.145,2.10,z,.024,.82,1.026,glass);
    // Painted-in sky reflection shared across panes; same light/fog as the
    // body, with a cool upper sky falling away into charcoal below.
    const xg=side*1.158;
    const quad=[[xg,1.715,z-.500],[xg,2.487,z-.500],[xg,2.487,z+.500],[xg,1.715,z+.500]];
    const colors=[0x112733,0x315d75,0x244d66,0x142935];
    f(side>0?quad:quad.reverse(),side>0?colors:colors.reverse());
    const level=2.21+.072*Math.sin(z*.63),stripe=[[xg+side*.001,level-.018,z-.495],[xg+side*.001,level+.012,z-.495],[xg+side*.001,level+.052,z+.495],[xg+side*.001,level+.036,z+.495]];
    f(side>0?stripe:stripe.reverse(),0x58778a);
    // Blue pleated passenger curtains visible through the centre side glass.
    for(let j=0;j<8;j++){const u=z-.43+j*.116;b(side*1.159,2.063,u,.008,.64,.041,j%3===0?0x17425d:j%3===1?0x245b7b:0x1b4b69);}
    b(side*1.161,2.47,z,.014,.045,1.03,ink);
   }
   for(const z of [-3.32,-2.22,-1.12,-.02,1.08])b(x,2.42,z,.012,.024,.74,0x71818a);
   for(const axle of [-AXLE,AXLE]){
    // Segmented rolled fender around the tyre, not a circular decal.
    for(let i=0;i<9;i++){const a=i*Math.PI/9,h=(i+1)*Math.PI/9;
     const edge=(t,r)=>[side*1.171,R+Math.sin(t)*r,axle+Math.cos(t)*r];
     const q=[edge(a,.448),edge(a,.515),edge(h,.515),edge(h,.448)];
     f(side>0?q.reverse():q,i>1&&i<7?0xb9bcb6:0x878c88);
    }
   }
   b(side*.79,1.18,zf-.006,.48,.14,.038,ink);b(side*.80,1.20,zf+.015,.31,.064,.018,0xc9cbb3);
   b(side*.96,1.16,zr+.042,.16,.38,.03,0x793f45);b(side*1.13,1.34,3.37,.044,.07,.14,0xc19a54);
   b(side*1.164,2.31,3.08,.17,.043,.079,ink);b(side*1.23,2.20,3.06,.074,.26,.14,ink);
  }
  for(const side of [-1,1]){
   b(side*.64,1.65,3.752,.71,.018,.024,ink,-.27,side*.12);
   b(side*.85,.98,zf+.004,.303,.039,.026,0x989592);
  }
  b(0,.86,zf+.004,.92,.12,.035,ink);b(0,1.43,zr+.011,1.22,.13,.022,plum);
  b(0,2.07,zr-.004,2.06,.72,.035,pearl);
  // Photo-supported rear: tall black light housings, recessed grille and
  // reflective hazard panels. Preserve the proven 7.72 m travel envelope.
  b(0,2.66,zr-.014,1.22,.055,.025,0x9b2526);
  for(const side of [-1,1]){
   const x=side*.955;
   b(x,1.28,zr-.025,.27,1.17,.035,ink);
   for(let j=0;j<4;j++){const yy=1.72-j*.225;b(x,yy,zr-.05,.13,.132,.025,j<2?0xc7843a:0x9c2226);}
   b(x,.62,zr-.04,.48,.19,.024,0xc63b31);
   for(let j=0;j<3;j++)b(x-.15+j*.155,.62,zr-.055,.10,.19,.015,0xe7bc57,0,-.52);
   for(let j=0;j<9;j++)b(side*1.166,.88,-2.93+j*.053,.009,.37,.022,0x424746);
   for(const z of [-2.43,-1.42,-.41,.63]){b(side*1.165,.79,z,.011,.034,.83,0xaaaead);b(side*1.165,1.04,z+.39,.011,.42,.022,0xb4b8b3);}
  }
  b(0,1.31,zr-.03,1.60,.64,.035,ink);
  for(let j=0;j<4;j++)b(0,1.56-j*.14,zr-.06,1.48-j*.16,.055,.025,pearl);
  b(0,.89,zr-.045,.54,.15,.03,0x151b20);
  // Swept angular front headlamp black surround, matching the white coach.
  for(const side of [-1,1]){
   const X=x=>side*x;let q=[[X(.37),1.08,zf+.025],[X(1.0),1.31,zf+.025],[X(1.02),1.14,zf+.025],[X(.63),.98,zf+.025]];if(side<0)q=q.reverse();f(q,ink);
   b(X(.77),1.16,zf+.045,.27,.05,.018,0xd9dee0);b(X(.95),1.20,zf+.045,.09,.048,.018,0xc7a350);
   b(X(1.19),2.27,3.06,.14,.27,.13,pearl);b(X(1.22),2.27,3.115,.07,.20,.015,0x343f44);
  }
  b(0,1.64,zf+.024,1.10,.07,.025,ink);
  for(let j=0;j<4;j++)b(0,1.05+j*.063,zr+.012,.95,.018,.02,ink);
  if(!lite){for(const z of [-2.15,-.71,.73])for(const side of [-1,1])b(side*1.164,1.33,z,.012,.035,.16,lip);}
 });
 // Passenger-only interior. Windows are actual gaps so the campus remains
 // visible; retain the existing exterior coach for pedestrians.
 const interior=new T.Group();interior.name='Shuttle / passenger cabin';root.add(interior);interior.visible=false;interior.rotation.order='ZXY';
 const cabinKit=buildCoachCabin(T,interior,batch,resources,lite);
 // Nearside (left looking along +Z) opening to the covered bus bays; fixed
 // recess behind the leaves avoids showing sky through the other side.
 batch(shell,'Shuttle / entrance',b=>{b(1.167,1.49,2.35,.022,1.90,1.02,ink);for(let j=0;j<3;j++)b(1.181,.65+j*.14,2.35,.022,.05,.88,0xa6a397);});
 const doors=[];
 for(const sign of [-1,1]){
  const node=new T.Group();node.position.set(1.19,1.55,2.35+sign*.253);shell.add(node);
  batch(node,'Shuttle / door leaf',b=>{b(0,0,0,.035,1.77,.495,pearl);b(.02,.16,0,.018,1.29,.425,glass);b(.031,.16,sign*.196,.012,1.35,.019,ink);});doors.push(node);
 }
 const wheelShape=new T.CylinderGeometry(R,R,.24,lite?12:18);wheelShape.rotateZ(Math.PI/2);
 const hubShape=new T.CylinderGeometry(.235,.235,.25,lite?10:14);hubShape.rotateZ(Math.PI/2);
 const wheelMesh=batch(root,'Shuttle / tyre', (b,_f,a)=>{
  a(wheelShape,0x262627,xf.identity());a(hubShape,0xa19fa2,xf.identity());
  for(const side of [-1,1])for(let j=0;j<5;j++){const k=j*Math.PI*2/5;b(side*.127,.132*Math.cos(k),.132*Math.sin(k),.01,.034,.035,0x565761);}
 });
 const wheels=[];
 for(const side of [-1,1])for(const front of [-1,1]){
  const mesh=wheels.length?wheelMesh.clone():wheelMesh;if(wheels.length)root.add(mesh);
  mesh.position.set(side*HALF_WHEEL_TRACK,R,front*AXLE);wheels.push(mesh);
 }
 // Use the repository's existing crest/wordmark asset, not pixels
 // extracted from the user photographs or a copied vehicle plate.
 if(typeof document!=='undefined'){
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=96;
  const ctx=canvas.getContext('2d');if(ctx){
   ctx.clearRect(0,0,512,96);ctx.font='bold 65px Arial, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.fillStyle='#c52329';ctx.fillText('TAR',160,48);ctx.fillStyle='#007fa5';ctx.fillText('UMT',347,48);
   const tex=badgeUrl?new T.TextureLoader().load(badgeUrl):new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
   const labelMat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,toneMapped:false});
   const front=new T.PlaneGeometry(.79,.23),p=new T.Mesh(front,labelMat);p.position.set(0,1.39,3.848);shell.add(p);
   const sideGeo=new T.PlaneGeometry(2.45,.715),rearGeo=new T.PlaneGeometry(1.62,.474);
   for(const side of [-1,1]){const q=new T.Mesh(sideGeo,labelMat);q.rotation.y=side*Math.PI/2;q.position.set(side*1.179,1.39,-.05);shell.add(q);}
   const rear=new T.Mesh(rearGeo,labelMat);rear.position.set(0,1.95,-3.901);rear.rotation.y=Math.PI;shell.add(rear);
   const slogan=document.createElement('canvas');slogan.width=512;slogan.height=96;const c=slogan.getContext('2d');
   c.font='bold 52px Arial, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#34393a';c.fillText('BEYOND',118,48);c.fillStyle='#b9272d';c.fillText('EDUCATION',350,48);
   const st=new T.CanvasTexture(slogan);st.colorSpace=T.SRGBColorSpace;
   const sm=new T.MeshBasicMaterial({map:st,transparent:true,depthWrite:false,toneMapped:false}),sg=new T.PlaneGeometry(1.90,.356);
   for(const side of [-1,1]){const q=new T.Mesh(sg,sm);q.rotation.y=side*Math.PI/2;q.position.set(side*1.179,1.30,-2.48);shell.add(q);}
   resources.push(tex,labelMat,front,sideGeo,rearGeo,st,sm,sg);
  }
 }
 rect.dispose();wheelShape.dispose();hubShape.dispose();
 return {shell,interior,wheels,doors,steeringWheel:cabinKit.steeringWheel,cabinDetails:cabinKit.details,dispose:()=>resources.forEach(a=>a.dispose())};
}

export function installCampusBus(T,scene,{grade=campusProfile,lite=false,reduce=false,badgeUrl,loadStudent}={}){
 const root=new T.Group();root.name='TAR UMT / living shuttle';scene.add(root);
 const kit=makeBus(T,root,lite,badgeUrl),pose={},look={},samples=[0,0,0,0];
 const riders=createCoachPassengers(T,kit.interior,{loadStudent,lite,reduce});
 // Query only the existing circuit's rendered carriageway. If no road mesh is
 // provided (standalone preview), retain its grade-based suspension fallback.
 const pavement=vehiclePavement(T,scene,{west:-131,east:-75,north:52,south:126});
 const radial=[],segments=lite?12:18;
 for(let i=0;i<segments;i++){const a=i*Math.PI*2/segments;radial.push([R*Math.sin(a),R*Math.cos(a)]);}
 let s=busCircuitLength-8.8,speed=1.8,door=0,angle=0,dwell=0,dwellSpan=NORMAL_DWELL,stopsSeen=0,total=0,enabled=true,disposed=false,lastS=-1,status='running',passenger=false,steering=0,playerBoard=null;
 function height(x,z){const h=grade(x,z),ref=Number.isFinite(h)?h:0;return pavement(x,z,ref)??ref+ROAD_SKIN;}
 const stopPose=campusBusPose(0),stopY=[-1,1].flatMap(side=>[-1,1].map(front=>height(stopPose.x+stopPose.dz*side*HALF_WHEEL_TRACK+stopPose.dx*front*AXLE,stopPose.z-stopPose.dx*side*HALF_WHEEL_TRACK+stopPose.dz*front*AXLE))).reduce((a,b)=>a+b,0)*.25;
 const boarders=createCoachBoarders(T,scene,root,kit.interior,{loadStudent,lite,reduce,stop:{...stopPose,y:stopY}});
 function updatePose(){
  campusBusPose(s,pose);const {x,z,dx,dz}=pose;
  let k=0;
  for(const side of [-1,1])for(const front of [-1,1]){
   const u=side*HALF_WHEEL_TRACK,v=front*AXLE;samples[k++]=height(x+dz*u+dx*v,z-dx*u+dz*v);
  }
  const y=(samples[0]+samples[1]+samples[2]+samples[3])*.25;root.position.set(x,y,z);root.rotation.y=pose.yaw;
  kit.shell.rotation.x=-Math.atan2((samples[1]+samples[3]-samples[0]-samples[2])*.5,2*AXLE);
  kit.shell.rotation.z=Math.atan2((samples[2]+samples[3]-samples[0]-samples[1])*.5,2*HALF_WHEEL_TRACK);kit.interior.rotation.copy(kit.shell.rotation);
  const cs=Math.cos(angle),sn=Math.sin(angle);
  for(let i=0;i<4;i++){
   const wheel=kit.wheels[i],cx=x+dz*wheel.position.x+dx*wheel.position.z,cz=z-dx*wheel.position.x+dz*wheel.position.z;
   let contact=-Infinity;
   for(const [rawY,rawZ] of radial){
    const h=rawY*cs-rawZ*sn;if(h>-R+.12)continue;
    const dv=rawY*sn+rawZ*cs;
    for(const du of [-.12,.12]){
     const X=cx+dz*du+dx*dv,Z=cz-dx*du+dz*dv,top=pavement(X,Z,samples[i]);
     if(top!==null)contact=Math.max(contact,top-h);
    }
   }
   wheel.position.y=(Number.isFinite(contact)?contact:samples[i]+R)-y;wheel.rotation.x=angle;
  }
 }
 function hazard(p){
  if(passenger)return false;
  if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.z)||Math.abs((p.y??0)-root.position.y)>3.5)return false;
  const {x,z,dx,dz}=pose,lateral=Math.abs((p.x-x)*dz-(p.z-z)*dx),ahead=(p.x-x)*dx+(p.z-z)*dz;
  if(lateral<W*.5+.47&&ahead>-L*.5-.23&&ahead<L*.5+.85+speed*speed/4.3)return Math.max(0,ahead-L*.5-.65);
  return false;
 }
 function tick(_t,dt,p,_camera,era=0){
  if(disposed)return 0;
  root.visible=enabled&&era<.5;if(!root.visible){status='hidden';boarders.update(0,stopsSeen,door,passenger,false,p);return 0;}
  if(playerBoard&&dwell<1.1)dwell=1.1;
  const elapsed=clamp(Number.isFinite(dt)?dt:0,0,.15),wasWaiting=dwell>0;let steerTarget=0;
  if(wasWaiting){
   dwell=Math.max(0,dwell-elapsed);speed=0;status='boarding';
   // First open, wait alongside the kerb, then close fully before rolling.
   door=Math.min(1,(dwellSpan-dwell)/.78,dwell/.82);
  }else{
   door=0;const blocked=hazard(p),remaining=busCircuitLength-s;
   campusBusPose(s+1.65,look);
   const turn=Math.atan2(look.dx*pose.dz-look.dz*pose.dx,look.dx*pose.dx+look.dz*pose.dz),bend=Math.abs(turn);steerTarget=clamp(turn*1.9,-.48,.48);
   const cornerSpeed=Math.sqrt(1.35*1.65/Math.max(.03,bend));
   const goal=blocked!==false?0:Math.min(4.8,cornerSpeed,Math.sqrt(2*1.45*remaining));
   const v0=speed;speed=pick(speed,goal,Math.min(1,elapsed*(speed>goal?(blocked!==false?3.3:1.65):.95)/Math.max(.0001,Math.abs(goal-speed))));
   let travel=.5*(v0+speed)*elapsed;
   if(blocked!==false&&travel>=blocked){travel=blocked;speed=0;}
   if(travel>=remaining||(blocked===false&&remaining<.009)){travel=remaining;s=0;speed=0;stopsSeen++;dwellSpan=stopsSeen===1&&loadStudent?STOP_DWELL:NORMAL_DWELL;dwell=dwellSpan;status='boarding';}
   else{s+=travel;status=blocked!==false?'yielding':'running';}
   total+=travel;angle=(angle+travel/R)%(Math.PI*2);
  }
  if(s!==lastS){updatePose();lastS=s;}
  for(let i=0;i<2;i++){
   const sign=i===0?-1:1,leaf=kit.doors[i];
   leaf.position.x=1.19-.085*door;leaf.position.z=2.35+sign*(.253+.22*door);
   leaf.rotation.y=-sign*door*(reduce?.72:1.17);
  }
  if(playerBoard){
   playerBoard.elapsed+=elapsed;
   const progress=clamp((playerBoard.elapsed-playerBoard.delay)/playerBoard.duration,0,1),q=playerBoard.path.sample(progress);
   const angle=pose.yaw+q.heading+Math.PI,begin=clamp(progress/.10,0,1),end=clamp((progress-.86)/.14,0,1);
   let goal=playerBoard.startYaw+Math.atan2(Math.sin(angle-playerBoard.startYaw),Math.cos(angle-playerBoard.startYaw))*begin;
   goal+=Math.atan2(Math.sin(pose.yaw+Math.PI+.24-goal),Math.cos(pose.yaw+Math.PI+.24-goal))*end;
   const turn=Math.atan2(Math.sin(goal-playerBoard.smoothYaw),Math.cos(goal-playerBoard.smoothYaw));playerBoard.smoothYaw+=clamp(turn,-3.0*elapsed,3.0*elapsed);
   const inside=q.x<1.08||progress===1;
   if(kit.interior.visible!==inside){kit.interior.visible=inside;kit.shell.visible=!inside;riders.setVisible(inside);}
   if(progress===1&&Math.abs(turn)<.035)playerBoard=null;
  }
  boarders.update(elapsed,stopsSeen,door,passenger,root.visible,p);
  steering=pick(steering,steerTarget,Math.min(1,elapsed*4));kit.steeringWheel.rotation.z=steering;kit.cabinDetails.update(speed,door,reduce);riders.tick(_t,steering);return speed;
 }
 updatePose();
 const local=new Vector3();
 function canBoard(p){
  if(passenger||!root.visible||status!=='boarding'||door<.8||speed!==0||!p)return false;
  const side=(p.x-pose.x)*pose.dz-(p.z-pose.z)*pose.dx;
  root.updateWorldMatrix(true,false);local.set(1.28,.7,2.35).applyMatrix4(root.matrixWorld);
  return side>W*.5+.12&&Math.hypot(p.x-local.x,p.z-local.z)<3.3&&Math.abs(p.y-root.position.y)<1.4;
 }
 function setPassenger(on,start=null){
  passenger=!!on;playerBoard=null;
  if(passenger&&start&&Number.isFinite(start.x)&&speed===0&&door>.8){
   root.updateWorldMatrix(true,false);const from=root.worldToLocal(new Vector3(start.x,start.y,start.z));
   const delay=boarders.queueDelay(),duration=8.0;
   playerBoard={path:makeCoachPath(coachPlayerPath(from)),elapsed:0,delay,duration,startYaw:start.yaw??pose.yaw+Math.PI,smoothYaw:start.yaw??pose.yaw+Math.PI};
   const hold=delay+duration+1.25;if(hold>dwell){dwell=hold;dwellSpan=Math.max(dwellSpan,dwell+.8);}
  }
  const inside=passenger&&!playerBoard;kit.shell.visible=!inside;kit.interior.visible=inside;riders.setVisible(inside);
 }
 function riderPose(seat=0){
  if(playerBoard){
   const pr=clamp((playerBoard.elapsed-playerBoard.delay)/playerBoard.duration,0,1),q=playerBoard.path.sample(pr);
   root.updateWorldMatrix(true,false);local.set(q.x,q.y,q.z).applyMatrix4(root.matrixWorld);
   return {x:local.x,y:local.y,z:local.z,yaw:playerBoard.smoothYaw};
  }
  const view=seat===1?coachFrontRider:coachRider;kit.interior.updateWorldMatrix(true,false);local.set(view.x,view.y,view.z).applyMatrix4(kit.interior.matrixWorld);
  return {x:local.x,y:local.y,z:local.z,yaw:pose.yaw+Math.PI};
 }
 return {tick,canBoard,setPassenger,riderPose,boarding:()=>!!playerBoard,canExit:()=>passenger&&!playerBoard&&root.visible&&status==='boarding'&&door>.8&&speed===0,enable(on){enabled=!!on;root.visible=enabled&&status!=='hidden';if(!on)status='hidden';},
  stats(){return {passenger,occupants:riders.stats(),boarding:!!playerBoard,boardingProgress:playerBoard?clamp((playerBoard.elapsed-playerBoard.delay)/playerBoard.duration,0,1):passenger?1:0,boarders:boarders.stats(),steering,enabled,visible:root.visible&&!disposed,status,x:pose.x,y:root.position.y,z:pose.z,yaw:pose.yaw,speed,distance:s,totalDistance:total,door,wheelAngle:angle,stops:stopsSeen,routeLength:busCircuitLength};},
  dispose(){if(disposed)return;disposed=true;root.visible=false;status='hidden';scene.remove(root);boarders.dispose();riders.dispose();kit.dispose();}
 };
}
