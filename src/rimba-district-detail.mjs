import {rotorPoints} from './rimba-fan-part.mjs';

export function installRimbaDistrictDetail(T,a,grade){
 const group=new T.Group();group.name='Rimba · district fittings';a.scene.add(group);
 const iron=new T.MeshStandardMaterial({color:0x34403b,roughness:.61,metalness:.32});
 const timber=new T.MeshStandardMaterial({color:0x785b42,roughness:.86});
 const slate=new T.MeshStandardMaterial({color:0x66685d,roughness:.89});
 const ivory=new T.MeshStandardMaterial({color:0xe8dfc7,roughness:.78});
 const beam=(x,y,z,w,h,d,m=iron)=>{
  const q=new T.Mesh(new T.BoxGeometry(w,h,d),m);
  q.position.set(x,y,z);group.add(q);q.receiveShadow=q.castShadow=true;return q;
 };
 // Real precedent: small high pavilion board on opposite side from the lawn.
 // Player-visible board has authored text, not the university's photo or logo.
 const sx=-112.36,sz=7.82,sy=grade(sx,sz)+3.67;
 beam(sx,sy,sz,1.38,.32,.078,ivory);
 for(const s of [-1,1])beam(sx+s*.55,sy+.557,sz,.033,.875,.038);
 a.sign('TAR UMT',sx,sy,sz+.04,1.225,.261,{yaw:0,background:'#e2ddcc',color:'#26383c'});
 // One batched Sculta rotor, driven by the existing cycle (no new animation loop).
 const rx=-110.50,rz=10.91,ry=grade(rx,rz)+4.57;
 beam(rx,ry+.397,rz,.046,.794,.046);
 const mount=beam(rx,ry+.789,rz,.164,.073,.164);
 mount.name='Rimba · fan roof mount';
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(rotorPoints,3));g.computeVertexNormals();g.computeBoundingSphere();
 const rotor=new T.Mesh(g,iron);rotor.name='Rimba · Sculta rotor';rotor.position.set(rx,ry,rz);group.add(rotor);
 // Lawn-edge directional board, well outside the straight-through stair approach.
 const bx=-118.06,bz=20.55,by=grade(bx,bz);
 beam(bx,by+.059,bz,.34,.118,.29,slate);
 beam(bx,by+.61,bz,.055,1.12,.055);
 beam(bx,by+1.11,bz,.97,.229,.054);
 beam(bx,by+1.238,bz,1.008,.038,.073,timber);
 a.sign('THE RIMBA  ↑',bx,by+1.11,bz+.029,.913,.179,{yaw:0,background:'#394b42',color:'#eee6ce'});
 a.sign('↑  BLOCK B',bx,by+1.11,bz-.029,.913,.179,{yaw:Math.PI,background:'#394b42',color:'#eee6ce'});
 a.block(bx,bz,.086,.086);
 a.block(bx,bz,.99,.071,0,{minY:by+1,maxY:by+1.272});
 // Low planting pockets drawn from the May 2024 lawn views. Keep all
 // plant detail beyond the through-path and avoid a flat raised slab over the grade.
 const verts=[],colors=[];
 let seed=67629;
 const rand=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
 const leaves=[0x526437,0x7d8846,0x879c47,0x66733c,0x9c9b57].map(c=>new T.Color(c));
 for(const [ax,az,width,depth] of [[-116.61,20.76,1.47,.55],[-108.84,20.36,1.38,.46]]){
  for(let j=0;j<48;j++){
   const s=(rand()-.5)*width,t=(rand()-.5)*depth;
   if((2*s/width)**2+(2*t/depth)**2>1)continue;
   const x=ax+s,z=az+t,y=grade(x,z)+.018;
   const angle=rand()*6.283,num=3+Math.floor(rand()*3);
   for(let k=0;k<num;k++){
    const a0=angle+k*6.283/num,dx=Math.cos(a0),dz=Math.sin(a0),h=.115+rand()*.116,d=.070+rand()*.09,w=.024+rand()*.022;
    const color=leaves[Math.floor(rand()*leaves.length)];
    const p=[[x,y,z],[x+d*.54*dx-w*dz,y+h*.64,z+d*.54*dz+w*dx],[x+d*dx,y+h,z+d*dz],[x+d*.52*dx+w*dz,y+h*.63,z+d*.52*dz-w*dx]];
    for(const [i,f] of [[0,.48],[1,.80],[2,1.02],[0,.48],[2,1.02],[3,.72]]){verts.push(...p[i]);colors.push(color.r*f,color.g*f,color.b*f);}
   }
  }
 }
 const shrubs=new T.BufferGeometry();
 shrubs.setAttribute('position',new T.Float32BufferAttribute(verts,3));
 shrubs.setAttribute('color',new T.Float32BufferAttribute(colors,3));shrubs.computeVertexNormals();
 const planting=new T.Mesh(shrubs,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.92}));
 planting.name='Rimba · low lawn-border planting';planting.receiveShadow=true;group.add(planting);
 return (dt,blend,reduce,x,z)=>{
  if(!reduce&&Math.hypot(x-rx,z-rz)<38)rotor.rotation.y=(rotor.rotation.y+dt*1.8*Math.max(0,1-1.18*blend))%(2*Math.PI);
 };
}
