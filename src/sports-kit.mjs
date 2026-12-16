// Small static geometry kit shared by the west stair, roof furniture and UA.
// No network, imported photographs, game RNG, timers or new rendering passes.
export function sportKit(T,parent,name){
  const root=new T.Group();root.name=name;parent.add(root);
  const unit=new T.BoxGeometry(),p=new T.Vector3(),n=new T.Vector3();
  const m=new T.Matrix4(),q=new T.Quaternion(),scale=new T.Vector3(),up=new T.Vector3(0,1,0);
  const rows=new Map(),planes=new Map(),metals=new Map(),signRows=[];
  const finish=(tag,options={})=>new T.MeshStandardMaterial({name:name+' / '+tag,roughness:.77,...options});
  const solid=finish('porcelain / painted steel'),dark=finish('anodised rail',{metalness:.26,roughness:.47});
  const glowing=finish('sealed stair luminaires',{emissive:0xffe8bf,emissiveIntensity:.84});
  const inst=(v,s,quat,color,mat)=>{
    if(!rows.has(mat))rows.set(mat,[]);
    rows.get(mat).push([m.compose(v,quat,s).clone(),color]);
  };
  function box(x,y,z,w,h,d,color,ry=0,rz=0,rx=0,mat=solid){
    q.setFromEuler(new T.Euler(rx,ry,rz,'YXZ'));
    inst(p.set(x,y,z),scale.set(w,h,d),q,color,mat);
  }
  function beam(a,b,thick,color,depth=thick,mat=dark){
    p.fromArray(a);n.fromArray(b).sub(p);const l=n.length();
    if(l<=1e-6)return;
    p.addScaledVector(n,.5);q.setFromUnitVectors(up,n.normalize());
    inst(p,scale.set(thick,l,depth),q,color,mat);
  }
  function quad(A,B,C,D,color,mat=solid,uv=[0,0,1,0,1,1,0,1]){
    if(!planes.has(mat))planes.set(mat,{v:[],uv:[],c:[],idx:[]});
    const r=planes.get(mat),i=r.v.length/3;
    r.v.push(...A,...B,...C,...D);r.uv.push(...uv);
    const c=new T.Color(color);
    for(let j=0;j<4;j++)r.c.push(c.r,c.g,c.b);
    r.idx.push(i,i+1,i+2,i,i+2,i+3);
  }
  function floor(x,z,w,d,y,color,ry=0,mat=solid){
    const dx=Math.cos(ry)*w*.5,dz=-Math.sin(ry)*w*.5,tx=Math.sin(ry)*d*.5,tz=Math.cos(ry)*d*.5;
    quad([x-dx+tx,y,z-dz+tz],[x+dx+tx,y,z+dz+tz],[x+dx-tx,y,z+dz-tz],[x-dx-tx,y,z-dz-tz],color,mat);
  }
  // Each individual badge has real geometry but the whole sign family shares
  // one high-contrast canvas atlas and single material. Normal points to +Z at 0.
  function sign(x,y,z,w,h,yaw,title,subtitle='',options={}){
    const bg=options.bg??'#213941',ink=options.ink??'#faf8e9',accent=options.accent??'#ec963b';
    const o=Math.sin(yaw),k=Math.cos(yaw);
    if(options.back!==false)box(x-.023*o,y,z-.023*k,w+.035,h+.034,.035,bg,yaw);
    signRows.push({x,y,z,w,h,yaw,title,subtitle,bg,ink,accent,...options});
  }
  function map(name,draw,w=128,h=128,opts={}){
    const mat=finish(name,{side:T.DoubleSide,...opts});
    if(typeof document==='undefined')return mat;
    const c=document.createElement('canvas');c.width=w;c.height=h;
    const g=c.getContext('2d');if(!g)return mat;
    draw(g,w,h);
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
    tex.wrapS=tex.wrapT=T.RepeatWrapping;
    mat.map=tex;
    return mat;
  }
  function signs(){
    if(!signRows.length)return;
    const count=signRows.length,cols=2,rows=Math.ceil(count/2),sh=112,sw=640;
    const mat=map('wayfinding',g=>{
      signRows.forEach((row,i)=>{
        const {title,subtitle,bg,ink,accent,bare=false,number=false}=row;
        const x=(i%cols)*sw,y=Math.floor(i/cols)*sh,pad=6;
        g.save();g.translate(x+pad,y+pad);
        const w=sw-pad*2,h=sh-pad*2;
        g.fillStyle=bg;g.fillRect(-pad,-pad,sw,sh);
        if(!bare){g.fillStyle=accent;g.fillRect(4,5,10,h-10);}
        g.textBaseline='middle';g.fillStyle=ink;g.textAlign=bare||number?'center':'left';
        const tx=bare||number?w/2:37;
        g.font='bold '+(subtitle?52:(number?90:71))+'px Arial, sans-serif';
        if(number&&title.length===1){
          g.save();g.translate(w/2,h/2);g.scale(6.9,1);g.fillText(title,0,5,80);g.restore();
        }else g.fillText(title,tx,subtitle?32:55,w-(bare?20:52));
        if(subtitle){
          g.fillStyle=accent;g.font='bold 28px Arial, sans-serif';g.fillText(subtitle,tx,81,w-(bare?18:52));
        }
        g.restore();
      });
    },sw*cols,sh*rows,{emissive:0x131619,emissiveIntensity:.38,side:T.FrontSide});
    signRows.forEach(({x,y,z,w,h,yaw,bg,number},i)=>{
      const dx=Math.cos(yaw)*w/2,dz=-Math.sin(yaw)*w/2;
      const u=((i%cols)+.011)/cols,U=((i%cols)+.989)/cols,v=1-(Math.floor(i/cols)+.95)/rows,V=1-(Math.floor(i/cols)+.05)/rows;
      quad([x-dx,y-h/2,z-dz],[x+dx,y-h/2,z+dz],[x+dx,y+h/2,z+dz],[x-dx,y+h/2,z-dz],mat.map?0xffffff:bg,mat,[u,v,U,v,U,V,u,V]);
    });
  }
  function end(){
    signs();
    for(const [mat,group] of rows){
      const o=new T.InstancedMesh(unit,mat,group.length);o.name=mat.name;
      group.forEach(([matrix,color],i)=>{o.setMatrixAt(i,matrix);o.setColorAt(i,new T.Color(color));});
      o.computeBoundingSphere();o.receiveShadow=true;o.castShadow=mat===solid||mat.userData.sportShadow===true;root.add(o);
    }
    for(const [mat,{v,uv,c,idx}] of planes){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(v,3));
      g.setAttribute('color',new T.Float32BufferAttribute(c,3));
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
      g.computeVertexNormals();g.computeBoundingSphere();
      const skin=mat.clone();skin.vertexColors=true;
      const o=new T.Mesh(g,skin);o.name=mat.name;o.receiveShadow=true;root.add(o);
    }
    return root;
  }
  return {root,box,beam,quad,floor,sign,map,finish,end,dark,glowing,solid};
}

// Repeatable fine aggregate: no dependency on the world seed or on the size
// of another canvas. Deliberately low contrast to avoid shimmer at a distance.
export function stipple(g,w,h,bg,amount=.15){
  let seed=8341;const next=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  g.fillStyle=bg;g.fillRect(0,0,w,h);
  for(let k=0;k<w*h*.42;k++){
    g.fillStyle=next()>.39?'#f1dfbe':'#182b28';
    g.globalAlpha=next()*amount;g.fillRect(next()*w,next()*h,.55+next(),.55+next());
  }
  g.globalAlpha=1;
}

