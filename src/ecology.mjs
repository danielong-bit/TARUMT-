import {addEastPlanting} from './east-planting.mjs';
import {mapRoad as eastMap} from './campus-packs/campus-road-plan.mjs';
import {createRoadPlantFit} from './campus-packs/campus-road-ecology.mjs';
/**
 * Setapak gardens. Coordinates in metres; optional yaw is in radians about +Y.
 * buildEcology(THREE,{scene,present,after,ecology:{
 *   palms: [[x,z,scale=1,y=0]], figs: [[x,z,scale=1,y=0]],
 *   clearBoles: true, // narrower, root-free trunks for separately batched roadside figs
 *   beds: [[x,z,w,d,y=0,yaw=0,spacing=1.65]], groves: [[x,z,w,d,count,y=0]],
 *   vines: [[x,z,topY,w,drop,yaw=0]], debris: [[x,z,radius=2,y=0]]
 * }})
 * Set the surface Y at the lawn / paving height. Vines face +Z before rotation.
 * No frame hook or remote assets. Return value contains optional trunk footprints.
 */
export function buildEcology(THREE,api) {
  const {scene,present,after}=api, cfg=api.ecology ?? {
    palms:[[-33,34],[-33,24],[-33,14],[-33,4],[33,-14],[33,-24],[33,-34]],
    figs:[[-113,11,1.1],[-121,7,.84],[-123,16,.9],[88,2,1.18],[98,-24,1.1]],
    beds:[[-33,23,1.75,28],[-119,11,6,11],[86,6,12,4]],
    groves:[[139,-79,36,62,56],[123,-27,26,36,30],[103,9,42,23,22]],
    debris:[[-32,30,2.1],[-113,7,2],[35,-26,2.2]]
  };
  const tau=Math.PI*2, {sin,cos}=Math, trunks=[], meshes=[];
  let state=(cfg.seed??178408)>>>0;
  const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const between=(a,b)=>a+(b-a)*rand(), pick=a=>a[Math.floor(rand()*a.length)];
  const at=(p,a,r,h=0)=>[p[0]+cos(a)*r,p[1]+h,p[2]+sin(a)*r];
  const add=(a,b,m=1)=>[a[0]+b[0]*m,a[1]+b[1]*m,a[2]+b[2]*m];
  const mix=(a,b,t)=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),a[2]+t*(b[2]-a[2])];
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const norm=a=>{const n=Math.hypot(...a)||1;return a.map(x=>x/n);};
  const O=[0,0,0], Y=[0,1,0];
  const materials=new Set(), palette=new Map();
  const leafMaterial=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  leafMaterial.name='Setapak • hand-coloured foliage';
  leafMaterial.emissive.setHex(0x12180d);
  leafMaterial.emissiveIntensity=.42;
  materials.add(leafMaterial);

  // Existing site slabs are still unbatched when this runs. Sample only broad,
  // horizontal surfaces. A supplied y always wins over this convenience pass.
  const floors=[],hills=[],walls=[];
  let base=0;
  for(const o of scene.children){
    if(!o.isMesh || o.isInstancedMesh)continue;
    const {x,y,z}=o.position, g=o.geometry, p=g.parameters||{},scale=o.scale;
    if(g.type==='SphereGeometry' && y<0 && scale.x>8 && scale.z>8){
      hills.push([x,y,z,scale.x*p.radius,scale.y*p.radius,scale.z*p.radius]); continue;
    }
    const plane=g.type==='PlaneGeometry' && Math.abs(Math.cos(o.rotation.x))<.01;
    if(!plane && g.type!=='BoxGeometry')continue;
    const w=scale.x*p.width,d=plane?scale.y*p.height:scale.z*p.depth,h=plane?0:p.height*scale.y;
    if(w<.45||d<.45)continue;
    const row=[x,z,w/2,d/2,cos(o.rotation.y),sin(o.rotation.y),y+h/2];
    if(w>65&&d>65&&y<.1)base=y;
    else if(y+h/2<=.115&&y+h/2>=-.15)floors.push(row);
    else if(h>2.2&&y-h/2<.2&&w>2&&d>2)walls.push(row);
  }
  const covers=(x,z,[a,b,u,v,c,s],margin=0)=>
    Math.abs((x-a)*c-(z-b)*s)<u+margin&&Math.abs((x-a)*s+(z-b)*c)<v+margin;
  function level(x,z,y){
    if(y!==undefined)return y;
    let result=base;
    for(const f of floors)if(f[6]>result&&covers(x,z,f))result=f[6];
    return result;
  }
  function hillTop(x,z,y){
    let height=y;
    for(const [a,b,c,rx,ry,rz] of hills){
      const q=1-((x-a)/rx)**2-((z-c)/rz)**2;
      if(q>0)height=Math.max(height,b+Math.sqrt(q)*ry);
    }
    return height;
  }

  // Prototype triangles are already in local space. No per-leaf Object3D allocation.
  function prototype(draw){
    const pos=[],rgb=[];
    function tri(a,b,c,color,v=1){
      pos.push(...a,...b,...c);
      if(!palette.has(color)) palette.set(color,new THREE.Color(color));
      const {r,g,b:blue}=palette.get(color);
      for(let k=0;k<3;k++)rgb.push(r*v,g*v,blue*v);
    }
    function quad(a,b,c,d,col,v=1){tri(a,b,c,col,v);tri(c,d,a,col,v);}
    function rod(a,b,r0,r1,col,n=5){
      const axis=norm(add(b,a,-1)),i=norm(cross(axis,Math.abs(axis[1])>.94?[1,0,0]:Y)),j=cross(axis,i);
      const rim=(p,r,t)=>add(add(p,i,r*cos(t)),j,r*sin(t));
      let A=rim(a,r0,0),B=rim(b,r1,0);
      for(let k=1;k<=n;k++){
        const angle=k*tau/n,C=rim(a,r0,angle),D=rim(b,r1,angle);
        quad(A,C,D,B,col,k%3===0?.89:1); A=C;B=D;
      }
    }
    // Irregular umbrella silhouette, shaded lower lip, lighter fresh growth above.
    function crown(p,rx,ry,rz,col,n=7,angular=false){
      const r=rand()*tau;
      const rim=Array.from({length:n},(_,k)=>{
        const a=r+k*tau/n, s=between(.78,1.22);
        return [p[0]+rx*s*cos(a),p[1]+ry*between(-.32,.19),p[2]+rz*s*sin(a)];
      });
      const tip=[p[0]+rx*.16,p[1]+ry,p[2]-rz*.1], base=[p[0],p[1]-ry*.78,p[2]];
      for(let k=0;k<n;k++){
        const a=rim[k],b=rim[(k+1)%n];
        tri(base,a,b,col,between(.48,.75));
        if(angular)tri(tip,b,a,col,between(.94,1.13));
        else {
          const u=add(mix(a,tip,.26),Y,ry*.31),v=add(mix(b,tip,.26),Y,ry*.31);
          quad(a,b,v,u,col,between(.78,.98));tri(tip,v,u,col,between(.96,1.16));
        }
      }
    }
    // Folded lanceolate blades, some turned in profile against the sky.
    function blade(p,a,len,rise,arch,w,col){
      const mid=at(p,a,len*.48,rise*.5+arch), tip=at(p,a,len,rise);
      const l=at(mid,a+tau*.25,w,-w*.37), r=at(mid,a-tau*.25,w,-w*.42);
      tri(p,l,mid,col,.83);tri(l,tip,mid,col,1.05);
      tri(p,mid,r,col,.69);tri(mid,tip,r,col,.91);
    }
    function frond(p,a,len,rise,arch,w,col,n){
      const center=t=>at(p,a,len*t,rise*t+4*arch*t*(1-t));
      for(let j=0;j<n;j++){
        const t=j/n,q=(j+1)/n,U=center(t),V=center(q),m=(t+q)*.5,
          side=a+tau*.25, s=w*(.3+.7*sin(Math.PI*m))*(1-.38*m);
        const L=at(U,side,.032*len*(1-t)),R=at(V,side,.032*len*(1-q));
        if(j===n-1)tri(U,L,V,col,.84);else quad(U,L,R,V,col,.84);
        for(const sign of [-1,1]){
          const offset=side+sign*.23, root=sign===1?L:U, end=sign===1?R:V;
          const tip=at(at(center(Math.min(1,m+.046)),offset,sign*s),a,len*.045,-s*.56);
          const elbow=at(at(U,offset,sign*s*.67),a,len*.047,-s*.27);
          const colorScale=between(.83,1.13);
          tri(root,elbow,end,col,colorScale*.86);tri(elbow,tip,end,col,colorScale);
        }
      }
    }
    draw({tri,quad,rod,crown,blade,frond});
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
    return geometry;
  }

  const m4=new THREE.Matrix4(),shade=new THREE.Color();
  const place=(x,y,z,s=1,yaw=rand()*tau,sy=s,sz=s,tone=between(.82,1.12))=>[x,y,z,s,yaw,sy,sz,tone];
  function batch(group,name,locations,draw,casts=false,material=leafMaterial){
    if(!locations.length)return;
    const geo=typeof draw==='function'?prototype(draw):draw;
    const mesh=new THREE.InstancedMesh(geo,material,locations.length);
    mesh.name='Setapak • '+name;
    mesh.castShadow=casts && cfg.shadows!==false;mesh.receiveShadow=cfg.shadows!==false && material===leafMaterial;
    for(let i=0;i<locations.length;i++){
      const [x,y,z,s,angle,sy,sz,v]=locations[i];
      m4.makeRotationY(angle);
      m4.scale(new THREE.Vector3(s,sy,sz)); m4.setPosition(x,y,z);
      mesh.setMatrixAt(i,m4);
      if(material===leafMaterial)mesh.setColorAt(i,shade.setRGB(v,v,v));
    }
    mesh.computeBoundingSphere?.();
    group.add(mesh); meshes.push(mesh);
  }
  // Only road-conflicting planting positions move. RNG state and schedules are
 // preserved; no delegated work or camera-dependent ecology.
 const roadFitter=createRoadPlantFit({
  recurve:scene.userData.campusMalinjaRecurve===true,
  open:(x,z,r)=>!walls.some(f=>covers(x,z,f,r))&&!floors.some(f=>covers(x,z,f,r))
 });
 const roadFit=roadFitter.fit;
  const palms=[], figs=[], forest=[], beds=[], flowers=[], weeds=[], wild=[], dry=[], chips=[], paper=[], shadePads=[], wall=[];
  const clearBoles=cfg.clearBoles===true,figRadius=clearBoles?.30:.60,figFootprint=clearBoles?.50:.94;
  for(const [type,rows,locations] of [['palm',cfg.palms,palms],['fig',cfg.figs,figs]]){
    for(const [px,pz,s=1,floor] of rows??[]){
      const [x,z]=roadFit(type,px,pz,(type==='fig'?figFootprint:.46)*s);
      const y=level(x,z,floor);
      const fig=type==='fig', angle=rand()*tau;
      locations.push(place(x,y,z,s,angle,s*between(.92,1.08)));
      trunks.push({x,y,z,r:(fig?figRadius:.25)*s,type});
      shadePads.push(place(x,y+.024,z,s*(fig?4.6:1.7),angle,1,s*(fig?3.9:1.45)));
      const count=fig?5:2;
      for(let j=0;j<count;j++){
        const a=angle+j*tau/count,r=between(.32,fig?1.26:.67)*s;
        wild.push(place(x+cos(a)*r,y,z+sin(a)*r,between(.65,1.21)*s));
      }
      if(!fig)dry.push(place(x,y+.035,z,s*.87,angle));
    }
  }
  for(const [x,z,w,d,count=25,floor] of cfg.groves??[]){
    // Stratified jitter avoids straight rows without terrain queries or a CPU worker.
    const nx=Math.max(1,Math.round(Math.sqrt(count*w/d))),nz=Math.ceil(count/nx);
    for(let j=0;j<count;j++){
      const u=x+w*((j%nx+between(.13,.87))/nx-.5),v=z+d*((Math.floor(j/nx)+between(.13,.87))/nz-.5);
      const sy=between(.72,1.48),s=sy*between(.8,1.21),angle=rand()*tau;
      const y0=level(u,v,floor), top=floor===undefined?hillTop(u,v,y0):floor;
      const slope=top>y0+.16;
      const y=slope?top-.46:y0;
      if(!slope && (walls.some(b=>covers(u,v,b,1.3))||floors.some(b=>covers(u,v,b,.55))))continue;
      // Draw the same recipe and number of random values as before.
      const [tx,tz]=roadFit('canopy',u,v,.5*s);
      const ground=tx===u&&tz===v?y:level(tx,tz,floor);
      const ty=tx===u&&tz===v?y:floor!==undefined?ground:Math.max(ground,hillTop(tx,tz,ground)-.46);
      forest.push(place(tx,ty,tz,s,angle,sy,s,between(.61,1.14)));
      trunks.push({x:tx,y:ty,z:tz,r:.38*s,type:'canopy'});
      if(slope)continue;
      shadePads.push(place(tx,ty+.022,tz,s*3.8,angle,1,s*3.3));
      if(j%3===0)wild.push(place(tx+.8,ty,tz,between(.7,1.3)));
    }
  }
  for(const [px,pz,w,d,floor,angle=0,spacing=1.65] of cfg.beds??[]){
    const [x,z]=roadFit('bed',px,pz,Math.hypot(w,d)*.5+.25);
    const cell=Number.isFinite(spacing)&&spacing>=1?spacing:1.65;
    const nx=Math.max(1,Math.ceil(w/cell)),nz=Math.max(1,Math.ceil(d/cell));
    const coord=(a,b)=>[x+a*cos(angle)+b*sin(angle),floor,z-a*sin(angle)+b*cos(angle)];
    for(let j=0;j<nx*nz;j++){
      const u=(j%nx+.5)/nx-.5,v=(Math.floor(j/nx)+.5)/nz-.5;
      const [a,,b]=coord(u*w+between(-.08,.08),v*d+between(-.08,.08));
      const y=level(a,b,floor),scale=Math.min(1.24,(w/nx+d/nz)*.41);
      beds.push(place(a,y,b,w/nx*.89,angle+between(-.55,.55),between(.74,.98)*scale,d/nz*.89));
      if(j%3!==2) flowers.push(place(a,y,b,scale,rand()*tau,scale*.92));
      const [wx,,wz]=coord(u*w+between(-.46,.46)*scale,v*d+between(-.46,.46)*scale);
      (j%3===1?wild:weeds).push(place(wx,level(wx,wz,floor),wz,between(.94,1.6)*scale));
    }
  }
  for(const [x,z,r=2,floor] of cfg.debris??[]){
    const scatter=(s,layer,h)=>{
      const a=tau*rand(),dist=Math.sqrt(rand())*r;
      const u=x+cos(a)*dist,v=z+sin(a)*dist;
      layer.push(place(u,level(u,v,floor)+h,v,s));
    };
    for(let j=0;j<6;j++)scatter(between(.54,1.28),chips,.007);
    for(let j=0;j<2;j++)scatter(between(.93,1.2),paper,.024+rand()*.012);
    for(let j=0;j<3;j++)scatter(between(.32,.78),weeds,0);
  }
  for(const [x,z,top,w,drop,yaw=0] of cfg.vines??[]){
    const count=Math.max(1,Math.ceil(w/1.4));
    for(let j=0;j<count;j++){
      const a=w*((j+between(.35,.65))/count-.5);
      const len=drop*between(.4,1),sz=between(.85,1.24);
      wall.push(place(x+a*cos(yaw)+sin(yaw)*.08,top,z-a*sin(yaw)+cos(yaw)*.08,
                      w/count/1.4,yaw,len/3,sz,between(.77,1.07)));
    }
  }

  const figSkirt=[],groveSkirt=[];
  function foliageEdge(list,p,rx,ry,rz,n,top=false){
    for(let j=0;j<n;j++){
      const a=tau*(j+.17)/n,t=top?(j%2?-.42:-.61):(j%2?.53:.24);
      list.push([[p[0]+rx*cos(a)*.81,p[1]-ry*t,p[2]+rz*sin(a)*.82],a,rx*1.04,ry*1.15]);
    }
  }
  batch(scene,'royal palms',palms,({rod,frond,crown})=>{
    const stem=t=>[.53*t*t-.17*t,7.35*t,.2*sin(3*t)];
    for(let j=0;j<10;j++){
      const t=j/10, r=.21+.095*Math.exp(-11*t)-.074*t, c=j>=8?0x819453:j%3?0xb2a084:0x948875;
      rod(stem(t),stem(t+.1),r,r-.008,c,7);
      if(j<8)rod(stem(t),stem(t+.009),r+.005,r+.005,0x796953,7);
    }
    const head=stem(1);
    for(let j=0;j<12;j++){
      const a=j*2.39996,h=j<5?between(-1.92,-1.24):j<10?between(-.63,.23):between(1.14,1.8);
      const col=j<5?pick([0x406942,0x547440]):pick([0x638b40,0x86a94c,0x659c52]);
      frond(head,a,j<10?between(2.78,3.52):1.95,h,between(.91,1.31),between(.44,.62),col,12);
    }
    for(let j=0;j<5;j++)crown(at(head,j*2.4,.18,-.33-(j%2)*.13),.14,.19,.14,0xb19c43,5,true);
  },true);

  batch(scene,'strangler figs',figs,({rod,crown,blade})=>{
    const bark=0x785d43, fork=[.27,3.37,.08];
    rod([0,-.08,0],fork,clearBoles?.30:.62,clearBoles?.27:.45,bark,8);
    for(let k=0;k<7;k++){
      const a=k*tau/7,root=at(O,a,between(1.1,1.8),.018),heel=at(O,a,.46,.86);
      if(!clearBoles){
        rod(root,heel,.053,.23,0x886c50);
        rod(heel,at(fork,a+.48,.37,-.34),.23,.106,0x846647);
      }
      const knee=at(fork,a,between(1,1.92),between(.86,1.38));
      const bough=at(knee,a+.24,between(1.23,1.88),between(1.13,1.9));
      rod(fork,knee,.32,.21,bark);rod(knee,bough,.21,.116,0x6f5846);
      const branch=at(knee,a-.75,1.47,1.41);
      rod(knee,branch,.127,.048,bark,4);
      foliageEdge(figSkirt,bough,2.61,1.55,2.07,8);
      foliageEdge(figSkirt,bough,2.84,1.62,2.26,7,true);
      for(let j=0;j<5;j++){const tip=at(bough,a+j*1.37,.64+j*.28,.24+(j%2)*.63);foliageEdge(figSkirt,tip,.62,.48,.59,3,j%2===0);}
      for(let j=0;j<13;j++){
        const a2=j*2.399963+k, radius=.39+Math.sqrt(j/12)*1.72, bud=at(bough,a2,radius,.14+between(-.27,.84));
        const tone=pick([0x4b6d42,0x587746,0x576e46,0x637f49]);
        crown(bud,between(.38,.75),between(.34,.67),between(.41,.71),tone,9);
        for(let l=0;l<10;l++){
          const ra=a2+l*2.4;blade(at(bud,ra,between(.18,.64),between(-.20,.39)),ra,between(.11,.27),between(-.1,.06),.031,between(.045,.083),tone);
        }
      }
      for(let j=0;j<7;j++)crown(at(branch,j*2.4,between(.22,.78),between(-.21,.56)),.51,.46,.57,0x476842,8);
      // A few aerial roots stop halfway down; others have reached the soil.
      for(let j=0;j<2;j++){
        const p=mix(knee,bough,.19+j*.17),floor=k%3===0&&j===0?0:between(2.11,3.61);
        if(!clearBoles)rod([p[0]+.086,floor,p[2]],p,floor===0?.069:.008,.046,0x725a43,3);
      }
    }
    foliageEdge(figSkirt,[.27,7.55,.14],3.62,1.66,3.06,12,true);
    for(let j=0;j<30;j++){
      const a=j*2.399963, f=Math.sqrt(j/29);
      const pt=at([.27,7.55,.14],a,f*3.45,between(.1,.92)-f*.59);
      crown(pt,between(.49,.89),between(.42,.86),between(.45,.82),pick([0x68864b,0x5b7944,0x75894b]),10);
      for(let l=0;l<8;l++){
        const ra=a+l*2.4;blade(at(pt,ra,between(.23,.61),between(.08,.54)),ra,.21,-.016,.025,.064,0x718747);
      }
    }
  },true);

  batch(scene,'hillside canopy',forest,({rod,crown})=>{
    rod(O,[.65,6.2,.19],.41,.16,0x635744,5);
    for(let j=0;j<4;j++){
      const p=at([.48,5.35,.12],j*2.4,1.8,between(.4,1.69));
      rod([.38,3.88,.11],p,.19,.081,0x635744,3);
      foliageEdge(groveSkirt,p,2.88,1.74,2.52,5);
      crown(p,2.92,1.95,2.54,pick([0x446e49,0x527a4b,0x3c6849]),7,true);
    }
    foliageEdge(groveSkirt,[.51,7.9,.1],3.62,2.17,3.28,9,true);
    crown([.51,7.9,.1],3.41,1.82,3.14,0x73914c,8);
  });

  // An opaque alpha-tested texture is generated once on the client. It is a
  // fringe of individually drawn twigs and folded leaves, never a tree billboard.
  let sprays;
  if(typeof document!=='undefined' && (forest.length||figs.length) && cfg.sprays!==false){
    const c=document.createElement('canvas');c.width=384;c.height=256;
    const ctx=c.getContext('2d');
    if(ctx){
      const saved=state;state=350024;
      ctx.lineCap='round';
      for(let j=0;j<31;j++){
        const x=between(86,302),y=between(30,126);
        const a=tau*j/31,r=between(43,98),tx=Math.max(26,Math.min(354,x+cos(a)*r));
        const ty=Math.max(21,Math.min(228,y+sin(a)*r+37));
        ctx.strokeStyle='#506238';ctx.lineWidth=1.35;
        ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo((tx+x)/2,y+20,tx,ty);ctx.stroke();
        for(let k=0;k<13;k++){
          const u=k/12,px=x+(tx-x)*u,py=y+(ty-y)*u,dir=a+(k%2?1:-1)*between(.52,1.19);
          const w=between(3,8),l=between(11,27);
          ctx.save();ctx.translate(px,py);ctx.rotate(dir);
          ctx.fillStyle=pick(['#597442','#74894b','#637d43','#929950','#657e3b','#485f3e']);
          ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(l*.3,-w,l*.7,-w,l,0);
          ctx.bezierCurveTo(l*.72,w,l*.39,w,0,0);ctx.fill();
          ctx.fillStyle='rgba(30,64,30,.22)';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(l,0);
          ctx.bezierCurveTo(l*.72,w,l*.39,w,0,0);ctx.fill();ctx.restore();
        }
      }
      state=saved;
      sprays=new THREE.CanvasTexture(c);sprays.colorSpace=THREE.SRGBColorSpace;
      const fringe=new THREE.MeshLambertMaterial({map:sprays,side:THREE.DoubleSide,alphaTest:.41,
        emissive:0x15260c,emissiveIntensity:.68});
      materials.add(fringe);
      function edgeGeom(list){
        const pos=[],uv=[];
        for(const [p,a,w,h] of list){
          const low=at(p,a,.18*w,-.46*h),high=at(p,a,-.06*w,.54*h);
          const left=at(low,a+Math.PI/2,-.51*w),right=at(low,a+Math.PI/2,.51*w);
          const tl=at(high,a+Math.PI/2,-.53*w),tr=at(high,a+Math.PI/2,.53*w);
          pos.push(...left,...right,...tr,...left,...tr,...tl);
          uv.push(0,0,1,0,1,1,0,0,1,1,0,1);
        }
        const g=new THREE.BufferGeometry();
        g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
        g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();
        return g;
      }
      if(figs.length)batch(scene,'fig branchlets',figs,edgeGeom(figSkirt),false,fringe);
      if(forest.length)batch(scene,'canopy branchlets',forest,edgeGeom(groveSkirt),false,fringe);
    }
  }

  batch(scene,'bird’s-nest ferns',beds,({blade})=>{
    for(let j=0;j<16;j++){
      const inner=j>10;
      blade(O,j*2.39996,inner?between(.16,.47):between(.54,.91),
            inner?between(.61,.94):between(.13,.45),.21,between(.1,.17),
            inner?0x8cae51:pick([0x497c51,0x396c46,0x669944]));
    }
  });
  batch(present,'scarlet ixora',flowers,({crown,blade,rod})=>{
    for(let j=0;j<3;j++){
      const a=j*tau/3,p=at(O,a,.31,between(.76,.95));
      rod(O,p,.018,.013,0x568045,3);
      blade(mix(O,p,.7),a+.7,.26,.15,.06,.089,0x426d40);
      for(let k=0;k<3;k++)crown(at(p,k*tau/3,.062,k===1?.05:0),.095,.086,.092,
                                k===1?0xff9d4c:0xec513e,5,true);
    }
  });

  batch(after,'wild ginger and velvet ferns',wild,({frond,blade})=>{
    for(let j=0;j<7;j++){
      const a=j*2.4;
      if(j<4)frond(O,a,between(.85,1.31),between(.23,.49),.47,.236,0x52753d,5);
      else blade(O,a,between(.31,.75),between(.78,1.29),.27,.157,pick([0x66853e,0x91a14b]));
    }
  });
  batch(after,'lalang and seed heads',weeds,({tri,rod,blade})=>{
    for(let j=0;j<21;j++){
      const a=j*2.4,p=at(O,a,rand()*.27),size=between(.24,.87);
      const tip=at(p,a,size*.7,size),knee=at(p,a,size*.14,size*.57),rim=at(knee,a+1.57,.04);
      const col=pick([0x859047,0x797b42,0x92a95a,0x526835]);
      tri(p,knee,rim,col,.68);tri(knee,tip,rim,col);
      if(j<3){rod(p,tip,.009,.006,0xa99f61,3);blade(tip,a,.11,.17,.022,.024,0xe0ca88);}
    }
  });
  batch(after,'fallen palm fronds',dry,({frond})=>{
    frond([.07,.02,.02],.23,2.47,.047,.145,.44,0x90703b,8);
  });
  batch(after,'pothos on eaves',wall,({rod,tri})=>{
    const heart=(p,sign,s,col)=>{
      const side=sign*s;
      const a=add(p,[.22*side,.028*s,.067]),b=add(p,[-.092*side,-.17*s,.04]);
      const mid=add(p,[.112*side,-.139*s,.133]),tip=add(p,[.168*side,-.37*s,.085]);
      tri(p,a,mid,col,.91);tri(p,mid,b,col,.7);
      tri(a,tip,mid,col,1.08);tri(b,mid,tip,col,.89);
    };
    for(let j=0;j<3;j++){
      const start=[(j-1)*.46,0,.08],len=j===1?3:between(1.12,2.62);
      let prev=start;
      for(let k=1;k<=10;k++){
        const p=[start[0]+.103*sin(k*1.6+j),-len*k/10,.097+.035*cos(k)];
        rod(prev,p,.019,.015,0x425331,3);
        const sign=k%2?1:-1,s=(1-k*.048)*between(.88,1.21);
        heart(mix(prev,p,.21),sign,s,pick([0x668641,0x8e9c41,0x517341]));
        if(k<=6)heart(mix(prev,p,.63),-sign,s*.85,pick([0x41713a,0x74933d]));
        prev=p;
      }
    }
  });
  batch(after,'weathered concrete chips',chips,({crown})=>{
    for(let j=0;j<5;j++){
      const s=between(.054,.147);
      crown(at(O,j*2.48,rand()*.4,s*.28),s,s*.51,s*.68,pick([0x998b73,0x726e60,0xbbb7a6]),5,true);
    }
  });
  batch(after,'rain-curled notices',paper,({quad,tri})=>{
    quad([-.11,0,-.15],[-.11,0,.15],[.11,0,.15],[.11,0,-.15],0xcec7a7);
    tri([.035,0,.15],[.11,.044,.175],[.11,0,.081],0xf2e5bc);
    for(let i=0;i<5;i++){
      const z=-.1+.023*i,w=i===0?.061:.085;
      quad([-.084,.003,z],[-.084,.003,z+.007],[w,.003,z+.007],[w,.003,z],i===0?0x993c34:0x726d60);
    }
  });

  // Radial vertex-alpha contact shadows; no alpha textures or shadow-map passes.
  if(shadePads.length && cfg.contacts!==false){
    const geo=new THREE.BufferGeometry(),pos=[],rgba=[];
    for(let k=0;k<14;k++){
      const a=k*tau/14,b=(k+1)*tau/14;
      pos.push(0,0,0,cos(b),0,sin(b),cos(a),0,sin(a));
      rgba.push(.035,.058,.04,.51,.035,.058,.04,0,.035,.058,.04,0);
    }
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(rgba,4));
    const shadeMat=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
    materials.add(shadeMat);batch(scene,'soft contact shadows',shadePads,geo,false,shadeMat);
  }
  const nature={trunks,meshes,roadPlantMoves:roadFitter.moved,dispose(){
    for(const mesh of meshes){mesh.removeFromParent();mesh.geometry.dispose();mesh.dispose?.();}
    for(const mat of materials)mat.dispose();
    sprays?.dispose();
  }};
  // The full map, smoke tests and both bakes declare a grove east of Gate 7.
  // The standalone ecology demo and smaller scenes are unaffected by default.
  const fullEast=cfg.groves?.some(([x])=>x>224);
  if(cfg.eastPlanting??fullEast)nature.east=addEastPlanting(THREE,nature,eastMap);
  return nature;
}
