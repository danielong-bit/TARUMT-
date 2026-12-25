import {arena,arenaWorld,outline,trackRing,coreBrick,coreInset,floodlights} from './arena-plan.mjs';
import {arenaRoofDetails} from './sports-detail.mjs';
import {SKY} from '../sports-plan.mjs';
import {campusProfile as ground} from '../campus-height.mjs';
import {vineBay} from './arena-curtains.mjs';

const stone='#e0d9c9',steel='#6b7981',red='#b56952',glass='#274852';
const at=([x,z],y)=>[x,y,z];
const local=([x,y,z])=>{
 const [X,Z]=arenaWorld(x,z);
 return [X,y,Z];
};

function field(T,scene,box,face,H){
 const canvas=document.createElement('canvas');
 const px=20;
 canvas.width=64*px;canvas.height=96*px;
 const g=canvas.getContext('2d');
 g.translate(30*px,48*px);g.scale(px,px);
 g.fillStyle='#abaea9';g.fillRect(-30,-48,64,96);
 function ring(lane,fill){
  g.beginPath();
  for(const p of trackRing(lane))g.lineTo(...p);
  g.closePath();
  g.fillStyle=fill;g.fill();
 }
 const white='#fff8e9',u=arena.pitchW/2,v=arena.pitchD/2;
 ring(arena.lanes,'#b63f36');
 ring(0,'#376c40');
 // Keep lane edges sharp from track height and in high-angle flight.
 // Batch narrow paint ribbons with the structural faces.
 for(let i=0;i<=arena.lanes;i++){
  const r=(i>0&&i<arena.lanes)?.047:.062;
  const a=trackRing(i-r),b=trackRing(i+r),y=H+.021;
  for(let j=0;j<a.length;j++){
   const k=(j+1)%a.length;
   face(at(a[j],y),at(a[k],y),at(b[k],y),at(b[j],y),white);
  }
 }
 // Blue trackside access, sector marks and staggered lane starts.
 g.fillStyle='#27769c';g.fillRect(23.99,-22.5,.83,53);
 g.fillRect(24.49,29.6,4.97,1.24);
 g.fillStyle=white;
 g.fillRect(18.4,24.51,5.58,.089);
 g.fillStyle=white;g.font='bold .52px sans-serif';g.textAlign='center';
 for(let i=0;i<arena.lanes;i++){
  const x=arena.inner+arena.lane*i;
  g.fillRect(x,16.7+i*1.08,arena.lane,.105);
  g.fillText(String(i+1),x+arena.lane/2,25.28);
  for(let j=0;j<4;j++)g.fillRect(x+.33,26.2+j*.65,.048,.337);
  g.fillRect(-x-arena.lane,-18+i*.8,arena.lane,.106);
 }
 for(let i=0;i<14;i++){
  g.fillStyle=i%2?'#397849':'#40804c';
  g.fillRect(-u,-v+i*v/7,2*u,v/7+.015);
 }
 g.strokeStyle=white;g.lineWidth=.12;
 g.strokeRect(-u,-v,2*u,2*v);g.fillRect(-u,-.056,2*u,.112);
 const circle=(z,r)=>{g.beginPath();g.arc(0,z,r,0,Math.PI*2);g.stroke();};
 g.fillStyle=white;circle(0,4.58);circle(0,.12);
 for(const sign of [-1,1]){
  g.strokeRect(-9.85,sign*v,19.7,-sign*8.25);g.strokeRect(-4.5,sign*v,9,-sign*2.75);
  circle(sign*(v-5.5),.1);
  g.save();g.beginPath();g.rect(-u,-v+8.25,u*2,2*v-16.5);g.clip();circle(sign*(v-5.5),4.58);g.restore();
  box(0,H+1.28,sign*v,3.8,.09,.09,white);
  for(const a of [-1.85,1.85]){
   box(a,H+.64,sign*v,.09,1.28,.09,white);
   box(a,H+.05,sign*(v+.55),.075,.07,1.1,white);
  }
 }
 const cap=new T.ShapeGeometry(new T.Shape(outline().map(([x,z])=>new T.Vector2(x,-z))));
 const {uv,position:p}=cap.attributes;
 for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+30)/64,.5+p.getY(i)/96);
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const mesh=new T.Mesh(cap.rotateX(-Math.PI/2),new T.MeshLambertMaterial({map:tex,toneMapped:false}));
 mesh.position.set(arena.x,H,arena.z);mesh.rotation.y=arena.yaw;mesh.name='Arena · Sky Field and eight lanes';scene.add(mesh);
}

