import {gateAngle,gatePoint} from './gate-alignment.mjs';

// Long-lens gate photo, 30 Jun 2026: narrow navy panels, white type on the
// right of the arrows. The destination text is not resolvable: represent ink
// groups at their actual visual scale rather than inventing names as labels.
function faceTexture(T){
 if(typeof document==='undefined')return null;
 const c=document.createElement('canvas');c.width=192;c.height=256;
 const g=c.getContext('2d');
 g.fillStyle='#222e48';g.fillRect(0,0,192,256);
 g.strokeStyle='#8c94a0';g.lineWidth=1.2;g.strokeRect(2.5,2.5,187,251);
 g.fillStyle='#a2a9b4';g.fillRect(4,126,184,2);
 g.fillStyle='#e1e4e5';
 const line=(x,y,width,height)=>g.fillRect(x,y,width,height);
 function ink(y,rows){
  for(const row of rows){
   let x=44;
   for(const w of row){line(x,y,w,3);x+=w+3;}
   y+=9;
  }
 }
 ink(19,[[34,19,20],[27,28],[18,23,36],[34,21,13],[21,28,23,14]]);
 ink(82,[[26,21,47],[21,30,31]]);
 ink(151,[[29,20,40],[25,30,17,31],[34,19,24]]);
 ink(199,[[26,18,27],[24,27]]);
 g.strokeStyle='#e8e9e5';g.lineWidth=4;g.lineJoin='round';g.lineCap='round';
 g.beginPath();g.moveTo(25,61);g.lineTo(25,39);g.moveTo(18,46);g.lineTo(25,38);g.lineTo(32,46);g.stroke();
 g.beginPath();g.moveTo(30,181);g.lineTo(30,172);g.quadraticCurveTo(30,163,23,163);g.lineTo(14,163);g.moveTo(20,157);g.lineTo(13,163);g.lineTo(20,169);g.stroke();
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return map;
}
export function buildGateWayfinding(T,a,gx,gz,steel){
 const x=gx-10.7,z=gz-1,group=new T.Group(),block=new T.BoxGeometry(),base=a.mat('street wayfinding board','#242d44');
 group.name='Gate 1 / west wayfinding';group.position.set(x,0,z);
 group.userData.gradeAnchor=gatePoint(x,z,a.withCampusAxes?gateAngle:0,[gx,gz]);
 const mesh=(name,geo,surface,px,y,pz,w,h,d)=>{
  const m=new T.Mesh(geo,surface);m.name='Gate 1 / wayfinding '+name;m.position.set(px,y,pz);m.scale.set(w,h,d);m.receiveShadow=true;group.add(m);return m;
 };
 const width=1.15,height=1.45,bottom=.975,y=bottom+height/2,depth=.06;
 for(const side of [-1,1])mesh('post',block,steel,side*.4,bottom/2,0,.05,bottom,.05).castShadow=true;
 mesh('plate',block,base,0,y,0,width,height,depth).castShadow=true;
 const map=faceTexture(T),ink=new T.MeshStandardMaterial({name:'Gate 1 wayfinding / matte ink',map,color:map?0xffffff:0x26324a,roughness:.84});
 mesh('print',new T.PlaneGeometry(),ink,0,y,depth/2+.002,width-.025,height-.025,1);
 a.scene.add(group);
}
