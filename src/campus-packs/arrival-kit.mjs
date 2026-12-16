import {labelRect} from './arrival-materials.mjs';

// All three buildings use a right-handed local elevation: u along the facade,
// v out towards the public approach. Collider transforms match Three's Y yaw.
const TAU=Math.PI*2, up=.089;
export function arrivalKit(T,a,materials,zone,anchor,angle,seed){
  const [X,Z]=anchor,C=Math.cos(angle),S=Math.sin(angle),lite=!!a.lite;
  const world=(u,v)=>[X+C*u+S*v,Z+C*v-S*u];
  const ground=(x,z)=>[C*(x-X)-S*(z-Z),S*(x-X)+C*(z-Z)];
  const rng=()=>((seed=Math.imul(seed,1103515245)+12345>>>0) / 4294967296);
  const makeLayer=(target,id,far=0)=>{
    const g=new T.Group();g.name='Arrival · '+zone+' / '+id;
    const mount=far?new T.LOD():g;
    if(far){mount.name=g.name+' · LOD';mount.addLevel(g,0);mount.addLevel(new T.Group(),far,.14);}
    mount.position.set(X,0,Z);mount.rotation.y=angle;target.add(mount);return g;
  };
  const layers={shell:makeLayer(a.scene,'structure'),close:makeLayer(a.scene,'approach',lite?46:62),
    now:makeLayer(a.present||a.scene,'present day',lite?49:61),after:makeLayer(a.after||a.scene,'overgrowth',lite?56:72)};
  let layer='shell', elevatedPad=null;
  function onPad(point,fn){const prev=elevatedPad;elevatedPad=point;try{return fn();}finally{elevatedPad=prev;}}
  function set(v){if(!layers[v])throw Error('Unknown layer '+v);layer=v;}
  function inLayer(name,fn){const prev=layer;layer=name;fn();layer=prev;}
  const shape={box:new T.BoxGeometry(),pole:new T.CylinderGeometry(.5,.5,1,lite?6:8),
    coin:new T.CylinderGeometry(.5,.5,1,lite?16:28),taper:new T.CylinderGeometry(.5,.345,1,lite?8:11),
    bud:new T.IcosahedronGeometry(.5,0)};
  for(const g of Object.values(shape)){
    const p=g.attributes.position,c=[];
    for(let j=0;j<p.count;j++){
      const v=Math.min(1,.947+.12*p.getY(j));c.push(v,v,v);
    }
    g.setAttribute('color',new T.Float32BufferAttribute(c,3));
  }
  const V=new T.Vector3(),rot=new T.Quaternion(),E=new T.Euler(),M=new T.Matrix4(),scale=new T.Vector3();
  const dir=new T.Vector3(),upV=new T.Vector3(0,1,0),color=new T.Color(),batches=new Map(),faces=new Map();
  const labels=[],collision=[],stats={draws:0,triangles:0,instances:0,levels:{}};
  function queue(shape,finish,col){
    const id=[layer,finish,shape].join(' / ');
    if(!batches.has(id))batches.set(id,{id,layer,shape,finish,items:[]});
    batches.get(id).items.push([M.clone(),col,M.elements[13]>2.6?elevatedPad:null]);stats.instances++;
  }
  function part(shape,u,y,v,w,h,d,col,yaw=0,finish='wall',rx=0,rz=0){
    if(!(w>0&&d>0&&h>0))throw Error('Invalid '+zone+' dimensions: '+[u,y,v,w,h,d]);
    rot.setFromEuler(E.set(rx,yaw,rz,'YXZ'));M.compose(V.set(u,y,v),rot,scale.set(w,h,d));queue(shape,finish,col);
  }
  const box=(...args)=>part('box',...args);
  function beam(p,t,d,col,kind='pole',style='wall',flat=d){
    dir.set(t[0]-p[0],t[1]-p[1],t[2]-p[2]);const l=dir.length();if(l<.0001)return;
    rot.setFromUnitVectors(upV,dir.normalize());M.compose(V.set((p[0]+t[0])/2,(p[1]+t[1])/2,(p[2]+t[2])/2),rot,scale.set(d,l,flat));
    queue(lite&&kind==='pole'&&d<.176?'box':kind,style,col);
  }
  function block(u,v,w,d,why,yaw=0){
    const [x,z]=world(u,v);const b={x,z,w,d,yaw:yaw+angle,why};
    a.block(x,z,w,d,b.yaw);collision.push(b);
  }
  function solid(u,y,v,w,h,d,col,why,yaw=0,style='wall'){
    box(u,y,v,w,h,d,col,yaw,style);block(u,v,w,d,why,yaw);
  }
  function surface(style,points,col,rect=[0,0,1,1],shades=null){
    const id=layer+' / '+style;
    if(!faces.has(id))faces.set(id,{id,layer,finish:style,p:[],uv:[],c:[],index:[]});
    const b=faces.get(id),base=b.p.length/3,[x,y,w,h]=rect;
    color.set(col);
    for(let i=0;i<points.length;i++){
      const k=shades?shades[i]:1;
      b.p.push(...points[i]);b.c.push(color.r*k,color.g*k,color.b*k);
      b.uv.push(x+(i===1||i===2?w:0),y+(i>1?h:0));
    }
    b.index.push(base,base+1,base+2);if(points.length===4)b.index.push(base,base+2,base+3);
  }
  function face(style,u,y,v,w,h,col,yaw=0,rect=[0,0,1,1],shading=null){
    const dx=w*.5*Math.cos(yaw),dz=-w*.5*Math.sin(yaw),b=y-h/2,t=y+h/2;
    surface(style,[[u-dx,b,v-dz],[u+dx,b,v+dz],[u+dx,t,v+dz],[u-dx,t,v-dz]],col,rect,shading);
  }
  function top(u,v,w,d,col,y=up,style='wall',rect=[0,0,1,1],shades=null){
    const l=u-w*.5,r=u+w*.5,b=v-d*.5,f=v+d*.5;
    surface(style,[[l,y,f],[r,y,f],[r,y,b],[l,y,b]],col,rect,shades);
  }
  function label(id,u,y,v,w,h,yaw=0){
    labels.push({id,u,y,v,w,h,yaw});face('text',u,y,v,w,h,0xffffff,yaw,labelRect(id));
  }
  // The lower, desaturated edge is part of the mesh rather than static floor
  // imagery; fine tile grooves are culled along with other detail.
  function tiles(u,v,w,d,cols,rows,palette,base=0x706960,y=up){
    top(u,v,w,d,base,y);
    inLayer('close',()=>{
      const dx=w/cols,dz=d/rows;
      for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
        const c=palette[Math.floor(rng()*palette.length)],s=1-(j===0?.13:0)-(i===0||i===cols-1?.05:0);
        top(u-w/2+(i+.5)*dx,v-d/2+(j+.5)*dz,dx-.012,dz-.012,c,y+.009,'wall',[0,0,1,1],[s,s,s*.96,s*.96]);
      }
    });
  }
  function pillar(u,v,w,d,height,col,why='pier'){
    solid(u,height*.5,v,w,height,d,col,why);
    box(u,.136,v,w+.047,.135,d+.047,0x77736a);
    box(u,height-.055,v,w+.095,.11,d+.095,0xada99d);
  }
  function bar(a,b,h,r,c){beam([a[0],h,a[1]],[b[0],h,b[1]],r,c,'pole','metal');}
  function rail(ax,az,bx,bz,h,steps,c=0xd0d1c6,why='rail',horizontal=[.31,.62,.95]){
    const l=Math.hypot(bx-ax,bz-az);
    block((ax+bx)/2,(az+bz)/2,l+.05,.064,why,Math.atan2(az-bz,bx-ax));
    for(let i=0;i<=steps;i++)box(ax+(bx-ax)*i/steps,h/2+.055,az+(bz-az)*i/steps,.053,h,.053,c,0,'metal');
    for(const q of horizontal)bar([ax,az],[bx,bz],h*q+.06,.038,c);
  }
  function doors(u,v,w,h,n,color=0x516e71,trim=0xb1b6ac){
    const dx=w/n;
    box(u,h/2+.07,v,w,h,.106,0x253b43);
    for(let i=0;i<n;i++){
      const x=u-w*.5+dx*(i+.5);
      box(x,h/2+.075,v+.067,dx-.044,h-.12,.032,i%3?color:0x435c5d,0,'glass');
      box(x-dx*.5,h/2+.07,v+.094,.04,h,.069,trim,0,'metal');
    }
    for(const y of [.13,h*.86,h+.048])box(u,y,v+.095,w,.069,.074,trim,0,'metal');
    box(u+w*.5,h*.5+.07,v+.094,.044,h,.07,trim,0,'metal');
    for(const s of [-1,1]){
      beam([u+.105*s,.91,v+.189],[u+.105*s,1.48,v+.189],.031,trim,'pole','metal');
      for(const y of [.93,1.46])box(u+.105*s,y,v+.145,.029,.031,.093,trim,0,'metal');
    }
    box(u,.098,v+.106,w+.04,.037,.26,trim,0,'metal');
  }
  // Planar leaf sprays intersect a small opaque core in different planes.
  // Branches and crown geometry, not camera billboards, remain visible edge-on.
  function crown(x,y,z,w,h,d,c=0x57733e,t=0,core=true){
    if(core)part('bud',x,y,z,w*.66,h*.52,d*.61,0x3c582e,t,'leaf');
    const count=lite?3:5;
    for(let i=0;i<count;i++){
      const a=t+Math.PI*i/count,dx=Math.cos(a),dz=-Math.sin(a);
      const span=Math.hypot(w*dx,d*dz)*.705,dy=h*(.66+.12*Math.sin(i*4.1+t));
      const u=x-.15*w*dz*Math.cos(i*2.58),v=z+.15*d*dx*Math.sin(i*1.91);
      const slant=.21*Math.cos(t+i*2.175),y0=y-dy*.87,y1=y+dy*1.13;
      const p=(s,Y,skew)=>[u+dx*s*span+skew*dz*w,Y,v+dz*s*span-skew*dx*d];
      surface('spray',[p(-1,y0,-slant),p(1,y0,-slant),p(1,y1,slant),p(-1,y1,slant)],
        c,[0,0,1,1],[.47,.55,1.24,1.12]);
    }
  }
  function flankBush(x,y,z,w,h,d,c=0x567a34,t=0){
    crown(x,y,z,w,h,d,c,t);
    inLayer('close',()=>{
      const n=lite?4:10;
      for(let j=0;j<n;j++){
        const a=j*TAU/n+t,dx=Math.cos(a),dz=Math.sin(a),dy=.17*Math.cos(j*2.58+t);
        face('spray',x+dx*w*.338,y+dy*h,z+dz*d*.327,w*.71,h*.85,c,
          Math.PI*.5-a,[0,0,1,1],[.56,.68,1.12,1.24]);
      }
    });
  }
  function pot(u,v,scale=1,base=up){
    const s=scale;
    part('taper',u,base+.217*s,v,.502*s,.434*s,.502*s,0xb77650);
    part('pole',u,base+.425*s,v,.516*s,.059*s,.516*s,0xe2a67e);
    part('pole',u,base+.455*s,v,.456*s,.02*s,.456*s,0x50402e);
    block(u,v,.45*s,.45*s,'palm tub');
    const leaves=lite?13:23;
    for(let i=0;i<leaves;i++){
      const a=i*2.3999,dx=Math.cos(a),dz=Math.sin(a),h=.72+rng()*.81,r=.21+rng()*.27;
      const col=[0x719451,0x435e31,0x88a555,0x385836,0x56753a][i%5];
      const mid=[u+dx*.45*r*s,base+(h+.05)*s,v+dz*r*.45*s];
      const p=[u+dx*.077*s,base+.407*s,v+dz*.077*s],t=[u+dx*r*s,base+(h-.11+rng()*.32)*s,v+dz*r*s];
      const l=[mid[0]+dz*.045*s,mid[1],mid[2]-dx*.045*s],b=[mid[0]-dz*.041*s,mid[1]+.027*s,mid[2]+dx*.041*s];
      const tip=[t[0]+dx*.087*s,t[1]-.071*s,t[2]+dz*.087*s];
      surface('leaf',[p,l,tip,b],col,[0,0,1,1],[.53,.84,1.18,.94]);
      if(i%3===1){
        for(let j=-2;j<=2;j++){
          const phi=a+.278*j;
          const fx=Math.cos(phi),fz=Math.sin(phi),len=s*(.26+.071*Math.cos(3*i+j));
          const F=[mid[0]+len*fx,mid[1]-.098*s,mid[2]+len*fz];
          surface('leaf',[mid,[mid[0]+len*.5*fx+.026*fz,mid[1]+.077*s,mid[2]+len*.5*fz-.026*fx],F,
            [mid[0]+len*.5*fx-.026*fz,mid[1]+.069*s,mid[2]+len*.5*fz+.026*fx]],
            i%2?0x86a750:0x5e8440,[0,0,1,1],[.66,1.15,.72,1]);
        }
      }
    }
  }
  function hedge(u,v,w,d,h,c=0x526635){
    box(u,.145,v,w,.238,d,0xb5aea0);
    block(u,v,w,d,'boundary planting');
    box(u,.24+h*.37,v,w-.04,h*.73,d-.04,c,0,'leaf');
    const n=Math.ceil(w/.38);
    inLayer('close',()=>{
      for(let j=0;j<Math.ceil(.76*n);j++){
        const x=u-w/2+(j+.5)*w/Math.ceil(.76*n),a=.2*Math.sin(3.6*j);
        face('spray',x,.24+h*.614,v+d*.5,.917,h*1.188,j%3?0x708e3e:0x637e31,a,[0,0,1,1],[.46,.55,1.23,1.10]);
      }
    });
    for(let i=0;i<n;i++)part('bud',u-w/2+(i+.5)*w/n,.24+h*.72,v+(rng()-.5)*.09,w/n*1.71,h*(.54+rng()*.28),d*.96,[0x678044,c,0x456238,0x748640][i%4],rng(),'leaf');
  }
  function vine(u,y,v,length,side=1){
    inLayer('after',()=>{
      let p=[u,y,v];
      for(let i=0;i<Math.ceil(length/.22);i++){
        const x=u+Math.sin(i*.74)*.065+side*i*.01,k=y-i*.22-.18,z=v+Math.sin(i*2)*.025;
        beam(p,[x,k,z],.017,0x6a6f3e,'box');p=[x,k,z];
        if(i%3===1)face('spray',x,k-.071,z+.036,.379,.541,0x657f31,.36*Math.cos(i*2),[0,0,1,1],[.54,.63,1.03,1.2]);
        for(const dir of [-1,1]){
          const w=dir*(.093+rng()*.12),d=.089+rng()*.1;
          surface('leaf',[[x,k,z],[x+w*.7,k-.009,z+.076],[x+w,k-d,z+.107],[x+w*.18,k-d*.72,z+.05]],
            [0x56662e,0x7b8d3b,0x36512c,0x5b7431][Math.floor(rng()*4)],[0,0,1,1],[.56,1,.85,.74]);
        }
      }
    });
  }
  function emit(o,id,group,finish,triangles){
    o.name='Arrival · '+zone+' / '+id;
    o.receiveShadow=finish!=='text'&&finish!=='lamp';
    o.castShadow=group==='shell'&&!['text','skylight','lamp'].includes(finish);
    o.computeBoundingSphere?.();layers[group].add(o);
    stats.draws++;stats.triangles+=triangles;stats.levels[group]=(stats.levels[group]||0)+triangles;
  }
  function finish(){
    for(const b of batches.values()){
      const g=shape[b.shape],o=new T.InstancedMesh(g,materials[b.finish],b.items.length);
      b.items.forEach(([m,t],i)=>{o.setMatrixAt(i,m);o.setColorAt(i,color.set(t));});
      if(b.items.some(([, ,pad])=>pad))o.userData.instanceGradePads=b.items.map(([, ,pad])=>pad);
      emit(o,b.id,b.layer,b.finish,(g.index?.count??g.attributes.position.count)*b.items.length/3);
    }
    for(const b of faces.values()){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
      g.setAttribute('color',new T.Float32BufferAttribute(b.c,3));g.setIndex(b.index);g.computeVertexNormals();g.computeBoundingSphere();
      emit(new T.Mesh(g,materials[b.finish]),b.id,b.layer,b.finish,b.index.length/3);
    }
    return {zone,anchor,angle,stats,labels,collision,world,ground};
  }
  return {T,a,zone,anchor,angle,world,ground,lite,rng,set,inLayer,onPad,part,box,beam,block,solid,
    surface,face,top,label,tiles,pillar,bar,rail,doors,pot,hedge,vine,crown,flankBush,finish,TAU};
}
