import {campusProfile as ground} from '../campus-height.mjs';
import {gateLocal,streetPoint} from '../campus-packs/campus-road-plan.mjs';
import {fencePanelPlan,fenceV} from '../gate-frontage-fence.mjs';

const limestone='#dfded4',iron='#485961';
export function gateStreet(plan,box){
 const a=plan.gates[0].bearing,yaw=a+Math.atan(.045);
 const part=(u,v,h,w,b,d,color,angle=a)=>{
  const [x,z]=gateLocal(u,v);box(x,ground(x,z)+h,z,w,b,d,color,angle);
 };
 // Retain both openings in the photo-matched west fence. Continue low
 // railings beside the courts with short sections to follow the terrain.
 const panels=fencePanelPlan();
 const extensions=[[-78,-46]];
 // The registered Arena-side service drive owns its own east boundary.
 if(!plan.roads.some(r=>r[3]==='arena-frontage-drive'))extensions.push([14.7,35.5]);
 for(const [start,end] of extensions){
  const n=Math.ceil((end-start)/2.55);
  for(let j=0;j<n;j++)panels.push([start+(end-start)*j/n,start+(end-start)*(j+1)/n]);
 }
 for(const [lo,hi] of panels){
  const m=(lo+hi)/2;
  part(lo,fenceV(lo),.64,.3,2.39,.35,limestone,yaw);
  part(lo,fenceV(lo),1.86,.42,.13,.44,'#f0eede',yaw);
  part(m,fenceV(m),.06,hi-lo+.03,.96,.22,limestone,yaw);
  for(const h of [.58,1.57])part(m,fenceV(m),h,hi-lo,.085,.12,iron,yaw);
  for(let j=1;j<10;j++){
   const u=lo+(hi-lo)*j/10;
   part(u,fenceV(u),1.1,.045,1.16,.05,iron,yaw);
  }
 }
 for(const [u,v,s] of [[-13.9,13.2,1],[20.8,13.1,-1],[-31.7,34.98,1],[25.7,32.36,-1],[-50,15,1],[-69,16,1]]){
  part(u,v,3.55,.12,8,.12,iron);
  part(u+s*.54,v,7.44,1.16,.1,.12,iron);
  part(u+s*1.05,v,7.39,.47,.16,.31,limestone);
 }
 for(const s of [-1,1]){
  part(s*8.7,8.7,.04,.33,.38,11.2,limestone);
  part(s*8.7,8.7,.36,.76,.53,10.9,'#536f42');
  part(s*7.77,5.2,1.25,.11,2.6,.11,iron);
  part(s*7.77,5.2,2.25,1.1,1.25,.13,'#253956');
  for(const h of [2.02,2.3,2.55])part(s*7.77,5.28,h,.74,.06,.025,limestone);
 }
}
export function streetPaint(g,line){
 const road=(u,t)=>streetPoint(u,t);
 for(const [l,r] of [[-89,-12],[13,37]]){
  for(const s of [-1,1]){
   const band=(off,width,tint,dash)=>line([road(l,s*off),road(r,s*off)],width,tint,dash);
   band(7.84,.4,'#555958');band(7.4,.18,'#f0e8d6');
   band(8.2,.36,'#4a5352');band(8.2,.36,'#eee7d3',[1.45,1.45]);
   band(3.74,.16,'#ecebe3',[2.9,4.2]);
   band(1.8,.42,'#22293514');band(5.45,.41,'#22293517');
  }
 }
 const stripe=(u,v,x,z,width,tint)=>line([gateLocal(u,v),gateLocal(x,z)],width,tint);
 stripe(0,13,0,26,1,'#6b706e');
 g.save();g.beginPath();
 for(const p of [[-7.2,17.3],[12.2,17.3],[12.2,27.6],[-7.2,27.6]])g.lineTo(...gateLocal(...p));
 g.closePath();g.strokeStyle='#e7bc59';g.lineWidth=.35;g.stroke();g.clip();
 for(let x=-18;x<24;x+=4.9)for(const side of [-1,1])stripe(x,17,x+side*11,28,.17,'#e6bb59');
 g.restore();
 for(let i=-6;i<=6;i++)stripe(i,10.7,i,13.6,.49,'#edeadf');
 for(const s of [-1,1]){
  stripe(1.4*s,-6,1.4*s,9,.21,'#e5ba57');
  stripe(6.6*s,-6,6.6*s,10,.22,'#edebdb');
 }
}

