/**
 * Setapak neighbourhood, middle distance only. Original geometry, no panorama
 * or camera-facing cards. Sector layout and massing informed by OSM (ODbL 1.0),
 * © OpenStreetMap contributors, www.openstreetmap.org/copyright. See docs.
 * X east, +Z south. Kept beyond V7 travel; NOT a surveyed building inventory.
 */
const rad=Math.PI/180;
const groups=[
  // Name; apartment/low-rise masses [x,z,bearing,w,d,levels];
  // pitched terrace rows [x,z,bearing,w]; mixed canopy runs [a,b,jitter,size].
  ['Barat',
   [[-382,-115,44,22,9,4],[-398,-95,44,31,9,4],[-369,-77,43,35,10,4],[-355,-104,43,26,9,4],
    [-395,237,0,36,10,3],[-429,237,0,24,10,3],[-417,257,90,21,8,3],
    [-405,-317,0,22,19,15],[-443,-318,-45,22,18,15],[-452,-341,39,22,17,15],
    [-425,-374,44,25,18,15],[-396,-402,44,23,18,15],[-401,-358,45,24,18,15]],
   [[-382,22,28,36],[-387,45,27,32],[-398,72,23,35],[-418,69,35,29],[-411,95,24,37],[-382,134,4,39],[-386,156,5,32],[-431,128,15,37]],
   [[-361,-134,-356,192,11,1],[-391,-204,-427,185,13,1.2],[-378,212,-383,303,10,.96],
    [-392,-130,-391,-184,8,.92],[-405,271,-299,278,12,1.18],[-367,-227,-304,-256,6,1]]],
  ['Utara',
   [[95,-312,42,23,15,27],[71,-291,42,23,15,27],[70,-343,42,23,15,27],[46,-322,42,23,15,27],
    [-2,-481,-48,27,22,31],[28,-452,42,34,21,31]],
   [[-270,-214,46,32],[-247,-220,45,28],[-245,-253,45,40],[-214,-253,48,38],[-182,-253,47,34],
    [-153,-256,48,40],[-196,-288,40,32],[-233,-291,47,34],[-182,-296,40,31]],
   [[-340,-210,-200,-209,11,.93],[-362,-259,-137,-260,22,.93],[-175,-245,51,-257,19,.89],
    [-128,-295,-72,-314,16,1.21],[-55,-205,43,-218,9,.73],[59,-233,214,-271,20,.95],
    [142,-298,353,-333,16,1.23],[237,-215,432,-236,21,1.03],[353,-188,432,-241,10,.93]]],
  ['Timur',
   [[475,-175,-2,29,6,5],[475,-165,-2,29,6,5],[498,-128,-2,29,6,5],[498,-118,-2,29,6,5],
    [467,57,32,40,6,5],[451,49,32,40,6,5],[425,91,35,40,6,5],[437,107,35,40,6,5],
    [429,130,34,40,5,5],[434,148,35,32,6,5],[419,465,-22,40,19,18],[442,521,68,39,18,18]],
   [],
   [[439,-169,431,-16,17,1.2],[453,-304,471,13,27,1.18],[426,0,410,175,8,.92],
    [464,20,491,211,17,1.16],[430,201,391,303,13,1.16],[466,265,368,319,12,1.04]]],
  ['Selatan timur',
   [[400,278,70,18,9,5],[422,292,-19,18,10,5],[205,343,39,30,7,5],[228,358,40,29,8,5],
    [202,366,41,25,7,5],[268,362,9,35,9,5],[275,344,12,32,8,5],[310,327,6,28,7,5],
    [337,326,12,35,8,5],[348,310,13,30,7,5],[44,452,45,26,12,14]],
   [[57,287,43,40],[31,298,44,35],[126,370,46,37],[107,404,46,35],[65,432,44,38]],
   [[30,278,171,253,13,.84],[47,343,191,303,19,1.1],[134,266,306,272,17,.82],[279,268,415,272,15,.91],
    [217,311,396,362,15,.88]]],
  ['Selatan barat',
   [[-253,285,13,21,8,3],[-251,303,14,24,9,4],[-205,323,18,22,15,5],[-184,311,18,24,8,4],
    [-185,345,16,35,20,3],[-230,345,-72,31,26,4],[-246,366,17,17,5,4],[-188,391,16,26,13,4],
    [-206,417,17,26,13,4],[-183,243,61,25,12,3],[-253,354,17,15,6,3]],
   [[-123,241,46,36],[-105,261,46,38],[-79,273,47,48],[-99,307,46,46],[-72,309,46,40],
    [-31,288,43,32],[-24,306,44,33],[5,271,42,36],[24,261,42,32],[-55,331,42,36]],
   [[-314,243,-158,238,11,.91],[-391,303,-253,311,21,1.14],[-343,267,-217,276,13,.82],
    [-265,311,-131,279,12,1.12],[-148,263,-99,242,8,.8],[-139,324,26,296,16,.9],
    [-102,256,7,280,8,.73],[-16,319,71,283,9,.83],[-360,227,-292,245,6,.95]]]
];

