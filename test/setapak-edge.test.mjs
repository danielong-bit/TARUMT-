import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {installSetapakEdge} from '../src/setapak-edge.mjs';
import {campusProfile as grade,worldV7 as bounds} from '../src/campus-height.mjs';
import {MALINJA_TURN,MALINJA_ORIGIN} from '../src/campus-packs/malinja-profile.mjs';

const tiers=[true,false];
function prepare(lite){
  const scene=new T.Scene(),dummy=new T.Group();
  scene.add(dummy);
  const root=installSetapakEdge(T,scene,{grade,lite});
  assert.deepEqual(scene.children.map(a=>a.uuid),[dummy.uuid,root.uuid]);
  return root;
}
function totals(root){
 const rows=root.children.map(o=>o.geometry.userData);
 return Object.fromEntries(Object.keys(rows[0]).map(k=>[k,rows.reduce((a,b)=>a+b[k],0)]));
}

test('Setapak: two shared opaque materials, no live shadows, no touching walks or the Gate 2 continuation',()=>{
 const c=Math.cos(MALINJA_TURN),s=Math.sin(MALINJA_TURN);
 for(const lite of tiers){
   const b=prepare(lite);
   assert.ok(b.children.length<=16);
   assert.equal(new Set(b.children.map(o=>o.material)).size,2);
   const material=b.children[0].material;
   assert.ok(material.fog&&!material.transparent&&material.depthWrite&&material.map.isDataTexture&&material.map.generateMipmaps);
   let nearest=1e5,street=1e5,wallFeet=0;
   for(const m of b.children){
     assert.ok(m.isMesh&&m.frustumCulled&&!m.castShadow&&!m.receiveShadow&&!m.isSprite&&!m.matrixAutoUpdate);
     // Sector boxes span corners; separating the triangles, rather than just
     // checking vertices, catches a stray chord across the walking rectangle.
     const g=m.geometry,p=g.attributes.position,ix=g.index.array;
     for(let i=0;i<ix.length;i+=3){
       const a=ix[i],b=ix[i+1],d=ix[i+2];
       assert.ok(Math.max(p.getX(a),p.getX(b),p.getX(d))<bounds.left-20||
         Math.min(p.getX(a),p.getX(b),p.getX(d))>bounds.right+20||
         Math.max(p.getZ(a),p.getZ(b),p.getZ(d))<bounds.near-20||
         Math.min(p.getZ(a),p.getZ(b),p.getZ(d))>bounds.far+20,m.name+' overlaps play area');
     }
     for(let i=0;i<p.count;i++){
       const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
       // The repeated facade UV starts at v=0 along its two footings.
       if(g.attributes.uv.getY(i)===0){
         assert.ok(y<grade(x,z)-.18,'floating footing '+m.name);
         wallFeet++;
       }
       const margin=Math.max(0,bounds.left-x,x-bounds.right,bounds.near-z,z-bounds.far);
       nearest=Math.min(margin,nearest);
       assert.ok(Number.isFinite(x+y+z)&&y>-30&&y<70&&Math.max(Math.abs(x),Math.abs(z))<730);
       const u=x-MALINJA_ORIGIN[0],v=z-MALINJA_ORIGIN[1],a=c*u-s*v,l=s*u+c*v;
       street=Math.min(street,Math.max(0,Math.abs(a)-22,-l,l-112));
     }
   }
   const t=totals(b);assert.equal(wallFeet,(t.blocks+t.rows)*4);
   assert.ok(nearest>20,nearest);
   assert.ok(street>12,street);
 }
});
test('Setapak: same districts, rows and canopy roots on both tiers, finite faces, reliable budgets',()=>{
 const [lite,full]=tiers.map(prepare),a=totals(lite),b=totals(full);
 assert.equal(a.groves,b.groves);assert.equal(a.rows,b.rows);assert.equal(a.blocks,b.blocks);
 assert.ok(a.groves>=260&&a.blocks>30&&a.rows>20&&a.crowns<b.crowns);
 assert.ok(a.triangles<=7000&&b.triangles<=13000);
 const p=new T.Vector3(),q=p.clone(),r=p.clone();
 for(const root of [lite,full])for(const {geometry:g} of root.children){
   const at=g.attributes.position,ix=g.index.array;
   assert.ok(ix instanceof Uint16Array);
   for(const attr of Object.values(g.attributes))assert.ok(attr.array.every(Number.isFinite));
   for(let t=0;t<ix.length;t+=3){
     p.fromBufferAttribute(at,ix[t]);q.fromBufferAttribute(at,ix[t+1]);r.fromBufferAttribute(at,ix[t+2]);
     const area=q.sub(p).cross(r.sub(p)).lengthSq();
     assert.ok(area>1e-9,'collapsed face '+t);
   }
 }
});
test('Setapak: lower Red Bricks southern sightline has broken skyline; distant hills and sky remain visible',()=>{
 for(const lite of tiers){
   const scene=prepare(lite),cam=new T.PerspectiveCamera(58,1.6,.065,1250);
   cam.position.set(-184.62,grade(-184.62,-6.46)-1.22+1.68,16.8);
   cam.rotation.order='YXZ';cam.rotation.set(-.16,Math.PI,0);cam.updateMatrixWorld();
   const eye=new T.Vector3(),ray=new T.Raycaster(),fr=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
   const visible=scene.children.filter(m=>fr.intersectsObject(m));
   const tris=visible.reduce((n,m)=>n+m.geometry.userData.triangles,0);
   assert.ok(visible.length<=8&&tris<=(lite?3900:7500));
   // Three horizontal scanlines through the right-hand 478 px of a 960x600 view.
   const scan=[212,189,151].map(y=>{
     let n=0;
     for(let x=482;x<960;x+=12){
       eye.set(x/480-1,1-y/300,.9).unproject(cam).sub(cam.position).normalize();
       ray.set(cam.position,eye);
       if(ray.intersectObjects(visible,false).some(({object:{material:m},uv})=>{
         if(!m.alphaTest)return true;
         const {data,width:w}=m.map.image;
         return data[(Math.floor(uv.y*w)*w+Math.floor(uv.x*w))*4+3]>=m.alphaTest*255;
       }))n++;
     }
     return n;
   });
   assert.ok(scan[0]>=33&&scan[1]>4&&scan[1]<37&&scan[2]===0,'skyline scan: '+scan);
 }
});

