// A local service circuit on existing asphalt, not a claim about the university timetable.
import {Group,Vector3} from 'three';
import {boardingBay,busCircuitLength,campusBusPose} from './coach-route.mjs';
export {busCircuitLength,campusBusPose} from './coach-route.mjs';
import {campusProfile} from './campus-height.mjs';
import {radius as walkerRadius} from './motion.mjs';
import {vehiclePavement} from './vehicle-pavement.mjs';
import {buildCoachCabin,coachRider,coachFrontRider} from './coach-cabin.mjs';
import {makeCoachPath,coachPlayerPath,createCoachBoarders} from './coach-boarding.mjs';
import {addCoachExterior,frontCoachSurface,rearCoachSurface} from './coach-exterior.mjs';
import {coachExteriorGlass} from './coach-glazing.mjs';
import {coachDoorZ,coachDoorHalfWidth} from './coach-layout.mjs';
import {coachRimGeometry} from './coach-rim-cad.mjs';
import {createCoachPassengers} from './coach-passengers.mjs';

const W=2.34,L=7.72,R=.415,AXLE=2.02;
export const busDimensions=Object.freeze({width:W,length:L,wheelRadius:R,axle:AXLE,stop:boardingBay});

const ROAD_SKIN=.066, HALF_WHEEL_TRACK=1.015, STOP_DWELL=18, REQUEST_DWELL=30;
const pick=(a,b,w)=>a+(b-a)*w,clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const tyreProfile=[[.24,-.105],[.29,-.123],[.345,-.132],[.388,-.126],[.409,-.105],[R,-.073],[R,.073],[.409,.105],[.388,.126],[.345,.132],[.29,.123],[.24,.105],[.24,-.105]];
const tyreSegments=lite=>lite?20:40;
// Three traverses invisible groups when updating world matrices. The
// exterior, distant cabin and inactive era can sleep independently. Always
// refresh the full subtree on wake, including the moving instrument pivots.
class CoachGroup extends Group {
 #sleeping=false;
 updateMatrixWorld(force){
  if(!this.visible){this.#sleeping=true;return;}
  super.updateMatrixWorld(force||this.#sleeping);
  this.#sleeping=false;
 }
}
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
 const shell=new CoachGroup();root.add(shell);shell.rotation.order='ZXY';
 const pearl=0xe6e7df,lip=0xc6c7c1,ink=0x161c20,glass=0x142e3e;
 const xs=1.16,zf=3.85,zr=-3.85;
 const exteriorKit=addCoachExterior(T,shell,batch,resources,lite);
 const exteriorTrim=batch(shell,'Shuttle / coachwork',(b,f)=>{
  // Roof HVAC pack and details on the retained side panels.
  b(0,2.77,-.95,1.5,.16,2.29,lip);for(let j=0;j<7;j++)b(0,2.858,-1.82+j*.26,1.12,.01,.067,0x888a87);
  for(const side of [-1,1]){
   const x=side*xs;
   // Real side pillars and window frames; no opaque pane behind the glazing.
   const ranges=side===1?[[-3.49,-2.45],[-2.40,-1.34],[-1.29,-.23],[-.18,.88],[.93,1.99],[2.04,coachDoorZ-coachDoorHalfWidth-.035]]:[[-3.49,-2.45],[-2.40,-1.34],[-1.29,-.23],[-.18,.88],[.93,1.99],[2.04,3.43]];
   for(const [a,c] of ranges){
    const mid=(a+c)*.5;
    b(side*1.148,1.668,mid,.034,.055,c-a,ink);b(side*1.143,2.485,mid,.035,.040,c-a,ink);
    for(const z of [a,c])b(side*1.143,2.075,z,.040,.81,.044,ink);
   }

   for(const z of [-3.32,-2.22,-1.12,-.02,1.08])b(x,2.42,z,.012,.024,.74,0x71818a);
b(side*1.13,1.34,3.37,.044,.07,.14,0xc19a54);
  }
  // Rear body uses the reference tail light housings; no hazard stickers.
  for(const side of [-1,1]){

   for(let j=0;j<9;j++)b(side*1.166,.88,-2.93+j*.053,.009,.37,.022,0x424746);

  }

 });
 exteriorTrim.receiveShadow=false;
 const exteriorSideMat=coachExteriorGlass(T);resources.push(exteriorSideMat);
 const sideGlass=batch(shell,'Shuttle / clear exterior side glazing',(_b,f)=>{
  for(const side of [-1,1]){
   const ranges=side===1?[[-3.49,-2.45],[-2.40,-1.34],[-1.29,-.23],[-.18,.88],[.93,1.99],[2.04,coachDoorZ-coachDoorHalfWidth-.035]]:[[-3.49,-2.45],[-2.40,-1.34],[-1.29,-.23],[-.18,.88],[.93,1.99],[2.04,3.43]];
   for(const [a,c] of ranges){const q=[[side*1.155,1.69,a],[side*1.155,2.466,a],[side*1.155,2.466,c],[side*1.155,1.69,c]];f(side>0?q:q.reverse(),0xffffff);}
  }
 });sideGlass.material=exteriorSideMat;sideGlass.renderOrder=4;sideGlass.receiveShadow=false;
 // Same furnished cabin visible through real outside glass whenever the observer is near.
 const interior=new CoachGroup();interior.name='Shuttle / passenger cabin';root.add(interior);interior.visible=true;interior.rotation.order='ZXY';
 const cabinKit=buildCoachCabin(T,interior,batch,resources,lite);
 const interiorOnly=['Shuttle / panoramic cabin glass','Shuttle / subtle glazing reflections','Shuttle / cabin door leaves','Shuttle / windshield seals and wipers'].map(n=>interior.getObjectByName(n)).filter(Boolean);
 // Nearside entry has a real glazed door, dark frame and steps (not a black painted slab).
 batch(shell,'Shuttle / entrance',b=>{for(const z of [coachDoorZ-coachDoorHalfWidth,coachDoorZ+coachDoorHalfWidth])b(1.167,1.54,z,.028,1.87,.045,ink);b(1.167,2.46,coachDoorZ,.028,.05,.98,ink);for(let j=0;j<3;j++)b(1.181,.65+j*.14,coachDoorZ,.022,.05,.88,0xa6a397);});
 const doors=[];
 for(const sign of [-1,1]){
  const node=new T.Group();node.position.set(1.19,1.55,coachDoorZ+sign*.237);shell.add(node);
  batch(node,'Shuttle / door leaf',b=>{b(0,-.625,0,.035,.82,.463,pearl);b(0,.84,0,.042,.075,.463,ink);for(const z of [-.214,.214])b(0,.27,z,.042,1.20,.037,ink);b(0,-.22,0,.04,.07,.463,ink);b(.031,.03,sign*.196,.019,.24,.030,ink);});
  const pane=batch(node,'Shuttle / exterior door glass',(_b,f)=>f([[.022,-.17,-.198],[.022,.80,-.198],[.022,.80,.198],[.022,-.17,.198]],0xffffff));pane.material=exteriorSideMat;pane.renderOrder=4;pane.receiveShadow=false;doors.push(node);
 }
 function visualMode(inside,near){
  shell.visible=!inside;interior.visible=inside||near;
  for(const object of interiorOnly)object.visible=inside;
  exteriorSideMat.opacity=near?.43:.88;exteriorKit.setNear(near);
 }
 visualMode(false,true);
 const wheelShape=new T.LatheGeometry(tyreProfile.map(([r,x])=>new T.Vector2(r,x)),tyreSegments(lite));wheelShape.rotateZ(Math.PI/2);
 const rimPos=coachRimGeometry(T,lite);rimPos.rotateY(Math.PI/2);rimPos.translate(.089,0,0);
 const rimNeg=coachRimGeometry(T,lite);rimNeg.rotateY(-Math.PI/2);rimNeg.translate(-.089,0,0);
 const sidewall=new T.TorusGeometry(.352,.010,lite?6:10,lite?24:40);sidewall.rotateY(Math.PI/2);
 const rimLip=new T.TorusGeometry(.236,.012,lite?6:10,lite?24:40);rimLip.rotateY(Math.PI/2);
 const hub=new T.CylinderGeometry(.102,.102,.037,lite?12:24);hub.rotateZ(Math.PI/2);
 const holes=new T.CylinderGeometry(.026,.026,.008,lite?8:14);holes.rotateZ(Math.PI/2);
 const nut=new T.CylinderGeometry(.013,.013,.012,6);nut.rotateZ(Math.PI/2);
 const groove=new T.TorusGeometry(.414,.0018,4,lite?20:40);groove.rotateY(Math.PI/2);
 const wheelMesh=batch(root,'Shuttle / tyre', (b,_f,a)=>{
  a(wheelShape,0x262627,xf.identity());a(rimPos,0xb8bec2,xf.identity());a(rimNeg,0xb8bec2,xf.identity());
  for(const side of [-1,1]){
   a(sidewall,0x414448,xf.makeTranslation(side*.128,0,0));
   a(rimLip,0xc6cbce,xf.makeTranslation(side*.138,0,0));
   a(hub,0x81878a,xf.makeTranslation(side*.131,0,0));
   for(let j=0;j<8;j++){const k=j*Math.PI/4;a(holes,0x2b3033,xf.makeTranslation(side*.14,.177*Math.cos(k),.177*Math.sin(k)));a(nut,0xa9b0b3,xf.makeTranslation(side*.157,.077*Math.cos(k),.077*Math.sin(k)));}
  }
  for(const x of [-.048,0,.048])a(groove,0x191b1b,xf.makeTranslation(x,0,0));
 },true);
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
   const labelMat=new T.MeshStandardMaterial({map:tex,transparent:true,alphaTest:.05,depthWrite:false,roughness:.58,metalness:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
   const front=new T.PlaneGeometry(.70,.206,12,6),p=new T.Mesh(front,labelMat);
  {const a=front.attributes.position;for(let i=0;i<a.count;i++)a.setZ(i,frontCoachSurface(a.getX(i),1.264+a.getY(i))+.009-3.88);front.computeVertexNormals();}
  p.name="Shuttle / front livery";p.position.set(0,1.264,3.88);shell.add(p);
   const sideGeo=new T.PlaneGeometry(1.88,.55),rearGeo=new T.PlaneGeometry(1.22,.357,12,6);
   for(const side of [-1,1]){const q=new T.Mesh(sideGeo,labelMat);q.rotation.y=side*Math.PI/2;q.name="Shuttle / side livery";q.position.set(side*1.182,1.36,.16);shell.add(q);}
   {const a=rearGeo.attributes.position;for(let i=0;i<a.count;i++)a.setZ(i,-(rearCoachSurface(-a.getX(i),1.84+a.getY(i))-.012+3.90));rearGeo.computeVertexNormals();}
  const rear=new T.Mesh(rearGeo,labelMat);rear.name="Shuttle / rear livery";rear.position.set(0,1.84,-3.90);rear.rotation.y=Math.PI;shell.add(rear);
   const slogan=document.createElement('canvas');slogan.width=512;slogan.height=96;const c=slogan.getContext('2d');
   c.font='bold 43px Arial, sans-serif';c.textAlign='left';c.textBaseline='middle';const left=(512-c.measureText('BEYOND EDUCATION').width)/2;c.fillStyle='#34393a';c.fillText('BEYOND',left,48);const next=left+c.measureText('BEYOND ').width;c.fillStyle='#b9272d';c.fillText('EDUCATION',next,48);
   const st=new T.CanvasTexture(slogan);st.colorSpace=T.SRGBColorSpace;
   const sm=new T.MeshStandardMaterial({map:st,transparent:true,alphaTest:.05,depthWrite:false,roughness:.58,metalness:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),sg=new T.PlaneGeometry(1.58,.296);
   for(const side of [-1,1]){const q=new T.Mesh(sg,sm);q.rotation.y=side*Math.PI/2;q.name="Shuttle / slogan livery";q.position.set(side*1.182,1.38,-2.12);shell.add(q);}
   const plateCanvas=document.createElement('canvas');plateCanvas.width=256;plateCanvas.height=64;const pc=plateCanvas.getContext('2d');pc.fillStyle='#171d22';pc.fillRect(0,0,256,64);pc.font='bold 44px Arial';pc.textAlign='center';pc.textBaseline='middle';pc.fillStyle='#e7ebed';pc.fillText('UMT 2026',128,32);
   const plateTex=new T.CanvasTexture(plateCanvas);plateTex.colorSpace=T.SRGBColorSpace;const plateMat=new T.MeshStandardMaterial({map:plateTex,roughness:.47}),plateGeo=new T.PlaneGeometry(.44,.11);
   const fp=new T.Mesh(plateGeo,plateMat);fp.name='Shuttle / simulated front number plate';fp.position.set(0,.556,frontCoachSurface(0,.556)+.025);shell.add(fp);
   const rp=new T.Mesh(plateGeo,plateMat);rp.name='Shuttle / simulated rear number plate';rp.position.set(0,.785,rearCoachSurface(0,.785)-.040);rp.rotation.y=Math.PI;shell.add(rp);
   resources.push(plateTex,plateMat,plateGeo);
   resources.push(tex,labelMat,front,sideGeo,rearGeo,st,sm,sg);
  }
 }
 // The door, needle and steering pivots animate as groups. Their mesh
 // children keep constant local transforms. Tyres are direct root children
 // and passenger rigs are added later, so both retain normal updates.
 for(const part of [shell,interior])part.traverse(o=>{
  if(o.isMesh){o.updateMatrix();o.matrixAutoUpdate=false;}
 });
 rect.dispose();wheelShape.dispose();rimPos.dispose();rimNeg.dispose();sidewall.dispose();rimLip.dispose();hub.dispose();holes.dispose();nut.dispose();groove.dispose();
 return {shell,interior,wheels,doors,steeringWheel:cabinKit.steeringWheel,cabinDetails:cabinKit.details,exteriorDetails:exteriorKit,visualMode,dispose:()=>resources.forEach(a=>a.dispose())};
}

export function installCampusBus(T,scene,{grade=campusProfile,lite=false,reduce=false,motion,badgeUrl,loadStudent,pavementIndex,assistBoarding=false}={}){
 const root=new CoachGroup();root.name='TAR UMT / living shuttle';scene.add(root);
 const kit=makeBus(T,root,lite,badgeUrl),pose={},look={},samples=[0,0,0,0];
 const riders=createCoachPassengers(T,kit.interior,{loadStudent,lite,reduce});
 let visuallyInside=false,nearCabin=true,nearPeople=true;
 let lastDoor=-1,lastCabinDoor=-1,lastCabinSpeed=-1;
 function showCabin(inside,near=true,people=near){if(inside===visuallyInside&&near===nearCabin&&people===nearPeople)return;visuallyInside=inside;nearCabin=near;nearPeople=people;kit.visualMode(inside,near);riders.setVisible(inside||people);}
 riders.setVisible(true);
 // Query only the existing circuit's rendered carriageway. If no road mesh is
 // provided (standalone preview), retain its grade-based suspension fallback.
 const pavement=pavementIndex??vehiclePavement(T,scene,{west:-131,east:-75,north:52,south:126});
 const radial=[],segments=tyreSegments(lite);
 // Exactly the emitted lathe profile, including the rounded tyre shoulders.
 for(const [r,axial] of tyreProfile)if(r>=R-.12)for(let i=0;i<segments;i++){
  const a=i*Math.PI*2/segments;radial.push([r*Math.sin(a),r*Math.cos(a),-axial]);
 }
 const patchH=new Float64Array(radial.length),patchDv=new Float64Array(radial.length),patchDu=new Float64Array(radial.length);
 let s=busCircuitLength-8.8,speed=1.8,door=0,angle=0,dwell=0,stopElapsed=0,stopSpan=STOP_DWELL,stopRequested=false,stopsSeen=0,total=0,enabled=true,disposed=false,lastS=-1,status='running',passenger=false,steering=0,playerBoard=null;
 function height(x,z){const h=grade(x,z),ref=Number.isFinite(h)?h:0;return pavement(x,z,ref)??ref+ROAD_SKIN;}
 const stopPose=campusBusPose(0),stopY=[-1,1].flatMap(side=>[-1,1].map(front=>height(stopPose.x+stopPose.dz*side*HALF_WHEEL_TRACK+stopPose.dx*front*AXLE,stopPose.z-stopPose.dx*side*HALF_WHEEL_TRACK+stopPose.dz*front*AXLE))).reduce((a,b)=>a+b,0)*.25;
 const boarders=createCoachBoarders(T,scene,root,kit.interior,{loadStudent,lite,reduce,stop:{...stopPose,y:stopY}});
 function updatePose(nearContact=true){
  campusBusPose(s,pose);const {x,z,dx,dz}=pose;
  let k=0;
  for(const side of [-1,1])for(const front of [-1,1]){
   const u=side*HALF_WHEEL_TRACK,v=front*AXLE;samples[k++]=height(x+dz*u+dx*v,z-dx*u+dz*v);
  }
  const y=(samples[0]+samples[1]+samples[2]+samples[3])*.25;root.position.set(x,y,z);root.rotation.y=pose.yaw;
  kit.shell.rotation.x=-Math.atan2((samples[1]+samples[3]-samples[0]-samples[2])*.5,2*AXLE);
  kit.shell.rotation.z=Math.atan2((samples[2]+samples[3]-samples[0]-samples[1])*.5,2*HALF_WHEEL_TRACK);kit.interior.rotation.copy(kit.shell.rotation);
  let patchCount=0;
  if(nearContact){
   const cs=Math.cos(angle),sn=Math.sin(angle),cut=-R+.12;
   for(let j=0;j<radial.length;j++){
    const pt=radial[j],h=pt[0]*cs-pt[1]*sn;
    if(h>cut)continue;
    patchH[patchCount]=h;patchDv[patchCount]=pt[0]*sn+pt[1]*cs;patchDu[patchCount]=pt[2];patchCount++;
   }
  }
  for(let i=0;i<4;i++){
   const wheel=kit.wheels[i];
   let contact=-Infinity;
   if(patchCount){
    const cx=x+dz*wheel.position.x+dx*wheel.position.z,cz=z-dx*wheel.position.x+dz*wheel.position.z,ref=samples[i];
    for(let j=0;j<patchCount;j++){
     const du=patchDu[j],dv=patchDv[j],top=pavement(cx+dz*du+dx*dv,cz-dx*du+dz*dv,ref);
     if(top!==null){const c=top-patchH[j];if(c>contact)contact=c;}
    }
   }
   wheel.position.y=(contact>-Infinity?contact:samples[i]+R)-y;wheel.rotation.x=angle;
  }
 }
 function bodyClear(f,x,z,pad=walkerRadius){
  const u=(x-f.x)*f.dz-(z-f.z)*f.dx,v=(x-f.x)*f.dx+(z-f.z)*f.dz;
  const a=Math.max(0,Math.abs(u)-W*.5),b=Math.max(0,Math.abs(v)-L*.5);
  return a*a+b*b>=pad*pad;
 }
 // A straight braking cone misses the outside rear corner as it swings
 // through a turn. Use the very same body as the walking collision test.
 const sweep={};
 function crossesWalker(p,travel){
  if(!p||passenger||travel<=0||Math.abs(p.x-pose.x)>5.6||Math.abs(p.z-pose.z)>5.6||
     Math.abs((p.y??0)-root.position.y)>3.5)return false;
  const samples=Math.ceil(travel/.06);
  for(let k=1;k<=samples;k++){
   campusBusPose(s+travel*k/samples,sweep);
   if(!bodyClear(sweep,p.x,p.z,walkerRadius+.025))return true;
  }
  return false;
 }
 function hazard(p){
  if(passenger)return false;
  if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.z)||Math.abs((p.y??0)-root.position.y)>3.5)return false;
  const {x,z,dx,dz}=pose,lateral=Math.abs((p.x-x)*dz-(p.z-z)*dx),ahead=(p.x-x)*dx+(p.z-z)*dz;
  if(lateral<W*.5+.47&&ahead>L*.5-.23&&ahead<L*.5+.85+speed*speed/4.3)return Math.max(0,ahead-L*.5-.65);
  return false;
 }
 function tick(_t,dt,p,_camera,era=0){
  reduce=motion?.reduceMotion??reduce;
  if(disposed)return 0;
  root.visible=enabled&&era<.5;if(!root.visible){status='hidden';boarders.update(0,stopsSeen,door,passenger,false,p);return 0;}
  if(playerBoard&&dwell<1.1)dwell=1.1;
  const elapsed=clamp(Number.isFinite(dt)?dt:0,0,.15),wasWaiting=dwell>0;let steerTarget=0;
  if(wasWaiting){
   // Give someone approaching the kerb a full requested visit, once.
   // Counting from arrival ensures an idle spectator cannot pin the coach.
   if(assistBoarding&&elapsed>0&&stopSpan<REQUEST_DWELL&&atPlatform(p))requestStop(p);
   stopElapsed+=elapsed;dwell=Math.max(0,dwell-elapsed);speed=0;status='boarding';
   // First open, wait alongside the kerb, then close fully before rolling.
   const doorTarget=Math.min(1,dwell/.82);
   door=doorTarget>door?Math.min(doorTarget,door+elapsed/.78):Math.max(doorTarget,door-elapsed/.82);
  }else{
   door=0;let blocked=hazard(p);const remaining=busCircuitLength-s;
   campusBusPose(s+1.65,look);
   const turn=Math.atan2(look.dx*pose.dz-look.dz*pose.dx,look.dx*pose.dx+look.dz*pose.dz),bend=Math.abs(turn);steerTarget=clamp(turn*1.9,-.48,.48);
   const cornerSpeed=Math.sqrt(1.35*1.65/Math.max(.03,bend));
   const goal=blocked!==false?0:Math.min(4.8,cornerSpeed,Math.sqrt(2*1.45*remaining));
   const v0=speed;speed=pick(speed,goal,Math.min(1,elapsed*(speed>goal?(blocked!==false?3.3:1.65):.95)/Math.max(.0001,Math.abs(goal-speed))));
   let travel=.5*(v0+speed)*elapsed;
   if(blocked!==false&&travel>=blocked){travel=blocked;speed=0;}
   if(crossesWalker(p,Math.min(travel,remaining))){travel=0;speed=0;blocked=0;}
   if(travel>=remaining||(blocked===false&&remaining<.009)){travel=remaining;s=0;speed=0;stopsSeen++;stopElapsed=0;stopSpan=stopRequested?REQUEST_DWELL:STOP_DWELL;dwell=stopSpan;stopRequested=false;status='boarding';}
   else{s+=travel;status=blocked!==false?'yielding':'running';}
   total+=travel;angle=(angle+travel/R)%(Math.PI*2);
  }
  if(s!==lastS){updatePose(!p||passenger||Math.hypot(p.x-pose.x,p.z-pose.z)<65);lastS=s;}
  if(lastDoor!==door)for(let i=0;i<2;i++){
   const sign=i===0?-1:1,leaf=kit.doors[i];
   leaf.position.x=1.19-.085*door;leaf.position.z=coachDoorZ+sign*(.237+.22*door);
   leaf.rotation.y=-sign*door*(reduce?.72:1.17);
  }
  lastDoor=door;
  if(playerBoard){
   playerBoard.elapsed+=elapsed;
   const progress=clamp((playerBoard.elapsed-playerBoard.delay)/playerBoard.duration,0,1),q=playerBoard.path.sample(progress);
   const angle=pose.yaw+q.heading+Math.PI,begin=clamp(progress/.10,0,1),end=clamp((progress-.86)/.14,0,1);
   let goal=playerBoard.startYaw+Math.atan2(Math.sin(angle-playerBoard.startYaw),Math.cos(angle-playerBoard.startYaw))*begin;
   goal+=Math.atan2(Math.sin(pose.yaw+Math.PI+.24-goal),Math.cos(pose.yaw+Math.PI+.24-goal))*end;
   const turn=Math.atan2(Math.sin(goal-playerBoard.smoothYaw),Math.cos(goal-playerBoard.smoothYaw));playerBoard.smoothYaw+=clamp(turn,-3.0*elapsed,3.0*elapsed);
   const inside=q.x<1.08||progress===1;
   showCabin(inside,true);
   if(progress===1&&Math.abs(turn)<.035)playerBoard=null;
  }
  if(!playerBoard){const d=p?Math.hypot(p.x-pose.x,p.z-pose.z):0,near=d<(lite?25:40),people=d<(lite?16:25);showCabin(passenger,near||passenger,people||passenger);}
  boarders.update(elapsed,stopsSeen,door,passenger,root.visible,p,reduce);
  steering=pick(steering,steerTarget,Math.min(1,elapsed*4));kit.steeringWheel.rotation.z=steering;
  if(kit.interior.visible){
   if(lastCabinSpeed!==speed||lastCabinDoor!==door){
    kit.cabinDetails.update(speed,door,reduce);lastCabinSpeed=speed;lastCabinDoor=door;
   }
   riders.tick(_t,steering,reduce);
  }
  kit.exteriorDetails.update(speed,door);return speed;
 }
 updatePose();
 const local=new Vector3();
 // Current, oriented body clearance, not a static box registered at the first
 // stop. The scripted boarding path is the only way into the coach. Passenger
 // and flight cameras are independent of this ground-walking guard.
 function walkOpen(x,y,z,bodyHeight=1.76){
  if(!root.visible||disposed||!enabled)return true;
  if(![x,y,z,bodyHeight].every(Number.isFinite))return false;
  if(y>=root.position.y+3.1||y+bodyHeight<=root.position.y-.30)return true;
  return bodyClear(pose,x,z);
 }
 function atPlatform(p){
  // Stay on the platform side of the coach and hide the prompt when
  // campus life is off. Include the actual break in the kerb railing.
  return enabled&&root.visible&&!disposed&&!!p&&Number.isFinite(p.y)&&Math.abs(p.y-stopY)<1.4&&
   (p.x-stopPose.x)*stopPose.dz-(p.z-stopPose.z)*stopPose.dx>W*.5+walkerRadius-.01&&
   Math.hypot(p.x+78.8,p.z-72.15)<4;
 }
 function requestStop(p){
  if(passenger||!enabled||!root.visible||!atPlatform(p))return false;
  if(dwell>0){
   // Extend this stop at most once to a bounded total. Closing independently
   // from elapsed arrival time keeps a fully open door open on extension.
   stopSpan=REQUEST_DWELL;dwell=Math.max(dwell,REQUEST_DWELL-stopElapsed);
  }else stopRequested=true;
  return true;
 }
 function canBoard(p){
  if(passenger||!root.visible||status!=='boarding'||door<.8||speed!==0||!p||!enabled||disposed)return false;
  const side=(p.x-pose.x)*pose.dz-(p.z-pose.z)*pose.dx;
  root.updateWorldMatrix(true,false);local.set(1.28,.7,coachDoorZ).applyMatrix4(root.matrixWorld);
  return side>W*.5+walkerRadius-.01&&Math.hypot(p.x-local.x,p.z-local.z)<3.3&&Math.abs(p.y-root.position.y)<1.4;
 }
 function setPassenger(on,start=null){
  passenger=!!on;playerBoard=null;
  if(passenger&&start&&Number.isFinite(start.x)&&speed===0&&door>.8){
   root.updateWorldMatrix(true,false);const from=root.worldToLocal(new Vector3(start.x,start.y,start.z));
   const delay=boarders.queueDelay(),duration=8.0;
   playerBoard={path:makeCoachPath(coachPlayerPath(from)),elapsed:0,delay,duration,startYaw:start.yaw??pose.yaw+Math.PI,smoothYaw:start.yaw??pose.yaw+Math.PI};
   const hold=delay+duration+1.25;if(hold>dwell)dwell=hold;
  }
  const inside=passenger&&!playerBoard;showCabin(inside,true);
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
 return {tick,canBoard,atPlatform,requestStop,walkOpen,serviceState:()=>({
   requested:stopRequested,atStop:dwell>0,held:dwell>0&&stopSpan===REQUEST_DWELL,
   boardSeconds:Math.max(0,Math.ceil(dwell-.82*.8)),
   queueSeconds:playerBoard?Math.max(0,Math.ceil(playerBoard.delay-playerBoard.elapsed)):0
  }),setPassenger,riderPose,boarding:()=>!!playerBoard,boardingQueued:()=>!!playerBoard&&playerBoard.elapsed<playerBoard.delay,canExit:()=>passenger&&!playerBoard&&root.visible&&status==='boarding'&&door>.8&&speed===0,enable(on){enabled=!!on;root.visible=enabled&&status!=='hidden';if(!on){status='hidden';stopRequested=false;}},
  stats(){return {passenger,dwell,stopRequested,stopSpan,visual:{cabin:kit.interior.visible,exterior:kit.shell.visible,people:nearPeople||visuallyInside,doorZ:coachDoorZ},occupants:riders.stats(),boarding:!!playerBoard,boardingProgress:playerBoard?clamp((playerBoard.elapsed-playerBoard.delay)/playerBoard.duration,0,1):passenger?1:0,boarders:boarders.stats(),steering,enabled,visible:root.visible&&!disposed,status,x:pose.x,y:root.position.y,z:pose.z,yaw:pose.yaw,speed,distance:s,totalDistance:total,door,wheelAngle:angle,stops:stopsSeen,routeLength:busCircuitLength};},
  dispose(){if(disposed)return;disposed=true;root.visible=false;status='hidden';scene.remove(root);boarders.dispose();riders.dispose();kit.dispose();}
 };
}
