// Fernhouse, Block Z. Exterior silhouettes only. Local +Z faces the game's
// outer walk. University photographs support the façade vocabulary, not
// its compass orientation, massing split, door positions or real distances.
import {sportKit} from '../sports-kit.mjs';
import {campusProfile} from '../campus-height.mjs';
import {materialPrng} from '../campus-materials.mjs';

const wall=0xe1c1a2,light=0xf3e8cd,frame=0x463c36,drip=0xf9f3e4,steel=0x707878,
      slab=0x8e8376,leaf=0x35694b,rust=0xbb7054,clay=0x935243;
const turn=Math.PI;

// The two short retaining skirts follow the existing grade around each
// footprint. Keep the original BoxGeometry dimensions for ecology's lookup;
// only the private mesh vertices, never the ground or other slabs, change.
function apron(T,a,b,width,depth){
 const [x,z]=b.point(0,0);
 const W=width+.53,D=depth+.84,H=.104,cy=.025;
 const deck=a.box(x,cy,z,W,H,D,a.mat('Infill slab','#aaa49b'),turn);
 if(!deck?.isMesh)return;
 deck.name='Fernhouse · graded apron';
 const g=new T.BoxGeometry(1,1,1,Math.ceil(W*2.5),1,Math.ceil(D*2.5)),p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  const h=campusProfile(...b.point(p.getX(i)*W,p.getZ(i)*D));
  p.setY(i,p.getY(i)+(h+.037-(cy+H*.5))/H);
 }
 g.computeVertexNormals();g.computeBoundingSphere();g.computeBoundingBox();
 deck.geometry=g;deck.userData.leaveUnchanged=true;
}

function surfaces(k,lite){
 const rand=materialPrng(194477);
 const brick=k.map('sienna spandrels',(g,w,h)=>{
  g.fillStyle='#dabba0';g.fillRect(0,0,w,h);
  const W=w/10,D=h/12;
  for(let j=0;j<12;j++)for(let i=-1;i<10;i++){
   const x=i*W+(j%2)*W/2;
   const value=rand();
   g.fillStyle='rgb('+[161+value*44,91+value*33,72+value*24].map(Math.round).join(',')+')';
   g.fillRect(x+.53,j*D+.41,W-.91,D-.69);
   g.fillStyle='#fff2d530';g.fillRect(x+.58,j*D+.57,W-.98,.92);
  }
  for(let n=0;n<2304;n++){
   g.fillStyle=n%2?'#45241413':'#eeecd01d';g.fillRect(w*rand(),h*rand(),.6+rand(),1);
  }
 },lite?126:232,lite?94:164);
 const shade=k.map('opaque curtained glass',(g,w,h)=>{
  let x=0;
  while(x<w){
   const d=4+rand()*10,v=rand()*15;
   const grad=g.createLinearGradient(x,0,x+d,0);
   for(const [u,l] of [[0,133],[.18,169],[.52,211],[.73,192],[1,125]]){
    const b=Math.floor(l+v);grad.addColorStop(u,'rgb('+[b-4,b,b+3]+')');
   }
   g.fillStyle=grad;g.fillRect(x,0,d+1,h);x+=d;
  }
  const sky=g.createLinearGradient(0,0,w*.27,h);
  sky.addColorStop(0,'#dde9edbc');sky.addColorStop(.48,'#a8b7af35');sky.addColorStop(1,'#2437309b');
  g.fillStyle=sky;g.fillRect(0,0,w,h);
 },144,96,{roughness:.47,metalness:.08,emissive:0x101813,emissiveIntensity:.47});
 const tiles=k.map('clay roof ridges',(g,w,h)=>{
  const step=w/24;
  for(let i=0;i<24;i++){
   const x=i*step,grad=g.createLinearGradient(x,0,x+step,0);
   for(const [u,c]of [[0,'#60352d'],[.22,'#7d4536'],[.47,'#ab6951'],[.71,'#9a5a4c'],[1,'#572f28']])grad.addColorStop(u,c);
   g.fillStyle=grad;g.fillRect(x,0,step+1,h);
  }
  for(let j=0;j<9;j++){
   g.fillStyle='#48262270';g.fillRect(0,j*h/9,w,1.1);
  }
 },192,96);
 for(const mat of [brick,shade,tiles])mat.userData.sportShadow=true;
 return {brick,shade,tiles};
}

