// Isolated exterior module tests. No DOM, GPU, fonts, network or field survey required.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from 'three';
import {installArrivalBlocks,ARRIVAL_ANCHORS,ARRIVAL_ZONES} from '../src/campus-packs/campus-arrivals.mjs';
import {openAt,moveOnGrid} from '../src/motion.mjs';

const routes=JSON.parse(fs.readFileSync(new URL('./arrival-routes.json',import.meta.url),'utf8')).walks;
const build=lite=>{
  const contacts=[],groups={scene:new T.Group(),present:new T.Group(),after:new T.Group()};
  const {zones,built}=installArrivalBlocks(T,{
    ...groups,lite,
    rng(){throw Error('This pack may not consume shared ecology RNG');},
    block(x,z,w,d,yaw=0){contacts.push({x,z,w,d,yaw});}
  },{lite});
  for(const g of Object.values(groups))g.updateMatrixWorld(true);
  return {zones,built,groups,collision:contacts};
};
const full=build(false),lite=build(true);
test('Arrival identities stay distinct, map-derived and exterior-only',()=>{
  assert.deepEqual(full.zones,ARRIVAL_ZONES);
  assert.deepEqual(ARRIVAL_ANCHORS.map(a=>a.point),[[380,756],[282,849],[362,986]]);
  assert.deepEqual(full.built.map(s=>s.zone),['arrival-block-a','arrival-ttss','arrival-citc']);
  assert.equal(full.zones.filter(z=>z.status==='photo-exterior').length,3);
  for(const shape of full.built){
    const [x,z]=shape.ground(...shape.world(2.07,6.251));
    assert.ok(Math.hypot(x-2.07,z-6.251)<1e-8);
    assert.ok(shape.labels.length>0);assert.ok(shape.collision.length>4);
    assert.ok(shape.stats.levels.shell>0&&shape.stats.levels.close>0);
  }
  assert.ok(full.built[0].labels.some(t=>t.id==='tower'));
  assert.ok(full.built[1].labels.some(t=>t.id==='ttss4'));
  assert.ok(full.built[2].labels.some(t=>t.id==='fm'));
});
test('The ecological exclusion plates have not resized or changed elevation',()=>{
  const plates=full.groups.scene.children.filter(o=>o.name.endsWith('/ site plate'));
  assert.equal(plates.length,3);
  for(const [i,p] of plates.entries()){
    assert.deepEqual(p.scale.toArray(),[ARRIVAL_ANCHORS[i].w+2.4,ARRIVAL_ANCHORS[i].d+2.4,1]);
    assert.equal(p.position.y,.029);
    assert.deepEqual([p.position.x,p.position.z],full.built[i].anchor);
  }
});
test('Touch and full detail use identical blockers, signs and era-independent exterior thresholds',()=>{
  assert.deepEqual(lite.collision,full.collision);
  for(let i=0;i<3;i++){
    const f=full.built[i],l=lite.built[i];assert.deepEqual(f.labels,l.labels);assert.deepEqual(f.collision,l.collision);
    assert.ok(l.stats.triangles<f.stats.triangles,'reduce lite tessellation for '+f.zone);
    assert.equal(openAt(...f.anchor,f.collision),false,f.zone+' stays closed');
    assert.ok(f.collision.some(b=>b.why.includes('closed')));
  }
  for(const {x,z,w,d,yaw} of full.collision){
    assert.ok(w>0&&d>0&&[w,d,x,z,yaw].every(Number.isFinite));
    assert.ok(!openAt(x,z,lite.collision));
  }
});
test('Public crossings, protected porches and FM terrace route are reversible on the real movement grid',()=>{
  assert.equal(routes.length,8);
  for(const {points,id} of routes){
    for(const sequence of [points,[...points].reverse()])for(const [dx,dz] of [[0,0],[.12,0],[-.12,0],[0,.12],[0,-.12]]){
      const pos={x:sequence[0][0]+dx,z:sequence[0][1]+dz};
      assert.ok(openAt(pos.x,pos.z,full.collision),id+' initial position');
      for(let j=1;j<sequence.length;j++){
        const [x,z]=sequence[j],prior=sequence[j-1],n=Math.ceil(Math.hypot(x-prior[0],z-prior[1])/.08);
        for(let m=0;m<n;m++)moveOnGrid(pos,(x-prior[0])/n,(z-prior[1])/n,full.collision);
        assert.ok(Math.hypot(pos.x-x-dx,pos.z-z-dz)<1e-4,id+' offset '+dx+','+dz+' at '+j);
      }
    }
  }
});
test('Closed doors, café seats and porch columns have real collision instead of visual-only barriers',()=>{
  for(const name of ['KKB closed entrance','TTSS closed doors','CITC closed doors','FM Café table and seats','covered drive column','wave canopy footing']){
    const b=full.built.flatMap(s=>s.collision).find(b=>b.why===name);
    assert.ok(b,name);assert.equal(openAt(b.x,b.z,full.collision),false);
  }
  for(const [path,why] of [['arrival-kkb-wave','KKB closed entrance'],['arrival-ttss-approach','TTSS closed doors'],['arrival-citc-drive','CITC closed doors']]){
    const end=routes.find(r=>r.id===path).points.at(-1),p={x:end[0],z:end[1]};
    const b=full.built.flatMap(s=>s.collision).find(s=>s.why===why);
    moveOnGrid(p,b.x-p.x,b.z-p.z,full.collision);
    assert.ok(openAt(p.x,p.z,full.collision));assert.ok(Math.hypot(p.x-b.x,p.z-b.z)>.30,why);
  }
});
test('Every primitive has finite geometry and nonzero triangles, with a lower-cost mobile path',()=>{
  for(const model of [full,lite]){
    const tally={draws:0,triangles:0};
    const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3();
    const seen=new Set();
    for(const group of Object.values(model.groups)){
      group.traverse(o=>{
        if(!o.isMesh)return;
        const g=o.geometry,p=g.getAttribute('position'),idx=g.getIndex();
        const length=idx?.count??p.count;
        tally.draws++;tally.triangles+=length*(o.isInstancedMesh?o.count:1)/3;
        if(o.isInstancedMesh)assert.ok(o.instanceMatrix.array.every(Number.isFinite),o.name);
        if(seen.has(g))return;
        seen.add(g);
        for(const key of ['position','normal','uv','color']){
          const attr=g.getAttribute(key);
          if(attr)assert.ok(attr.array.every(Number.isFinite),o.name+' '+key);
        }
        const k=i=>idx?idx.getX(i):i;
        for(let i=0;i<length;i+=3){
          A.fromBufferAttribute(p,k(i));B.fromBufferAttribute(p,k(i+1));C.fromBufferAttribute(p,k(i+2));
          assert.ok(A.sub(B).cross(C.sub(B)).lengthSq()>1e-16,o.name+' degenerate triangle at '+i);
        }
      });
    }
    assert.equal(tally.triangles,model.built.reduce((a,b)=>a+b.stats.triangles,0));
    assert.ok(tally.triangles<=(model===lite?47000:70000));
    assert.ok(tally.draws<=75);
  }
});
test('Leaf cutouts are locally synthesized and transparent between branches; opaque signage stays independent',()=>{
  for(const model of [full,lite]){
    let leaf,glass;
    model.groups.scene.traverse(o=>{
      if(o.material?.name==='Arrival · soft foliage tips')leaf=o.material;
      if(o.material?.name==='Arrival · heat-tinted curtain wall')glass=o.material;
    });
    const {width,height,data}=leaf.map.image;
    assert.ok(width===height&&width===(model===lite?128:256));
    let live=0;
    for(let i=3;i<data.length;i+=4)live+=Number(data[i]>127);
    assert.ok(live/(width*height)>.21&&live/(width*height)<.75);
    const program={fragmentShader:T.ShaderLib.standard.fragmentShader};
    glass.onBeforeCompile(program);
    assert.match(program.fragmentShader,/vec3 agR/);
    assert.ok(program.fragmentShader.includes('#include <opaque_fragment>'));
  }
});
test('No tight unconnected island appears around public planting, entry returns or café seating',()=>{
  const extents=[[-135,-99,38,58],[-164,-133,62,93],[-147,-84,105,141]];
  for(const [i,{zone,collision}] of full.built.entries()){
    const [x0,x1,z0,z1]=extents[i];
    // Flood all passable samples at approximately one third of body radius.
    const step=.113,w=Math.ceil((x1-x0)/step),h=Math.ceil((z1-z0)/step);
    const grid=new Uint8Array(w*h),queue=new Uint32Array(w*h);let live=0;
    for(let z=0;z<h;z++)for(let x=0;x<w;x++){
      const id=z*w+x;
      if(openAt(x0+x*step,z0+z*step,collision)){grid[id]=1;live++;}
    }
    const seed=grid.indexOf(1);assert.ok(seed>=0);
    let front=0,back=0;
    const add=i=>{if(grid[i]){grid[i]=0;queue[back++]=i;}};
    add(seed);
    while(front<back){
      const id=queue[front++],x=id%w;
      if(x)add(id-1);if(x<w-1)add(id+1);if(id>=w)add(id-w);if(id+w<grid.length)add(id+w);
    }
    assert.equal(back,live,zone+' should have a single connected public surface');
  }
});
test('Every body-height 3D prop is covered by a contact or lies beyond the walk limit',()=>{
  for(const model of [full,lite])for(const group of Object.values(model.groups)){
    group.traverse(o=>{
      if(!o.isInstancedMesh)return;
      const site=model.built.find(s=>o.name.includes(s.zone));assert.ok(site);
      const P=new T.Vector3(),M=new T.Matrix4(),B=new T.Box3();
      if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
      for(let j=0;j<o.count;j++){
        o.getMatrixAt(j,M);M.premultiply(o.matrixWorld);
        B.copy(o.geometry.boundingBox).applyMatrix4(M);
        if(B.max.y<.295||B.min.y>1.85)continue;
        P.setFromMatrixPosition(M);
        assert.equal(openAt(P.x,P.z,site.collision),false,o.name+' @ '+P.x+','+P.z);
      }
    });
  }
});
