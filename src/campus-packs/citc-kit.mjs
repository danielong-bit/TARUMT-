// Original renderer for the walkable Cyber Centre. No imported texture, web
// font, per-frame callback, new global light, mirror pass or scene readback.
// Local X is +u, local Z is +v. The parent applies the final campus grade.
import {citcAtlas,rectFor} from './citc-art.mjs';
import {CITC} from './citc-coordinates.mjs';
import {reflection,citcGlass} from './citc-optics.mjs';

function cushion(T) {
  // Soft corners on bright modular seats without a heavy rounded-box import.
  const p=[],idx=[],color=[],uv=[];
  for(const y of [-.5,-.38,.38,.5]){
    const t=Math.abs(y)>.48?.444:.5;
    for(let i=0;i<8;i++){
      const x=[-1,-.77,.77,1,1,.77,-.77,-1][i]*t;
      const z=[.77,1,1,.77,-.77,-1,-1,-.77][i]*t;
      const a=y<-.42?.60:y>.42?1:.86+.22*y;
      p.push(x,y,z);color.push(a,a,a);uv.push(.5+x,.5+z);
    }
  }
  for(let j=0;j<3;j++)for(let i=0;i<8;i++){
    const a=8*j+i,b=8*j+(i+1)%8;idx.push(a,b,b+8,a,b+8,a+8);
  }
  for(let i=1;i<=6;i++)idx.push(0,i+1,i,24,24+i,25+i);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setAttribute('color',new T.Float32BufferAttribute(color,3));
  g.setIndex(idx);g.computeVertexNormals();
  return g;
}

function setupPlaster(T) {
  const m=new T.MeshStandardMaterial({name:'CITC · painted plaster and furniture',
    roughness:.67,metalness:.025,vertexColors:true});
  // A soft local light field suggests skylight bounce on the inward walls.
  // Coordinates are model-local so the result survives grading and instancing.
  m.customProgramCacheKey=()=> 'citc-roof-bounce-3';
  m.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 vCitcLocal;\n'+s.vertexShader.replace('#include <project_vertex>',[
      '#ifdef USE_INSTANCING',
      ' vCitcLocal=(instanceMatrix*vec4(transformed,1.)).xyz;',
      '#else',' vCitcLocal=transformed;','#endif','#include <project_vertex>'
    ].join('\n'));
    s.fragmentShader='varying vec3 vCitcLocal;\n'+s.fragmentShader.replace('#include <opaque_fragment>',[
      'float skylit=1.0-smoothstep(2.0,10.0,abs(vCitcLocal.x-.65));',
      'skylit*=1.0-smoothstep(9.,16.,abs(vCitcLocal.z));',
      'vec3 nw=inverseTransformDirection(normal,viewMatrix);',
      'float upward=.23+.77*smoothstep(-.56,.62,nw.y);',
      'float foot=.74+.26*smoothstep(.07,.63,vCitcLocal.y);',
      'float bounce=(.058+skylit*.185)*upward*foot;',
      'outgoingLight*=mix(.92,1.,smoothstep(-.8,.32,nw.y));',
      'outgoingLight+=diffuseColor.rgb*bounce*vec3(.89,.95,1.);',
      '#include <opaque_fragment>'
    ].join('\n'));
  };
  return m;
}

function contactTexture(T) {
  const n=64,data=new Uint8Array(n*n*4);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const k=4*(j*n+i),u=Math.abs((i+.5)/n-.5)*2,v=Math.abs((j+.5)/n-.5)*2;
    const fade=Math.max(0,1-Math.pow(u,3.35)-Math.pow(v,3.35));
    data[k]=data[k+1]=data[k+2]=255;data[k+3]=Math.round(115*fade*fade);
  }
  const t=new T.DataTexture(data,n,n);
  t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;
  t.needsUpdate=true;return t;
}

function tileShader(T,lite) {
  const m=new T.MeshStandardMaterial({name:'CITC · polished jointed tile',
    color:0xffffff,roughness:.43,metalness:.026,vertexColors:true});
  m.customProgramCacheKey=()=> 'citc-reflected-tiles-4-'+lite;
  m.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 vCitcTile;\n'+s.vertexShader.replace('#include <project_vertex>',
      'vCitcTile=transformed;\n#include <project_vertex>');
    // Analytical grout with screen-space antialiasing. Swathes of indirect
    // light align with the skylight and corridor openings, not a photo target.
    s.fragmentShader='varying vec3 vCitcTile;\n'+s.fragmentShader.replace('#include <opaque_fragment>',[
      'vec2 kmp=(vCitcTile.xz-vec2(.65,0.))/.81;',
      'vec2 kp=abs(fract(kmp+.5)-.5);',
      'vec2 ka=max(vec2(.002),fwidth(kmp));',
      'vec2 ki=vec2(1.0)-smoothstep(vec2(.001),ka*.75+.005,kp);',
      'float kj=max(ki.x*min(1.,.009/ka.x),ki.y*min(1.,.009/ka.y));',
      'float kt=1.-smoothstep(2.55,6.3,abs(vCitcTile.x-.65));',
      'kt*=1.-smoothstep(10.,14.,abs(vCitcTile.z));',
      'vec2 kl=floor(kmp+.5);',
      'float kn=fract(sin(mod(dot(kl,vec2(12.9898,78.233)),6.2831853))*43758.5453);',
      'float wear=.5+.5*sin(vCitcTile.x*.91+sin(vCitcTile.z*.63));',
      'outgoingLight*=.925+.066*kn+.032*wear;',
      'outgoingLight+=diffuseColor.rgb*(.061+.122*kt)*vec3(.91,.96,1.);',
      lite?'':reflection,
      'outgoingLight*=1.-.23*kj;',
      '#include <opaque_fragment>'
    ].join('\n'));
  };
  return m;
}

