import * as T from 'three';
import { pathToFileURL } from 'node:url';
import { emittedCampus } from './foundation-contact-audit.mjs';
import { map } from '../src/world.mjs';
import { campusProfile,groundGradeRefinements } from '../src/campus-height.mjs';
import { gradeLegacyScene,makeCampusGround } from '../src/grade-scene.mjs';
import { BLOCK_LAYOUT,DK_LAYOUT,HOUSING } from '../src/campus-packs/infill-surround.mjs';
import { EAST_LAYOUT } from '../src/campus-packs/infill-east.mjs';
import { eastMeshProbe } from '../test/east-mesh-probe.mjs';
export function inspectInfill(lite){
 const {scene,cuts,matte}=emittedCampus(lite);
 const infill=scene.getObjectByName('Campus / infill box'), roots=new T.Group(), mesh=[];
 if (!infill?.isInstancedMesh) throw Error('Missing emitted instanced boxes');
 for(const o of [...scene.children])if(o===infill||o.material?.name==='Infill slab')roots.add(o);
 gradeLegacyScene(T,{roots:[roots],grade:campusProfile,lite,makeGround:false});
 roots.updateMatrixWorld(true);
 const matrix=new T.Matrix4(), p=new T.Vector3(), s=new T.Vector3(), q=new T.Quaternion();
 function add(m){m.decompose(p,q,s);const yaw = new T.Euler().setFromQuaternion(q,'YXZ').y;mesh.push({x:p.x,z:p.z,bottom:p.y-s.y/2,dx:s.x,dz:s.z,yaw});}
 for(let i=0;i<infill.count;i++){infill.getMatrixAt(i,matrix);add(matrix);}
 // A shaped rim is not a full slab/support beneath a building.
 for(const o of roots.children)if(o!==infill&&!(o.name.startsWith('North plinth')||o.userData.leaveUnchanged)&&o.geometry?.type==='BoxGeometry')add(o.matrixWorld);
 const terrain=makeCampusGround(T,campusProfile,{step:lite?5:3.5,cutRects:cuts,refineRects:groundGradeRefinements,material:matte('terrain','#eee')});
 const surface=eastMeshProbe(terrain,{west:-235,east:413,north:-165,south:110,ceiling:45});
 let group=''; const rows=[...BLOCK_LAYOUT.filter(r=>!r[7].startsWith('fern-')).map((row,i)=>{if(row[0])group=row[0]; return [row[0]||group+' / wing '+i,...row.slice(1,6)]}),...DK_LAYOUT,...HOUSING.map(([x,z],i)=>['Hostel '+(i+1),x,z,0,18.29,7.36]),...EAST_LAYOUT.filter(r=>r[6]==='closed'&&r[0]!=='SB')];
 const checked=[],unknown=[];
 for(const [id,px,pz,yaw,w,d] of rows){
  const [x,z]=map(px,pz),c=Math.cos(yaw),t=Math.sin(yaw), matching=mesh.filter(m=>Math.hypot(m.x-x,m.z-z)<.015 && m.dx>w-.055&&m.dx<w+1.21&&m.dz>d-.055&&m.dz<d+1.21&&Math.abs(Math.sin(m.yaw-yaw))<.01); 
  if(!matching.length){unknown.push(id);continue;}
  const low=Math.min(...matching.map(m=>m.bottom));let signed=-Infinity,samples=0;
  const sample=(u,v)=>{const gx=x+c*u+t*v,gz=z-t*u+c*v;const hit=surface.at(gx,gz)[0];if(!hit)throw Error('Terrain missing: '+id+', '+[gx,gz]);signed=Math.max(signed,low-hit.y);samples++;};
  for(const side of [-1,1])for(const dim of [0,1]){const length=dim?d:w, count=Math.ceil(length/.4);for(let i=0;i<=count;i++){const along=length*(i/count-.5);if(dim)sample(side*w/2,along);else sample(along,side*d/2);}}
  checked.push({id,maxAir:+Math.max(0,signed).toFixed(4),signed:+signed.toFixed(4),samples});
 }
 return {checked,unknown};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)for(const lite of [false,true])console.log(JSON.stringify({lite,...inspectInfill(lite)}));
