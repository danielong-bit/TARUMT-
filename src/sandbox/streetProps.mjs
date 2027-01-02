import {
 Matrix4,Quaternion,Vector3,
 BoxGeometry,CanvasTexture,Color,CylinderGeometry,DoubleSide,Float32BufferAttribute,
 Shape,ExtrudeGeometry,Group,Mesh,MeshBasicMaterial,MeshStandardMaterial,Object3D,PlaneGeometry,RingGeometry,SRGBColorSpace
} from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

import {studentScreen} from './studentScreen.mjs';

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
  add,
  bake(){
   const arrays=shapes.some(g=>!g.index)?shapes.map(g=>g.index?g.toNonIndexed():g):shapes;
   const result=new Mesh(mergeGeometries(arrays),new MeshStandardMaterial({vertexColors:true,side:DoubleSide}));
   shapes.forEach(s=>s.dispose());return result;
  }
 };
}
export function broom(actor){
 const kit=parts();
 kit.box(0xf9bc5b,0,.14,0,.028,1.39,.028);
 kit.box(0x144250,0,.8,0,.036,.16,.036);
 kit.box(0xff9646,0,.86,0,.41,.065,.1);
 for(let i=-5;i<=5;i++)kit.box(i%2?0x343d59:0x253048,i*.036,.942,0,.032,.135,.084);
 const obj=kit.bake();
 obj.name='Cleaner · broom';
 const root=actor.root;
 actor.sockets.left.add(obj);
 const grip=new Vector3(),axis=new Vector3(),cross=new Vector3(),flat=new Vector3(),basis=new Matrix4(),inverse=new Quaternion();
 // Work in body space so the grip stays in the hand while the brush skims the tiles.
 return time=>{
  const socket=obj.parent;
  root.worldToLocal(socket.getWorldPosition(grip));
  axis.set(grip.x+.21*Math.sin(4.13*time),.036,.57).sub(grip);
  obj.scale.y=axis.length()/1.0095;
  axis.normalize();
  cross.set(axis.y,-axis.x,0).normalize().negate();
  flat.crossVectors(cross,axis);
  basis.makeBasis(cross,axis,flat);
  obj.quaternion.setFromRotationMatrix(basis);
  inverse.identity();
  for(let joint=socket;joint&&joint!==root;joint=joint.parent)inverse.premultiply(joint.quaternion);
  obj.quaternion.premultiply(inverse.invert());
 };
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
export function smartphone(owner,hour){
 const group=new Group(),kit=parts();
 function plate(w,h,r,d,z,color,x=0,y=0){
  const s=new Shape();
  s.moveTo(-w+r,-h);s.lineTo(w-r,-h);s.quadraticCurveTo(w,-h,w,-h+r);
  s.lineTo(w,h-r);s.quadraticCurveTo(w,h,w-r,h);
  s.lineTo(-w+r,h);s.quadraticCurveTo(-w,h,-w,h-r);
  s.lineTo(-w,-h+r);s.quadraticCurveTo(-w,-h,-w+r,-h);
  kit.add(new ExtrudeGeometry(s,{depth:d,curveSegments:5,bevelEnabled:false}),color,x,y,z);
 }
 plate(.049,.098,.014,.012,-.006,0x91a2b9);
 plate(.048,.097,.014,.002,.006,0x080d16);
 plate(.048,.097,.014,.001,-.007,0x354761);
 plate(.022,.024,.008,.004,-.011,0x192739,.021,.065);
 for(const [x,y] of [[.011,.076],[.031,.055]]){
  plate(.009,.009,.009,.002,-.013,0x020510,x,y);
  plate(.005,.005,.005,.001,-.014,0x31456a,x,y);
 }
 plate(.004,.004,.004,.001,-.012,0xffeacc,.031,.076);
 for(const y of [.019,.042])kit.box(0x93a8c6,-.049,y,0,.003,.018,.006);
 kit.box(0x93a8c6,.049,.018,0,.003,.027,.006);
 const screen=art(400,860,()=>{}),app=studentScreen(screen.map.image,Math.floor(Math.random()*3),owner,hour);
 screen.alphaTest=.5;screen.map.anisotropy=4;
 app.draw(hour);
 const glass=new Mesh(new PlaneGeometry(.09,.187),screen);glass.position.z=.0082;
 group.add(kit.bake(),glass);
 const ring=new Mesh(new RingGeometry(.185,.212,24),new MeshBasicMaterial({
  color:0x69eafa,transparent:true,depthWrite:false,toneMapped:false,side:DoubleSide
 }));
 ring.rotation.x=-Math.PI/2;ring.visible=false;
 return {group,ring,screen,app};
}
export function releaseProp(obj){
 obj.removeFromParent();obj.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose();});
}
