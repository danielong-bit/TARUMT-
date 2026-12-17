import {cpusBGrade} from './cpus-block-b.mjs';
import {blockAWalkGrade} from './block-a-grade.mjs';
import {rimbaFooting} from './rimba-footing.mjs';
import {insideRimbaEastToe,rimbaEastToeFoot,rimbaEastToeLevel} from './rimba-east-toe.mjs';
import {eastTerraceHeight,EAST_REFINEMENTS} from './campus-packs/east-profile.mjs';
import {createGradeField,smooth} from './grade-field.mjs';
import {arenaCourtHeight,COURT_BENCH} from './arena-court-grade.mjs';
import {terrainAvailable,macroHeight} from './campus-dem.mjs';
import {malinjaHeight} from './campus-packs/malinja-profile.mjs';
export const GATE_DATUM=Object.freeze({x:-19.04,z:53.38});
// These are modeled plazas/structure pads, not building survey points. The DEM
// remains the source for nearby hills; pads keep a floor from tilting with a hill.
// A local fitted upper court + two street-level feet; see Block L reference notes.
import {blockLPads,roadApron} from './block-l/placement.mjs';
import {blockLFrontageGrade,frontageGradeBand} from './block-l/frontage-grade.mjs';
import {yumApproachGrade} from './block-l/grade.mjs';
const footprints=[
 ['south-full-court',-64.6,67.66,14.4,20.1,8],
 ['south-half-court',-67.32,84.66,10.4,11.4,7],
 ['south-volley',-50.66,62.24,12.8,40.5,8],
 ['east-workshops',312,-21,88,92,18],
 ['east-housing',254,-119,61,37,15],
 ['sports',75,-115,49,56,14],
 ['pool-apron',70.04,-91.8,34,27.4,12],
 ['clubhouse',75,-69,35,19,12],
 ['dtar',47.5,-24.8,38,28,16],
 ['library',-51.6,-72,37,26,15],
 ['teaching-c',-88.4,0,29.2,26,15],
 ['teaching-d',-114.7,-39.4,28.5,26.6,15],
 ['teaching-g',-183.3,-6.6,33,27,13],
 ['west-g-landing',-186.5,8.2,13.0,4.6,9],
 ['teaching-h',-157.3,33,35,23,14],
 ['dk',-154,-47,43,48,15],
 ['rimba',-113,10.6,15,17,9],
 ['block-b',-111.9,31.6,16,17,13],
 ['block-a',-117.3,45,33,15,14],
 ['ttss',-150.5,76.5,26,24,15],
 ['citc',-123.4,122.74,44,37,15],
 ...blockLPads(macroHeight),
];
export const sitePlatformDims=Object.freeze(footprints.map(([id,x,z,w,d,feather,fitted])=>Object.freeze({id,x,z,w,d,feather,...(fitted!==undefined?{y:fitted}:id==='south-full-court'?{y:0}:id==='south-half-court'?{y:-.35}:id==='south-volley'?{y:0}:id==='block-a'||id==='block-b'?{y:macroHeight(-114.5,38.2)}:id==='west-g-landing'?{y:macroHeight(-183.3,-6.6)}:id==='dtar'?{y:macroHeight(28.5,-25.2)}:['sports','pool-apron','clubhouse'].includes(id)?{y:macroHeight(72,-91)}:{})})));
export const worldV7=Object.freeze({left:-316,right:375,near:-145,far:196});
// Gate 1 is the world datum. Arena's flat platform samples the centre
// of its footprint; the hall samples the west apron, not the uphill centroid.
const fixed=[
 {id:'gate-1',x:-15,z:66.25,w:80,d:56.5,feather:20,y:0},
 {id:'arena',x:-3.5,z:0,w:53,d:64,feather:17,y:macroHeight(0,0)}
];
let field=createGradeField({base:macroHeight,datum:GATE_DATUM,pads:terrainAvailable?[...sitePlatformDims,...fixed]:[],edge:{x:30,z:0,w:730,d:400,feather:95},localCuts:[]});
export function configureCampusCuts(localCuts){
 field=createGradeField({base:macroHeight,datum:GATE_DATUM,pads:terrainAvailable?[...sitePlatformDims,...fixed]:[],edge:{x:30,z:0,w:730,d:400,feather:95},localCuts});
 return field;
}
// Refit the V6 diagram approach to the DTAR platform. Source DEM establishes
// overall level difference; exact ramp run is an in-game fit, not a surveyed walkway.
const hallRun={start:18.7,end:28.5,z:-24.82,half:2.4,shoulder:7.5};
export const groundGradeRefinements=Object.freeze([...sitePlatformDims,...EAST_REFINEMENTS,COURT_BENCH,frontageGradeBand,{x:23.6,z:-24.82,w:9.8,d:4.8},{x:23.6,z:-24.82,w:9.8,d:19.8}]);
function hallApproach(x,z,y){
 if(!terrainAvailable||x<=hallRun.start||x>=hallRun.end||Math.abs(z-hallRun.z)>=hallRun.half+hallRun.shoulder)return y;
 const t=(x-hallRun.start)/(hallRun.end-hallRun.start);
 // Taper acceleration short of endpoints without a steep mid-run kink.
 const eased=.76*t+.24*smooth(t),base=field.padLevel('arena')??0;
 const level=base+eased*((field.padLevel('dtar')??0)-base);
 const mask=1-smooth((Math.abs(z-hallRun.z)-hallRun.half)/hallRun.shoulder);
 return y+(level-y)*mask;
}
export const malinjaBase=field.profile(-94.85,140.05);
const yumArenaLevel=field.padLevel('arena')??0;
// The deck moves, not the street it is reached from. Before fitting the
// curb, reuse the previous graded regional road surface along that edge.
const blockLRoadField=createGradeField({base:macroHeight,datum:GATE_DATUM,
 pads:terrainAvailable?[...sitePlatformDims.map(p=>['yum-yum','yum-rear'].includes(p.id)?{...p,y:roadApron}:p),...fixed]:[],
 edge:{x:30,z:0,w:730,d:400,feather:95},localCuts:[]});
