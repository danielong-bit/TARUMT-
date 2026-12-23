const fs=require('fs'),{chromium}=require('playwright'),{createHash}=require('crypto'),{pathToFileURL}=require('url');
const [html,priorPath,outPath]=process.argv.slice(2); if(!html||!priorPath||!outPath)throw Error('Usage: node replay-final-packet.cjs QA.html baseline-centroids.json all-intersections.json');const hol=require('node:path').resolve(html);
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
try{const p=await b.newPage({viewport:{width:480,height:288}});p.on('pageerror',e=>console.error('pageerror',e));await p.context().setOffline(true);
await p.addInitScript(()=>{window.__observedGameScenes=[];window.__THREE_DEVTOOLS__=new EventTarget();window.__THREE_DEVTOOLS__.addEventListener('observe',e=>{if(e.detail?.isScene)window.__observedGameScenes.push(e.detail);});});
await p.goto(pathToFileURL(hol).href+'?qa=1&stills=1&fast=1&lite=1');await p.waitForFunction(()=>!!window.__campus?.roadFootAudit,null,{timeout:240000});
const hist=JSON.parse(fs.readFileSync(priorPath)).roadFeet.details;console.log('ready');
const data=await p.evaluate(prior=>{
 const q=window.__campus; const report=q.roadFootAudit();const old=prior.map(row=>({...row,playerY:q.supportsAt(row.center[0],row.center[2]).find(s=>s.id==='ground')?.y??null}));
 const rows=[...report.details,...old].map(r=>({...r,nearbyHits:[]})),bins=new Map(),k=(x,z)=>Math.floor(x/2)+':'+Math.floor(z/2),n=x=>+x.toFixed(5);
 for(const row of rows){const [x,,z]=row.center,key=k(x,z);if(!bins.has(key))bins.set(key,[]);bins.get(key).push(row);}
 const sizes=window.__observedGameScenes.map(root=>{let meshes=0;root.traverse(o=>{if(o.name?.startsWith('Campus streets /'))meshes++;});return {root,meshes};}).sort((a,b)=>b.meshes-a.meshes);
 if(!sizes[0]?.meshes)throw Error('No runtime scene in read-only Three devtools observer');
 const root=sizes[0].root, point=(m,x,y,z)=>[m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]];
 let triangles=0,meshes=0;
 root.traverse(o=>{
  if(!o.isMesh||o.isSkinnedMesh||!o.geometry?.attributes.position)return;
  const g=o.geometry,p=g.attributes.position,ix=g.index,c=g.attributes.color,base=o.matrixWorld.clone(),inst=base.clone();g.boundingBox??g.computeBoundingBox();
  const src=g.boundingBox, owner=o.parent?.name, mat=Array.isArray(o.material)?'array':o.material?.name;
  let par=o,branch='';for(let i=0;par&&i<5;i++,par=par.parent)if(par.name)branch+='|'+par.name;
  const count=o.isInstancedMesh?o.count:1;for(let ii=0;ii<count;ii++){
   const m=o.isInstancedMesh?(o.getMatrixAt(ii,inst),base.clone().multiply(inst).elements):base.elements;
   const corners=[];for(const x of [src.min.x,src.max.x])for(const y of [src.min.y,src.max.y])for(const z of [src.min.z,src.max.z])corners.push(point(m,x,y,z));
   const W=Math.min(...corners.map(v=>v[0])),E=Math.max(...corners.map(v=>v[0])),N=Math.min(...corners.map(v=>v[2])),S=Math.max(...corners.map(v=>v[2])),Y=Math.max(...corners.map(v=>v[1])),B=Math.min(...corners.map(v=>v[1]));
   if(!rows.some(r=>r.center[0]>=W-.001&&r.center[0]<=E+.001&&r.center[2]>=N-.001&&r.center[2]<=S+.001&&r.playerY+.43>=B&&r.playerY-.43<=Y))continue;
   meshes++; const verts=Array(p.count);
   const coord=id=>verts[id]??(verts[id]=point(m,p.getX(id),p.getY(id),p.getZ(id)));
   for(let i=0;i<(ix?.count??p.count);i+=3){
    const [ia,ib,ic]=ix?[ix.getX(i),ix.getX(i+1),ix.getX(i+2)]:[i,i+1,i+2],a=coord(ia),b=coord(ib),d=coord(ic);
    const u=b[0]-a[0],v=b[2]-a[2],w=d[0]-a[0],t=d[2]-a[2],det=u*t-v*w;if(Math.abs(det)<1e-8)continue;
    const by=b[1]-a[1],dy=d[1]-a[1],norm=Math.hypot(by*t-v*dy,det,u*dy-by*w);if(Math.abs(det)<norm*.35)continue;
    const x0=Math.floor(Math.min(a[0],b[0],d[0])/2),x1=Math.floor(Math.max(a[0],b[0],d[0])/2),z0=Math.floor(Math.min(a[2],b[2],d[2])/2),z1=Math.floor(Math.max(a[2],b[2],d[2])/2);
    const chk=r=>{const [x,,z]=r.center,X=x-a[0],Z=z-a[2],s=(X*t-Z*w)/det,f=(u*Z-v*X)/det;if(s<-.000001||f<-.000001||s+f>1.000001)return;const y=a[1]+s*by+f*dy,gap=y-r.playerY;if(Math.abs(gap)>.43)return;
      r.nearbyHits.push({mesh:o.name,owner,branch,material:mat,triangle:i/3,instance:o.isInstancedMesh?ii:null,y:n(y),signedDY:n(gap),vertexRGB:c?[c.getX(ia),c.getY(ia),c.getZ(ia)].map(n):null});};
    if((x1-x0+1)*(z1-z0+1)>90){for(const r of rows)chk(r)}else for(let cx=x0;cx<=x1;cx++)for(let cz=z0;cz<=z1;cz++){const rr=bins.get(cx+':'+cz);if(rr)for(const r of rr)chk(r);}triangles++;
   }
  }
 });
 for(const r of rows)r.nearbyHits.sort((a,b)=>Math.abs(a.signedDY)-Math.abs(b.signedDY));
 return {report,residual:rows.slice(0,report.details.length),matched:rows.slice(report.details.length),sampledMeshes:meshes,testedTriangles:triangles};
},hist);data.packedSHA256=createHash('sha256').update(fs.readFileSync(hol)).digest('hex');fs.writeFileSync(outPath,JSON.stringify(data));console.log(data.report.details.length,data.matched.length,data.sampledMeshes,data.testedTriangles);
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});
