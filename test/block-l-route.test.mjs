// A projection of every rendered triangle, rather than trusting colliders or
// a second plan. Inspect the lifted camera body through each roofed join.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {installYumRimbaApproach} from '../src/yum-rimba-approach.mjs';
import {buildYumYum,YUM_YUM_ROUTES} from '../src/yum-yum.mjs';
import {installCampusRoads} from '../src/campus-packs/campus-roads.mjs';
import {campusProfile,campusGroundHeight,configureCampusCuts,worldV7} from '../src/campus-height.mjs';
import {gradeLegacyScene} from '../src/grade-scene.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';
import {campusPositionSound} from '../src/campus-listener.mjs';
import {forecourt,mainCross,arenaLeg} from '../src/block-l/placement.mjs';
const k=(x,z)=>Math.floor(x)+Math.floor(z)*256;
function project(scene){
  const bins=new Map(),mat=new T.Matrix4(),world=new T.Matrix4();
  // Barycentric ray/triangle intersection in plan. Vertical triangles are
  // spanned by the registered barriers; this check catches unregistered ledges.
  scene.traverse(q=>{
    if(!q.isMesh)return;
    const p=q.geometry.attributes.position,idx=q.geometry.index?.array;
    const vertices=Array.from({length:p.count},()=>new T.Vector3());
    for(let i=0;i<(q.isInstancedMesh?q.count:1);i++){
      if(q.isInstancedMesh){q.getMatrixAt(i,mat);world.multiplyMatrices(q.matrixWorld,mat);}
      else world.copy(q.matrixWorld);
      for(let j=0;j<p.count;j++)vertices[j].fromBufferAttribute(p,j).applyMatrix4(world);
      for(let j=0;j<(idx?.length??p.count);j+=3){
        const a=vertices[idx?idx[j]:j],b=vertices[idx?idx[j+1]:j+1],c=vertices[idx?idx[j+2]:j+2];
        const minX=Math.min(a.x,b.x,c.x),maxX=Math.max(a.x,b.x,c.x);
        const minZ=Math.min(a.z,b.z,c.z),maxZ=Math.max(a.z,b.z,c.z);
        if(maxX< -75||minX> -29||maxZ< -25||minZ>26)continue;
        const bx=b.x-a.x,bz=b.z-a.z,cx=c.x-a.x,cz=c.z-a.z,det=bx*cz-bz*cx;
        if(Math.abs(det)<.00000001)continue;
        const face={x:a.x,y:a.y,z:a.z,by:b.y-a.y,cy:c.y-a.y,bu:cz/det,bv:-cx/det,cu:-bz/det,cv:bx/det,name:q.name};
        for(let z=Math.floor(minZ);z<=Math.floor(maxZ);z++)for(let x=Math.floor(minX);x<=Math.floor(maxX);x++){
          const id=k(x,z);if(!bins.has(id))bins.set(id,[]);bins.get(id).push(face);
        }
      }
    }
  });
  return (x,z,y)=>{
    let above=Infinity,under=Infinity,hit='';
    for(const t of bins.get(k(x,z))??[]){
      const u=x-t.x,v=z-t.z,b=t.bu*u+t.bv*v,c=t.cu*u+t.cv*v;
      if(b< -1e-6||c< -1e-6||b+c>1.000001)continue;
      const d=t.y+t.by*b+t.cy*c-y;
      if(d>.205&&d<above){above=d;hit=t.name;}
      under=Math.min(under,Math.abs(d));
    }
    return {above,under,hit};
  };
}
for(const lite of [false,true])test('Block L · '+(lite?'phone/lite':'desktop/full')+' rendered canopy, floor and doorway headroom',t=>{
  const scene=new T.Group(),present=new T.Group(),after=new T.Group(),colliders=[],cuts=[],surfaces=[];
  const a={scene,present,after,lite,highRelief:true,sign(){},block:(x,z,w,d,yaw=0)=>colliders.push({x,z,w,d,yaw}),
    support:s=>surfaces.push({...s,y:s.y+campusProfile(...s.gradeAnchor)}),terrainCut:q=>cuts.push({...q,delta:null,feather:.1})};
  buildYumYum(T,a);installCampusRoads(T,a,{recurveMalinja:true,arcade:true});configureCampusCuts(cuts);
  const root=new T.Group();root.add(scene,present,after);
  gradeLegacyScene(T,{roots:root.children,grade:campusProfile,makeGround:false,lite});
  installYumRimbaApproach(T,a,campusProfile);
  root.updateMatrixWorld(true);
  const field=createSupportField({ground:campusGroundHeight,surfaces});
  const mover=createVerticalMover({field,colliders,world:worldV7});
  const probe=project(root);
  const faces=[];
  root.traverse(mesh=>{if(mesh.isMesh&&mesh.name.startsWith('Block L / shell/'))faces.push(mesh)});
  // Look out from below the road apron. The retaining face, not invisible
  // step rejection or a decoration, must close both ends of the terrain cut.
  for(const [label,x,z,dx,dz,distance] of [
    ['north return',-41.3,-13.10,0,-1,.37],
    ['south return',-41.3,20.11,0,1,.33],
    ['east lip at south end',-41.3,20.25,1,0,.425],
  ]){
    const ray=new T.Raycaster(new T.Vector3(x,-.42,z),new T.Vector3(dx,0,dz),0,.8);
    const hit=ray.intersectObjects(faces,false)[0];
    assert(hit&&Math.abs(hit.distance-distance)<.025,label+' has no rendered retaining face at the cut');
  }
  // Before the repair, the narrow .243 descent was accepted even though
  // its reverse exceeds max step-up. Keep the low west end traversable.
  for(const [z,dir] of [[-13.47,-1],[20.44,1]])for(const side of [-1,1]){
    for(const [x,blocked] of [[-41.87,true],[-42.60,false]]){
      const from=z+side*dir*.43, to=z-side*dir*.43, p={};
      assert(mover.place(p,{x,z:from,id:field.at(x,from).at(-1).id}), 'safe end approach');
      mover.move(p,0,to-from);
      if(blocked) assert((p.z-z)*dir*side>0,'retaining edge allowed a one-way drop');
      else assert(Math.abs(p.z-to)<1e-5,'the open taper gained an invisible barrier');
    }
  }
  assert(!mover.open(-40.59,campusProfile(-40.59,20.18),20.18),'east return must match the visible masonry');
  assert(mover.open(-40.35,campusProfile(-40.35,20.18),20.18),'roadside through line must stay open');
  const checks={
    'Arena cover':[[-30.30,6],[-31.54,6.11],mainCross,[-40.78,8.06]],
    'C cover':[[-66.87,3.15],[-66.97,8.11],[-56.54,8.11]],
    'C descent north edge':[[-56.54,7.69],[-66.97,7.69]],
    'C descent south edge':[[-56.54,8.53],[-66.97,8.53]],
    'stall-to-foyer':[[-49.75,-18.46],[-49.75,6.16],[-50.01,17.34],[-47.08,17.34],[-42.48,17.45]],
    'cross aisle':forecourt,
    'main apron':YUM_YUM_ROUTES['east-gallery'].slice(1,7),
    'roadside sidewalk':[[-40.34,-5.61],[-40.34,.67]],
    'roadside step flight':YUM_YUM_ROUTES['roadside-stairs'],
    'roadside ramp':YUM_YUM_ROUTES['roadside-ramp'],
    'shops to cafeteria':YUM_YUM_ROUTES['coffee-store-to-yum'],
    'LED passage':[[-49.92,16.36],[-47.24,16.36]]
  };
  let total=0;
  for(const [label,line]of Object.entries(checks)){
    const seen=new Set();let min=Infinity,floor=0;const start=line[0];
    const p={};assert(mover.place(p,{x:start[0],z:start[1],id:field.at(...start).at(-1).id}), label+' start '+start);
    for(let i=1;i<line.length;i++){
      const [a,b]=line[i-1],[c,d]=line[i],n=Math.ceil(Math.hypot(c-a,d-b)/.078);
      for(let j=0;j<=n;j++){
        const x=a+(c-a)*j/n,z=b+(d-b)*j/n;
        mover.move(p,x-p.x,z-p.z);seen.add(p.supportId);
        assert(Math.hypot(p.x-x,p.z-z)<1e-5,label+' blocked '+[x,z]);
        for(const [dx,dz]of [[0,0],[-.135,0],[.135,0],[0,-.135],[0,.135]]){
          const r=probe(x+dx,z+dz,p.y);min=Math.min(min,r.above);
          if(!dx&&!dz&&p.supportId.startsWith('yum-'))floor=Math.max(floor,r.under);
          assert(r.above>1.942,label+' overhead '+r.hit+' at '+[x+dx,p.y,z+dz]+': '+r.above);
          if(!dx&&!dz&&!label.startsWith('roadside'))assert(r.above<6.2,label+' roof gap at '+[x,p.y,z]);
          total++;
        }
      }
    }
    assert(floor<.016,label+' visible floor/foot gap '+floor);
    t.diagnostic(label+': minimum rendered overhead '+min.toFixed(3)+'; foot residual '+floor.toFixed(5)+'; '+seen.size+' supports');
  }
  t.diagnostic(total+' actual-mesh probes, including stair motion and crouch-to-standing safety margin');
});
test('Block L · the road cover, landings and ceramic hall have different footfall materials',()=>{
  const sound=(x,z)=>campusPositionSound(x,z,0,0,-285,-74);
  for(const [x,z,what]of [[...mainCross,'asphalt'],[-49.75,-9.1,'tile'],[-43.51,7.51,'roofed-concrete'],[-60.92,8.11,'roofed-concrete']]){
    const q=sound(x,z);assert.equal(q.surface,what);assert(q.roof>.98);
  }
  assert.equal(sound(-38.15,-.47).roof,0);assert.deepEqual(arenaLeg[1],mainCross);
});
