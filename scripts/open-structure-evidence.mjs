// Targeted read-only audit of nonrectangular East areas: an arc is NOT treated
// as a solid rectangle, no ground-volume is required beneath an open arcade.
import * as T from 'three';
import {pathToFileURL} from 'node:url';
import {emittedCampus} from './foundation-contact-audit.mjs';
import {campusProfile,groundGradeRefinements} from '../src/campus-height.mjs';
import {gradeLegacyScene,makeCampusGround} from '../src/grade-scene.mjs';
import {eastMeshProbe} from '../test/east-mesh-probe.mjs';
export function auditOpen(lite){
 const {scene,matte,cuts}=emittedCampus(lite),box=scene.getObjectByName('Campus / infill box'),roots=new T.Group(),slabs=new T.Group();
 if(!box)throw Error('No infill');
 for(const o of [...scene.children])if(o!==box&&(o.material?.name==='Infill slab'||o.name.startsWith('East ·')))slabs.add(o);
 roots.add(slabs,box);gradeLegacyScene(T,{roots:[roots],grade:campusProfile,lite,makeGround:false});
 const region={west:248,east:366,north:-69,south:17,ceiling:2};
 const terrain=makeCampusGround(T,campusProfile,{step:lite?5:3.5,cutRects:cuts,refineRects:groundGradeRefinements,material:matte('terrain',0xffffff)});
 const hard=eastMeshProbe(slabs,region), earth=eastMeshProbe(terrain,region),m=new T.Matrix4(),pos=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3(),data={};
 for(let i=0;i<box.count;i++){
  box.getMatrixAt(i,m);m.decompose(pos,q,s);if(pos.x<region.west||pos.x>region.east||pos.z<region.north||pos.z>region.south)continue;
  const ne=(a,b)=>Math.abs(a-b)<.002;const k=ne(s.x,34.6)&&ne(s.y,3.58)&&ne(s.z,13.5)?'SB lower enclosure':ne(s.y,6.751)&&ne(s.z,10.54)?'SG segmented lower enclosure':ne(s.x,.092)&&ne(s.z,.092)&&s.y>2.6&&s.y<3.1?'East covered-link post':null;
  if(!k)continue;const y=pos.y-s.y/2,rot=new T.Euler().setFromQuaternion(q,'YXZ').y,cs=Math.cos(rot),sn=Math.sin(rot),r=data[k]??={members:0,samples:0,missing:0,maxAir:0,minOverlap:Infinity,above:.0};r.members++;
  const sample=(u,v)=>{const x=pos.x+cs*u+sn*v,z=pos.z-sn*u+cs*v,land=earth.at(x,z)[0];
   const hosts=hard.at(x,z).filter(h=>h.y<=y+.40);if(land)hosts.push(land);
   if(!hosts.length){r.missing++;return;}r.samples++;
   const backing=Math.max(...hosts.map(h=>h.y)),gap=y-backing;r.maxAir=Math.max(r.maxAir,gap);r.minOverlap=Math.min(r.minOverlap,backing-y);r.above=Math.max(r.above,backing-y);};
  for(const side of [-1,1])for(const ax of [0,1]){const length=ax?s.z:s.x,n=Math.ceil(length/.4);for(let j=0;j<=n;j++){const v=length*(j/n-.5);if(ax)sample(side*s.x/2,v);else sample(v,side*s.z/2);}}
 }return data;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)for(const lite of [false,true])console.log(JSON.stringify({lite,...auditOpen(lite)}));
