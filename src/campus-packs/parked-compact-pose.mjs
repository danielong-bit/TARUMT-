import {CAR_SPECS, compact} from './campus-road-cars.mjs';

// The shell follows a single pitch/roll plane; the four independent tyre contacts
// settle on the actual paving, not an average terrain sample at the car centre.
export function groundedCompact(writer, api, x,z,yaw,variant,tone, surface) {
 const [W,L,,r]=CAR_SPECS[variant],axle=L*.64,track=W+.044-.1025,cs=Math.cos(yaw),sn=Math.sin(yaw);
 const world=(u,v)=>[x+cs*u+sn*v,z-sn*u+cs*v];
 const h=(u,v)=>surface(...world(u,v));
 let base=0,roll=0,pitch=0;
 for(const side of [-1,1])for(const end of [-1,1]){
  const y=h(side*track,end*axle);base+=y*.25;roll+=y*side/(4*track);pitch+=y*end/(4*axle);
 }
 const plane=(u,v)=>base+roll*u+pitch*v,bodyY=(u,v,localY)=>plane(u,v)+localY-.067;
 const suspension=[];
 for(const side of [-1,1])for(const end of [-1,1]){
  let low=Infinity;
  for(const u of [side*(W+.044),side*(W+.044-.205)])for(let i=0;i<11;i++){
   const t=2*Math.PI*i/11,v=end*axle+r*Math.cos(t),y=r+.067+r*Math.sin(t);
   if(y>r+.08)continue;
   low=Math.min(low,bodyY(u,v,y)-h(u,v));
  }
  suspension.push(-low);
 }
 const project=([u,y,v],extra=0)=>{const [X,Z]=world(u,v);return [X,bodyY(u,v,y)+extra,Z];};
 const emit=(points,color,mode,factor,offset,target=writer)=>target.face(points.map(p=>project(p,offset)),color,mode,factor);
 const face=(points,color,mode,factor)=>emit(points,color,mode,factor,0);
 const forWheel=(side,end)=>{const target=writer.forWheel?.(side,end)??writer;return {face:(points,color,mode,factor)=>emit(points,color,mode,factor,suspension[(side>0?2:0)+(end>0?1:0)],target)};};
 const corners=(u,v,du,dv,y)=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([i,j])=>[u+i*du/2,y,v+j*dv/2]);
 const box=(_,u,v,y,du,dv,dy,color,mode)=>{
  const top=corners(u,v,du,dv,y+dy*.5),bottom=corners(u,v,du,dv,y-dy*.5);
  face(top,color,mode);face([...bottom].reverse(),color,mode);
  for(let i=0;i<4;i++){const j=(i+1)%4;face([bottom[i],bottom[j],top[j],top[i]],color,mode);}
 };
 const rect=(_,u,v,du,dv,y,color)=>writer.face(corners(u,v,du,dv,y).map(([u,,v])=>{const [X,Z]=world(u,v);return [X,h(u,v)+.002,Z];}),color,0);
 compact({face,box,rect,forWheel},{},0,0,0,variant,tone);
 api?.block?.(x,z,2*W+.1,2*L+.08,yaw);
}
