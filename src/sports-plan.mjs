// Local V6 podium coordinates. Dimensions below are GAME units, not a survey.
// Campus route is a representative west return stair (not real directions).
export const SKY_ARRIVAL=Object.freeze({
  label:'Sky Field · Arena L6',id:'arena.sky-field',x:-17.45,z:5.2,yaw:-1.28,pitch:-.074
});
export const SKY=Object.freeze({
  x:0,z:0,base:.039,roof:20.53,slab:20.5,halfStraight:12.5,
  inner:15.3,laneWidth:.54,lanes:8,markWidth:.038,net:30.13,pitchW:24,pitchD:37.5,
  stairX:-23,stairZ:12,stairW:4,stairD:5,run:2.38,
  heights:Object.freeze([.039,4.56,7.78,11,14.22,17.44,20.53])
});
export const UA=Object.freeze({x:75.48,z:-115.60,w:35,d:24,west:57.98,poolSide:-103.60});
export const UA_ARRIVAL=Object.freeze({label:'Sports Complex · UA',id:'ground',x:47.3,z:-115.6,yaw:-Math.PI/2,pitch:.098});
export const SKY_DOOR=Object.freeze({x:-20.1,z:10.19,yaw:Math.PI*.5});

export function skyStairWalk(){
  const points=[[0,0],[-20.1,0],[-20.1,10.19],[-22.06,10.19]];
  for(let k=0;k<6;k++)points.push([-22.06,13.82],[-23.94,13.82],[-23.94,10.19],[-22.06,10.19]);
  points.push([-20.1,10.19],[-17.45,5.2]);
  return points;
}
// The same chord convention as V6's 64-panel net and the steel crown below it.
export function skyPath(i,r=SKY.net){
  i=(i%64+64)%64;
  const L=SKY.halfStraight;
  if(i<24){const a=Math.PI*(i/24-.5);return [Math.sin(a)*r,L+Math.cos(a)*r];}
  if(i<32)return [r,L*(1-(i-24)/4)];
  if(i<56){const a=Math.PI*(.5+(i-32)/24);return [Math.sin(a)*r,-L+Math.cos(a)*r];}
  return [-r,L*((i-56)/4-1)];
}
export function trackLap(lane=1,segments=240){
  if(!Number.isInteger(lane)||lane<1||lane>8)throw Error('Sky Field: lane 1–8 required');
  return Array.from({length:segments+1},(_,i)=>skyPath(i*64/segments,SKY.inner+(lane-.5)*SKY.laneWidth));
}
export function skySteps(){
  const result=[],H=SKY.heights;
  for(let k=0;k<12;k++){
    const level=k>>1,half=(H[level+1]-H[level])*.5,up=(k%2)===0;
    const y0=H[level]+(up?0:half);
    result.push({id:'arena.flight.'+(k+1),k,level,up,x:up?-22.06:-23.94,
      dz:up?1:-1,z:12,y0,y1:y0+half,risers:level===0?12:9,
      w:1.84,d:SKY.run,y:y0+.5*half,slopeZ:(up?1:-1)*half/SKY.run});
  }
  return result;
}
// A union of bounded horizontal strips follows the roof net. Each cap's
// radial overshoot is < .45. Even the outermost corner of every rectangle
// stays within the physical guard collider + .31 player radius; no floating
// walkable strip survives on the outside. Cut the stair void out explicitly.
export function skySurfaces(){
  const a=[];
  function rect(id,x0,z0,x1,z1,y=SKY.roof,priority=0){
    if(x1>x0&&z1>z0)a.push({id,x:(x0+x1)/2,z:(z0+z1)/2,w:x1-x0,d:z1-z0,y,yaw:0,priority});
  }
  const R=29.92;
  rect('arena.sky-field',-21,-12.5,R,12.5);
  rect('arena.rim-west',-R,-12.5,-21,9.5);
  rect('arena.rim-west-edge',-R,9.5,-25,12.5);
  for(const side of [-1,1]){
    // Equal increments in z² are intentionally tighter near the poles.
    const m=36;
    const cuts=[0,2,...Array.from({length:m},(_,j)=>R*Math.sqrt((j+1)/m))];
    for(let j=0;j<cuts.length-1;j++){
      const hw=Math.sqrt(Math.max(0,R*R-cuts[j]*cuts[j]));
      const u=side*(12.5+cuts[j]),v=side*(12.5+cuts[j+1]);
      const s='arena.rim.'+(side<0?'n.':'s.')+j;
      if(j===0&&side>0){
        rect(s,-21,u,hw,v);rect(s+'.edge',-hw,u,-25,v);
      }else rect(s,-hw,Math.min(u,v),hw,Math.max(u,v));
    }
  }
  for(const step of skySteps()){
    const {x,z,w,d,y,slopeZ,id}=step;
    a.push({id,x,z,w,d,y,yaw:0,slopeZ,stair:true,priority:3});
    if(step.up)rect('arena.north.'+step.level,-25,9.5,-21,12-SKY.run/2,step.y0,2);
    else rect('arena.south.'+step.level,-25,12+SKY.run/2,-21,14.5,step.y0,2);
  }
  rect('arena.north.6',-25,9.5,-21,12-SKY.run/2,SKY.roof,2);
  return a;
}
export function emitSkySurfaces(api){
  if(typeof api.support!=='function')return 0;
  const surfaces=skySurfaces();
  for(const q of surfaces)api.support({...q,gradeAnchor:[0,0]});
  return surfaces.length;
}
export function skyMetrics(){
  const size=r=>4*SKY.halfStraight+2*Math.PI*r;
  const lap=trackLap(1,64);
  return {documented:{officialLaneCount:8,officialLapMetres:400,level:6},
    model:{units:'compressed game units, not metres',laneCount:8,laneWidth:.54,
      lane1CentrelineAnalytic:size(15.57),lane1CentrelineRendered:lap.slice(1).reduce((s,v,i)=>s+Math.hypot(v[0]-lap[i][0],v[1]-lap[i][1]),0),
      netPanels:64,pitch:[24,37.5],deck:[61,86],padHeight:20.5,walkingHeight:20.53,
      flights:12,risers:skySteps().reduce((n,q)=>n+q.risers,0),maxRise:Math.max(...skySteps().map(q=>(q.y1-q.y0)/q.risers))}};
}

