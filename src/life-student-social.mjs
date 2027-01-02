// Local interactions only. Broad-phase comes from the existing rendered student pool;
// the short visibility probe uses the game's indexed solids, including wall height.
export const TALK_RANGE=2.55, TALK_LEAVE=3.3, BUMP_RANGE=.73;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const delta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const planar=(a,p)=>Math.hypot(a.x-p.x,a.z-p.z);
export function visibleToPlayer(actor,p,eyeY,open){
 const d=planar(actor,p),endY=actor.y+(actor.role==='eat'?.99:1.39);
 if(Math.abs(actor.y-p.y)>.93)return false;
 // Diners sit inside the collision proxy for their own furniture. Check the aisle
 // to the visible near side of the chair rather than its occupied centre.
 const endF=actor.role==='eat'?clamp((d-.48)/Math.max(.001,d),0,1):1;
 const n=Math.max(1,Math.ceil(d*endF/.19));
 for(let i=1;i<=n;i++){
  const f=i/n*endF;
  if(!open(p.x+(actor.x-p.x)*f,eyeY+(endY-eyeY)*f,p.z+(actor.z-p.z)*f,.055))return false;
 }
 return true;
}
// A short glance on approach. Stagger repeat glances, cap neck travel and
// recheck walls at a lower frequency than the head animation.
export function glance(slot,id,dt,actor,player,eyeY,open,yaw,enabled){
 const dx=player.x-actor.x,dz=player.z-actor.z;
 const angle=delta(yaw,Math.atan2(dx,dz));
 const near=enabled&&dx*dx+dz*dz<30&&Math.abs(angle)<1.65&&Math.abs(actor.y-player.y)<1;
 if(!near){slot.watch=0;slot.sightIn=0;}
 else{
  slot.watch=(slot.watch||0)+dt;
  if(!(slot.sightIn>0)){
   slot.clear=visibleToPlayer(actor,player,eyeY,open);
   slot.sightIn=.24+id%4*.045;
  }
  slot.sightIn-=dt;
 }
 const look=near&&slot.clear&&slot.watch%(5+id%4)<1.2+id%3*.35?clamp(angle,-.76,.76):0;
 const value=look+((slot.gaze||0)-look)*Math.exp(-7*dt);
 return slot.gaze=Math.abs(value)<.002?0:value;
}
export function pickTalkTarget(actors,p,view,eyeY,open,previousId=null){
 let best=null,score=-Infinity;
 for(const a of actors){
  const dx=a.x-p.x,dz=a.z-p.z,d=Math.hypot(dx,dz);
  if(d>TALK_RANGE||Math.abs(a.y-p.y)>.93)continue;
  const vlen=Math.hypot(view.x,view.z);
  if(vlen<.18)continue;
  const facing=d<.16?1:(dx*view.x+dz*view.z)/(d*vlen);
  if(facing<.63)continue;
  // Do not require aiming precisely at the face; do reject staring into the sky or floor.
  const heightAngle=Math.atan2(a.y+(a.role==='eat'?1.0:1.41)-eyeY,Math.max(d,.12));
  if(Math.abs(heightAngle-Math.atan2(view.y,vlen))>1.17)continue;
  const s=2*facing-.30*d+(a.id===previousId ? .065 : 0);
  if(s>score&&visibleToPlayer(a,p,eyeY,open)){best=a;score=s;}
 }
 return best;
}
// True only when the player's own movement carries them *towards* an NPC's body.
// Segment distance keeps a fast frame from tunnelling; teleports are not bumps.
export function playerBumped(a,p,opts={}){
 if(!opts.walking||Math.abs(a.y-p.y)>.73)return false;
 const dx=opts.dx||0,dz=opts.dz||0,step=Math.hypot(dx,dz);
 if(step<.001||step>.95)return false;
 const rx=a.x-(p.x-dx),rz=a.z-(p.z-dz),along=(rx*dx+rz*dz)/step;
 if(along<=.045||along/Math.max(.001,Math.hypot(rx,rz))<.28)return false;
 const f=clamp(along/step,0,1);
 return Math.hypot(rx-dx*f,rz-dz*f)<BUMP_RANGE;
}
const lines={eat:'Careful! You nearly bumped my tray.',read:'Oh, sorry, I was reading. You go first.',wait:'Sorry! Go ahead.',talk:'Ah, sorry. We’re not in your way, are we?',walk:'Whoa, careful! Go ahead.'};
export function makeStudentSocial(){
 let target=null,active=null,last=null,pending=null,serial=0,clock=0,globalNext=0;
 const contacts=new Map();
 function reset(){target=null;active=null;pending=null;contacts.clear();}
 function tick(t,actors,p,view,eyeY,open,opts={}){
  clock=t;
  if(opts.interactionAllowed===false){reset();return;}
  if(active!==null){
   const a=actors.find(v=>v.id===active);
   if(!a||planar(a,p)>TALK_LEAVE||!visibleToPlayer(a,p,eyeY,open))active=null;
  }
  target=active===null?pickTalkTarget(actors,p,view,eyeY,open,target?.id):actors.find(v=>v.id===active);
  const nearMap=new Map(actors.filter(a=>planar(a,p)<4).map(a=>[a.id,a]));
  for(const [id,c] of contacts){
   const a=nearMap.get(id);
   if(!a||planar(a,p)>1.40)c.latched=false;
   if(!c.latched&&t-c.at>5&&t-(c.nodAt??-Infinity)>1)contacts.delete(id);
  }
  if(active!==null||t<globalNext)return;
  // Select a single nearest bump in a group; no chorus of overlapping subtitles.
  let hit=null,dist=Infinity;
  for(const a of nearMap.values()){
   const c=contacts.get(a.id),d=planar(a,p);
   if(c&&(c.latched||t-c.at<3.5)||d>=dist||!playerBumped(a,p,opts))continue;
   if(visibleToPlayer(a,p,eyeY,open)){dist=d;hit=a;}
  }
  if(hit){
   contacts.set(hit.id,{at:t,latched:true,nodAt:-Infinity});globalNext=t+1.5;
   const {id,role,model,location,storyId,storyAge}=hit;
   last=pending={id,role,model,location,storyId,storyAge,type:'bump',serial:++serial,text:lines[role]||lines.walk};
  }
 }
 return {tick,reset,target:()=>target,active:()=>active,
  begin(id){if(target?.id!==id||id==null)return false;active=id;return true;},
  end(){active=null;},
  note(id){if(active!==id||id==null)return false;const c=contacts.get(id)||{at:-Infinity,latched:false};c.nodAt=clock;contacts.set(id,c);return true;},
  state(id,t){const c=contacts.get(id),age=t-(c?.at??-Infinity),n=t-(c?.nodAt??-Infinity);
   return {talking:id===active,surprised:age>=0&&age<1.08,
    flinch:age>=0&&age<.54?Math.sin(Math.PI*Math.min(age/.54,1))*Math.exp(-3*age):0,
    nod:n>=0&&n<.63?Math.sin(2*Math.PI*n/.63)*Math.sin(Math.PI*n/.63):0};
  },
  getReaction:()=>last,takeReaction(){const out=pending;pending=null;return out;},count:()=>serial};
}
// All three glBs have matching native head/spine joints. Layer a small relative pose
// *after* the authored gait/meal pose; restore it before the next mixer step or pool reuse.
export function makeSocialRig(T,pivot){
 let head,spine;
 pivot.traverse(b=>{if(!b.isBone)return;const n=b.name.toLowerCase().replace(/[^a-z0-9]/g,'');
  if(n==='headnecklower')head=b;if(n==='spineupper')spine=b;
 });
 const h=new T.Quaternion(),s=new T.Quaternion();let applied=false;
 function restore(){if(!applied)return;head?.quaternion.copy(h);spine?.quaternion.copy(s);applied=false;}
 return {restore,apply(look,flinch,nod){
  if(!head&&!spine||Math.abs(look)+Math.abs(flinch)+Math.abs(nod)<.001)return;
  if(head){h.copy(head.quaternion);head.rotateY(clamp(look,-.80,.80)*.82);head.rotateX(-.14*flinch+.095*nod);}
  if(spine){s.copy(spine.quaternion);spine.rotateY(clamp(look,-.8,.8)*.17);spine.rotateX(-.09*flinch);}
  applied=true;
 }};
}
export function socialLook(from,to){return clamp(delta(from,to),-.9,.9);}