function raisedLetters(T,k,left,top,d){
 const {box,beam}=k,y=top+.96,z=d/2-.67;
 // A locally drawn frond silhouette and open-railed roof sign. No copied
 // badge artwork; back and front faces meet the supporting members.
 for(let j=-2;j<=2;j++)box(left+j*.719,y,z-.068,.033,1.91,.051,steel);
 for(const dy of [-.835,-.148,.834])box(left,y+dy,z-.062,2.90,.029,.044,steel);
 for(const j of [-1,1])beam([left+1.328*j,top+.15,z-1.05],[left+1.328*j,top+1.681,z-.066],.042,steel);
 for(let j=0;j<13;j++){
  const n=j/12,xx=left-.67+1.18*n,yy=y+.474-.208*n;
  const off=.196*Math.sin(Math.PI*Math.pow(n,.76))+.036;
  for(const dir of [-1,1])beam([xx,yy,z],[xx+.085,yy+dir*off,z+.004],.044,leaf);
 }
 beam([left-.811,y+.488,z],[left+.654,y+.225,z],.036,leaf);
 const m=k.map('roofline type',(g,w,h)=>{
  g.fillStyle='#24573b';g.textAlign='center';g.textBaseline='middle';g.font='bold 96px Arial, sans-serif';
  g.fillText('FERNHOUSE',w/2,h*.526,w*.979);
 },718,136,{side:T.FrontSide,transparent:false,alphaTest:.49,roughness:.71,emissive:0x102d19,emissiveIntensity:.29});
 if(typeof document==='undefined')m.visible=false;
 const x=left-1.388,X=left+1.388;
 k.quad([x,y-.721,z],[X,y-.721,z],[X,y-.126,z],[x,y-.126,z],0xffffff,m);
}

