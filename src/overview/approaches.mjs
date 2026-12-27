const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const curve=(a,b,c,d,n)=>Array.from({length:n},(_,i)=>{const t=(i+1)/n;return mix(mix(mix(a,b,t),mix(b,c,t),t),mix(mix(b,c,t),mix(c,d,t),t),t);});
export const eastExit=[377,-118],eastEntry=[382,-114],isEastRamp=id=>id===608825823||id===1095166353;
const eastFork=[351,-79],returnFork=[363,-75],eastJoin=[361,-52];

export function fitApproaches(roads,gates){
 const road=id=>roads.find(r=>r[3]===id);
 road('melati-return')[1].splice(0,5,[-247.17,-51.35],[-243.8,-47.5],[-240.1,-44.5],[-236.2,-42.6],[-233,-40.7]);
 const stop=[85.5,54],bend=[75,46.5],west=[52,38],corner=[192,-127],fork=[104,60],gate4=[99.2,64.2],apex=[369,-31],south=[331,12];
 road('gate6-dropoff')[1]=[[83,62.3],...curve([83,62.3],[84,60],[85.5,56],stop,5),...curve(stop,[85.5,49.5],[79,48.4],bend,8),...curve(bend,[68,43],[60,38],west,9),...curve(west,[46,38],[39,37.4],[35.1,36.9],8)];
 const east=road('library-to-east')[1],path=road('qr-north')[1],corridor=road('hostel-to-court')[1];
 east.splice(49,10,...curve(east[48],[182,-133],[188,-132],corner,5),...curve(corner,[194,-124],[194,-118],[194,-112],5));
 path[path.length-1]=[222,-136.34];
 east.splice(-6,6,[111,60.3],[107,60],fork,gate4,[94.8,68.05],[90.1,70.72]);
 const arena=roads.find(r=>r[3]==='arena-east'&&r[0]==='road'&&r[1].at(-1)[0]>90)[1];
 arena.splice(-11,11,...curve(arena.at(-12),[75,35],[87,41],fork,11));
 const loop=road('east-campus')[1];
 loop.splice(23,32,...curve(loop[22],[335,-65],[351,-68],eastJoin,9),...curve(eastJoin,[366,-45],[369,-39],apex,6),...curve(apex,[369,-10],[351,9],south,12),...curve(south,[325,13],[318,14],loop[54],5));
 const spur=road('sri-rampai-edge');spur[1]=[loop[27],eastFork,[361,-94],[370,-107],[374,-113],eastExit];spur[2]=4.7;
 roads.push(
  ['road',[[54,38.1],[54,34],[53.7,29]],3.15,'court-parking'],['walk',[[53.7,29],[53.4,23.5]],1.9,'court-access'],
  ['walk',[[187.5,-123.5],corner,[196.6,-127]],2.3,'hostel-threshold'],
  ['walk',[[187.5,-123.5],[188.7,-119],[189.3,-112],[190,-87],[191,-83],[194,-79],[199,-77.4],[205.9,-77.4],[212,-77.8],[216,-77.7],corridor.at(-1)],1.95,'hostel-verge'],
  ['walk',[path.at(-1),[221.5,-129],corridor[11]],2.15,'hostel-north'],
  ['road',[arena.at(-4),[97.7,48.3],[104,48.3],[125,48],[130,48],[132,53],[132,60.9]],2.5,'gate4-lot'],
  ['road',[eastEntry,[379,-109.8],[372,-100],returnFork,[369,-65],[376,-52],[379,-39],[378,-25],[374,-15],[369,-9],[363,-8],loop[42]],4.5,'east-parking-return'],
  ['road',[eastFork,returnFork],4.4,'east-parking-link'],['road',[[374,-113],[379,-109.8]],3.8,'east-parking-turn']
 );
 const set=(n,p,to,span)=>Object.assign(gates[n-1],{p,bearing:Math.atan2(to[0]-p[0],to[1]-p[1]),span});
 set(4,gate4,[94.8,68.05],8.6);set(5,[198,-136.34],[202,-136.34],4);set(6,stop,[85.5,59],6.4);
 const entry=loop.at(-7);set(7,entry,entry.map((v,i)=>v+loop.at(-6)[i]-loop.at(-8)[i]),8.8);
}

export function roundBends(pts,radius=5){
 const out=[pts[0]];
 for(let i=1;i<pts.length-1;i++){
  const a=pts[i-1],b=pts[i],c=pts[i+1],l=dist(a,b),r=dist(b,c);
  if(l<.1||r<.1){out.push(b);continue;}
  const reach=Math.min(radius,l*.49,r*.49),start=mix(b,a,reach/l),end=mix(b,c,reach/r);
  if(dist(b,mix(start,end,.5))<.014){out.push(b);continue;}
  const n=Math.min(14,Math.ceil(reach*1.5)+2);out.push(start);
  for(let j=1;j<=n;j++){const t=j/n;out.push(mix(mix(start,b,t),mix(b,end,t),t));}
 }
 out.push(pts.at(-1));return out;
}
