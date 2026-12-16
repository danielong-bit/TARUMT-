import {anchor, riseWest, tile} from './block-l/placement.mjs';
import {campusProfile, campusSiteHeight} from './campus-height.mjs';

// Install after gradeLegacyScene. The upper cafeteria and the road landing
// have different datums. The staircase in block-l/approaches.mjs is the
// ONLY floor: these fittings never lay another ramp or slab across it.
// Red roof, bank and pale rail are visible in the reference. Connections,
// hardware, planting and wayfinding are illustrative, not survey data.
export function installYumRimbaApproach(T,a,grade=campusProfile){
  const root=new T.Group();
  root.name='Block L / west rain walk';
  a.scene.add(root);
  const {w,d,z}=riseWest, foot=riseWest.x-w/2;
  const high=grade(...anchor)+tile, low=campusSiteHeight('yum-c-landing')+tile;
  const rise=(high-low)/12, span=w/5, rail=d/2-.069;
  const boxes=[], q=new T.Quaternion(), axis=new T.Vector3(0,1,0);
  function box(x,y,z,w,h,d,color,rot=null){
    const tr=new T.Matrix4().compose(new T.Vector3(x,y,z),
      rot||new T.Quaternion(),new T.Vector3(w,h,d));
    boxes.push([tr,color]);
  }
  function rod(A,B,r,c){
    const v=new T.Vector3().fromArray(B).sub(new T.Vector3().fromArray(A));
    const length=v.length();q.setFromUnitVectors(axis,v.normalize());
    box(...A.map((a,i)=>(a+B[i])/2),r,length,r,c,q);
  }
  const pale=0xc9cdc0, shadow=0x868d81, olive=0x374b43, cream=0xe1ded1;
  const roof=i=>low+3+rise*Math.min(12,i*3+1);
  // Five existing corrugated panels. Tie the inside edges together over
  // each flashing, return the gutter at the posts and brace each upright.
  for(const side of [-1,1]){
    const line=z+side*rail;
    for(let i=0;i<5;i++){
      const x=foot+span*i, y=roof(i);
      box(x+span/2,y-.204,line,span+.016,.116,.081,pale);
      if(i){
        const gap=y-roof(i-1);
        box(x,y-.21-gap/2,line,.081,gap+.065,.084,shadow);
      }
      box(x+span/2,y-.158,z+side*1.418,span+.035,.094,.081,0x954433);
      box(x+span/2,y-.104,z+side*1.45,span+.04,.023,.029,0xc36c54);
    }
  }
  const posts=[[.61,0,low],[.68+(w-.68-.85-1.18)/2+.13,2,low+6*rise],[w-.85,4,high]];
  for(const [u,i,floor] of posts){
    const x=foot+u, y=roof(i)-.231;
    box(x,y,z,.111,.159,2.54,pale);
    for(const side of [-1,1]){
      const line=z+side*rail;
      box(x,y-.115,line,.152,.073,.141,shadow);
      rod([x,y-.526,line],[x,y-.048,line-side*.464],.052,pale);
      box(x,floor+.219,line,.109,.058,.117,shadow);
      box(x,floor+.071,line,.177,.145,.163,0x9c9c8e);
    }
  }
  // Rain cover at the lower turn. The western side remains open to the
  // crossing. The bolted sockets use the existing post centres.
  for(const postZ of [2.11,5.84]){
    const y=low+2.686;
    box(-66.91,y,postZ,2.401,.142,.086,pale);
    for(const side of [-1,1]){
      const x=-66.91+side*1.06;
      rod([x,y-.437,postZ],[x-side*.39,y-.018,postZ],.049,pale);
      box(x,low+.342,postZ,.166,.035,.167,shadow);
      box(x,low+.014,postZ,.18,.028,.18,0x7c8176);
    }
  }
  // Across the foot of the stair: thin edge channel with slatted insert.
  // Keep the top less than 1 cm above the ceramic floor, never a new step.
  const dx=foot+.224;
  box(dx,low+.003,z,.153,.005,1.986,0x424945);
  for(const side of [-1,1])box(dx+side*.08,low+.005,z,.014,.006,2.005,0x8c918a);
  const slots=a.lite?30:50;
  for(let j=0;j<slots;j++)box(dx,low+.007,z-.988+(j+.5)*1.976/slots,.148,.004,.88/slots,0x929488);
  // A board facing each way at the head, using the same physical backing.
  // Its bottom clears the high tread. No billboard or camera-facing UI.
  const sx=foot+span*3.5, sy=roof(3)-.596;
  box(sx,sy,z,.078,.368,1.832,cream);
  for(const side of [-1,1]){
    box(sx,sy+.291,z+side*.64,.032,.231,.031,shadow);
    const board=a.sign?.(side>0?'RIMBA / BLOCK C':'YUM YUM',sx+side*.043,sy,z,1.784,.328,
      {yaw:side*Math.PI/2,background:'#364b43',color:'#f9f3db'});
    if(board?.isMesh)board.name='Block L / west rain walk / wayfinding';
  }
  // Where the approach turns away at the foot, a small painted chevron
  // on the existing rail points north toward the road, not into the lawn.
  box(-67.937,low+.632,z,.034,.397,.523,olive);
  for(const sign of [-1,1])rod([-67.917,low+.632,z-.092],[-67.917,low+.632+.124*sign,z+.054],.047,cream);

  const steel=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({
    roughness:.68,metalness:.13}),boxes.length);
  const color=new T.Color();
  boxes.forEach(([m,c],i)=>{steel.setMatrixAt(i,m);steel.setColorAt(i,color.set(c));});
  steel.name='Block L / west rain walk / bracing';
  steel.castShadow=steel.receiveShadow=true;steel.computeBoundingSphere();root.add(steel);

  // Low strap-leaf clumps sit outside, rather than on the cut polygon.
  // Root each clump independently so neither flight gets a level hedge.
  let seed=1701;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const vertices=[],colors=[],palette=[0x688140,0x587039,0x7c934d,0x809b55,0x4a6838];
  const vertex=(pt,f)=>{vertices.push(...pt);colors.push(color.r*f,color.g*f,color.b*f);};
  for(const side of [-1,1])for(let j=0;j<(a.lite?30:56);j++){
    const t=random(),x=foot+.273+t*(w-.72),c=z+side*(1.405+.725*random());
    if(t>.26&&t<.44)continue;
    const y=grade(x,c)-.057, height=.157+.248*random();
    for(let i=0;i<6;i++){
      const b=random()*Math.PI*2, h=height*(.74+.50*random()),r=.082+.14*random();
      const u=Math.cos(b),v=Math.sin(b),s=.012+random()*.024;
      color.set(palette[Math.floor(random()*palette.length)]);
      const base=[x,y,c],mid=[x+u*r*.38,y+h*.78,c+v*r*.38];
      const L=[mid[0]-s*v,mid[1]-.028,mid[2]+s*u],R=[mid[0]+s*v,mid[1]-.028,mid[2]-s*u];
      const tip=[x+r*u,y+h,c+r*v];
      for(const [a,b] of [[L,mid],[mid,R]]){
        vertex(base,.26);vertex(a,.71);vertex(b,.82);
        vertex(b,.82);vertex(a,.71);vertex(tip,1.21);
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.computeVertexNormals();g.computeBoundingSphere();
  const bank=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.91,side:T.DoubleSide}));
  bank.name='Block L / west rain walk / planted bank';bank.receiveShadow=true;root.add(bank);
  return root;
}

