import {makeSurfaces,sequence} from "./surfaces.mjs";
const sides=[-1,1],tau=Math.PI*2,mid=(a,b)=>(a+b)*.5;
const S="stone",M="metal",B="brick",T="tile",W="wood",C="cloth",G="glass",L="glow",P="paint",E="cement",A="after",R="present";
const sub=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]],plus=(p,q)=>[p[0]+q[0],p[1]+q[1],p[2]+q[2]];
const dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2],cross=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]];
const vec=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],unit=p=>vec(p,1/Math.sqrt(dot(p,p)));
const sideAxes={E:[0,0,-1],W:[0,0,1],N:[-1,0,0],S:[1,0,0],U:[1,0,0],D:[1,0,0]};
const boxes=(k,rows,m)=>{for(const r of rows)k.box(r[0],r[1],r[2],r[3],r[4],r[5],r[6],r[7]??m,r[8],r[9]);};
const planes=(k,rows,m)=>{for(const r of rows)k.plane(r[0],r[1],r[2],r[3],r[4],r[5],r[6],r[7]??m,r[8],r[9],r[10]);};
const solids=(k,rows,m)=>{for(const r of rows)k.solid(r[0],r[1],r[2],r[3],r[4],r[5],r[6],r[7]??m,r[8]);};
const rings=(k,rows)=>{for(const r of rows)k.ring(...r);};
const beams=(k,rows)=>{for(const r of rows)k.beam(...r);};

