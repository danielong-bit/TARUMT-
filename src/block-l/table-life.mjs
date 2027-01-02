import {CharacterAdapter} from '../sandbox/characterAdapter.mjs';

// Pick a side of a real table. Reserve seats used by the lunch story and players.
export function tableGroups({chairs,trays},stations){
 const occupied=stations.filter(p=>p.kind==='eat');
 const result=[];
 function add(task,x,z,side,meal=null){
  const seat=chairs.find(c=>Math.abs(x-c.x)<.22&&
   Math.abs(z+side*.57-c.z)<.05&&Math.cos(c.yaw)*side>.9&&
   !occupied.some(p=>Math.hypot(c.x-p.x,c.z-p.z)<.49));
  if(!seat)return;
  occupied.push(seat);
  result.push({task,seat,meal,x:seat.x,z:seat.z,side,y:seat.y+seat.h/2-.4665});
 }
 // Leave the front edge of each table clear for the students opposite.
 for(const [z,side] of [[-7.66,-1],[-3.2,1],[-14.6,-1],[-5.44,1],[16.07,1]]){
  const meal=trays.find(t=>Math.abs(t.z-z)<.04);
  if(meal)add('lunch',meal.x,z,side,meal);
 }
 for(const [x,z,side] of [[-51.01,-3.2,-1],[-51.01,-7.66,-1],[-51.63,-10.12,1],
  [-47.3,-14.6,1],[-52.84,1.28,1],[-51.01,9.29,-1]])add('laptop',x,z,side);
 for(const [x,z,side] of [[-51.63,-3.2,1],[-52.84,-10.12,-1],[-47.9,-12.36,1],
  [-52.84,3.52,-1],[-51.01,13.81,1],[-51.63,-7.66,1]])add('phone',x,z,side);
 return result;
}

