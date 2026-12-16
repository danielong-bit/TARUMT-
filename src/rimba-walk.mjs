import {campusProfile as grade,RIMBA_RUN} from './campus-height.mjs';

// West covered walk. Keep the map's six protected posts and roof width.
// Use a pitched central span instead of letting a flat canopy lose contact
// with its posts on the descent to B. No new blockers or changes to the two platform levels.
export function rimbaWalk(T,a,{roof,concrete,steel}){
 const x=-120.36,start=1.70,end=25.50,{north,south}=RIMBA_RUN;
 const h0=grade(x,north),h1=grade(x,south);
 const level=z=>h0+(h1-h0)*Math.min(1,Math.max(0,(z-north)/(south-north)));
 function piece(from,to,clearance,width,depth,material){
  // The end column is centred on start. Leave its outer half covered
  // without moving any column, walkway, landing or collision boundary.
  if(from===start)from-=.15;
  const z=(from+to)*.5,dy=level(to)-level(from);
  const beam=a.box(x,(level(from)+level(to))*.5-grade(x,z)+clearance,z,
    width,depth,Math.hypot(to-from,dy)+.038,material);
  beam.rotation.x=-Math.atan2(dy,to-from);
  beam.name='Rimba walk / '+(material===roof?'roof':'soffit');
 }
 for(const [from,to] of [[start,north],[north,south],[south,end]]){
  piece(from,to,3.08,3.85,.18,roof);
  piece(from,to,2.95,3.60,.11,concrete);
 }
 for(let j=0;j<=end-start;j+=4.1){
  const z=start+j,p=x+1.67,height=level(z)+2.98-grade(p,z);
  const post=a.box(p,(height-.108)/2,z,.23,height+.108,.23,steel);
  post.name='Rimba walk / post';
  a.block(p,z,.26,.26);
 }
 // Visible paving down the west link, sampled more closely on the curved
 // ramp. Deform once in gradeLegacyScene, using the same profile as movement.
 const pos=[],uv=[],idx=[],colors=[],left=-121.54,right=-119.39;
 // Keep the transverse sample lines on both edges of the narrow apron blend.
 const xs=[left,-121.28,-121,-120.72,-120.46,-120.23,-120.06,-120,-119.94,-119.88,-119.82,-119.75,-119.65,right],cols=xs.length-1;
 const row=(z)=>{
  for(let i=0;i<=cols;i++){
   const k=pos.length/3;
   pos.push(xs[i],.013,z);uv.push((xs[i]-left)/(right-left),(z-start)/2.06);
   const l=i===0||i===cols?.224:.385;colors.push(l,l*.974,l*.862);
   if(k>cols&&i)idx.push(k-cols-2,k-1,k,k,k-cols-1,k-cols-2);
  }
 };
 for(const [from,to,n] of [[start,north,24],[north,19.1,6],[19.1,23.1,40],[23.1,south,6],[south,end,8]])
  for(let i=0;i<n;i++)row(from+(to-from)*i/n);
 row(end);
 // Double row of rectangular stones along a slight S through the grass.
 // The connections match the existing game route; the curve is indicative.
 const center=z=>-114.25+.42*Math.sin((z-18.63)*1.161);
 for(let i=0;i<10;i++)for(const s of [-1,1]){
  const z0=18.72+.47*i,z1=z0+.441,x=center((z0+z1)*.5)+s*.321;
  const top=(i+s+2)%3===0?.584:.514;
  for(let j=0;j<5;j++)for(const dir of [-1,1]){
   const k=pos.length/3;
   pos.push(x+.301*dir,.027,z0+(z1-z0)*j/4);
   colors.push(top,top*.96,top*.84);uv.push((dir+1)/2,j/4);
   if(j&&dir===1)idx.push(k-3,k-1,k,k,k-2,k-3);
  }
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geometry.setIndex(idx);geometry.computeVertexNormals();
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const path=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.88}));
 path.userData.gradeSurface=true;path.receiveShadow=true;
 path.name='Rimba walk / paving';a.scene.add(path);
}
