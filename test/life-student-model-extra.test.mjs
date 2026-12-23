import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {transferCompatibleWalk} from '../src/life-student-model.mjs';
const names=['rootground','roothips','legleftthigh','legleftknee','legleftankle','legrightthigh','legrightknee','legrightankle','spineupper','armleftelbow','armrightelbow'];
function rig(rot=0){
 const root=new T.Group(),bones=new Map();
 for(const n of names){const b=new T.Bone();b.name=n;b.rotation.z=rot;root.add(b);bones.set(n,b);}
 return {root,bones};
}
test('compatible motion transfers rotation without changing target bone lengths',()=>{
 const a=rig(0),b=rig(.3),q0=new T.Quaternion(),q1=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),.25);
 const walk=new T.AnimationClip('Walk',1,names.map(n=>new T.QuaternionKeyframeTrack(n+'.quaternion',[0,1],[...q0.toArray(),...q1.toArray()])));
 const clip=transferCompatibleWalk(T,{model:a.root,walk},b.root);
 assert.equal(clip.tracks.length,names.length);
 const v=clip.tracks[0].values;
 assert(new T.Quaternion().fromArray(v,0).angleTo(b.bones.get(names[0]).quaternion)<.001);
 assert(new T.Quaternion().fromArray(v,0).angleTo(new T.Quaternion().fromArray(v,4))>.2);
 assert.throws(()=>transferCompatibleWalk(T,{model:a.root,walk},new T.Group()),/matching Walk rig/);
});
