// Feed this the gradeSeamInputs() export of the corresponding QA build.
// This includes the site's furniture, buildings, thresholds and gate poles
// that are absent when installing the road producer on its own.
import * as T from 'three';
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {createRoadIndex,installCampusRoads} from '../../src/campus-packs/campus-roads.mjs';
import {makeCurve} from '../../src/campus-packs/campus-road-math.mjs';
import {guidePath} from '../../src/guide-paths.mjs';
import {gradeLegacyScene,makeCampusGround} from '../../src/grade-scene.mjs';
import {campusProfile as grade,campusGroundHeight,groundGradeRefinements,worldV7,configureCampusCuts} from '../../src/campus-height.mjs';
import {eastMeshProbe} from '../../test/east-mesh-probe.mjs';
import {roadPlayerBed} from '../../src/road-player-bed.mjs';
import {gateFooting,gateKerbBase} from '../../src/pintu-paving.mjs';
import {createSupportField,createVerticalMover} from '../../src/vertical-motion.mjs';

function replayRoute(route,mover,pavement,terrain){
 // The guide takes the dining aisle and the outside of the Rimba stair.
 // The plan beneath them still describes the raw construction strips.
 const points=guidePath(route,true);
 const line=points===route.p?route:makeCurve({...route,points,round:0});
 const steps=Math.ceil(line.length/.09);
 const row={id:line.id,traversals:0,checks:0,blocked:0,paired:0,pokes:0};
 for(const offset of [0,-.3,.3])for(const dir of [1,-1]){
  const p={bodyHeight:1.76};
  row.traversals++;
  for(let j=0;j<=steps;j++){
   const [x,z]=line.at((dir>0?j:steps-j)*line.length/steps,offset);
   row.checks++;
   if(!j){
    const target=route.id==='yum-lane'?(dir>0?'yum-foyer':'yum-rear'):'ground';
    if(!mover.place(p,{x,z,id:target})){
     // A covered endpoint may have an authored surface replacing ground.
     const ordered=mover.field.at(x,z).sort((a,b)=>Math.abs(a.y-grade(x,z))-Math.abs(b.y-grade(x,z)));
     ordered.some(s=>mover.place(p,{x,z,id:s.id}));
    }
   }else mover.move(p,x-p.x,z-p.z);
   if(!(Math.hypot(p.x-x,p.z-z)<.0001)){
    row.blocked++;
    row.blockedAt??={x,z,dir,offset,previous:[p.x,p.y,p.z],support:p.supportId};
    break; // A failed walk cannot teleport ahead to claim completion.
   }
   if(dir<0)continue;
   const skin=pavement.at(x,z,grade(x,z));
   const soil=terrain.at(x,z)[0];
   if(!skin||!soil)continue; // indoor decks and authored openings
   row.paired++;
   if(soil.y>skin.y+.001){
    row.pokes++;
    row.firstIntrusion??={x,z,terrain:soil.y,pavement:skin.y};
   }
  }
 }
 return row;
}

export function replayCampusWalks({cuts,supports,colliders},lite){
 if(![cuts,supports,colliders].every(a=>Array.isArray(a)&&a.length))throw Error('Provide the complete site inventory');
 configureCampusCuts(cuts);
 const scene=new T.Group(),after=new T.Group(),present=new T.Group();
 const pavement=roadPlayerBed({kerbBase:gateKerbBase(grade)});
 installCampusRoads(T,{scene,present,after,block(){},lite,highRelief:true},{arcade:true,recurveMalinja:true});
 gradeLegacyScene(T,{roots:[scene,present,after],grade,roadPlayerBed:pavement,lite,makeGround:false});
 const field=createSupportField({ground:gateFooting(campusGroundHeight),surfaces:supports,pavement});
 const mover=createVerticalMover({field,colliders,world:worldV7});
 const ground=makeCampusGround(T,grade,{step:lite?5:3.5,cutRects:cuts,
  material:new T.MeshStandardMaterial({name:'laterite'}),refineRects:groundGradeRefinements});
 const terrain=eastMeshProbe(ground,{west:worldV7.left,east:worldV7.right,north:worldV7.near,south:worldV7.far,ceiling:100});
 const routes=createRoadIndex({recurve:true}).lines;
 const rows=routes.map(q=>replayRoute(q,mover,pavement,terrain));
 const totals={routes:routes.length};
 for(const k of ['traversals','checks','blocked','paired','pokes'])totals[k]=rows.reduce((n,r)=>n+r[k],0);
 return {lite,totals,rows};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [, ,tier,source,out]=process.argv;
 if(!source||!['lite','full'].includes(tier))throw Error('Use lite|full inventory.json [output.json]');
 const data=replayCampusWalks(JSON.parse(fs.readFileSync(source,'utf8')),tier==='lite');
 if(out)fs.writeFileSync(out,JSON.stringify(data,null,2)+'\n');
 console.log(tier, data.totals);
 if(!data.totals.paired||data.totals.blocked||data.totals.pokes){
  console.error(data.rows.filter(r=>r.blocked||r.pokes));
  process.exitCode=1;
 }
}
