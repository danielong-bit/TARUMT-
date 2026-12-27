// Layer gentle finger motion onto otherwise unanimated fingers in the supplied
// skinned student models. Work in each joint's bind-space, not a shared Euler
// axis: Yuri, Mayu and Mio use different local orientations for the same hand.
// The generated tracks are shared by every cloned avatar and sampled by its
// existing mixer (no new per-frame animator, skinning path or mesh).
const key=name=>name.toLowerCase().replace(/[^a-z0-9]/g,'');
const TAU=2*Math.PI, STEPS=16;
const FINGER_SCALE=[.52,.94,1,1.11,1.17];
const JOINT_SCALE=[.79,1,.55];
const authoredMotion=.01;

// A finger has 3 actual phalanges under its proximal root. Follow the hierarchy
// rather than suffix order: Yuri's left middle finger is labelled a -> c -> b.
function fingerChain(root,prefix){
 if(!root)return null;
 const childOf=b=>b.children.find(c=>c.isBone&&key(c.name).startsWith(prefix));
 const middle=childOf(root),tip=middle&&childOf(middle);
 return middle&&tip?[root,middle,tip]:null;
}
function varying(T,track){
 if(!track)return false;
 if(track.getValueSize()!==4||track.values.length<4||!track.values.every(Number.isFinite))return true;
 const start=new T.Quaternion().fromArray(track.values).normalize(),q=new T.Quaternion();
 for(let i=4;i<track.values.length;i+=4){
  if(start.angleTo(q.fromArray(track.values,i).normalize())>authoredMotion)return true;
 }
 return false;
}

// Derive the hinge in each bone's own rest frame once. Pose samplers and
// the gait share the three real phalanges, even for irregular exporter names.
export function fingerHinges(T,model){
 const hinges=[];
 const bones=new Map();
 model.traverse(o=>{if(o.isBone)bones.set(key(o.name),o);});
 // This pass reads one immutable bind pose. Refresh the hierarchy once,
 // including any moving parent, then sample joints without walking back
 // through every wrist, arm and spine for each finger segment.
 model.updateWorldMatrix(true,true,true);
 const pos=b=>new T.Vector3().setFromMatrixPosition(b.matrixWorld);
 const origin=new T.Vector3(),scale=new T.Vector3();
 const v=new T.Vector3(),axis=new T.Vector3(),inverse=new T.Quaternion();
 for(const [side,sign] of [['left',1],['right',-1]]){
  const wrist=bones.get('arm'+side+'wrist');
  const chains=Array.from({length:5},(_,i)=>{
   const p='arm'+side+'finger'+(i+1);
   return fingerChain(bones.get(p+'a'),p);
  });
  const index=chains[1]?.[0],middle=chains[2]?.[0],pinky=chains[4]?.[0];
  if(!wrist||!index||!middle||!pinky)continue;
  const forward=pos(middle).sub(pos(wrist)),across=pos(index).sub(pos(pinky));
  if(forward.lengthSq()<1e-8||across.lengthSq()<1e-8)continue;
  // Thumb side to little-finger side determines a mirrored palm-facing normal.
  // In the shipped rigs it points inwards/downwards with the arms relaxed.
  const normal=forward.normalize().cross(across.normalize()).multiplyScalar(sign);
  if(normal.lengthSq()<1e-4)continue;
  normal.normalize();
  for(const [digit,chain] of chains.entries()){
   if(!chain)continue;
   for(const [joint,bone] of chain.entries()){
    // Bend the next segment towards the palm around a perpendicular hinge.
    // The distal segment has no end bone in these assets; its parent→tip
    // direction supplies the anatomical tangent instead.
    if(joint<2)v.subVectors(pos(chain[joint+1]),pos(bone));
    else v.subVectors(pos(bone),pos(chain[joint-1]));
    if(v.lengthSq()<1e-8)continue;
    axis.copy(v.normalize()).cross(normal);
    if(axis.lengthSq()<1e-4)continue;
    bone.matrixWorld.decompose(origin,inverse,scale);
    axis.normalize().applyQuaternion(inverse.invert());
    const factor=FINGER_SCALE[digit]*JOINT_SCALE[joint];
    hinges.push({bone,axis:axis.clone(),factor,digit,joint,side,sign});
   }
  }
 }
 return hinges;
}

// Returns a new clip only when real bones need motion. The original clip,
// authored gait/wrist keys and rest transform remain untouched. Existing
// genuinely animated finger tracks (e.g. a future motion-captured asset) win.
export function withRelaxedWalkFingers(T,model,clip){
 if(!Number.isFinite(clip.duration)||clip.duration<=0)return clip;
 const existing=new Map(clip.tracks.map(tr=>[tr.name,tr])), replacements=new Map();
 const times=Float32Array.from({length:STEPS+1},(_,i)=>clip.duration*i/STEPS);
 const rest=new T.Quaternion(),delta=new T.Quaternion(),value=new T.Quaternion();
 for(const {bone,axis,factor,digit,joint,sign} of fingerHinges(T,model)){
  const name=bone.name+'.quaternion',old=existing.get(name);
  if(varying(T,old))continue;
  const interp=old?.createInterpolant(),values=new Float32Array(times.length*4);
  for(let i=0;i<times.length;i++){
   const phase=TAU*(i===STEPS?0:i/STEPS)+(sign===1?0:Math.PI)-digit*.23-joint*.12;
   // Existing static tracks already have a sculpted hand pose; preserve it
   // and add just a mild flex/release. Unkeyed fingers get a small additional
   // relaxed curl. Neither reaches a closed fist or overstretched joint.
   const curl=factor*((old ? .04 : .14)+.10*Math.sin(phase)+.018*Math.sin(2*phase+.35));
   if(interp)rest.fromArray(interp.evaluate(times[i])).normalize();else rest.copy(bone.quaternion);
   delta.setFromAxisAngle(axis,curl);
   value.copy(rest).multiply(delta).normalize().toArray(values,i*4);
  }
  replacements.set(name,new T.QuaternionKeyframeTrack(name,times,values));
 }
 if(!replacements.size)return clip;
 const tracks=clip.tracks.map(t=>{const next=replacements.get(t.name);if(next)replacements.delete(t.name);return next??t;});
 tracks.push(...replacements.values());
 return new T.AnimationClip(clip.name,clip.duration,tracks,clip.blendMode);
}
