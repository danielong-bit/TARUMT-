import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import {buildWorld} from '../src/world.mjs';
import {installRimba,RIMBA_BANK,RIMBA_GALLERY,RIMBA_ARRIVAL} from '../src/campus-packs/rimba.mjs';
import {RIMBA_ROUTES} from './rimba-routes.mjs';
import {campusProfile as grade,campusGroundHeight as ground,worldV7} from '../src/campus-height.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';
import {createGuideTravel,guideArrivals} from '../src/guide-travel.mjs';
import {gradeLegacyScene} from '../src/grade-scene.mjs';

function fixture(){
 const scene=new T.Group(),present=new T.Group(),after=new T.Group();
 const mat=name=>new T.MeshBasicMaterial({name,side:T.DoubleSide});
 const unit=new T.BoxGeometry(),plane=new T.PlaneGeometry(),surfaces=[],colliders=[];
 const a={scene,present,after,highRelief:true,lite:false,mat,canvasMat:mat,rng:()=>.47,
  box(x,y,z,w,h,d,m,r=0){
   const o=new T.Mesh(unit,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=r;scene.add(o);return o;
  },
  flat(x,z,w,d,m,y=0){
   const o=new T.Mesh(plane,m);o.position.set(x,y,z);o.scale.set(w,d,1);o.rotation.x=-Math.PI/2;scene.add(o);return o;
  },
  sign(){},terrainCut(){},
  support:s=>surfaces.push({...s,y:s.y+grade(...(s.gradeAnchor??[s.x,s.z]))}),
  block:(x,z,w,d,yaw=0,range={})=>{
   const b={x,z,w,d,yaw,...range};
   for(const key of ['minY','maxY'])if(b[key]!==undefined)b[key]+=grade(...(b.gradeAnchor??[x,z]));
   colliders.push(b);
  }};
 buildWorld(T,a);installRimba(T,a);
 // Isolate the named geometry. No underlying campus terrain or other street
 // may serve as a fallback and hide a missing tread or floating paving mesh.
 const local=new T.Group();
 for(const o of scene.children.slice())if(/^(Rimba walk|Arrival · rimba) /.test(o.name))local.add(o);
 gradeLegacyScene(T,{roots:[local],grade,makeGround:false});
 local.updateMatrixWorld(true);
 const meshes=[];local.traverse(o=>{if(o.isMesh)meshes.push(o);});
 const mover=createVerticalMover({field:createSupportField({ground,surfaces}),colliders,world:worldV7});
 const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0));
 function probe(x,z,list=meshes){
  ray.ray.origin.set(x,12,z);
  return ray.intersectObjects(list,false);
 }
 return {meshes,mover,probe};
}
const {meshes,mover,probe}=fixture();
test('Rimba: G landing, tile, two broad steps, gravel and reverse, without entering the tier bank',t=>{
 const node=guideArrivals().find(n=>n.key==='rimba'),player={};
 assert(mover.place(player,{x:-114,z:18.3,id:'ground'}));
 const travel=createGuideTravel({player,mover,nodes:[node],readView:()=>({yaw:0,pitch:0})});
 assert(travel.ready('rimba')&&travel.jump('rimba'));
 assert.equal(player.supportId,'ground');
 const tile=probe(player.x,player.z).find(h=>h.object.name.endsWith('/ tile'));
 assert(tile&&Math.abs(tile.point.y-player.y)<.0001);
 assert(travel.back()&&Math.abs(player.z-18.3)<1e-8);
 assert(!mover.place({},{x:-109.85,z:6.35,id:'ground'}));
 const faces=meshes.filter(o=>o.name==='Arrival · rimba / shell / wall'||o.name==='Arrival · rimba / shell / tile');
 let samples=0,maxGap=0;
 for(const x of [-117.2,-115.9,-114.53,-113.05,-111.53,-109.4,-107.55])for(const sign of [-1,1]){
  const p={},levels=[];
  const at=i=>sign===1?17.23+i*.02:18.61-i*.02;
  assert(mover.place(p,{x,z:at(0),id:'ground'}));
  for(let i=0;i<=69;i++){
   mover.move(p,0,at(i)-p.z);
   assert(Math.abs(p.z-at(i))<1e-6,'blocked '+[x,at(i)]);
   if(i===0||Math.abs(p.y-levels.at(-1))>.04)levels.push(p.y);
   // The shared vertical edge has two valid contacts; the upper tile
   // extends 0.00005 past its nominal edge to prevent subpixel cracks.
   const atEdge=Math.abs(p.z-17.65)<.00006||Math.abs(p.z-18)<.00006;
   const floor=probe(p.x,p.z,faces).find(h=>atEdge?Math.abs(h.point.y-p.y)<.005:h.point.y<p.y+.6);
   assert(floor,'no physical deck '+[p.x,p.z]);
   maxGap=Math.max(maxGap,Math.abs(floor.point.y-p.y));samples++;
  }
  assert.equal(levels.length,3);
  assert(Math.abs(levels[0]-levels[2]-.25*sign)<1e-6);
 }
 assert(maxGap<.005);
 t.diagnostic(JSON.stringify({samples,maxGap}));
});
test('Rimba: fitted walk to B has pavement, no floating canopy posts, same landing datums',t=>{
 const parts=name=>meshes.filter(o=>o.name==='Rimba walk / '+name);
 const paving=parts('paving'),posts=parts('post'),soffit=parts('soffit');
 assert.equal(posts.length,6);
 for(const post of posts){
  const {x,z}=post.position,top=probe(x,z,[post])[0].point.y;
  const h=probe(x,z,soffit);
  assert(h.length&&top>=h.at(-1).point.y&&top<=h[0].point.y+.03);
  assert(post.position.y-post.scale.y/2<=grade(x,z));
  // Centre contact alone can mask an end post protruding into open sky.
  for(const dx of [-.114,.114])for(const dz of [-.114,.114]){
   const underside=probe(x+dx,z+dz,soffit).at(-1);
   const roof=probe(x+dx,z+dz,parts('roof'))[0];
   assert(underside?.point.y<top&&roof?.point.y>top,'uncovered post corner '+[x+dx,z+dz]);
  }
 }
 let maxGap=0,minClearance=Infinity,samples=0;
 for(const x of [-120.66,-120.36,-120.06]){
  const p={};assert(mover.place(p,{x,z:3.25}));
  for(let j=0;j<=440;j++){
   const z=3.25+j*.05;
   mover.move(p,0,z-p.z);assert(Math.abs(z-p.z)<1e-6);
   const floor=probe(x,z,paving)[0],ceiling=probe(x,z,soffit).at(-1);
   assert(floor&&ceiling);
   maxGap=Math.max(maxGap,Math.abs(floor.point.y-p.y));
   minClearance=Math.min(minClearance,ceiling.point.y-p.y);samples++;
  }
 }
 assert(maxGap<.025);assert(minClearance>2.5);
 assert(Math.abs(grade(-113,19.1)-grade(-113,10.6))<1e-6);
 assert(Math.abs(grade(-113,23.1)-grade(-111.9,31.6))<1e-6);
 for(let i=0;i<400;i++){
  const z=19.1+i*.01;
  assert(Math.abs(grade(-113,z+.01)-grade(-113,z))<=.0045);
 }
 t.diagnostic(JSON.stringify({samples,maxGap,minClearance}));
});