// A stance derived from the rig's own walk cycle. Opposite foot swings cancel, but
// the animated shoulders/arms stay down instead of returning to the bind T-pose.
// Sample once per model and ease to/from it only on the visible walking rig.
const poses=new WeakMap();
export function makeStandRig(T,avatar,clip,plantFeet=false){
 let pose=poses.get(clip);
 if(!pose){
  pose=[];
  for(const tr of clip.tracks){
   const j=tr.name.lastIndexOf('.'),name=tr.name.slice(0,j),prop=tr.name.slice(j+1);
   if(!['quaternion','position'].includes(prop)||!/^(root|leg|arm|spine|head)/i.test(name)||/dress|adj|twist|hair|unused/i.test(name))continue;
   // Let keyed finger rotations settle with the standing posture too; never
   // average their translations/lengths or modify an activity's grip.
   if(/finger/i.test(name)&&prop!=='quaternion')continue;
   const interp=tr.createInterpolant(),isQ=prop==='quaternion';
   const v=isQ?new T.Quaternion():new T.Vector3(),b=v.clone();
   for(let k=0;k<8;k++){
    b.fromArray(interp.evaluate(clip.duration*k/8));
    if(!k)v.copy(b);else if(isQ)v.slerp(b,1/(k+1));else v.lerp(b,1/(k+1));
   }
   pose.push({name,prop,value:v,isQ});
  }
  poses.set(clip,pose);
 }
 // Collect the first matching node once, in getObjectByName traversal order.
 // The authored stance can address several tracks on the same joint.
 const nodes=new Map();
 avatar.pivot.traverse(b=>{if(!nodes.has(b.name))nodes.set(b.name,b);});
 // Averaging bent knees from a walk leaves the pelvis low and the toes
 // pitched down. Take the primary rig's lower body before playback starts.
 const joints=pose.flatMap(k=>{
  const b=nodes.get(k.name);
  if(!b)return [];
  const value=plantFeet&&/^(root|leg)/i.test(k.name)?b[k.prop].clone():k.value;
  return [{...k,b,value,backup:b[k.prop].clone()}];
 });
 let applied=false;
 return {restore(){if(applied)for(const j of joints)j.b[j.prop].copy(j.backup);applied=false;},
  apply(w){if(w<.001)return;for(const j of joints){
   const cur=j.b[j.prop];j.backup.copy(cur);
   if(j.isQ)cur.slerp(j.value,w);else cur.lerp(j.value,w);
  }applied=true;}};
}
