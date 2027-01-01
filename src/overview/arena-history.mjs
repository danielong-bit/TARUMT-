import {arena,arenaWorld} from './arena-plan.mjs';
import {campusProfile} from '../campus-height.mjs';

// Join the stripes along the curve itself. Shared edge positions keep
// the pitch and its skirt watertight even at a grazing camera angle.
export function historicPad(T,phase){
 const pos=[],colors=[],base=campusProfile(0,0)+.34;
 const edge=v=>23*Math.sqrt(Math.max(0,1-(Math.max(0,Math.abs(v)-24)/19)**2));
 const at=(u,v,h=0)=>{const [x,z]=arenaWorld(u,v);return [x,base+h,z];};
 const grass=['#57915c','#619b66'].map(c=>new T.Color(c));
 const rim=new T.Color(phase?'#936444':'#486f42'),soil=new T.Color('#b88760');
 const tri=(a,b,c,col)=>{
  pos.push(...a,...b,...c);
  for(let i=0;i<3;i++)colors.push(col.r,col.g,col.b);
 };
 const cuts=[-24,24];
 for(let i=0;i<=32;i++){
  const v=24+19*Math.sin(i*Math.PI/64);
  cuts.push(-v,v);
 }
 for(let v=-40;v<=40;v+=4)cuts.push(v);
 const rows=[...new Set(cuts)].sort((a,b)=>a-b);
 for(let i=1;i<rows.length;i++){
  const a=rows[i-1],b=rows[i],w=edge(a),d=edge(b);
  const tint=phase?soil:grass[Math.floor((a+b)/8)&1];
  if(w>0)tri(at(-w,a),at(-d,b),at(w,a),tint);
  if(d>0)tri(at(w,a),at(-d,b),at(d,b),tint);
  for(const k of [-1,1]){
   const p=at(k*w,a),q=at(k*d,b),r=at(k*w,a,-2),s=at(k*d,b,-2);
   tri(p,q,r,rim);tri(r,q,s,rim);
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 g.computeVertexNormals();
 const pad=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,toneMapped:false,side:T.DoubleSide}));
 pad.name=phase?'Arena site · earthworks':'Arena site · original pitch';
 return pad;
}

// Illustrative map-only stages, in the same local frame as the Sky Field.
// These aren't survey records and must never replace walking collisions.
export function historicSite(phase){
 const rows=[],base=campusProfile(0,0)+.34;
 const put=(u,y,v,w,h,d,col,a=0)=>{
  const [x,z]=arenaWorld(u,v);
  rows.push([x,base+y,z,w,h,d,col,arena.yaw+a]);
 };
 const chalk='#f4f0de',ink='#294660',gold='#f4b13b',red='#c45939';
 const track=phase===0;
 if(track){
  const stripe=(u,v,w,d,a)=>put(u,.018,v,w,.034,d,chalk,a);
  stripe(0,0,32,.16);
  for(const s of [-1,1]){
   stripe(s*16,0,.16,55);stripe(0,s*27.5,32,.16);
   stripe(0,s*20,16,.16);stripe(0,s*24,7,.16);
   for(const side of [-1,1]){
    stripe(side*8,s*23.75,.16,7.5);stripe(side*3.5,s*25.75,.16,3.5);
    put(side*2.2,1.15,s*27.5,.15,2.3,.15,chalk);
   }
   put(0,2.3,s*27.5,4.55,.15,.15,chalk);
   // Sideline bleachers, with striped university canopies.
   for(let j=0;j<4;j++)put(s*(18+j),.24+j*.38,0,1,.54,22,j%2?ink:'#568cac');
   put(s*19,.01,1.1,6,.014,22,'#345645');
   for(let j=-2;j<=2;j++)put(s*21,2,j*5,.17,4,.17,ink);
   for(let j=-5;j<=5;j++)put(s*20,4,j*2,5,.18,2,j%2?chalk:'#3886ad');
  }
  for(let i=0;i<36;i++){
   const a=i*Math.PI/18;stripe(Math.sin(a)*4.9,Math.cos(a)*4.9,.9,.16,a);
  }
 }else{
  const slab='#c5bcab',concrete='#a99d8e';
  for(const y of [.18,4.2,8.2]){
   put(0,y,0,39,.52,55,slab);
   for(const side of [-1,1]){
    put(0,y,side*30,31,.52,5,slab);
    put(side*19.5,y+.39,0,.18,.45,55,red);
    for(let i=-4;i<=4;i++)put(side*19.5,y+.73,i*6.6,.15,1.02,.15,gold);
   }
  }
  for(let i=-2;i<=2;i++)for(let j=-4;j<=4;j++){
   const h=10.3+1.8*Math.cos(i*3+j*3.7);
   put(i*9,h/2,j*6.5,.78,h,.78,concrete);
   put(i*9,h+.57,j*6.5,.23,1.16,.23,ink);
   put(i*9+.42,8.472,j*6.5+.28,1.7,.02,.9,'#928675',-.55);
  }
  // Lattice tower crane, counterweights, trolley and suspended hook.
  put(-11,9,8,3,2,3,slab);
  for(const x of [-12,-10])for(const z of [7,9])put(x,19,z,.23,20,.23,gold);
  for(let y=10;y<29;y+=2)put(-11,y,8,2.3,.19,2.3,gold);
  for(const y of [25,26.5])put(0,y,8,42,.22,1.5,gold);
  for(let x=-21;x<22;x+=2)put(x,25.75,8,.2,1.5,1.5,gold);
  put(-19,24.1,8,3.85,1.8,2.1,concrete);
  put(-9,24,8,2,2,2,ink);put(-9,23,8,2.2,.33,2.3,gold);
  put(14,20,8,.1,10,.1,ink);put(14,15,8,.84,.78,.84,gold);
  for(let i=0;i<6;i++)put(6+i*.73,8.68,-9,.61,.44,5.2,i%2?'#84604a':'#956749');
  for(let j=0;j<3;j++)put(-8,8.7+j*.48,-18,6.8,.44,2,slab);
  for(let i=-4;i<=4;i++)for(const s of [-1,1])put(s*22,1,i*5,1,2,4.92,i%2?chalk:'#2873a1');
 }
 return rows;
}
