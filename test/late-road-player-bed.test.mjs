import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {roadPlayerBed} from '../src/road-player-bed.mjs';
import {installRimbaEastLink} from '../src/rimba-east-link.mjs';
import {installRimbaRoadsideReference} from '../src/rimba-roadside-reference.mjs';
import {installYumRimbaCrossing} from '../src/yum-rimba-crossing.mjs';
const grade=(x,z)=>3+.045*Math.sin(x*.91)+.032*Math.cos(z*1.27);
for(const [label,install,datum,min] of [
 ['tiled footpath',installRimbaEastLink,.055,1300],
 ['parking apron',installRimbaRoadsideReference,.066,800],
 ['raised refuge',installYumRimbaCrossing,.121,100]
]){
 test(label+' registers actual cap triangles, not fascia, vehicles, lines or shelter',()=>{
  const pavement=roadPlayerBed(),scene=new T.Group();
  install(T,{scene,after:new T.Group(),lite:true,block(){},pavement},grade);
  let physical=0;
  scene.traverse(({geometry:g,name})=>{
   if(!g||!/^Campus streets \/ [^:]+:[^:]+:0$/.test(name))return;
   const p=g.attributes.position,it=g.index;
   for(let i=0;i<it.count;i+=3){
    const verts=[0,1,2].map(j=>new T.Vector3().fromBufferAttribute(p,it.getX(i+j)));
    if(verts.some(v=>Math.abs(v.y-grade(v.x,v.z)-datum)>.00001))continue;
    const [a,b,c]=verts;if(Math.abs((b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x))<.00001)continue;
    const q=a.clone().add(b).add(c).multiplyScalar(1/3),f=pavement.at(q.x,q.z,grade(q.x,q.z));
    assert.ok(f&&f.id==='ground'&&Math.abs(f.y-q.y)<.00001);physical++;
   }
  });
  assert.equal(pavement.count,physical,'No painted markings, caps on fixtures or backs of slabs enter the collider');
  assert.ok(physical>=min);
 });
}
test('physical upper kerb wins only inside fitted Gate 2 apron, never over a cut or a higher floor',()=>{
 const fill=(bed)=>bed.authoredFace([[0,.178,0],[0,.178,1],[1,.178,1],[1,.178,0]],.178);
 const bed=roadPlayerBed({kerbBase:(x,z)=>x<.5?0:null});fill(bed);
 assert.ok(Math.abs(bed.at(.25,.5,.134).y-.178)<1e-5);
 assert.equal(bed.at(.75,.5,.134),null);assert.equal(bed.at(.25,.5,.22),null);
});
import {installCitcStreetview} from '../src/citc-streetview.mjs';
test('CITC narrow yellow shoulder marks follow the sampled walking skin, never the old nominal marking datum',()=>{
 const scene=new T.Group(),colour=new T.Color(0xc3a24c),shade=(x,z)=>grade(x,z)+.071+.012*Math.sin(x+z);
 const {root}=installCitcStreetview(T,{scene,after:new T.Group(),lite:true,block(){},pavement:{at:(x,z)=>({id:'ground',y:shade(x,z)})}},grade);
 let matched=0;
 root.traverse(o=>{if(!o.geometry||!o.name.endsWith(':0'))return;const g=o.geometry,c=g.attributes.color,p=g.attributes.position;
  if(!c||!p)return;
  for(let i=0;i<p.count;i++){if(Math.max(Math.abs(c.getX(i)-colour.r),Math.abs(c.getY(i)-colour.g),Math.abs(c.getZ(i)-colour.b))>1e-6)continue;
   const x=p.getX(i),z=p.getZ(i);assert.ok(Math.abs(p.getY(i)-shade(x,z)-.003)<2e-5,'stripe vertex must hug its sampled support');matched++;
  }
 });
 assert.ok(matched>32,'No marks is not a passing result');
});
