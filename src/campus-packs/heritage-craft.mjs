// Original geometry and canvas materials for the public café. No source
// photographs, fonts, mesh downloads, timers, scene lights or global RNG.
import {materialPrng} from '../campus-materials.mjs';
const tau=Math.PI*2;
const plaster=0xfff5dc;

export function cafeSurfaces(k,lite){
 const motif=materialPrng(8624037);
 const paint=k.map('limewash',(g,w,h)=>{
  g.fillStyle='#faf8ef';g.fillRect(0,0,w,h);
  for(let i=0;i<1800;i++){
   const x=motif()*w,y=motif()*h;
   g.fillStyle=i%3?'#5943310a':'#88705410';g.fillRect(x,y,.4+motif()*1.3,1+motif()*4);
  }
 },128,128);
 paint.userData.sportShadow=true;
 const roof=k.map('channel tiles',(g,w,h)=>{
  for(let j=0;j<8;j++)for(let i=0;i<12;i++){
   const x=i*w/12,y=j*h/8,v=.87+.12*motif(),r=g.createLinearGradient(x,0,x+w/12,0);
   for(const [u,c] of [[0,125],[.26,175],[.4,225],[.56,254],[.77,218],[1,127]]){
    const q=Math.round(v*c);r.addColorStop(u,'rgb('+q+','+q+','+q+')');
   }
   g.fillStyle=r;g.fillRect(x,y,w/12+1,h/8);
   g.fillStyle='#2d180e66';g.fillRect(x,y,w/12+1,1.6);
   g.fillStyle='#ffffff35';g.fillRect(x,y+1.6,w/12+1,1.3);
  }
 },192,192);
 roof.userData.sportShadow=true;
 const timber=k.map('teak grain',(g,w,h)=>{
  g.fillStyle='#ead7b4';g.fillRect(0,0,w,h);
  for(let j=0;j<175;j++){
   const y=motif()*h,phase=tau*motif();g.beginPath();
   for(let i=0;i<=32;i++){
    const py=y+Math.sin(tau*i/32+phase)*(1.2+Math.sin(y*.05))+.5*Math.sin(i*tau/16);
    g.lineTo(i*w/32,py);
   }
   g.strokeStyle=j%2?'#5a382520':'#fffbec44';g.lineWidth=.32+motif()*1.2;g.stroke();
  }
 },128,64);
 timber.userData.sportShadow=true;
 // Pale highlights on green glass are deliberately subtle: there is no
 // fictitious terrain or a second scene painted behind these opaque panes.
 const windowTint=k.map('fluted green panes',(g,w,h)=>{
  const light=g.createLinearGradient(0,0,w*.28,h);
  for(const [u,c] of [[0,'#b7baa2'],[.14,'#a9bda6'],[.43,'#758d7c'],[.58,'#617660'],[1,'#354638']])light.addColorStop(u,c);
  g.fillStyle=light;g.fillRect(0,0,w,h);
  for(let i=0;i<12;i++){
   const x=i*w/12;
   g.fillStyle='#50564925';g.fillRect(x,0,w/12*.25,h);
   g.fillStyle='#fff1c650';g.fillRect(x+w/12*.77,0,1,h);
  }
  g.fillStyle='#fffce01d';g.beginPath();g.moveTo(0,0);g.lineTo(w*.8,0);g.lineTo(0,h*.46);g.closePath();g.fill();
 },96,128,{emissive:0x172922,emissiveIntensity:.67,roughness:.36,metalness:.12});
 const floor=(name,indoor,x0,z0,x1,z1,y,contacts)=>{
  const W=x1-x0,D=z1-z0;
  const mat=k.map(name,(g,w,h)=>{
   const toX=x=>(x-x0)*w/W,toY=z=>(z-z0)*h/D;
   g.fillStyle=indoor?'#978469':'#8d7966';g.fillRect(0,0,w,h);
   if(indoor){
    const chipX=w/14,chipY=h/21;
    for(let i=0;i<14;i++)for(let j=0;j<21;j++){
     const c=192+Math.floor(motif()*18);
     g.fillStyle='rgb('+(c+12)+','+c+','+(c-24)+')';
     g.fillRect(i*chipX+.65,j*chipY+.65,chipX-1,chipY-1);
    }
   }else{
    const a=.178*w/W,d=a*Math.sqrt(3);
    for(let i=0;i<w/a+2;i++)for(let j=-1;j<h/a+1;j++){
     const x=d*(i+.5*(j&1)),z=j*a*1.5;
     const tone=motif();g.fillStyle=tone<.16?'#b2866e':tone<.44?'#c79577':tone<.78?'#c9b08c':'#c4a17f';
     g.beginPath();for(let n=0;n<6;n++)g.lineTo(x+(a-.55)*Math.sin(n*tau/6),z+(a-.55)*Math.cos(n*tau/6));
     g.closePath();g.fill();
    }
   }
   for(let j=0;j<w*h/12;j++){
    g.fillStyle=j%2?'#57442818':'#faf1d319';g.fillRect(motif()*w,motif()*h,1,1);
   }
   // Contact colour is anchored to the very same plan that emits tables,
   // benches, flowerpots and columns. It does not replace the sun shadow.
   for(const [x,z,rx,rz] of contacts){
    if(x<x0-rx||x>x1+rx||z<z0-rz||z>z1+rz)continue;
    g.save();g.translate(toX(x),toY(z));g.scale(rx*w/W,rz*h/D);
    const grad=g.createRadialGradient(0,0,.24,0,0,1);grad.addColorStop(0,'#37230f83');grad.addColorStop(.6,'#40251256');grad.addColorStop(1,'#36261800');
    g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore();
   }
   for(const [X,Y] of [[1,0],[0,1]]){
    const r=g.createLinearGradient(0,0,w*X,h*Y);r.addColorStop(0,'#4737236c');r.addColorStop(.084,'#44362400');r.addColorStop(.925,'#44352400');r.addColorStop(1,'#47321979');g.fillStyle=r;g.fillRect(0,0,w,h);
   }
  },lite?384:768,lite?320:640);
  k.quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],plaster,mat);
 };
 return {paint,roof,timber,windowTint,floor};
}

