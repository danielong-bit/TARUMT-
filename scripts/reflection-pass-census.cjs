// Read-only QA diagnostic. Build TAR_QA=1 npm run build && npm run pack first.
// node scripts/reflection-pass-census.cjs release/TAR-UMT-The-Campus-After.html
// Deliberately no timing/FPS conclusions: wrappers enumerate actual Three backend
// draw submissions (info.update), not hardware presentation. A still resets shadows.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const file=path.resolve(process.argv[2]||'release/TAR-UMT-The-Campus-After.html');
const out=path.resolve(process.env.CENSUS_DIR||'/tmp/reflection-pass-census');
const viewport={width:Number(process.env.CENSUS_WIDTH||960),height:Number(process.env.CENSUS_HEIGHT||540)};
const buffer={width:Number(process.env.CENSUS_BUFFER_WIDTH||531),height:Number(process.env.CENSUS_BUFFER_HEIGHT||299)};
const fast=process.env.CENSUS_FAST==='1',software=process.env.GPU!=='hardware';
const report={file,sha256:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),viewport,requestedBuffer:buffer,fast,software,notes:['Actual packed QA stills; forced camera pose and shadow refresh, not sustained yaw performance.', 'Counts are Three backend GL submission calls; a WEBGL_multi_draw call can contain many subdraws.', 'Object eligibility is a conservative candidate inventory, not proof a transform remains static.'],samples:[],errors:[]};
function save(){fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');}
function census({pose,buffer,wet,saveShot,prime}){
 const {renderer:r,scene,T}=window.__audit??{},q=window.__campus;
 if(!r?.isWebGLRenderer||!scene?.isScene||!q?.still||!r.info?.update||typeof r.renderBufferDirect!=='function')throw Error('No safe QA renderer hooks; requires TAR_QA=1 packed build');
 const mirrors=[];scene.traverse(o=>{if(o.isReflector&&typeof o.getRenderTarget==='function'&&typeof o.getReflectionCamera==='function')mirrors.push(o);});
 if(mirrors.length!==1)throw Error('Expected one public Reflector, observed '+mirrors.length);
 const mirror=mirrors[0],target=mirror.getRenderTarget(),gl=r.getContext();
 if(!target?.isWebGLRenderTarget||gl.isContextLost())throw Error('No live reflector target');
 const sw=document.getElementById('evening');
 if(!sw)throw Error('Missing actual evening control');
 sw.checked=wet;sw.dispatchEvent(new Event('change',{bubbles:true}));
 if(prime)q.still(pose.x,pose.z,pose.yaw,pose.pitch,0,buffer.width,buffer.height,pose.supportId);
 const original={render:r.render,direct:r.renderBufferDirect,update:r.info.update},
   frames=[],stack=[],direct=[],objects=new Map(),whole={calls:0,triangles:0,points:0,lines:0},other={calls:0,triangles:0,points:0,lines:0};
 const totals=()=>({calls:0,triangles:0,points:0,lines:0});
 function add(to,delta){for(const k of Object.keys(to))to[k]+=delta[k]||0;}
 function describe(o,g,m){
  const reasons=[],ancestry=[];let n=o;
  while(n&&n!==scene){if(n.name)ancestry.unshift(n.name);if(n.isLOD||n.userData?.dynamic)reasons.push('dynamic/LOD ancestor');n=n.parent;}
  const geo=o.geometry,mat=o.material;
  if(!o.isMesh||o.isSkinnedMesh||o.isBatchedMesh||o.children?.length)reasons.push('not plain leaf mesh');
  if(o.isInstancedMesh)reasons.push('instance transforms require separate validation');
  if(o.castShadow||o.customDepthMaterial||o.customDistanceMaterial)reasons.push('shadow contributor/custom depth');
  if(o.userData?.leaveUnchanged||o.userData?.gradeSurface)reasons.push('protected/grade mesh');
  if(o.morphTargetInfluences||Object.values(geo?.morphAttributes??{}).some(a=>a?.length))reasons.push('morph');
  if(o.onBeforeRender!==T.Object3D.prototype.onBeforeRender||o.onAfterRender!==T.Object3D.prototype.onAfterRender||
    o.onBeforeShadow!==T.Object3D.prototype.onBeforeShadow||o.onAfterShadow!==T.Object3D.prototype.onAfterShadow)reasons.push('render callbacks');
  if(!geo?.attributes?.position||!o.frustumCulled)reasons.push('uncertain geometry/frustum bounds');
  if(Array.isArray(mat)||!(mat?.isMeshStandardMaterial||mat?.isMeshBasicMaterial||mat?.isMeshLambertMaterial||mat?.isMeshPhongMaterial))reasons.push('material not stock audited mesh');
  if(mat?.onBeforeCompile!==T.Material.prototype.onBeforeCompile)reasons.push('custom shader requires audit');
  if(mat?.displacementMap||mat?.transmission>0||mat?.transmissionMap)reasons.push('displaced/transmissive');
  if(mat?.transparent||mat?.alphaHash||mat?.wireframe)reasons.push('special surface');
  const key=o.uuid+'|'+g.uuid+'|'+m.uuid;
  return {key,objectId:o.id,name:o.name||'(unnamed)',ancestry:ancestry.join(' / '),geometryId:g.id,geometryUUID:g.uuid,geometryType:g.type,vertexCount:g.attributes?.position?.count??null,indexCount:g.index?.count??null,
   materialId:m.id,materialUUID:m.uuid,materialName:m.name||'(unnamed)',materialType:m.type,sourceMaterialUUID:Array.isArray(mat)?null:mat?.uuid??null,sourceMaterialName:Array.isArray(mat)?null:mat?.name??null,sourceMaterialCacheKey:Array.isArray(mat)?null:mat?.customProgramCacheKey?.(),instances:o.isInstancedMesh?o.count:null,
   candidate:reasons.length===0,excluded:[...new Set(reasons)],counts:{}};
 }
 function roiFor(primary){
  if(mirror.material.uniforms?.onDeck?.value)return {fallback:'deck'};
  const g=mirror.geometry,tm=mirror.material.uniforms?.textureMatrix?.value,P=g?.attributes?.position;
  if(!P||!tm?.isMatrix4||g.drawRange.start!==0||g.drawRange.count< (g.index?.count??P.count))return {fallback:'unsupported geometry/draw range'};
  if(target.samples!==0||target.texture.generateMipmaps||target.texture.minFilter!==T.LinearFilter||target.texture.magFilter!==T.LinearFilter||target.texture.wrapS!==T.ClampToEdgeWrapping||target.texture.wrapT!==T.ClampToEdgeWrapping)return {fallback:'unsupported target sampling'};
  const clip=new T.Matrix4().multiplyMatrices(primary.projectionMatrix,primary.matrixWorldInverse).multiply(mirror.matrixWorld),f=(p,i)=>[p.w+p.x,p.w-p.x,p.w+p.y,p.w-p.y,p.w+p.z,p.w-p.z][i];
  const eps=1e-8,lo=[Infinity,Infinity],hi=[-Infinity,-Infinity];let clippedVertices=0;
  const total=g.index?.count??P.count;
  if(total%3)return {fallback:'nontriangular geometry'};
  for(let k=0;k<total;k+=3){
   let poly=[];
   for(let j=0;j<3;j++){const i=g.index?g.index.getX(k+j):k+j;const local=new T.Vector4(P.getX(i),P.getY(i),P.getZ(i),1);poly.push({local,c:local.clone().applyMatrix4(clip)});}
   for(let i=0;i<6&&poly.length;i++){
    let next=[];
    for(let j=0;j<poly.length;j++){const a=poly[j],b=poly[(j+1)%poly.length],fa=f(a.c,i),fb=f(b.c,i),ia=fa>=-eps,ib=fb>=-eps;
     if(ia)next.push(a);
     if(ia!==ib){const t=fa/(fa-fb);if(!Number.isFinite(t)||t<0||t>1)return {fallback:'unstable clip edge'};
      next.push({local:a.local.clone().lerp(b.local,t),c:a.c.clone().lerp(b.c,t)});}}
    poly=next;
   }
   for(const {local} of poly){const p=local.clone().applyMatrix4(tm),u=p.x/p.w,v=p.y/p.w;
    if(!Number.isFinite(u)||!Number.isFinite(v)||p.w<=eps)return {fallback:'invalid projective W'};
    lo[0]=Math.min(lo[0],u);lo[1]=Math.min(lo[1],v);hi[0]=Math.max(hi[0],u);hi[1]=Math.max(hi[1],v);clippedVertices++;}
  }
  if(!clippedVertices)return {fallback:'no clipped vertices'};
  const clamp=(x)=>Math.max(0,Math.min(1,x)),pad=[.0011+2/target.width,.0011+2/target.height];
  for(let i=0;i<2;i++){lo[i]=clamp(lo[i]-pad[i]);hi[i]=clamp(hi[i]+pad[i]);}
  const area=(hi[0]-lo[0])*(hi[1]-lo[1]);if(area<=eps)return {fallback:'degenerate UV ROI'};
  return {rect:[...lo,...hi],areaFraction:area,clippedVertices,pad};
 }
 let serial=0;
 r.render=function(s,camera,...args){
  const parent=stack.at(-1),rt=r.getRenderTarget(),isMirror=rt===target&&s===scene&&parent?.scene===scene&&mirror.getReflectionCamera(parent.camera)===camera;
  const kind=isMirror?'reflection':s===scene?(parent?'unexpected-nested-campus':'primary'):'post/other';
  const frame={id:++serial,parent:parent?.id??null,kind,scene:s,camera,target:isMirror?'reflector':rt?'offscreen':'default',cameraPosition:camera.position.toArray(),cameraQuaternion:camera.quaternion.toArray(),projection:camera.projectionMatrix.toArray(),counts:totals(),shadow:totals(),unattributed:totals(),...(isMirror?{roi:roiFor(parent.camera),shadowMapNeedsUpdate:!!r.shadowMap.needsUpdate}:{} )};
  frames.push(frame);stack.push(frame);try{return original.render.apply(this,[s,camera,...args]);}finally{stack.pop();}
 };
 r.renderBufferDirect=function(camera,s,g,m,o,group,...args){
  direct.push({camera,s,g,m,o});try{return original.direct.apply(this,[camera,s,g,m,o,group,...args]);}finally{direct.pop();}
 };
 r.info.update=function(count,mode,instances,...args){
  // Original still executes exactly once; Three backend invokes this after native draw.
  const result=original.update.apply(this,[count,mode,instances,...args]);
  const d=totals();d.calls=1;
  if(mode===gl.TRIANGLES)d.triangles=count*instances/3;
  if(mode===gl.POINTS)d.points=count*instances;
  if(mode===gl.LINES)d.lines=count*instances/2;
  if(mode===gl.LINE_STRIP)d.lines=Math.max(0,count-1)*instances;
  if(mode===gl.LINE_LOOP)d.lines=count*instances;
  add(whole,d);
  const f=stack.at(-1),a=direct.at(-1);if(!f){add(other,d);return result;}
  const shadow=!!a&&a.camera!==f.camera;
  add(f.counts,d);if(shadow)add(f.shadow,d);
  if(!a?.o||!a.g||!a.m){add(f.unattributed,d);return result;}
  const key=a.o.uuid+'|'+a.g.uuid+'|'+a.m.uuid;let row=objects.get(key);
  if(!row){row=describe(a.o,a.g,a.m);objects.set(key,row);}
  const category=f.kind+(shadow?'/shadow':'/color');const tally=row.counts[category]??(row.counts[category]=totals());add(tally,d);
  return result;
 };
 let state,image;
 try{q.still(pose.x,pose.z,pose.yaw,pose.pitch,0,buffer.width,buffer.height,pose.supportId);
  state=q.state();if(Math.hypot(state.x-pose.x,state.z-pose.z)>.002||Math.abs(state.eyeY-state.y-1.68)>.03||state.supportId!==pose.supportId)throw Error('Wrong actual eye-level still pose');
 }finally{r.render=original.render;r.renderBufferDirect=original.direct;r.info.update=original.update;}
 if(!frames.some(f=>f.kind==='primary'&&f.counts.calls>0))throw Error('No actual primary draw observed');
 const measured=totals();for(const f of frames)add(measured,f.counts);add(measured,other);
 if(Object.keys(whole).some(k=>Math.abs(whole[k]-measured[k])>.001))throw Error('Pass totals fail reconciliation');
 const rows=[...objects.values()].sort((a,b)=>(b.counts['reflection/color']?.triangles??0)-(a.counts['reflection/color']?.triangles??0));
 const aggregate=field=>{const m=new Map();for(const o of rows){const k=o[field];if(!k)continue;let row=m.get(k);if(!row)m.set(k,row={key:k,objects:0,counts:{},candidateReflection:totals()});row.objects++;
  for(const [type,n] of Object.entries(o.counts)){add(row.counts[type]??(row.counts[type]=totals()),n);if(o.candidate&&type==='reflection/color')add(row.candidateReflection,n);}}
  return [...m.values()].sort((a,b)=>(b.counts['reflection/color']?.calls??0)-(a.counts['reflection/color']?.calls??0)).slice(0,75);};
 const candidateReflection=totals();for(const o of rows)if(o.candidate)add(candidateReflection,o.counts['reflection/color']??{});
 const canvas=r.domElement;if(saveShot)image=canvas.toDataURL('image/png'); // after real draw and restored hooks
 const frameSummary=frames.map(({scene,camera,...f})=>f);
 if(frames.some(f=>f.kind==='unexpected-nested-campus'))throw Error('Unclassified campus nested pass');
 if(Math.abs(whole.calls-state.drawCalls)>.001||Math.abs(whole.triangles-state.triangles)>.001)throw Error('Census totals differ from native renderer.info: '+JSON.stringify({observed:whole,native:[state.drawCalls,state.triangles]}));
 const debug=gl.getExtension('WEBGL_debug_renderer_info');
 const rendererName=String(gl.getParameter(debug?debug.UNMASKED_RENDERER_WEBGL:gl.RENDERER));
 return {pose,wet,rendererName,actual:{x:state.x,y:state.y,z:state.z,yaw:state.renderYaw,pitch:state.renderPitch,eyeY:state.eyeY,supportId:state.supportId,weather:state.tourWeather,film:state.film,buffer:[canvas.width,canvas.height]},
  mirror:{visible:mirror.visible,opacity:mirror.material.uniforms.opacity?.value,onDeck:mirror.material.uniforms.onDeck?.value,targetSize:[target.width,target.height],geometry:mirror.geometry.uuid},
  whole,other,frames:frameSummary,candidateReflection,rows,byGeometry:aggregate('geometryUUID'),byMaterial:aggregate('materialUUID'),image,
  restoredHooks:r.render===original.render&&r.renderBufferDirect===original.direct&&r.info.update===original.update};
}
(async()=>{save();const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--disable-dev-shm-usage',...(software?['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']:[])]});
 try{
  report.browser=browser.version();const page=await browser.newPage({viewport,deviceScaleFactor:1});
  page.on('pageerror',e=>report.errors.push(e.message));page.on('console',e=>{if(e.type()==='error')report.errors.push(e.text());});
  await page.context().setOffline(true);await page.goto(pathToFileURL(file).href+'?qa=1&stills=1'+(fast?'&fast=1':''));
  await page.waitForFunction(()=>window.__campus?.still&&window.__audit?.renderer,null,{timeout:360000});
  const arrivals=await page.evaluate(()=>window.__campus.arrivals());const gate=arrivals.find(a=>a.key==='gate-1');
  if(!gate)throw Error('Missing official Gate1 guide pose');
  const yawOffsets=(process.env.CENSUS_YAWS||'0,-20,20').split(',').map(Number);if(yawOffsets.some(n=>!Number.isFinite(n)))throw Error('Invalid CENSUS_YAWS');
  const base=[{...gate,pitch:gate.pitch??0,supportId:gate.supportId??'ground'}],deck=arrivals.find(a=>a.key==='track-bend');
  if(process.env.CENSUS_DECK==='1'){if(!deck)throw Error('Missing optional track-bend guide pose');base.push({...deck,pitch:deck.pitch??0,supportId:deck.supportId??'ground'});}
  let prime=true;
  for(const b of base)for(const offset of yawOffsets)for(const wet of [false,true]){
   const pose={...b,yaw:b.yaw+offset*Math.PI/180};const label=b.key+'-yaw'+offset+'-'+(wet?'wet':'dry');
   try{const result=await page.evaluate(census,{pose,buffer,wet,saveShot:process.env.CENSUS_SCREENSHOTS!=='0',prime});prime=false;
    const {image,...data}=result;if(image){if(!image.startsWith('data:image/png;base64,'))throw Error('Missing actual canvas image');fs.writeFileSync(path.join(out,label+'.png'),Buffer.from(image.split(',')[1],'base64'));}
    report.samples.push({label,...data});console.log(label,JSON.stringify({actual:data.actual,mirror:data.mirror,frames:data.frames.map(f=>({kind:f.kind,counts:f.counts,shadow:f.shadow,roi:f.roi})),candidateReflection:data.candidateReflection}));
   }catch(error){report.errors.push(label+': '+error.message);console.error(label,error.message);}
   save();
  }
  if(report.samples.some(x=>!x.wet&&(!x.mirror.onDeck&&(x.mirror.visible||x.frames.some(f=>f.kind==='reflection'&&f.counts.calls)))))report.errors.push('Dry pose unexpectedly has visible reflector or reflected draws; environment did not match intended dry sample.');
  if(!report.samples.some(x=>x.wet&&x.frames.some(f=>f.kind==='reflection'&&f.counts.calls>0)))report.errors.push('No actual wet reflector pass captured; adjust exact poses using evidence, do not infer reflected draws.');
  if(report.samples.some(x=>!x.restoredHooks))report.errors.push('Renderer hook restoration failed');
 }finally{await browser.close();save();}
 if(report.errors.length)process.exitCode=1;
})().catch(e=>{report.errors.push(e.stack||e.message);save();console.error(e);process.exitCode=2;});
