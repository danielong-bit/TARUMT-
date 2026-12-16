import {createHash} from 'node:crypto';
import {mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir,endianness} from 'node:os';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {capture,charts,scenes,crop,volumes,probePoints} from './surface-scene.mjs';

const here=fileURLToPath(new URL('.',import.meta.url));
const sha=buf=>createHash('sha256').update(buf).digest('hex');
const spp=768,seed=1969,threads=Number(process.env.BAKE_THREADS||3);
function command(exe,args,input){
  const result=spawnSync(exe,args,{input,maxBuffer:64*1024*1024});
  if(result.error)throw result.error;
  if(result.status!==0)throw Error(exe+' returned '+result.status+' '+result.stderr.toString());
  return result.stdout;
}
export function withSurfaceBaker(work){
  const folder=mkdtempSync(join(tmpdir(),'tar-surface-'));
  try{
    const exe=join(folder,process.platform==='win32'?'bake.exe':'bake');
    command(process.env.CXX||'g++',['-std=c++17','-O3','-ffp-contract=off','-pthread',join(here,'surface.cpp'),'-o',exe]);
    return work(exe);
  } finally {rmSync(folder,{recursive:true,force:true});}
}
export function integrate(exe,buffer,lights,areas=charts,samples=spp,workers=threads,points=[]){
  assert.equal(endianness(),'LE');
  assert.equal(buffer.length%52,0);
  const lamps=lights.lamps||[];
  assert.equal(Boolean(points.length),!areas.length);
  const header=[buffer.length/52,samples,workers,seed,...lights.sun,...lights.sunRGB,...lights.sky,areas.length,points.length,lamps.length,
    ...lamps.flat(),...areas.flatMap(c=>[...c.bounds,...c.size,c.floor??0]),...points.flatMap(p=>p.toArray())];
  const input=Buffer.concat([Buffer.from(header.join(' ')+'\n'),buffer]);
  const r=JSON.parse(command(exe,[],input));
  const count=areas.reduce((n,c)=>n+c.size[0]*c.size[1],0)+points.length*6;
  assert.equal(r.stats.paths,count*samples);
  assert.equal(r.stats.texels,count);
  assert.equal(r.rgba.length,count*4);
  assert(r.rgba.every((v,i)=>v>=0&&Number.isFinite(v)&&(i%4!==3||v<=1)));
  return r;
}
function bake(exe){
  const groups=capture(),details={};
  for(const [name,{buffer,blocked,...meta}] of Object.entries(groups))details[name]={...meta,blocked:blocked.length,sha256:sha(buffer)};
  const hidden=new Set(Object.values(groups).flatMap(g=>g.blocked));
  const active=probePoints.filter((_,i)=>!hidden.has(i));
  const physical={...scenes,present:{...scenes.present,lamps:groups.scene.lamps}};
  const blocked=[...hidden].sort((a,b)=>a-b);
  assert.equal(physical.present.lamps.length,3,'Unexpected Bayu lighting');
  const report={format:2,charts,crop,spp,seed,maxDiffuseBounces:5,groups:details,scenes:physical,stats:{},
    directional:{volumes,lobes:['+X','-X','+Y','-Y','+Z','-Z'],candidateCount:probePoints.length,
      blocked,active:active.length,stats:{}}};
  const results=[],directions=[];
  let scale=1e-6,dirScale=1e-6;
  for(const [name,lights] of Object.entries(physical)){
    const t=Date.now();
    const mesh=Buffer.concat([groups.scene.buffer,groups[name].buffer]);
    console.log(name,mesh.length/52,'input triangles;',threads,'worker(s)');
    const {rgba,stats}=integrate(exe,mesh,lights);
    assert(stats.pathsByDepth[5]>0&&stats.meanLuminanceByDepth[5]>0);
    for(let i=0;i<rgba.length;i++)if(i%4!==3)scale=Math.max(scale,rgba[i]);
    console.log(name,((Date.now()-t)/1000).toFixed(1)+'s',stats);
    results.push(rgba);report.stats[name]=stats;
    const volume=integrate(exe,mesh,lights,[],spp,threads,active);
    for(let i=0;i<volume.rgba.length;i++)if(i%4!==3)dirScale=Math.max(dirScale,volume.rgba[i]);
    assert.equal(volume.stats.probes,active.length);
    directions.push(volume.rgba);report.directional.stats[name]=volume.stats;
    console.log(name,'six-lobe volume',((Date.now()-t)/1000).toFixed(1)+'s cumulative',volume.stats);
  }
  // Compact linear RGB8 + primary cosine sky escape A8, chart/era order.
  const packed=Buffer.concat(results.map(v=>Buffer.from(v.map((x,i)=>Math.round(255*x/(i%4===3?1:scale))))));
  report.atlas={scale,bytes:packed.length,sha256:sha(packed)};
  // Pack only the useful grid cells. A=0 marks a disabled probe. GPU
  // trilinear interpolation normalizes by coverage, not by a guessed colour.
  const lobes=Buffer.alloc(2*probePoints.length*6*4);
  let cursor=0;
  for(const v of directions){
    let source=0;
    for(let i=0;i<probePoints.length;i++){
      if(hidden.has(i)){cursor+=24;continue;}
      for(let face=0;face<6;face++){
        for(let c=0;c<3;c++)lobes[cursor++]=Math.round(255*v[source+c]/dirScale);
        lobes[cursor++]=255;source+=4;
      }
    }
    assert.equal(source,v.length);
  }
  assert.equal(cursor,lobes.length);
  report.directional.atlas={scale:dirScale,bytes:lobes.length,sha256:sha(lobes)};
  const payload={charts,scale,rgba:packed.toString('base64'),volumes,dirScale,lobes:lobes.toString('base64')};
  return {report,module:'// Generated by node lighting/surface-bake.mjs. Linear RGB8 plus sky visibility.\nexport default '+JSON.stringify(payload)+';\n'};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const {report,module}=withSurfaceBaker(bake);
  for(const [file,data] of [['surface-data.mjs',module],['surface-report.json',JSON.stringify(report,null,2)+'\n']]){
    const path=join(here,file);
    if(process.argv.includes('--verify'))assert.equal(sha(readFileSync(path)),sha(data),'Bake is stale: '+file);
    else writeFileSync(path,data);
    console.log(process.argv.includes('--verify')?'Verified':'Wrote',file,sha(data));
  }
}