// One welded batch per finish. The rings are revolved profiles, not boxes
// with a lamp image; each leaf folds around its central vein.
function batch(T,parent,name,opts={}){
 const xyz=[],rgb=[],idx=[],cache=new Map();
 const point=(p,tone,v=1)=>{
  if(!cache.has(tone))cache.set(tone,new T.Color(tone));
  const c=cache.get(tone);xyz.push(...p);rgb.push(c.r*v,c.g*v,c.b*v);return xyz.length/3-1;
 };
 const ring=(x,y,z,profile,n,tone)=>{
  let prev;
  for(const [h,r,b=1] of profile){
   const curr=[];for(let i=0;i<n;i++)curr.push(point([x+r*Math.cos(tau*i/n),y+h,z+r*Math.sin(tau*i/n)],tone,b));
   if(prev)for(let i=0;i<n;i++){
    const j=(i+1)%n;
    idx.push(prev[i],curr[i],prev[j],prev[j],curr[i],curr[j]);
   }
   prev=curr;
  }
 };
 const fold=(A,B,C,D,E,tone,light=1)=>{
  const a=point(A,tone,.52*light),b=point(B,tone,.88*light),c=point(C,tone,.99*light),d=point(D,tone,.69*light),e=point(E,tone,light);
  idx.push(a,b,e,b,c,e,c,d,e,d,a,e);
 };
 function end(){
  if(!idx.length)return;
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
  const mat=new T.MeshStandardMaterial({name:'Heritage Kitchen / '+name,vertexColors:true,side:T.DoubleSide,roughness:.78,...opts});
  const mesh=new T.Mesh(g,mat);mesh.name=mat.name;mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);
 }
 return {ring,fold,end};
}
export function cafeCraft(T,k,after,lite){
 const clay=batch(T,k.root,'terracotta and porcelain'),leaf=batch(T,k.root,'shaded courtyard'),
       lamps=batch(T,k.root,'ribbed silk',{emissive:0x3e2a0e,emissiveIntensity:.48}),
       wild=batch(T,after.root,'volunteer creepers');
 const rand=materialPrng(520914),veins=[0x608744,0x839648,0x547044,0x538756,0x758e49,0x47724f];
 const blade=(mesh,p,yaw,len,rise,width,low,col)=>{
  const dir=[Math.cos(yaw),Math.sin(yaw)];
  const project=(u,y,r)=>[p[0]+u*dir[0]-r*dir[1],p[1]+y,p[2]+u*dir[1]+r*dir[0]];
  mesh.fold(p,project(len*.45,rise*.68,width),project(len,rise-low,0),project(len*.45,rise*.68,-width),project(len*.59,rise*.85,0),col);
 };
 const potted=(x,z,tall=false)=>{
  const s=tall?1.3:.91,r=tall?.39:.29;
  const profile=[[0,.64],[.026,.78],[.051,.74],[.33,.9],[.346,1],[.409,1],[.414,.87],[.37,.84]].map(([h,v])=>[h*s,v*r]);
  clay.ring(x,.058,z,profile,lite?8:13,tall?0x697957:0x93624b);
  clay.ring(x,.058,z,[[.369*s,.84*r],[.369*s,.009]],9,0x4b3928);
  for(let n=0;n<(lite?12:23);n++){
   const u=rand(),v=tall?1.25:.74,a=tau*n*.618+.06*rand(),h=(.29+u*.76)*v,l=(.19+.25*(1-u))*v;
   blade(leaf,[x,.057+s*.369,z],a,l,h,.075+rand()*.038,(1-u)*.163,veins[n%veins.length]);
  }
  if(!lite)for(let j=0;j<3;j++){
   const h=.41*s+.48+rand()*.13,a=tau*rand(),p=[x+.12*Math.sin(a),h,z+.14*Math.cos(a)];
   k.beam([x,.28,z],p,.013,0x4a6735);
   for(let n=0;n<5;n++)blade(leaf,p,n*tau/5,.076,.079,.026,.018,j%2?0xd5673d:0xffae4b);
  }
 };
 function silk(x,y,z,attach,size=1,shade=0xf5b52e){
  const profile=[[-.197,.079,.7],[-.17,.128,.9],[-.112,.164,1],[-.005,.182,1.1],[.112,.161,1],[.17,.126,.93],[.196,.075,.8]].map(([dy,r,v])=>[dy*size,r*size,v]);
  lamps.ring(x,y,z,profile,lite?8:12,shade);
  for(const h of [-.199,.195])k.box(x,y+h*size,z,.139*size,.03*size,.139*size,0x82623d);
  k.box(x,y-.269*size,z,.027*size,.13*size,.027*size,0xb13e23);
  if(attach>y+.196*size)k.beam([x,attach,z],[x,y+.196*size,z],.013,0x524935);
  if(!lite)for(const [v,r] of [[.06,.175],[-.06,.175]])clay.ring(x,y,z,[[v*size,r*size],[(v+.009)*size,r*size]],12,0xa26325);
 }
 function cup(x,y,z){
  clay.ring(x,y,z,[[0,.041],[.012,.044],[.094,.05],[.099,.045],[.084,.044]],lite?6:9,0xf4ead7);
  clay.ring(x,y,z,[[.084,.0435],[.084,.003]],8,0x8d5531);
 }
 function tree(x,z){
  const bark=0x65523e;
  const canopy=materialPrng(715733);
  const trunk=[[x,.01,z],[x+.028,1.35,z-.03],[x-.22,2.87,z+.21],[x-.21,3.65,z+.24],[x-.52,4.34,z+.17]];
  for(let i=1;i<trunk.length;i++)k.beam(trunk[i-1],trunk[i],.18-i*.016,bark,undefined,k.solid);
  for(let j=0;j<12;j++){
   const a=j*2.4,u=.71+rand()*.77,origin=trunk[2+j%2],tip=[x-.25+Math.sin(a)*u,3.81+rand()*1.28,z+.3+Math.cos(a)*u];
   k.beam(origin,tip,.063,bark,undefined,k.solid);
   // Rounded, layered interior of each spray, plus folded tip leaves. A
   // woody branch now supports every spray, even when viewed from below.
   const r=.47+canopy()*.223,h=r*(.69+canopy()*.24);
   const mass=[[-.64,.007,.26],[-.52,.61,.6],[-.087,.935,.74],[.25,.998,.81],[.7,.719,.94],[.88,.419,1.1],[.96,.004,1.1]];
   leaf.ring(...tip,mass.map(([a,b,c])=>[a*h,b*r*.724,c]),lite?6:9,veins[j%6]);
   const count=lite?7:12;
   for(let i=0;i<count;i++){
    const angle=i*tau/count+canopy()*.49,len=(.84+canopy()*.56)*r;
    const p=[tip[0]+len*Math.cos(angle),tip[1]+(canopy()-.48)*h,tip[2]+len*Math.sin(angle)];
    k.beam(tip,p,lite?.028:.024,bark,undefined,k.solid);
    for(let q=0;q<(lite?3:6);q++){
     const phase=angle+tau*q/6;
     blade(leaf,p,phase,.17+canopy()*.24,.033+canopy()*.18,.092+canopy()*.078,canopy()*.18,veins[(i+q)%6]);
    }
   }
  }
 }
 function vines(x,y,z,scale=1){
  let p=[x,y,z];
  for(let i=0;i<9;i++){
   const t=[p[0]+(rand()-.5)*.11,p[1]-.126*scale,p[2]+(rand()-.5)*.08];
   after.beam(p,t,.013,0x5c6b37);
   blade(wild,p,i*2.4,.128*scale,-.029,.068*scale,.083,veins[i%6]);p=t;
  }
 }
 return {potted,cup,silk,tree,vines,end(){clay.end();leaf.end();lamps.end();wild.end();}};
}
