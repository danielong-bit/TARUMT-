// Local wayfinding, not a survey of gate architecture. Side markers are
// deliberately on verges, not centred on the diagram's road junction dots.
const board=(front,back,x,z,yaw,slide,width,bg)=>({
 front,back,x:x+slide*Math.cos(yaw),z:z-slide*Math.sin(yaw),
 yaw,width,height:.37,y:2.31,bg
});
export const MELATI_BOARDS=[
 board('TAMAN MELATI LRT  ↗','GATE 3  ·  RED BRICKS',-238.9,-64.6,Math.PI*.25,-.98,2.10,'#3c5c59'),
 board('TAR UMT  ·  GATE 3','TAMAN MELATI LRT',-293.4,-124.2,-Math.PI*.74,.73,2.15,'#37524d')
];
// Fitted coordinates likewise preserve shoulders. Gates 2/5/6 receive one
// marker only, where a second would stand in the traffic or pedestrian way.
export const BOUNDARY_MARKERS=[
 [2,-98.02,132.45],
 [4,94.00,60.50],[4,100.80,69.55],
 [5,196.18,-139.15],
 [6,72.90,65.93],
 [7,215.42,64.15],[7,224.40,56.80]
];

// Campus destinations on in-game wayfinding, not replica street signs.
export const GATE_WAYFINDING=Object.freeze({2:'CITC',4:'CECE',5:'HOSTEL',7:'EAST CAMPUS'});
