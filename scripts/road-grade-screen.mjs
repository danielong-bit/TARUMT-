// Mathematical triage of authored road centrelines, not a road surface scan
// or a civil-engineering limit. Follow flagged points with actual mesh/support
// raycasts and dated local references before modifying the underlying terrain.
import {createRoadIndex} from '../src/campus-packs/campus-road-math.mjs';
import {campusProfile} from '../src/campus-height.mjs';
const rows=[],round=(v,n=3)=>+v.toFixed(n),point=p=>p?.map(v=>round(v,2));
for(const line of createRoadIndex({recurve:true}).lines.filter(q=>q.kind==='road')){
 const n=Math.ceil(line.length/.5),ds=line.length/n;
 let grade=0,curvature=0,cross=0,atGrade,atCurvature,atCross,flags=0,samples=0;
 const width=Math.min(line.half*.55,2.2);
 for(let i=1;i<n;i++){
  const t=i*ds,[x,z]=line.at(t);
  if(line.pedestrian?.([x,z]))continue;
  const y=campusProfile(x,z),y0=campusProfile(...line.at(t-ds)),y1=campusProfile(...line.at(t+ds));
  const g=Math.max(Math.abs(y-y0),Math.abs(y1-y))/ds,j=Math.abs(y0-2*y+y1);
  const c=Math.abs(campusProfile(...line.at(t,-width))-campusProfile(...line.at(t,width)))/(2*width);
  if(![g,j,c].every(Number.isFinite))throw Error('Nonfinite grade: '+line.id+' at '+t);
  samples++;
  if(g>grade){grade=g;atGrade=[x,z];}
  if(j>curvature){curvature=j;atCurvature=[x,z];}
  if(c>cross){cross=c;atCross=[x,z];}
  if(j>.055)flags++;
 }
 rows.push({id:line.id,length:round(line.length,1),samples,gradePct:round(100*grade,1),secondDifference:round(curvature),triagePoints:flags,crossPct:round(100*cross,1),atGrade:point(atGrade),atCurvature:point(atCurvature),atCross:point(atCross)});
}
rows.sort((a,b)=>b.secondDifference-a.secondDifference);
console.log(JSON.stringify({method:'Authored motor road centreline and +/- local lane sample; approximately 0.5 game-unit longitudinal step. Pedestrian-designated sections excluded. This is a mathematical screen, not actual surface or physical survey.',triageThresholdGameUnits:.055,rows},null,2));
