// Offline production-triangle replay. Optional second CLI argument is the
// JSON from window.__campus.gradeSeamInputs() for complete collision parity.
import * as T from 'three';
import fs from 'node:fs';
import {map} from '../../src/world.mjs';
import {gateFooting,gateKerbBase} from '../../src/pintu-paving.mjs';
import {campusGroundHeight,campusProfile,configureCampusCuts,groundGradeRefinements,worldV7} from '../../src/campus-height.mjs';
import {installCampusRoads} from '../../src/campus-packs/campus-roads.mjs';
import {entryCuts} from '../../src/block-l/front-pocket.mjs';
import {riseWest,riseYard} from '../../src/block-l/placement.mjs';
import {poolCuts} from '../../src/campus-packs/pool-layout.mjs';
import {WEST_CUT} from '../../src/west-grade.mjs';
import {gradeLegacyScene,makeCampusGround} from '../../src/grade-scene.mjs';
import {createSupportField,createVerticalMover} from '../../src/vertical-motion.mjs';
import {roadPlayerBed} from '../../src/road-player-bed.mjs';
import {auditDtarGrid} from './dtar-grid.mjs';
import {pathToFileURL} from 'node:url';
export function replayDtar(lite=false,inventory=null){
 const cuts=inventory?.cuts??[...entryCuts,...[riseWest,riseYard].map(r=>({...r,id:r.id+'-cut'})),...poolCuts(map),WEST_CUT].map(q=>({...q,feather:q.feather??.1,delta:null}));
 configureCampusCuts(cuts);
 const scene=new T.Group(),after=new T.Group(),present=new T.Group(),colliders=[];
 const api={scene,present,after,lite,highRelief:true,block:(x,z,w,d,yaw=0,o={})=>colliders.push({x,z,w,d,yaw,...o})};
 installCampusRoads(T,api,{recurveMalinja:true,arcade:true});
 const pavement=roadPlayerBed({kerbBase:gateKerbBase(campusProfile)}),groundStats={};
 gradeLegacyScene(T,{roots:[scene,present,after],grade:campusProfile,lite,makeGround:false,roadPlayerBed:pavement,cutRects:cuts,refineRects:groundGradeRefinements});
 scene.add(makeCampusGround(T,campusProfile,{step:lite?5:3.5,cutRects:cuts,refineRects:groundGradeRefinements,groundStats}));
 const field=createSupportField({pavement,ground:gateFooting(campusGroundHeight),surfaces:inventory?.supports??[]}),mover=createVerticalMover({field,colliders:inventory?.colliders??colliders,world:worldV7});
 const result=auditDtarGrid(scene,mover);
 return {tier:lite?'lite':'full',inventory:inventory?'whole-scene export':'road producer colliders only',cuts:cuts.length,groundStats,...result};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const opts=process.argv.slice(2),tier=opts[0]??'full',inventory=opts[1]&&opts[1]!=='-'?JSON.parse(fs.readFileSync(opts[1],'utf8')):null;
 if(!['lite','full'].includes(tier))throw Error('use full or lite [seam-inputs.json|-] [output.json]');
 const r=replayDtar(tier==='lite',inventory);if(opts[2])fs.writeFileSync(opts[2],JSON.stringify(r,null,1));
 console.log(JSON.stringify({...r,rows:undefined},null,2));if(r.total!==441||r.paired<430||r.moverComparisons<430||r.anyTerrainAboveRoad||r.soleTopOver3cm)process.exitCode=1;
}
