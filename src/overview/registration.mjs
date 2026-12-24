// Image coordinates are east/right, south/down. The game uses a compressed
// campus grid. Keep one similarity transform so local errors stay visible.
// At z17, Arena (68,114), DTAR (150,80) and pool (178,-22) are approximate
// pixel centres relative to the NW corner of tile 102574,64364.
export const imagery={x:68,y:114,east:0,north:0,angle:-2.5,unit:.65,scale:100};

export function register(fit){
 const radians=fit.angle*Math.PI/180;
 const a=Math.cos(radians)*fit.unit*fit.scale/100;
 const b=Math.sin(radians)*fit.unit*fit.scale/100;
 return (x,y)=>[fit.east+a*(x-fit.x)-b*(y-fit.y),-fit.north+b*(x-fit.x)+a*(y-fit.y)];
}

// The orthographic camera is perpendicular to the horizontal campus plane.
// Use long baselines to minimise rounding when zoomed out.
export function screenMatrix(project,fit){
 const world=register(fit),[e,f]=project(...world(0,0));
 const [u,v]=project(...world(256,0)),[s,t]=project(...world(0,256));
 return [(u-e)/256,(v-f)/256,(s-e)/256,(t-f)/256,e,f];
}

export function visibleTiles([a,b,c,d,e,f],width,height){
 const det=a*d-b*c;
 if(!Number.isFinite(det)||det<=0)return [];
 const density=Math.hypot(a,b);
 const level=density>3.2?2:density>1.55?1:0;
 const factor=2**level,size=256/factor;
 const cols=[],rows=[];
 for(const x of [-e,width-e])for(const y of [-f,height-f]){
  cols.push(Math.floor((d*x-c*y)/det/size));
  rows.push(Math.floor((a*y-b*x)/det/size));
 }
 // Bound requests to the KL campus and its immediate surroundings.
 const tiles=[];
 const right=Math.min(4*factor-1,Math.max(...cols)),bottom=Math.min(2*factor-1,Math.max(...rows));
 for(let row=Math.max(-2*factor,Math.min(...rows));row<=bottom;row++){
  for(let col=Math.max(-2*factor,Math.min(...cols));col<=right;col++){
   const x=col*size,y=row*size;
   const cx=a*(x+size/2)+c*(y+size/2)+e,cy=b*(x+size/2)+d*(y+size/2)+f;
   const dx=(Math.abs(a)+Math.abs(c))*size/2,dy=(Math.abs(b)+Math.abs(d))*size/2;
   if(cx+dx<0||cy+dy<0||cx-dx>width||cy-dy>height)continue;
   const key=[17+level,64364*factor+row,102574*factor+col].join('/');
   tiles.push({x,y,size,key,distance:Math.hypot(cx-width/2,cy-height/2)});
  }
 }
 return tiles.sort((a,b)=>a.distance-b.distance).slice(0,64);
}
