import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const dens=[
 ['Gate 1','#ee9138',[[ -16.7,43.05],[-15.95,43.25],[-15,42.64]]],
 ['Library','#e8dfc9',[[-33.6,-81.25],[-34.05,-81.64],[-32,-81.64]]],
 ['Arena','#575769',[[-2,43.82],[-3,43.43],[-5,43.45]]],
 ['Yum Yum','#a66b4d',[[-54.85,6.12],[-55.15,7.1],[-56.2,8.25],[-58,8.1]]],
 ['Rimba','#99a9bb',[[-114.2,12.1],[-113.1,14.1],[-115.1,11.8],[-118,11.9]]]
];
const storageKey='tarumt.campus-cats.v1';
export function collection(store){
 let ids=[];
 try{ids=JSON.parse(store?.getItem(storageKey)||'[]');}catch{}
 const seen=new Set(dens.map(([id])=>id).filter(id=>Array.isArray(ids)&&ids.includes(id)));
 return id=>{
  if(dens.some(([key])=>key===id))seen.add(id);
  try{store?.setItem(storageKey,JSON.stringify([...seen]));}catch{}
  return seen.size;
 };
}

function kitten(T,color,i,walking=false){
 const root=new T.Group(),parts=[],white='#fff2d8',pink='#e99789',dark='#281f33';
 const material=new T.MeshLambertMaterial({vertexColors:true,flatShading:true});
 function piece(c,x,y,z,w,h,d,ear=false,tilt=0){
  const g=(ear?new T.ConeGeometry(1,2,4):new T.SphereGeometry(1,10,7)).toNonIndexed();
  g.scale(w,h,d).rotateZ(tilt).translate(x,y,z);
  const n=g.attributes.position.count,a=new Float32Array(3*n),rgb=new T.Color(c);
  for(let k=0;k<n;k++)rgb.toArray(a,k*3);
  g.setAttribute('color',new T.BufferAttribute(a,3));parts.push(g);
 }
 function join(){
  const mesh=new T.Mesh(mergeGeometries(parts),material);root.add(mesh);
  for(const p of parts)p.dispose();parts.length=0;return mesh;
 }
 const paws=[];
 if(walking){
  piece(color,0,.24,-.04,.143,.154,.28);
  piece(white,0,.233,.13,.112,.127,.10);
  join();
  for(const x of [-.085,.085])for(const z of [-.195,.103]){
   piece(color,0,-.086,0,.046,.116,.048);
   piece(white,0,-.177,.012,.05,.035,.064);
   const paw=join();paw.position.set(x,.212,z);paws.push(paw);
  }
 }else{
 piece(color,0,.201,-.062,.169,.202,.206);
 piece(white,0,.223,.078,.097,.143,.076);
 for(const s of [-1,1]){
  piece(color,s*.125,.093,-.07,.089,.093,.137);
  piece(color,s*.081,.134,.082,.053,.124,.06);
  piece(white,s*.081,.043,.115,.058,.043,.079);
 }
 join();
 }
 piece(color,0,0,0,.195,.159,.153);
 for(const s of [-1,1]){
  piece(color,s*.121,.135,-.025,.083,.119,.093,true,-s*.28);
  piece(pink,s*.124,.142,.018,.046,.068,.062,true,-s*.28);
  piece(white,s*.04,-.044,.121,.068,.052,.048);
  for(const k of [-1,1])piece(white,s*.126,-.043+k*.016,.135,.065,.003,.004,false,s*k*.16);
  piece(dark,s*.081,.013,.14,.022,.031,.014);
  piece('#ffffff',s*.081-.006,.025,.153,.007,.008,.004);
  piece(i===0?'#ba602d':white,s*.045,.108,.102,.012,.032,.01,false,s*.23);
 }
 if(walking)for(const s of [-1,1]){
  piece('#ab5021',s*.155,.022,.081,.031,.009,.026,false,-s*.29);
  piece('#ab5021',s*.157,-.004,.079,.028,.008,.025,false,-s*.14);
 }
 piece('#ad5d59',0,-.026,.171,.019,.013,.009);
 const head=join();head.position.set(0,.407,.056);
 // A continuous tapered curve with a rounded white tip, sharing the fur material.
 const spine=new T.CatmullRomCurve3([
  new T.Vector3(),new T.Vector3(.115,.076,-.055),
  new T.Vector3(.209,.22,-.087),new T.Vector3(.23,.36,-.106),
  new T.Vector3(.18,.46,-.13)
 ]);
 const tube=new T.TubeGeometry(spine,20,.046,10,false);
 const pos=tube.attributes.position,colors=new Float32Array(pos.count*3);
 const centre=new T.Vector3(),vertex=new T.Vector3();
 const fur=new T.Color(color),tip=new T.Color(white);
 for(let row=0;row<=20;row++){
  spine.getPointAt(row/20,centre);
  const radius=(1-.2*row/20)*Math.sqrt(1-Math.max(0,(row-18)/2)**2);
  for(let j=0;j<=10;j++){
   const i=row*11+j;
   vertex.fromBufferAttribute(pos,i).sub(centre).multiplyScalar(radius).add(centre);
   pos.setXYZ(i,vertex.x,vertex.y,vertex.z);
   (row>=15?tip:fur).toArray(colors,i*3);
  }
 }
 tube.setAttribute('color',new T.BufferAttribute(colors,3));
 const tail=new T.Mesh(tube,material);root.add(tail);tail.position.set(.105,.082,-.127);
 const shadow=new T.Mesh(new T.CircleGeometry(.26,18),new T.MeshBasicMaterial({color:0x171529,transparent:true,opacity:.28,depthWrite:false}));
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.008;root.add(shadow);
 if(walking){
  head.position.z=.195;tail.position.set(.04,.27,-.248);
  tail.rotation.z=.64;
 }
 return {root,head,tail,paws};
}

