import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {installMalinja} from '../src/campus-packs/malinja.mjs';
import {MALINJA_ORIGIN,MALINJA_TURN,MALINJA_LANDING,MALINJA_WALKS,malinjaPoint,malinjaLocal,malinjaProfile,malinjaHeight,malinjaRise} from '../src/campus-packs/malinja-profile.mjs';
import {HOME_PITCH,HOME_COUNT,HOME_START,terracePad} from '../src/campus-packs/malinja-homes.mjs';

const close=(a,b,eps=1e-7)=>assert.ok(Math.abs(a-b)<eps,`${a} ≠ ${b}`);
const baseY=-4.44149778400755;
const baseline=(x,z)=>baseY+.043*(x-MALINJA_ORIGIN[0])+.02*(z-MALINJA_ORIGIN[1]);
const grade=(x,z)=>malinjaHeight(x,z,baseline(x,z),baseY);
function build(lite=false,sprays=true){
 const scene=new T.Group(),after=new T.Group(),colliders=[],labels=[];
 if(sprays){
  const map=new T.DataTexture(new Uint8Array([100,190,100,255]),1,1);
  map.name='Arrival · raintree sprays';
  const material=new T.MeshStandardMaterial({map,vertexColors:true,side:T.DoubleSide});
  scene.add(new T.Mesh(new T.PlaneGeometry(),material));
 }
 const block=(x,z,w,d,yaw=0)=>colliders.push({x,z,w,d,yaw});
 function sign(label,x,y,z,w,h,opts){
  labels.push(label);
  assert.ok([x,y,z,w,h,opts.yaw].every(Number.isFinite));
  return new T.Object3D();
 }
 const result=installMalinja(T,{scene,after,block,sign,lite},{baseY,grade});
 scene.updateMatrixWorld(true);after.updateMatrixWorld(true);
 return {...result,colliders,labels};
}
const full=build(),lite=build(true),simple=build(true,false);
function open(colliders,x,z,r=.31){
 return !colliders.some(b=>{
   const c=Math.cos(b.yaw),s=Math.sin(b.yaw),u=x-b.x,v=z-b.z;
   return Math.hypot(Math.max(0,Math.abs(c*u-s*v)-b.w*.5),Math.max(0,Math.abs(s*u+c*v)-b.d*.5))<r;
 });
}
test('Malinja: public wayfinding only, no residential details or network texture',()=>{
 const {stats,labels,groups,zones}=full;
 assert.deepEqual(labels,['TAMAN BUNGA RAYA','AWAS','KAWASAN PERUMAHAN','KURANGKAN LAJU','JALAN MALINJA 2']);
 assert.equal(stats.homes,30);assert.equal(stats.parked,16);
 assert.equal(stats.barriers,full.colliders.length);assert.equal(stats.signs,labels.length);
 assert.equal(zones[0].status,'photo-exterior');
 const [x0,z0,x1,z1]=zones[0].bounds,[x,z]=MALINJA_LANDING.p;
 assert.ok(x>=x0&&x<=x1&&z>=z0&&z<=z1);
 assert.equal(z0,144);assert.equal(z1,196);
 for(const group of groups){
  assert.equal(group.userData.leaveUnchanged,true);assert.equal(group.position.y,baseY);
  group.traverse(o=>{if(o.material?.map)assert.ok(o.material.map.isDataTexture);});
 }
 assert.throws(()=>installMalinja(T,{scene:new T.Group()},{baseY:NaN}));
});
test('Malinja: invertible frame, bounded inflected rise, main street and exterior unaffected',()=>{
 close(MALINJA_TURN,.736);assert.deepEqual(malinjaPoint(0,0),MALINJA_ORIGIN);
 for(let s=-10;s<=120;s+=.5)for(let r=-25;r<=25;r+=.5){
  const [x,z]=malinjaPoint(r,s),[u,v]=malinjaLocal(x,z);
  close(u,r);close(v,s);
  const p=malinjaProfile(x,z);
  if(p)assert.ok(p.weight>=0&&p.weight<=1);
  if(s<1||s>112||Math.abs(r)>20)close(grade(x,z),baseline(x,z));
  if(s>5&&s<100&&Math.abs(r)<6.4)close(grade(x,z),baseY+malinjaRise(s));
 }
 assert.equal(malinjaProfile(NaN,152),null);
 for(const pos of [[-92.6,134.24],[-105,120],[-18.3,53.1],[-123.4,122.74],[0,0],[-150,76],[-36,-12]])assert.equal(malinjaProfile(...pos),null);
 for(let s=0;s<112;s+=.01){
  const y=malinjaRise(s);
  assert.ok(y>=0&&y<=1.100001);assert.ok(Math.abs(y-malinjaRise(s+.01))<=.000401);
 }
 close(malinjaRise(0),0);close(malinjaRise(32.3),.72);close(malinjaRise(74.3),1.1);close(malinjaRise(112),.93);
 close(grade(...MALINJA_LANDING.p),baseY+MALINJA_LANDING.groundOffset);
});
test('Malinja: both quality settings retain identical colliders, closed yards, open lane and footways',()=>{
 const {colliders}=full;
 assert.deepEqual(colliders,lite.colliders);assert.deepEqual(colliders,simple.colliders);
 assert.equal(open(colliders,...MALINJA_LANDING.p),true);
 for(const b of colliders){
  assert.ok([b.x,b.z,b.w,b.d,b.yaw].every(Number.isFinite)&&b.w>0&&b.d>0);
  assert.ok(!open(colliders,b.x,b.z));
 }
 for(const side of [-1,1])for(let i=0;i<HOME_COUNT;i++){
  const s=HOME_START+(i+.5)*HOME_PITCH;
  for(const d of [-.498,0,.498])for(const r of [6.6,9,13,20.5])assert.equal(open(colliders,...malinjaPoint(side*r,s+d*HOME_PITCH)),false);
  if(i<5&&side<0)assert.ok(terracePad(side,i)>terracePad(-side,i));
 }
 let total=0;
 for(const {name,points} of MALINJA_WALKS){
  for(const chain of [points,points.slice().reverse()])for(let j=1;j<chain.length;j++){
   const [a,b]=chain[j-1],[c,d]=chain[j],n=Math.ceil(Math.hypot(c-a,d-b)/.06);
   for(let i=0;i<=n;i++){
    const x=a+(c-a)*i/n,z=b+(d-b)*i/n;
    assert.ok(open(colliders,x,z),name+' blocked at '+[x,z]);
    assert.ok(x<374.69&&x> -315.69&&z<195.69&&z> -144.69);
    total++;
   }
  }
 }
 assert.ok(total>9600);
});
test('Malinja: triangle quality, finite normals and bins stay within mobile/desktop budgets',()=>{
 let scanned=0;
 for(const model of [full,lite,simple]){
  const {stats}=model;let triangles=0;
  assert.ok(stats.triangles<(model===full?48500:37000),JSON.stringify(stats));
  assert.ok(stats.drawables<=15&&stats.bytes<(model===full?3100000:2350000));
  for(const group of model.groups)group.traverse(o=>{
   if(!o.isMesh)return;
   const geo=o.geometry,p=geo.attributes.position,v=geo.index.array;
   assert.ok(geo.boundingSphere.radius>0&&Number.isFinite(geo.boundingSphere.radius));
   for(const attr of Object.values(geo.attributes))assert.ok(attr.count===p.count&&attr.array.every(Number.isFinite));
   for(const name of ['color','normal'])assert.ok(geo.attributes[name].normalized);
   const normals=geo.attributes.normal;
   for(let i=0;i<normals.count;i++)close(Math.hypot(normals.getX(i),normals.getY(i),normals.getZ(i)),1,.012);
   const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
   for(let i=0;i<v.length;i+=3){
    a.fromBufferAttribute(p,v[i]);b.fromBufferAttribute(p,v[i+1]);c.fromBufferAttribute(p,v[i+2]);
    assert.ok(b.sub(a).cross(c.sub(a)).lengthSq()>1e-16,o.name+' triangle '+i/3);
    triangles++;
   }
  });
  assert.equal(triangles,stats.triangles);scanned+=triangles;
 }
 assert.ok(scanned>95000);
});
test('Malinja: horizontal placement, actual road surface and camera headroom agree',()=>{
 const ray=new T.Raycaster();ray.ray.direction.set(0,-1,0);ray.far=2.08;
 for(const model of [full,lite])for(const s of [10.15,13.68,20.8,28.76,45.76,56.55,64.85,68.1]){
  for(const r of [-5.65,-.71,.71,5.65]){
   const [x,z]=malinjaPoint(r,s),h=grade(x,z);
   const target=Math.abs(r)>5?.16:.072;
   ray.ray.origin.set(x,h+2.02,z);
   const hit=ray.intersectObject(model.groups[0],true)[0];
   assert.ok(hit,'missing support at '+[r,s]);
   assert.ok(hit.object.material.name.includes('paving'),'unexpected head obstruction at '+[r,s]+' '+hit.object.name);
   close(hit.point.y-h,target,.029);
  }
 }
});

