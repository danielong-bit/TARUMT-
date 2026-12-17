import {campusProfile} from './campus-height.mjs';
import {RIMBA_TILE} from './rimba-footing.mjs';
import {RIMBA_EAST_TOE,rimbaEastToeLevel,rimbaEastToePaving} from './rimba-east-toe.mjs';
import {roadWriter} from './campus-packs/campus-road-geometry.mjs';
import {SURFACE} from './campus-packs/campus-road-surfaces.mjs';

// West end of C → the exterior, photograph-right bay of The Rimba.
// The marked image constrains the relationship, NOT the dimensions, step
// count, or exact path. Keep the passing lane and the gallery independent.
export const YUM_RIMBA_SIDE_PATH=Object.freeze([
 [-102.3,-.34],[-104.91,.20],[-104.91,3.52],[-104.91,9.47],[-108.87,9.47],[-113.10,15.25]
].map(Object.freeze));

export function installYumRimbaSide(T,a,grade=campusProfile){
 const group=new T.Group();
 group.name='Yum Yum · Rimba right-hand approach';a.scene.add(group);
 const w=roadWriter(T,{scene:group,lite:a.lite});
 const identity=(x,z)=>[x,z];
 const box=(x,y,z,b,h,d,c)=>w.box(identity,x,z,y,b,d,h,c);
 const steel=0x414b55,cream=0xefece0,grout=0x807e74;
 // Roof posts at (-106.681,7.154) and (-106.681,10.615) bound this bay.
 const {x:cx,half,core,pavingNorth,blendNorth,rampNorth:start}=RIMBA_EAST_TOE;
 const left=cx-half,right=cx+half,west=RIMBA_TILE.right,north=8.67,south=10.27,rise=.078;
 const floor=grade(west,9.47)+RIMBA_TILE.level+RIMBA_TILE.lift;
 const upper=floor+rise*2,lower=rimbaEastToeLevel(grade);
 const slope=(upper-lower)/(north-start),level=z=>lower+(Math.min(z,north)-start)*slope;
 const paving=[0xb6afa2,0xc3bcae,0xaca595,0xb8b3a8,0xbeb9ac];
 // All coordinates are absolute after gradeLegacyScene. The prism supports
 // and the visible tread quads share the exact same height functions.
 function slab(l,r,n,s,yn,ys,h,c){
  const top=[[l,yn,n],[l,ys,s],[r,ys,s],[r,yn,n]];
  const bottom=top.map(([x,y,z])=>[x,y-h,z]);
  w.face(top,c,1);w.face(bottom.slice().reverse(),c,1,.7);
  for(let i=0;i<4;i++){
   const j=(i+1)%4;
   w.face([top[i],bottom[i],bottom[j],top[j]],c,1,.77);
  }
 }
 function deck(id,l,r,n,s,yn,ys,rows,thickness=.18){
  a.support({id:'yum-rimba-'+id,x:(l+r)/2,z:(n+s)/2,w:r-l,d:s-n,
   y:(yn+ys)/2,slopeZ:(ys-yn)/(s-n),stair:id.startsWith('step-'),priority:5});
  const drop=id==='ramp'?.008:.012;
  slab(l,r,n,s,yn-drop,ys-drop,thickness,grout);
  const cols=id.startsWith('step-')?1:3;
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
   const a=n+(s-n)*i/rows+.003,b=n+(s-n)*(i+1)/rows-.003;
   const at=z=>yn+(ys-yn)*(z-n)/(s-n);
   const u=l+(r-l)*j/cols+.0025,v=l+(r-l)*(j+1)/cols-.0025;
   // The slab already closes the sides and underside. Tile faces leave
   // the same fine grout joints without hidden overlapping tile prisms.
   w.face([[u,at(a),a],[u,at(b),b],[v,at(b),b],[v,at(a),a]],paving[(i+3*j)%5],1);
  }
 }
 // This batch replaces the clipped north pavement, rather than laying a
 // second face over it. Central paving follows the same footing function;
 // the original two selected landing steps and all rails stay in place.
 const toeY=(x,z)=>rimbaEastToePaving(x,z,grade(x,z),lower,SURFACE.walk);
 const toe=(x,z)=>[x,toeY(x,z),z];
 const xs=[left,cx-.68,cx-.55,cx-core,cx-.31,cx-.20,cx-.10,cx,
  cx+.10,cx+.20,cx+.31,cx+core,cx+.55,cx+.68,right];
 const zs=[...Array.from({length:5},(_,i)=>pavingNorth+(blendNorth-pavingNorth)*i/5),
  ...Array.from({length:8},(_,i)=>blendNorth+(start-blendNorth)*i/8),start];
 for(let j=0;j<zs.length-1;j++){
  const n=zs[j],s=zs[j+1];
  for(let i=0;i<xs.length-1;i++)w.face([toe(xs[i],n),toe(xs[i],s),toe(xs[i+1],s),toe(xs[i+1],n)],
   paving[(Math.floor(i/4)+Math.floor(j/4))%paving.length],1);
  for(const x of [left,right]){
   const A=toe(x,n),B=toe(x,s);
   const q=[A,B,[x,Math.min(B[1]-.058,grade(x,s)-.05),s],[x,Math.min(A[1]-.058,grade(x,n)-.05),n]];
   w.face(x===left?q:q.reverse(),grout,1,.78);
  }
 }
 deck('ramp',left,right,start,north,lower,upper,8);
 deck('landing',left,right,north,south,upper,upper,3);
 const mid=left-.44;
 deck('step-1',mid,left,north,south,floor+rise,floor+rise,3);
 deck('step-2',west,mid,north,south,floor,floor,3);
 for(const [x,y] of [[left,upper],[mid,floor+rise]]){
  box(x+.037,y+.002,9.47,.056,.006,1.502,0xe7d6a9);
  box(x-.002,y-.046,9.47,.009,.06,1.59,0x5f605c);
 }
 // Short posts carry the deck; side rails leave a clear, level bypass on
 // the east. No low wall is placed across the original north link.
 function rail(x,z,u,v,h,k,num){
  const horizontal=z===v,dx=u-x,dz=v-z;
  a.block((x+u)/2,(z+v)/2,Math.abs(dx)+.086,Math.abs(dz)+.086);
  for(const [t,b,c] of [[.108,.047,0xaeb5b3],[.907,.052,cream],[.967,.069,0x74604c]]){
   if(horizontal){
    const q=[[x,h+t,z-b/2],[x,h+t,z+b/2],[u,k+t,z+b/2],[u,k+t,z-b/2]];
    const bottom=q.map(([x,y,z])=>[x,y-b,z]);
    w.face(q,c,1);w.face(bottom.slice().reverse(),c,1,.87);
    for(let i=0;i<4;i++){const j=(i+1)%4;w.face([q[i],bottom[i],bottom[j],q[j]],c,1,.80);}
   }else slab(x-b/2,x+b/2,z,v,h+t,k+t,b,c);
  }
  for(let i=0;i<=num;i++){
   const main=i===0||i===num||i%7===0,p=i/num,b=main?.047:.021;
   if(a.lite&&!main&&i%2===1)continue;
   const U=x+dx*p,V=z+dz*p,y=h+(k-h)*p;
   box(U,y+(main?.456:.494),V,b,main?.928:.79,b,main?steel:cream);
   if(main){
    const bottom=grade(U,V)-.04;
    if(y-bottom>.18)box(U,(bottom+y-.08)/2,V,.105,y-bottom-.08,.105,steel);
   }
  }
 }
 const L=left+.06,R=right-.06,N=north+.06,S=south-.06;
 for(const x of [L,R])rail(x,start,x,N,lower,upper,34);
 rail(R,N,R,S,upper,upper,11);
 rail(L,S,R,S,upper,upper,11);
 for(const z of [N,S])rail(west+.025,z,L,z,floor,upper,8);

 // Pale standing-seam sheet roof, charcoal steel truss and shallow eaves.
 // Extend above the return without intersecting the existing Rimba mast.
 const roof=z=>2.10+.036*(z-1.70);
 const l=left-.29,r=right+.29,front=1.70,end=10.45;
 slab(l,r,front,end,roof(front),roof(end),.075,0xd3d1c7);
 slab(west-.21,l,8.47,end,roof(8.47),roof(end),.075,0xd3d1c7);
 for(const x of [l+.025,r-.025])slab(x-.03,x+.03,front,end,roof(front)+.02,roof(end)+.02,.14,steel);
 for(const x of [L,R]){
  slab(x-.042,x+.042,front,end,roof(front)-.068,roof(end)-.068,.12,steel);
  for(const z of [start+.04,N,S]){
   const bottom=grade(x,z)-.06,top=roof(z)-.16;
   box(x,(bottom+top)/2,z,.088,top-bottom,.088,steel);
   box(x,level(z)+.051,z,.14,.11,.14,0x888d8c);
   box(x,top-.085,z,.133,.16,.133,steel);
  }
 }
 for(let i=0;i<15;i++){
  const z=front+.12+(end-front-.24)*i/14,x=z>8.47?west-.21:l;
  box((x+r)/2,roof(z)-.103,z,r-x,.061,.064,steel);
 }
 for(let j=0;j<9;j++){
  const x=l+.144+j*(r-l-.288)/8;
  slab(x-.012,x+.012,front,end,roof(front)+.019,roof(end)+.019,.023,0xa7aeaa);
 }
 // Short pale planter tucked against the existing east column, clear
 // of the tread and south bypass. Its solid plinth follows the apron.
 const px=-106.58,pz=11.045,base=grade(px,pz)-.04,lip=floor+.34;
 const b=1.41,d=.49;
 box(px,(lip+base-.058)/2,pz,b-.025,lip-base-.058,d-.025,0xe3dfcd);
 for(const side of [-1,1]){
  box(px,lip-.028,pz+side*(d-.063)/2,b,.06,.063,cream);
  box(px+side*(b-.063)/2,lip-.028,pz,.063,.06,d-.126,cream);
 }
 box(px,lip-.055,pz,b-.126,.021,d-.126,0x58483a);
 for(let i=0;i<6;i++){
  const x=px-.513+i*.206;
  for(let j=0;j<5;j++){
   const phi=j*1.257+i*2.32,dx=.133*Math.cos(phi),dz=.133*Math.sin(phi);
   const s=.07+.055*Math.sin(i*1.79+j*4);
   w.face([[x,lip-.05,pz],[x+dx*.5-dz*.23,lip+s,pz+dz*.5+dx*.23],
    [x+dx,lip+s*.79,pz+dz],[x+dx*.5+dz*.23,lip+s,pz+dz*.5-dx*.23]],
    [0x618145,0x75894d,0x526541,0x929c57][(i+j)%4],1);
  }
 }
 a.block(px,pz,b,d);
 return w.finish();
}
