// Node 18+ CLI. No npm packages; install a C++17 compiler only when rebaking.
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const run = (exe, args, input) => {
  const r = spawnSync(exe, args, {input, encoding:'utf8', maxBuffer:64*1024*1024});
  if (r.error) throw r.error;
  if (r.status !== 0) throw Error(exe + ' failed (' + r.status + ') ' + r.stderr);
  return r.stdout;
};

export function withBaker(work) {
  const tmp = mkdtempSync(join(tmpdir(),'campus-bake-'));
  try {
    const exe = join(tmp,process.platform === 'win32' ? 'baker.exe' : 'baker');
    run(process.env.CXX || 'g++', ['-O3','-std=c++17','-ffp-contract=off',join(here,'bake.cpp'),'-o',exe]);
    return work(exe);
  } finally {
    rmSync(tmp,{recursive:true,force:true}); // Only this invocation's temporary compiler output.
  }
}

function check(ok, label) {
  if (!ok) throw Error('Invalid scene field: '+label);
}
function vector(v,label,min=-1e6,max=1e6,len=3) {
  check(Array.isArray(v)&&v.length===len&&v.every(x=>Number.isFinite(x)&&x>=min&&x<=max),label);
  return v;
}
function integer(n,label,lo,hi) {
  check(Number.isInteger(n)&&n>=lo&&n<=hi,label); return n;
}
function boxesFor(scene,t) {
  const boxes = [...(scene.boxes || []), ...(t.boxes || [])];
  integer(boxes.length,'box count',0,50000);
  return boxes.map((b,i)=>{
    const label = 'box #' + i + (b.name?' '+b.name:'');
    const lo = vector(b.min,label+' min');
    const hi = vector(b.max,label+' max');
    check(lo.every((x,j)=>hi[j]-x>1e-4),label+' extent');
    return [...lo,...hi,...vector(b.albedo,label+' albedo',0,1)].join(' ');
  });
}
export function bake(scene, exe) {
  const {bounds,size,y=1.2,spp=768,bounces=5,seed=1969} = scene;
  vector(bounds,'bounds',-1e6,1e6,4);
  check(bounds[2]>bounds[0]&&bounds[3]>bounds[1],'bound order');
  vector(size,'size',2,512,2);
  size.forEach(n=>integer(n,'grid size',2,512));
  check(Number.isFinite(y)&&y>0&&y<=1e5,'y');
  integer(spp,'spp',1,65536);
  integer(bounces,'bounces',0,12);
  integer(seed,'seed',0,0xffffffff);
  const entries = Object.entries(scene.timelines || {});
  check(entries.length>0,'timelines');
  const digest = createHash('sha256').update(JSON.stringify(scene)).digest('hex');
  const out = {
    version:1, bounds, size, y, spp, bounces, seed,
    encoding:'linear-sRGB; upward irradiance/pi; direct sun excluded',
    sourceSHA256:digest, timelines:Object.create(null)
  };
  for (const [name,t] of entries) {
    const sun = vector(t.sun,name+' sun');
    check(sun[1]>0,name+' sun must be above horizon');
    const sunColor = vector(t.sunColor,name+' sunColor',0);
    const sky = vector(t.sky,name+' sky',0);
    const ground = vector(t.ground || scene.ground || [.2,.22,.18],name+' ground',0,1);
    const boxes = boxesFor(scene,t);
    const header = [...bounds,...size,y,spp,bounces,seed,...sun,...sunColor,...sky,...ground,boxes.length];
    const result = JSON.parse(run(exe,[],[header.join(' '),...boxes,''].join('\n')));
    check(result.rgb.length===size[0]*size[1]*3&&result.rgb.every(v=>Number.isFinite(v)&&v>=0),name+' output');
    check(result.stats.paths===size[0]*size[1]*spp,name+' path count');
    out.timelines[name] = result;
  }
  return out;
}
if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const scenePath = process.argv[2] || join(here,'scene.json');
  const outputPath = process.argv[3] || join(here,'irradiance.json');
  if (resolve(scenePath)===resolve(outputPath)) throw Error('Output must not replace the scene.');
  const scene = JSON.parse(readFileSync(scenePath,'utf8'));
  const out = withBaker(exe=>bake(scene,exe));
  writeFileSync(outputPath,JSON.stringify(out)+'\n');
  for (const [name,{stats}] of Object.entries(out.timelines)) console.log(name, stats);
  console.log('Wrote '+outputPath);
}
