// Dense deterministic supporting-edge scan; pass an exact QA export of
// window.__campus.gradeSeamInputs(). The road bed is reconstructed with the
// current campus road producer (does not include late extra authored caps).
// Optional BASELINE_MOVER_MODULE points to a prior mover source beside the
// same math-util.mjs/motion.mjs. Only compares mover algorithms on this grade.
import fs from 'node:fs';
import {createSupportField,createVerticalMover} from '../../src/vertical-motion.mjs';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import path from 'node:path';
const oldVerticalMover=process.env.BASELINE_MOVER_MODULE?(await import(pathToFileURL(path.resolve(process.env.BASELINE_MOVER_MODULE)).href)).createVerticalMover:createVerticalMover;
import {campusGroundHeight,configureCampusCuts,worldV7,campusProfile} from '../../src/campus-height.mjs';
import {gateFooting,gateKerbBase} from '../../src/pintu-paving.mjs';
import {roadPlayerBed} from '../../src/road-player-bed.mjs';
import {installCampusRoads} from '../../src/campus-packs/campus-roads.mjs';
import {gradeLegacyScene} from '../../src/grade-scene.mjs';
import * as T from 'three';
if(!process.argv[2]||!process.argv[3])throw Error('Usage: node scripts/qa/diagonal-step-screen.mjs runtime-inventory.json output.json');
const bytes=fs.readFileSync(process.argv[2]),inv=JSON.parse(bytes);
configureCampusCuts(inv.cuts);
const pavement=roadPlayerBed({kerbBase:gateKerbBase(campusProfile)});
const raw=new T.Group(),a={scene:raw,after:new T.Group(),present:new T.Group(),lite:true,highRelief:true};
installCampusRoads(T,a,{recurveMalinja:true,arcade:true});
gradeLegacyScene(T,{roots:[raw],grade:campusProfile,lite:true,makeGround:false,roadPlayerBed:pavement,cutRects:inv.cuts});
const config={world:worldV7,field:createSupportField({ground:gateFooting(campusGroundHeight),surfaces:inv.supports,pavement}),colliders:inv.colliders},m=oldVerticalMover(config),newMover=createVerticalMover(config);
const hit=new Map();let tested=0,poses=0,bad=0,maxRise=0,maxFall=0,afterBad=0,afterMaxRise=0,afterMaxFall=0,changed=0,changedPreviouslyWithinBudget=0;
const seen=new Set(), dirs=[[1,1],[1,-1],[-1,1],[-1,-1]];
function check(x,z){
 const key=Math.round(x*1e4)+':'+Math.round(z*1e4);if(seen.has(key))return;seen.add(key);
 for(const s of m.field.at(x,z)){
  const p={bodyHeight:1.76};if(!m.place(p,{x,z,id:s.id}))continue;poses++;
  for(const [u,v] of dirs)for(const t of [.025,.05,.07]){
   const dx=u*t,dz=v*t,q={...p};tested++;m.move(q,dx,dz,1/30);
   let rise=q.y-p.y;maxRise=Math.max(maxRise,rise);maxFall=Math.max(maxFall,-rise);
   const fixed={...p};newMover.move(fixed,dx,dz,1/30);
   const nextRise=fixed.y-p.y;afterMaxRise=Math.max(afterMaxRise,nextRise);afterMaxFall=Math.max(afterMaxFall,-nextRise);
   if(nextRise>.23501||nextRise<-.25501)afterBad++;
   if(q.x!==fixed.x||q.z!==fixed.z||q.y!==fixed.y||q.supportId!==fixed.supportId){
    changed++;if(rise<=.23501&&rise>=-.25501)changedPreviouslyWithinBudget++;
   }
   if(rise>.23501||rise<-.25501){
    bad++; const k=p.supportId+'→'+q.supportId;
    const h={start:p,end:q,dx,dz,rise,fixed,afterRise:nextRise,fieldStart:m.field.at(x,z),fieldX:m.field.at(x+dx,z),fieldEnd:m.field.at(x+dx,z+dz)};
    if(!hit.has(k)||Math.abs(hit.get(k).rise)<Math.abs(rise))hit.set(k,h);
   }
  }
 }
}
for(const s of inv.supports){
 const c=Math.cos(s.yaw||0),v=Math.sin(s.yaw||0);
 const scan=(u,t)=>check(s.x+c*u+v*t,s.z-v*u+c*t);
 for(const edge of [-1,1]){
  for(let j=0,n=Math.ceil(s.d/.15);j<=n;j++)for(const e of [-.07,-.035,-.007,.007,.035,.07])scan(edge*s.w/2+e,-s.d/2+j*s.d/n);
  for(let j=0,n=Math.ceil(s.w/.15);j<=n;j++)for(const e of [-.07,-.035,-.007,.007,.035,.07])scan(-s.w/2+j*s.w/n,edge*s.d/2+e);
 }
 for(const u of [-1,1])for(const t of [-1,1])for(const i of [-.07,-.035,-.007,.007,.035,.07])for(const j of [-.07,-.035,-.007,.007,.035,.07])scan(u*s.w/2+i,t*s.d/2+j);
}
const out={inventorySha256:createHash('sha256').update(bytes).digest('hex'),comparison:!!process.env.BASELINE_MOVER_MODULE,surfaces:inv.supports.length,colliders:inv.colliders.length,cuts:inv.cuts.length,uniqueXZ:seen.size,poses,tested,bad,maxRise,maxFall,afterBad,afterMaxRise,afterMaxFall,changed,changedPreviouslyWithinBudget,hits:[...hit.values()]};fs.writeFileSync(process.argv[3],JSON.stringify(out,null,2));console.log({...out,hits:out.hits.map(h=>({from:h.start.supportId,to:h.end.supportId,at:[h.start.x,h.start.z],dx:h.dx,dz:h.dz,rise:h.rise}))});
if(out.afterBad||out.changedPreviouslyWithinBudget)process.exitCode=1;
