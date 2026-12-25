import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {trafficPlayerOpen,trafficClearance} from '../src/traffic-player-contact.mjs';
import {traffic,trafficRoutes} from '../src/traffic.mjs';
import {campusPlan} from '../src/overview/plan.mjs';
const body={x:10,z:20,dx:0,dz:1,halfW:1,halfL:2,minY:0,maxY:1.8};
test('oriented live car body excludes side/far-corner overlap, not other floors; overlap can escape only outward',()=>{
 const c=(x,y,z,from)=>trafficPlayerOpen([body],x,y,z,1.76,from);
 assert(c(11.32,0,20));assert(!c(11.28,0,20));assert(!c(10,0,21));assert(c(11.3,0,22.3));
 assert(c(10,2,20));assert(c(10,-2,20));
 assert(c(10.5,0,20,{x:10.4,y:0,z:20}));assert(!c(10.3,0,20,{x:10.4,y:0,z:20}));
 assert.equal(trafficClearance({...body,dx:1,dz:0},10,21.32),trafficClearance(body,11.32,20));
});
test('rendered moving car guard follows actual populated instances and clears when disabled',()=>{
 const roads=campusPlan({walking:true}).roads,{line,spacing}=trafficRoutes(roads,false)[0],first=line.length*.26/Math.floor(line.length/(spacing*1.38));
 const scene=new T.Scene(),update=traffic(T,scene,roads,()=>0,false,true),player={...line.at(first+5),y:0};
 update(0,player,true);const mesh=scene.children.find(m=>m.count>0),matrix=new T.Matrix4();mesh.getMatrixAt(0,matrix);const m=matrix.elements,x=m[12],z=m[14];
 assert(!update.walkOpen(x,0,z,1.76));assert(update.walkOpen(x,3,z,1.76));update(.04,player,false);assert(update.walkOpen(x,0,z,1.76));assert(scene.children.every(o=>!o.visible));
});

test('newly occupied next-frame car footprint retains previous rendered pose rather than moving through player',()=>{
 const roads=campusPlan({walking:true}).roads,{line,spacing,speed}=trafficRoutes(roads,false)[0],first=line.length*.26/Math.floor(line.length/(spacing*1.38));
 const scene=new T.Scene(),update=traffic(T,scene,roads,()=>0,false,true),initial=line.at(first),far={x:initial.x+30,z:initial.z+30,y:0};
 update(0,far);update(.12,far);
 const mesh=scene.children[0],matrix=new T.Matrix4();assert(mesh.count>0);mesh.getMatrixAt(0,matrix);
 const m=matrix.elements,box=mesh.geometry.boundingBox,w=Math.max(Math.abs(box.min.x),Math.abs(box.max.x))+.001,l=Math.max(Math.abs(box.min.z),Math.abs(box.max.z))+.001;
 const a={x:m[12],z:m[14],dx:m[8],dz:m[10],halfW:w,halfL:l};
 const next={...line.at(first+speed*.12),halfW:w,halfL:l};
 const player={x:a.x+a.dx*(l+.65),z:a.z+a.dz*(l+.65),y:0};
 assert(trafficClearance(a,player.x,player.z)>0);
 assert(trafficClearance(next,player.x,player.z)<0,'would enter next frame footprint without the new hold');
 update(.24,player);
 mesh.getMatrixAt(0,matrix);assert(Math.hypot(matrix.elements[12]-a.x,matrix.elements[14]-a.z)<.002,'car stayed at previously rendered pose');
});
