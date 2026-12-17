import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Anonymous service elevations facing Jalan Malinja. TBR houses back onto
// this road; these are regional examples, not surveyed individual façades.
const tones=[
 {wall:'#c4bba6',edge:'#d0c7b4',shade:'#64706a',metal:'#706d60'},
 {wall:'#b3bda9',edge:'#c4c9b6',shade:'#5d6e66',metal:'#77736a'},
 {wall:'#c8b2a4',edge:'#d2c0b1',shade:'#7f5c51',metal:'#6b6961'},
 {wall:'#c0bbb0',edge:'#d0cabb',shade:'#6e7373',metal:'#7a756b'},
];
export function gateHomeFinishes(T){
 const unit=new T.BoxGeometry();
 const skin=new T.MeshStandardMaterial({name:'Malinja residence / fittings',vertexColors:true,roughness:.87});
 const decay=new T.MeshStandardMaterial({name:'Malinja residence / storm damage',vertexColors:true,roughness:.95});
 const colors=new Map(), pose=new T.Object3D();
 const palette=i=>tones[(i*7+Math.floor(i/4))%tones.length];
 function add(a,x,z,h,anchor,i){
  const p=palette(i), s=i%2===0?1:-1, kind=(i+Math.floor(i/4))%3;
  const common=[], late=[];
  function part(px,y,d,w,b,l,c,rx=0,rz=0,target=common){
   const g=unit.clone();
   pose.position.set(px,y,-d);pose.scale.set(w,b,l);pose.rotation.set(rx,0,rz);
   pose.updateMatrix();g.applyMatrix4(pose.matrix);
   if(!colors.has(c))colors.set(c,new T.Color(c));
   const {r,g:green,b:blue}=colors.get(c);
   const rgb=new Float32Array(g.attributes.position.count*3);
   for(let n=0;n<rgb.length;n+=3){rgb[n]=r;rgb[n+1]=green;rgb[n+2]=blue;}
   g.setAttribute('color',new T.BufferAttribute(rgb,3));target.push(g);
  }
  // Set-back looking opening surrounds, sill and security bars. Keep the
  // original opaque shell behind them: no phantom doors or player access.
  const screened=i===0||i===5||i===10;
  const wx=s*(screened?.20:.67), wy=screened?1.91:h*.54;
  const ww=screened?4.38:[2.74,1.97,2.20][kind], wh=screened?.85:[1.04,.72,1.04][kind];
  part(0,.23,.039,5.85,.48,.085,'#838073');
  part(s*1.11,.095,.084,3.58,.17,.022,'#69695a');
  part(s*2.74,h*.49,.04,.16,h*.98,.10,p.edge);
  part(wx,wy,.044,ww+.18,wh+.16,.11,p.edge);
  part(wx,wy,.106,ww,wh,.037,'#333e39');
  part(wx,wy-wh*.54,.16,ww+.28,.075,.23,'#928f7d');
  if(screened){
   part(wx,.96,.064,ww+.16,.99,.13,p.edge);
   part(wx,1.435,.16,ww+.24,.062,.21,p.metal);
  }
  for(const f of (screened?[-.40,-.20,0,.20,.40]:[-.31,0,.31]))part(wx+ww*f,wy,.141,.043,wh,.052,p.metal);
  part(wx,wy+.14,.144,ww,.06,.052,p.shade);
  part(wx,wy-.16,.144,ww,.045,.052,p.metal);
  // An outward sloping service shade, never a storefront canopy or car porch.
  if(screened||kind!==1){
   part(wx,wy+wh*.51+.16,.24,ww+.39,.07,.51,p.shade,-.20);
   part(wx,wy+wh*.51+.11,.49,ww+.39,.065,.062,p.metal);
  }else{
   part(-s*1.68,1.03,.063,.68,2.02,.13,p.edge);
   part(-s*1.68,1.04,.14,.56,1.90,.042,p.shade);
   part(-s*1.80,.98,.181,.075,.036,.045,'#aaaa98');
  }
  const vent=-s*1.63, ventY=h*.76;
  part(vent,ventY,.061,.59,.31,.11,'#62665b');
  for(const f of [-.09,0,.09])part(vent,ventY+f,.122,.49,.038,.045,p.edge);
  const pipe=s*2.49;
  part(0,h+.13,.16,5.78,.12,.16,p.metal);
  part(pipe,(h+.09)/2+.10,.16,.08,h-.11,.08,'#7c8073');
  part(pipe,.20,.24,.09,.08,.22,'#7c8073');
  if(i%3===1&&kind!==1&&!screened){
   // Small supported split-system cabinet, placed above the skirting.
   part(-s*1.63,h*.45,.19,.62,.38,.30,'#9d9e90');
   part(-s*1.63,h*.45,.349,.39,.23,.024,'#5f675e');
   for(const f of [-.072,0,.072])part(-s*1.63,h*.45+f,.366,.32,.02,.02,'#a7a89b');
   for(const f of [-.24,.24])part(-s*1.63+f,h*.45-.21,.18,.065,.073,.29,p.metal);
  }
  // Raised louvred roof monitors are a recognizable silhouette from the
  // road. Their squat, simple shape sits on the original ridge without
  // altering its two slopes or claiming to reproduce a specific dwelling.
  if([0,2,4,5,7,9,11].includes(i)){
   const mid=s*.62, ridge=h+1.01;
   part(mid,ridge+.095,-4.47,1.54,.50,1.22,p.edge);
   part(mid,ridge+.15,-3.842,1.29,.24,.043,'#414841');
   part(mid,ridge+.15,-3.816,.052,.24,.026,p.edge);
   for(const f of [-.067,0,.067])part(mid,ridge+.15+f,-3.809,1.25,.022,.025,'#6e7162');
   for(const side of [-1,1])part(mid+side*.40,ridge+.40,-4.47,.85,.076,1.39,i%3===1?'#675951':'#78584d',0,-side*.12);
  }
  if(i%3!==0){
   part(wx+s*.19,wy-.03,.203,ww*.59,.097,.076,'#6d6051',0,.22,late);
   if(i%3===2)part(wx-s*.13,wy+.16,.213,ww*.71,.083,.072,'#51483d',0,-.09,late);
  }
  function flush(parts,m,host,label){
   if(!parts.length)return;
   const g=mergeGeometries(parts);for(const b of parts)b.dispose();
   const q=new T.Mesh(g,m);q.position.set(x,0,z);q.name='Malinja residence '+(i+1)+' / '+label;
   q.userData.gradeAnchor=anchor;q.receiveShadow=true;host.add(q);
  }
  flush(common,skin,a.scene,'rear façade');flush(late,decay,a.after,'weathered boards');
 }
 return {add,palette};
}
