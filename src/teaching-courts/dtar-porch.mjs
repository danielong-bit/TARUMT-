// TAR UMT west-side 2015 panorama shows a broad four-band flight set back
// behind the columns. Dimensions are fitted gameplay estimates, not a survey.
export const DTAR_LIFT=.60;
export const DTAR_PORCH={front:-20.11,lowerEnd:-17.24,upperStart:-15.92,back:-12.63,half:12.935,tread:.33,upper:.126};
export const DTAR_PLANTER={z:10.83,postOffset:1.75};
const P=DTAR_PORCH;
const zWidth=2*P.half;
export function dtarLevels(){
 const result=[{name:'porch-lower',from:P.front,to:P.lowerEnd,height:P.upper-DTAR_LIFT}];
 for(let i=0;i<4;i++)result.push({name:'porch-step-'+(i+1),from:P.lowerEnd+i*P.tread,to:P.lowerEnd+(i+1)*P.tread,height:P.upper-DTAR_LIFT+(i+1)*DTAR_LIFT/4});
 result.push({name:'porch-upper',from:P.upperStart,to:P.back,height:P.upper});
 return result;
}
export function makeDtarSteps(k){
 // Join the inside post of the existing planter guard, not the planting bed.
 const railZ=DTAR_PLANTER.z-DTAR_PLANTER.postOffset;
 const start=P.lowerEnd-.1,end=P.upperStart+.12;
 const railY=x=>P.upper-DTAR_LIFT+1.03+DTAR_LIFT*(x-start)/(end-start);
 for(const {name,from,to,height} of dtarLevels()){
  const w=to-from,x=(to+from)/2,bottom=-.69;
  k.box(x,(bottom+height)/2,0,w,height-bottom,zWidth,'#a39c92','stone');
  k.plane('U',x,height+.002,0,w,zWidth,'#d4ccbc','tile');
  if(name.startsWith('porch-step')){
   k.plane('U',from+.014,height+.005,0,.027,zWidth-.1,'#868278','stone');
   for(const s of [-1,1])k.box(x,(height+railY(x))/2,s*railZ,.045,railY(x)-height,.055,'#9faaa8','metal');
  }
  for(const z of [-8.65,-4.16,-2.11,2.11,4.16,8.65])k.plane('U',x,height+.005,z,w-.002,.22,'#b98976','tile');
 }
 for(const z of [-railZ,railZ]){
  k.beam([start,railY(start),z],[end,railY(end),z],.048,'#b5bfba','metal');
 }
}
// Slice the same soft contact texture across the stairs, without stretching a
// transparent plane above the lower landing or repeating a dark spot per step.
export function dtarPlanterContact(k,z){
 const left=-17.9,width=2.5,depth=2*(P.half-Math.abs(z)-.06);
 for(const {from,to,height} of dtarLevels()){
  const a=Math.max(from,left),b=Math.min(to,left+width);
  if(b>a)k.plane('U',(a+b)/2,height+.009,z,b-a,depth,'#ffffff','shadow','scene',1,[(a-left)/width,0,(b-left)/width,1]);
 }
}
// Only the porch's Aftermath leaves need tread fitting. Keep the generator,
// seed, and vertex shape shared with the rest of the hall.
export function dtarLeafKit(k){
 const levels=dtarLevels();
 return {lite:k.lite,rand:k.rand,face(points,...style){
  const xs=points.map(p=>p[0]),lo=Math.min(...xs),hi=Math.max(...xs),mid=(lo+hi)/2;
  const level=levels.find(r=>mid>=r.from&&mid<=r.to);
  const dx=Math.max(level.from+.035-lo,Math.min(0,level.to-.02-hi));
  k.face(points.map(([x,y,z])=>[x+dx,y+level.height,z]),...style);
 }};
}
// Outside photos do not document the side exits. These compact game
// connections preserve the original circulation without a drop at the door.
const sideRows=[
 {name:'threshold',from:12.73,to:13.45,height:.135},
 ...Array.from({length:5},(_,i)=>({name:'step-'+(i+1),from:13.45+.31*i,to:13.45+.31*(i+1),height:.135-.125*(i+1)}))
];
export function makeDtarSideApron(k,s){
 for(const {from,to,height} of sideRows){
  const z=s*(from+to)/2,bottom=-.70;
  k.box(8.63,(height+bottom)/2,z,3.10,height-bottom,to-from,'#b1aba0','stone');
  k.plane('U',8.63,height+.004,z,3.10,to-from,'#cac2b4','tile');
 }
}
export function dtarSupports([x,z]){
 const gradeAnchor=[x,z],rows=dtarLevels().map(({name,from,to,height})=>{
  return {id:'dtar-'+name,x:x+(from+to)/2,z,w:to-from,d:zWidth-.06,y:height+.002+DTAR_LIFT,gradeAnchor,priority:14};
 });
 rows.push({id:'dtar-hall-floor',x:x+1.05,z,w:28.02,d:25.53,y:.135+DTAR_LIFT,gradeAnchor,priority:12});
 for(const sign of [-1,1])for(const {name,from,to,height} of sideRows){
  rows.push({id:'dtar-exit-'+(sign>0?'south':'north')+'-'+name,x:x+8.63,z:z+sign*(from+to)/2,
   w:3.1,d:to-from,y:height+.004+DTAR_LIFT,gradeAnchor,priority:14});
 }
 // The porch, hall and side steps sit directly on their base. Without this
 // mask a sideways approach could continue on terrain beneath the tall treads.
 return rows.map(s=>({...s,replacesGround:true}));
}
