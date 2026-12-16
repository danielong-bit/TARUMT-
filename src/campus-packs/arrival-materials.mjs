// All pixels are authored here. No reference photograph, rasterised building or
// external font is fetched. Useful on file:// and in the headless bake alike.
function tile(T,n,pixel,name){
  const data=new Uint8Array(n*n*4);
  let state=0x6bec001;
  const rand=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const k=(j*n+i)*4,v=pixel(i/n,j/n,rand);
    data[k]=data[k+1]=data[k+2]=Math.max(0,Math.min(255,Math.round(v)));data[k+3]=255;
  }
  const t=new T.DataTexture(data,n,n,T.RGBAFormat);
  t.name='Arrival · '+name;t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;
  t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=2;t.needsUpdate=true;
  return t;
}
// A single deterministic cutout makes whole twigs, rather than thousands
// of tiny meshes. It is used *on* faceted tree crowns, not as an impostor
// for the tree, building or skyline. Each spray meets its parent branch.
function leafSpray(T,lite){
  const n=lite?128:256,pixels=new Uint8Array(n*n*4);
  let seed=0xc67241;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function mark(u,v,l,r,angle,col,leaf){
    const x=u*n,y=v*n,len=l*n,rad=Math.max(.61,r*n),sin=Math.sin(angle),cos=Math.cos(angle);
    const dx=Math.abs(len*cos)+Math.abs(rad*sin)+1,dy=Math.abs(len*sin)+Math.abs(rad*cos)+1;
    for(let j=Math.max(0,Math.floor(y-dy));j<Math.min(n,y+dy);j++){
      for(let i=Math.max(0,Math.floor(x-dx));i<Math.min(n,x+dx);i++){
        const a=((i-x)*cos+(j-y)*sin)/len,b=(-(i-x)*sin+(j-y)*cos)/rad;
        if(Math.abs(a)>=1||Math.abs(b)>(leaf?1-a*a:.94))continue;
        const idx=4*(j*n+i),light=leaf?(b>0?.97:.77):.68;
        const shade=col*light*(.95+.08*a);
        pixels[idx]=Math.min(255,shade*(leaf?.99:1.04));
        pixels[idx+1]=Math.min(255,shade*(leaf?1.035:.87));
        pixels[idx+2]=Math.min(255,shade*(leaf?.90:.71));
        pixels[idx+3]=255;
      }
    }
  }
  function twig(x,y,a,length,level){
    const dx=Math.cos(a)*length,dy=Math.sin(a)*length;
    mark(x+dx*.5,y+dy*.5,length*.55,.0025+.0011*level,a,123,false);
    if(level>0){
      for(let j=0;j<4;j++){
        const t=.29+j*.213;
        twig(x+dx*t,y+dy*t,a+(.525+rand()*.45)*(j%2?1:-1),length*(.48+rand()*.36),level-1);
      }
    }
    if(level>=2)return;
    for(let i=0;i<10;i++){
      const t=i*.099,angle=a+(.24+rand()*1.20)*(i%2?1:-1);
      const len=.024+rand()*.028,u=x+dx*t+Math.cos(angle)*len,v=y+dy*t+Math.sin(angle)*len;
      mark(u,v,len,.010+rand()*.014,angle,162+rand()*87,true);
    }
  }
  for(let i=0;i<11;i++)twig(.492,.438,i*2.399+.05,.125+rand()*.121,2);
  const tex=new T.DataTexture(pixels,n,n,T.RGBAFormat);
  tex.name='Arrival · raintree sprays';tex.magFilter=T.LinearFilter;
  tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
  return tex;
}

