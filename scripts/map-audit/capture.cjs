// Run against the project's TAR_QA=1 Vite dev server; no hook or material change ships.
// QA_URL=http://127.0.0.1:4198 PLAYWRIGHT_PATH=... CHROMIUM_PATH=... node scripts/map-audit/capture.cjs /tmp/campus-mesh.png
const fs=require('node:fs'),path=require('node:path'),{chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
(async()=>{const out=process.argv[2];if(!out)throw Error('Pass an output stem');const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});try{
const p=await browser.newPage({viewport:{width:640,height:360}});
if(process.env.QA_FILE){await p.context().setOffline(true);await p.goto(require('node:url').pathToFileURL(path.resolve(process.env.QA_FILE)).href+'?qa=1&stills=1&fast=1');}
else {await p.routeWebSocket('**/*',()=>{});await p.goto((process.env.QA_URL||'http://127.0.0.1:4198')+'/?qa=1&stills=1&fast=1');}
await p.waitForFunction(()=>!!window.__campus?.arrivals&&!!window.__audit,null,{timeout:180000});
const res=await p.evaluate(()=>{window.__campus.freeze(true);const {T,common,present,after,scene,renderer}=window.__audit;
const w=950,h=Math.round(w*963/1496),x0=-725*.34,z0=-625*.34,ww=1900*.34,hh=ww*963/1496;
const cam=new T.OrthographicCamera(-ww/2,ww/2,hh/2,-hh/2,.1,600);cam.position.set(x0+ww/2,300,z0+hh/2);cam.up.set(0,0,-1);cam.lookAt(x0+ww/2,0,z0+hh/2);cam.updateMatrixWorld();
for(const ch of scene.children)ch.visible=ch===common||ch===present;scene.background=new T.Color(0);scene.fog=null;renderer.shadowMap.enabled=false;
const names=['','Registered parking asphalt / classified active material'],idx=new Map(),objects=[];const material=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{uid:{value:new T.Vector2()},checkLot:{value:0},lotColor:{value:new T.Color(0x484b4a)},paintColor:{value:new T.Color(0xb5b2a6)}},vertexShader:`attribute vec3 color;varying vec3 vc;varying float worldY;void main(){vc=color;vec4 q=vec4(position,1.);
#ifdef USE_INSTANCING
q=instanceMatrix*q;
#endif
vec4 w=modelMatrix*q;worldY=w.y;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`uniform vec2 uid;uniform float checkLot;uniform vec3 lotColor,paintColor;varying vec3 vc;varying float worldY;void main(){vec2 id=checkLot>.5&&(distance(vc,lotColor)<.001||distance(vc,paintColor)<.001)?vec2(1./255.,0.):uid;gl_FragColor=vec4(id,clamp(round(worldY*2.+128.)/255.,0.,1.),1.);}`});
for(const group of [common,present]) group.traverse(o=>{if(!o.isMesh){if(o.isLine||o.isPoints||o.isSprite)o.visible=false;return}const ancestry=[];for(let a=o;a&&a!==scene;a=a.parent)if(a.name)ancestry.push(a.name);const n=ancestry.concat([o.material?.name||'']).join(' / ').replace(/ \/ cell [-\d]+:[-\d]+/g,'');const id=idx.get(n)||names.length;if(!idx.has(n)){idx.set(n,id);names.push(n)}const orig=o.visible,terrain=/V7 · terrain mesh/.test(n),natural=terrain||/foliage|leaf|canop(?:y|ies).*tree|tropical crown|tree[s ]|tree trunk|grass|hedge|banana|palm|petal|shrubs|bougainvillea|tree-crown|cumulus|cloud|fog sprite|skydome|shadow|shadowcard|ambient occlusion|contact patch|district shade/i.test(n);const infra=/asphalt|pav(?:ing|ement)|tarmac|road deck|roadward|road [^/]*surface|road ribbon|campus streets|car park|parking|carriageway|footway|walkway|bus apron|crossing|city street|ground markings|sidewalk|concourse|court|estate path|route slab|street deck|verge/i.test(n)&&!/foliage|shadow|V17 · official parking furnishings|Official lot (?:curb|gardens) [0-9]+|V17 lot tyre [+] shell [0-9]+/i.test(n);
const parking=o.userData.parkingMask,checkLot=/Campus streets/.test(n)&&!!o.geometry.attributes.color;
if(parking){const sh=material.clone();
sh.uniforms.tarLots={value:parking.texture};sh.uniforms.lotPass={value:0};sh.uniforms.soilId={value:new T.Vector2()};
sh.vertexShader='varying vec2 vTarLots;\n'+sh.vertexShader.replace('worldY=w.y;','worldY=w.y;vTarLots=w.xz;');
sh.fragmentShader=parking.glsl+'uniform float lotPass;uniform vec2 soilId;\n'+sh.fragmentShader.replace('gl_FragColor=','float asphalt=tarLot(vTarLots);if(abs(lotPass-1.)<.1 && asphalt<=.25)discard;id=lotPass>1.5||asphalt<=.25?soilId:vec2(1./255.,0.);gl_FragColor=');
o.material=sh;
}else o.material=material;o.onBeforeRender=()=>{material.uniforms.checkLot.value=+checkLot;material.uniforms.uid.value.set((id&255)/255,((id>>8)&255)/255);material.uniformsNeedUpdate=true};objects.push({o,n,id,orig,terrain,natural,infra,parking});});
for(const a of objects)if(a.parking){
// The shipped terrain subdivides its existing triangles between a parent mesh and this masked child.
// Reparent with its actual world transform so filtering the parent never suppresses the patch in a transport pass.
const parent=objects.find(m=>m.o===a.o.parent),soil=parent?.id||objects.find(m=>m.terrain&&!m.parking)?.id;if(!soil)throw Error('Cannot identify original ground ID for parking');
a.o.material.uniforms.soilId.value.set((soil&255)/255,((soil>>8)&255)/255);common.attach(a.o);
a.o.onBeforeRender=()=>{a.o.material.uniformsNeedUpdate=true};
}
const target=new T.WebGLRenderTarget(w,h,{depthBuffer:true,stencilBuffer:false,samples:0});renderer.setRenderTarget(target);
function pass(type){for(const a of objects){if(a.parking){a.o.visible=a.orig;a.o.material.uniforms.lotPass.value=type==='land'?2:type==='raw'?0:1;}else a.o.visible=a.orig&&(type==='land'?a.terrain:type==='raw'?true:type==='infra'?a.infra:!a.natural);}renderer.clear();renderer.render(scene,cam);const bytes=new Uint8Array(w*h*4);renderer.readRenderTargetPixels(target,0,0,w,h,bytes);const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d'),im=ctx.createImageData(w,h);
for(let y=0;y<h;y++)im.data.set(bytes.subarray((h-1-y)*w*4,(h-y)*w*4),y*w*4);ctx.putImageData(im,0,0);return canvas.toDataURL().split(',')[1]}
return {w,h,x0,z0,ww,hh,names,maskedTerrainMeshes:objects.filter(o=>o.parking).length,meshes:objects.length,mask:pass('solid'),land:pass('land'),infra:pass('infra'),raw:pass('raw')};});for(const key of ['mask','land','infra','raw']){fs.writeFileSync(out+'-'+key+'.png',Buffer.from(res[key],'base64'));delete res[key]}fs.writeFileSync(out+'.json',JSON.stringify(res));console.log(res.meshes+' meshes / '+(res.names.length-1)+' signatures');}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
