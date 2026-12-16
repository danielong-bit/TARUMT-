/*
 * Optional static replay. Run in the game checkout with Node 22+ and C++17.
 * Calls the game's own triangle-BVH locally, never a web service. Only a
 * library-local crop, not a campus-scale re-bake; existing assets untouched.
 */
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import * as T from 'three';
import {withSurfaceBaker,integrate} from '../lighting/surface-bake.mjs';
import {installCampusLibrary,LIBRARY_ANCHOR} from '../src/campus-library.mjs';

const sha=b=>createHash('sha256').update(b).digest('hex');
const art=fileURLToPath(new URL('../src/library-art.mjs',import.meta.url));
const [X,Z]=LIBRARY_ANCHOR,scene=new T.Group(),present=new T.Group(),after=new T.Group();
installCampusLibrary(T,{scene,present,after,block(){}});
const [sw,sh]=[40,29],[nw,nh]=[11,8];
const area={bounds:[X-16.5,Z-12,X+16.5,Z+12],size:[sw,sh]};
const lights=[];
function lamp(u,v,h,intensity,hex,radius) {
  const co=new T.Color(hex).multiplyScalar(intensity).toArray();lights.push([X+v,h,Z-u,...co,radius,2]);
}
// Clusters represent the authored flush panels, canopy spots, i CHILL niche
// and the amber pendant row. They are not loose point lights in the browser.
for(const u of [-6.448,0,6.448])for(const v of [-13.21,-5.20,2.81])lamp(u,v,3.18,14.8,'#fbfff9',9.25);
for(const u of [-7.7,-2.38,2.38,7.7])lamp(u,11.21,2.997,8.68,'#fff1da',6.9);
lamp(-7.65,5.92,2.565,12.9,'#ffdda6',5.95);lamp(7.14,5.78,2.063,9.95,'#ffca72',5.64);
lamp(-2.45,6.8,3.01,7.5,'#fff0dc',5.7);lamp(2.45,6.8,3.01,7.5,'#ffe4bb',5.7);
const grids=[];
for(let j=0;j<nh;j++)for(let i=0;i<nw;i++)grids.push(new T.Vector3(X-15+i*3,1.635,Z-10.5+j*3));
const eras={
  present:{sun:[-74,54,23],sunRGB:new T.Color('#fff0d4').multiplyScalar(2.6).toArray(),sky:[.35,.415,.445],lamps:lights},
  after:{sun:[-74,36,33],sunRGB:new T.Color('#ffd29f').multiplyScalar(1.62).toArray(),sky:[.217,.285,.26],lamps:[]},
};
function exportMesh(root) {
  root.updateMatrixWorld(true);
  const data=[],m=new T.Matrix4(),b=new T.Matrix4(),tri=[new T.Vector3(),new T.Vector3(),new T.Vector3()];
  const base=new T.Color(),c=new T.Color(),d=new T.Color();
  root.traverse(o=>{
    const g=o.geometry,mat=o.material;
    if(!g||!mat?.isMeshStandardMaterial||mat.transparent||mat.alphaTest>0)return;
    const p=g.attributes.position,col=g.attributes.color,idx=g.index;
    const f=o.name==='Library / contact floor';
    const count=o.isInstancedMesh?o.count:1,len=idx?idx.count:p.count;
    for(let i=0;i<count;i++){
      m.copy(o.matrixWorld);base.copy(mat.color);
      if(o.isInstancedMesh){o.getMatrixAt(i,b);m.multiply(b);if(o.instanceColor)o.getColorAt(i,d),base.multiply(d);}
      if(mat.name==='Library · terracotta header bond')base.multiply(d.set('#ae5c43'));
      if(mat.name==='Library · upper blue glass')base.multiply(d.set('#36485b'));
      if(mat.name==='Library · honey ash')base.multiply(d.set('#ecd7bf'));
      base.multiplyScalar(1-mat.metalness);
      for(let j=0;j<len;j+=3){
        let albedo=0;
        for(let v=0;v<3;v++){
          const id=idx?idx.getX(j+v):j+v;
          tri[v].fromBufferAttribute(p,id).applyMatrix4(m);albedo+=col?col.getX(id)/3:1/3;
        }
        c.copy(base).multiplyScalar(albedo);
        for(const pt of tri)data.push(pt.x,pt.y,pt.z);
        data.push(Math.min(.88,c.r),Math.min(.88,c.g),Math.min(.88,c.b),f?1:0);
      }
    }
  });
  return Buffer.from(new Float32Array(data).buffer);
}
const solids=exportMesh(scene),timelines=[exportMesh(present),exportMesh(after)];
const spp=768,bounces=5,threads=1;
const report={format:1,method:'Library-only world triangles; proxy fixture groups; translucent glass omitted; local models only, no external campus occluders',area,spp,bounces,threads,probePlane:{size:[nw,nh],height:1.635,step:3},sha256:[solids,...timelines].map(sha),scenes:{},lamps:lights};
const results=withSurfaceBaker(exe=>{
 const output=[];
 for(const [i,[era,light]] of Object.entries(eras).entries()){
   const mesh=Buffer.concat([solids,timelines[i]]);
   console.log(era,mesh.length/52,'opaque input triangles; '+spp+' spp, one CPU worker.');
   const floor=integrate(exe,mesh,light,[area],spp,threads);
   console.log('floor',floor.stats.texels,floor.stats.paths);
   const volume=integrate(exe,mesh,light,[],spp,threads,grids);
   console.log('probes',volume.stats.probes,volume.stats.paths);
   assert.ok(floor.stats.pathsByDepth[5]>0&&volume.stats.pathsByDepth[5]>0);
   report.scenes[era]={floor:floor.stats,volume:volume.stats};
   output.push({floor:floor.rgba,volume:volume.rgba});
 }
 return output;
});
const scale=Math.max(...results.flatMap(r=>[...r.floor,...r.volume]).filter((_,i)=>i%4!==3));
const pack=values=>Buffer.from(values.map((v,i)=>Math.min(255,Math.round(255*(i%4===3?v:Math.sqrt(Math.max(0,v)/scale))))));
const floor=pack(results.flatMap(r=>r.floor));
const probes=[];
for(const rec of results)for(let lobe=0;lobe<6;lobe++)for(let i=0;i<nw*nh;i++){
 const j=(i*6+lobe)*4;probes.push(...rec.volume.slice(j,j+4));
}
const probe=pack(probes);
report.scale=scale;report.payloadSHA=sha(Buffer.concat([floor,probe]));
const out={sw,sh,nw,nh,scale,floor:floor.toString('base64'),probe:probe.toString('base64')};
const prefix='export const libraryBake=';
const old=readFileSync(art,'utf8'),next=old.replace(/^export const libraryBake=.*;$/m,prefix+JSON.stringify(out)+';');
assert(next.includes(prefix+JSON.stringify(out)));
const meta=fileURLToPath(new URL('../lighting/library-report.json',import.meta.url));
const saved=JSON.stringify(report,null,2)+'\n';
if(process.argv.includes('--verify')){
 assert.equal(sha(next),sha(old));assert.equal(sha(readFileSync(meta)),sha(saved));console.log('Library bake verified');
}else{
 writeFileSync(art,next);writeFileSync(meta,saved);console.log('Updated optional library diffuse data and report.');
}
console.log('SHA-256',report.payloadSHA,scale);
