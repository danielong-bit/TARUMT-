// A local service circuit on existing asphalt, not a claim about the university timetable.
import {CatmullRomCurve3,Vector3} from 'three';
import {campusProfile} from './campus-height.mjs';
import {vehiclePavement} from './vehicle-pavement.mjs';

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

const ROAD_SKIN=.066, HALF_WHEEL_TRACK=1.015;
const pick=(a,b,w)=>a+(b-a)*w,clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
// A single colored geometry for the shell, separate small moving subassemblies.
// White coach, dark continuous glazing and purple sweeps: international guide p.23.
function makeBus(T,root,lite){
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.69,metalness:.12});
 const resources=[mat],rect=new T.BoxGeometry(1,1,1),tmp=new T.Vector3(),col=new T.Color(),rot=new T.Quaternion(),xf=new T.Matrix4(),axis=new T.Vector3(),sc=new T.Vector3();
 function batch(host,name,build){
  const xyz=[],rgb=[],indices=[];
  function add(g,color,matrix){
   const p=g.getAttribute('position'),idx=g.index,base=xyz.length/3;col.set(color);
   for(let i=0;i<p.count;i++){tmp.fromBufferAttribute(p,i).applyMatrix4(matrix);xyz.push(tmp.x,tmp.y,tmp.z);rgb.push(col.r,col.g,col.b);}
   for(let i=0;i<(idx?.count??p.count);i++)indices.push(base+(idx?idx.getX(i):i));
  }
  function box(x,y,z,w,h,d,c,rx=0,rz=0){
   rot.setFromEuler(new T.Euler(rx,0,rz));xf.compose(axis.set(x,y,z),rot,sc.set(w,h,d));add(rect,c,xf);
  }
  function face(points,c){const b=xyz.length/3;for(let i=0;i<points.length;i++){col.set(Array.isArray(c)?c[i]:c);xyz.push(...points[i]);rgb.push(col.r,col.g,col.b);}for(let i=2;i<points.length;i++)indices.push(b,b+i-1,b+i);}
  build(box,face,add);const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();
  const mesh=new T.Mesh(g,mat);mesh.name=name;host.add(mesh);mesh.receiveShadow=true;resources.push(g);return mesh;
 }
 const shell=new T.Group();root.add(shell);shell.rotation.order='ZXY';
 const pearl=0xd9d9d4,lip=0xaaa8a2,ink=0x232931,glass=0x374754,purple=0x706298,plum=0x51486c,light=0xb9b6c9;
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
    const colors=[0x2c3842,0x76858a,0x697b80,0x293840];
    f(side>0?quad:quad.reverse(),side>0?colors:colors.reverse());
    const level=2.21+.072*Math.sin(z*.63),stripe=[[xg+side*.001,level-.018,z-.495],[xg+side*.001,level+.012,z-.495],[xg+side*.001,level+.052,z+.495],[xg+side*.001,level+.036,z+.495]];
    f(side>0?stripe:stripe.reverse(),0x5b6b72);
   }
   for(const z of [-3.32,-2.22,-1.12,-.02,1.08])b(x,2.42,z,.012,.024,.74,0x71818a);
   for(const axle of [-AXLE,AXLE]){
    // Segmented rolled fender around the tyre, not a circular decal.
    for(let i=0;i<9;i++){const a=i*Math.PI/9,h=(i+1)*Math.PI/9;
     const edge=(t,r)=>[side*1.171,R+Math.sin(t)*r,axle+Math.cos(t)*r];
     const q=[edge(a,.448),edge(a,.515),edge(h,.515),edge(h,.448)];
     f(side>0?q.reverse():q,i>1&&i<7?0x87828a:0x625e65);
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
  b(0,2.07,zr+.02,2.06,.69,.02,glass);
  for(let j=0;j<4;j++)b(0,1.05+j*.063,zr+.012,.95,.018,.02,ink);
  if(!lite){for(const z of [-2.15,-.71,.73])for(const side of [-1,1])b(side*1.164,1.33,z,.012,.035,.16,lip);}
 });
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
 // Use our own lettering rather than copying the photograph or university crest.
 if(typeof document!=='undefined'){
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=96;
  const ctx=canvas.getContext('2d');if(ctx){
   ctx.fillStyle='#263542';ctx.fillRect(0,0,512,96);ctx.fillStyle='#ece9d2';ctx.font='bold 68px Arial, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('TAR UMT',256,50);
   const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
   const labelMat=new T.MeshBasicMaterial({map:tex,toneMapped:false}),g=new T.PlaneGeometry(1.24,.235),p=new T.Mesh(g,labelMat);
   p.position.set(0,2.345,3.57);p.rotation.x=-.27;shell.add(p);
   // A subtle identifier beneath the window line on either side.
   const gs=new T.PlaneGeometry(.91,.17);for(const side of [-1,1]){const q=new T.Mesh(gs,labelMat);q.rotation.y=side*Math.PI/2;q.position.set(side*1.171,1.39,1.22);shell.add(q);}
   resources.push(tex,labelMat,g,gs);
  }
 }
 rect.dispose();wheelShape.dispose();hubShape.dispose();
 return {shell,wheels,doors,dispose:()=>resources.forEach(a=>a.dispose())};
}