// Keep all lower features inside the old player-radius envelope. Wider
// overhangs are above head height at the local high side of the slope.
export function installFernExterior(T,a,b,{width:w,depth:d,tall}){
 const [x,z]=b.point(0,0);
 const name=tall?'Fernhouse · Block Z':'Fernhouse · lower return';
 const k=sportKit(T,a.scene,name),{box}=k;
 k.root.position.set(x,0,z);k.root.rotation.y=turn;k.root.userData.gradeAnchor=[x,z];
 apron(T,a,b,w,d);b.block(0,0,w,d);
 const ref=campusProfile(x,z);
 let low=0,high=0;
 for(let i=-6;i<=6;i++)for(let j=-4;j<=4;j++){
  const y=campusProfile(...b.point(w*i/12,d*j/8))-ref;
  low=Math.min(low,y);high=Math.max(high,y);
 }
 const base=low-.213,datum=high-.38,roof=datum+(tall?6.31:3.42);
 const {brick,shade,tiles}=surfaces(k,a.lite),white=typeof document==='undefined'?rust:0xffffff;
 const lift=(h,z0,w0,d0,tone)=>box(0,(h+base)*.5,z0,w0,h-base,d0,tone);
 lift(datum-.13,0,w+.074,d+.08,slab);
 lift(datum+2.99,0,w+.011,d+.012,wall);
 if(tall)box(0,datum+4.612,0,w,3.25,d,light);
 const span=tall?3.409:0,left=-w/2+span/2;
 const cap=roof+1.373;
 if(tall){
  box(left,(cap+base)*.5,0,span,cap-base,d+.106,wall);
  box(left,cap+.064,0,span+.439,.20,d+.496,drip);
  box(left,cap-.124,0,span+.354,.134,d+.387,wall);
  raisedLetters(T,k,left,cap+.178,d);
 }
 // Recessed window wall and the taller brick return, without any room.
 function window(x,y,z,angle,width,h,c){
  const C=Math.cos(angle),S=Math.sin(angle);
  const panel=(dx,dy,dz,W,H,D,col,m)=>box(x+dx*C+dz*S,y+dy,z+dz*C-dx*S,W,H,D,col,angle,0,0,m);
  panel(0,0,.036,width,h,.072,frame);
  panel(0,0,.077,width-.095,h-.095,.033,c,shade);
  panel(0,h*.279,.114,width-.07,.052,.052,frame);
  for(let j=-1;j<=1;j++)panel(j*width*.242,0,.113,.04,h-.046,.034,frame);
  panel(0,-h*.5-.027,.065,width+.076,.06,.188,wall);
  if(!a.lite){
   panel(0,h*.5+.054,.074,width+.123,.078,.172,light);
   for(const s of [-1,1])panel(s*(width*.5+.036),0,.055,.075,h+.116,.123,wall);
  }
 }
 for(const side of [-1,1]){
  const angle=side>0?0:turn,z0=d/2*side;
  if(tall){
   box(left,roof+.591,z0+.07*side,span-.327,1.082,.063,white,0,0,0,brick);
   box(left,roof+.591,z0+.111*side,.083,1.174,.084,wall);
   for(const y of [datum+1.61,datum+4.67])window(left,y,z0+.061*side,angle,span-.311,2.241,0x799199);
   box(left,datum+3.128,z0+.086*side,span+.04,.164,.118,wall);
  }
  const count=tall?4:3,unit=(w-span-.215)/count;
  for(let i=0;i<count;i++){
   const x=-w/2+span+.107+(i+.5)*unit;
   for(let j=0;j<(tall?2:1);j++){
    const y=datum+1.767+3.01*j;
    const tone=[0xd2b8b3,0xa9afb9,0x94b8a4,0xb8b3c2][(i+3*j)%4];
    window(x,y,z0,angle,unit-.272,1.527,tone);
    box(x,y-1.114,z0+.036*side,unit-.242,.6,.075,white,0,0,0,brick);
   }
   if(i!==0)box(x-unit/2,(roof+base)*.5,z0+.051*side,.122,roof-base,.148,light);
  }
  const rx=span*.5,run=w-span+.251;
  box(rx,roof-.06,z0+.163*side,run,.232,.479,drip);
  for(const xx of [-w/2+.048,w/2-.048])box(xx,(roof+base)*.5,z0+.09*side,.115,roof-base,.121,wall);
 }
 for(const side of [-1,1]){
  const sideX=(w/2+.009)*side;
  for(const y of tall?[datum+1.63,datum+4.689]:[datum+1.63]){
   for(const zz of [-1.315,1.315])window(sideX,y,zz,side*turn/2,1.976,1.652,0x97aebb);
  }
  if(tall&&side<0)box(sideX-.042,roof+.587,0,.084,1.082,d-.42,white,0,0,0,brick);
 }
 const pitch=.227,spanRoof=d/2+.36;
 for(const side of [-1,1]){
  const y=roof+Math.tan(pitch)*spanRoof*.5;
  box(span*.5,y,spanRoof*.5*side,w-span+.379,.133,spanRoof/Math.cos(pitch),typeof document==='undefined'?clay:0xffffff,0,0,side*pitch,tiles);
  box(span*.5,roof-.014,side*spanRoof,w-span+.469,.172,.124,drip);
 }
 box(span*.5,roof+Math.tan(pitch)*spanRoof+.041,0,w-span+.43,.131,.18,clay);
 if(tall){
  // Keep the campus name on a plain wayfinding plaque away from the glazing.
  k.sign(w/2+.118,datum+3.247,0,2.204,.51,Math.PI/2,'BLOCK Z','',{bare:true,bg:'#3c5b52',ink:'#faf3d5'});
 }
 k.end();
 return {root:k.root,low,high,datum};
}
