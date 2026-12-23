import {campusProfile as ground} from '../campus-height.mjs';
import {OFFICIAL_PARKING} from '../campus-packs/official-parking.mjs';
import {LOT_PLANS,bayCorners,parkingThroat} from '../campus-packs/official-parking-layout.mjs';

// Paint on the height field itself. No near-coplanar road decals on slopes.
const extent=[-380,-258,880,516];
export function landscape(T,plan,lite,rng,box,tree){
 const [left,top,w,d]=extent, pixels=lite?3:4;
 const c=document.createElement('canvas');
 c.width=Math.round(w*pixels);c.height=Math.round(d*pixels);
 const g=c.getContext('2d',{willReadFrequently:true});
 g.scale(c.width/w,c.height/d);g.translate(-left,-top);
 g.fillStyle='#aec47f';g.fillRect(left,top,w,d);
 g.lineCap='round';g.lineJoin='round';
 function path(points){
  g.beginPath();
  for(const [x,z] of points)g.lineTo(x,z);
 }
 function line(points,width,fill,dash=[]){
  path(points);g.lineWidth=width;g.strokeStyle=fill;g.setLineDash(dash);g.stroke();g.setLineDash([]);
 }
 function rect(x,z,width,depth,fill,angle=0){
  g.save();g.translate(x,z);g.rotate(-angle);g.fillStyle=fill;
  g.fillRect(-width/2,-depth/2,width,depth);g.restore();
 }
 function patch(x,z,r,fill){
  g.fillStyle=fill;g.beginPath();g.arc(x,z,r,0,Math.PI*2);g.fill();
 }
 for(let i=0;i<11000;i++){
  const x=left+rng()*w,z=top+rng()*d;
  patch(x,z,1+rng()*13,i%2?'#5276520c':'#eddd930e');
 }
 for(const {x,z,w,d,yaw} of plan.wings)rect(x,z,w+3.6,d+3.6,'#ded6bf',yaw);
 for(const {x,z,width,depth} of plan.courts)rect(x,z,width+2.3,depth+2.7,'#d2c5aa');
 rect(70,-91,30.1,22,'#e3decc');
 line([[0,-12.5],[0,12.5]],64,'#ded5bc');
 // Terrain outside the campus is intentionally quieter than its core.
 const context=[
  [[-366,-176],[-243,-161],[-191,-148],[-96,-144],[22,-147],[169,-158],[320,-159],[409,-145]],
  [[-362,-170],[-296,-112],[-244,-38],[-213,49],[-162,152],[-121,234]],
  [[-311,99],[-218,92],[-150,99]],
  [[-245,160],[-187,139],[-158,143]]
 ];
 const {roads,index}=plan;
 for(const pts of context)line(pts,7,'#b2b2a4');
 for(const lot of OFFICIAL_PARKING.filter(l=>l.handling==='registered')){
  path(lot.polygon);g.closePath();
  for(const ring of lot.holes){g.moveTo(...ring[0]);for(const p of ring)g.lineTo(...p);g.closePath();}
  g.fillStyle='#989c96';g.fill('evenodd');
  const throat=parkingThroat(lot);if(throat.length){path(throat);g.fill();}
 }
 for(const [kind,pts,width] of roads)line(pts,width+(kind==='road'?2.7:1),'#c8c5a9');
 for(const [kind,pts,width] of roads)line(pts,width+(kind==='road'?1.9:.58),'#e6dfc9');
 const motor=roads.filter(([kind])=>kind==='road');
 for(const [,pts,width] of motor)line(pts,width+.47,'#f3edd7');
 for(const [,pts,width] of motor)line(pts,width,'#878c8b');
 g.lineCap='butt';
 for(const [,pts,width] of motor){
  if(width>4)line(pts,.18,'#f6eed6',[2.2,2.5]);
 }
 for(const {road,t} of index.crossings){
  for(let v=-road.half+.65;v<road.half-.25;v+=.83)line([road.at(t-1.32,v),road.at(t+1.32,v)],.4,'#fff9e8');
 }
 for(const {bays} of LOT_PLANS)for(const bay of bays){
  const {x,z,w,d,yaw}=bay;
  line(bayCorners(bay),.12,'#ede7d2');
  if(w<2||rng()<.28)continue;
  const color=['#f4f2e9','#b9c2c7','#e5e8ec','#395579','#b54b48','#5c6972'][Math.floor(rng()*6)];
  const y=ground(x,z);
  rect(x+.33,z+.29,2.3,4.25,'#34494988',yaw);
  box(x,y+.44,z,1.77,1,Math.min(4,d-.4),color,yaw);
  box(x,y+1,z,1.59,.64,2.52,'#405663',yaw);box(x,y+1.34,z,1.5,.12,1.72,color,yaw);
 }
 // Use the painted footprints as an exclusion mask for the tree scatter.
 const data=g.getImageData(0,0,c.width,c.height).data;
 function grass(x,z){
  const i=(Math.floor((z-top)*c.height/d)*c.width+Math.floor((x-left)*c.width/w))*4;
  return data[i+1]>data[i]+6&&data[i+1]>data[i+2]+32;
 }
 const stamp=document.createElement('canvas');stamp.width=stamp.height=64;
 const s=stamp.getContext('2d'),grad=s.createRadialGradient(32,32,0,32,32,32);
 grad.addColorStop(0,'#223626a6');grad.addColorStop(.53,'#293e307e');grad.addColorStop(1,'#26352d00');
 s.fillStyle=grad;s.fillRect(0,0,64,64);
 function shade(x,z,rx,rz=rx){g.drawImage(stamp,x-rx,z-rz,rx*2,rz*2);}
 for(const {x,z,w,d,h,yaw} of plan.wings){
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const pts=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+i*c*w*.5+j*s*d*.5,z+j*c*d*.5-i*s*w*.5]);
  // Project the roof and its four sides together so overlaps stay a single tone.
  g.beginPath();
  for(let i=0;i<4;i++){
   const a=pts[i],b=pts[(i+1)%4],dx=h*.47,dz=h*.29;
   if((b[0]-a[0])*dz-(b[1]-a[1])*dx>=0)continue;
   g.moveTo(...a);g.lineTo(...b);g.lineTo(b[0]+dx,b[1]+dz);g.lineTo(a[0]+dx,a[1]+dz);g.closePath();
  }
  g.fillStyle='#263a5260';g.fill();
  rect(x,z,w+1.8,d+1.8,'#24352e24',yaw);
 }
 g.lineCap='round';line([[7,-7],[7,19]],63,'#24344361');
 const cells=new Set(),green=['#649347','#85ad56','#458252','#609650','#99b858','#558441','#739f48','#3d794d'];
 // Use local seeds so moving a wall does not change trees across campus.
 function localRandom(seed){
  return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 }
 function plant(x,z,r,blossom=false){
  const key=Math.floor(x/3)*512+Math.floor(z/3);
  if(cells.has(key)||!grass(x,z)||!grass(x-r*.57,z)||!grass(x+r*.57,z)||!grass(x,z-r*.57)||!grass(x,z+r*.57))return;
  cells.add(key);
  const rng=localRandom(Math.imul(key,2246822519));
  const y=ground(x,z),height=r*(1.1+rng()*.5),tint=blossom?(rng()<.5?'#f1a8b4':'#ffc3c2'):green[Math.floor(rng()*green.length)];
  shade(x,z,r*1.28);shade(x+.89*r,z+.56*r,r*1.5,r*1.32);
  if(r>1.25)box(x,y+height*.45,z,.26,height+1.15,.26,'#726345');
  tree(x,y+height,z,r,r*(.82+rng()*.48),r,tint,rng()*6);
  if(r>1.9&&!lite)tree(x-.58*r,y+height*.86,z+r*.32,r*.66,r*.73,r*.62,tint,rng()*6);
 }
 for(const [index,[,pts,width,id]] of roads.entries()){
  const rng=localRandom(83742+index*711);
  const flower=/gate1-to-library|red-bricks-front|library-south|gate1-arena|east-campus|a-dropoff/.test(id);
  for(let i=1;i<pts.length;i++){
   const [x,z]=pts[i-1],dx=pts[i][0]-x,dz=pts[i][1]-z,len=Math.hypot(dx,dz);
   for(let j=1;j<len;j+=5.1)for(const side of [-1,1]){
    const l=side*(width*.5+2.42);
    plant(x+(dx*j+dz*l)/len,z+(dz*j-dx*l)/len,1.3+rng()*.95,flower&&side===1&&rng()<.7);
   }
  }
 }
 // Flowering trumpet trees beside the main walkways.
 for(let j=0;j<11;j++){
  plant(-104+j*3.7,15.9,1.65,true);
  plant(-36.2+7.6,19-j*3.9,1.5,true);
  plant(-73-j*3.8,-58.6,1.8,true);
 }
 for(let i=0;i<(lite?4100:5850);i++){
  const x=rng()*655-264,z=rng()*332-164,forest=x>104&&x<178&&z>-132&&z<14;
  plant(x,z,forest?3+rng()*3:1.1+rng()*2.18,!forest&&rng()<.049);
 }
 for(const {x,z,type} of plan.trees??[]){
  const y=ground(x,z),r=type==='green'?2.4:1.85;
  shade(x,z,r*1.65);
  box(x,y+1.5,z,.28,3.4,.28,'#705540');
  tree(x,y+3.45,z,r,r*1.13,r,({green:'#377750',pink:'#f8a2af',gold:'#e1b945'})[type]);
 }
 // Finer random variation in grass, paving and asphalt, with stable mip levels.
 const img=g.getImageData(0,0,c.width,c.height);
 for(let i=0;i<img.data.length;i+=4){
  const k=(rng()-.5)*12;
  img.data[i]+=k;img.data[i+1]+=k;img.data[i+2]+=k;
 }
 g.putImageData(img,0,0);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const geo=new T.PlaneGeometry(w,d,lite?164:270,lite?96:158).rotateX(-Math.PI/2).translate(left+w/2,0,top+d/2);
 const p=geo.attributes.position;
 for(let i=0;i<p.count;i++)p.setY(i,ground(p.getX(i),p.getZ(i)));
 geo.computeVertexNormals();
 return new T.Mesh(geo,new T.MeshLambertMaterial({map:tex,toneMapped:false}));
}