// Single repeating mesh material for the perimeter net, service enclosure and door.
function meshFence(T,scene,box,H){
 const positions=[],uv=[];
 function panel(a,b,h,posts=true){
  const len=Math.hypot(a[0]-b[0],a[1]-b[1]),yaw=Math.atan2(a[1]-b[1],b[0]-a[0]);
  for(const [u,v] of [[0,0],[1,0],[0,1],[0,1],[1,0],[1,1]]){
   positions.push(...local(at(u?b:a,H+v*h)));uv.push(u*len,v*h);
  }
  if(posts)box(...at(a,H+h*.5),.106,h,.106,steel);
  for(const y of [h*.5,h])box((a[0]+b[0])/2,H+y,(a[1]+b[1])/2,len+.04,.056,.058,steel,yaw);
 }
 const edge=outline(.27);
 for(let i=0;i<edge.length;i++){
  // The stand's rear wall closes this side of the deck.
  if(i>=26&&i<=35)continue;
  panel(edge[i],edge[(i+1)%edge.length],5.2);
 }
 const edgeX=24.51;
 const rails=[[edgeX,21],[edgeX,24.2],[edgeX,27.5],[edgeX,30.72],[26.39,30.72]];
 for(let j=1;j<rails.length;j++)panel(rails[j-1],rails[j],4.2);
 const hinge=rails.at(-1),leaf=[25.82,32.29];
 panel(hinge,leaf,2.55);
 box(...at(leaf,H+1.275),.065,2.55,.065,steel);
 // Retain a clear passage under the lintel, facing the middle shutter.
 box(hinge[0],H+2.1,hinge[1],.1,4.2,.1,steel);
 box(27.31,H+2.56,30.72,1.84,.095,.09,steel);
 box(27.31,H+4.2,30.72,1.84,.07,.07,steel);
 panel([28.23,30.72],[30.13,30.72],4.2);
 box(30.13,H+2.1,30.72,.09,4.2,.09,steel);
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
 const ctx=canvas.getContext('2d');ctx.fillStyle='#637680';
 for(let j=0;j<128;j+=16){ctx.fillRect(j,0,1.4,128);ctx.fillRect(0,j,128,1.4);}
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
 tex.wrapS=tex.wrapT=T.RepeatWrapping;
 const mat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false});
 const mesh=new T.Mesh(g,mat);mesh.name='Arena · ball net and open service gate';scene.add(mesh);
}

function* stands(box,face,H){
 // Keep the seven tiers, the panel banks and the brick end building
 // together as the east straight gets longer and closer to the track.
 const sx=.54,sz=1.5,X=x=>24.83+(x-20)*sx;
 const pt=([x,y,z])=>[X(x),y,z*sz];
 const layout={
  stand:{
   box:(x,y,z,w,h,d,col,a=0)=>box(X(x),y,z*sz,w*sx,h,d*sz,col,a),
   face:(a,b,c,d,col)=>face(pt(a),pt(b),pt(c),pt(d),col)
  },
  control:(x,y,z,...args)=>box(x,y,z-10,...args),
  lights:floodlights
 };
 yield* arenaRoofDetails(box,face,H,layout);
 // The south field-end brick shelter sits in the grass behind the goal.
 box(0,H+1.54,34.2,5.1,3.08,3.58,red);
 box(0,H+2,32.38,4.68,1.6,.08,glass);
 for(let j=-2;j<=2;j++)box(j*.97,H+2,32.31,.064,1.66,.09,stone);
 box(0,H+3.16,34,5.5,.2,4.27,stone);
}

export function* buildArena(T,scene,emitBox,emitFace){
 const y=ground(0,0),H=y+SKY.roof;
 const box=(x,h,z,w,b,d,color,yaw=0)=>emitBox(...local([x,h,z]),w,b,d,color,arena.yaw+yaw);
 const face=(a,b,c,d,col)=>emitFace(local(a),local(b),local(c),d?local(d):null,col);
 const rim=outline(),columns=outline(5.12),balcony=outline(5.8),core=outline(coreInset);
 const drum=new T.InstancedMesh(new T.CylinderGeometry(.42,.48,1,12),new T.MeshLambertMaterial({color:stone,toneMapped:false}),columns.length);
 drum.name='Arena · perimeter colonnade';
 for(let i=0;i<rim.length;i++){
  if(!(i%6))yield;
  const j=(i+1)%rim.length;
  const band=(a,lo,b,hi,col)=>face(at(a[i],lo),at(a[j],lo),at(b[j],hi),at(b[i],hi),col);
  const brick=coreBrick(i);
  band(core,y-2,core,H,brick?red:'#223641');
  // Glazed ground-floor bays and warm wood lintels beneath the parking decks.
  if(!brick&&i>=2&&i<=23){
   const a=core[i],b=core[j],dx=b[0]-a[0],dz=b[1]-a[1],yaw=Math.atan2(-dz,dx);
   const len=Math.hypot(dx,dz);
   const bay=(u,h,w,d,col)=>box(a[0]+u*dx-.11*dz/len,y+h,a[1]+u*dz+.11*dx/len,w,d,.11,col,yaw);
   bay(.5,1.23,len,3.61,i%3?'#35535b':'#2d4953');
   bay(.5,3.18,len,.35,'#9e623b');
   bay(.5,2.58,len,.065,'#172b32');
   for(const u of [0,.5])bay(u,1.25,.086,3.64,'#1a3036');
  }
  const [cx,cz]=arenaWorld(...columns[i]),bottom=ground(cx,cz)-.59;
  drum.setMatrixAt(i,new T.Matrix4().makeScale(1,H-bottom-.52,1).setPosition(cx,(bottom+H-.52)/2,cz));
  for(const [row,slab] of SKY.heights.slice(1,-1).entries()){
   const h=y+slab;
   band(core,h,balcony,h,'#b6a890');
   band(balcony,h-.21,balcony,h+.15,stone);
   band(balcony,h+.15,balcony,h+.72,'#657278');
   if(row&&!brick)vineBay(face,balcony[i],balcony[j],h,i,row);
  }
  band(core,H-.8,rim,H-.8,'#a89f8f');
  band(rim,H-.8,rim,H-.15,stone);
  band(rim,H-.15,rim,H,'#eee9db');
 }
 scene.add(drum);yield;
 field(T,scene,box,face,H);yield;
 yield* stands(box,face,H);
 meshFence(T,scene,box,H);
}
