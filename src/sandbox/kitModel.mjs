import {
 BoxGeometry,Color,CylinderGeometry,DoubleSide,Float32BufferAttribute,
 Group,Mesh,MeshBasicMaterial,MeshStandardMaterial,Object3D,PlaneGeometry,
 SphereGeometry
} from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {studentCard} from './studentCard.mjs';

// Bake coloured facets once per rigid part, sharing one shader across outfit and hands.
export function kitModel(brandUrl){
 const surface=new MeshStandardMaterial({vertexColors:true,roughness:.78,emissive:0x100b09});
 const frame=new Object3D(),pending=[],skin=0xce8553,ink=0x172337,cream=0xf2ede0,blue=0x1c608c;
 function add(g,color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  frame.position.set(x,y,z);frame.rotation.set(rx,ry,rz);frame.scale.set(w,h,d);frame.updateMatrix();
  g.applyMatrix4(frame.matrix);
  const rgb=new Color(color),values=new Float32Array(g.attributes.position.count*3);
  for(let i=0;i<values.length;i+=3)rgb.toArray(values,i);
  g.setAttribute('color',new Float32BufferAttribute(values,3));pending.push(g);
 }
 const box=(...args)=>add(new BoxGeometry(),...args);
 const oval=(...args)=>add(new SphereGeometry(.5,14,9),...args);
 const tube=(top,bottom,...args)=>add(new CylinderGeometry(top,bottom,1,16),...args);
 function finish(){
  const mesh=new Mesh(mergeGeometries(pending),surface);
  for(const g of pending)g.dispose();
  pending.length=0;return mesh;
 }
 function tee(){
  tube(.53,.48,blue,0,.255,.018,.47,.49,.353);
  tube(.49,.5,0x16456c,0,.016,.018,.47,.026,.36);
  return finish();
 }
 function thigh(short){
  const cloth=short?0xb69362:ink;
  tube(.51,.41,cloth,0,short?-.37:-.48,0,.224,short?.78:1,.264);
  if(short){
   tube(.423,.427,0x947349,0,-.735,0,.224,.066,.264);
   tube(.5,.44,skin,0,-.87,0,.172,.31,.184);
  }else tube(.48,.49,0x273447,0,-.84,0,.212,.06,.24);
  return finish();
 }
 function lower(short){
  const c=short?skin:ink;
  oval(c,0,-.025,0,.169,.359,.184);
  tube(.52,.35,c,0,-.5,0,.159,.99,.187);
  oval(c,0,-.36,.015,.15,.63,.162);
  if(!short)tube(.44,.46,0x2b394c,0,-.935,0,.16,.13,.18);
  return finish();
 }
 function shoe(short,s){
  if(short){
   oval(0x122239,0,.021,-.068,.148,.041,.299);
   oval(skin,0,.07,-.037,.111,.111,.201);
   oval(skin,0,.057,-.105,.117,.064,.12);
   for(let i=0;i<5;i++){
    const x=(i-2)*.021*s,z=-.173+i*.005;
    oval(skin,x,.054,z,.029-i*.002,.037,.054-i*.004);
    oval(0xedb585,x,.072,z-.009,.016-i*.001,.004,.016);
   }
   for(const side of [-1,1]){
    box(0x0d4269,.031*side,.094,-.115,.029,.022,.11,.18,-side*.62);
    box(0x59c9df,.031*side,.106,-.115,.008,.003,.096,.18,-side*.62);
   }
  }else{
   oval(cream,0,.036,-.066,.162,.067,.308);
   oval(0xe7edf2,0,.09,-.054,.153,.133,.276);
   oval(0x274e73,0,.14,-.007,.146,.091,.157);
   oval(0xc1ccda,0,.114,-.118,.151,.061,.118);
   for(let i=0;i<4;i++)box(0xffffff,0,.145+i*.006,-.114+i*.017,.087,.009,.008,-.3);
  }
  return finish();
 }
 function hand(side,grip){
  oval(skin,0,0,0,.101,.105,.069);
  for(let i=0;i<4;i++){
   const x=side*(i-1.5)*.021,len=.085-Math.abs(i-1)*.009;
   oval(skin,x,.045,-.013,.024,len,.029,-.34);
   oval(skin,x,.075,-.04,.023,.028,.057,0);
   if(grip)oval(skin,x,.059,-.064,.022,.053,.024,.2);
  }
  oval(skin,-side*.04,.037,.018,.039,.097,.042,.15,0,-side*.54);
  return finish();
 }
 function arm(){
  tube(.5,.365,skin,0,-.5,0,.124,1,.119);
  tube(.5,.49,blue,0,-.064,0,.151,.17,.149);
  return finish();
 }
 const print=new MeshBasicMaterial({map:studentCard(brandUrl),toneMapped:false,alphaTest:.5,side:DoubleSide});
 function card(worn=false){
  const g=new Group();
  if(worn){
   box(0x7895b6,0,.056,0,.038,.018,.008);
   for(const s of [-1,1])box(0x162c51,s*.038,.1,0,.018,.115,.005,0,0,-s*.68);
   g.add(finish());
  }
  const front=new Mesh(new PlaneGeometry(.16,.101),print);
  front.position.z=.004;g.add(front);return g;
 }
 function tea(){
  const bag=new Group();
  // Neck gathered behind the tied side, liquid below and a separate thin bag shell.
  tube(.46,.35,0xb55719,0,-.159,0,.141,.121,.141);
  tube(.48,.463,0xe1852f,0,-.084,0,.14,.039,.14);
  tube(.48,.48,0xffcc78,0,-.066,0,.14,.009,.14);
  for(let i=0;i<8;i++){
   const a=i*2.4;box(i%2?0xffdc9e:0xf3b560,Math.sin(a)*.04,-.065,Math.cos(a)*.04,.033,.026,.034,a,.21,a*.7);
  }
  tube(.5,.5,0xe44b3d,-.033,.006,0,.008,.172,.008,0,0,.17);
  for(const s of [-1,1])box(0xf7f5df,s*.021,-.022,0,.009,.11,.008,0,0,s*.42);
  box(0xd62c28,0,.022,0,.042,.009,.021);
  for(let i=0;i<7;i++)box(0xffdc9e,.03,-.058-i*.022,.057-i*.002,.004,.011,.003);
  bag.add(finish());
  const plastic=new Mesh(new CylinderGeometry(.081,.058,.199,12,1,true),
   new MeshBasicMaterial({color:0x8cb9c9,transparent:true,opacity:.055,depthWrite:false}));
  plastic.position.y=-.123;bag.add(plastic);return bag;
 }
 return {tee,thigh,lower,shoe,arm,hand,card,tea};
}
