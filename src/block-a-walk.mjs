import {roadWriter} from './campus-packs/campus-road-geometry.mjs';
export const BLOCK_A_PATH=Object.freeze([[-137.561,85.4],[-135.355,80.469],[-132.26,73.78],[-127.32,69.71],[-127.25,65.25],[-127.25,62.24],[-127.25,59.9],[-127.25,56.52],[-127.25,53.04],[-127.25,49.55],[-127.25,47.58]]);
export const BLOCK_A_VIEW=Object.freeze({p:[-127.25,59.4],yaw:0,pitch:.104});
export function installBlockAWalk(T,a,grade){
 const root=new T.Group();root.name='Block A · sheltered crossing details';a.scene.add(root);
 const w=roadWriter(T,{scene:root,lite:a.lite},{cell:64});
 const x=-127.25;
 // The distinctive warm brick strip follows the same local grade as the walk.
 // In the aerial it runs under the wave roof and does not replace the lanes.
 const rect=(ax,z,sx,sz,y,col,f=1)=>{
   const q=[[ax,z],[ax,z+sz],[ax+sx,z+sz],[ax+sx,z]];
   w.face(q.map(([u,v])=>[u,grade(u,v)+y,v]),col,0,f);
 };
 for(let n=0;n<23;n++){
   const z=50.31+n*.242;
   rect(x-1.23,z,2.46,.242,.092,0x747069);
   const offset=n%2?.143:0;
   for(let j=-1;j<9;j++){
     let u=Math.max(x-1.225,x-1.23+j*.285+offset+.009);
     const r=Math.min(x+1.223,x-1.23+(j+1)*.285+offset-.008);
     if(r-u>.01)rect(u,z+.008,r-u,.221,.102,[0xae7b61,0xa1735c,0xb38e76,0x9e7869,0xbe987e][((j+17)*13+n*11)%5],[.92,1,.97,.9]);
   }
 }
 // Low ash edge and longitudinal drain, all flush along the walking width.
 for(let z=51.2;z<55.3;z+=.42){
   for(const u of [x-1.36,x+1.25])rect(u,z,.125,.397,.101,0xb4b0a3);
 }
 const slab=(a,b,c,d,h,col)=>rect(a,b,c,d,h,col);
 // Short light paving at the south mouth of the arched veranda.
 for(let j=0;j<7;j++)for(let i=-2;i<=2;i++)
   slab(x+i*.46-.23,56.16+j*.205,.444,.186,.093,[0xb8b0a0,0xafa799,0xa79e91][(i+9+j)%3]);
 // Where the older schematic drive ends, short graded stone slabs bridge
 // the grass gap. Their pitch follows the exact same walk surface.
 for(let j=0;j<20;j++){
   const z=62.79+.236*j;
   rect(x-1.026,z,2.052,.236,.104,0x77776e);
   for(let i=0;i<4;i++)rect(x-.995+i*.499,z+.006,.484,.223,.116,
     [0xa29d90,0xa7a294,0xaaa498,0xa39d8c][(i+2*j)%4],[.95,1,.98,.95]);
 }
 rect(x-1.23,55.87,2.46,.29,.091,0xaca596);
 const stats=w.finish();
 const signBase=[-129.04,60.92],gy=grade(...signBase);
 const mat=new T.MeshStandardMaterial({color:0x656f69,metalness:.27,roughness:.43});
 const signpost=new T.Mesh(new T.CylinderGeometry(.032,.036,1.55,8),mat);
 signpost.position.set(signBase[0],gy+.785,signBase[1]);signpost.castShadow=true;root.add(signpost);
 a.block(signBase[0],signBase[1],.10,.10);
 a.block(signBase[0],signBase[1]+.035,1.28,.041,0,{minY:gy+1.45,maxY:gy+1.72});
 a.sign('↑  BLOCK A',signBase[0],gy+1.585,signBase[1]+.035,1.28,.27,{yaw:0,background:'#3b5357',color:'#ede5d4'});
 return stats;
}