// UV tile for distant facades: continuous balcony bands and aluminium reveals.
// A fixed white texel is used for roof planes / fins. No photos, canvas or IO.
function facadeMap(T){
  const dim=64, rgba=new Uint8Array(dim*dim*4);
  for(let y=0;y<dim;y++)for(let x=0;x<dim;x++){
    const window=x>7&&x<57&&y>=17&&y<56;
    const metal=x===31||x===32||y===41;
    const k=window?(metal?134:y>49?44:y>=40?65:y>24?86:114):y>58?182:y<6?221:255;
    const j=(y*dim+x)*4;
    rgba[j]=window?k*.87:k;rgba[j+1]=k;rgba[j+2]=window?k*1.15:k;rgba[j+3]=255;
  }
  const map=new T.DataTexture(rgba,dim,dim);
  map.name='Setapak · balcony tile';map.wrapS=map.wrapT=T.RepeatWrapping;
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
  map.generateMipmaps=true;map.needsUpdate=true;return map;
}

// Four original masks: spreading crown, irregular tree, understory and tall grove.
// Alpha-tested, fixed crossed frames; not camera-facing. Continuous mipmaps
// remove small leaf gaps in the distance. No atlas carries a coloured sky.
function groveMap(T){
  const tile=128,dim=tile*2,rgba=new Uint8Array(dim*dim*4);
  let state=462151;
  function rand(){ state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296; }
  for(let k=0;k<4;k++){
    const bush=k===2;
    const patch=(x,y,a,b,l,t=false)=>{
      const lo=Math.max(4,Math.floor(x-a)),hi=Math.min(123,Math.ceil(x+a));
      for(let j=Math.max(1,Math.floor(y-b));j<=Math.min(123,y+b);j++)for(let i=lo;i<=hi;i++){
        const d=((i-x)/a)**2+((j-y)/b)**2;
        if(d>1||(!t&&d>.64&&rand()<.13))continue;
        const q=(((k>>1)*tile+j)*dim+(k&1)*tile+i)*4;
        const c=t?l:l*(.68+rand()*.56);
        rgba[q]=t?c*21:c*20;rgba[q+1]=t?c*15:c*42;rgba[q+2]=t?c*9:c*13;rgba[q+3]=255;
      }
    };
    const branch=(x,y,X,Y,w)=>{
      const n=Math.ceil(Math.hypot(X-x,Y-y));
      for(let i=0;i<=n;i++)patch(x+(X-x)*i/n,y+(Y-y)*i/n,w*(1-.47*i/n),1.4,.6,true);
    };
    const spine=k===0?54:k===1?67:60,split=bush?11:k===3?46:30;
    branch(64,0,spine,split,2.68);branch(spine,split,spine+7,91,1.9);
    const clumps=[];
    for(let i=0;i<15;i++){
      const side=(i%2?1:-1),dx=side*(8+rand()*38),x=62+dx;
      const y=(bush?70:k===0?91:87)-Math.abs(dx)*(bush?.61:k===3?.78:.52)+rand()*22;
      const w=8+rand()*10,h=w*(k===0?.59:bush?1.32:1.01);
      const X=spine+(x-spine)*.61,Y=split+(y-split)*.3+rand()*11;
      branch(spine,split,X,Y,1.59);branch(X,Y,x,y,1.12);
      clumps.push([x,y,w,h]);
      if(bush)clumps.push([x,y*.29,w*1.13,h*1.47]);
    }
    clumps.sort((a,b)=>a[1]-b[1]);
    for(const [x,y,w,h] of clumps){
      const l=(.45+.64*y/110-.16*(x-64)/48)*(.81+rand()*.38);
      patch(x,y,w*.86,h*.85,l*.56);
      for(let j=0;j<33;j++){
        const a=rand()*Math.PI*2,u=.42+rand()*.61,dy=Math.cos(a)*u;
        patch(x+w*Math.sin(a)*u,y+h*dy,1.1+rand()*4.2,1+rand()*3.1,l*(.87+dy*.39+rand()*.23));
      }
    }
  }
  const map=new T.DataTexture(rgba,dim,dim);
  map.name='Setapak · rain trees and understory';map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
  map.generateMipmaps=true;map.needsUpdate=true;return map;
}

