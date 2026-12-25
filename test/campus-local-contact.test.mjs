import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import {buildMelati} from '../src/melati.mjs';
import {emittedCampus} from '../scripts/foundation-contact-audit.mjs';
import {eastMeshProbe} from './east-mesh-probe.mjs';
import {campusGroundHeight,campusProfile,configureCampusCuts,groundGradeRefinements,worldV7} from '../src/campus-height.mjs';
import {makeCampusGround,gradeLegacyScene} from '../src/grade-scene.mjs';
import {installLibraryLink} from '../src/library-link.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';

const shell=o=>o.isMesh&&o.geometry.type==='BoxGeometry'&&
 ['depot masonry','depot wall plaster'].includes(o.material?.name)&&
 o.scale.x===4.92&&o.scale.z===4.85;
const close=(a,b,tag)=>assert.ok(Math.abs(a-b)<1e-7,tag+': '+a+' != '+b);
function melati(lite,highRelief){
 const scene=new T.Group(),present=new T.Group(),after=new T.Group(),walls=[],cube=new T.BoxGeometry();
 buildMelati(T,{scene,present,after,lite,highRelief,
  mat:(name,color)=>new T.MeshBasicMaterial({name,color}),
  box(x,y,z,w,h,d,m,angle=0){const o=new T.Mesh(cube,m);o.position.set(x,y,z);o.rotation.y=angle;o.scale.set(w,h,d);scene.add(o);return o;},
  block:(x,z,w,d,yaw=0)=>walls.push({x,z,w,d,yaw}),sign(){}});
 return {scene,walls};
}
for(const lite of [true,false])test('Melati depot shell bases contact emitted terrain and marked Library steps remain visible, '+(lite?'Lite':'Full'),t=>{
 const {scene,cuts,matte}=emittedCampus(lite);
 const normalized=cuts.map(q=>({...q,delta:q.delta??null,feather:q.feather??.1}));
 configureCampusCuts(normalized);
 try{
  const terrain=makeCampusGround(T,campusProfile,{step:lite?5:3.5,cutRects:normalized,refineRects:groundGradeRefinements,material:matte('laterite','#9a967f')});
  const near=eastMeshProbe(terrain,{west:-325,east:-265,north:-115,south:-45,ceiling:10}),flat=melati(lite,false),relief=melati(lite,true);
  // The same eight closed shells emitted by the main walking-world builders;
  // compare the untouched flat fallback blueprint and relief-local colliders.
  const originals=flat.scene.children.filter(shell),current=scene.children.filter(shell),bodies=new T.Group();
  assert.equal(originals.length,8);assert.equal(current.length,8);assert.deepEqual(relief.walls,flat.walls);
  for(const o of current){
   const original=originals.find(b=>b.position.x===o.position.x&&b.position.z===o.position.z);
   assert.ok(original,'same depot footprint');
   close(o.scale.x,original.scale.x,'width');close(o.scale.z,original.scale.z,'depth');
   close(o.rotation.y,original.rotation.y,'orientation');
   // Above-base facade/door/roof height stays identical.
   close(o.position.y+o.scale.y/2,original.position.y+original.scale.y/2,'shell top');
   close(original.position.y-original.scale.y/2,0,'flat fallback bottom');
   close(o.position.y-o.scale.y/2,-.45,'relief skirt');
   assert.equal(o.material.name,original.material.name);
   bodies.add(o);
  }
  gradeLegacyScene(T,{roots:[bodies],grade:campusProfile,lite,makeGround:false});bodies.updateMatrixWorld(true);
  let count=0,least=Infinity,formerAir=0;
  for(const o of current){
   const local=o.geometry;local.computeBoundingBox();const b=local.boundingBox;
   function sample(u,v){
    const [x,y,z]=new T.Vector3(u,b.min.y,v).applyMatrix4(o.matrixWorld).toArray(),h=near.at(x,z)[0]?.y;
    assert(Number.isFinite(h),'missing terrain under depot '+[x,z]);
    const embed=h-y,prior=.45-embed;count++;least=Math.min(least,embed);formerAir=Math.max(formerAir,prior);
    assert(embed>=.1,'depot base visibly floats or not immersed '+[x,z,embed]);
   }
   // Exact oriented bottom edges, not the expanded world AABB.
   for(let i=0;i<=60;i++){
    const q=i/60,u=b.min.x+(b.max.x-b.min.x)*q,v=b.min.z+(b.max.z-b.min.z)*q;
    sample(u,b.min.z);sample(u,b.max.z);sample(b.min.x,v);sample(b.max.x,v);
   }
  }
  assert.equal(count,1952);assert(formerAir>.27,'existing terrain mismatch must be exercised');
  const mover=createVerticalMover({field:createSupportField({ground:campusGroundHeight}),world:worldV7,colliders:relief.walls});
  const p={bodyHeight:1.76};assert(mover.place(p,{x:-278,z:-53,id:'ground'}),'valid review camera ground');

  // Preserve the user-marked Block M–Library flight and its single east-
  // north landing turn. Probe actual emitted vertices, not support definitions.
  const stairs=new T.Group(),supports=[];
  installLibraryLink(T,{scene:stairs,lite,support:s=>supports.push(s),block(){}},campusGroundHeight);
  const area={west:-43,east:-28,north:-65,south:-40,ceiling:15},land=eastMeshProbe(terrain,area),mesh=eastMeshProbe(stairs,area);
  let sampled=0,clearance=Infinity,fit=0;
  assert.equal(supports.length,14);
  for(const s of supports)for(let i=1;i<50;i++)for(let j=1;j<50;j++){
   const x=s.x+s.w*(i/50-.5)*.985,z=s.z+s.d*(j/50-.5)*.985;
   const expected=s.y+(s.slopeX??0)*(x-s.x)+(s.slopeZ??0)*(z-s.z);
   const h=land.at(x,z)[0]?.y,hit=mesh.at(x,z).find(q=>Math.abs(q.y-expected)<.001);
   assert(Number.isFinite(h)&&hit,'missing stair landing rendered contact '+s.id+' '+[x,z]);
   sampled++;clearance=Math.min(clearance,hit.y-h);fit=Math.max(fit,Math.abs(hit.y-expected));
   assert(hit.y>=h-.001,'terrain pokes through authored Library stair tread '+s.id+' '+[x,z]);
  }
  assert.equal(sampled,33614);assert(clearance>.045);
  t.diagnostic(JSON.stringify({lite,depots:current.length,perimeterSamples:count,minEmbed:least,previousMaxAir:formerAir,librarySupportSamples:sampled,libraryMinTerrainClearance:clearance,librarySupportMeshError:fit}));
 }finally{configureCampusCuts([]);}
});