export function installCampusBus(T,scene,{grade=campusProfile,lite=false,reduce=false}={}){
 const root=new T.Group();root.name='TAR UMT / living shuttle';scene.add(root);
 const kit=makeBus(T,root,lite),pose={},look={},samples=[0,0,0,0];
 // Query only the existing circuit's rendered carriageway. If no road mesh is
 // provided (standalone preview), retain its grade-based suspension fallback.
 const pavement=vehiclePavement(T,scene,{west:-131,east:-75,north:52,south:126});
 const radial=[],segments=lite?12:18;
 for(let i=0;i<segments;i++){const a=i*Math.PI*2/segments;radial.push([R*Math.sin(a),R*Math.cos(a)]);}
 let s=busCircuitLength-8.8,speed=1.8,door=0,angle=0,dwell=0,stopsSeen=0,total=0,enabled=true,disposed=false,lastS=-1,status='running';
 function height(x,z){const h=grade(x,z),ref=Number.isFinite(h)?h:0;return pavement(x,z,ref)??ref+ROAD_SKIN;}
 function updatePose(){
  campusBusPose(s,pose);const {x,z,dx,dz}=pose;
  let k=0;
  for(const side of [-1,1])for(const front of [-1,1]){
   const u=side*HALF_WHEEL_TRACK,v=front*AXLE;samples[k++]=height(x+dz*u+dx*v,z-dx*u+dz*v);
  }
  const y=(samples[0]+samples[1]+samples[2]+samples[3])*.25;root.position.set(x,y,z);root.rotation.y=pose.yaw;
  kit.shell.rotation.x=-Math.atan2((samples[1]+samples[3]-samples[0]-samples[2])*.5,2*AXLE);
  kit.shell.rotation.z=Math.atan2((samples[2]+samples[3]-samples[0]-samples[1])*.5,2*HALF_WHEEL_TRACK);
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
  if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.z)||Math.abs((p.y??0)-root.position.y)>3.5)return false;
  const {x,z,dx,dz}=pose,lateral=Math.abs((p.x-x)*dz-(p.z-z)*dx),ahead=(p.x-x)*dx+(p.z-z)*dz;
  if(lateral<W*.5+.47&&ahead>-L*.5-.23&&ahead<L*.5+.85+speed*speed/4.3)return Math.max(0,ahead-L*.5-.65);
  return false;
 }
 function tick(_t,dt,p,_camera,era=0){
  if(disposed)return 0;
  root.visible=enabled&&era<.5;if(!root.visible){status='hidden';return 0;}
  const elapsed=clamp(Number.isFinite(dt)?dt:0,0,.15),wasWaiting=dwell>0;
  if(wasWaiting){
   dwell=Math.max(0,dwell-elapsed);speed=0;status='boarding';
   // First open, wait alongside the kerb, then close fully before rolling.
   door=Math.min(1,(5.5-dwell)/.78,dwell/.82);
  }else{
   door=0;const blocked=hazard(p),remaining=busCircuitLength-s;
   campusBusPose(s+1.65,look);
   const bend=Math.abs(Math.atan2(look.dx*pose.dz-look.dz*pose.dx,look.dx*pose.dx+look.dz*pose.dz));
   const cornerSpeed=Math.sqrt(1.35*1.65/Math.max(.03,bend));
   const goal=blocked!==false?0:Math.min(4.8,cornerSpeed,Math.sqrt(2*1.45*remaining));
   const v0=speed;speed=pick(speed,goal,Math.min(1,elapsed*(speed>goal?(blocked!==false?3.3:1.65):.95)/Math.max(.0001,Math.abs(goal-speed))));
   let travel=.5*(v0+speed)*elapsed;
   if(blocked!==false&&travel>=blocked){travel=blocked;speed=0;}
   if(travel>=remaining||(blocked===false&&remaining<.009)){travel=remaining;s=0;speed=0;dwell=5.5;stopsSeen++;status='boarding';}
   else{s+=travel;status=blocked!==false?'yielding':'running';}
   total+=travel;angle=(angle+travel/R)%(Math.PI*2);
  }
  if(s!==lastS){updatePose();lastS=s;}
  for(let i=0;i<2;i++){
   const sign=i===0?-1:1,leaf=kit.doors[i];
   leaf.position.x=1.19-.085*door;leaf.position.z=2.35+sign*(.253+.22*door);
   leaf.rotation.y=-sign*door*(reduce?.72:1.17);
  }
  return speed;
 }
 updatePose();
 return {tick,enable(on){enabled=!!on;root.visible=enabled&&status!=='hidden';if(!on)status='hidden';},
  stats(){return {enabled,visible:root.visible&&!disposed,status,x:pose.x,y:root.position.y,z:pose.z,yaw:pose.yaw,speed,distance:s,totalDistance:total,door,wheelAngle:angle,stops:stopsSeen,routeLength:busCircuitLength};},
  dispose(){if(disposed)return;disposed=true;root.visible=false;status='hidden';scene.remove(root);kit.dispose();}
 };
}
