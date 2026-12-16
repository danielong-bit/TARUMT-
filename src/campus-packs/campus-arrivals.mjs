import {arrivalFinishes} from './arrival-materials.mjs';
import {arrivalKit} from './arrival-kit.mjs';
import {buildKKB} from './arrival-kkb.mjs';
import {buildTTSS} from './arrival-ttss.mjs';
import {buildCITC} from './arrival-citc.mjs';

// These are diagram anchors and fitted game-space elevations, not surveyed
// positions or a claim about real building access. The CITC indoor sub-zone is V7 only.
export const ARRIVAL_ZONES=[
  {id:'arrival-block-a',displayName:'Block A · Tan Sri Khaw Kai Boh',status:'photo-exterior',bounds:[-134.1,39.9,-100.6,56.99]},
  {id:'arrival-ttss',displayName:'Bangunan Tun Tan Siew Sin',status:'photo-exterior',bounds:[-163.1,63.8,-136.5,91.08]},
  {id:'arrival-citc',displayName:'Cyber Centre · Fort Margherita Café',status:'photo-exterior',bounds:[-145.1,106.5,-87.3,139.78]}
];
export const ARRIVAL_ANCHORS=[
  {point:[380,756],angle:0,w:32,d:12},
  {point:[282,849],angle:.955,w:22,d:19},
  {point:[362,986],angle:Math.PI*.5,w:44,d:34}
];
const fallbackMap=(u,v)=>[(u-725)*.34,(v-625)*.34];

export function installArrivalBlocks(T,a,{map=fallbackMap,lite=a.lite??false}={}){
  const finishes=arrivalFinishes(T,lite);
  const apron=new T.MeshStandardMaterial({name:'Arrival · existing verge',color:0x83856a,map:finishes.wall.map,roughness:.94});
  const citcFinishes={...finishes,skylight:finishes.skylight.clone()};
  Object.assign(citcFinishes.skylight,{name:"CITC · transmissive laminated panes",side:T.FrontSide,opacity:.37});
  const built=[buildKKB,buildTTSS,buildCITC].map((build,i)=>{
    const {point,angle,w,d}=ARRIVAL_ANCHORS[i],anchor=map(...point);
    // Deliberately preserve the old ground plate extents and height in the
    // unbatched scene. The common canopy sampler reads these before batching;
    // removing one changes all subsequent seeded vegetation placements.
    const base=new T.Mesh(new T.PlaneGeometry(),apron);
    base.position.set(anchor[0],.029,anchor[1]);base.scale.set(w+2.4,d+2.4,1);base.rotation.x=-Math.PI/2;
    base.name='Arrival · '+ARRIVAL_ZONES[i].id+' / site plate';base.receiveShadow=true;a.scene.add(base);
    const k=arrivalKit(T,{...a,lite},i===2?citcFinishes:finishes,ARRIVAL_ZONES[i].id,anchor,angle,0x71ea18ce+i*4096);
    const site=build(k);site.stats.draws++;site.stats.triangles+=2;site.stats.levels.shell+=2;return site;
  });
  const site=built[2];
  const zones=site.citc?[...ARRIVAL_ZONES,{
    id:'citc-study',displayName:'Cyber Centre · Atrium & computer labs',
    status:'photo-interior',referencePeriod:'archived academic tour (2021); illustrative circulation',
    bounds:[...site.world(14.92,-19.94),...site.world(-14.25,18.19)]
  }]:ARRIVAL_ZONES;
  return {zones,built};
}