// The surveyed gate pad is level. Give the short approach its own surface
// so a street-level camera can resolve the paint without a huge world map.
export function apron(T,gate,lite){
 const c=document.createElement('canvas'),scale=lite?28:46;
 c.width=14*scale;c.height=22*scale;
 const g=c.getContext('2d'),image=g.createImageData(c.width,c.height);
 let seed=32833;
 const rng=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 for(let i=0;i<image.data.length;i+=4){
  const value=102+(rng()-.5)*44;
  image.data[i]=value-4;image.data[i+1]=value;image.data[i+2]=value+2;image.data[i+3]=255;
 }
 g.putImageData(image,0,0);
 g.scale(scale,scale);g.translate(7,6);
 // Gate 1 arrival is the red/grey tiled forecourt, not a uniform asphalt slab.
 // Keep the lane markings, sunken islands and approach asphalt outside it.
 const tileColors=['#af6e59','#b47761','#d2b5a2','#a8aca8','#c4c4b8','#8d9492'];
 for(let row=0;row<12;row++)for(let col=0;col<12;col++){
  const x=-6.62+col*1.10,z=-5.8+row*1.22;
  g.fillStyle=tileColors[((Math.floor(row/2)+Math.floor(col/2))%2?3:0)+(row*5+col*3)%3];
  g.fillRect(x,z,1.075,1.195);
 }

 for(let j=0;j<320;j++){
  g.beginPath();g.arc(rng()*14-7,rng()*22-6,rng()*1.35,0,Math.PI*2);
  g.fillStyle=j%2?'#d0cdb008':'#1a263009';g.fill();
 }
 for(const s of [-1,1]){
  for(let i=0;i<2;i++){
   const x=s*(3.18+i*1.61);
   const track=g.createLinearGradient(x-.53,0,x+.53,0);
   track.addColorStop(0,'#18242800');track.addColorStop(.5,'#1824282b');track.addColorStop(1,'#18242800');
   g.fillStyle=track;g.fillRect(x-.53,-6,1.06,22);
  }
  g.fillStyle='#eee9da';g.fillRect(s*6.64-.065,-6,.13,16);
  g.fillStyle='#cfad54';g.fillRect(s*1.46-.063,-6,.126,15.7);
  g.fillStyle='#e5e5db';g.fillRect(4.07*s-2.36,9.54,4.72,.24);
 }
 g.fillStyle='#e9e8dc';
 for(let i=-6;i<=6;i++)g.fillRect(i-.23,10.7,.46,2.9);
 for(let j=0;j<15000;j++){
  g.fillStyle='#6265674d';g.fillRect(rng()*14-7,rng()*22-6,.02+rng()*.05,.02+rng()*.05);
 }
 g.fillStyle='#1825344e';g.beginPath();g.ellipse(2.5,1.54,10.5,3.03,0,0,Math.PI*2);g.fill();
 const shade=g.createRadialGradient(0,.5,.8,0,.5,4.4);
 shade.addColorStop(0,'#151f29b0');shade.addColorStop(1,'#111a2000');
 g.fillStyle=shade;g.fillRect(-5,-5,10,10);
 // Feather the change from fine aggregate into the campus road surface.
 const blend=g.createLinearGradient(0,-6,0,16);
 for(const [t,alpha] of [[0,0],[.25,1],[.84,1],[1,0]])blend.addColorStop(t,'rgba(0,0,0,'+alpha+')');
 g.globalCompositeOperation='destination-in';g.fillStyle=blend;g.fillRect(-7,-6,14,22);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
 const mat=new T.MeshLambertMaterial({map:tex,transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const mesh=new T.Mesh(new T.PlaneGeometry(14,22).rotateX(-Math.PI/2),mat);
 const [x,z]=gateLocal(0,5);
 mesh.position.set(x,.024,z);mesh.rotation.y=gate.bearing;mesh.name='Jalan Malinja · Gate 1 approach';
 return mesh;
}

// The Blender gate has a closed row of cones, with bases and bands batched
// into other meshes. Move all three parts together on the overview copy.
export function openArrivalLane(T,gate){
 gate.updateMatrixWorld(true);
 const v=new T.Vector3();
 gate.traverse(mesh=>{
  if(!mesh.isMesh||!/Graphite_powder|Ivory_sign|Traffic_cone/.test(mesh.name))return;
  const geo=mesh.geometry,positions=geo.attributes.position;
  const inverse=mesh.matrixWorld.clone().invert();
  for(let i=0;i<positions.count;i++){
   v.fromBufferAttribute(positions,i).applyMatrix4(mesh.matrixWorld);
   const x=Math.abs(v.x),side=Math.sign(v.x);
   if(v.y>.55||v.z<2.55||v.z>3.2||x<2.8||x>6.45)continue;
   const n=Math.round((x-3.02)/1.07);
   if(n===0)v.x-=side*.36;
   else{
    v.x+=side*(5.58-(3.02+n*1.07));
    v.z+=1.25*(n-2);
   }
   v.applyMatrix4(inverse);
   positions.setXYZ(i,v.x,v.y,v.z);
  }
  positions.needsUpdate=true;
  geo.computeBoundingBox();geo.computeBoundingSphere();
 });
 return gate;
}