function makeBuffer(Three){
 let cap=128,count=0,used=0,pts=new Float32Array(cap*3),nrm=new Float32Array(cap*3),col=new Float32Array(cap*3),uv=new Float32Array(cap*2),idx=new Uint32Array(cap*2);
 const grow=a=>{const n=new a.constructor(a.length*2);n.set(a);return n;};
 return{
  add(p,c,rect,sh=1){
   if(count+p.length>cap){cap*=2;pts=grow(pts);nrm=grow(nrm);col=grow(col);uv=grow(uv);idx=grow(idx);}
   const st=count,n=unit(cross(sub(p[1],p[0]),sub(p[2],p[0])));
   if(!Number.isFinite(n[0]))throw Error("Degenerate teaching face at "+p[0]);
   const arr=Array.isArray(sh);
   for(let i=0;i<p.length;i++){
    const v=p[i],k=arr?sh[i]:sh,j=count*3;
    pts[j]=v[0];pts[j+1]=v[1];pts[j+2]=v[2];nrm[j]=n[0];nrm[j+1]=n[1];nrm[j+2]=n[2];col[j]=c[0]*k;col[j+1]=c[1]*k;col[j+2]=c[2]*k;
    uv[count*2]=rect?rect[i===1||i===2?2:0]:+(i===1||i===2);uv[count*2+1]=rect?rect[i<2?1:3]:+(i>=2);count++;
   }
   idx[used++]=st;idx[used++]=st+1;idx[used++]=st+2;if(p.length===4){idx[used++]=st;idx[used++]=st+2;idx[used++]=st+3;}
  },
  finish(){
   const g=new Three.BufferGeometry();
   for(const [k,d,s] of [["position",pts,3],["normal",nrm,3],["color",col,3],["uv",uv,2]])g.setAttribute(k,new Three.BufferAttribute(d.slice(0,count*s),s));
   g.setIndex(new Three.BufferAttribute(count>65535?idx.slice(0,used):new Uint16Array(idx.subarray(0,used)),1));
   g.computeBoundingBox();g.computeBoundingSphere();return g;
  }
 };
}
function workshop(Three,a,ctx={}){
 const mats=makeSurfaces(Three,!!a.lite),protos=new Map(),meshes=[],limits=[],notes=[],solidsList=[];
 const stats={districts:0,colliders:0,batches:0,instances:0,triangles:0,positions:0};
 const tmpM=new Three.Matrix4(),tmpS=new Three.Vector3(),tmpC=new Three.Color();
 function district(label,origin,seed=541){
  const batches=new Map(),insts=new Map(),rand=sequence(seed),[ox,oz]=origin;stats.districts++;
  const batch=(kind=P,era="scene")=>{const k=era+"|"+kind;return batches.get(k)??(batches.set(k,makeBuffer(Three)),batches.get(k));};
  const dec=(kind,era,o)=>{
   o.name=label+" / "+kind+(era==="scene"?"":" / "+era);
   o.castShadow=!["glass","shadow","fine","glow","signs","leaf"].includes(kind);o.receiveShadow=!["glow","shadow"].includes(kind);
   if(kind==="shadow")o.renderOrder=1;else if(kind===G)o.renderOrder=2;
   const par=a[era]||a.scene;
   if((kind==="shadow"||kind==="fine")&&!/^(DTAR|West Garden)\b/.test(label)){
    const lod=new Three.LOD(),far=kind==="shadow"?(a.lite?55:75):(a.lite?48:68);
    lod.name=o.name+" / lod";lod.position.set(ox,0,oz);o.position.set(0,0,0);
    lod.addLevel(o,0);lod.addLevel(new Three.Group(),far,.1);par.add(lod);
   }else{o.position.set(ox,0,oz);par.add(o);}
   meshes.push(o);stats.batches++;stats.triangles+=o.geometry.index.count/3*(o.count||1);stats.positions+=o.geometry.attributes.position.count;return o;
  };
  const face=(pts,c,kind=P,era="scene",sh=1,uv)=>batch(kind,era).add(pts,mats.color(c),uv,sh);
  const placard=(x,y,z,u,v,c,kind=P,era="scene",uv,sh=1)=>{
   const base=sub(sub([x,y,z],vec(u,.5)),vec(v,.5));
   if(!uv&&mats.dimensions[kind]){const [sw,sh2]=mats.dimensions[kind],dx=Math.hypot(...u),dy=Math.hypot(...v),h0=dot(u,base)/(sw*dx),v0=dot(v,base)/(sh2*dy);uv=[h0,v0,h0+dx/sw,v0+dy/sh2];}
   face([base,plus(base,u),plus(plus(base,u),v),plus(base,v)],c,kind,era,sh,uv);
  };
  const plane=(side,x,y,z,w,h,c,kind=P,era="scene",sh=1,uv)=>placard(x,y,z,vec(sideAxes[side],w),side==="U"?[0,0,-h]:side==="D"?[0,0,h]:[0,h,0],c,kind,era,uv,sh);
  const sign=(side,x,y,z,w,h,line,ink="#f8f7e5",base="#293e50",art="plain",era="scene")=>{plane(side,x,y,z,w,h,"#ffffff","signs",era,1,mats.atlas(line,ink,base,art));notes.push({text:line,x:ox+x,y,z:oz+z,side,label});};
  const oriented=(x,y,z,U,V,W2,c,kind=P,era="scene")=>{
   const fac=(o,b,d,sh)=>placard(x+o[0]/2,y+o[1]/2,z+o[2]/2,b,d,c,kind,era,null,sh);
   for(const s of sides){fac(vec(W2,s),vec(U,s),V,[.86,.86,1,1]);fac(vec(U,s),vec(W2,-s),V,[.86,.86,.99,.99]);fac(vec(V,s),U,vec(W2,-s),s>0?1:.78);}
  };
  const box=(x,y,z,w,h,d,c,kind=P,era="scene",yaw=0)=>{
   const cs=Math.cos(yaw),sn=Math.sin(yaw);oriented(x,y,z,[w*cs,0,-w*sn],[0,h,0],[d*sn,0,d*cs],c,kind,era);
   if(era==="scene"&&kind!==G&&kind!=="fine"&&!yaw&&y+h/2>.8&&h>.11&&(w>=.2&&d>=.2&&h>2.4||w*d>=2.3))limits.push({name:label,x:ox+x,y,z:oz+z,w,h,d,color:c});
  };
  const beam=(p,q,d,c,kind=P,era="scene",t=d)=>{
   const v=sub(q,p),u=unit(cross(v,Math.abs(v[2])<.91*Math.hypot(...v)?[0,0,1]:[1,0,0]));
   oriented(mid(p[0],q[0]),mid(p[1],q[1]),mid(p[2],q[2]),vec(u,d),v,vec(unit(cross(u,v)),t),c,kind,era);
  };
  const block=(x,z,w,d,yaw=0)=>{if(w<=0||d<=0)throw Error(label+" invalid collision");const r={x:ox+x,z:oz+z,w,d,yaw};a.block(r.x,r.z,w,d,yaw);solidsList.push({...r,label});stats.colliders++;};
  const solid=(x,y,z,w,h,d,c,m=P,yaw=0)=>{box(x,y,z,w,h,d,c,m,"scene",yaw);block(x,z,w,d,yaw);};
  const ring=(x,y,z,r,h,c,kind=P,n=12,top=r,era="scene",caps=true)=>{
   for(let i=0;i<n;i++){
    const a2=i*tau/n,b=(i+1)*tau/n,sa=Math.sin(a2),ca=Math.cos(a2),sb=Math.sin(b),cb=Math.cos(b);
    const A2=[x+sa*r,y-h/2,z+ca*r],B2=[x+sb*r,y-h/2,z+cb*r],C2=[x+sb*top,y+h/2,z+cb*top],D2=[x+sa*top,y+h/2,z+ca*top];
    face([A2,B2,C2,D2],c,kind,era,[.79,.79,1,1]);if(caps){face([[x,y+h/2,z],D2,C2],c,kind,era);face([[x,y-h/2,z],B2,A2],c,kind,era,.74);}
   }
  };
  const contact=(x,z,w,d,y=.12)=>plane("U",x,y,z,w,d,"#ffffff","shadow");
  const repeated=(key,make,x,y,z,yaw=0,s=1,ink=null)=>{
   if(!protos.has(key)){
    const sv=new Map(batches);batches.clear();make({face,placard,box,beam,ring,plane});if(batches.size!==1)throw Error("One material required for "+key);
    const [[id,g]]=batches.entries();protos.set(key,{geometry:g.finish(),kind:id.split("|")[1]});batches.clear();for(const [k,v] of sv)batches.set(k,v);
   }
   (insts.get(key)??(insts.set(key,[]),insts.get(key))).push([x,y,z,yaw,s,ink]);
  };
  const finish=()=>{
   for(const [k,d] of batches){const [era,kind]=k.split("|");dec(kind,era,new Three.Mesh(d.finish(),mats.material(kind)));}
   for(const [k,list] of insts){
    const {geometry,kind}=protos.get(k),o=new Three.InstancedMesh(geometry,mats.material(kind),list.length);
    for(let i=0;i<list.length;i++){const [x,y,z,yaw,s,ink]=list[i];tmpM.makeRotationY(yaw).scale(tmpS.set(s,s,s)).setPosition(x,y,z);o.setMatrixAt(i,tmpM);if(ink)o.setColorAt(i,tmpC.set(ink));}
    stats.instances+=list.length;o.computeBoundingSphere();o.computeBoundingBox();dec(kind,"scene",o).name=label+" / "+k;
   }
   batches.clear();insts.clear();
  };
  return{label,origin,lite:!!a.lite,rand,box,solid,oriented,plane,beam,block,ring,face,sign,placard,contact,repeated,finish};
 }
 return{district,stats,meshes,notes,solids:solidsList,limits,finish(){stats.materials=mats.swatches.size;stats.panels=mats.signs.size;if(ctx.recordOccluder)for(const it of limits)ctx.recordOccluder(it);return{stats,meshes,notes,solids:solidsList,limits};}};
}
export{A,B,C,E,G,L,M,P,R,S,T,W,beams,boxes,mid,planes,rings,sides,solids,tau,workshop};