test('Rimba: the west bypass and north approach still connect to the south lawn',t=>{
 let samples=0;
 for(const route of ['rimba-north-south','rimba-south-link']){
  const span=RIMBA_ROUTES[route];
  for(const offset of [-.2,0,.2])for(const stride of [.04,.16,.46])for(const reverse of [false,true]){
   const pts=(reverse?[...span].reverse():span).map(([x,z])=>[x+offset,z]),p={};
   assert(mover.place(p,{x:pts[0][0],z:pts[0][1],id:'ground'}),'start blocked '+[route,offset,stride,reverse,...pts[0]]);
   for(let i=1;i<pts.length;i++){
    const [x,z]=pts[i-1],[tx,tz]=pts[i],n=Math.ceil(Math.hypot(tx-x,tz-z)/stride);
    for(let j=1;j<=n;j++){
     const u=x+(tx-x)*j/n,v=z+(tz-z)*j/n;
     mover.move(p,u-p.x,v-p.z);
     assert(Math.hypot(p.x-u,p.z-v)<1e-6,'pavilion bypass failed '+[route,offset,stride,reverse,u,v]);
     samples++;
    }
   }
  }
 }
 t.diagnostic(JSON.stringify({samples}));
});


test('Rimba: real graded aisle climbs, raised crossing, opposite descent and return to G',t=>{
 const {breaks,rows,tread,front,rise}=RIMBA_BANK,legs=rows*2,top=RIMBA_GALLERY.id;
 let samples=0,maxGap=0,minHeadroom=Infinity;
 const floorAt=(p)=>{
  const hits=probe(p.x,p.z);
  const floor=hits.find(h=>h.point.y<p.y+.06);
  const ceiling=hits.filter(h=>h.point.y>p.y+.1).at(-1);
  assert(floor&&ceiling,'missing gallery floor or roof: '+JSON.stringify(p));
  minHeadroom=Math.min(minHeadroom,ceiling.point.y-p.y);
  maxGap=Math.max(maxGap,Math.abs(floor.point.y-p.y));samples++;
 };
 const go=(p,x,z,stride)=>{
  const n=Math.ceil(Math.hypot(x-p.x,z-p.z)/stride);
  for(let i=n;i>0;i--)mover.move(p,(x-p.x)/i,(z-p.z)/i);
  assert(Math.hypot(p.x-x,p.z-z)<1e-6,'blocked at '+JSON.stringify({p,x,z,stride}));
 };
 for(const dx of [-.15,0,.15])for(const stride of [.033,.19,.72])for(const reverse of [false,true]){
  const [from,to]=(reverse?[...breaks].reverse():breaks).map(x=>x+dx);
  const p={};assert(mover.place(p,RIMBA_ARRIVAL));
  const y=p.y;
  go(p,from,front+.55,stride);
  const step=(x,i)=>{
   go(p,x,front-(i-.5)*tread/2,stride);
   assert.equal(p.supportId,'rimba-'+(x<-111?'west':'east')+'-'+i);
   assert(Math.abs(p.y-y-rise*i/2)<1e-6);
   if(stride===.19)floorAt(p);
  };
  for(let i=1;i<=legs;i++)step(from,i);
  const z=4.2+dx;
  go(p,from,z,stride);
  for(let i=0;i<=16;i++){
   go(p,from+(to-from)*i/16,z,stride);
   assert.equal(p.supportId,top);
   assert(Math.abs(p.y-y-rise*rows)<1e-6);
   if(stride===.19)floorAt(p);
  }
  for(let i=legs;i>=1;i--)step(to,i);
  go(p,to,front+.55,stride);
  go(p,RIMBA_ARRIVAL.x,RIMBA_ARRIVAL.z,stride);
  assert.equal(p.supportId,'ground');assert(Math.abs(p.y-y)<1e-6);
 }
 assert(minHeadroom>1.8,'raised route collides with roof');
 assert(maxGap<.005,'walkable and rendered treads differ');
 t.diagnostic(JSON.stringify({samples,maxGap,minHeadroom}));
});

test('Rimba: upper rails prevent falls; no ground-level shortcut through stair cores',()=>{
 const {west,east,breaks}=RIMBA_BANK;
 const p={};
 for(const x of breaks){
  assert(!mover.place({}, {x,z:6,id:'ground'}));
  assert(mover.place(p,{x,z:4.2,id:'ground'}));
  assert(!mover.open(x,p.y,5.1));
  mover.move(p,0,1.2);
  assert(p.z<4.6&&p.supportId==='ground');
  assert(mover.place(p,{x,z:4.2,id:RIMBA_GALLERY.id}));
  mover.move(p,0,-2);
  assert(p.z>RIMBA_GALLERY.north+.36&&p.supportId===RIMBA_GALLERY.id);
  mover.move(p,x===breaks[0]?-3:3,0);
  assert(p.x>west+.36&&p.x<east-.36&&p.supportId===RIMBA_GALLERY.id);
 }
});
