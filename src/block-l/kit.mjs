import {anchor,tile} from './placement.mjs';
import {createArt,wallMaps} from './surfaces.mjs';

// In metres relative to the tiled floor. Shared primitive geometry and small,
// independently culled batches are used even on the offline/lite path.
export const PI=Math.PI, H=PI*.5;
const clamp01=x=>Math.max(0,Math.min(1,x));
function rounded(T,lite){
  const p=[],uv=[],idx=[],N=lite?1:2,n=4*(N+1);
  // A rolled edge, not a bevel drawn into the colour.
  for(const [row,[y,inset]] of [[-.5,.018],[-.30,0],[.28,0],[.50,.014]].entries()){
    for(let i=0;i<n;i++){
      const k=Math.floor(i/(N+1)),a=(k+(i%(N+1))/N)*H;
      const x=(k===0||k===3?.422:-.422)+(.078-inset)*Math.cos(a);
      const z=(k<2?.422:-.422)+(.078-inset)*Math.sin(a);
      p.push(x,y,z);uv.push(x+.5,z+.5);
      if(row){const a=(row-1)*n+i,b=(row-1)*n+(i+1)%n;idx.push(a,a+n,b,b,a+n,b+n);}
    }
  }
  for(let i=1;i<n-1;i++)idx.push(0,i,i+1,3*n,3*n+i+1,3*n+i);
  return geo(T,p,uv,idx);
}
function geo(T,p,uv,idx,rgb){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(idx);g.computeVertexNormals();
  if(rgb)g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  return g;
}
function chairBack(T,lite){
  // Independent molded, radiused shell with small vertical fan slots.
  const p=[],uv=[],idx=[],num=lite?10:14,half=num/2;
  const bands=[0,.075,.50,.62,1];
  for(let j=0;j<bands.length;j++)for(let i=0;i<=num;i++){
    const u=i/num*2-1,v=bands[j];
    const width=.426+.055*Math.min(1,v*2)-.015*v;
    const y=v*(.962-.083*u*u-.133*Math.pow(Math.abs(u),8))-.46+.045*u*u;
    p.push(u*width,y,.27*v+.24-.96*u*u);uv.push(u*.5+.5,v);
    if(!j||!i)continue;
    if(j===2&&Math.abs(i-half)<=3&&i%2===0)continue;
    const a=(j-1)*(num+1)+i-1,b=a+num+1;
    idx.push(a,a+1,b,b,a+1,b+1);
  }
  return geo(T,p,uv,idx);
}
function petal(T){
  return geo(T,[-.50,0,0,-.14,.16,-.46,.33,.11,-.29,.5,0,0,.33,.11,.29,-.14,.16,.46,0,-.18,0],
   [0,.5,.36,0,.83,.21,1,.5,.83,.79,.36,1,.5,.5],[0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6]);
}
function blade(T){
  const x=[-.62,-.51,-.15,-.11,.40,.56,.60],p=[],uv=[],idx=[];
  for(let l=0;l<x.length;l++){
    const width=[.12,.43,.485,.46,.48,.39,.11][l];
    for(const s of [-1,1]){p.push(x[l],s*.13*x[l],s*width+x[l]*.18);uv.push(x[l]+.5,(s+1)/2);}
    if(l){const b=l*2;idx.push(b-2,b-1,b+1,b+1,b,b-2);}
  }
  return geo(T,p,uv,idx);
}

