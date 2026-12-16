import treeAtlas from './assets/rain-tree.webp?inline';
import {gatePoint,gateCenter} from './gate-alignment.mjs';

// Overgrowth only. Solid tree cores are in rainwood.mjs, shared with the C++ bake.
export function reclaim(T,scene,wood,grade,lite,reduce){
 const fresh=new T.Group(),wild=new T.Group();scene.add(fresh,wild);
 const wind={value:0},era={value:0},rand=(()=>{let u=63619;return ()=>((u=Math.imul(u,1664525)+1013904223>>>0)/4294967296)})();
 const tau=2*Math.PI,cos=Math.cos,sin=Math.sin,at=(x,z)=>gatePoint(x+gateCenter[0],z+gateCenter[1]);
 const atlas=new T.TextureLoader().load(treeAtlas);atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4;
 const branch=new T.PlaneGeometry(1,1,3,2),leaf=new T.BufferGeometry(),blade=new T.BufferGeometry();
 const pos=branch.attributes.position;
 for(let i=0;i<pos.count;i++)pos.setZ(i,.20*pos.getX(i)**2-.28*pos.getY(i)**2);
 branch.computeVertexNormals();
 function geo(g,v,i){g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(i);g.computeVertexNormals();return g}
 geo(leaf,[0,.48,0,-.24,.57,.06,-.44,.22,0,-.36,-.12,.02,0,-.61,.15,.36,-.12,.02,.44,.22,0,.24,.57,.06,0,.04,.11],[0,1,8,1,2,8,2,3,8,3,4,8,4,5,8,5,6,8,6,7,8,7,0,8]);
 geo(blade,[-.33,0,0,.33,0,0,-.49,.49,.165,.46,.5,.14,-.22,.81,.49,.21,.8,.50,0,.92,.88],[0,1,2,1,3,2,2,3,4,3,5,4,4,5,6]);
 const stem=new T.CylinderGeometry(.75,1,1,4,1,true);
 const buckets=new Map(),temp=new T.Object3D(),mats=new Map(),tint=new T.Color();
 function put(g,x,y,z,w,h,d,a,b,c,color,phase=1){
  const id=[phase,g.id,Math.floor((x+32)/60),Math.floor((z+8)/60)].join('/');
  if(!buckets.has(id))buckets.set(id,{g,phase,m:[],rgb:[]});
  const bin=buckets.get(id);temp.position.set(x,y,z);temp.rotation.set(b,a,c,'YXZ');temp.scale.set(w,h,d);temp.updateMatrix();
  bin.m.push(...temp.matrix.elements);tint.set(color);bin.rgb.push(tint.r,tint.g,tint.b);
 }
 function shrub(x,y,z,h,phase=1,N=4){
  for(let b=0;b<N;b++){
   const angle=b*2.38+rand(),s=h*(.65+rand()*.49);
   put(branch,x+.15*s*sin(angle),y+s*.36,z+.15*s*cos(angle),1.55*s,s,s,angle,rand()*.82,rand()*.36-.18,[0xb8c18c,0xd7cb93,0xf6ecbb,0xaabcb2][b%4],phase);
  }
 }
 for(const [phase,x,y,z,r] of wood.crowns){
  for(let j=0;j<(lite?4:8);j++){
   const a=j*2.4+rand(),s=r*(2.6+rand()*2.7);
   put(branch,x+.9*sin(a),y+.35+(rand()-.5)*2.1,z+.9*cos(a),s*1.8,s,s,a,.52+rand()*.98,rand()*.6-.3,[0xe1e3ba,0xeddbb3,0xbfc698,0xe9dfa5][j%4],phase);
  }
 }
 const greens=[0x577235,0x86a046,0x93a83e,0x36572e,0x5a812d,0x335932,0x7a8d31,0x425927];
 function curtain(x,y,z,h,yaw=0,n=5){
  for(let j=0;j<n;j++){
   const r=rand()-.5,l=h*(.2+.8*rand()),u=x+cos(yaw)*r*.86,v=z-sin(yaw)*r*.86,a=rand()*tau;
   put(stem,u,y-l/2,v,.009,l,.009,0,0,0,0x4a482c);
   for(let t=0;t<l;t+=.127+rand()*.102){
    const s=(.095+rand()*.16)*(1.12-t/l*.42),rot=a+t*16.6;
    put(leaf,u+sin(rot)*s*.32,y-t,v+cos(rot)*s*.32,s,s*1.3,s,rot,-.06-rand()*.65,rand()-.5,greens[rand()*8|0]);
   }
  }
 }
 function tuft(x,y,z,R,phase=1){
  const n=lite?10:17;
  for(let i=0;i<n;i++){
   const a=i*2.399+rand()*.71,s=R*(.32+.63*rand()),d=i/n;
   put(blade,x+sin(a)*d*s*.46,y-.032,z+cos(a)*d*s*.46,s*(.048+rand()*.176),s,s*.45,a,.02+d*.61,.3*rand()-.15,greens[(i+2)%8],phase);
  }
 }
 for(const [x,y,z] of wood.anchors)curtain(x,y,z,1.2+rand()*2,0,3);
 // Canopy rim follows the actual rotated ellipse, with no central wall of foliage.
 for(let i=0;i<54;i++){
  const a=i*tau/54,[x,z]=at(10.16*cos(a),3.71*sin(a));
  if(i%13>7&&rand()<.77)continue;
  const h=.58+2.75*rand()**2;
  curtain(x,6.61,z,h,.559+Math.PI/2-a,4);shrub(x,6.52,z,.28+rand()*.74,1,3);
 }
 for(const d of [-1,1]){
  const [x,z]=at(d*8.71,1.57);curtain(x,5.93,z,5.9,.559,7);shrub(x,.11,z,1.44);
  for(let i=0;i<34;i++){
   const [u,v]=at(d*(12.85+rand()*1.85),1.6+rand()*8.9);
   shrub(u,.22,v,.62+rand()*.72,0,3);shrub(u,.32,v,1.4+rand()*1.91);
  }
  for(let i=0;i<126;i++){
   const depth=3+rand()*11,[x,z]=at(d*(10.83+rand()*2.2),depth);
   tuft(x,.09,z,.32+rand()*.88);
  }
  for(let i=0;i<35;i++){
   const z1=4.15+rand()*9.25,[x,z]=at(d*(.12+2.18*Math.sqrt(Math.max(0,1-((z1-8.9)/4.62)**2))*rand()),z1);
   tuft(x,.107,z,.18+rand()*.66);
  }
  const [a,b]=at(d*1.79,1.26);curtain(a,5.27,b,4.9,.559,5);
 }
 for(let i=0;i<710;i++){
  const a=rand()*tau,r=3+rand()*12,[x,z]=at(cos(a)*r,6+sin(a)*r*.74),s=.045+rand()*.14;
  put(leaf,x,.115+rand()*.006,z,s*.76,s,s*.45,rand()*tau,-1.48,0,[0xc58942,0x795b34,0x9e8a42,0x655137][i%4]);
 }
 // The Bayu shop line has a four metre beam grid. Keep the through aisles open.
 const h=grade(0,0);
 for(const d of [-1,1]){
  for(let z=-21;z<=21;z+=6){
   curtain(6.28*d,h+4.12,z,3.88,1.57,10);
   for(let j=0;j<6;j++){const x=d*(5.7-rand()*.87),v=z+rand()*1.45-.72;tuft(x,h+.04,v,.7+rand()*.9);shrub(x,h+.055,v,.67+rand()*.53)}
  }
  for(let v=-18;v<=18;v+=3){
   curtain(d*4.6,h+4.26,v,1.4+rand()*1.72,1.57,6);
   for(let j=0;j<9;j++)tuft(d*(3.34+rand()*1.09),h+.04,v+rand()*2,.28+rand()*.41);
  }
  for(let i=0;i<26;i++){
   const t=i*.12+rand()*.08,x=d*4.28*cos(t)+8.23,z=43.39-(x-8.23)*.251+sin(t)*.58;
   tuft(x,grade(8.23,43.39)+.57,z,.33+rand()*.54,0);
  }
 }
 for(const [x,z,H,a] of [[-46.25,4.71,3.05,0],[-46.21,-3.39,3.08,0],[-48.68,16.8,2.42,0],[-54.35,18.42,3.08,0],[-56.49,9.53,3.14,0],[-51.59,4.96,3.04,0],[-40.99,4.02,3.86,1.57],[-44.97,14.05,2.75,1.57],[-44.97,11.39,2.75,1.57]]){
  curtain(x,H-.718,z,H*.91,a,11);shrub(x,-.713,z,1.21);tuft(x,-.715,z,.86);
 }
 for(const [x,z] of [[-42.67,8.97],[-43.23,14.59],[-51.5,4.96],[-54.48,-2.04],[-55.31,17.41],[-46.21,-5.25],[-44.76,15.91]]){
  for(let i=0;i<9;i++)tuft(x+rand()*.95-.49,-.72,z+rand()*.92-.43,.33+rand()*.52);
 }
 // Site planting around the sign and the century-old stands.
 for(let i=0;i<50;i++){
   const t=rand()*10.62-5.31,x=8.23+t*.97,z=43.39-t*.244-.09;
   shrub(x,grade(8.23,43.39)+.45,z,.36+rand()*.29,0,3);
 }
 const top=grade(0,0)+20.53;
 for(let i=0;i<51;i++){
    const z=rand()*27-13.5;
    shrub(20.3,top+.93,z,1.03+1.51*rand());
    tuft(20.11,top,z,.33+rand()*.77);
    if(i%3===0)curtain(20.16,top+6.13,z,2.45+rand()*2.83,1.57,6);
 }
 for(let i=0;i<(lite?140:320);i++){
   const t=rand()*tau,r=4+12.82*rand(),x=r*cos(t),z=r*sin(t)*1.58;
   tuft(x,top,z,.31+rand()*.71);
   if(i%6===0)shrub(x,top,z,.7+rand()*.65);
 }
 // Wind runs in the vertex stage. Rooted blades bend at tips only.
 for(const {g,phase,m,rgb} of buckets.values()){
  const id=phase+':'+g.id;
  if(!mats.has(id)){
   const mat=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.83,map:g===branch?atlas:null,alphaTest:g===branch?.33:0});
   mat.name='Monsoon / '+id;mat.shadowSide=T.DoubleSide;
   mat.onBeforeCompile=shader=>{
    shader.uniforms.uWind=wind;shader.uniforms.uEpoch=era;
    shader.vertexShader='uniform float uWind,uEpoch;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    float sway=sin(instanceMatrix[3].x*1.74+uWind*1.3+instanceMatrix[3].z*.82);
    transformed.x += ${g===stem?'0.0':g===branch?'0.015*(position.y+.5)':g===blade?'0.15*position.y*position.y':'0.072*(.6-position.y)'}*sway;
    ${phase?'transformed *= smoothstep(.12,.93,uEpoch);':''}`);
   };
   mat.customProgramCacheKey=()=>'monsoon-v8/'+id;mats.set(id,mat);
  }
  const obj=new T.InstancedMesh(g,mats.get(id),m.length/16);
  obj.instanceMatrix.array.set(m);obj.instanceColor=new T.InstancedBufferAttribute(new Float32Array(rgb),3);
  obj.computeBoundingSphere();obj.receiveShadow=true;obj.castShadow=g===branch||(!lite&&g===leaf);
  obj.name='Monsoon / '+id;(phase?wild:fresh).add(obj);
 }
 return (year,t)=>{era.value=year;wind.value=reduce?0:t;wild.visible=year>.12};
}
