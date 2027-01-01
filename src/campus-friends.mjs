import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Each student has one combined body and an independently posed head and arm.
export function studentFriend(T,style){
 const root=new T.Group(),parts=[];
 const ink='#192438',skin=['#b96e46','#ebad80','#925137'][style];
 const tee=['#118b83','#e9ad32','#5563aa'][style],white='#fff6df',hair='#261d26';
 const cloth=new T.MeshLambertMaterial({vertexColors:true});
 function shape(x,y,z,w,h,d,c,round=true,tilt=0){
  const g=round?new T.SphereGeometry(1,14,10):new T.BoxGeometry(2,2,2);
  g.scale(w,h,d).rotateZ(tilt).translate(x,y,z);
  const rgb=new T.Color(c),n=g.attributes.position.count,colors=new Float32Array(n*3);
  for(let i=0;i<n;i++)rgb.toArray(colors,3*i);
  g.setAttribute('color',new T.BufferAttribute(colors,3));parts.push(g);
 }
 function part(x,y,z){
  const mesh=new T.Mesh(mergeGeometries(parts),cloth);
  for(const g of parts)g.dispose();parts.length=0;
  mesh.position.set(x,y,z);root.add(mesh);return mesh;
 }
 for(const s of [-1,1]){
  shape(.103*s,.445,0,.086,.385,.094,ink,false,s*.04);
  shape(.12*s,.076,.041,.098,.077,.163,white);
  shape(.12*s,.088,.008,.1,.076,.131,tee);
 }
 shape(0,.945,0,.231,.34,.148,tee);
 shape(0,.795,0,.195,.12,.122,tee,false);
 shape(0,1.252,0,.084,.105,.081,skin);
 shape(0,1,-.164,.202,.25,.096,ink);
 for(const s of [-1,1]){
  shape(.16*s,1.115,.042,.032,.155,.089,ink);
  shape(.048*s,1.134,.137,.009,.134,.009,white,false,s*-.31);
 }
 shape(0,.997,.157,.043,.058,.007,white,false);
 shape(0,1.014,.166,.028,.014,.003,'#1374a6',false);
 shape(.24,1.083,0,.092,.157,.096,tee,true,.19);
 shape(.27,.885,.03,.064,.163,.071,skin);
 if(style===1){
  shape(.251,.907,.127,.115,.152,.024,'#bb4c38',false,-.16);
  shape(.251,.907,.154,.1,.135,.006,white,false,-.16);
 }
 shape(.27,.798,.116,.068,.086,.06,skin);
 part(0,0,0);
 shape(0,0,0,.086,.135,.09,tee);
 shape(0,-.158,0,.062,.157,.063,skin);
 shape(0,-.323,0,.071,.091,.047,skin);
 const arm=part(-.233,1.13,0);
 shape(0,0,0,.157,.19,.15,skin);
 for(const s of [-1,1]){
  shape(s*.15,0,0,.027,.047,.034,skin);
  shape(s*.061,.009,.139,.014,.023,.009,hair);
  shape(s*.061,.05,.136,.031,.007,.009,hair,true,s*.12);
  shape(s*.017,-.066,.141,.019,.005,.005,'#843a30',true,s*.24);
 }
 shape(0,.127,-.021,.18,.116,.17,hair);
 if(style===0){
  shape(0,.164,0,.19,.113,.182,ink);
  shape(0,.113,.126,.179,.023,.159,tee);
 }else if(style===1){
  shape(0,.044,-.079,.188,.203,.125,hair);
  shape(0,.23,-.104,.102,.086,.083,hair);
  for(const s of [-1,1])shape(.15*s,.037,.063,.039,.141,.054,hair);
 }else{
  for(let i=-3;i<=3;i++)shape(i*.039,.139+.026*Math.cos(i*2),.076,.068,.074,.079,hair);
 }
 const head=part(0,1.46,0);
 root.scale.setScalar([1.02,.97,1.06][style]);
 return {root,pose(t,d,yaw){
  const wave=d<6&&style!==1;
  arm.rotation.z+=((wave?-2.38+.19*Math.sin(6*t):-.14)-arm.rotation.z)*.12;
  head.rotation.y=d<7?Math.max(-.69,Math.min(.69,Math.atan2(Math.sin(yaw),Math.cos(yaw)))):.23*Math.sin(t*.82);
  head.rotation.x=.042*Math.sin(2*t)+(style===1&&d>6?.28:0);
  head.position.y=1.46+.006*Math.sin(t*2.4);
 }};
}