// This small, analytic indirect-light term is specific to the new envelope,
// rather than misapplying the old room's baked grid to different geometry.
// It adds only reflected light: the live sun, shadows and campus probes stay
// in charge. Shift removes the powered fixtures, not the open-side daylight.
const marker='#include <lights_fragment_maps>';
const indirect=`
#if defined( RE_IndirectDiffuse )
 vec3 yyP=((vec4(geometryPosition,1.)-viewMatrix[3])*viewMatrix).xyz;
 float yyY=yyP.y;
 float yyWest=mix(-56.80,-61.20,1.-smoothstep(-7.,-6.,yyP.z));
 float yyWidthMin=min(yyP.x-yyWest,-45.85-yyP.x);
 float yyDepthMin=min(yyP.z+22.65,18.3-yyP.z);
 float yyMask=smoothstep(-.24,.6,min(yyWidthMin,yyDepthMin))*(1.-smoothstep(3.73,4.28,yyY));
 float yySky=1.-smoothstep(.2,4.05,abs(yyP.x+45.93));
 float yyTop=clamp((yyY-.2)*.32,0.,1.);
 float yyLane=.5+.5*cos(yyP.x*1.666+4.2)*cos(yyP.z*1.545);
 float yyShop=(1.-smoothstep(.45,2.6,abs(yyP.x+58.2)))*(1.-smoothstep(-5.3,-4.4,yyP.z));
 float yyLed=(1.-smoothstep(1.,6.,length(yyP.xz-vec2(-47.,12.6))))*(1.-smoothstep(3.8,5.5,yyP.y));
 vec3 yyWarm=vec3(1.,.937,.795)*(1.04+.53*yyLane*yyTop+.38*yyShop);
 vec3 yySpill=vec3(.47,.30,.65)*yyLed;
 irradiance+=yyMask*(vec3(.115,.159,.20)*(.33+yySky)+yyWarm*yyPower)+yySpill*yyPower;
#endif
`;
function lighting(m,power){
  const old=m.onBeforeCompile;
  m.onBeforeCompile=function(shader,renderer){
    old.call(this,shader,renderer);
    if(!shader.fragmentShader.includes(marker))return;
    shader.uniforms.yyPower=power;
    shader.fragmentShader='uniform float yyPower;\n'+shader.fragmentShader.replace(marker,marker+'\n'+indirect);
  };
  m.customProgramCacheKey=()=> 'block-l-indirect-v7';
}
export function kit(T,a){
  const lite=Boolean(a.lite),power={value:1},art=createArt(T,lite),maps=wallMaps(T,lite);
  const counts={tables:0,chairs:0,stalls:0,fans:0,shopItems:0,risers:0,draws:0,triangles:0,instances:0,lights:0};
  let prng=38117823;
  const rand=()=>((prng=(Math.imul(1664525,prng)+1013904223)>>>0)/4294967296);
  const root=(host,label)=>{
    const q=new T.Group();q.name='Block L / '+label;
    q.position.y=tile;q.userData.gradeAnchor=[...anchor];(host??a.scene).add(q);return q;
  };
  const base=root(a.scene,'Yum Yum Cafeteria'),now=root(a.present,'present'),then=root(a.after,'after');
  function cull(parent,name,far){
    const lod=new T.LOD(),inner=new T.Group();lod.name='Block L / '+name;inner.name=lod.name+' / contents';
    lod.position.set(-51.3,1,0);inner.position.set(51.3,-1,0);
    lod.addLevel(inner,0);lod.addLevel(new T.Group(),far,.1);parent.add(lod);return inner;
  }
  const roots={shell:base,salon:cull(base,'dining room',lite?48:61),detail:cull(base,'close details',lite?30:42),
    present:cull(now,'open counters',lite?51:65),after:cull(then,'rain traces',lite?46:58)};
  const materials=new Map();
  function material(kind){
    if(materials.has(kind))return materials.get(kind);
    const standard=(opt={})=>new T.MeshStandardMaterial({vertexColors:true,roughness:.8,side:T.DoubleSide,...opt});
    const bright=(opt={})=>new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,side:T.DoubleSide,...opt});
    let m;
    switch(kind){
      case 'metal':m=standard({roughness:.45,metalness:.18});break;
      case 'poly':m=standard({roughness:.32,metalness:.035});break;
      case 'coat':m=standard({map:maps.coat,roughness:.76});break;
      case 'column':m=standard({map:maps.column,roughness:.6});break;
      case 'ceramic':m=standard({map:maps.ceramic,roughness:.5});break;
      case 'checker':m=standard({map:maps.checker,roughness:.52});break;
      case 'pavers':m=standard({map:maps.pavers,roughness:.66});break;
      case 'clay':m=standard({map:maps.clay,roughness:.82});break;
      case 'rib':m=standard({map:maps.rib,roughness:.60,metalness:.05});break;
      case 'contact':m=bright({map:maps.contact,transparent:true,depthWrite:false});break;
      case 'glass':m=standard({color:0xceeff5,roughness:.12,metalness:.08,transparent:true,opacity:.165,depthWrite:false});break;
      case 'poster':m=standard({map:art.map,roughness:.62,side:T.FrontSide});break;
      case 'screen':m=bright({map:art.map,side:T.FrontSide});break;
      case 'lamp':m=bright();break;
      case 'rain':m=standard({color:0x698395,roughness:.14,metalness:.08,transparent:true,depthWrite:false});break;
      default:m=standard();
    }
    if(m.isMeshStandardMaterial&&kind!=='rain')lighting(m,power);
    m.name='Block L / '+kind;materials.set(kind,m);return m;
  }
  const shapes={box:new T.BoxGeometry(),round:rounded(T,lite),back:chairBack(T,lite),plane:new T.PlaneGeometry(),
    drum:new T.CylinderGeometry(.5,.5,1,lite?8:12),stem:new T.CylinderGeometry(.5,.5,1,lite?5:7,1,true),
    cone:new T.CylinderGeometry(.32,.5,1,lite?7:12),leaf:petal(T),blade:blade(T)};
  for(const g of Object.values(shapes)){
    const p=g.attributes.position,c=[];
    for(let i=0;i<p.count;i++){const light=clamp01(.936+.135*p.getY(i));c.push(light,light,light);}
    g.setAttribute('color',new T.Float32BufferAttribute(c,3));
  }
  const batches=new Map(),faces=new Map(),rotors=[];
  const quat=new T.Quaternion(),e=new T.Euler(),mat=new T.Matrix4(),pos=new T.Vector3(),dims=new T.Vector3(),vec=new T.Vector3(),axis=new T.Vector3(0,1,0),C=new T.Color();
  let layer='shell';
  const set=s=>{if(!roots[s])throw Error('Block L missing layer: '+s);layer=s;};
  function piece(kind,x,y,z,w,h,d,col,style='paint',yaw=0,rx=0,rz=0,rotation=null){
    const key=layer+'/'+style+'/'+kind;
    if(!batches.has(key))batches.set(key,{kind,style,layer,items:[]});
    const b=batches.get(key);pos.set(x,y,z);dims.set(w,h,d);
    const q=rotation||quat.setFromEuler(e.set(rx,yaw,rz,'YXZ'));
    const i=b.items.length;b.items.push([mat.compose(pos,q,dims).clone(),col]);return i;
  }
  const box=(...v)=>piece('box',...v);
  const solid=(x,z,w,d,yaw=0)=>a.block?.(x,z,w,d,yaw);
  const wall=(x,y,z,w,h,d,c,style='coat',yaw=0)=>{box(x,y,z,w,h,d,c,style,yaw);solid(x,z,w,d,yaw);};
  function bar(A,B,w,c,style='metal',diam=w,shape='box'){
    const [x,y,z]=A,[u,v,s]=B;
    vec.set(u-x,v-y,s-z);const len=vec.length();if(len<.00001)throw Error('Block L zero strut');
    quat.setFromUnitVectors(axis,vec.normalize());
    piece(shape,(x+u)*.5,(y+v)*.5,(z+s)*.5,w,len,diam,c,style,0,0,0,quat);
  }
  function panel(pts,c,style='paint',uv=[0,0,1,1],brightness=1){
    const key=layer+'/'+style;
    if(!faces.has(key))faces.set(key,{style,layer,p:[],uv:[],idx:[],rgb:[]});
    const b=faces.get(key),k=b.p.length/3;
    const [l,t,r,v]=uv;
    C.set(c);
    for(let i=0;i<pts.length;i++){
      b.p.push(...pts[i]);b.uv.push(i===0||i===3?l:r,i<2?t:v);
      const a=Array.isArray(brightness)?brightness[i]:brightness;
      b.rgb.push(a*C.r,a*C.g,a*C.b);
    }
    b.idx.push(k,k+1,k+2);if(pts.length===4)b.idx.push(k,k+2,k+3);
  }
  function horizontal(x0,x1,z0,z1,y,c,style='ceramic',span=2.4,shade=1){
    panel([[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0]],c,style,[x0/span,-z1/span,x1/span,-z0/span],shade);
  }
  function artFace(id,x,y,z,w,h,yaw=0,style='poster',color=0xffffff){
    const u=Math.cos(yaw)*w/2,v=-Math.sin(yaw)*w/2,top=y+h/2,bottom=y-h/2;
    if(!art.uv[id])throw Error('Missing authored panel: '+id);
    panel([[x-u,bottom,z-v],[x+u,bottom,z+v],[x+u,top,z+v],[x-u,top,z-v]],color,style,art.uv[id]);
  }
  function contact(x,z,w,d,level=.004){
    piece('plane',x,level,z,w,d,1,0x251f26,'contact',0,-H);
  }
  function fan(x,y,z,seed){
    piece('cone',x,y-.083,z,.136,.16,.136,0xafa99c,'metal');
    piece('stem',x,y-.185,z,.035,.22,.035,0x756c5d,'metal');
    piece('drum',x,y-.321,z,.228,.086,.228,0xb4b5b1,'metal');
    piece('cone',x,y-.383,z,.152,.046,.152,0xf1ead1,'paint',0,PI);
    const b=counts.fans++;const rot=seed*1.27;
    for(let n=0;n<3;n++){
      const theta=rot+n*PI*2/3,arm=.373;
      const i=piece('blade',x+arm*Math.cos(theta),y-.327,z-arm*Math.sin(theta),.487,.061,.153,0xcccfc9,'paint',theta,.036);
      rotors.push({i,b,theta,x,y:y-.327,z,arm});
    }
  }
  function support(id,x0,x1,z0,z1,y=0,opts={}){
    a.support?.({id,x:(x0+x1)/2,z:(z0+z1)/2,w:x1-x0,d:z1-z0,y:tile+y,gradeAnchor:[...anchor],priority:8,...opts});
  }
  function mount(layer,mesh,name,style,cast=true){
    mesh.name='Block L / '+name;
    mesh.receiveShadow=!['lamp','screen','contact'].includes(style);
    mesh.castShadow=cast&&mesh.receiveShadow&&!['glass','rain','poster'].includes(style)&&
      (layer==='shell'||layer==='salon'&&!lite);
    if(style==='contact')mesh.renderOrder=1;
    if(style==='glass')mesh.renderOrder=3;
    mesh.computeBoundingBox?.();mesh.computeBoundingSphere?.();
    roots[layer].add(mesh);counts.draws++;
    counts.triangles+=(mesh.geometry.index?.count??mesh.geometry.attributes.position.count)/3*(mesh.isInstancedMesh?mesh.count:1);
  }
  function finish(reducedMotion){
    let fanMesh=null;
    for(const [key,b]of batches){
      const {kind,style,items,layer}=b;
      const g=shapes[kind],q=new T.InstancedMesh(g,material(style),items.length);
      for(let i=0;i<items.length;i++){
        const [transform,col]=items[i];q.setMatrixAt(i,transform);q.setColorAt(i,C.set(col));
      }
      counts.instances+=items.length;
      mount(layer,q,kind==='blade'?'fan rotors':key,style,kind!=='blade');
      if(kind==='blade'){fanMesh=q;q.instanceMatrix.setUsage(T.DynamicDrawUsage);}
    }
    for(const [key,b]of faces){
      const g=geo(T,b.p,b.uv,b.idx,b.rgb);g.computeBoundingBox();g.computeBoundingSphere();
      mount(b.layer,new T.Mesh(g,material(b.style)),key,b.style);
    }
    // The main timeline may clone the present material; read the actual
    // mounted opacity so the lanterns dim without a one-frame snap.
    const indicator=roots.present.children.find(q=>q.material?.name?.endsWith('lamp'))||roots.present.children[0];
    let last=-1;
    return t=>{
      const visible=a.present?.visible!==false;
      power.value=visible?Math.max(0,Math.min(1,indicator?.material?.opacity??1)):0;
      if(!fanMesh||!Number.isFinite(t)||!visible||reducedMotion||last===t||!roots.salon.visible)return;
      last=t;
      for(const r of rotors){
        const ang=r.theta+t*(2.18+(r.b%4)*.21);
        pos.set(r.x+r.arm*Math.cos(ang),r.y,r.z-r.arm*Math.sin(ang));
        quat.setFromEuler(e.set(.036,ang,0,'YXZ'));dims.set(.487,.061,.153);
        fanMesh.setMatrixAt(r.i,mat.compose(pos,quat,dims));
      }
      fanMesh.instanceMatrix.needsUpdate=true;
    };
  }
  return {T,a,lite,counts,rand,set,piece,box,solid,wall,bar,panel,horizontal,artFace,contact,fan,support,finish};
}
