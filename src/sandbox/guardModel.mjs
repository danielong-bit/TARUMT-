import {crowdPalm} from './handModel.mjs';
import {
 BoxGeometry, Color, CylinderGeometry, Float32BufferAttribute, Group, Mesh,
 MeshStandardMaterial, Object3D, SphereGeometry, Skeleton, SkinnedMesh, Uint8BufferAttribute, Sphere, Vector3
} from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Metres, +Z forward. Rigid weights preserve the authored pivots and hand sockets.
export function guardModel({role='guard',shirt=0x24628f,skin=0xb9784c,hair=0x251817,ponytail=false}={}){
 const staff=role==='guard',short=role==='violator';
 const root=new Group(),parts=new Map(),matrix=new Object3D();
 const mat=new MeshStandardMaterial({vertexColors:true,roughness:.86});
 const ink=short?0xc19763:0x101b2e,navy=staff?0x24446b:shirt,boot=0x171c26,gold=0xffc747,trim=0xd2e4ed;
 function joint(parent,name,x,y,z){
  const j=new Group();j.name=name;j.position.set(x,y,z);j.userData.joint=true;
  parent.add(j);parts.set(j,[]);return j;
 }
 function shape(j,g,c,x,y,z,w,h,d,angle=0){
  matrix.position.set(x,y,z);matrix.scale.set(w,h,d);matrix.rotation.z=angle;matrix.updateMatrix();
  g.applyMatrix4(matrix.matrix);
  const rgb=new Color(c),colors=new Float32Array(g.attributes.position.count*3);
  for(let k=0;k<colors.length;k+=3)rgb.toArray(colors,k);
  g.setAttribute('color',new Float32BufferAttribute(colors,3));
  parts.get(j).push(g);
 }
 const round=(j,c,...dims)=>shape(j,new SphereGeometry(.5,12,8),c,...dims);
 const taper=(j,c,...dims)=>shape(j,new CylinderGeometry(.51,.43,1,12),c,...dims);
 const box=(j,c,...dims)=>shape(j,new BoxGeometry(),c,...dims);
 const hips=joint(root,'Hips',0,.91,0),chest=joint(hips,'Spine',0,.06,0);
 round(hips,ink,0,-.005,0,.41,.27,.28);
 taper(chest,navy,0,.239,0,.48,.516,.302);
 round(chest,navy,0,.48,0,.519,.145,.283);
 if(staff){
  taper(chest,boot,0,.012,0,.45,.078,.31);
  box(chest,gold,0,.012,.154,.085,.048,.014);
 }
 taper(chest,skin,0,.55,0,.168,.15,.155);
 if(staff){
 taper(chest,ink,0,.515,0,.22,.061,.2);
 box(chest,ink,0,.305,.147,.044,.302,.016);
 box(chest,gold,.128,.37,.129,.084,.032,.013);
 round(chest,gold,-.125,.366,.134,.059,.074,.024);
 box(chest,boot,.183,.19,.10,.083,.132,.065);
 box(chest,boot,.192,.29,.105,.013,.115,.017);
 }else if(role==='cleaner'){
  taper(chest,0xbedd25,0,.26,0,.502,.48,.326);
  for(const side of [-1,1])box(chest,0xf8f4bf,side*.14,.32,.136,.044,.36,.048,side*.14);
  for(const y of [.1,.18])taper(chest,0xfff5c4,0,y,0,.483,.032,.332);
 }else if(!short){
  for(const side of [-1,1])box(chest,0x195391,.06*side,.39,.159,.018,.28,.012,-side*.42);
  box(chest,0xf2f8ff,0,.22,.173,.14,.092,.012);
  box(chest,0xe33045,.033,.235,.181,.068,.019,.005);
  box(chest,0x1b5d91,-.039,.21,.181,.035,.048,.005);
  if(role!=='diner')round(chest,0x263349,0,.26,-.19,.392,.45,.217);
 }
 const head=joint(chest,'Head',0,.598,0);
 round(head,skin,0,.084,.008,.265,.324,.266);
 round(head,staff?ink:hair,0,.134,-.038,.275,.27,.234);
 round(head,skin,0,.063,.141,.045,.056,.043);
 round(head,boot,0,.015,.134,.072,.012,.01);
 if(staff){
 taper(head,ink,0,.207,0,.30,.09,.30);
 round(head,navy,0,.239,0,.31,.104,.32);
 round(head,ink,0,.178,.128,.292,.026,.237);
 round(head,gold,0,.222,.152,.048,.055,.014);
 }else{
  round(head,hair,0,.194,.017,.304,.162,.287);
  if(ponytail){
   round(head,hair,0,.13,-.108,.315,.31,.213);
   round(head,hair,-.047,.184,.101,.213,.092,.094,.25);
   round(head,hair,.098,.136,.099,.076,.15,.070,.4);
   round(head,navy,0,.135,-.21,.112,.103,.103);
   round(head,hair,0,-.003,-.236,.167,.362,.133);
   for(const s of [-1,1])round(head,hair,.13*s,.052,.02,.037,.252,.098);
  }else round(head,hair,.069,.167,.106,.17,.099,.091);
 }
 for(const side of [-1,1]){
  const label=side===1?'Left':'Right',x=side*.052;
  round(head,skin,side*.13,.079,0,.048,.081,.042);
  round(head,boot,x,.094,.129,.024,.029,.015);
  box(head,ink,x,.119,.126,.047,.009,.012,-side*.12);
  if(staff)box(chest,trim,side*.099,.25,.136,.105,.016,.016);
  const arm=joint(chest,label+'Arm',side*.257,.464,0);
  round(arm,navy,0,-.042,0,.17,.197,.178);
  taper(arm,navy,0,-.119,0,.174,.205,.17);
  taper(arm,trim,0,-.194,0,.164,.022,.173);
  taper(arm,skin,0,-.26,0,.13,.139,.134);
  const fore=joint(arm,label+'ForeArm',0,-.31,0);
  round(fore,skin,0,0,0,.117,.109,.12);
  taper(fore,skin,0,-.125,0,.119,.254,.121);
  if(side===1)taper(fore,boot,0,-.212,0,.12,.04,.122);
  shape(fore,crowdPalm(side),skin,0,-.244,.012,1.03,1.08,1.08);
  const leg=joint(hips,label+'UpLeg',side*.109,0,0);
  taper(leg,ink,0,-.22,0,.205,.428,.246);
  const shin=joint(leg,label+'Leg',0,-.426,0);
  if(short){
   taper(leg,skin,0,-.388,0,.164,.126,.19);
   round(shin,skin,0,0,0,.158,.15,.189);
   taper(shin,skin,0,-.19,0,.156,.392,.176);
   round(shin,skin,0,-.406,.045,.13,.102,.24);
   round(shin,0xffefc6,0,-.464,.06,.172,.052,.32);
   round(shin,0x159caa,0,-.448,.06,.161,.034,.31);
   for(const a of [-1,1])shape(shin,new BoxGeometry().rotateY(-a*.57),0x143765,.03*a,-.387,.106,.031,.022,.106);
  }else{
  round(shin,ink,0,0,0,.177,.17,.212);
  taper(shin,ink,0,-.19,0,.181,.393,.214);
  round(shin,staff?boot:0xf2f2ee,0,-.411,.044,.17,.135,.306);
  box(shin,boot,0,-.46,.043,.155,.048,.268);
  }
 }
 // The canteen uses one instance buffer per pivot across all seats.
 if(role==='diner'){
  for(const [joint,geos] of parts){
   joint.add(new Mesh(mergeGeometries(geos),mat));
   for(const g of geos)g.dispose();
  }
  return root;
 }
 // One indexed skin for the articulated model. Keep every original joint
 // and use a single full-weight influence so seams never stretch.
 root.updateMatrixWorld(true);
 const bones=[...parts.keys()],pieces=[];
 for(let i=0;i<bones.length;i++){
  const joint=bones[i];
  for(const g of parts.get(joint)){
   g.applyMatrix4(joint.matrixWorld);
   const n=g.attributes.position.count*4,index=new Uint8Array(n),weight=new Uint8Array(n);
   for(let k=0;k<n;k+=4){index[k]=i;weight[k]=255;}
   g.setAttribute('skinIndex',new Uint8BufferAttribute(index,4));
   g.setAttribute('skinWeight',new Uint8BufferAttribute(weight,4,true));
   pieces.push(g);
  }
 }
 const geometry=mergeGeometries(pieces);
 for(const g of pieces)g.dispose();
 const active=new SkinnedMesh(geometry,mat);
 active.name='Campus articulated uniform';
 active.bind(new Skeleton(bones));
 // Conservative bound includes raised hands and the sideways drag pose.
 active.boundingSphere=new Sphere(new Vector3(0,.87,0),2.25);
 root.add(active);
 if(role==='student'){
  const still=new Mesh(geometry,mat);
  still.name='Resting student';still.visible=false;root.add(still);
 }
 return root;
}
