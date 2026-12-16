// Optional QA only. Compare generated browser geometry just before batching
// with the offline triangle stream. Geometry, not colours or texture pixels.
// Matching is by Float32 vertex triples rounded to 1 mm in source index order,
// then two independent 32-bit fingerprints. Preserve repeated triangles.
export function signature(a,b,c){
  let h=2166136261,g=0x7ed55d16;
  for(const p of [a,b,c])for(const n of [p.x,p.y,p.z]){
    const v=Math.round(Math.fround(n)*1000);
    h=Math.imul(h^v,16777619);
    g=Math.imul((g+v)^(g>>>16),0x85ebca6b);
  }
  return [h>>>0,g>>>0];
}
export function captureBrowserMesh(T,groups,crop){
  const area=new T.Box3(new T.Vector3(crop[0],-1,crop[1]),new T.Vector3(crop[2],60,crop[3]));
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3();
  const m4=new T.Matrix4(),t=new T.Matrix4(),box=new T.Box3();
  function digest(root){
    const ids=[];
    root.updateMatrixWorld(true);
    root.traverse(o=>{
      if(!o.isMesh||!o.visible)return;
      const m=o.material,g=o.geometry;
      if(!m.color||m.transparent||m.isMeshBasicMaterial||
         (m.alphaTest>0&&m.name!=='Arena / terracotta screen')||
         /Arena \/ (wild creepers|curtains of vines|roof ball-stop net|arena wordmark)/i.test(m.name))return;
      if(!g.boundingBox)g.computeBoundingBox();
      const idx=g.index,p=g.attributes.position,n=idx?.count??p.count;
      for(let j=0;j<(o.isInstancedMesh?o.count:1);j++){
        m4.copy(o.matrixWorld);
        if(o.isInstancedMesh){o.getMatrixAt(j,t);m4.multiply(t);}
        if(!box.copy(g.boundingBox).applyMatrix4(m4).intersectsBox(area))continue;
        for(let i=0;i+2<n;i+=3){
          a.fromBufferAttribute(p,idx?idx.getX(i):i).applyMatrix4(m4);
          b.fromBufferAttribute(p,idx?idx.getX(i+1):i+1).applyMatrix4(m4);
          c.fromBufferAttribute(p,idx?idx.getX(i+2):i+2).applyMatrix4(m4);
          if(!box.makeEmpty().expandByPoint(a).expandByPoint(b).expandByPoint(c).intersectsBox(area))continue;
          if(u.subVectors(b,a).cross(v.subVectors(c,a)).lengthSq()<1e-16)continue;
          const [h1,h2]=signature(a,b,c);ids.push(h1,h2,Number(o.name==='Arena / IcosahedronGeometry'));
        }
      }
    });
    const bytes=new Uint8Array(new Uint32Array(ids).buffer);
    let text='';
    for(let i=0;i<bytes.length;i+=16384)text+=String.fromCharCode(...bytes.subarray(i,i+16384));
    return btoa(text);
  }
  return Object.fromEntries(Object.entries(groups).map(([key,root])=>[key,digest(root)]));
}
export function compareBrowserMesh(T,groups,browser,bushes){
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
  const out={};
  for(const [name,{buffer,count}] of Object.entries(groups)){
    const bytes=Buffer.from(browser[name],'base64');
    const seen=new Map();
    let browserBushes=0;
    for(let i=0;i<bytes.length;i+=12){
      browserBushes+=bytes.readUInt32LE(i+8);
      const key=bytes.readUInt32LE(i)+':'+bytes.readUInt32LE(i+4);
      seen.set(key,(seen.get(key)??0)+1);
    }
    const f=new Float32Array(buffer.buffer,buffer.byteOffset,buffer.length/4);
    let hits=0,matchedBushes=0;
    for(let i=0;i<f.length;i+=13){
      const key=signature(a.fromArray(f,i),b.fromArray(f,i+3),c.fromArray(f,i+6)).join(':');
      const n=seen.get(key);
      if(n){hits++;seen.set(key,n-1);if(bushes[name].has(i/13))matchedBushes++;}
    }
    const browserCount=bytes.length/12,bakedBushes=bushes[name].size;
    out[name]={matched:hits,baked:count,browser:browserCount,bakedFraction:hits/count,
      bakedBushes,browserBushes,matchedBushes,
      missingNonBush:count-hits-(bakedBushes-matchedBushes),
      extraNonBush:browserCount-hits-(browserBushes-matchedBushes)};
  }
  return out;
}
