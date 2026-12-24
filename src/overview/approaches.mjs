// Bird's-eye registration only. Esri imagery and the OSM service ways are
// fitted to the compressed game grid. Preserve every legacy road index and
// node count so older local editing sessions can still be loaded.
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
function curve(a,b,c,d,n){
 return Array.from({length:n},(_,i)=>{
  const t=(i+1)/n;
  return mix(mix(mix(a,b,t),mix(b,c,t),t),mix(mix(b,c,t),mix(c,d,t),t),t);
 });
}
export const eastExit=[377,-118],eastEntry=[382,-114];
export const isEastRamp=id=>id===608825823||id===1095166353;
const eastFork=[351,-79],returnFork=[363,-75];
const eastJoin=[361,-52];
export function fitApproaches(roads,gates){
 const road=id=>roads.find(r=>r[3]===id);
 // Leave the junction square via the southeast carriageway only. The
 // district network already supplies the other three signalised arms.
 const melati=road('melati-return')[1];
 melati.splice(0,5,[-247.17,-51.35],[-243.8,-47.5],[-240.1,-44.5],[-236.2,-42.6],[-233,-40.7]);
 const drop=road('gate6-dropoff');
 // Gate 6 serves the drop-off beside the separate Arena driveway.
 const stop=[85.5,54],bend=[75,46.5],west=[52,38];
 drop[1]=[[83,62.3],...curve([83,62.3],[84,60],[85.5,56],stop,5),
  ...curve(stop,[85.5,49.5],[79,48.4],bend,8),
  ...curve(bend,[68,43],[60,38],west,9),
  ...curve(west,[46,38],[39,37.4],[35.1,36.9],8)];
 // Short spur to the row of courts (OSM 1509561219).
 roads.push(['road',[[54,38.1],[54,34],[53.7,29]],3.15,'court-parking'],
  ['walk',[[53.7,29],[53.4,23.5]],1.9,'court-access']);
 const east=road('library-to-east')[1];
 // At Gate 5 the pedestrian shelter reaches the inside corner of the bend.
 const corner=[192,-127];
 east.splice(49,10,...curve(east[48],[182,-133],[188,-132],corner,5),
  ...curve(corner,[194,-124],[194,-118],[194,-112],5));
 const path=road('qr-north')[1];
 path[path.length-1]=[222,-136.34];
 // The inside footway follows the road south. Join the hostel corridor
 // behind the first wing, clear of the west facade (OSM 565596677).
 const corridor=road('hostel-to-court')[1];
 roads.push(['walk',[[187.5,-123.5],corner,[196.6,-127]],2.3,'hostel-threshold'],
  ['walk',[[187.5,-123.5],[188.7,-119],[189.3,-112],[190,-87],[191,-83],
   [194,-79],[199,-77.4],[205.9,-77.4],[212,-77.8],[216,-77.7],corridor.at(-1)],1.95,'hostel-verge'],
  ['walk',[path.at(-1),[221.5,-129],corridor[11]],2.15,'hostel-north']);

 // Gate 4 connects the Arena drive and the east road.
 const fork=[104,60],gate4=[99.2,64.2];
 east.splice(-6,6,[111,60.3],[107,60],fork,gate4,[94.8,68.05],[90.1,70.72]);
 const arena=roads.find(r=>r[3]==='arena-east'&&r[0]==='road'&&r[1].at(-1)[0]>90)[1];
 arena.splice(-11,11,...curve(arena.at(-12),[75,35],[87,41],fork,11));
 // Parking throat opens into the aisle between the two banks of bays.
 roads.push(['road',[arena.at(-4),[97.7,48.3],[104,48.3],[125,48],[130,48],[132,53],[132,60.9]],2.5,'gate4-lot']);
 const loop=road('east-campus')[1];
 // Follow the sweeping one-way bend around SF and SG, including the second
 // parking aisle and its short cross link (OSM 871914515/6, 1095166354).
 const apex=[369,-31],south=[331,12];
 loop.splice(23,32,...curve(loop[22],[335,-65],[351,-68],eastJoin,9),
  ...curve(eastJoin,[366,-45],[369,-39],apex,6),
  ...curve(apex,[369,-10],[351,9],south,12),
  ...curve(south,[325,13],[318,14],loop[54],5));
 const spur=road('sri-rampai-edge');
 spur[1]=[loop[27],eastFork,[361,-94],[370,-107],[374,-113],eastExit];spur[2]=4.7;
 roads.push(['road',[eastEntry,[379,-109.8],[372,-100],returnFork,[369,-65],[376,-52],[379,-39],
  [378,-25],[374,-15],[369,-9],[363,-8],loop[42]],4.5,'east-parking-return'],
  ['road',[eastFork,returnFork],4.4,'east-parking-link'],
  ['road',[[374,-113],[379,-109.8]],3.8,'east-parking-turn']);
 // The gate's local Z axis is the approach direction. The crossbeam runs
 // across the entrance. Use the road tangent, never the printed label.
 function set(n,p,to,span){
  Object.assign(gates[n-1],{p,bearing:Math.atan2(to[0]-p[0],to[1]-p[1]),span});
 }
 set(4,gate4,[94.8,68.05],8.6);
 set(5,[198,-136.34],[202,-136.34],4);
 set(6,stop,[85.5,59],6.4);
 const entry=loop.at(-7);
 set(7,entry,entry.map((v,i)=>v+loop.at(-6)[i]-loop.at(-8)[i]),8.8);
}

// Round angular control chains without cutting across adjacent tight turns.
// Each fillet uses at most half of either neighbouring segment.
export function roundBends(pts,radius=5){
 const out=[pts[0]];
 for(let i=1;i<pts.length-1;i++){
  const a=pts[i-1],b=pts[i],c=pts[i+1],l=dist(a,b),r=dist(b,c);
  if(l<.1||r<.1){out.push(b);continue;}
  const reach=Math.min(radius,l*.49,r*.49);
  const start=mix(b,a,reach/l),end=mix(b,c,reach/r);
  if(dist(b,mix(start,end,.5))<.014){out.push(b);continue;}
  const n=Math.min(14,Math.ceil(reach*1.5)+2);
  out.push(start);
  for(let j=1;j<=n;j++){
   const t=j/n;out.push(mix(mix(start,b,t),mix(b,end,t),t));
  }
 }
 out.push(pts.at(-1));return out;
}
