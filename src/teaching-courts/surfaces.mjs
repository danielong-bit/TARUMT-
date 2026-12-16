// Tile, timber, clay and all wayfinding are authored here, not photographed.
// Randomness is deterministic and independent of the world/debris RNG.
export function sequence(seed) {
  return () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
}

export function makeSurfaces(T, lite) {
  const doc = typeof document === 'undefined' ? null : document;
  const palette = new Map(), swatches = new Map(), signs = new Map();
  const random = sequence(790601);
  const tex = (name,w,h,reps,draw) => {
    if (!doc) return null;
    const c=doc.createElement('canvas'); c.width=w; c.height=h;
    const g=c.getContext('2d'); if(!g)return null;
    draw(g,w,h);
    const t=new T.CanvasTexture(c);t.name='Teaching / '+name;t.colorSpace=T.SRGBColorSpace;
    t.anisotropy=lite?2:4;
    if(reps)t.wrapS=t.wrapT=T.RepeatWrapping;
    return t;
  };
  const mottling = (g,w,h,amount) => {
    const a=g.getImageData(0,0,w,h);
    for(let i=0;i<a.data.length;i+=4) {
      const shift=(random()+random()-.9)*amount;
      for(let j=0;j<3;j++)a.data[i+j]+=shift;
    }
    g.putImageData(a,0,0);
  };
  const maps={
    brick:()=>tex('Setapak clay courses',512,256,true,(g,w,h)=>{
      g.fillStyle='#ad9080';g.fillRect(0,0,w,h);
      for(let i=0;i<16;i++){
        const dy=i*16;
        for(let j=0;j<8;j++){
          const dx=j*64+(i%2?32:0);
          const red=161+random()*51,green=67+random()*40;
          const base='rgb('+red+','+green+','+(green*.64+random()*13)+')';
          for(const x of dx+64>w?[dx,dx-w]:[dx]){
            g.fillStyle='#734537';g.fillRect(x,dy,62,15);
            g.fillStyle=base;g.fillRect(x+.6,dy+1,60.9,13.6);
            g.fillStyle='rgba(255,212,162,.25)';g.fillRect(x+.5,dy+1,60,1);
            g.fillStyle='rgba(45,20,16,.13)';g.fillRect(x+60,dy+2,1,12);
          }
        }
      }
      mottling(g,w,h,34);
    }),
    tile:()=>tex('Glazed campus floor',256,256,true,(g,w,h)=>{
      g.fillStyle='#8e8b80';g.fillRect(0,0,w,h);
      for(let y=0;y<h;y+=64) for(let x=0;x<w;x+=64) {
        const v=234+random()*18;
        g.fillStyle='rgb('+v+','+(v-2)+','+(v-6)+')';g.fillRect(x+.8,y+.8,62.7,62.7);
        g.fillStyle='rgba(255,255,255,.63)';g.fillRect(x+1,y+1,62,1);
      }
      mottling(g,w,h,7);
    }),
    wood:()=>tex('Strip timber',512,256,true,(g,w,h)=>{
      g.fillStyle='#583a2b';g.fillRect(0,0,w,h);
      for(let y=0;y<h;y+=16) {
        const seam=Math.floor(random()*205);
        for(let j=0;j<2;j++) {
          const x=seam+j*256;
          const v=134+random()*62;
          const plank='rgb('+v+','+(v*.68)+','+(v*.44)+')';
          for(const u of [x,x-w]) {
            g.fillStyle=plank;g.fillRect(u,y,255,15.3);
            for(let k=0;k<9;k++) {
              g.fillStyle=k%2?'rgba(255,224,172,.17)':'rgba(67,26,13,.19)';
              g.fillRect(u+random()*50,y+random()*16,random()*184+15,.74);
            }
          }
        }
      }
      mottling(g,w,h,14);
    }),
    cloth:()=>tex('Velour and broadloom',256,256,true,(g,w,h)=>{
      const r=sequence(93702);
      g.fillStyle='#f8f5ee';g.fillRect(0,0,w,h);
      for(let y=0;y<h;y+=2){
        g.fillStyle=y%6?'rgba(111,96,88,.09)':'rgba(119,109,99,.15)';
        g.fillRect(0,y,w,.86);
        for(let x=0;x<w;x+=3){
          g.fillStyle=r()>.42?'rgba(255,254,252,.16)':'rgba(118,104,101,.13)';
          g.fillRect(x+(y%4)*.5,y,.92,1.71);
        }
      }
      // Soft, periodic wisps of variation; no unique mark repeats at the seam.
      for(let i=0;i<46;i++){
        const x=w*r(),y=h*r(),d=35*r()+11;
        for(const u of [0,x<d?w:-w])for(const v of [0,y<d?h:-h]){
          if(x+u<-d||x+u>w+d||y+v<-d||y+v>h+d)continue;
          const f=g.createRadialGradient(x+u,y+v,0,x+u,y+v,d);
          f.addColorStop(0,'rgba(84,81,71,.061)');f.addColorStop(1,'rgba(211,210,182,0)');
          g.fillStyle=f;g.fillRect(x+u-d,y+v-d,d*2,d*2);
        }
      }
      mottling(g,w,h,27);
    }),
    cement:()=>tex('Trowel-worn C002 concrete',256,256,true,(g,w,h)=>{
      const r=sequence(11282);
      g.fillStyle='#deded9';g.fillRect(0,0,w,h);
      for(let i=0;i<530;i++){
        const radius=1+r()*28, x=r()*w, y=r()*h;
        const color=i%3?'rgba(60,63,59,.095)':'rgba(243,240,220,.27)';
        for(const dx of [0,x<radius?w:-w])for(const dy of [0,y<radius?h:-h]){
          const a=x+dx,b=y+dy;
          if(a<-radius||a>w+radius||b<-radius||b>h+radius)continue;
          const soft=g.createRadialGradient(a,b,0,a,b,radius);
          soft.addColorStop(0,color);soft.addColorStop(1,'rgba(151,153,140,0)');
          g.fillStyle=soft;g.fillRect(a-radius,b-radius,radius*2,radius*2);
        }
      }
      for(let i=0;i<175;i++){
        g.strokeStyle=i%3?'rgba(215,215,209,.86)':'rgba(113,110,96,.29)';
        const x=r()*w,y=r()*h;
        g.lineWidth=.25+r()*.85;g.beginPath();g.moveTo(x,y);
        g.lineTo(x+3+r()*23,y-1-r()*5);g.stroke();
      }
      mottling(g,w,h,34);
    }),
    stone:()=>tex('Aggregate and limewash',256,256,true,(g,w,h)=>{
      g.fillStyle='#f0eee9';g.fillRect(0,0,w,h);
      for(let i=0;i<1900;i++){
        g.fillStyle=i%5?'rgba(148,138,118,.14)':'rgba(83,70,63,.3)';
        g.fillRect(random()*w,random()*h,1.3*random()+.35,1.2*random()+.55);
      }
      mottling(g,w,h,19);
    }),
    shadow:()=>tex('Contact softness',128,128,false,(g,w,h)=>{
      const m=g.createRadialGradient(64,64,0,64,64,64);
      m.addColorStop(0,'rgba(11,10,6,.72)');m.addColorStop(.44,'rgba(15,13,8,.52)');
      m.addColorStop(.73,'rgba(17,15,8,.20)');m.addColorStop(1,'rgba(19,16,7,0)');
      g.fillStyle=m;g.fillRect(0,0,w,h);
    }),
    signs:()=>tex('Wayfinding & marks',lite?1024:2048,lite?1024:2048,false,()=>{}),
  };
  const dimensions={cloth:[.834,.864],cement:[3.91,3.62],brick:[1.93,1.31],tile:[1.92,1.92],wood:[3.2,1.76],stone:[1.48,1.48]};
  const color=s=>{
    if(!palette.has(s))palette.set(s,new T.Color(s).toArray());
    return palette.get(s);
  };
  function material(kind) {
    if(swatches.has(kind))return swatches.get(kind);
    const params={name:'Teaching / '+kind,vertexColors:true};
    if(maps[kind])params.map=maps[kind]();
    // CPU lighting extraction has no canvas. Approximate hemispherical albedos
    // here so textured clay and timber aren't treated as bleach-white planes.
    if(!doc){
      const base={brick:'#b56a50',wood:'#a7754e',tile:'#f2f0eb',cloth:'#e0dad4',cement:'#cecdcb',stone:'#eae8e1'};
      if(base[kind])params.color=base[kind];
    }
    if(kind==='shadow')Object.assign(params,{transparent:true,depthWrite:false,opacity:.52});
    if(kind==='signs')Object.assign(params,{alphaTest:.33});
    if(kind==='glass')Object.assign(params,{opacity:.22,transparent:true,depthWrite:false,side:T.DoubleSide});
    if(kind==='leaf')params.side=T.DoubleSide;
    const m=kind==='glow'||kind==='shadow'
      ? new T.MeshBasicMaterial(params)
      : new T.MeshStandardMaterial({...params,roughness:({glass:.15,metal:.43,wood:.53,cloth:.96,tile:.47,brick:.91})[kind]??.84,metalness:kind==='metal'?.26:.009});
    if(!lite && params.map && (kind==='brick'||kind==='stone'||kind==='wood'||kind==='cement'||kind==='cloth')){
      m.bumpMap=params.map;m.bumpScale=kind==='brick'?.018:kind==='wood'?.004:kind==='cloth'?.0019:.007;
    }
    swatches.set(kind,m);return m;
  }
  // Sixteen rows of four panels. One texture/draw per visible district, including
  // the hand-painted mark, class numbers and notice boards.
  const atlas=(line,ink,base,art)=>{
    const key=[line,ink,base,art].join('|');if(signs.has(key))return signs.get(key);
    const i=signs.size;if(i>=64)throw Error('Teaching atlas overflow');
    const row=Math.floor(i/4),col=i%4,x=col*512,y=row*128;
    const r=[(x+3)/2048,1-(y+125)/2048,(x+509)/2048,1-(y+3)/2048];
    signs.set(key,r);
    const texture=material('signs').map;
    if(texture){
      const g=texture.image.getContext('2d');
      const k=texture.image.width/2048;
      g.save();g.scale(k,k);g.translate(x,y);g.beginPath();g.rect(0,0,512,128);g.clip();
      if(base){g.fillStyle=base;g.fillRect(0,0,512,128);}
      g.textAlign='center';g.textBaseline='middle';g.fillStyle=ink;
      if(typeof art==='function')art(g);
      else{
        const d=art==='heading'?97:art==='thin'?86:88;
        g.font=(art==='thin'?'500 ':'700 ')+d+'px Arial, sans-serif';
        const natural=Math.max(1,g.measureText(line).width);
        g.translate(256,67);g.scale((art==='loose'?455:479)/natural,1);g.fillText(line,0,0);
      }
      g.restore();texture.needsUpdate=true;
    }
    return r;
  };
  return {material,color,dimensions,atlas,swatches,signs};
}
