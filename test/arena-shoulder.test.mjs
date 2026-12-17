import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createRoadIndex} from '../src/campus-packs/campus-road-math.mjs';
import {createSurfaces} from '../src/campus-packs/campus-road-surfaces.mjs';
import {publicGateWalkPoint,publicGateWalk} from '../src/gate-bus-stop.mjs';

test('Arena shoulder: no exposed ground between the KL162 walk and the public lane',()=>{
 const index=createRoadIndex({recurve:true}),q=index.byId.get('malinja-bend');
 const triangles=[],pt=([x,z])=>new T.Vector3(x,0,z);
 createSurfaces({graded:true,lite:true,face(){},line(){},rect(){},top(points,y){
  if(y<.10||!points.some(([x,z])=>x>18&&x<40&&z>36&&z<52))return;
  const p=points.map(pt);
  for(let i=1;i<p.length-1;i++)triangles.push(new T.Triangle(p[0],p[i],p[i+1]));
 }},index);
 const covered=p=>triangles.some(face=>face.containsPoint(p));
 for(let i=0;i<115;i++){
   const t=.69+i*.1;
   const edge=pt(q.at(t,q.half)),inner=pt(publicGateWalkPoint(q,t,-publicGateWalk.half));
   for(const f of [.08,.36,.70,.94])assert(covered(edge.clone().lerp(inner,f)),'shoulder '+[t,f]);
   assert(!covered(pt(q.at(t,q.half-.22))),'raised edge on road '+t);
 }
});
