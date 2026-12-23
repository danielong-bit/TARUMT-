// Offline QA, never loaded by the game. Detect emitted roadside geometry missed by
// registered collisions. Three.js world/instance transforms and actual face positions.
// Class-labelled fixtures and source-palette batches only; anonymous vegetation,
// arbitrary decorative triangles and true-to-life site positioning are not certified.
// 75 static envelopes, a 0.125 m full shuttle sweep, and actual chassis+wheel mesh
// confirmation at the screened turning corner (55–63 m). Run again with 'full'.
import * as T from 'three';
import assert from 'node:assert/strict';
import {vehicleSpaceFixture} from './vehicle-space-fixture.mjs';
import {installCampusBus,campusBusPose,busCircuitLength,busDimensions} from '../../src/life-campus-bus.mjs';
import {campusProfile} from '../../src/campus-height.mjs';

const lite=!process.argv.includes('full');
const {scene,present,blocks}=vehicleSpaceFixture(lite,{graded:true}),cars=blocks.filter(b=>b.id),actors=[...cars];
for(let d=0;d<busCircuitLength;d+=.125){const b=campusBusPose(d);actors.push({...b,id:'shuttle',s:d,w:busDimensions.width,d:busDimensions.length});}
const grid=new Map(),cell=8,B=new T.Box3(),tri=new T.Triangle(),localTri=new T.Triangle(),G=new T.Matrix4(),M=new T.Matrix4(),C=new T.Color();
const n=v=>Math.round(v*1000)/1000, spec={
 'covered-walk-rail':[4346442,3819587], 'road-kerb':[3751231,14605520,9473927], 'road-sidewalk':[10724249],
 'CITC-shoulder':[0x77756c,0x99968a], 'Malinja-kerb':[9670532,12433065],
 'Malinja-footway':[11512478],'Malinja-tree':[6444099,5326137],'Rimba-palm':[0x77715b,0x8a7e65]
};
const pools={...Object.fromEntries(Object.entries(spec).map(([k,arr])=>[k,arr.map(x=>new T.Color(x))]))};
function colorEq(a,b){const f=a.r/b.r;return f>.36&&f<1.6&&Math.abs(a.g-b.g*f)<.000013&&Math.abs(a.b-b.b*f)<.000013;}
function exactByte(o,type,c){let colors;const key=type+o.material.name;if(!exactByte.cache)exactByte.cache=new Map();if(!exactByte.cache.has(key)){colors=new Set();for(const p of pools[type])for(const f of (type==='Malinja-kerb'?[1,.88,.945,1.01]:type==='Malinja-tree'?[.98,.918,.856]:[1]))colors.add([p.r,p.g,p.b].map(x=>Math.round(f*x*255)).join('/'));exactByte.cache.set(key,colors);}return exactByte.cache.get(key).has([c.r,c.g,c.b].map(x=>Math.round(x*255)).join('/'));}
function group(o){const label=[o.name,o.material?.name].join(' '),P=o.parent?.name||'',name=o.name||'';
 if(/^Pintu [456] \/ (?:metal|round|leaf)$/.test(name))return 'V17-gate-structure';
 if(name.startsWith('Official lot gardens '))return 'V17-parking-gardens';
 if(name.startsWith('Official lot curb '))return 'V17-parking-kerb';
 if(name==='Melati verge'&&o.geometry.type==='CylinderGeometry')return 'Melati-trunk';
 if(name.startsWith('Campus streets /')&&o.material.name==='Campus street fixtures'&&!P)return ['covered-walk-rail'];
 if(name==='Jalan Malinja / verge planting'&&o.geometry.type==='CylinderGeometry')return 'tree-trunk';
 if(P.includes('Jalan Tumbuhan')&&o.material?.color&&[0xc2c5b9,0x7c877f,0x919891,0x828d87].includes(o.material.color.getHex()))return 'Malinja-fence';
 if(/kerb|curb|verge.*planting lip/i.test(label))return 'named-kerb';
 if(/street sidewalk/i.test(label))return 'named-sidewalk';
 if(/fence|guardrail|street rail|railing/i.test(label))return 'named-fence';
 if(name==='Shuttle / tyre')return null;
 if(!o.geometry.attributes.color)return null;
 if(name.startsWith('Campus streets /')&&o.material.name==='asphalt')return ['road-kerb','road-sidewalk',...(P.startsWith('CITC')?['CITC-shoulder']:[])];
 if(name.startsWith('Malinja / batch')&&o.material.name==='Jalan Malinja 2 / paving')return ['Malinja-kerb','Malinja-footway'];
 if(name.startsWith('Malinja / batch')&&o.material.name==='Taman Bunga Raya / plaster & leaves')return ['Malinja-tree'];
 if(P.includes('photo-matched roadside'))return ['Rimba-palm'];
 return null;
}
const displayYaw=new Map();present.traverse(o=>{if(o.geometry?.type==='CylinderGeometry'&&o.geometry.parameters.radialSegments===28&&Math.abs(o.scale.x-.301)<.02){const g=o.parent,p=g.position;for(const b of cars)if(b.group?.endsWith('display')&&Math.hypot(p.x-b.x,p.z-b.z)<.1)displayYaw.set(b.id,g.rotation.y);}});
for(const a of actors){
 const r=Math.hypot(a.w,a.d)/2+.3;
 for(let i=Math.floor((a.x-r)/cell);i<=Math.floor((a.x+r)/cell);i++)for(let j=Math.floor((a.z-r)/cell);j<=Math.floor((a.z+r)/cell);j++){const k=i+':'+j;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(a);}
 const yaw=displayYaw.get(a.id)??a.yaw??0;a.c=Math.cos(yaw);a.t=Math.sin(yaw);
 a.h=campusProfile(a.x,a.z);
 // A coarse body envelope, not the actual rendered shell; wheel probes are separate.
 a.inner=new T.Box3(new T.Vector3(-a.w*.50,.34,-a.d*.50),new T.Vector3(a.w*.50,a.id==='shuttle'||a.group==='legacy-coach'?2.55:1.22,a.d*.50));
 a.hit=new Set();a.wheel=new Set();a.wheight=[];
}
const interesting=[]; const cv={};let tested=0;const meshes={};const examples=new Map();
function test(a,id,type,tri){
 const {c,t,x,z,h}=a,points=[tri.a,tri.b,tri.c],to=(p,q)=>q.set((p.x-x)*c-(p.z-z)*t,p.y-h,(p.x-x)*t+(p.z-z)*c);
 for(let j=0;j<3;j++)to(points[j],[localTri.a,localTri.b,localTri.c][j]);
 if(a.inner.intersectsTriangle(localTri)){a.hit.add(type);if(!examples.has(a.id+type))examples.set(a.id+type,[a.id,type,n(a.s??0),...points[0].toArray().map(n)]);}
 if(!/kerb|sidewalk|footway|shoulder/i.test(type))return;
 const p=localTri.a,q=localTri.b,r=localTri.c,det=(q.x-p.x)*(r.z-p.z)-(q.z-p.z)*(r.x-p.x);if(Math.abs(det)<1e-7)return;
 for(const U of (a.group?.endsWith('motorcycle')?[0]:[-1,1]))for(const Z of [-1,1]){
 const u=U*(a.id==='shuttle'?1.015:a.w*.455),z=Z*(a.id==='shuttle'?2.02:a.d*.31),X=u-p.x,Y=z-p.z;
 const A=(X*(r.z-p.z)-Y*(r.x-p.x))/det,F=((q.x-p.x)*Y-(q.z-p.z)*X)/det;
 if(A>=-1e-6&&F>=-1e-6&&A+F<=1+1e-6){const dh=p.y+A*(q.y-p.y)+F*(r.y-p.y),worldX=x+c*u+t*z,worldZ=a.z-t*u+c*z,dy=dh+h-campusProfile(worldX,worldZ);
 if(dy>.04&&dy<.54){a.wheel.add(type);if(a.wheight.length<8)a.wheight.push([n(worldX),n(worldZ),n(dy),type]);}}
 }
}
for(const root of [scene,present]){root.updateWorldMatrix(true,true);root.traverse(o=>{
 if(!o.isMesh)return;const grp=group(o);if(!grp)return;const g=o.geometry,p=g.attributes.position,idx=g.index,cl=g.attributes.color;
 for(let k=0;k<(o.isInstancedMesh?o.count:1);k++){M.copy(o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(k,G);M.multiply(G);}
 const name=(o.name||o.material.name)+'@'+(o.parent?.name||'');const types=new Set();
 for(let i=0;i<(idx?.count??p.count);i+=3){const at=j=>idx?idx.getX(i+j):i+j;let type=grp;
 if(Array.isArray(grp)){C.fromBufferAttribute(cl,at(0));type=grp.find(k=>o.name.startsWith('Malinja / batch')?exactByte(o,k,C):pools[k].some(c=>colorEq(C,c)));if(!type)continue;}
 types.add(type);cv[type]=(cv[type]??0)+1;
 tri.a.fromBufferAttribute(p,at(0)).applyMatrix4(M);tri.b.fromBufferAttribute(p,at(1)).applyMatrix4(M);tri.c.fromBufferAttribute(p,at(2)).applyMatrix4(M);
 if((type.includes('sidewalk')||type.includes('kerb'))&&tri.a.x>-111&&tri.a.x< -79&&tri.a.z>96&&tri.a.z<127)interesting.push({tri:tri.clone(),type,name});
 const box=B.makeEmpty().expandByPoint(tri.a).expandByPoint(tri.b).expandByPoint(tri.c),seen=new Set();
 for(let x=Math.floor(box.min.x/cell);x<=Math.floor(box.max.x/cell);x++)for(let z=Math.floor(box.min.z/cell);z<=Math.floor(box.max.z/cell);z++)for(const a of grid.get(x+':'+z)??[]){if(seen.has(a))continue;seen.add(a); if(a.h+3<box.min.y||a.h-.4>box.max.y)continue;
 const r=Math.hypot(a.w,a.d)*.5+.2;if(a.x<box.min.x-r||a.x>box.max.x+r||a.z<box.min.z-r||a.z>box.max.z+r)continue;
 tested++;test(a,name,type,tri);}
 }for(const type of types)meshes[type]=(meshes[type]??0)+1;
 }
});}
console.log('triangles',cv,'meshes/instances',meshes,'narrow',tested);
console.log('static exceptions',cars.filter(q=>q.hit.size||q.wheel.size).map(q=>[q.id,[...q.hit],[...q.wheel],q.wheight]));
const bus=actors.filter(a=>a.id==='shuttle');function ranges(k){const blocks=[];for(const a of bus){const val=[...a[k]].sort().join('/');if(!val)continue;const last=blocks.at(-1);if(last&&last.tags===val&&last.end===a.s-.125){last.end=a.s;last.n++;}else blocks.push({start:a.s,end:a.s,n:1,tags:val,at:[n(a.x),n(a.z)],wheel:a.wheight});}return blocks;}
console.log('shuttle inner',JSON.stringify(ranges('hit')));console.log('shuttle wheel',JSON.stringify(ranges('wheel')));console.log('inner examples',JSON.stringify([...examples.values()]));
const busLive=installCampusBus(T,scene,{lite}),busRoot=scene.getObjectByName('TAR UMT / living shuttle'),busMeshes=[];
busRoot.traverse(m=>{if(!m.isMesh)return;let t=[],g=m.geometry,i=g.index,p=g.attributes.position;for(let j=0;j<(i?.count??p.count);j+=3){const at=v=>new T.Vector3().fromBufferAttribute(p,i?i.getX(j+v):j+v);t.push(new T.Triangle(at(0),at(1),at(2)))}busMeshes.push({m,tris:t});});
const ob=new T.Box3(),ray=new T.Ray(),line=new T.Vector3(),tmp=new T.Vector3(),inverse=new T.Matrix4(),oTri=new T.Triangle(),wbox=new T.Box3(),zones=new Map();
let seen=0,pairTests=0,busBoundTests=0,busBoundHits=0,faceBoxTests=0;
function cross(a,b){for(const [p,q] of [[a.a,a.b],[a.b,a.c],[a.c,a.a]]){line.subVectors(q,p);const L=line.length();if(L<1.e-8)continue;ray.set(p,line.multiplyScalar(1/L));if(ray.intersectTriangle(b.a,b.b,b.c,false,tmp)&&tmp.distanceToSquared(p)<=L*L+1e-10)return true;}return false;}
let started=false;for(let step=0;step<50000;step++){
busLive.tick(step*.015,.015,null,null,0);const st=busLive.stats();if(!(st.distance>=55&&st.distance<=63)){if(started)break;continue}started=true;seen++;busRoot.updateWorldMatrix(true,true);
for(const {m,tris} of busMeshes){m.geometry.boundingBox??m.geometry.computeBoundingBox();wbox.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld);inverse.copy(m.matrixWorld).invert();
for(const [j,{tri:o,type,name}] of interesting.entries()){busBoundTests++;if(!wbox.intersectsTriangle(o))continue;busBoundHits++;
oTri.a.copy(o.a).applyMatrix4(inverse);oTri.b.copy(o.b).applyMatrix4(inverse);oTri.c.copy(o.c).applyMatrix4(inverse);ob.setFromPoints([oTri.a,oTri.b,oTri.c]);
for(const t of tris){faceBoxTests++;if(!ob.intersectsTriangle(t))continue;pairTests++;if(!(cross(t,oTri)||cross(oTri,t)))continue;const k=m.name+' / '+type;const q=zones.get(k)??{start:st.distance,end:st.distance,samples:0,at:[st.x,st.z],one:[o.a.toArray(),o.b.toArray(),o.c.toArray()],mesh:name};q.end=st.distance;q.samples++;zones.set(k,q);break;}
}
}}console.log('EXACT',JSON.stringify({seen,busBoundTests,busBoundHits,faceBoxTests,pairTests,triangles:interesting.length,matches:[...zones]}));
assert.equal(cars.filter(a=>!a.group.startsWith('parcel-')).length,75);assert.equal(cars.length,118);
assert(bus.length>=1380&&Object.values(cv).reduce((a,b)=>a+b,0)>50000&&tested>100000,'empty/incomplete scene fixture');
for(const k of ['V17-gate-structure','V17-parking-kerb','V17-parking-gardens','Melati-trunk','tree-trunk','Malinja-tree','Rimba-palm','covered-walk-rail','road-kerb','Malinja-fence'])assert(cv[k]>0,'missing '+k);
assert.equal(cars.filter(a=>a.hit.size||a.wheel.size).length,0,'reported static overlap requires inspection');
assert.equal(bus.filter(a=>a.wheel.size).length,0,'possible wheel departure from road');
assert(bus.filter(a=>a.hit.size).every(a=>a.s>=55&&a.s<=63),'another broad-phase suspect needs an actual mesh pass');
assert(seen>=120&&busBoundTests>100000&&faceBoxTests>100000,'no moving render geometry tested');
assert.equal(zones.size,0,'actual transit mesh intersects the raised road edge');
busLive.dispose();