test('Setapak: cutout groves share the same stem roots across tiers and atlas cells retain open sky',()=>{
  const roots=[];
  for(const lite of tiers){
    const root=prepare(lite),leaves=root.children.filter(m=>m.geometry.userData.groves);
    const mat=leaves[0].material,{data,width:w}=mat.map.image;
    assert.ok(mat.alphaTest>0&&mat.depthWrite&&!mat.transparent&&mat.map.generateMipmaps&&mat.fog&&w===256);
    const cells=[];
    for(let k=0;k<4;k++){
      const x0=k%2*128,y0=(k>>1)*128,bands=[0,0,0,0];
      for(let y=0;y<128;y++)for(let x=0;x<128;x++){
        const a=data[((y+y0)*w+x+x0)*4+3];
        if(a){
          assert.ok(x>=4&&x<124&&y>0&&y<124);
          bands[y>>5]++;
        }
      }
      assert.ok(bands[0]>80&&bands[2]>1500&&bands[2]<3800&&bands[3]>30);
      cells.push(bands.join('/'));
    }
    assert.equal(new Set(cells).size,4);
    const sites=[];
    for(const {geometry:g} of leaves){
      const p=g.attributes.position,stride=(lite?2:3)*4;
      assert.equal(p.count,stride*g.userData.crowns);
      for(let i=0;i<p.count;i+=stride){
        const x=(p.getX(i)+p.getX(i+1))/2,z=(p.getZ(i)+p.getZ(i+1))/2;
        assert.ok(grade(x,z)-p.getY(i)>.95);
        for(let j=i+4;j<i+stride;j+=4){
          assert.ok(Math.hypot(x-(p.getX(j)+p.getX(j+1))/2,z-(p.getZ(j)+p.getZ(j+1))/2)<.0001);
        }
        sites.push([x,p.getY(i),z]);
      }
    }
    roots.push(sites);
  }
  // Reconstructing centres from different Float32 quad endpoints incurs
  // <0.0001 units of rounding error at the widest neighbourhood extents.
  assert.ok(roots[0].every(([x,y,z])=>roots[1].some(([a,b,c])=>
    Math.abs(a-x)<.0001&&Math.abs(b-y)<.0001&&Math.abs(c-z)<.0001)));
});
