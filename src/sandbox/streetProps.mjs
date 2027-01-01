import {
 BoxGeometry,CanvasTexture,Color,CylinderGeometry,DoubleSide,Float32BufferAttribute,
 Group,Mesh,MeshBasicMaterial,MeshStandardMaterial,Object3D,PlaneGeometry,RingGeometry,SRGBColorSpace
} from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Merge the coloured parts of each small prop at construction time.
function parts(){
 const shapes=[],frame=new Object3D();
 function add(geometry,tint,x,y,z){
  frame.position.set(x,y,z);frame.updateMatrix();geometry.applyMatrix4(frame.matrix);
  const rgb=new Color(tint),data=new Float32Array(geometry.attributes.position.count*3);
  for(let i=0;i<data.length;i+=3)rgb.toArray(data,i);
  geometry.setAttribute('color',new Float32BufferAttribute(data,3));shapes.push(geometry);
 }
 return {
  box:(t,x,y,z,w,h,d)=>add(new BoxGeometry(w,h,d),t,x,y,z),
  drum:(t,y,r,b,h,open=false)=>add(new CylinderGeometry(r,b,h,20,1,open),t,0,y,0),
  bake(){
   const result=new Mesh(mergeGeometries(shapes),new MeshStandardMaterial({vertexColors:true,side:DoubleSide}));
   shapes.forEach(s=>s.dispose());return result;
  }
 };
}
export function broom(){
 const kit=parts();
 kit.box(0xf9bc5b,0,.14,0,.028,1.39,.028);
 kit.box(0x144250,0,.8,0,.036,.16,.036);
 kit.box(0xff9646,0,.86,0,.41,.065,.1);
 for(let i=-5;i<=5;i++)kit.box(i%2?0x343d59:0x253048,i*.036,.942,0,.032,.135,.084);
 const obj=kit.bake();
 obj.rotation.x=Math.PI+.15;obj.position.x=-.045;return obj;
}
function art(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'));
 const map=new CanvasTexture(c);map.colorSpace=SRGBColorSpace;
 return new MeshBasicMaterial({map,toneMapped:false});
}
export function binModel(){
 const kit=parts(),rim=0x18b5a5;
 kit.drum(0x164457,.47,.36,.29,.91,true);kit.drum(0x071623,.68,.34,.34,.02);
 kit.drum(rim,.924,.386,.38,.078,true);kit.drum(0x071729,.066,.31,.31,.1);
 kit.drum(0x93ddd5,.23,.322,.318,.024,true);
 const bin=kit.bake();
 const material=art(256,240,c=>{
  c.fillStyle='#12374a';c.fillRect(0,0,256,240);
  c.fillStyle='#ecffef';c.textAlign='center';c.font='800 33px system-ui';c.fillText('RUBBISH',128,203);
  c.fillRect(83,70,90,84);c.fillRect(69,50,118,12);c.fillRect(109,32,38,13);
  c.fillStyle='#12374a';for(const x of [100,124,148])c.fillRect(x,81,8,60);
 });
 for(let i=0;i<3;i++){
  const sign=new Mesh(new PlaneGeometry(.338,.317),material);
  const a=i*2*Math.PI/3;sign.position.set(Math.sin(a)*.35,.59,Math.cos(a)*.35);sign.rotation.y=a;bin.add(sign);
 }
 return bin;
}
export function smartphone(){
 const type=Math.floor(Math.random()*3),group=new Group();
 const screen=art(192,368,c=>{
  const color=['#1374cc','#019e56','#a048e3'][type];
  c.fillStyle='#f2fcff';c.fillRect(0,0,192,368);c.fillStyle=color;c.fillRect(0,0,192,95);
  c.fillStyle='white';c.font='bold 14px system-ui';c.fillText('08:03',12,21);
  c.font='bold 26px system-ui';c.fillText(['TAR UMT','GrabFood','Tile Dash'][type],11,66);
  c.fillStyle='#152b4c';c.font='bold 21px system-ui';c.fillText(['Attendance','Nasi lemak','Score  1,234'][type],11,130);
  for(let j=0;j<7;j++)for(let i=0;i<7;i++){
   c.fillStyle=type===2?['#ef5981','#ffb03d','#6137aa','#2bd3dc'][(i+j*j)%4]:type===1?['#70a152','#ebe093','#b85334'][(i*i+j)%3]:
    ((i*i+j*3+i*j)%5<3?'#0b426c':'#d3ecff');
   c.fillRect(28+i*20,148+j*20,18,18);
  }
  c.fillStyle=color;c.fillRect(16,308,160,42);c.fillStyle='white';c.font='bold 17px system-ui';
  c.fillText(['Scan to sign in','Order now','Play again'][type],33,335);
 });
 const body=new Mesh(new BoxGeometry(.104,.192,.016),new MeshStandardMaterial({color:0x19223f}));
 const glass=new Mesh(new PlaneGeometry(.095,.177),screen);glass.position.z=.009;
 group.add(body,glass);
 const ring=new Mesh(new RingGeometry(.185,.212,24),new MeshBasicMaterial({
  color:0x69eafa,transparent:true,depthWrite:false,toneMapped:false,side:DoubleSide
 }));
 ring.rotation.x=-Math.PI/2;ring.visible=false;
 return {group,ring,screen};
}
export function releaseProp(obj){
 obj.removeFromParent();obj.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose();});
}