// Walk the player's actual trail, resolving stairs and obstacles with the campus mover.
function companion(T,group,mover,camera){
 const {root,head,tail,paws}=kitten(T,'#e78b35',0,true);
 root.name='Campus companion';root.visible=false;group.add(root);
 const trail=[],dir=new T.Vector3(),body={bodyHeight:.48};
 // Campus-side edge of Jalan Malinja by Gate 1, outside both car lanes.
 const edge=x=>52.972-.69*(x-25.527)-4.6;
 const inTraffic=(x,z)=>x>-32&&x<10&&z>edge(x)&&z<edge(x)+10;
 let phase=0,stride=0,stuck=0,startX,startZ,trot=0,tailLag=0;
 const clearLane=(x,z)=>!inTraffic(x,z);
 function tick(t,p,dt,reduce){
  if(!group.visible){root.visible=false;return;}
  if(!root.visible||Math.hypot(body.x-p.x,body.z-p.z)>14||Math.abs(body.y-p.y)>3||stuck>2){
   camera.getWorldDirection(dir);dir.y=0;dir.normalize();
   if(!mover.place(body,{x:p.x,z:p.z,id:p.supportId}))return;
   startX=p.x;startZ=p.z;
   mover.move(body,3.1*dir.x-.72*dir.z,3.1*dir.z+.72*dir.x,dt);
   if(inTraffic(body.x,body.z))mover.move(body,0,edge(body.x)-body.z-.3,dt);
   trail.length=0;stuck=0;root.visible=true;
  }
  const waiting=inTraffic(p.x,p.z);
  if(waiting&&trail.length>1)trail.length=0;
  const last=trail.at(-1);
  if(!last||Math.hypot(p.x-last.x,p.z-last.z)>.32)trail.push({x:p.x,z:p.z});
  if(trail.length>48)trail.shift();
  const x=body.x,z=body.z,d=Math.hypot(p.x-x,p.z-z);
  while(trail.length>1&&Math.hypot(trail[0].x-x,trail[0].z-z)<.25)trail.shift();
  const goal=d>1.25?trail[0]:p,dx=goal.x-x,dz=goal.z-z;
  if(Math.hypot(startX-p.x,startZ-p.z)>.3)startX=Infinity;
  const step=waiting||Number.isFinite(startX)?0:Math.min(Math.max(0,d-1.25),dt*Math.min(7,d*1.55));
  if(step){
   const w=Math.min(1,step/Math.max(.001,Math.hypot(dx,dz)));
   mover.move(body,w*dx,w*dz,dt,clearLane);
  }
  const delta=Math.hypot(body.x-x,body.z-z);
  stuck=step>.008&&delta<.002?stuck+dt:0;
  const angle=Math.atan2(dx,dz)-root.rotation.y;
  root.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*(1-Math.exp(-10*dt));
  root.position.set(body.x,body.y+.012,body.z);
  // Hajimi's forepaw delay shortens into diagonal pairs at a trot.
  const speed=delta/Math.max(.001,dt),ease=1-Math.exp(-12*dt);
  trot+=(Math.min(1,Math.max(0,(speed-1.1)/1.6))-trot)*ease;
  stride+=(Math.min(1,speed*1.5)-stride)*ease;
  phase=(phase+delta*2*Math.PI/(.58+.22*trot))%(2*Math.PI);
  for(let i=0;i<4;i++){
   const beat=phase+(i>=2?Math.PI:0)-(i%2?2*Math.PI*(.282+.218*trot):0);
   const swing=Math.sin(beat)*stride, lift=Math.max(0,Math.cos(beat))*stride;
   paws[i].rotation.x=.44*swing;
   paws[i].position.y=.212+.039*lift-.018*swing*swing;
  }
  const yaw=Math.atan2(Math.sin(angle),Math.cos(angle));
  tailLag+=(Math.max(-.8,Math.min(.8,yaw))-tailLag)*(1-Math.exp(-5*dt));
  head.rotation.y=reduce?0:tailLag*.45;
  head.rotation.x=-.36*(1-stride);
  head.position.y=.388+(reduce?0:.009*stride*Math.sin(phase*2)+.004*(1-stride)*Math.sin(t*2));
  tail.rotation.y=reduce?0:.51*Math.sin(t*2)-tailLag;
  tail.rotation.z=.64-.38*trot;
 }
 return {root,tick};
}

