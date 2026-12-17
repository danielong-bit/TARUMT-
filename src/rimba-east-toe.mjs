import {smooth} from './grade-field.mjs';

// Small game-space fitting only: keep the existing covered ramp and upper
// landing datum. None of these dimensions is a measurement of the campus.
export const RIMBA_EAST_TOE=Object.freeze({
 x:-104.91,half:.82,core:.411,pavingNorth:2.94,blendNorth:3.52,rampNorth:4.10,lift:.068
});
const {x,half,core,pavingNorth,blendNorth,rampNorth,lift}=RIMBA_EAST_TOE;
export const rimbaEastToeCut=Object.freeze({west:x-half,east:x+half,north:pavingNorth,south:rampNorth});
export const rimbaEastToeLevel=grade=>grade(x-half,rampNorth)+lift;
const weight=u=>1-smooth((Math.abs(u-x)-core)/(half-core));
const run=z=>(z-blendNorth)/(rampNorth-blendNorth);
// Start shallow where the sideways path is still unguarded. This keeps
// the east shoulder from adding to the existing crossfall too quickly.
const easing=t=>smooth(t)*(.58+.42*t);

// Only the standing surface changes here, not the existing macro grade or
// base terrain. The capsule-clear centre tracks the ramp toe continuously.
export const insideRimbaEastToe=(u,z)=>Math.abs(u-x)<half&&z>blendNorth&&z<rampNorth;
export function rimbaEastToeFoot(u,z,base,level){
 if(!insideRimbaEastToe(u,z))return base;
 return base+(level-base)*easing(run(z))*weight(u);
}

// Ease the existing cosmetic sidewalk lift to zero before the toe. Behind
// the side rail, close the sloping cheek up to the full-width ramp edge.
export function rimbaEastToePaving(u,z,base,level,skin){
 const w=weight(u);
 if(z<=blendNorth)return base+skin*(1-w*smooth((z-pavingNorth)/(blendNorth-pavingNorth)));
 const t=run(z),top=base+(level-base)*easing(t),edge=base+skin;
 const shoulder=edge+(level-edge)*smooth((t-.78)/.22);
 return top*w+shoulder*(1-w);
}