function districtCells(data,i){
  const [name,blocks,rows,woods]=data;
  const cell=(x,z)=>i===0?+(z>0):i===1?+(x>0):i===2?+(z>210):0;
  const bins=Array.from({length:i<3?2:1},(_,n)=>[name+(n?' II':''),[],[],[]]);
  for(const t of blocks)bins[cell(t[0],t[1])][1].push(t);
  for(const t of rows)bins[cell(t[0],t[1])][2].push(t);
  for(const t of woods)bins[cell((t[0]+t[2])*.5,(t[1]+t[3])*.5)][3].push(t);
  return bins;
}

function buildSector(T,group,grade,lite,seed){
  let state=seed>>>0;
  function random(){ state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296; }
  const positions=[],colors=[],uv=[],indices=[],palette=new Map();
  const vertex=(x,y,z,hex,f=1,u=.05,v=.17)=>{
    const id=positions.length/3;positions.push(x,y,z);
    let colour=palette.get(hex);
    if(!colour){colour=new T.Color(hex);palette.set(hex,colour);}
    colors.push(colour.r*f,colour.g*f,colour.b*f);uv.push(u,v);return id;
  };
  const quad=(a,b,c,d)=>indices.push(a,b,c,a,c,d);
  const [,blocks,rows,trees]=group;
  let crowns=0,groves=0;
  // Angles are diagram rotations around +Y, not conventional compass bearings.
  function volume(x,z,angle,w,d,levels,terrace=false){
    const c=Math.cos(angle*rad),s=Math.sin(angle*rad),base=grade(x,z);
    const top=base+levels*(levels>8?1.64:1.97);
    const color=[0xd2cfc1,0xe0d2bd,0xc8c3ae,0xdcd8d0,0xc1c4bd,0xdeccb2][Math.floor(random()*6)];
    const a=w*.5,b=d*.5;
    const pt=(u,h,v,hex,f,U,V)=>vertex(x+u*c+v*s,h,z-u*s+v*c,hex,f,U,V);
    const bottom=base-4;
    const wall=(u,v,du,dv,lo,hi,f,c,rep,tiles)=>{
      const U=rep??.05,V=tiles??.17,X=rep?0:.05,Y=tiles?0:.17;
      quad(pt(u,lo,v,c,f*.69,X,Y),pt(u+du,lo,v+dv,c,f*.69,U,Y),
        pt(u+du,hi,v+dv,c,f,U,V),pt(u,hi,v,c,f,X,V));
    };
    const cover=(u,v,ww,dd,h,hex,f)=>quad(pt(u,h,v,hex,f),pt(u+ww,h,v,hex,f),pt(u+ww,h,v+dd,hex,f),pt(u,h,v+dd,hex,f));
    for(const sign of [-1,1]){
      const sunny=.73+.28*sign*s;
      wall(-a,sign*b,w,0,bottom,top,sunny,color,Math.round(w/2.15),levels+2);
      wall(sign*a,-b,0,d,bottom,top,.61-sign*c*.24,color);
      if(levels>8){
        const q=sign*(b+.22);
        // Recessed blue-grey facade, projecting pale service cores.
        for(const u of [-a*.84,-a*.14,a*.62]){
          wall(u,q,w*.085,0,base,top+1,sunny*1.31,0xe8e4da);
          wall(u,q,0,-sign*.24,base,top+1,.65,0xc3c0b9);
        }
        wall(-a-.13,q,w+.26,0,top-.52,top+.36,.83,0xd5cdc0);
      }
    }
    if(levels>8){
      cover(-a,-b,w,d,top+.15,0x889299,.8);
      wall(-a*.65,-b*.44,a*.98,0,top,top+1.48,.62,0xd9d9d3);
      wall(-a*.65,b*.46,a*.98,0,top,top+1.48,.8,0xd9d9d3);
      for(const u of [-a*.65,a*.33])wall(u,-b*.44,0,b*.9,top,top+1.48,.51,0xd9d9d3);
      cover(-a*.65,-b*.44,a*.98,b*.9,top+1.48,0xbdbfbf,1);
    }else{
      const e=a+.26,g=b+.53,peak=top+(terrace?1.66:1.25),end=e-g*.62;
      const roof=(terrace?[0xa64837,0x995448,0x865b52,0xb84e39,0x777475]:[0x8e554a,0x7b5e56,0x777478])[Math.floor(random()*(terrace?5:3))];
      for(const side of [-1,1]){
        const tint=.9+.35*side*s;
        quad(pt(-e,top,side*g,roof,tint),pt(e,top,side*g,roof,tint),pt(end,peak,0,roof,tint*1.18),pt(-end,peak,0,roof,tint*1.18));
        indices.push(pt(e*side,top,-g,roof,.68),pt(e*side,top,g,roof,.68),pt(end*side,peak,0,roof,.83));
        wall(-e,side*g,2*e,0,top-.22,top,.68,0x4b4240);
        if(terrace){
          const y=top-1.99;
          quad(pt(-a,y,side*b,0x706967,.62),pt(a,y,side*b,0x706967,.62),pt(a,y-.56,side*(b+1.8),roof,.98),pt(-a,y-.56,side*(b+1.8),roof,.98));
          if(!lite)for(let u=-a+.6;u<a-1;u+=4.2)wall(u,side*(b+.12),.22,0,base,top,.86,0xf1e8ce);
        }
      }
    }
  }
  for(const args of blocks)volume(...args);
  for(const [x,z,a,w] of rows)volume(x,z,a,w,7.5,2,true);

  function finish(groves,crowns,blocks,rows){
    const g=new T.BufferGeometry();
    for(const [name,list,n] of [['position',positions,3],['color',colors,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(list,n));
    g.setIndex(indices);g.computeBoundingSphere();g.computeBoundingBox();
    g.userData={groves,crowns,blocks,rows,triangles:indices.length/3};
    positions.length=colors.length=uv.length=indices.length=0;
    return g;
  }
  const buildings=finish(0,0,blocks.length,rows.length);
  function grove(x,z,y,r,h,k,ink,scale){
    const count=lite?2:3,turn=random()*Math.PI;
    // Fixed in world space. Shared stem; slight crown lean varies with azimuth.
    for(let j=0;j<count;j++){
      const tile=j&&k!==2?(k===0?1:0):k;
      const u=(tile%2)*.5,v=(tile>>1)*.5;
      const a=turn+j*Math.PI/count,dx=Math.cos(a)*r,dz=Math.sin(a)*r;
      const dy=h*(1-.058*j),light=scale*(1-.09*j);
      const lean=(random()-.5)*.14;
      quad(vertex(x-dx,y,z-dz,ink,.37*scale,u+.008,v+.004),vertex(x+dx,y,z+dz,ink,.41*scale,u+.492,v+.004),
           vertex(x+dx*(1+lean),y+dy,z+dz*(1+lean),ink,light,u+.492,v+.493),
           vertex(x-dx*(1-lean),y+dy,z-dz*(1-lean),ink,light*1.19,u+.008,v+.493));
    }
    crowns++;
  }
  const greens=[0xfff8ef,0xecffe6,0xffeabc,0xcaecff,0xfff6cc,0xe7ffd6,0xebffff];
  for(const [x,z,X,Z,jitter,size] of trees){
    const count=Math.max(2,Math.round(Math.hypot(X-x,Z-z)/(10.9*size)));
    for(let i=0;i<count;i++){
      const t=(i+.1+random()*.8)/count;
      const xx=x+(X-x)*t+(random()-.5)*jitter,zz=z+(Z-z)*t+(random()-.5)*jitter;
      const r=(6.8+random()*4.5)*size,h=(8.3+random()*9.8)*size;
      const ground=grade(xx,zz),ink=greens[Math.floor(random()*greens.length)],light=.69+.6*random();
      const geomSeed=state;
      const species=i%4===0?3:i%3===0?1:0;
      grove(xx,zz,ground-1,r,h+1,species,ink,light);
      grove(xx-r*.12,zz,ground-1.15,r*.92,h*(.3+random()*.28)+1.15,2,ink,light*.83);
      if(!lite||i%4===0){
        const dx=xx+r*.54,dz=zz-r*.24;
        grove(dx,dz,grade(dx,dz)-1,r*.55,h*.68+1,1,ink,light*1.05);
      }
      state=geomSeed;groves++;
    }
  }
  return [buildings,finish(groves,crowns,0,0)];
}

export function installSetapakEdge(T,scene,{grade,lite=false}){
  const opts={vertexColors:true,fog:true,side:T.DoubleSide};
  const mats=[
     new T.MeshBasicMaterial({...opts,name:'Setapak · atmospheric massing',map:facadeMap(T)}),
     new T.MeshBasicMaterial({...opts,name:'Setapak · broadleaf',map:groveMap(T),alphaTest:.42})
  ];
  const root=new T.Group();root.name='Setapak · neighbourhood silhouettes';
  groups.forEach((region,i)=>districtCells(region,i).forEach((data,j)=>{
    buildSector(T,data,grade,lite,11731+i*131+j*239).forEach((g,k)=>{
      if(!g.index.count)return;
      const o=new T.Mesh(g,mats[k]);
      o.name='Setapak / '+data[0]+(k?' · grove':'');o.matrixAutoUpdate=false;o.castShadow=o.receiveShadow=false;root.add(o);
    });
  }));
  scene.add(root);
  return root;
}
