// The photographs show a level tiled floor and two broad steps to gravel.
// Widths, tread depths and rise are gameplay fits, not surveyed measurements.
// All of the threshold lies inside the existing flat site pad. The footing
// never adjusts the DEM used for the tree, roads, foreground slope or B.
export const RIMBA_TILE=Object.freeze({
 left:-119.11,right:-106.76,top:3.62,bottom:17.65,level:.091,
 lift:.22,lip:.68,tread:.35,first:.13,second:.12,gravel:.66,edge:.29
});
const {left:L,right:R,top:N,bottom:S,level,lift,lip,tread,first,second,gravel,edge}=RIMBA_TILE;
const hi=level+lift,mid=hi-first,lo=mid-second,step=S+tread,finish=step+gravel;

// Same ground ID for the plaza, map landing and lower walk. Give the
// intermediate step its own ID for the vertical mover's step-up rule.
export function rimbaFooting(x,z,y){
 if(x<L-lip||x>R+lip||z<N-lip||z>finish+edge)return y;
 const side=Math.max(0,L-x,x-R);
 if(z<S)return y+hi*(1-Math.max(side,N-z)/lip);
 const h=z<step?mid:z<=finish?lo:lo*(1-(z-finish)/edge);
 return y+h*(1-side/lip);
}

export function rimbaApron(k){
 const {a}=k;
 const rim=(d,h)=>[[L-d,h-lift,S],[L-d,h-lift,N-d],[R+d,h-lift,N-d],[R+d,h-lift,S]];
 const inner=rim(0,hi),outer=rim(lip,0),base=rim(lip,-.12);
 const panel=(q,c)=>k.surface('wall',q,c,[0,0,12,1]);
 for(let i=0;i<3;i++){
  const j=i+1;
  panel([inner[i],inner[j],outer[j],outer[i]],0xada79c);
  panel([outer[i],outer[j],base[j],base[i]],0x78746a);
 }
 const xs=[L-lip,L,R,R+lip];
 function strip(za,ha,zb,hb,tint){
  for(let i=0;i<3;i++){
   const v=(j,z,h)=>[xs[j],(j===0||j===3?0:h)-lift,z];
   const q=[v(i,zb,hb),v(i+1,zb,hb),v(i+1,za,ha),v(i,za,ha)];
   if(i>0&&i<2||za!==zb)panel(q,tint);
   else k.surface('wall',i===0?[q[0],q[1],q[2]]:[q[0],q[1],q[3]],tint);
  }
 }
 strip(S,hi,S,mid,0x535456);
 strip(S,mid,step,mid,0x898a86);
 strip(step,mid,step,lo,0x4c4e50);
 strip(step,lo,finish,lo,0xc9bda4);
 strip(finish,lo,finish+edge,0,0xb4ab96);
 // Keep the lawn’s two low steps separate from the full seating flights.
 const x=(L+R)/2,z=S+tread/2;
 for(const [id,c,w,y,slopeX] of [
  ['middle',x,R-L,mid,0],['west',L-lip/2,lip,mid/2,mid/lip],['east',R+lip/2,lip,mid/2,-mid/lip]
 ])a.support?.({id:'rimba-tread-'+id,x:c,z,w,d:tread,y,slopeX,stair:true,priority:4});
 // Two quiet edge lines, measured in relation to the fitted tile slab.
 for(const [z0,h]of [[S,hi],[step,mid]])k.top(x,z0-.023,R-L-.012,.041,0xc5bca5,h-lift+.003);
 // Pale irregular chips in the gravel, not a projected photo.
 let seed=419313;
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 for(let j=0;j<(k.lite?130:370);j++){
  const x=L+.04+random()*(R-L-.08),z=step+.04+random()*(gravel-.08),r=.009+random()*.018,y=lo-lift+.002;
  k.surface('wall',[[x-r,y,z+r],[x+r,y+.001,z],[x-r*.25,y,z-r]],random()>.47?0xe7dbc4:0x908772);
 }
}
