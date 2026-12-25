// QA browser: actual rendered traffic instance transforms, real dynamic walking
// mover, independently verify static-free crossing. No synthetic car position.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const [file,out]=process.argv.slice(2),fixed=process.env.CAR_CONTACT_EXPECT==='fixed',lite=process.env.LITE!=='0',r={lite,sha256:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),fixed,errors:[]};
(async()=>{fs.mkdirSync(out,{recursive:true});const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const pg=await b.newPage({viewport:{width:640,height:400},reducedMotion:'reduce'});await pg.context().setOffline(true);pg.setDefaultTimeout(240000);pg.on('pageerror',e=>r.errors.push(e.message));await pg.goto(pathToFileURL(path.resolve(file)).href+'?qa=1&stills=1&fast=1&autostart=1&look=original'+(lite?'&lite=1':''));await pg.waitForFunction(()=>window.__campus?.still&&!window.__campus.state().paused);
 const result=await pg.evaluate(()=>{
  const q=window.__campus,{T,scene,mover}=window.__audit;q.freeze(true);const matrix=new T.Matrix4();
  function cars(){const rows=[];scene.traverse(o=>{if(!o.isInstancedMesh||!o.visible||o.name!=='Jalan Malinja · moving traffic')return;o.geometry.computeBoundingBox();const b=o.geometry.boundingBox;
   for(let i=0;i<o.count;i++){o.getMatrixAt(i,matrix);matrix.premultiply(o.matrixWorld);const m=matrix.elements,x=m[12],y=m[13],z=m[14],s=Math.hypot(m[0],m[2]),f=Math.hypot(m[8],m[10]);rows.push({x,y,z,ux:m[0]/s,uz:m[2]/s,fx:m[8]/f,fz:m[10]/f,halfW:Math.max(Math.abs(b.min.x),Math.abs(b.max.x)),halfL:Math.max(Math.abs(b.min.z),Math.abs(b.max.z)),maxY:b.max.y});}
  });return rows;}
  let chosen=null;for(const key of ['gate-2','malinja-start','gate-1','gate-7']){
   const a=q.arrivals().find(a=>a.key===key);if(!a?.ready||!q.teleport(a.x,a.z,a.supportId))continue;q.view(a.yaw,a.pitch??0);q.step(16);const options=cars().sort((x,y)=>Math.hypot(x.x-a.x,x.z-a.z)-Math.hypot(y.x-a.x,y.z-a.z));
   for(const car of options){for(const side of [-1,1]){
    if(Math.hypot(car.x-a.x,car.z-a.z)>45)continue;
    const startU=side*(car.halfW+1.05),x=car.x+car.ux*startU,z=car.z+car.uz*startU;
    if(!q.teleport(x,z,'ground'))continue;const p=q.state();if(Math.abs(p.y-car.y)>.8)continue;
    const dx=-side*car.ux*.08,dz=-side*car.uz*.08,count=Math.ceil(Math.abs(startU)/.08);
    const raw={x:p.x,y:p.y,z:p.z,supportId:p.supportId,bodyHeight:1.76};for(let j=0;j<count;j++)mover.move(raw,dx,dz,.04);
    const cross=(raw.x-car.x)*car.ux+(raw.z-car.z)*car.uz;if(Math.abs(cross)>.12)continue;
    chosen={key,car,side,startU,start:{x:p.x,y:p.y,z:p.z,support:p.supportId},dx,dz,count,staticEnd:{x:raw.x,y:raw.y,z:raw.z,u:cross}};break;
   }if(chosen)break;}if(chosen)break;
  }
  if(!chosen)throw Error('No actual static-free car flank found');
  const {car,side,start,dx,dz,count}=chosen;const u=()=>{const p=q.state();return (p.x-car.x)*car.ux+(p.z-car.z)*car.uz;};
  const trace=[];q.view(Math.atan2(-dx,-dz),0);
  for(let i=0;i<count;i++){const p=q.move(dx,dz);trace.push({x:p.x,y:p.y,z:p.z,u:u()});}
  const end=q.state(),endU=u(),closest=Math.min(...trace.map(s=>Math.abs(s.u)));
  // Force exceptional overlap solely in QA, then check that outward walk escapes.
  let escape=null;if(q.teleport(car.x,car.z,'ground')){for(let i=0;i<count;i++)q.move(-dx,-dz);escape={u:u(),x:q.state().x,z:q.state().z};}
  // Only synthetic session preference is toggled; previous dynamic position
  // must not become an invisible blocker once traffic is hidden.
  const life=document.getElementById('living-campus');life.checked=false;life.dispatchEvent(new Event('change',{bubbles:true}));q.step(16);
  if(!q.teleport(start.x,start.z,start.support))throw Error('Cannot revisit approach after disabling traffic');
  for(let i=0;i<count;i++)q.move(dx,dz);
  const lifeOff={endU:u(),trafficVisible:cars().length};
  return {chosen,trace,end:{x:end.x,y:end.y,z:end.z,u:endU,closest},escape,lifeOff};
 });
 r.result=result;const {chosen,end,escape,lifeOff}=result;assert(Math.abs(chosen.staticEnd.u)<.12);assert(lifeOff.trafficVisible===0&&Math.abs(lifeOff.endU)<.12);if(fixed){assert(Math.abs(end.u)>=chosen.car.halfW+.31-.045,'player clipped rendered moving car side');assert(Math.abs(escape?.u??0)>=chosen.car.halfW+.31,'outward escape failed');}assert.deepEqual(r.errors,[]);r.pass=true;
}catch(e){r.pass=false;r.failure=e.stack;console.error(e.message);process.exitCode=1;}finally{fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(r,null,2)+'\n');console.log(JSON.stringify({pass:r.pass,chosen:r.result?.chosen,end:r.result?.end,escape:r.result?.escape,lifeOff:r.result?.lifeOff,failure:r.failure},null,2));await b.close();}})().catch(e=>{console.error(e);process.exitCode=2});
