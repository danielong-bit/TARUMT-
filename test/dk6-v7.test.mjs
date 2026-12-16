// V7 DK 6: direct rendered floor contact, two reversible rakes, optional map.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {installTeachingCourts,teachingMap} from '../src/teaching-courts/index.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';
import {campusGroundHeight,campusProfile,worldV7} from '../src/campus-height.mjs';
import {gradeLegacyScene} from '../src/grade-scene.mjs';
import {createGuideTravel} from '../src/guide-travel.mjs';

const [X,Z]=teachingMap(254.41,445.25),base=campusProfile(X,Z);
const eq=(a,b,tol=1e-5)=>Math.abs(a-b)<tol;
const local=([x,z])=>[X+x,Z+z];

function join(lite,dk6=true,highRelief=true){
  const colliders=[],decks=[],group=()=>new T.Group();
  const api={lite,highRelief,dk6,d108:true,scene:group(),present:group(),after:group(),
    block(x,z,w,d,yaw=0,opts={}){colliders.push({x,z,w,d,yaw,...opts});},
    support(s){decks.push(s);}
  };
  const data=installTeachingCourts(T,api);
  const grade=b=>campusProfile(...(b.gradeAnchor??[b.x,b.z]));
  const surfaces=decks.map(s=>({...s,y:s.y+grade(s)}));
  const field=createSupportField({surfaces,ground:campusGroundHeight});
  const mover=createVerticalMover({field,world:worldV7,colliders:colliders.map(b=>b.minY===undefined?b:
    {...b,minY:b.minY+grade(b),maxY:b.maxY+grade(b)})});
  const roots=[api.scene,api.present,api.after];
  gradeLegacyScene(T,{roots,grade:campusProfile,makeGround:false,lite});
  for(const g of roots)g.updateMatrixWorld(true);
  return {mover,colliders,data,surfaces:surfaces.filter(s=>s.id.startsWith('dk6-')),
    meshes:data.meshes.filter(m=>m.name.startsWith('DK 6 ·'))};
}

const full=join(false),lite=join(true);
test('DK 6 is opt-in only; the existing shell stays shut on flat builds or without its flag',()=>{
  for(const off of [join(true,false),join(true,true,false)]){
    assert.deepEqual(off.surfaces,[]);assert.deepEqual(off.meshes,[]);
    assert.ok(!off.data.zones.some(z=>z.id==='teaching-dk6'));
    assert.ok(!off.mover.open(X-1.971,base+.124,Z));
  }
  assert.deepEqual(full.surfaces,lite.surfaces);
  assert.deepEqual(full.colliders,lite.colliders);
  for(const {data,meshes,surfaces} of [full,lite]){
    const z=data.zones.find(z=>z.id==='teaching-dk6');
    assert.equal(z.status,'photo-interior');assert.match(z.displayName,/2023 interpretation/);
    assert.equal(data.zones.find(z=>z.id==='teaching-dk-rep').status,'map-only');
    assert.equal(surfaces.length,23);
    assert.equal(meshes.find(m=>m.name.endsWith('/ Molded seat shell')).count,48);
    assert.ok(meshes.length<=16);assert.ok(data.stats.panels<64);
    for(const m of meshes){
      for(const a of Object.values(m.geometry.attributes))assert.ok(a.array.every(Number.isFinite),m.name);
      if(m.isInstancedMesh)assert.ok(m.instanceMatrix.array.every(Number.isFinite));
    }
  }
});

test('correlate all 23 named contacts with graded geometry, including the lip both sides of the door',t=>{
  let shots=0;
  for(const {surfaces,meshes} of [full,lite]){
    const floor=meshes.filter(o=>o.name.endsWith('/ tile')||o.name.endsWith('/ stone'));
    for(const s of surfaces){
      for(const u of [-.38,0,.38])for(const v of [-.45,0,.45]){
        const x=s.x+u*s.w,z=s.z+v*s.d;
        const ray=new T.Raycaster(new T.Vector3(x,s.y+.04,z),new T.Vector3(0,-1,0),0,.083);
        const hit=ray.intersectObjects(floor,false);
        assert.ok(hit.some(p=>eq(p.point.y,s.y,.0011)),s.id+' at '+x+','+z);shots++;
      }
    }
  }
  t.diagnostic(shots+' deck/door casts over full and lite builds');
});

