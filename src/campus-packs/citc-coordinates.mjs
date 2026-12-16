// V7, game-space dimensions only. The old arrival shell stays in its local
// frame: +u runs north and +v points out toward the existing east canopy.
export const CITC = Object.freeze({
  floor: .10, first: 3.56, centre: .65, inner: 4.25, glazing: 6.5,
  east: 12.26, west: -11.7, entry: 2.927,
  stair: Object.freeze({start:-1.27, pitch:.305, break:1.50, n:10, v:15.42, width:2.36}),
});
export function citcSteps() {
  const { floor, first, stair:s }=CITC;
  const h=(first-floor)/(2*s.n), steps=[];
  let edge=s.start;
  const add=(id,width,y)=>{
    steps.push({id:'citc-'+id,u:edge-width*.5,v:s.v,w:width,d:s.width,y});
    edge-=width;
  };
  for(let i=0;i<2*s.n;i++) {
    if(i===s.n)add('half-landing',s.break,floor+h*s.n);
    add('step-'+String(i+1).padStart(2,'0'),s.pitch,floor+h*(i+1));
  }
  return steps;
}

// One caption per floor, not one per tread. Ground and L1 are the modelled
// public interpretation, not a statement of real building floor count.
const CITC_G=Object.freeze({id:'citc-g',displayName:'CITC · Atrium & open labs'});
const CITC_L1=Object.freeze({id:'citc-l1',displayName:'CITC · Level 1 · Training rooms'});
export function citcFloorCaption(id){
 if(id==='citc-ground')return CITC_G;
 if(['citc-north-gallery','citc-south-gallery','citc-east-gallery','citc-west-gallery','citc-south-landing','citc-east-landing','citc-entry-mezzanine'].includes(id))return CITC_L1;
 return null;
}
// Acoustics follow the actual floor under the avatar, not the nearby road.
export function citcSound(id,outdoors){
 const indoors=citcFloorCaption(id)||/^citc-(?:step-\d{2}|half-landing)$/.test(id??'');
 return indoors?{...outdoors,surface:'tile',roof:.94}:outdoors;
}
