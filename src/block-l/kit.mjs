import {anchor,tile,top} from "./placement.mjs";
import {createArt,wallMaps} from "./surfaces.mjs";
const PI=Math.PI,H=PI*.5,clamp01=x=>Math.max(0,Math.min(1,x));
const MT="metal",CT="coat",PL="poly",PT="paint",CR="ceramic",RB="rib",LM="lamp",GL="glass",DR="drum",CN="cone",BX="box",PN="plane",SH="shell",SL="salon",PR="present",AF="after";
const boxes=(k,rows,s=PT)=>{for(const r of rows)k.box(r[0],r[1],r[2],r[3],r[4],r[5],r[6],r[7]??s,r[8],r[9],r[10]);};
const pieces=(k,rows,kd,s=PT)=>{for(const r of rows)kd?k.piece(kd,r[0],r[1],r[2],r[3],r[4],r[5],r[6],r[7]??s,r[8],r[9],r[10]):k.piece(r[0],r[1],r[2],r[3],r[4],r[5],r[6],r[7],r[8]??s,r[9],r[10],r[11]);};
const geo=(T,p,uv,idx,rgb)=>{const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();if(rgb)g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));return g;};
function rounded(T,lite){
 const p=[],uv=[],idx=[],N=lite?1:2,n=4*(N+1);
 [[-.5,.018],[-.3,0],[.28,0],[.5,.014]].forEach(([y,ins],row)=>{
  for(let i=0;i<n;i++){
   const k=Math.floor(i/(N+1)),a=(k+i%(N+1)/N)*H,x=(k===0||k===3?.422:-.422)+(.078-ins)*Math.cos(a),z=(k<2?.422:-.422)+(.078-ins)*Math.sin(a);
   p.push(x,y,z);uv.push(x+.5,z+.5);if(row){const a2=(row-1)*n+i,b=(row-1)*n+(i+1)%n;idx.push(a2,a2+n,b,b,a2+n,b+n);}
  }
 });
 for(let i=1;i<n-1;i++)idx.push(0,i,i+1,3*n,3*n+i+1,3*n+i);return geo(T,p,uv,idx);
}
function chairBack(T,lite){
 const ct=(pts,s=1)=>pts.map(([x,y])=>new T.Vector2(s*x,y));
 const ed=[[.39,-.46],[.43,.26],[.42,.36],[.39,.42],[.33,.46],[.19,.48]],ol=[...ct(ed),new T.Vector2(0,.49),...ct(ed,-1).reverse(),new T.Vector2(0,-.46)];
 const op=[[.117,-.32],[.265,-.32],[.316,-.285],[.333,-.22],[.344,.092],[.319,.166],[.257,.202],[.102,.219],[.088,.193]],hl=[ct(op),ct(op,-1)];
 if(!lite)for(const s of [-1,1])for(const y of [-.235,-.07,.095])hl.push(ct([[.02,y],[.046,y],[.046,y+.1],[.02,y+.1]],s));
 const p=[],uv=[],idx=T.ShapeUtils.triangulateShape(ol,hl).flat();
 for(const {x,y} of [...ol,...hl.flat()]){p.push(x,y,.205+.34*y-3.1*x*x);uv.push(x+.5,y+.5);}return geo(T,p,uv,idx);
}
const petal=T=>geo(T,[-.5,0,0,-.14,.16,-.46,.33,.11,-.29,.5,0,0,.33,.11,.29,-.14,.16,.46,0,-.18,0],[0,.5,.36,0,.83,.21,1,.5,.83,.79,.36,1,.5,.5],[0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6]);
function blade(T){
 const xs=[-.62,-.51,-.15,-.11,.4,.56,.6],ws=[.12,.43,.485,.46,.48,.39,.11],p=[],uv=[],idx=[];
 xs.forEach((x,l)=>{for(const s of [-1,1]){p.push(x,s*.13*x,s*ws[l]+x*.18);uv.push(x+.5,(s+1)/2);}if(l){const b=l*2;idx.push(b-2,b-1,b+1,b+1,b,b-2);}});
 return geo(T,p,uv,idx);
}
const marker="#include <lights_fragment_maps>",indirect=`
#if defined( RE_IndirectDiffuse )
 vec3 yyP=((vec4(geometryPosition,1.)-viewMatrix[3])*viewMatrix).xyz;
 float yyY=yyP.y,yyWest=mix(-56.80,-61.20,1.-smoothstep(-7.,-6.,yyP.z));
 float yyMask=smoothstep(-.24,.6,min(min(yyP.x-yyWest,-45.85-yyP.x),min(yyP.z+22.65,18.3-yyP.z)))*(1.-smoothstep(3.73,4.28,yyY));
 float yySky=1.-smoothstep(.2,4.05,abs(yyP.x+45.93)),yyTop=clamp((yyY-.2)*.32,0.,1.);
 float yyLane=.5+.5*cos(yyP.x*1.666+4.2)*cos(yyP.z*1.545);
 float yyWP=(1.-smoothstep(.55,3.15,abs(yyP.x+58.2)))*smoothstep(-19.,-17.,yyP.z)*(1.-smoothstep(-6.6,-4.8,yyP.z));
 float yyNP=(1.-smoothstep(.5,3.,abs(yyP.z+19.6)))*(1.-smoothstep(-52.7,-51.,yyP.x));
 float yyLed=(1.-smoothstep(1.,6.,length(yyP.xz-vec2(-47.,12.6))))*(1.-smoothstep(3.8,5.5,yyP.y));
 irradiance+=yyMask*(vec3(.15,.21,.28)*(.33+yySky)+vec3(1.,.952,.846)*(.58+.47*yyLane*yyTop+1.3*max(yyWP,yyNP))*yyPower)+vec3(.47,.30,.65)*yyLed*yyPower;
 #ifdef YUM_LAMINATE
  vec3 yyRay=reflect(-geometryViewDir,geometryNormal)*mat3(viewMatrix);
  if(yyRay.y>.10&&yyMask>0.&&yyPower>0.){
   vec2 yyCeil=yyP.xz+yyRay.xz*((yyCeilingY-yyY)/yyRay.y);
   bool yyS=yyCeil.y>7.75;vec2 yyD=abs(yyCeil-vec2(-50.1,yyS?8.7:-19.5));yyD.y=abs(mod(yyD.y+1.5,3.)-1.5);
   if(yyS)yyD.x=min(yyD.x,min(abs(yyCeil.x+53.1),abs(yyCeil.x+55.5)));
   else{yyD.x=min(yyD.x,abs(yyCeil.x+46.5));if(yyCeil.y>-18.)yyD.x=min(yyD.x,abs(yyCeil.x+54.3));if(yyCeil.y>-18.&&yyCeil.y<-6.41)yyD.x=min(yyD.x,abs(yyCeil.x+57.3));}
   float yyHit=smoothstep(-20.5,-19.5,yyCeil.y)*(1.-smoothstep(4.5,5.1,yyCeil.y)+smoothstep(8.,8.7,yyCeil.y))*(1.-smoothstep(17.7,18.4,yyCeil.y)),yyF=dot(yyD,yyD);
   reflectedLight.indirectSpecular+=vec3(1.,.96,.89)*(.30*exp(-20.*yyF)+.056*exp(-2.*yyF))*yyHit*yyMask*yyPower;
  }
 #endif
#endif`;
function lighting(m,power,lam){
 if(lam)m.defines={...m.defines,YUM_LAMINATE:1,yyCeilingY:(top+tile+3.19).toFixed(3)};
 const old=m.onBeforeCompile;
 m.onBeforeCompile=function(sh,r){old.call(this,sh,r);if(sh.fragmentShader.includes(marker)){sh.uniforms.yyPower=power;sh.fragmentShader="uniform float yyPower;\n"+sh.fragmentShader.replace(marker,marker+"\n"+indirect);}};
 m.customProgramCacheKey=()=>lam?"block-l-indirect-v8-lam":"block-l-indirect-v8";
}
function kit(T,a){
 const lite=!!a.lite,power={value:1},art=createArt(T,lite),maps=wallMaps(T,lite);
 const counts={tables:0,chairs:0,stalls:0,fans:0,shopItems:0,risers:0,draws:0,triangles:0,instances:0,lights:0};
 let prng=38117823;const rand=()=>(prng=Math.imul(1664525,prng)+1013904223>>>0)/4294967296;
 const root=(h,l)=>{const q=new T.Group();q.name="Block L / "+l;q.position.y=tile;q.userData.gradeAnchor=[...anchor];(h??a.scene).add(q);return q;};
 const base=root(a.scene,"Yum Yum Cafeteria"),now=root(a.present,PR),then=root(a.after,AF);
 const cull=(par,nm,far)=>{const lod=new T.LOD(),inn=new T.Group();lod.name="Block L / "+nm;inn.name=lod.name+" / contents";lod.position.set(-51.3,1,0);inn.position.set(51.3,-1,0);lod.addLevel(inn,0);lod.addLevel(new T.Group(),far,.1);par.add(lod);return inn;};
 const roots={shell:base,salon:cull(base,"dining room",lite?44:54),detail:cull(base,"close details",lite?28:36),present:cull(now,"open counters",lite?44:54),after:cull(then,"rain traces",lite?40:50)};
 const mats=new Map(),ms={
  metal:[0,{roughness:.45,metalness:.18}],poly:[0,{roughness:.32,metalness:.035}],coat:[0,{map:maps.coat,roughness:.76}],column:[0,{map:maps.column,roughness:.6}],
  acoustic:[0,{map:maps.acoustic,roughness:.92}],ceramic:[0,{map:maps.ceramic,roughness:.5}],checker:[0,{map:maps.checker,roughness:.52}],pavers:[0,{map:maps.pavers,roughness:.66}],
  clay:[0,{map:maps.clay,roughness:.82}],rib:[0,{map:maps.rib,roughness:.6,metalness:.05}],contact:[1,{map:maps.contact,transparent:true,depthWrite:false}],
  awning:[0,{roughness:.16,transparent:true,opacity:.55,depthWrite:false}],glass:[0,{color:13561845,roughness:.12,metalness:.08,transparent:true,opacity:.165,depthWrite:false}],
  poster:[0,{map:art.map,roughness:.62,side:T.FrontSide}],screen:[1,{map:art.map,side:T.FrontSide}],lamp:[1,{}],rain:[0,{color:6914965,roughness:.14,metalness:.08,transparent:true,depthWrite:false}]
 };
 const material=k=>{
  if(mats.has(k))return mats.get(k);
  const [br,opt]=ms[k]??[0,{}],m=br?new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,side:T.DoubleSide,...opt}):new T.MeshStandardMaterial({vertexColors:true,roughness:.8,side:T.DoubleSide,...opt});
  if(m.isMeshStandardMaterial&&k!=="rain")lighting(m,power,k===PL);m.name="Block L / "+k;mats.set(k,m);return m;
 };
 const shapes={crown:new T.IcosahedronGeometry(.5,lite?0:1),box:new T.BoxGeometry(),round:rounded(T,lite),back:chairBack(T,lite),plane:new T.PlaneGeometry(),drum:new T.CylinderGeometry(.5,.5,1,lite?8:12),stem:new T.CylinderGeometry(.5,.5,1,lite?5:7,1,true),cone:new T.CylinderGeometry(.32,.5,1,lite?7:12),leaf:petal(T),blade:blade(T)};
 for(const g of Object.values(shapes)){const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++)c[i*3]=c[i*3+1]=c[i*3+2]=clamp01(.936+.135*p.getY(i));g.setAttribute("color",new T.BufferAttribute(c,3));}
 const batches=new Map(),faces=new Map(),rotors=[],quat=new T.Quaternion(),e=new T.Euler(),mat=new T.Matrix4(),pos=new T.Vector3(),dims=new T.Vector3(),vec=new T.Vector3(),axis=new T.Vector3(0,1,0),C=new T.Color();
 let lay=SH;const set=s=>{if(!roots[s])throw Error("Block L missing layer: "+s);lay=s;};
 function piece(kind,x,y,z,w,h,d,col,st=PT,yaw=0,rx=0,rz=0,rot=null){
  const key=`${lay}/${st}/${kind}`;let b=batches.get(key);if(!b)batches.set(key,b={kind,st,lay,m:[],c:[]});
  pos.set(x,y,z);dims.set(w,h,d);mat.compose(pos,rot||quat.setFromEuler(e.set(rx,yaw,rz,"YXZ")),dims);
  const idx=b.c.length,el=mat.elements;for(let i=0;i<16;i++)b.m.push(el[i]);b.c.push(col);return idx;
 }
 const box=(...v)=>piece(BX,...v),solid=(x,z,w,d,yaw=0,rg)=>a.block?.(x,z,w,d,yaw,rg),wall=(x,y,z,w,h,d,c,st=CT,yaw=0)=>{box(x,y,z,w,h,d,c,st,yaw);solid(x,z,w,d,yaw);};
 function bar(A,B,w,c,st=MT,dm=w,sh=BX){vec.set(B[0]-A[0],B[1]-A[1],B[2]-A[2]);const l=vec.length();if(l<1e-5)throw Error("Block L zero strut");quat.setFromUnitVectors(axis,vec.normalize());piece(sh,(A[0]+B[0])*.5,(A[1]+B[1])*.5,(A[2]+B[2])*.5,w,l,dm,c,st,0,0,0,quat);}
 function panel(pts,c,st=PT,uv=[0,0,1,1],br=1){
  const key=`${lay}/${st}`;let b=faces.get(key);if(!b)faces.set(key,b={st,lay,p:[],uv:[],idx:[],rgb:[]});
  const k=b.p.length/3,[l,t,r,v]=uv;C.set(c);
  for(let i=0;i<pts.length;i++){b.p.push(...pts[i]);b.uv.push(i===0||i===3?l:r,i<2?t:v);const a2=Array.isArray(br)?br[i]:br;b.rgb.push(a2*C.r,a2*C.g,a2*C.b);}
  b.idx.push(k,k+1,k+2);if(pts.length===4)b.idx.push(k,k+2,k+3);
 }
 const horizontal=(x0,x1,z0,z1,y,c,st=CR,sp=2.4,sh=1)=>panel([[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0]],c,st,[x0/sp,-z1/sp,x1/sp,-z0/sp],sh);
 function artFace(id,x,y,z,w,h,yaw=0,st="poster",col=0xffffff){
  const u=Math.cos(yaw)*w/2,v=-Math.sin(yaw)*w/2;if(!art.uv[id])throw Error("Missing authored panel: "+id);
  panel([[x-u,y-h/2,z-v],[x+u,y-h/2,z+v],[x+u,y+h/2,z+v],[x-u,y+h/2,z-v]],col,st,art.uv[id]);
 }
 const contact=(x,z,w,d,lv=4e-3)=>piece(PN,x,lv,z,w,d,1,2432806,"contact",0,-H);
 function fan(x,y,z,seed){
  pieces({piece},[[CN,x,y-.083,z,.136,.16,.136,11512220,MT],["stem",x,y-.185,z,.035,.22,.035,7695453,MT],[DR,x,y-.321,z,.228,.086,.228,11842993,MT],[CN,x,y-.383,z,.152,.046,.152,15854289,PT,0,PI]]);
  const b=counts.fans++,rot=seed*1.27;for(let n=0;n<3;n++){const th=rot+n*PI*2/3,arm=.373,i=piece("blade",x+arm*Math.cos(th),y-.327,z-arm*Math.sin(th),.487,.061,.153,13422537,PT,th,.036);rotors.push({i,b,th,x,y:y-.327,z,arm});}
 }
 const support=(id,x0,x1,z0,z1,y=0,opts={})=>a.support?.({id,x:(x0+x1)/2,z:(z0+z1)/2,w:x1-x0,d:z1-z0,y:tile+y,gradeAnchor:[...anchor],priority:8,...opts});
 function mount(l,m,nm,st,cast=true){
  m.name="Block L / "+nm;m.receiveShadow=![LM,"screen","contact"].includes(st);
  m.castShadow=cast&&m.receiveShadow&&![GL,"awning","rain","poster"].includes(st)&&(l===SH||l===SL&&!lite);
  if(st==="contact")m.renderOrder=1;else if(st===GL)m.renderOrder=3;
  m.computeBoundingBox?.();m.computeBoundingSphere?.();roots[l].add(m);counts.draws++;
  counts.triangles+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3*(m.isInstancedMesh?m.count:1);
 }
 function finish(reducedMotion){
  let fanMesh=null;
  for(const [k,b] of batches){
   const q=new T.InstancedMesh(shapes[b.kind],material(b.st),b.c.length);q.instanceMatrix.array.set(b.m);
   for(let i=0;i<b.c.length;i++)q.setColorAt(i,C.set(b.c[i]));
   counts.instances+=b.c.length;mount(b.lay,q,b.kind==="blade"?"fan rotors":k,b.st,b.kind!=="blade");
   if(b.kind==="blade"){fanMesh=q;q.instanceMatrix.setUsage(T.DynamicDrawUsage);}
  }
  for(const [k,b] of faces){const g=geo(T,b.p,b.uv,b.idx,b.rgb);g.computeBoundingBox();g.computeBoundingSphere();mount(b.lay,new T.Mesh(g,material(b.st)),k,b.st);}
  const ind=roots.present.children.find(q=>q.material?.name?.endsWith(LM))||roots.present.children[0];let last=-1;
  return t=>{
   const vis=a.present?.visible!==false;power.value=vis?clamp01(ind?.material?.opacity??1):0;
   if(!fanMesh||!Number.isFinite(t)||!vis||reducedMotion||last===t||!roots.salon.visible||fanMesh.layers.mask === 0)return;
   last=t;for(const r of rotors){const ang=r.th+t*(2.18+r.b%4*.21);pos.set(r.x+r.arm*Math.cos(ang),r.y,r.z-r.arm*Math.sin(ang));quat.setFromEuler(e.set(.036,ang,0,"YXZ"));dims.set(.487,.061,.153);fanMesh.setMatrixAt(r.i,mat.compose(pos,quat,dims));}
   fanMesh.instanceMatrix.needsUpdate=true;
  };
 }
 return{T,a,lite,counts,rand,set,piece,box,solid,wall,bar,panel,horizontal,artFace,contact,fan,support,finish};
}
export{AF,BX,CN,CR,CT,DR,GL,H,LM,MT,PI,PL,PN,PR,PT,RB,SH,SL,boxes,kit,pieces};
