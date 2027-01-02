import {
 Group,Mesh,MeshBasicMaterial,MeshStandardMaterial,BoxGeometry,CylinderGeometry,
 CanvasTexture,SRGBColorSpace,PlaneGeometry,InstancedMesh,SphereGeometry,Vector3,
 Object3D,DoubleSide,Color,Matrix4
} from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {CharacterAdapter} from './characterAdapter.mjs';
import {binModel} from './streetProps.mjs';
import {sites} from './places.mjs';
import {bugAt,stompState,arrows,wave} from './gamesRules.mjs';

export const stands=[
 ['gate','stomp',-4.5,4,'Cockroach Stomp','#ff7159','小強來了'],
 ['red','dance',-3,2,'Campus Dance','#b891ff','BEAT CLUB'],
 ['yum','bin',-4.5,3,'Selipar Hoops','#59dcff','BIN BASKETBALL'],
 ['yum','shift',4.9,3,'Yum Yum','#ffc85b','DRINK SHIFT'],
 ['library','shift',-3,-.8,'Sunnydae','#87ebcc','DRINK SHIFT']
];

// Check a clearance grid against the actual loaded building solids. Prefer a
// complete clear rectangle and stay on the same floor as the map arrival.
export function standOrigin(ctx,[place,kind,r,f]){
 const {mover,point}=ctx;
 const anchor=point(place);
 let best=point(place,r,f),cost=Infinity;
 const step=kind==='shift'?.8:1;
 for(const [x,z] of [[0,0],[0,-1],[0,1],[-1,0],[1,0],[0,2],[0,-2],[-1,1],[1,1],[-1,-1],[1,-1],[0,3],[1,2],[-1,2]]){
  if(place==='gate'&&x>0)continue;
  const p=point(place,r+x,f+z);
  if(Math.abs(p.y-anchor.y)>1.2)continue;
  let penalty=0;
  for(const i of [-1,0,1])for(const j of [-1,0,1]){
   const q=point(place,r+x+i*step,f+z+j*step);
   if(Math.abs(p.y-q.y)>.22||!mover.open(q.x,q.y+.05,q.z,1.85))penalty+=(i||j)?1:5;
  }
  if(penalty<cost){cost=penalty;best=p;}
  if(!cost)break;
 }
 return best;
}
function mesh(parent,geo,material,x,y,z){
 const m=new Mesh(geo,typeof material==='number'?new MeshStandardMaterial({color:material}):material);
 m.position.set(x,y,z);parent.add(m);return m;
}
const box=(p,c,x,y,z,w,h,d)=>mesh(p,new BoxGeometry(w,h,d),c,x,y,z);
const flat=c=>new MeshBasicMaterial({color:c,toneMapped:false});
function label(parent,title,sub,tone,width,x,y,z){
 const c=document.createElement('canvas');c.width=640;c.height=176;
 const g=c.getContext('2d');
 g.fillStyle='#081829';g.fillRect(0,0,640,176);
 g.strokeStyle=tone;g.lineWidth=6;g.strokeRect(4,4,632,168);
 g.fillStyle=tone;g.fillRect(18,22,8,132);
 g.font='bold 34px system-ui';g.fillText(sub,45,57,560);
 g.font='800 63px system-ui';g.fillStyle='#fff';g.fillText(title,42,134,565);
 const map=new CanvasTexture(c);map.colorSpace=SRGBColorSpace;
 return mesh(parent,new PlaneGeometry(width,width*176/640),new MeshBasicMaterial({map,side:DoubleSide,toneMapped:false}),x,y,z);
}
function roaches(root){
 const parts=[];
 const part=(g,x,y,z,a)=>parts.push(g.rotateY(a).translate(x,y,z).toNonIndexed());
 part(new SphereGeometry(.072,8,5).scale(1,.65,1.85),0,0,0,0);
 for(const sign of [-1,1]){
  for(const z of [-.07,0,.07])part(new BoxGeometry(.13,.014,.014),sign*.078,-.026,z,-sign*z*8);
  part(new BoxGeometry(.016,.013,.14),sign*.05,.008,-.158,-sign*.38);
 }
 const pool=new InstancedMesh(mergeGeometries(parts),new MeshStandardMaterial({color:0x512113}),6);
 parts.forEach(p=>p.dispose());root.add(pool);pool.frustumCulled=false;
 return pool;
}
function spawn(ctx,root,x,z,shirt,role='student'){
 const actor=new CharacterAdapter({role:'student',shirt,skin:shirt%2?0xb57548:0xeeb586});
 const record={root:actor.root,actor,role,react:()=>{actor.play('Stumble');record.delay=.9;},delay:0};
 actor.root.position.set(x,0,z);root.add(actor.root);ctx.actors.add(record);
 return record;
}
function apron(parent){
 const g=new Group();parent.add(g);
 box(g,0x0b806e,0,0,0,.42,.54,.032);
 box(g,0xf6eecf,0,-.08,.02,.26,.15,.012);
 for(const s of [-1,1])box(g,0x0b806e,.08*s,.36,0,.034,.22,.022).rotation.z=s*.35;
 return g;
}
function shiftStand(ctx,root,tone){
 box(root,0x0f6d64,0,.47,0,2.05,.94,.64);
 box(root,0xf9dfb3,0,.956,0,2.17,.08,.72);
 for(let i=0;i<10;i++)box(root,i%2?0xfeeed5:0xdc574b,i*.22-.99,2.33,0,.22,.10,.91);
 const tea=mesh(root,new CylinderGeometry(.098,.071,.20,16),0xd48138,0,1.107,0);
 const lid=mesh(root,new CylinderGeometry(.107,.105,.022,16),0xffefcf,0,1.218,0);
 box(lid,0x318cc9,0,.09,0,.018,.19,.018).rotation.z=.2;
 const puddle=mesh(root,new CylinderGeometry(.23,.23,.005,16),0xab521a,-.19,1.002,0);
 puddle.scale.z=.54;puddle.visible=false;
 // Side panel + actual apron peg, visible to the player behind the counter.
 box(root,0x17485b,.91,1.38,-.32,.38,.82,.07);
 box(root,0xffcb59,.91,1.65,-.43,.05,.055,.23);
 const hanging=apron(root);hanging.position.set(.91,1.26,-.48);hanging.scale.setScalar(.86);
 const coworker=spawn(ctx,root,-.82,-.75,0x277d8c,'coworker'),staff=coworker.actor;
 staff.root.rotation.y=.52;
 const device=box(staff.sockets.right,0x162438,0,-.05,.01,.108,.182,.024);
 box(device,flat(0x8ddcfa),0,0,.014,.097,.168,.005);
 staff.play('Scroll',true);
 let customer,elapsed=0,seen=-1,spillAt=0;
 return {coworker,hanging,tick(dt,s,d){
  if(s&&!customer){
   customer=spawn(ctx,root,.03,.92,0xcc884a);
   customer.actor.root.rotation.y=Math.PI;
  }
  hanging.visible=!s;
  // Shift the phone-scrolling coworker beside the register, in view of the
  // reverse counter camera even on a narrow screen.
  staff.root.position.set(s?-.68:-.82,0,s?.52:-.75);
  if(customer)customer.actor.root.visible=!!s;
  const active=s&&s.wake>s.age;
  if(active)device.visible=false;else device.visible=true;
  if(!s&&d>16){staff.standby(true);return;}
  staff.standby(false);elapsed+=dt;
  if(s||elapsed>.06){
   coworker.delay=Math.max(0,coworker.delay-elapsed);
   if(!coworker.delay)staff.play(active?'Chat':'Scroll',true);
   staff.root.rotation.y=s?(active?2.84:2.25):.52;
   staff.update(elapsed);elapsed=0;
  }
  puddle.visible=!!s&&s.spill>s.age;
  if(!s){seen=-1;return;}
  tea.material.color.setHex(s.recipe[0]?0x62311f:0xd48138);
  if(s.customer!==seen||s.spill!==spillAt){
   seen=s.customer;spillAt=s.spill;
   customer.actor.play(puddle.visible?'Stumble':s.notice.startsWith('Boss')?'Despair':'Point');
  }
  customer.actor.update(dt);
 },dispose(){if(customer){ctx.actors.delete(customer);customer.actor.dispose();}ctx.actors.delete(coworker);staff.dispose();}};
}
export function buildStand(ctx,desc){
 const [site,kind,,,title,tone,sub]=desc,root=new Group();
 root.name='Campus arcade · '+title;root.position.copy(standOrigin(ctx,desc));
 root.rotation.y=sites[site][2]+(site==='yum'||site==='library'?Math.sign(-desc[2])*Math.PI/2:0);ctx.world.add(root);
 const shift=kind==='shift',dance=kind==='dance',stomp=kind==='stomp';
 const top=shift?2.05:dance?1.98:1.53,bz=shift?0:-1.07;
 for(const x of [-.96,.96])box(root,0x11344c,x,top*.51,bz,.06,top*1.02,.065);
 const sign=label(root,title,sub,tone,2.05,0,top,bz+.04);
 const target=sign.getWorldPosition(new Vector3());
 const hook=new Vector3(.91,1.43,-.48);
 const tiles=[],students=[];
 let bugs,bin,shoe,shop;
 if(shift)shop=shiftStand(ctx,root,tone);
 else{
  box(root,0x09243b,0,.045,0,2.12,.09,2.12);
  if(dance||stomp)for(let i=0;i<9;i++){
   const tile=box(root,flat(0x235576),.65*(i%3-1),.10,.65*(Math.floor(i/3)-1),.61,.028,.61);
   tiles.push(tile);
  }
  if(stomp)bugs=roaches(root);
  if(kind==='bin'){
   bin=binModel();bin.scale.setScalar(.72);bin.position.set(0,.105,.38);root.add(bin);
   shoe=new Group();root.add(shoe);
   const sole=mesh(shoe,new CylinderGeometry(.104,.104,.041,18),0x1684ee,0,0,0);
   sole.scale.z=1.8;
   for(const side of [-1,1])box(shoe,0xfef5c6,side*.04,.042,-.02,.03,.04,.16).rotation.y=side*.58;
   shoe.position.set(0,.13,.81);
  }
 }
 const dummy=new Object3D(),eye=new Vector3(),aim=new Vector3();
 function frame(s){
  const {camera}=ctx,ratio=Math.min(1,camera.aspect);
  const lens=1/Math.tan(camera.fov*Math.PI/360);
  const reach=Math.max(1.95,1.24*lens/ratio);
  if(stomp){eye.set(0,reach+.15,.2);aim.set(0,.12,0);}
  else if(shift){eye.set(0,1.58,-Math.min(2.3,Math.max(1.15,.92*lens/ratio)));aim.set(0,1.35,0);}
  else{eye.set(0,dance?2.24:1.85,reach+(dance?.64:.32));aim.set(0,dance?.98:.55,0);}
  root.localToWorld(eye);root.localToWorld(aim);
  camera.position.copy(eye);camera.lookAt(aim);camera.updateMatrixWorld();
 }
 function tick(dt,s,d){
  root.visible=d<28||!!s;
  if(shop)shop.tick(dt,s,d);
  if(!root.visible)return;
  sign.visible=!s;
  if(s)frame(s);
  if(bugs){
   bugs.count=0;
   if(!s)return;
   const flags=stompState(s);
   for(const [i,tile] of tiles.entries()){
    const show=s.round===1?i<6&&!(s.hits&(1<<i)):i===s.tile;
    tile.material.color.setHex(flags.red?0xc33251:show?0x65f2d5:flags.slide?0x2a86b4:0x1c4660);
    if(!show)continue;
    const p=bugAt(s,i);
    dummy.position.set(p.x,.18+p.y,p.z);dummy.rotation.y=s.age*3+i;dummy.updateMatrix();
    bugs.setMatrixAt(bugs.count++,dummy.matrix);
   }
   bugs.instanceMatrix.needsUpdate=true;
  }
  if(bin){
   const end=.38-(s?.round??0)*.25;
   bin.position.z+=(end-bin.position.z)*(1-Math.exp(-11*dt));
   const shot=s?.shot,t=shot?Math.min(1,(s.age-shot.start)/.86):0;
   shoe.position.set(shot&&!shot.hit?Math.sign(shot.delta)*.51*t:0,.17+.28*t+4.28*t*(1-t),.84+(bin.position.z-.84)*t);
   shoe.rotation.x=t*Math.PI*2;
  }
  if(dance){
   if(s&&!students.length)for(let j=0;j<3;j++)students.push(spawn(ctx,root,(j-1)*.74,-.32,[0x198f9d,0xf59961,0xb3689f][j]));
   const beat=s?(s.age-s.next)/.85:0,accent=ctx.state.scene.festival;
   const light=s?[3,1,7,5][wave[s.index]]:4;
   tiles.forEach((tile,i)=>tile.material.color.setHex(i===light?0x8df9e1:accent?(i%2?0xdb344e:0xf69d2d):i%2?0x304b8c:0x1a355f));
   students.forEach(({actor},i)=>{
    actor.root.visible=!!s;if(!s)return;
    const join=Math.min(1,s.age*.72),sway=ctx.state.scene.reduceMotion?0:Math.sin(beat*Math.PI*2);
    actor.root.position.x=(i-1)*(1.35-.61*join)+sway*.09;
    actor.root.position.y=.118+Math.abs(sway)*.08;
    actor.root.rotation.z=sway*.14;
    actor.play('Laugh',true);actor.update(dt);
   });
  }
 }
 return {root,target,kind,title,tick,shop,hook,tiles,dispose(){
   shop?.dispose();for(const record of students){ctx.actors.delete(record);record.actor.dispose();}
   root.removeFromParent();root.traverse(o=>{if(o instanceof Mesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose();if(o instanceof InstancedMesh)o.dispose();}});
 }};
}
