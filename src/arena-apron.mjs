import {skyPath} from './sports-plan.mjs';

// The podium is rigid. Its ground-level paving is not: the Gate 1 end dips
// and the DTAR side rises. Adapt the outer bay mesh to the existing walk
// datum; never alter the terrain callback, upper floors or stair heights.
const RINGS=[18,21.5,23,24.5,26,26.14,27.5,29,29.83,30.26,30.28];
const FLOOR=.039;
export function apronGeometry(delta,lite=false){
  const xyz=[],triangles=[],edges=new Map(),groups=[[],[],[]];
  const eps=lite?.014:.009;
  const vertex=(x,z)=>{
    const h=delta(x,z);
    if(!Number.isFinite(h))throw Error('Non-finite Arena apron grade');
    return xyz.push([x,h,z])-1;
  };
  const point=(i,r)=>vertex(...skyPath(i,r));
  const middle=vertex(0,0);
  let previous;
  for(const r of RINGS){
    const rim=Array.from({length:64},(_,i)=>point(i,r));
    const stripe=r===26.14?2:r===30.26?1:0;
    for(let i=0;i<64;i++){
      const j=(i+1)%64;
      if(!previous)triangles.push([middle,rim[i],rim[j],stripe]);
      else triangles.push([previous[i],rim[i],rim[j],stripe],[previous[i],rim[j],previous[j],stripe]);
    }
    previous=rim;
  }
  // Every neighbour, including both sides of an inlaid ring, sees the
  // same midpoint on a shared edge. Refine only when the actual grade
  // departs from interpolation. The inner flat fan stays at its V6 height.
  const key=(a,b)=>a<b?a*65536+b:b*65536+a;
  const midpoint=(a,b)=>{
    const k=key(a,b);
    let i=edges.get(k);
    if(i!==undefined)return i;
    const p=xyz[a],q=xyz[b];
    i=vertex((p[0]+q[0])*.5,(p[2]+q[2])*.5);
    edges.set(k,i);return i;
  };
  const length=(a,b)=>(xyz[a][0]-xyz[b][0])**2+(xyz[a][2]-xyz[b][2])**2;
  const check=new Map();
  function bent(a,b){
    const k=key(a,b);
    if(check.has(k))return check.get(k);
    const [x,y,z]=xyz[a],[X,Y,Z]=xyz[b],d=length(a,b);
    if(d<.0064)return false;
    let split=Math.abs(delta((x+X)*.5,(z+Z)*.5)-(y+Y)*.5)>eps;
    if(!split&&d>.42){
      split=Math.abs(delta((3*x+X)/4,(3*z+Z)/4)-(3*y+Y)/4)>eps||
        Math.abs(delta((x+3*X)/4,(z+3*Z)/4)-(y+3*Y)/4)>eps;
    }
    check.set(k,split);return split;
  }
  // Force a shared line at the last flat Bayu paving row. A triangle
  // straddling z=32 would otherwise tilt the outermost interior tile by
  // a few millimetres even though the whole market is on a rigid pad.
  const clipped=new Map();
  function edge32(i,j){
    const k=key(i,j);
    if(clipped.has(k))return clipped.get(k);
    const a=xyz[i],b=xyz[j],t=(32-a[2])/(b[2]-a[2]);
    const id=vertex(a[0]+(b[0]-a[0])*t,32);
    clipped.set(k,id);return id;
  }
  let active=[],rounds=0;
  for(const face of triangles){
    const [a,b,c,m]=face,ids=[a,b,c],zs=ids.map(i=>xyz[i][2]-32);
    if(Math.min(...zs)>=0||Math.max(...zs)<=0){active.push(face);continue;}
    const north=[],south=[];
    for(let i=0;i<3;i++){
      const j=(i+1)%3;
      if(zs[i]<=0)north.push(ids[i]);
      if(zs[i]>=0)south.push(ids[i]);
      if(zs[i]*zs[j]<0){const v=edge32(ids[i],ids[j]);north.push(v);south.push(v);}
    }
    for(const q of [north,south])for(let i=1;i+1<q.length;i++)active.push([q[0],q[i],q[i+1],m]);
  }
  for(;rounds<13;rounds++){
    const cuts=new Set();
    for(const [a,b,c] of active){
      const A=bent(a,b),B=bent(b,c),C=bent(c,a);
      if(!A&&!B&&!C){
        const p=xyz[a],q=xyz[b],r=xyz[c];
        const error=delta((p[0]+q[0]+r[0])/3,(p[2]+q[2]+r[2])/3)-(p[1]+q[1]+r[1])/3;
        if(Math.abs(error)<eps)continue;
      }
      const ab=length(a,b),bc=length(b,c),ca=length(c,a),longest=Math.max(ab,bc,ca);
      if(longest<.0064)continue;
      if(A||ab===longest)cuts.add(key(a,b));
      if(B||bc===longest)cuts.add(key(b,c));
      if(C||ca===longest)cuts.add(key(c,a));
    }
    if(!cuts.size)break;
    const refined=[];
    for(const face of active){
      let [a,b,c,m]=face;
      const order=[a,b,c],hits=order.map((v,i)=>cuts.has(key(v,order[(i+1)%3])));
      const count=hits.filter(Boolean).length;
      if(!count){refined.push(face);continue;}
      const start=count===2?(hits.indexOf(false)+1)%3:hits.indexOf(true);
      [a,b,c]=[order[start],order[(start+1)%3],order[(start+2)%3]];
      const h=midpoint(a,b);
      if(count===1){refined.push([a,h,c,m],[h,b,c,m]);continue;}
      const k=midpoint(b,c);
      refined.push([h,b,k,m]);
      if(count===2){
        if(length(h,c)<length(a,k))refined.push([a,h,c,m],[h,k,c,m]);
        else refined.push([a,h,k,m],[a,k,c,m]);
      } else {
        const l=midpoint(c,a);
        refined.push([a,h,l,m],[l,k,c,m],[h,k,l,m]);
      }
    }
    if(xyz.length>30000)throw Error('Arena trim exceeded vertex budget');
    active=refined;
  }
  for(const [a,b,c,m] of active)groups[m].push(a,b,c);
  return {xyz,groups,faces:active.length,rounds};
}
export function buildArenaApron(T,root,grade,mats,lite=false){
  const base=grade(0,0),delta=(x,z)=>grade(x,z)-base;
  const {xyz,groups,faces,rounds}=apronGeometry(delta,lite);
  // All three finishes are neighbouring triangles, not stacked transparent
  // surfaces. A shared vertex buffer keeps a smooth normal across the inlays.
  const p=[],uv=[];
  for(const [x,y,z] of xyz){p.push(x,y+FLOOR,z);uv.push(x/4.6,z/4.6);}
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(groups.flat());g.computeVertexNormals();g.computeBoundingSphere();
  // Keep single-material meshes: the V6 light baker expects that contract.
  for(let i=0;i<groups.length;i++){
    const piece=new T.BufferGeometry();
    for(const [name,attr] of Object.entries(g.attributes))piece.setAttribute(name,attr);
    piece.setIndex(groups[i]);piece.boundingSphere=g.boundingSphere.clone();
    const mesh=new T.Mesh(piece,mats[i]);
    mesh.name='Arena / grade-following apron '+i;
    mesh.receiveShadow=true;
    root.add(mesh);
  }
  const summary={vertices:xyz.length,faces,rounds,base,paving:FLOOR};
  root.userData.arenaApron=summary;
  function footing(x,z){
    const y=delta(x,z);
    let low=y;
    for(let i=0;i<12;i++){
      const a=Math.PI*i/6;
      low=Math.min(low,delta(x+Math.cos(a)*.53,z+Math.sin(a)*.53));
    }
    return {y,low:low-.025};
  }
  function rim(i,r,y){
    if(y<.1||y>5.6||r<26.2||r>27||i<30||i>36)return r;
    // The tall east bank otherwise meets the first soffit. Set only its
    // projecting lip and attached rail back; no other storey moves.
    return r-(i===30||i===36?.27:1.01);
  }
  function groundShade(x,z){
    const y=delta(x,z);
    for(const [u,v] of [[1,0],[0,1],[-1,0],[0,-1]])
      if(Math.abs(delta(x+u,z+v)-y)>.045)return null;
    return y+.046;
  }
  function groundLeaves(growth){
    const leaves=growth.getObjectByName('Bayu · post-monsoon runners');
    if(!leaves)return;
    const g=leaves.geometry,v=g.attributes.position;
    for(let i=0;i<v.count;i++){
      const x=v.getX(i),y=v.getY(i),z=v.getZ(i);
      if(z>32&&y<1.28)v.setY(i,y+delta(x,z));
    }
    v.needsUpdate=true;g.computeBoundingSphere();g.computeVertexNormals();
  }
  return {delta,footing,rim,groundShade,groundLeaves};
}