const tops=[0x22487a,0x167568,0xa6384f,0xe39942,0x69778a,0x744982,0x315841,0xeee9e0];
const ink=0x172032,metal=0x98a4b4,white=0xf3f8ff;
export function installDiners(T,parent,seats,reduce){
 const room=new T.Group();
 room.name='Yum Yum / table groups';room.visible=false;parent.add(room);
 const batches=[],colour=new T.Color(),pose=new T.Object3D(),local=new T.Object3D();
 const screen=new T.Matrix4(),prop=new T.Matrix4(),inv=new T.Matrix4();
 const down=new T.Vector3(0,-1,0),reach=new T.Vector3();
 let actor,box,ball,visible=0,last=-Infinity,period;
 function batch(name,geometry,material,max){
  const m=new T.InstancedMesh(geometry,material,max);
  m.name=name;m.count=0;m.instanceMatrix.setUsage(T.DynamicDrawUsage);
  // Fixed dining footprint, including seated heads and arms. Avoid recomputing
  // bounds over the instance buffers when the set of nearby tables changes.
  m.boundingSphere=new T.Sphere(new T.Vector3(-51,seats[0].y+.8,0),18);
  room.add(m);return m;
 }
 function init(){
  // One shared pose rig. All seated students draw in a fixed number of batches.
  actor=new CharacterAdapter({role:'diner',shirt:0xffffff,skin:0xc58c62});
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.9});
  // Keep the lanyard and shoes neutral. Pure white denotes the shirt.
  material.onBeforeCompile=s=>{
   s.vertexShader=s.vertexShader.replace('#include <color_vertex>',
    `#include <color_vertex>
     if(color.r < .999) vColor.rgb = color.rgb;
     if(color.r > .48 && color.g > .2 && color.g < .30 && color.b < .16)
      vColor.rgb *= .64 + .63 * fract(dot(instanceColor, vec3(4., 2., 3.)));`);
  };
  actor.model.traverse(node=>{
   if(node.isMesh)batches.push({node,mesh:batch(node.parent.name,node.geometry,material,seats.length)});
  });
  const finish=new T.MeshStandardMaterial({roughness:.68});
  box=batch('Assignments and devices',new T.BoxGeometry(),finish,38*seats.length);
  ball=batch('Spoons and hair',new T.SphereGeometry(.5,9,6),finish,3*seats.length);
 }
 function part(base,c,x,y,z,w,h,d,rx=0,rz=0,m=box){
  local.position.set(x,y,z);local.rotation.set(rx,0,rz);local.scale.set(w,h,d);
  local.updateMatrix();prop.multiplyMatrices(base,local.matrix);
  m.setColorAt(m.count,colour.setHex(c));m.setMatrixAt(m.count++,prop);
 }
 function panel(base,x,y,z,angle){
  local.position.set(x,y,z);local.scale.setScalar(1);local.rotation.set(angle,0,0);
  local.updateMatrix();screen.multiplyMatrices(base,local.matrix);
 }
 function laptop(base,t){
  part(base,metal,0,.79,.43,.362,.018,.237);
  part(base,ink,0,.801,.458,.329,.004,.134);
  for(let i=0;i<4;i++)part(base,0x475269,0,.804,.408+i*.031,.318,.002,.004);
  part(base,0x687383,0,.8,.352,.126,.002,.063);
  panel(base,0,.794,.54,.23);
  part(screen,ink,0,.112,0,.36,.226,.014);
  part(screen,0x8eb7e7,0,.113,-.008,.34,.205,.002);
  part(screen,0x2557aa,0,.201,-.01,.34,.029,.002);
  part(screen,white,0,.104,-.01,.21,.159,.002);
  part(screen,ink,-.029,.159,-.012,.121,.01,.002);
  for(let j=0;j<6;j++){
   const w=j===5?.05+.08*(t%4)/4:j===3?.101:.169;
   part(screen,0x526583,w/2-.088,.14-j*.016,-.012,w,.005,.002);
  }
  part(screen,metal,0,.114,.008,.033,.028,.002);
  // Lined notebook and pen beside the laptop.
  part(base,white,.254,.784,.467,.123,.009,.173);
  part(base,0x1b3b72,.268,.793,.47,.009,.009,.135,0,.06);
 }
 function handset(base,t){
  panel(base,-.042,1.033+.012*Math.sin(t),.327,.46);
  part(screen,ink,0,0,0,.083,.158,.012);
  part(screen,white,0,0,-.007,.074,.143,.003);
  part(screen,0x08746c,0,.058,-.01,.074,.024,.002);
  for(let j=0;j<3;j++)part(screen,j===1?0x64bb87:0xa3c6dd,j===1?.01:-.009,.028-j*.031,-.01,.041,.017,.002);
 }
 function student(p,i,t){
  const {x,y,z,side,task,meal}=p,study=task==='laptop',phone=task==='phone';
  const phase=t+i*2.4,tilt=Math.sin(phase*1.52),bite=meal?Math.max(0,Math.sin(phase*.86))**3:0;
  pose.position.set(x,y,z);pose.rotation.y=side===1?Math.PI:0;pose.updateMatrix();
  const base=pose.matrix,bones=actor.animation.bones,hips=bones.get('hips'),chest=bones.get('spine'),head=bones.get('head');
  hips.position.y=.574;chest.rotation.x=.14+.013*tilt;
  head.rotation.set((phone?.40:study?.17:.31)-.22*bite,.11*Math.sin(.84*phase),.025*tilt);
  const scale=.875+(i%4)*.021;
  chest.scale.set(.82,scale,.93);
  const ax=meal?(meal.x-x)*-side*(1-bite)-.052*bite:0;
  const ay=.89+.31*bite,az=meal?Math.abs(meal.z-z)*(1-bite)+.245*bite:0;
  for(const side of ['left','right']){
   const s=side==='left'?1:-1;
   bones.get(side+'upleg').rotation.x=-1.36;
   bones.get(side+'leg').rotation.x=1.45;
   const arm=bones.get(side+'arm'),fore=bones.get(side+'forearm');
   const lift=s===-1?bite:0;
   arm.rotation.set(-.57-.48*lift,0,-s*.12);
   arm.updateWorldMatrix(true,false);
   if(study)reach.set(s*.093,.849+.011*Math.sin(phase*9+s),.423+.018*Math.sin(phase*3+s));
   else if(phone)reach.set(-.042+s*.059,1.006+.012*Math.sin(phase)+s*.012*tilt,.317);
   else if(s<0)reach.set(ax-.089,ay+.028,az-.057);
   else reach.set(.184,.831,.355);
   reach.applyMatrix4(inv.copy(arm.matrixWorld).invert()).sub(fore.position);
   fore.scale.y=Math.min(1.25,reach.length()/.307);
   fore.quaternion.setFromUnitVectors(down,reach.normalize());
  }
  actor.model.updateMatrixWorld(true);
  for(const {node,mesh} of batches){
   mesh.setMatrixAt(visible,prop.multiplyMatrices(base,node.matrixWorld));
   mesh.setColorAt(visible,colour.setHex(tops[i%tops.length]));
  }
  screen.multiplyMatrices(base,head.matrixWorld);
  if(i%3===1){
   part(screen,0x241817,0,.12,-.17,.17,.16,.16,0,0,ball);
   part(screen,0x241817,0,-.04,-.19,.124,.3,.11,.22,0,ball);
  }else if(i%4===2){
   part(screen,0x253e64,0,.214,0,.342,.184,.344,0,0,ball);
   part(screen,0x253e64,0,.17,.148,.277,.018,.18,.045);
   part(screen,white,0,.214,.168,.054,.022,.006);
  }
  if(i%4===1){
   for(const sign of [-1,1]){
    for(const dy of [-.032,.032])part(screen,ink,.055*sign,.092+dy,.143,.087,.008,.009);
    for(const dx of [.014,.096])part(screen,ink,dx*sign,.092,.143,.008,.065,.009);
    part(screen,ink,.11*sign,.102,.072,.008,.008,.149);
   }
   part(screen,ink,0,.1,.148,.026,.008,.008);
  }
  if(study)laptop(base,phase);
  if(phone)handset(base,phase);
  if(meal){
   part(base,metal,ax,ay,az,.042,.013,.058,0,0,ball);
   screen.makeRotationY(-.598).setPosition(ax-.05,ay+.009,az-.034);
   screen.premultiply(base);
   part(screen,metal,0,0,0,.122,.009,.01,0,-.15);
  }
  visible++;
 }
 function tick(t,p,era,h,enabled,reduced=reduce){
  const hour=h==null?12.5:(h%24+24)%24;
  const zone=enabled&&era<.45&&hour>=7.5&&hour<20&&seats.length&&
   Math.abs(p.y-seats[0].y)<3&&Math.abs(p.x+51)<20&&Math.abs(p.z)<33;
  if(!zone){room.visible=false;return;}
  const lunch=hour>=10.5&&hour<15.5,periodNow=lunch?'lunch':hour<17?'day':'evening';
  if(room.visible&&period===periodNow&&t-last<(reduced?.5:1/20))return;
  if(!actor)init();
  last=t;period=periodNow;visible=0;box.count=ball.count=0;
  for(let i=0;i<seats.length;i++){
   const s=seats[i];
   if(!lunch&&(i%3===2||hour>=17&&s.meal))continue;
   if(Math.hypot(p.x-s.x,p.z-s.z)<19)student(s,i,reduced?0:t);
  }
  for(const {mesh} of batches)mesh.count=visible;
  for(const m of room.children){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;}
  room.visible=visible>0;
 }
 return {tick,dispose(){
  room.removeFromParent();actor?.dispose();
  for(const m of room.children)m.dispose();
  if(actor){batches[0].mesh.material.dispose();box.material.dispose();box.geometry.dispose();ball.geometry.dispose();}
 }};
}
