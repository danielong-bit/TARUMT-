// Low-frequency broad foliage close to the public path. Local, seeded geometry
// with face-centre veins and highlights on the upper side of the blade.
const {sin,cos,PI,pow}=Math;
function botany(T,parent,name){
  const pos=[],rgb=[],colour=new T.Color();
  const face=(a,b,c,tone,k,l=k,m=k)=>{
    pos.push(...a,...b,...c);colour.set(tone);
    for(const f of [k,l,m])rgb.push(colour.r*f,colour.g*f,colour.b*f);
  };
  function leaf(x,y,z,a,L,W,H,droop,tone,k,steps){
    const c=cos(a),s=sin(a),f=(t,j)=>{
      const d=L*t,side=(j*W)*pow(Math.max(0,sin(PI*t)),.67)*(.91+.22*t);
      const bend=.127*H*sin(t*5.1+a)*t+.52*side*t*sin(1.3*a+t);
      return [x+d*c-(side+bend)*s,y+H*t-droop*t*t-Math.abs(side)*.29,z+d*s+(side+bend)*c];
    };
    for(let i=0;i<steps;i++){
      const t=i/steps,v=(i+1)/steps,gain=(.42+.58*v)*k,light=k*(.39+t*.52);
      const b=f(t,0),e=f(v,0);
      for(const j of [-1,1]){
        const rim=f(t,j),lip=f(v,j),edge=(j===1?.69:.87);
        if(i>0)face(b,rim,e,tone,light,light*edge,gain);
        if(i+1<steps)face(e,rim,lip,tone,gain,light*edge,gain*edge);
      }
    }
  }
  function flush(){
    if(!pos.length)return;
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals();g.computeBoundingSphere();
    const m=new T.MeshStandardMaterial({name,vertexColors:true,roughness:.73,side:T.DoubleSide});
    m.emissive.set(0x151b0d);m.emissiveIntensity=.075;
    const q=new T.Mesh(g,m);q.name=name;q.receiveShadow=true;parent.add(q);
  }
  return {leaf,face,flush};
}
export function bayuPlanting(T,ctx){
  const {root,growth,C,put,material,api,info,shade,rng,rod,connect,wild,panel}=ctx;
  const lite=!!api.lite,steady=botany(T,root,'Bayu · arcade planting'),late=botany(T,growth,'Bayu · post-monsoon runners');
  const pot=new T.CylinderGeometry(.502,.388,1,lite?12:21),rim=new T.CylinderGeometry(.5,.5,1,lite?12:21);
  const greens=[0x697e42,0x657935,0x586f32,0x6f8236,0x48642f,0x799438,0x3e6748],dark=[0x415932,0x4b652d,0x677f36,0x617431,0x3e5225,0x4e6d3d];
  const pots=[[4.78,20.07,1.06],[-4.65,20.10,1.04],[5.42,7.49,.82],[-4.52,-20.14,.97],
   [4.68,-20.07,1.04],[-5.43,-7.65,.88],[5.39,-7.38,.77],[-16.19,5.14,.90],[16.15,-5.03,.91]];
  info.pots=pots.length;
  for(const [x,z,s] of pots){
    const w=.812*s,h=.721*s;
    put(pot,x,.043+h*.5,z,w,h,w,0x8f6e57);
    put(rim,x,.043+h-.028,z,w+.026,.072,w+.026,0xb29270);
    put(rim,x,.043+h+.012,z,w-.071,.014,w-.071,0x4e462d);
    put(rim,x,.043+.056,z,w*.814,.096,w*.814,0x594e41);
    shade(x,z,1.765*s,1.692*s);api.block(x,z,w,w);
    for(let k=0;k<(lite?12:23);k++){
      const a=k*2.39996+(x+z)*.13,f=k/(lite?12:23);
      const L=s*(.21+.68*f+rng()*.139),H=s*(1.6-.82*f+.4*rng()),W=L*(.128+rng()*.092);
      steady.leaf(x+.069*cos(a),h+.061,z+.063*sin(a),a,L,W,H,H*(.243+.69*f),greens[k%greens.length],.86+.44*rng(),lite?3:5);
    }
    for(let n=0;n<(lite?6:10);n++){
      const a=rng()*2*PI;
      late.leaf(x,h+.062,z,a,1.25*s,.105*s,.87*s,1.57*s,dark[n%dark.length],.7+rng()*.24,lite?3:5);
    }
  }
  // Local clusters in porous joints, always on the edge of a prop, against
  // the walls or beneath the fans. Leave a playable strip down the middle.
  const tufts=[[-3.31,14.37],[-3.86,11.97],[3.33,12.20],[3.53,17.72],[3.45,5.43],[-3.38,5.96],
    [3.55,-14.7],[-3.61,-18.8],[-4.7,-7.9],[3.35,-6.19],[5.1,-8.18],[4.04,18.43],[5.38,25.79],
    [-6.06,26.76],[-5.98,33.61],[-6.46,13.59],[5.32,-20.17],[3.38,-10.59],[-20.96,27.37],[-21.93,29.81],
    [-18.96,7.38],[18.63,6.14],[14.22,-8.235],[-15.25,-8.51],[6.07,35.1],[-7.83,25.2]];
  info.tufts=tufts.length;
  for(const [x,z] of tufts){
    const s=.45+rng()*.68;
    for(let k=0;k<(lite?7:16);k++){
      const a=k*2.39996,x0=x+.47*(rng()-.5),z0=z+.47*(rng()-.5);
      const h=(.21+rng()*.52)*s;
      const long=(.24+rng()*.5)*s;
      const safe=Math.max(.095,(Math.abs(x0)-2.915)/Math.max(.01,-Math.sign(x0)*cos(a)));
      late.leaf(x0,.044,z0,a,Math.min(long,safe),.028+rng()*.091,h*1.36,h*.84,dark[k%dark.length],.82+rng()*.4,lite?3:4);
    }
    for(let i=0;i<(lite?3:7);i++){
      const a=rng()*2*PI,b=rng()*.81,x0=x+cos(a)*b,z0=z+sin(a)*b;
      late.leaf(x0,.054,z0,a,.11+rng()*.189,.036+rng()*.037,.066,.063,i%2?0x765c2b:0x4d472c,.85,lite?2:3);
    }
  }
  // Drooping runners originate at the slab joint, not an arbitrary point in
  // the air. The ochre leaf litter supplies a small colour echo on the path.
  let cords=0;
  for(const [x,z,drop,seed] of [[-5.91,14.15,3.61,1],[3.59,18,2.28,2],[3.71,11.83,1.78,3],
    [-5.94,2.36,3.13,4],[3.55,-6,1.42,5],[-5.91,-12.48,3.62,6],[3.61,-18.07,2.62,7],[5.61,22.5,2.85,8],
    [-4.92,-21.1,1.54,9],[5.71,34.03,2.06,10]]){
    for(let r=0;r<(lite?2:4);r++){
      const x0=x+Math.sign(x)*(r*.09-.04),h=drop*(1-r*.148),z0=z+(r-1.5)*.143;
      const pos=t=>[x0+.118*sin(t*7.2+seed+r)*t,4.198-t*h,z0+.14*sin(t*4.92+seed+.6*r)*t];
      const n=lite?6:11;
      for(let i=0;i<n;i++){
        const a=pos(i/n),b=pos((i+1)/n);
        connect(a,b,.012,.016,0x424a2d,growth);
        const dir=i*2.39996+r*1.34;
        late.leaf(...a,dir,.11+.17*rng(),.057+rng()*.043,.047,.136+rng()*.054,dark[(seed+i)%dark.length],.99+rng()*.38,3);
      }
      cords++;
    }
  }
  info.runners=cords;
  steady.flush();late.flush();
}
