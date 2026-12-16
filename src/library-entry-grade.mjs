import {grainSide,grainBase64} from './library-concrete-grain.mjs';
// Photo-informed east staircase. Dimensions are a playable fit, not a survey.
export const LIBRARY_LIFT=1.2;
export const LIBRARY_DECK=LIBRARY_LIFT+.093;
export const LIBRARY_STAIR={upper:16.5,tread:.304,landing:.744,count:15,split:8,width:9.6,lowerWidth:10.1};
const {upper,tread,landing,count,split,width,lowerWidth}=LIBRARY_STAIR;
export const LIBRARY_STAIR_FRONT=upper+tread*(count-1)+landing;
export const LIBRARY_FORECOURT={near:LIBRARY_STAIR_FRONT,far:23.7,width:12.3};
export function libraryTreads(){
 let v=LIBRARY_STAIR_FRONT;
 return Array.from({length:count},(_,i)=>{
   const n=i+1,d=n===split?landing:tread,center=v-d/2;
   v-=d;
   return {id:'library-stair-'+n,v:center,w:n<=split?lowerWidth:width,d,y:LIBRARY_DECK*n/(count+1),landing:n===split};
 });
}
export function libraryEntryGrade(T,a,anchor){
 const [x,z]=anchor, g=new T.Group();g.name='Library / east steps and forecourt';g.userData.gradeAnchor=anchor;
 g.position.set(x,0,z);g.rotation.y=Math.PI*.5;a.scene.add(g);
 const solid=new T.BoxGeometry(1,1,1), groups=new Map(), coord=(u,v)=>[x+v,z-u];
 const concrete=new T.MeshStandardMaterial({color:'#ffffff',roughness:.81,polygonOffset:true,polygonOffsetFactor:-1});
 // Separate deterministic texels; do not consume the shared campus RNG.
 const paint=(name,color,draw,repeats)=>{
   const mat=concrete.clone();mat.name=name;mat.color.set(color);
   if(typeof document==='undefined')return mat;
   const c=document.createElement('canvas');c.width=c.height=192;
   const ctx=c.getContext('2d');draw(ctx,192,192);
   if(name==='Library ceramic pavers'){
    const img=ctx.getImageData(0,0,c.width,c.height),g=atob(grainBase64);
    for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
     const sample=(Math.floor(y*grainSide/c.height)*grainSide+Math.floor(x*grainSide/c.width));
     const k=1+Math.max(-.07,Math.min(.07,(g.charCodeAt(sample)-100)*.00085));
     const j=(y*c.width+x)*4;
     for(let n=0;n<3;n++)img.data[j+n]*=k;
    }
    ctx.putImageData(img,0,0);
   }
   const map=new T.CanvasTexture(c);
   map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;
   map.repeat.set(...repeats);map.anisotropy=4;
   mat.color.set('#ffffff');mat.map=map;
   return mat;
 };
 const tile=paint('Library ceramic pavers','#b89883',(ctx,w,h)=>{
   for(let j=0;j<8;j++)for(let i=0;i<8;i++){
     const u=i*w/8,v=j*h/8,k=(j*205+i*47+i*j*3)%19-9;
     ctx.fillStyle='rgb('+[173+k,146+k,129+k].join(',')+')';ctx.fillRect(u,v,w/8,h/8);
     ctx.fillStyle='#d1bdb1';ctx.fillRect(u,v,w/8,1.5);ctx.fillRect(u,v,1.5,h/8);
     ctx.fillStyle='#9c827242';ctx.fillRect(u+w/8-2,v,2,h/8);
   }
 },[3,1]);
 const treadTile=tile.clone();treadTile.name='Library ceramic stair treads';
 if(tile.map){treadTile.map=tile.map.clone();treadTile.map.repeat.y=.125;treadTile.map.needsUpdate=true;}
 const landingTile=tile.clone();landingTile.name='Library ceramic half landing';
 if(tile.map){landingTile.map=tile.map.clone();landingTile.map.repeat.y=.25;landingTile.map.needsUpdate=true;}
 const m=new T.Matrix4(), clr=new T.Color();
 const batch=(u,y,v,w,h,d,c,mat=concrete)=>{
  const b=groups.get(mat)??[];groups.set(mat,b);
  b.push([new T.Matrix4().makeScale(w,h,d).setPosition(u,y,v),c]);
 };
 const st=libraryTreads(),bottom=LIBRARY_STAIR_FRONT;
 const addSupport=(id,u,v,w,d,y,priority=20)=>{
  const [sx,sz]=coord(u,v);a.support({id,x:sx,z:sz,w:d,d:w,y,priority,gradeAnchor:anchor});
 };
 const wall=(u,v,w,d,lo,hi)=>{
  const [wx,wz]=coord(u,v);a.block(wx,wz,d,w,0,{minY:lo,maxY:hi,gradeAnchor:anchor});
 };
 addSupport('library-level-g',0,0,24,33,LIBRARY_DECK);
 batch(0,.55,0,24,1.2,33,'#a6998a');
 for(const [u,v,w,d] of [[-11.96,0,.18,33],[11.96,0,.18,33],[0,-16.4,24,.2],
    [-8.4,16.39,7.2,.24],[8.4,16.39,7.2,.24]])wall(u,v,w,d,-.15,LIBRARY_DECK-.10);
 for(const {id,v,w,d,y,landing} of st){
   addSupport(id,0,v,w,d,y);
   // Tile and contrast nosing are inlaid within the tread, not extra steps.
   batch(0,(y-.125)*.5,v,w,y+.085,d,'#b3a496'); // Core terminates .020 below the ceramic top.
   batch(0,y-.018,v,w,.036,d,'#ffffff',landing?landingTile:treadTile);
   const rise=LIBRARY_DECK/(count+1);
   batch(0,y-rise/2,v+d/2+.002,w,rise-.008,.005,'#eed4c1',treadTile);
   for(const side of [-1,1])batch(side*(w/2-.095),y-.008,v,.146,.017,d,'#83685a');
   batch(0,y-.009,v+d*.5-.035,w,.019,.07,'#6d5145');
 }
 const apron=LIBRARY_FORECOURT;
 // Only register a paving cut when the replacement geometry is installed.
 // The later street pass bends with the terrain; this plinth stays level.
 a.scene.userData.libraryPavingCuts=[
  {west:x+upper,east:x+apron.near,north:z-width/2,south:z+width/2},
  {west:x+apron.near,east:x+apron.far,north:z-apron.width/2,south:z+apron.width/2}
 ];
 batch(0,-.041,(apron.near+apron.far)/2,apron.width,.176,apron.far-apron.near,'#fffaf1',tile);
 // Paired brick planters step down beside the stair, never narrowing the treads.
 const brick=paint('Library retaining brick','#924e3d',(ctx,w,h)=>{
  ctx.fillStyle='#ac8375';ctx.fillRect(0,0,w,h);
  for(let j=0;j<8;j++)for(let i=-1;i<7;i++){
   const p=((i+7)*9+j*17)%16,k=(j%2)*w/14;
   ctx.fillStyle='rgb('+[125+p,65+p,47+p].join(',')+')';
   ctx.fillRect(i*w/7+k,j*h/8,w/7-2,h/8-2);
  }
 },[2,1]);
 // The elevated wing bases continue the masonry vocabulary instead of
 // leaving a tall, blank concrete slab beside the forecourt.
 for(const s of [-1,1]){
  batch(s*8.43,.487,16.506,7.10,1.015,.029,'#e4c8bc',brick);
  batch(s*8.43,.995,16.529,7.1,.091,.11,'#a79580');
  batch(s*11.996,.444,.35,.038,.908,32.1,'#dfd4bf',brick);
  batch(s*12.028,.957,.35,.09,.081,32.5,'#a39283');
  batch(s*9.87,.022,18.44,3.28,.04,3.7,'#f8eee1',tile);
 }
 const greens=['#768342','#8b9950','#7e9445','#697c43','#929f57'];
 const leaves=[];
 for(const sign of [-1,1])for(let j=0;j<7;j++){
   const d=(bottom-16.5)/7,u=(j<3?6.52:6.74)*sign,v=16.5+d*(j+.5),y=1.48-j*.148,w=3.25;
   batch(u,(y-.06)*.5,v,w,y+.06,d,'#ffffff',brick);
   batch(u,y+.027,v,w+.067,.066,d+.042,'#897668');
   batch(u,y+.073,v,w-.14,.038,d-.11,'#4d4330');
   wall(u,v,w,d,-.1,y+.38);
   // Low clipped hedge clusters and a few small shoots over the coping.
   for(let k=0;k<11;k++){
    const q=k,r=(k%2-.5)*.10;
    leaves.push([u+(q-5)*.265,y+.214+.022*Math.sin(q+j),v+r,
      .41,.36+.055*Math.cos(q*2),.57,greens[(k+j)%greens.length]]);
    if(k%3===0)leaves.push([u+(q-5)*.265+.12,y+.318,v+.197,.22,.193,.236,greens[(k+j+2)%greens.length]]);
   }
 }
 // Drainage alongside the toe of the staircase and an inlaid landing seam.
 for(const u of [-5.82,5.82]){
  batch(u,.050,bottom+.64,.27,.013,.98,'#524e47');
  for(let i=0;i<11;i++)batch(u,.058,bottom+.18+i*.093,.248,.013,.022,'#888279');
 }
 for(let i=0;i<13;i++)batch(-5.88+i*.98,.048,apron.far-.13,.73,.003,.022,'#a09184');
 const hedge=new T.InstancedMesh(new T.IcosahedronGeometry(.5,1),concrete,leaves.length);
 leaves.forEach(([u,y,v,w,h,d,c],i)=>{hedge.setMatrixAt(i,m.makeScale(w,h,d).setPosition(u,y,v));hedge.setColorAt(i,clr.set(c));});
 hedge.castShadow=hedge.receiveShadow=true;hedge.computeBoundingSphere();g.add(hedge);
 forecourtStandards(T,a,g,batch,bottom);
 for(const [mat,arr] of groups){
  const o=new T.InstancedMesh(solid,mat,arr.length);
  arr.forEach(([mx,c],i)=>{o.setMatrixAt(i,mx);o.setColorAt(i,clr.set(c));});o.castShadow=o.receiveShadow=true;o.computeBoundingSphere();g.add(o);
 }
 return g;
}