test('walk from DK 2 through the court, enter DK 6, climb one side, cross and return on the other',t=>{
  const from2=[[-157.4806,-27.1846],[-157.4806,-33.115],[-152.169,-33.115],[-152.169,Z+5.89],local([-1.971,5.89])];
  const inside=[[-1.971,5.89],[-1.971,-2.896],[3.189,-2.896],[3.189,2.896],[-1.971,2.896],[-1.971,5.89]].map(local);
  const rake=(s,reverse=false)=>Array.from({length:10},(_,i)=>'dk6-'+s+'-'+(reverse?10-i:i+1));
  const loop=['ground','dk6-sill','dk6-front',...rake('north'),'dk6-landing',...rake('south',true),'dk6-front','dk6-sill','ground'];
  const court=['dk2-front','dk2-north','ground'];
  let routes=0,steps=0,largest=0;
  for(const {mover} of [full,lite])for(const height of [1.18,1.76])
  for(const [waypoints,expected] of [[from2,court],[inside,loop]])
  for(const reverse of [false,true])for(const stride of [.077,.223])
  for(const [dx,dz] of [[0,0],[.125,0],[-.125,0],[0,.125],[0,-.125]]){
    const route=reverse?[...waypoints].reverse():waypoints;
    const ids=reverse?[...expected].reverse():expected;
    const p={bodyHeight:height},track=[];
    assert.ok(mover.place(p,{x:route[0][0]+dx,z:route[0][1]+dz,id:ids[0]}));
    track.push(p.supportId);
    for(const [x,z] of route.slice(1)){
      const vx=x+dx-p.x,vz=z+dz-p.z,n=Math.ceil(Math.hypot(vx,vz)/stride);
      for(let i=0;i<n;i++){
        const y=p.y;mover.move(p,vx/n,vz/n);
        assert.ok(eq(p.x,x+dx-vx*(n-i-1)/n)&&eq(p.z,z+dz-vz*(n-i-1)/n),'slide '+p.x+','+p.z+' toward '+x+','+z);
        if(p.supportId!==track.at(-1))track.push(p.supportId);
        steps++;largest=Math.max(largest,Math.abs(p.y-y));
      }
    }
    assert.deepEqual(track,ids);routes++;
  }
  assert.ok(largest<=.131);
  t.diagnostic(routes+' reversible paths / '+steps+' mover calls / largest single rise '+largest.toFixed(4));
});

test('chair bank, lectern, board and walls resist; suggested map stop passes the collar/stride/back contract',()=>{
  for(const {mover} of [full,lite]){
    for(const [x,z] of [[-.947,1.053],[2.598,.306],[-2.748,-.436],[-3.445,2.145],[3.832,.118],[0,-3.686],[0,3.686]]){
      assert.ok(!mover.open(X+x,base+.124,Z+z));
    }
    const node={key:'dk6',label:'DK 6 · 2023',site:'DK 1–8',detail:'2023 interpretation',
      x:X-2.525,z:Z+1.05,supportId:'dk6-front',yaw:-1.323,pitch:-.078};
    const player={};assert.ok(mover.place(player,{x:X-1.971,z:Z+5.89,id:'ground'}));
    const wrong={...node,key:'stale',supportId:'dk6-landing'};
    const g=createGuideTravel({nodes:[node,wrong],player,mover,readView:()=>({yaw:0,pitch:0})});
    assert.ok(g.ready(node.key));assert.equal(g.ready(wrong.key),false);
    assert.equal(g.jump(node.key).supportId,node.supportId);
    assert.equal(g.jump(wrong.key),null);assert.equal(player.supportId,node.supportId);
    assert.equal(g.back().supportId,'ground');assert.ok(eq(player.z,Z+5.89));
  }
});

test('no isolated footprint beside the console, in either rake, or along the rear crossover',t=>{
  // Flood real, reversible mover edges. An unblocked sample on an isolated
  // support must not be mistaken for a playable part of the room.
  const grid=new Map(),key=(i,j)=>i*128+j;
  const {mover}=full;
  for(let i=-46;i<=46;i++)for(let j=-46;j<=58;j++){
    const x=X+i*.08,z=Z+j*.08;
    const d=mover.field.at(x,z).find(s=>s.id.startsWith('dk6-'));
    if(d&&mover.open(x,d.y,z))grid.set(key(i,j),{x,z,y:d.y,supportId:d.id});
  }
  const first=[...grid.keys()].find(k=>grid.get(k).supportId==='dk6-sill');
  assert.ok(first!==undefined);
  const visited=new Set([first]),q=[first];
  function edge(p,q){
    const r={...p};mover.move(r,q.x-p.x,q.z-p.z);
    return eq(r.x,q.x)&&eq(r.z,q.z)&&eq(r.y,q.y)&&r.supportId===q.supportId;
  }
  for(let n=0;n<q.length;n++){
    const a=q[n],p=grid.get(a);
    for(const delta of [-128,128,-1,1]){
      const b=a+delta,d=grid.get(b);
      if(d&&!visited.has(b)&&edge(p,d)&&edge(d,p)){visited.add(b);q.push(b);}
    }
  }
  assert.equal(new Set(q.map(k=>grid.get(k).supportId)).size,23);
  assert.equal(visited.size,grid.size);
  // Check the rendered standing column too. This catches a decorative door
  // plane, floating table or stray soffit where physics alone would pass.
  const solids=full.meshes.filter(m=>!m.name.endsWith('/ shadow'));
  const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,1.709);
  for(const {x,y,z,supportId} of grid.values()){
    ray.ray.origin.set(x,y+1.76,z);
    const impact=ray.intersectObjects(solids,false)[0];
    assert.ok(!impact,supportId+' standing room: '+x+','+z+' '+impact?.object.name);
  }
  t.diagnostic(grid.size+' standing columns linked to the sill on a 0.08 m grid');
});