export function makeCitcKit(k) {
  const {T,a,lite,anchor,angle,world}=k;
  // One rigid datum for the Cyber Centre, independent of the approach grade.
  const gradeAnchor=Object.freeze([...anchor]);
  const stats={draws:0,triangles:0,instances:0,stations:0,levels:{},glassPanels:0};
  const collision=[],surfaces=[],labels=[];
  const atlas=citcAtlas(T,lite);
  const group=(target,n,range)=>{
    const outer=new T.LOD(),inside=new T.Group();
    outer.name='CITC · '+n;inside.name=outer.name+' / detail';
    outer.position.set(anchor[0],0,anchor[1]);outer.rotation.y=angle;
    outer.addLevel(inside,0);outer.addLevel(new T.Group(),range,.11);
    target.add(outer);return inside;
  };
  const layers={
    room:group(a.scene,'interiors',lite?44:62),
    lamp:group(a.present||a.scene,'active displays',lite?42:57),
    aged:group(a.after||a.scene,'after the rains',lite?43:58)
  };
  const mat={
    body:setupPlaster(T),tile:tileShader(T,lite),
    glass:citcGlass(T),
    glow:new T.MeshBasicMaterial({name:'CITC · diffuse lighting panels',vertexColors:true,toneMapped:false}),
    print:new T.MeshBasicMaterial({name:'CITC · hand-authored signage',map:atlas,vertexColors:true,toneMapped:false}),
    screen:new T.MeshBasicMaterial({name:'CITC · locally drawn displays',map:atlas,vertexColors:true,toneMapped:false}),
    shade:new T.MeshBasicMaterial({name:'CITC · floor contact',vertexColors:true,transparent:true,
      map:contactTexture(T),depthWrite:false,forceSinglePass:true,toneMapped:false}),
    leaf:new T.MeshStandardMaterial({name:'CITC · weathered foliage',vertexColors:true,roughness:.92,side:T.DoubleSide}),
  };
  const shapes={box:new T.BoxGeometry(),soft:cushion(T),leg:new T.CylinderGeometry(.5,.5,1,lite?5:8),
    pod:new T.CylinderGeometry(.5,.5,1,8,1,false,Math.PI/8)};
  for(const geometry of [shapes.box,shapes.leg,shapes.pod]){
    const p=geometry.attributes.position,c=[];
    for(let i=0;i<p.count;i++){
      const q=.89+.15*p.getY(i)+.04*geometry.attributes.normal.getY(i);
      c.push(q,q,q);
    }
    geometry.setAttribute('color',new T.Float32BufferAttribute(c,3));
  }
  const matrix=new T.Matrix4(),rot=new T.Quaternion(),position=new T.Vector3();
  const size=new T.Vector3(),euler=new T.Euler(),color=new T.Color(),dir=new T.Vector3(),up=new T.Vector3(0,1,0);
  const units=new Map(),surfs=new Map();
  function queue(shape,col,kind,phase){
    const id=phase+' / '+kind+' / '+shape;
    if(!units.has(id))units.set(id,{id,shape,kind,phase,items:[]});
    units.get(id).items.push([matrix.clone(),col]);
    stats.instances++;
  }
  function part(shape,u,y,v,w,h,d,col,yaw=0,kind='body',phase='room',rx=0,rz=0) {
    if(!(w>0&&h>0&&d>0))throw Error('Invalid CITC part '+[shape,u,y,v,w,h,d]);
    rot.setFromEuler(euler.set(rx,yaw,rz,'YXZ'));
    matrix.compose(position.set(u,y,v),rot,size.set(w,h,d));
    queue(shape,col,kind,phase);
  }
  const box=(...p)=>part('box',...p);
  function beam(from,to,r,col,kind='body',phase='room',depth=r) {
    dir.set(to[0]-from[0],to[1]-from[1],to[2]-from[2]);
    const length=dir.length();if(length<.0001)throw Error('Invalid CITC beam');
    rot.setFromUnitVectors(up,dir.normalize());
    matrix.compose(position.set((from[0]+to[0])/2,(from[1]+to[1])/2,(from[2]+to[2])/2),
      rot,size.set(r,length,depth));
    queue('box',col,kind,phase);
  }
  function contact(u,v,w,d,minY,maxY,why,yaw=0){
    if(!(w>0&&d>0&&minY<maxY))throw Error('Invalid CITC contact '+why);
    const [x,z]=world(u,v);
    const b={x,z,w,d,yaw:angle+yaw,minY,maxY,why,gradeAnchor};
    collision.push(b);a.block(x,z,w,d,b.yaw,{minY,maxY,gradeAnchor});
  }
  function wall(u,v,w,d,y,end,col,why='partition') {
    box(u,(y+end)/2,v,w,end-y,d,col);contact(u,v,w,d,y,end,why);
  }
  function support({id,u,v,w,d,y,priority=12}) {
    const [x,z]=world(u,v),s={id,x,z,w,d,y,yaw:angle,priority,gradeAnchor};
    surfaces.push(s);a.support({...s});
  }
  function quad(points,col,kind='body',phase='room',rect=[0,0,1,1],shades=null){
    const id=phase+' / '+kind;
    if(!surfs.has(id))surfs.set(id,{id,kind,phase,p:[],uv:[],c:[],idx:[]});
    const s=surfs.get(id),base=s.p.length/3;
    const [x,y,w,h]=rect;
    color.set(col);
    for(let i=0;i<4;i++){
      const t=shades?shades[i]:1;
      s.p.push(...points[i]);
      s.uv.push(x+(i===1||i===2?w:0),y+(i>1?h:0));
      s.c.push(color.r*t,color.g*t,color.b*t);
    }
    s.idx.push(base,base+1,base+2,base,base+2,base+3);
    if(kind==='glass')stats.glassPanels++;
  }
  function face(u,y,v,w,h,col,yaw=0,kind='body',phase='room',rect=undefined,gradient=null) {
    const dx=Math.cos(yaw)*w*.5,dz=-Math.sin(yaw)*w*.5,b=y-h/2,t=y+h/2;
    quad([[u-dx,b,v-dz],[u+dx,b,v+dz],[u+dx,t,v+dz],[u-dx,t,v-dz]],col,kind,phase,rect,gradient);
  }
  function top(u,y,v,w,d,col,kind='body',phase='room',gradient=null,yaw=0){
    const p=(i,j)=>[u+Math.cos(yaw)*i+Math.sin(yaw)*j,y,v+Math.cos(yaw)*j-Math.sin(yaw)*i];
    quad([p(-w/2,d/2),p(w/2,d/2),p(w/2,-d/2),p(-w/2,-d/2)],col,kind,phase,undefined,gradient);
  }
  function sticker(key,u,y,v,w,h,yaw=0,display=false){
    if(!display)labels.push({key,u,y,v,w,h,yaw});
    face(u,y,v,w,h,0xffffff,yaw,display?'screen':'print',display?'lamp':'room',rectFor(key));
  }
  function shade(u,y,v,w,d,yaw=0){top(u,y+.007,v,w,d,0x3c3c38,'shade','room',null,yaw);}
  function emit(o,b,n) {
    o.name='CITC · '+b.id;
    o.castShadow=false;
    o.receiveShadow=b.kind==='body'||b.kind==='tile'||b.kind==='leaf';
    if(b.kind==='shade')o.renderOrder=1;
    if(b.kind==='glass')o.renderOrder=4;
    o.computeBoundingSphere?.();layers[b.phase].add(o);
    stats.draws++;stats.triangles+=n;
    stats.levels[b.phase]=(stats.levels[b.phase]||0)+n;
  }
  function finish() {
    for(const b of units.values()){
      const g=shapes[b.shape],o=new T.InstancedMesh(g,mat[b.kind],b.items.length);
      b.items.forEach(([M,col],i)=>{o.setMatrixAt(i,M);o.setColorAt(i,color.set(col));});
      emit(o,b,(g.index?.count??g.attributes.position.count)/3*b.items.length);
    }
    for(const b of surfs.values()){
      const g=new T.BufferGeometry();
      for(const [name,arr,n] of [['position',b.p,3],['uv',b.uv,2],['color',b.c,3]])
        g.setAttribute(name,new T.Float32BufferAttribute(arr,n));
      g.setIndex(b.idx);g.computeVertexNormals();g.computeBoundingSphere();emit(new T.Mesh(g,mat[b.kind]),b,b.idx.length/3);
    }
    return {stats,collision,surfaces,labels,datum:CITC.floor};
  }
  return {T,stats,lite,box,part,beam,contact,wall,support,quad,face,top,sticker,shade,finish};
}
