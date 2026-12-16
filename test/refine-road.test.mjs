import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {prepareCampusRoads} from '../src/refine-road.mjs';
import {gradeLegacyScene} from '../src/grade-scene.mjs';
import {campusProfile,worldV7,terrainAvailable} from '../src/campus-height.mjs';
import {installCampusRoads} from '../src/campus-packs/campus-roads.mjs';

// Two independently batched faces, opposite directed shared edge and different
// heights, colours and UVs. Check an actual geometric seam, not a screenshot.
function cells(size=8){
 const root=new T.Group();
 function make(label,points,tint){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points.flatMap(([x,z])=>[x,tint*.125,z]),3));
  g.setAttribute('uv',new T.Float32BufferAttribute(points.flatMap(([x,z])=>[x+tint,z-tint]),2));
  g.setAttribute('color',new T.Float32BufferAttribute(points.flatMap(([x,z])=>[tint,x/size,z/size]),3));
  g.setIndex([0,1,2]);
  const o=new T.Mesh(g);o.name='Campus streets / '+label;root.add(o);return o;
 }
 const p=[[0,0],[0,size],[size,size]],q=[[size,size],[size,0],[0,0]];
 const a=make('0:0:0',p,1),b=make('1:0:0',q,0),post=make('1:1:1',p,1);
 return {root,a,b,post};
}
function seam(g){
 const {position:p}=g.attributes,I=g.index.array;
 const lines=[];
 for(let i=0;i<I.length;i+=3){
  for(let e=0;e<3;e++){
   const a=I[i+e],b=I[i+(e+1)%3];
   if(p.getX(a)===p.getZ(a)&&p.getX(b)===p.getZ(b))lines.push([p.getX(a),p.getX(b)].sort((x,y)=>x-y));
  }
 }
 return lines.sort((a,b)=>a[0]-b[0]);
}
test('adaptive road split matches a shared edge even when only one adjacent face is curved',()=>{
 const {root,a,b,post}=cells(),stats={};
 const out=prepareCampusRoads(T,{roots:[root],grade:(x,z)=>.05*Math.max(0,z-x)*x*(8-z),maxSpan:16,lite:true,stats});
 assert.equal(stats.capped,false);assert.equal(out.has(post),false);
 assert.ok(out.has(a)&&out.has(b));assert.deepEqual(seam(out.get(a)),seam(out.get(b)));
 assert.ok(seam(out.get(a)).length>1,'shared diagonal must actually be split');
 assert.ok(out.get(a).index.count>out.get(b).index.count,'flat side should stay sparse');
 for(const [obj,tint] of [[a,1],[b,0]]){
  assert.equal(obj.geometry.attributes.position.count,3);assert.equal(obj.geometry.index.count,3);
  const g=out.get(obj),I=g.index.array,{position:p,color:c,uv:u}=g.attributes;
  let sum=0;
  for(let i=0;i<p.count;i++){
   assert.deepEqual([p.getY(i),u.getX(i),u.getY(i),c.getX(i),c.getY(i),c.getZ(i)],[tint*.125,p.getX(i)+tint,p.getZ(i)-tint,tint,p.getX(i)/8,p.getZ(i)/8]);
  }
  for(let k=0;k<I.length;k+=3){
   const i=I[k],j=I[k+1],l=I[k+2];
   const area=(p.getX(j)-p.getX(i))*(p.getZ(l)-p.getZ(i))-(p.getX(l)-p.getX(i))*(p.getZ(j)-p.getZ(i));
   assert.ok(area<0,'inverted or collapsed child');sum+=area;
  }
  assert.equal(sum,-64);
 }
});
test('linear profile under span limit needs no refinement; reject non-finite grading',()=>{
 const {root}=cells();
 assert.equal(prepareCampusRoads(T,{roots:[root],grade:(x,z)=>x*.2-z*.1,maxSpan:16}).size,0);
 assert.throws(()=>prepareCampusRoads(T,{roots:[root],grade:()=>NaN}),/Non-finite/);
});
test('lite budget stops before the whole next round, never halfway through a shared border',()=>{
 const {root,a,b}=cells(128),stats={};
 const out=prepareCampusRoads(T,{roots:[root],grade:()=>0,maxSpan:.15,minSpan:.02,lite:true,stats});
 assert.equal(stats.capped,true);assert.ok(stats.rounds>=3);
 assert.ok(stats.addedFaces<=37000&&stats.extraBytes<=1850000);
 const ea=seam(out.get(a)),eb=seam(out.get(b));assert.deepEqual(ea,eb);assert.ok(ea.length>1);
 assert.equal(ea[0][0],0);assert.equal(ea.at(-1)[1],128);
 assert.ok(ea.every((x,i)=>i===0||x[0]===ea[i-1][1]));
});
const probes=[[1/3,1/3],[.5,0],[0,.5],[.5,.5],[.25,.25],[.25,.5],[.5,.25],[.75,.125],[.125,.75],[.125,.125]];
for(const lite of [true,false]){
 test('actual '+(lite?'lite':'full')+' campus road mesh follows gameplay grade without new cells or excessive buffers',t=>{
  assert.equal(terrainAvailable,true);
  const scene=new T.Group(),after=new T.Group(),present=new T.Group(),roots=[scene,present,after];
  const {stats:base}=installCampusRoads(T,{scene,present,after,lite,highRelief:true,block:()=>{}},{recurveMalinja:true,arcade:true});
  const {roads}=gradeLegacyScene(T,{roots,grade:campusProfile,lite,makeGround:false});
  assert.equal(roads.capped,false);assert.ok(roads.rounds>0);assert.ok(roads.addedFaces>0);
  const all=roots.flatMap(r=>r.children);
  assert.equal(all.length,base.drawables);
  let bytes=0,faces=0,samples=0,otherSamples=0,peak=0,otherPeak=0,invalid=0,inverted=0,collapsed=0,worst=null,otherWorst=null;
  for(const o of all){
   const g=o.geometry,I=g.index.array,v=g.attributes.position;
   bytes+=I.byteLength+Object.values(g.attributes).reduce((n,a)=>n+a.array.byteLength,0);
   faces+=I.length/3;
   if(!o.name.endsWith(':0'))continue;
   for(const a of Object.values(g.attributes))if(!a.array.every(Number.isFinite))invalid++;
   const h=Float64Array.from({length:v.count},(_,i)=>campusProfile(v.getX(i),v.getZ(i)));
   for(let k=0;k<I.length;k+=3){
    const i=I[k],j=I[k+1],l=I[k+2];
    const ax=v.getX(i),az=v.getZ(i),ay=v.getY(i),bx=v.getX(j),bz=v.getZ(j),by=v.getY(j),cx=v.getX(l),cz=v.getZ(l),cy=v.getY(l);
    const norX=(by-ay)*(cz-az)-(bz-az)*(cy-ay),norY=(bz-az)*(cx-ax)-(bx-ax)*(cz-az),norZ=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);
    if(norX*norX+norY*norY+norZ*norZ<1e-18)collapsed++;
    const datum=ay-h[i],bed=(Math.abs(datum-.066)<.0001||Math.abs(datum-.055)<.0001)&&Math.abs(by-h[j]-datum)<.0001&&Math.abs(cy-h[l]-datum)<.0001;
    if(bed&&norY<=0)inverted++;
    for(const [A,B] of probes){
     const C=1-A-B,x=ax*A+bx*B+cx*C,z=az*A+bz*B+cz*C;
     if(x<worldV7.left||x>worldV7.right||z<worldV7.near||z>worldV7.far)continue;
     // Subtract intended paving or curb thickness, not a guessed ground Y.
     const dy=Math.abs((bed?ay*A+by*B+cy*C-datum:h[i]*A+h[j]*B+h[l]*C)-campusProfile(x,z));
     if(bed){samples++;if(dy>peak){peak=dy;worst={x,z};}}
     else{otherSamples++;if(dy>otherPeak){otherPeak=dy;otherWorst={x,z,datum};}}
    }
   }
  }
  const details={lite,drawables:all.length,faces,bytes,extraBytes:roads.extraBytes,rounds:roads.rounds,samples,peak,worst,otherSamples,otherPeak,otherWorst,collapsed,inverted,invalid};
  t.diagnostic(JSON.stringify(details));
  assert.equal(bytes-base.bytes,roads.extraBytes);assert.equal(faces-base.triangles,roads.addedFaces);
  assert.ok(bytes<8000000&&faces<(lite?100000:115000));
  assert.equal(invalid+inverted+collapsed,0);
  assert.ok(samples>50000&&otherSamples>50000);
  assert.ok(peak<.05&&otherPeak<.05);
 });
}