function meow(volume){
 if(!(volume>0)||!window.AudioContext)return;
 try{
  const ac=new AudioContext(),osc=ac.createOscillator(),gain=ac.createGain(),t=ac.currentTime;
  osc.type='triangle';osc.connect(gain);gain.connect(ac.destination);
  osc.frequency.setValueAtTime(485,t);osc.frequency.exponentialRampToValueAtTime(815,t+.105);
  osc.frequency.exponentialRampToValueAtTime(392,t+.46);
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.062*volume,t+.044);
  gain.gain.exponentialRampToValueAtTime(.0001,t+.49);
  osc.onended=()=>ac.close();osc.start();osc.stop(t+.5);ac.resume().catch(()=>{});
  return ()=>ac.close().catch(()=>{});
 }catch{}
}

export function catHunt(T,group,spots,{canvas,camera,active,volume,reduce,mover,motion}){
 const buddy=companion(T,group,mover,camera);
 const cats=spots.map(({label,x,y,z,yaw})=>{
  const i=dens.findIndex(([name])=>name===label);
  const cat=kitten(T,dens[i][1],i);
  cat.root.name='Campus cat · '+label;cat.root.position.set(x,y+.012,z);
  cat.root.traverse(o=>{if(o.isMesh)o.userData.warmWalk=true;});
  cat.root.rotation.y=yaw;cat.root.visible=false;group.add(cat.root);
  return {...cat,i,label,yaw,until:0};
 });
 const toast=document.createElement('output');toast.id='cat-find';toast.hidden=true;document.body.append(toast);
 let store;
 try{store=localStorage;}catch{}
 const find=collection(store),point=new T.Vector3(),screen=new T.Vector3();
 let press,hide,last=-Infinity,stop;
 function down(e){if(e.isPrimary&&e.button===0)press=[e.clientX,e.clientY,e.pointerId];}
 function up(e){
  if(!press||press[2]!==e.pointerId)return;
  const moved=Math.hypot(e.clientX-press[0],e.clientY-press[1]);press=null;
  if(moved>8||!group.visible||!active()||performance.now()-last<550)return;
  const box=canvas.getBoundingClientRect(),locked=document.pointerLockElement===canvas;
  for(const cat of cats){
   if(!cat.root.visible)continue;
   point.copy(cat.root.position);point.y+=.31;
   const dist=point.distanceTo(camera.position);
   if(dist>12)continue;
   screen.copy(point).project(camera);
   if(Math.abs(screen.z)>1)continue;
   const x=(screen.x+1)*box.width/2,y=(1-screen.y)*box.height/2;
   const dx=x-(locked?box.width/2:e.clientX-box.left),dy=y-(locked?box.height/2:e.clientY-box.top);
   const pixels=box.height/(2*Math.tan(camera.fov*Math.PI/360)*dist);
   if(Math.hypot(dx,dy*.8)>Math.max(23,pixels*.33))continue;
   let blocked=false;
   for(let d=.25;d<dist-.34;d+=.16){
    screen.copy(camera.position).lerp(point,d/dist);
    if(!mover.openSight(screen.x,screen.y,screen.z,.04)){blocked=true;break;}
   }
   if(blocked)continue;
   last=performance.now();cat.until=last+820;stop=meow(volume());
   toast.textContent='Campus Cats Found: '+find(cat.label)+' / 5';toast.hidden=false;
   clearTimeout(hide);hide=setTimeout(()=>toast.hidden=true,2650);
   for(const k of [-1,0,1]){
    const heart=document.createElement('i');heart.className='cat-heart';heart.textContent='♥';
    heart.style.left=x+box.left+'px';heart.style.top=y+box.top+'px';document.body.append(heart);
    heart.animate([{opacity:1},{opacity:0,transform:(motion?.reduceMotion??reduce)?'none':'translate('+k*35+'px,'+(-90+25*Math.abs(k))+'px) scale(1.35)'}],
     {duration:760,easing:'ease-out'}).onfinish=()=>heart.remove();
   }
   break;
  }
 }
 canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointerup',up);
 return {
  tick(t,p,dt=.016){
   if(active())buddy.tick(t,p,Math.min(.06,dt),motion?.reduceMotion??reduce);
   if(stop&&(!volume()||!active())){stop();stop=null;}
   for(const {root,head,tail,i,yaw,until} of cats){
    const x=p.x-root.position.x,z=p.z-root.position.z,d=Math.hypot(x,z);
    root.visible=d<29&&Math.abs(p.y-root.position.y)<5;
    if(!root.visible||(motion?.reduceMotion??reduce))continue;
    root.rotation.y=d<10?Math.atan2(x,z):yaw;
    head.position.y=.407+.007*Math.sin(t*2+i);
    head.rotation.z=performance.now()<until?.34:.055*Math.sin(t*1.6+i);
    tail.rotation.y=-.5+.53*Math.sin(t*2.1+i);
   }
  },
  dispose(){
   clearTimeout(hide);stop?.();toast.remove();
   canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointerup',up);
   for(const {root} of [...cats,buddy])root.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});
  }
 };
}