// The pale three-globe standards in the university's entrance photograph.
// Feet stay inside the existing lowest planter boxes, not on the walking line.
function forecourtStandards(T,a,g,batch,bottom){
 const fittings=[],globes=[],v=bottom-(bottom-upper)/14,y=1.48-6*.148+.092;
 const porcelain='#dee5dc',trim='#aaa48d',seal='#64594d';
 for(const u of [-7.96,7.96]){
   const tube=(x1,h1,x2,h2,r,c=porcelain)=>{
     const dx=x2-x1,dy=h2-h1;
     const matrix=new T.Matrix4().makeRotationZ(-Math.atan2(dx,dy));
     matrix.scale(new T.Vector3(r,Math.hypot(dx,dy),r));
     fittings.push([matrix.setPosition(u+(x1+x2)/2,y+(h1+h2)/2,v),c]);
   };
   batch(u,y+.09,v,.36,.2,.36,'#b8ae99');
   tube(0,.18,0,.228,.147,seal);
   tube(0,.228,0,.52,.093);
   tube(0,.52,0,.556,.102,trim);
   tube(0,.556,0,3.33,.059);
   tube(0,2.57,0,2.68,.075,trim);
   for(const side of [-1,1]){
     // Short curved return from the central stem into each lower socket.
     tube(0,2.63,side*.302,2.63,.035);
     for(let i=0;i<4;i++){
       const point=j=>[side*(.302+.179*Math.sin(j*Math.PI/8)),2.809-.179*Math.cos(j*Math.PI/8)];
       tube(...point(i),...point(i+1),.035);
     }
   }
   for(const x of [-.481,0,.481]){
     const h=x?2.809:3.33,r=x?.189:.216;
     tube(x,h-.012,x,h+.064,.066,trim);
     tube(x,h+.064,x,h+.108,.094,seal);
     tube(x,h+.108,x,h+.131,.114,porcelain);
     globes.push([new T.Matrix4().makeScale(r,r,r).setPosition(u+x,y+h+r+.106,v),'#fffae9']);
   }
 }
 const instances=(name,geo,mat,parts)=>{
   const mesh=new T.InstancedMesh(geo,mat,parts.length),tint=new T.Color();
   mesh.name='Library / '+name;
   parts.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,tint.set(color));});
   mesh.castShadow=mesh.receiveShadow=true;mesh.computeBoundingSphere();g.add(mesh);
   return mesh;
 };
 const metal=new T.MeshStandardMaterial({roughness:.47,metalness:.19});
 instances('east court enamel standards',new T.CylinderGeometry(1,1,1,a.lite?6:10),metal,fittings);
 const opal=new T.MeshStandardMaterial({roughness:.32,emissive:'#ffdc99',emissiveIntensity:.36});
 const glass=instances('east court opal globes',new T.SphereGeometry(1,a.lite?10:16,a.lite?7:11),opal,globes);
 // Keep the same physical glass after the outage, without six point lights.
 glass.onBeforeRender=()=>{opal.emissiveIntensity=a.present?.visible===false?0:.36;};
}