function blockLRoadDatum(x,z,y){
 if(x<=-42.45||x>=-27||z<=-35||z>=42)return y;
 const w=smooth((x+42.45)/1.47)*(1-smooth((x+28)/1))*smooth((z+35)/7)*(1-smooth((z-35)/7));
 return y+(blockLRoadField.profile(x,z)-y)*w;
}
// The direct lawn path has four units between the two pads. The covered
// walk passes just outside both decks, so it can roll into the slope earlier
// and land later. This is a gameplay fit, not surveyed ramp dimensions.
export const RIMBA_RUN=Object.freeze({north:18.5,south:23.7});
function easedFall(distance,length,shoulder){
 // Integral of a trapezoidal speed curve: flat at both landings, steady
 // through the middle. Keep the full height change rather than lowering B.
 const d=Math.min(distance,length-distance);
 const part=(d<shoulder?.5*d*d/shoulder:d-.5*shoulder)/(length-shoulder);
 return distance<length/2?part:1-part;
}
function rimbaLink(x,z,y){
 const {north,south}=RIMBA_RUN;
 if(x<=-124||x>=-103||z<=north||z>=south)return y;
 // Feather the outer walk into the DK path and the narrow edge of the
 // Rimba apron. Keep the existing two gravel steps and building pads intact.
 const west=smooth((x+124)/2.55)*smooth((-119.75-x)/.31);
 if(west<1&&x>-123&&z>19.1&&z<23.1){
  const start=field.profile(x,19.1),end=field.profile(x,23.1);
  const link=start+(end-start)*easedFall(z-19.1,4,.20);
  y+=(link-y)*(1-smooth(Math.max(-121-x,x+105)/2));
 }
 if(west===0)return y;
 const start=field.profile(x,north),end=field.profile(x,south);
 const walk=start+(end-start)*easedFall(z-north,south-north,.9);
 return y+(walk-y)*west;
}
function combinedGrade(x,z,y){
 if(terrainAvailable)y=yumApproachGrade(x,z,y,field.profile);
 if(terrainAvailable)y=blockLFrontageGrade(x,z,blockLRoadDatum(x,z,rimbaLink(x,z,y)),yumArenaLevel);
 if(terrainAvailable)y=blockAWalkGrade(x,z,y,field.profile);
 if(terrainAvailable)y=cpusBGrade(x,z,y,field.profile);
 const h=hallApproach(x,z,terrainAvailable?arenaCourtHeight(x,z,eastTerraceHeight(x,z,y)):y);
 return terrainAvailable?malinjaHeight(x,z,h,malinjaBase):h;
}
export const campusProfile=(x,z)=>combinedGrade(x,z,field.profile(x,z));
export const campusGroundHeight=(x,z)=>{
 const y=field.footing(x,z);
 if(y===null)return null;
 const g=combinedGrade(x,z,y);
 if(!terrainAvailable)return g;
 if(insideRimbaEastToe(x,z))return rimbaEastToeFoot(x,z,g,rimbaEastToeLevel(campusProfile));
 return rimbaFooting(x,z,g);
};
export const campusSiteHeight=(id)=>field.padLevel(id)??0;
export {terrainAvailable};