// Analytical glazing: combine Fresnel response with filtered canopy/sky
// pigmentation. No scene capture, display plane, external map or animation.
// World-space directions keep the sheen fixed as a visitor walks past it.
function glazing(material){
  material.customProgramCacheKey=()=> 'arrival-glass-v2';
  material.onBeforeCompile=shader=>{
    const marker='#include <opaque_fragment>';
    if(!shader.fragmentShader.includes(marker))return;
    const result=[
      'vec3 agV = normalize( vViewPosition );',
      'vec3 agR = inverseTransformDirection( reflect(-agV, normal), viewMatrix );',
      'vec3 agP = cameraPosition - (vec4(vViewPosition, 0.0) * viewMatrix).xyz;',
      'float agS = dot(agR.xz,vec2(4.17,6.80))+dot(agP.xz,vec2(.181,.074));',
      'float agCanopy = .105+.097*sin(agS*1.6)+.036*sin(agS*7.86)+.009*sin(agS*38.52);',
      'float agSky = smoothstep(agCanopy-.022,agCanopy+.038,agR.y);',
      'float agF = pow(1.0-clamp(dot(agV,normal),0.0,1.0),3.0);',
      'float agOffset=agR.y+.046*sin(agS*3.34);',
      'vec3 agLow=mix(vec3(.081,.092,.083),vec3(.021,.05,.035),smoothstep(-.240,-.013,agOffset));',
      'vec3 agHigh=mix(vec3(.42,.545,.603),vec3(.248,.396,.481),smoothstep(.10,.67,agR.y));',
      'vec3 agGloss=mix(agLow,agHigh,agSky);',
      'float agOver=smoothstep(2.1,4.25,agP.y);',
      'float agFloor=1.0-smoothstep(-.080,.037,agR.y);',
      'vec3 agPorch=mix(agGloss,vec3(.018,.031,.031),smoothstep(.052,.319,agR.y));',
      'agPorch+=vec3(.037,.043,.042)*agFloor;',
      'outgoingLight+=mix(agPorch,agGloss,agOver)*(.235+.35*agF);'
    ].join('\n');
    shader.fragmentShader=shader.fragmentShader.replace(marker,result+'\n'+marker);
  };
}

