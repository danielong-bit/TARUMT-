import DebrisWorker from './debris.worker.mjs?worker&inline';
import {scatter,zones} from './debris-layout.mjs';
export function installDebris(T,root,colliders,lite){
 const cfg={seed:1721,zones,count:lite?45:90,colliders};
 let worker,closed=false;
 function render(rows){
  if(closed)return;closed=true;worker?.terminate();
  const kinds=[
   [new T.IcosahedronGeometry(1,0),'#77786b',[1,.32,.51]],
   [new T.PlaneGeometry(1,1,2,2),'#8d6845',[1,1.8,1]],
   [new T.PlaneGeometry(1,1,1,1),'#a39d7a',[.68,1,1]],
   [new T.IcosahedronGeometry(1,0),'#544c37',[.8,.39,1.15]],
  ];
  const materials=[];
  const o=new T.Object3D();
  for(let k=0;k<4;k++){
   const [g,color,[u,v,w]]=kinds[k];const m=new T.MeshStandardMaterial({color,side:T.DoubleSide,transparent:true,depthWrite:false,roughness:.92,opacity:0,forceSinglePass:true});
   const batch=rows.filter(row=>row[4]===k); const mesh=new T.InstancedMesh(g,m,batch.length);
   mesh.name='seeded ground fragments '+k;mesh.receiveShadow=true;mesh.castShadow=false;
   for(let i=0;i<batch.length;i++){const [x,z,s,yaw]=batch[i];o.position.set(x,.122+s*(k===0?.24:.08),z);
    o.scale.set(u*s,v*s,w*s);o.rotation.set(k===1||k===2?-Math.PI/2:.13,yaw,.18,'YXZ');o.updateMatrix();mesh.setMatrixAt(i,o.matrix);}
   mesh.computeBoundingSphere();root.add(mesh);materials.push(m);
  }
  setAlpha=m=>{root.visible=m>.003;for(const mat of materials){mat.opacity=m*.87;mat.depthWrite=m>.995;}};
  setAlpha(alpha);
 }
 let alpha=0,setAlpha=()=>{};
 const fallback=()=>render(scatter(cfg.seed,zones,cfg.count,colliders));
 try{worker=new DebrisWorker();worker.onmessage=e=>render(e.data);worker.onerror=fallback;worker.postMessage(cfg);setTimeout(fallback,1600);}catch{fallback();}
 return f=>{alpha=f;setAlpha(f);};
}
