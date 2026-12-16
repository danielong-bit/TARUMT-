/**
 * SA front porch: the side walk, the broad short flight, the diagonal west
 * shoulder and the unobstructed return are game-space fits. No interior or
 * upper-floor access claim. The SE landing stays closed unless its studio floor is installed.
 */
export const SA_LIFT=.48;
export const SA_YAW=-.144, SE_YAW=.151;
const SA_TOP=SA_LIFT+.096;
const rail='#87989b',stone='#d7cfc0',sill='#b9b6aa',pale='#e7e2d6',metal='#59666a';
const mid=(x,y)=>(x+y)*.5;
export const SA_WALKS=Object.freeze([
 ['main',[[0,13],[0,9],[0,6.2],[0,0],[0,-9.5]]],
 ['ramp',[[-2.88,12.38],[-2.88,6.31],[0,6.31],[0,-9.5]]],
 ['west',[[-13.32,11.68],[-10.97,7.05],[-3.22,7.05],[-2.64,6.35],[0,6.35],[0,-9.5]]]
]);

function localFloor(a,b,code,yaw) {
 const gradeAnchor=b.point(0,0),yawKnown=Number.isFinite(yaw);
 if(!yawKnown)throw new Error('Invalid East Campus bearing');
 function add(id,u,v,w,d,y,opts={}){
  const [x,z]=b.point(u,v);
  const {riseU=0,riseV=0,angle=0,priority=17,stair=false}=opts;
  const ax=yaw+angle;
  a.support({id:code+'-'+id,x,z,w,d,y,yaw:ax,gradeAnchor,priority,stair,
    slopeX:riseU*Math.cos(ax)+riseV*Math.sin(ax),
    slopeZ:-riseU*Math.sin(ax)+riseV*Math.cos(ax)});
 }
 const block=(u,v,w,d,angle=0,minY=-.1,maxY=1.6)=>{
  const [x,z]=b.point(u,v);a.block(x,z,w,d,yaw+angle,{minY,maxY,gradeAnchor});
 };
 // Build a sloped, rotated strip using its *top* centre. The displaced centre
 // compensates thickness; its upper face then coincides with the support.
 function track(A,B,width,depth,ink,raise=0) {
  const [x,y,z]=A,du=B[0]-x,dy=B[1]-y,dv=B[2]-z;
  const yaw=Math.atan2(du,dv),len=Math.hypot(du,dv);
  const angle=-Math.atan2(dy,len),shift=-Math.sin(angle)*depth*.5;
  b.put(x+du*.5+Math.sin(yaw)*shift,y+dy*.5+raise-Math.cos(angle)*depth*.5,
   z+dv*.5+Math.cos(yaw)*shift,width,depth,Math.hypot(len,dy),ink,yaw,angle);
 }
 function guard(A,B,density=1.42,ht=.884) {
  const [x,y,z]=A,dx=B[0]-x,dy=B[1]-y,dz=B[2]-z;
  const n=Math.ceil(Math.hypot(dx,dz)/density);
  const p=(f,h)=>[x+f*dx,y+f*dy+h,z+f*dz];
  for(let j=0;j<=n;j++)b.beam(p(j/n,-.052),p(j/n,ht),.046,metal);
  for(const h of [.29,.57,ht])b.beam(p(0,h),p(1,h),h===ht?.052:.034,rail);
  block(x+dx*.5,z+dz*.5,.068,Math.hypot(dx,dz),Math.atan2(dx,dz),Math.min(y,B[1])-.125,Math.max(y,B[1])+ht);
 }
 function bridge(id,A,B,w,{hand=true,curb=true,ink=stone,priority=17}={}){
  const [x,y,z]=A,du=B[0]-x,dy=B[1]-y,dv=B[2]-z;
  const len=Math.hypot(du,dv),angle=Math.atan2(du,dv),across=[dv/len,-du/len];
  const p=(t,u)=>[x+du*t+across[0]*u,y+dy*t,z+dv*t+across[1]*u];
  add(id,x+du*.5,z+dv*.5,w,len,mid(y,B[1]),{riseV:dy/len,angle,priority});
  track(A,B,w,.156,ink);
  for(const side of [-1,1]){
   const gap=side*(w*.5-.048),a0=p(0,gap),a1=p(1,gap);
   if(hand)guard(a0,a1);
   if(curb)track(a0,a1,.094,.16,sill,.061);
  }
  const div=Math.ceil(len/.56);
  for(let j=1;j<div;j++){
   const k=j/div,[u,h,v]=p(k,0);
   b.put(u,h+.002,v,w-.221,.004,.012,'#a6a397',angle);
  }
 }
 return {add,block,track,guard,bridge};
}
export function facultyLanding(b,a){
 const {add,block,bridge,guard}=localFloor(a,b,'east-sa',SA_YAW),h=SA_TOP;
 // There is NO second walkable passage below this podium: the two wings
 // remain closed and the guards protect the dropped edges.
 b.put(0,.233,0,27.166,.569,11.03,sill);
 add('passage',0,0,4.48,11.2,h);
 // Also cover the tiny projecting corners, beyond the walls' round collision
 // radius. The exterior landing and rear ramp pass over this lower solid.
 block(0,0,27.22,11.17,0,-.1,h-.093);
 // Rear tie-in to the shaded junction is an interpretation, not a second
 // photographically established public stair. Use a smooth return, not steps.
 bridge('court-return',[0,h,-5.55],[0,.072,-8.72],3.56,{hand:false,curb:true});
 for(const d of [-1,1])guard([d*1.731,h,-5.57],[d*1.731,.072,-8.55],1.08);
 b.put(-.09,h-.101,6.26,7.803,.202,1.52,stone);
 add('porch',-.09,6.26,7.803,1.52,h);
 // A player coming in from the lawn cannot stand inside the raised plinth.
 // The low blocker stops short of the stair and only applies below the deck.
 block(-.09,6.21,7.724,1.421,0,-.1,h-.16);
 guard([3.736,h,5.588],[3.736,h,7.02],1.46);
 // The long level walk is separate from the sloping west shoulder.
 const x0=-12.16,x1=-2.04;
 b.put(mid(x0,x1),h-.092,7.0,x1-x0,.181,1.962,stone);
 add('walk',mid(x0,x1),7.0,x1-x0,1.962,h,{priority:16});
 guard([x0,h,6.065],[-4.66,h,6.065]);
 guard([-9.95,h,7.959],[-3.76,h,7.959],1.03);
 guard([x0,h,6.065],[x0,h,7.806],1);
 // Project the two small elevated paths onto the existing SA footprint. OSM
 // supplies their topology only. Their widths, rail spacing and rise are fits.
 bridge('west-link',[-10.96,h,7.731],[-13.14,.087,11.36],1.761,{priority:15});
 bridge('apron-ramp',[-2.88,h,7.958],[-2.88,.077,11.805],1.631,{priority:15});
 // Let each toe meet the existing east-sa footpath. The concrete is tucked
 // below that path's surface and above turf; no extra floor ID or barrier.
 // These short paving extents are fitted to the game, not surveyed dimensions.
 const tie=(u,v,x,z,w,y)=>{
  const len=Math.hypot(x-u,z-v),angle=Math.atan2(x-u,z-v);
  b.put(mid(x,u),y-.047,mid(z,v),w,.094,len,'#b5ae9f',angle);
  for(let j=1,n=Math.ceil(len/1.51);j<n;j++){
   const t=j/n;
   b.put(u+(x-u)*t,y+.001,z+(z-v)*t,w-.02,.002,.014,'#8e8b81',angle);
  }
 };
 tie(0,8.575,0,13.726,3.859,.045);
 tie(-2.88,11.765,-2.88,14.085,1.981,.04);
 tie(-13.108,11.305,-15.489,15.257,1.92,.043);
 // Centre of the old map arrival (u=0, v=9) deliberately remains bare
 // ground. Its first step forward and backward must not change the return ID.
 const depth=.317,n=5,inner=7.02,outer=inner+depth*n,w=3.824;
 for(let i=0;i<n;i++){
  const y=h*(i+1)/(n+1),z=outer-(i+.5)*depth;
  b.put(0,y*.5-.032,z,w,y+.064,depth-.00075,stone);
  b.put(0,y-.022,z+depth*.5-.016,w-.031,.042,.033,'#9e9682');
  for(const off of [.051,.082])b.put(0,y+.00152,z+depth*.5-off,w-.12,.003,.013,metal);
  add('riser-'+(i+1),0,z,w,depth,y,{priority:18,stair:true});
 }
 for(const side of [-1,1]){
  const x=side*(w*.5-.04);
  guard([x,h,inner],[x,.071,outer],1.13);
  if(side>0)guard([x,h,inner],[3.736,h,inner]);
 }
 // Projecting canopy piers must still meet the lower asphalt.
 for(const x of [-4.105,4.855])for(const z of [5.823,9.13])
   b.put(x,.277,z,.489,.698,.587,'#aba794');
 // A shallow planted plinth behind the guarded side link. Deliberately keep
 // the two ramps out of this collider, including the angled lower shoulder.
 b.put(-7.783,.201,6.368,8.031,.52,1.627,'#747f53');
 block(-7.783,6.368,8.031,1.627,0,-.02,h-.045);
 for(let j=0;j<9;j++)b.put(-12.31+j*1.02,.082,8.151,1.012,.162,.139,j%2?'#d9d7c5':'#3f4645');
 // A low backing seals the otherwise exposed underside, never the routes.
 b.put(-.09,.218,6.224,7.759,.464,1.461,sill);
}
export const SE_WALK=Object.freeze([[9.58,6.43],[8.76,6.43],[3.46,6.43],[1.15,6.43],[-1.47,6.43]]);
export function galleryLanding(b,a,studios=false){
 const {add,guard,block}=localFloor(a,b,'east-se',SE_YAW);
 const bottom=8.39,end=3.46,n=19,d=(bottom-end)/n,base=.064,top=3.715;
 const z=6.43,w=1.459;
 // The same slope, tread count and frontage retained from the SE photograph
 // interpretation. Only cut the guard when there is a real upper slab.
 b.put(0.623,top-.1255,6.24,5.736,.248,2.163,pale);
 add('landing',.623,6.24,5.674,2.163,top,{priority:21});
 block(.451,6.24,5.33,2.163,0,top-.248,top-.001);
 guard([-2.194,top,7.248],[3.397,top,7.248],1.18,1.014);
 guard([-2.194,top,7.248],[-2.194,top,5.278],1,1.014);
 if(studios){
  guard([-2.194,top,5.278],[-.75,top,5.278],1.18,1.014);
  guard([1.15,top,5.278],[3.397,top,5.278],1.18,1.014);
 }else guard([-2.194,top,5.278],[3.397,top,5.278],1.18,1.014);
 guard([3.397,top,5.278],[3.397,top,5.699],1.18,1.014);
 // This low pad borders the curved bank: the centre is almost flush, but
 // the downhill corner needs a deeper toe to reach the sloping grass.
 b.put(bottom+.42,base-.265,z,1.02,.53,w+.21,sill);
 add('foot',bottom+.42,z,1.02,w+.21,base);
 block(bottom+.384,z+.752,.824,.13,0,-.488,base-.012);
 for(let j=0;j<n;j++){
  const x=bottom-(j+.5)*d,y=base+(top-base)*(j+1)/n;
  b.put(x,y*.5-.039,z,d-.0004,y+.078,w-.027,sill);
  b.put(x,y-.021,z,d,.042,w,pale);
  b.put(x+d*.5-.031,y+.0016,z,.025,.0032,w-.04,metal);
  add('tread-'+(j+1),x,z,d,w,y,{priority:22,stair:true});
 }
 for(const side of [-1,1]){
  const v=z+side*(w*.5-.051);
  guard([bottom,base,v],[end,top,v],.99,1.059);
  // Seal both cheeks under the rails. The narrow ground landing is not
  // hollow and a player approaching obliquely cannot occupy it from below.
  block((bottom+end)/2,v,bottom-end,.093,0,-.15,top+1.05);
 }
 // Leave the upper podium overhead clear through the central SE breezeway.
 // Inset the solid by more than body radius at the bottom to prevent a lip.
 block(mid(end,bottom-.33),z,bottom-end-.33,w-.023,0,-.184,base+.032);
}