const labels={
  kkb:[0,0,1240,72,'BANGUNAN TAN SRI KHAW KAI BOH',0x175189],
  kkbZh:[0,74,720,90,'丹斯里許啟謨樓',0x185184],
  kkbRoof:[0,166,1550,80,'KOLEJ UNIVERSITI TUNKU ABDUL RAHMAN',0x4e8db1],
  ttss:[0,250,1480,85,'BANGUNAN TUN TAN SIEW SIN',0x214d70],
  tower:[1560,0,150,584,'拉曼學院',0x165286,'column'],
  age:[1250,0,292,80,'1969 · 2013',0xbad6eb],
  motto:[0,340,700,219,'BEYOND',0xffffef,'motto'],
  cyber:[0,565,1600,86,'BANGUNAN TUN DR LING LIONG SIK',0x176198],
  ttssDoor:[0,658,940,115,'BANGUNAN TUN TAN SIEW SIN',0x222f37,'title'],
  fm:[1604,590,430,430,'fm',0x372519,'coin'],
  menu:[1245,656,350,356,'NASI LEMAK',0xf9e7c9,'menu'],
  plaque:[0,795,870,191,'BEYOND EDUCATION',0xf7eedc,'mural'],
  gate:[730,350,680,132,'CYBER CENTRE',0xe2eff5],
  crest:[1712,0,299,348,'',0xffffff,'crest'],
};
[...'敦陳修信樓'].forEach((ch,i)=>{labels['ttss'+i]=[904+i%2*165,786+Math.floor(i/2)*76,162,76,ch,0x525f65,'han'];});
function labelAtlas(T,lite){
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');
  const s=lite?.75:1;c.width=2048*s;c.height=1024*s;
  const g=c.getContext('2d');g.scale(s,s);
  const family='"Noto Sans CJK TC", "Microsoft JhengHei", "PingFang TC", "Noto Sans CJK SC", sans-serif';
  for(const [x,y,w,h,txt,ink,role] of Object.values(labels)){
    g.save();g.translate(x,y);g.beginPath();g.rect(1,1,w-2,h-2);g.clip();
    g.fillStyle='#'+ink.toString(16).padStart(6,'0');g.textAlign='center';g.textBaseline='middle';
    const type=(str,u,v,pix,max,face='Arial, sans-serif',weight=700)=>{
      g.font=weight+' '+pix+'px '+face;
      const k=Math.min(1.55,max/Math.max(1,g.measureText(str).width));
      g.save();g.translate(u,v);g.scale(k,1);g.fillText(str,0,0);g.restore();
    };
    const disk=(u,v,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(u,v,r,0,Math.PI*2);g.fill();};
    if(role==='crest'){
      // A small stylised crest colours the historic brick tower; it is not
      // the university's artwork. No stored logo is reused or imported.
      g.beginPath();g.moveTo(22,24);g.lineTo(w-22,24);g.lineTo(w-25,h*.5);
      g.bezierCurveTo(w-34,h*.81,w*.67,h*.9,w*.5,h-18);
      g.bezierCurveTo(w*.25,h*.875,30,h*.8,22,h*.43);g.closePath();
      g.fillStyle='#1f4d69';g.fill();g.lineWidth=11;g.strokeStyle='#dec385';g.stroke();g.clip();
      g.fillStyle='#963c38';g.fillRect(12,12,w-24,77);g.fillStyle='#fff5db';type('1969',w/2,61,39,154);
      disk(w/2,175,61,'#dfc586');disk(w/2,175,39,'#245573');g.fillStyle='#f9eed1';type('T',w/2,184,90,90,'Georgia,serif');
    }else if(role==='column'){
      [...txt].forEach((v,i)=>type(v,w/2,h*(i+.52)/4,h*.208,w*.87,family));
    }else if(role==='han'){
      type(txt,w/2,h*.55,h*.865,h*.9,'"Noto Serif CJK TC",'+family);
    }else if(role==='title'){
      g.fillStyle='#af1b2f';type('TAR',w*.455,h*.265,60,152);
      g.fillStyle='#217296';type('UMT',w*.57,h*.265,60,152);
      g.fillStyle='#273136';type(txt,w/2,h*.781,42,w-40);
    }else if(role==='coin'){
      disk(w/2,h/2,209,'#442f23');disk(w/2,h/2,203,'#faeecb');disk(w/2,h/2,196,'#77583e');disk(w/2,h/2,191,'#f5e7c7');
      g.fillStyle='#3d291d';type('fm',w*.435,h*.37,182,198,'Georgia,serif','italic 400');
      type('cafe',w*.647,h*.539,74,142,'Georgia,serif','italic 500');
      g.strokeStyle='#4c3021';g.lineWidth=4;
      for(let i=-1;i<=1;i++){const px=w/2+23*i;g.strokeRect(px-11,273+14*Math.abs(i),22,43-14*Math.abs(i));}
      type('FORT MARGHERITA',w/2,h*.817,19,217);
    }else if(role==='menu'){
      g.fillStyle='#243637';g.fillRect(0,0,w,h);g.strokeStyle='#cebc8a';g.lineWidth=4;g.strokeRect(11,11,w-22,h-22);
      g.fillStyle='#f0e6cb';type('Express',w*.5,h*.229,59,w*.72,'Georgia,serif','italic 400');
      type('DIY',w*.5,h*.45,58,w*.3);type(txt,w*.5,h*.67,46,w*.88);
      g.fillStyle='#d8965a';type('•   fm   •',w*.5,h*.838,24,w*.47,'Georgia,serif','italic 400');
    }else if(role==='motto'){
      type(txt,w/2,53,116,w-25);g.fillStyle='#bf1422';type('EDUCATION',w/2,166,106,w-25);
    }else if(role==='mural'){
      g.fillStyle='#193042';g.fillRect(0,0,w,h);g.fillStyle='#c6d6d1';type(txt,w/2,h*.29,65,w*.78);
      for(let i=0;i<27;i++){g.fillStyle=['#7c5746','#946543','#446376','#305167'][i%4];g.fillRect(20+30.9*i,95+30*Math.sin(i*.82),28,130);}
    }else{
      g.shadowColor='rgba(15,30,39,.45)';g.shadowOffsetY=2;g.shadowBlur=2;
      if(txt==='丹斯里許啟謨樓')[...txt].forEach((ch,i)=>type(ch,(i+.5)*w/7,h*.56,h*.8,w*.12,family));
      else type(txt,w/2,h*.545,h*1.015,w-29);
    }
    g.restore();
  }
  const t=new T.CanvasTexture(c);t.name='KL arrival · bilingual signs painted in code';
  t.colorSpace=T.SRGBColorSpace;t.anisotropy=lite?2:4;t.needsUpdate=true;return t;
}
export function labelRect(id,t0=0,t1=1){
  if(!labels[id])throw Error('Unknown arrival text '+id);
  const [x,y,w,h]=labels[id];
  return [(x+1+(w-2)*t0)/2048,1-(y+h-1)/1024,(w-2)*(t1-t0)/2048,(h-2)/1024];
}
export function arrivalFinishes(T,lite){
  const n=lite?128:256;
  const stucco=tile(T,n,(u,v,r)=>243+r()*12-4*Math.sin(38*u+Math.sin(v*5))-6*Math.sin(12.56*v+u*6.28),'mineral grain');
  const clay=tile(T,n,(u,v,r)=>{
    const row=Math.floor(v*12),x=(u*5+.5*(row%2))%1,y=v*12%1;
    const bond=Math.sin(17*row+Math.floor(u*5+.5*(row%2))*87);
    return x<.037||y<.084?246:198+r()*18+bond*23+Math.sin(y*3.14)*10;
  },'brick bonds');
  const glass=tile(T,n,(u,v,r)=>{
    const refl=.59+.095*Math.sin(u*6.283+Math.sin(v*7))+.077*Math.sin(17*u-v);
    return 146+62*v+(v>refl?17:0)+15*Math.sin(u*31.415)*Math.pow(v,2)+r()*4;
  },'mottled tinted glass');
  const mat=(name,cfg={})=>new T.MeshStandardMaterial({name:'Arrival · '+name,vertexColors:true,roughness:.83,...cfg});
  const m={
    wall:mat('cement and powder coat',{map:stucco}),metal:mat('aluminium',{roughness:.39,metalness:.28}),
    glass:mat('heat-tinted curtain wall',{map:glass,roughness:.24,metalness:.16,emissive:0x334b51,emissiveIntensity:.14}),
    paired:mat('double sided shell',{map:stucco,side:T.DoubleSide}),
    brick:mat('brick and tile',{map:clay,side:T.DoubleSide}),
    skylight:mat('covered drive skylights',{color:0xc6ddd6,transparent:true,opacity:.45,depthWrite:false,side:T.DoubleSide,roughness:.23,metalness:.11}),
    lamp:new T.MeshBasicMaterial({name:'Arrival · fittings',vertexColors:true,toneMapped:false}),
    text:new T.MeshBasicMaterial({name:'Arrival · lettering',map:labelAtlas(T,lite),vertexColors:true,toneMapped:false,alphaTest:.32}),
    spray:mat('soft foliage tips',{map:leafSpray(T,lite),side:T.DoubleSide,alphaTest:.42,roughness:.92,emissive:0x2d4223,emissiveIntensity:.23}),
    leaf:mat('boughs and planting',{side:T.DoubleSide,emissive:0x2b3a24,emissiveIntensity:.25})
  };
  glazing(m.glass);
  if(!lite){m.brick.bumpMap=clay;m.brick.bumpScale=.012;m.wall.bumpMap=stucco;m.wall.bumpScale=.005;}
  return m;
}
