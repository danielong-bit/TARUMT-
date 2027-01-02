import {handModel} from './handModel.mjs';
import {
 BoxGeometry,Color,CylinderGeometry,DoubleSide,Float32BufferAttribute,
 Group,Mesh,MeshBasicMaterial,MeshStandardMaterial,Object3D,PlaneGeometry,
 SphereGeometry,BufferGeometry,CatmullRomCurve3,TubeGeometry,Vector3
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
 function tee(apron=false){
  tube(.53,.48,apron?0x146e58:blue,0,.255,.018,.47,.49,.353);
  if(apron){
   tube(.51,.51,cream,0,.14,.018,.475,.03,.36);
   box(0,.23,-.157,.18,.11,.016,0x084535);
  }
  return finish();
 }
 function thigh(short){
  const cloth=short?0xb69362:ink;
  tube(.51,.41,cloth,0,short?-.37:-.48,0,.224,short?.78:1,.264);
  if(short){
   tube(.417,.414,0x947349,0,-.748,0,.224,.025,.264);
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
 function selipar(s){
  // Broad rounded toe, narrower heel. Bake both foam layers into the foot.
  function foam(color,y,h,width,length){
   const g=new CylinderGeometry(.5,.5,1,24),p=g.attributes.position;
   for(let i=0;i<p.count;i++){
    const z=p.getZ(i);
    p.setX(i,p.getX(i)*(1-.23*z)*(1+1.05*z*z));
   }
   add(g,color,0,y,-.078,width,h,length);
  }
  foam(0x173b67,.004,.009,.178,.342);
  foam(0xffefc6,.019,.023,.176,.34);
  foam(0x159caa,.034,.009,.154,.311);
  const post=-.03*s;
  tube(.5,.5,0x113366,post,.062,-.153,.013,.052,.013);
  for(const side of [-1,1]){
   const path=new CatmullRomCurve3([
    new Vector3(post,.082,-.153),new Vector3(.042*side,.111,-.098),
    new Vector3(.064*side,.092,-.063),new Vector3(.069*side,.038,-.041)
   ]);
   add(new TubeGeometry(path,9,.014,7,false),0x102e5c,0,0,0,1,1,1);
   add(new TubeGeometry(path,9,.0045,5,false),0x97f7f3,0,.013,0,1,1,1);
  }
 }
 function shoe(short,s){
  if(short){
   selipar(s);
   oval(skin,0,.07,-.037,.111,.111,.201);
   oval(skin,0,.057,-.105,.117,.064,.12);
   for(let i=0;i<5;i++){
    const x=(i-2)*.021*s,z=-.173+i*.005;
    oval(skin,x,.054,z,.029-i*.002,.037,.054-i*.004);
    oval(0xedb585,x,.072,z-.009,.016-i*.001,.004,.016);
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
 const hand=(side,pose)=>handModel(surface,side,pose);
 function arm(){
  tube(.5,.316,skin,0,-.5,0,.112,1,.105);
  tube(.5,.49,blue,0,-.064,0,.151,.17,.149);
  return finish();
 }
 let print;
 function card(worn=false){
  print??=new MeshBasicMaterial({map:studentCard(brandUrl),toneMapped:false,alphaTest:.5,side:DoubleSide});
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
  const bag=/** @type {Group & {fill:(n:number)=>void,flavour:(name:string)=>void,tip:Vector3}} */(new Group());
  // The pouch keeps its shape as the meniscus and floating ice sink.
  function pouch(rings){
   const count=20,points=[],indices=[];
   rings.forEach(([height,r,fold],row)=>{
    for(let i=0;i<count;i++){
     const a=i*2*Math.PI/count,c=Math.cos(a),s=Math.sin(a);
     const ripple=r*(1+fold*Math.cos(5*a+row*.34)+.035*Math.sin(3*a));
     const x=.032+ripple*c;
     const y=height+(row<2?-.014*Math.abs(c)+.009*c:0);
     points.push(x,y,.79*ripple*s);
     if(row){
      const k=row*count+i,l=row*count+(i+1)%count;
      indices.push(k-count,k,l,l,l-count,k-count);
     }
    }
   });
   const geo=new BufferGeometry();
   geo.setAttribute('position',new Float32BufferAttribute(points,3));
   geo.setIndex(indices);geo.computeVertexNormals();return geo;
  }
  const shell=pouch([[-.303,0,0],[-.295,.086,.075],[-.249,.096,.036],
   [-.14,.089,.055],[-.102,.08,.092],[-.056,.018,.19],[-.033,.032,.24]]);
  bag.add(new Mesh(shell,new MeshBasicMaterial({
   color:0xe2f6ff,transparent:true,opacity:.14,side:DoubleSide,depthWrite:false,forceSinglePass:true
  })));
  const tea=pouch([[-.3,0,0],[-.29,.079,.055],[-.246,.09,.025],
   [-.15,.08,.03],[-.134,.077,.02],[-.133,0,0]]);
  const colors=[],shade=new Color();
  for(let i=0;i<tea.attributes.position.count;i++){
   shade.set(['#893806','#a5490c','#c66919','#e89135','#fab660','#ffc673'][Math.floor(i/20)]);
   colors.push(shade.r,shade.g,shade.b);
  }
  tea.setAttribute('color',new Float32BufferAttribute(colors,3));
  const liquid=new Mesh(tea,new MeshBasicMaterial({vertexColors:true,toneMapped:false}));
  bag.flavour=name=>{
   const color=tea.attributes.color;
   const dark=name==='Kaw'?.55:name==='Kurang Manis'?1.12:1;
   for(let i=0;i<color.count;i++)color.setXYZ(i,colors[3*i]*dark,colors[3*i+1]*dark,colors[3*i+2]*dark);
   color.needsUpdate=true;
  };
  for(let i=0;i<8;i++){
   const a=i*2.4;
   box(i%2?0xe3f2fa:0xffedce,.032+Math.sin(a)*.047,-.132,Math.cos(a)*.037,.033,.026,.033,a,.25,a*.7);
  }
  const ice=finish();
  bag.add(liquid,ice);
  bag.fill=level=>{
   liquid.visible=level>0;
   liquid.scale.y=level;
   liquid.position.y=-.30*(1-level);
   ice.position.y=-.145*(1-level);
  };
  const straw=new CatmullRomCurve3([
   new Vector3(.037,-.282,-.009),new Vector3(.059,-.073,-.009),
   new Vector3(.094,.028,.005),new Vector3(.104,.036,.021),
   new Vector3(.122,-.093,.175)
  ]);
  add(new TubeGeometry(straw,28,.0065,9,false),0x36b8ca,0,0,0,1,1,1);
  bag.tip=straw.points.at(-1);
  // Raffia runs from the pinched neck over the curled index finger.
  const path=new CatmullRomCurve3([
   new Vector3(.03,-.057,.016),new Vector3(-.025,.007,.045),
   new Vector3(-.017,.034,.022),new Vector3(.015,.027,-.019),new Vector3(.032,-.057,-.015)
  ]);
  add(new TubeGeometry(path,20,.004,5,false),0xe72739,0,0,0,1,1,1);
  add(new TubeGeometry(path,20,.0025,5,false),0x138be8,.006,.004,.005,1,1,1);
  tube(.5,.5,0xcd1831,.032,-.054,0,.044,.012,.044);
  box(0xe72739,.064,-.062,.009,.047,.008,.006,0,0,-.32);
  bag.add(finish());return bag;
 }
 function slipper(side=1){selipar(side);return finish();}
 function parcel(id){
  const g=/** @type {Group & {open?:(level:number)=>void}} */(new Group());
  if(id==='umbrella'){
   tube(.019,.019,ink,0,.025,0,1,.16,1);
   tube(.007,.007,0xc8d6ea,0,.155,0,1,.22,1);
   tube(.02,.06,0x126ea6,0,.212,0,1,.228,.91);
   tube(.05,.055,0x95dfff,0,.145,0,1,.023,.92);
   tube(.009,.013,ink,0,.34,0,1,.032,1);
   g.add(finish());
   const canopy=new Group();
   for(let i=0;i<8;i++){
    const angle=Math.PI*i/4;
    add(new CylinderGeometry(.035,.59,1,1,1,true,angle,Math.PI/4),i%2?0x1684b6:0x15467f,0,.52,0,1,.24,1);
   }
   tube(.008,.008,0xb8c4cc,0,.35,0,1,.59,1);
   tube(.019,.019,ink,0,.025,0,1,.16,1);
   const cloth=finish();
   cloth.material=surface.clone();cloth.material.side=DoubleSide;cloth.material.forceSinglePass=true;
   canopy.add(cloth);canopy.visible=false;g.add(canopy);
   let amount=0;
   g.open=(on,dt=.25,reduce=false)=>{
    amount=reduce?Number(on):Math.max(0,Math.min(1,amount+(on?1:-1)*dt*4.8));
    canopy.visible=amount>0;g.children[0].visible=amount===0;
    const spread=.08+.92*amount*amount*(3-2*amount);
    canopy.scale.set(spread,.5+.5*amount,spread);
   };
   g.position.set(.026,.054,-.05);g.rotation.z=.22;
  }else if(id==='selipar'){
   for(const side of [-1,1]){
    const sandal=slipper(-side);
    sandal.position.set(side*.087,-.085,-.056);sandal.rotation.set(Math.PI/2,Math.PI,-side*.12);g.add(sandal);
   }
   g.position.set(.035,.075,-.043);g.scale.setScalar(.84);
  }else if(id==='tissue'){
   box(0x2a96bc,0,-.056,0,.167,.12,.046);
   box(0xd2fbff,0,-.066,.024,.17,.065,.003);
   box(0x0a6687,0,-.043,.027,.117,.012,.004);
   for(const s of [-1,1])box(0xffffff,s*.02,-.012,.035,.068,.065,.01,.1,0,-s*.26);
   for(let i=0;i<3;i++)oval(0x22acc8,.028*(i-1),-.079,.026,.019,.019,.004);
   g.add(finish());g.position.set(.026,.042,-.032);
  }else if(id==='extinguisher'){
   tube(.086,.082,0xd32922,0,-.205,0,1,.326,1);
   oval(0xf53824,0,-.04,0,.172,.086,.172);
   tube(.085,.086,ink,0,-.355,0,1,.027,1);
   tube(.087,.087,0xffefd8,0,-.175,0,1,.13,1);
   tube(.021,.025,0xffbe55,0,.023,0,1,.071,1);
   box(ink,.01,.056,0,.15,.021,.029,0,0,.11);
   box(ink,0,.015,-.073,.034,.036,.145);
   tube(.025,.012,0x1f2731,0,.015,-.164,1,.09,1,-Math.PI/2);
   box(0xd32922,0,-.175,.086,.08,.021,.005);
   box(0xd32922,0,-.175,.086,.021,.08,.005);
   g.add(finish());g.position.set(.026,.036,-.067);
  }else{
   box(ink,0,-.112,0,.24,.245,.054);
   box(0x304e7a,0,-.018,.003,.245,.036,.06);
   box(0xb8c4cc,0,-.018,.034,.045,.028,.008);
   for(const side of [-1,1])box(0x28456a,.06*side,-.171,.031,.11,.12,.018);
   g.position.set(.055,.086,-.067);g.add(finish());
  }
  return g;
 }
 return {tee,thigh,lower,shoe,arm,hand,card,tea,parcel,slipper};
}
