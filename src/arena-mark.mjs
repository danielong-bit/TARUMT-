// Hand-drawn rounded, single-storey forms on a shared steel cradle.
// The mesh is built in site metres and casts letter-shaped shadows.
export function buildArenaMark(T,host,x,y,z,yaw){
 const g=new T.Group();g.name='Arena / freestanding entrance letters';g.position.set(x,y,z);g.rotation.y=yaw;host.add(g);
 const red=new T.MeshStandardMaterial({color:0xed381c,roughness:.38,metalness:.18});
 const orange=red.clone();orange.name='Arena / orange entrance letters';
 const presentOrange=new T.Color(0xef7019),afterRed=red.color.clone();
 orange.color.copy(presentOrange);
 g.userData.updateFinish=blend=>orange.color.copy(presentOrange).lerp(afterRed,blend);
 const blue=new T.MeshStandardMaterial({color:0x1371b4,roughness:.4,metalness:.18});
 const steel=new T.MeshStandardMaterial({color:0x505451,roughness:.57,metalness:.45});
 function part(geo,m,X,Y,Z){
  const o=new T.Mesh(geo,m);o.position.set(X,Y,Z);o.castShadow=o.receiveShadow=true;g.add(o);return o;
 }
 function round(s,a,b,r,start,end,cw=false){s.absarc(a,b,r,start,end,cw)}
 const pi=Math.PI;
 function letter(k){
  const s=new T.Shape();
  if(k==='a'){
   s.moveTo(.46,-.84);s.lineTo(.89,-.84);s.lineTo(.89,0);
   round(s,0,0,.89,0,pi*1.674);s.lineTo(.46,-.69);s.closePath();
   const hole=new T.Path();round(hole,0,0,.443,0,2*pi,true);s.holes.push(hole);
  }else if(k==='e'){
   s.moveTo(-.37,-.137);s.lineTo(.86,-.137);round(s,0,0,.87,-.158,1.8*pi);
   s.lineTo(.33,-.29);round(s,0,0,.445,1.8*pi,1.1*pi,true);s.closePath();
   const hole=new T.Path();round(hole,0,0,.442,.865*pi,.135*pi,true);hole.closePath();s.holes.push(hole);
  }else if(k==='r'){
   s.moveTo(-.58,-.84);s.lineTo(-.58,.02);round(s,.27,.02,.85,pi,pi/2,true);
   s.lineTo(.53,.87);s.lineTo(.53,.414);round(s,.27,.02,.394,pi/2,pi);s.lineTo(-.124,-.84);s.closePath();
  }else{
   s.moveTo(-.83,-.84);s.lineTo(-.83,.05);round(s,0,.05,.83,pi,0,true);s.lineTo(.83,-.84);
   s.lineTo(.38,-.84);round(s,0,.05,.38,0,pi);s.lineTo(-.38,-.84);s.closePath();
  }
  const geo=new T.ExtrudeGeometry(s,{depth:.29,bevelSegments:2,bevelThickness:.019,bevelSize:.013,curveSegments:18});
  return geo;
 }
 const box=(x,y,z,w,h,d,m)=>part(new T.BoxGeometry(w,h,d),m,x,y,z);
 box(0,.84,-.06,8.72,.09,.29,steel);
 for(const [i,k] of [...'arena'].entries()){
  const x=[-3.42,-1.86,-.33,1.49,3.36][i];
  part(letter(k),orange,x,1.78,-.11);
  box(x,.79,-.08,.092,.44,.092,steel);
 }
 // Upper cap lettering in a single vector outline per character.
 const glyphs={T:[[0,1],[.8,1],[.8,.78],[.52,.78],[.52,0],[.28,0],[.28,.78],[0,.78]],
 A:[[0,0],[.33,1],[.62,1],[.94,0],[.68,0],[.62,.18],[.31,.18],[.25,0]],
 R:[[0,0],[0,1],[.56,1],[.78,.88],[.78,.5],[.62,.39],[.85,0],[.55,0],[.34,.35],[.25,.35],[.25,0]],
 U:[[0,1],[.24,1],[.24,.29],[.32,.21],[.53,.21],[.61,.29],[.61,1],[.85,1],[.85,.18],[.65,0],[.19,0],[0,.18]],
 M:[[0,0],[0,1],[.28,1],[.51,.44],[.75,1],[1.03,1],[1.03,0],[.79,0],[.79,.54],[.59,.05],[.44,.05],[.24,.54],[.24,0]]};
 function outline(points,H=T.Shape){return new H(points.map(([a,b])=>new T.Vector2(a*.48,b*.48)))}
 let offset=-1.37;
 for(const [i,k] of [...'TARUMT'].entries()){
  const a=glyphs[k],s=outline(a);
  if(k==='A')s.holes.push(outline([[.365,.38],[.57,.38],[.46,.73]],T.Path));
  if(k==='R')s.holes.push(outline([[.25,.56],[.54,.56],[.54,.79],[.25,.79]],T.Path));
  part(new T.ExtrudeGeometry(s,{depth:.16,bevelEnabled:false}),i<3?red:blue,offset,2.75,-.12);
  offset+=.48*Math.max(...a.map(p=>p[0]))+(i===2?.075:.034);
 }
 box(0,2.72,-.092,2.86,.043,.11,steel);
 for(const k of [-1,.9])box(k,2.42,-.16,.05,.64,.06,steel);
 return g;
}
