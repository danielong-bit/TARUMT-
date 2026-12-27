const sequence=s=>()=>(s=Math.imul(s,1664525)+1013904223>>>0)/4294967296;
const dimensions={cloth:[.834,.864],cement:[3.91,3.62],brick:[1.93,1.31],tile:[1.92,1.92],wood:[3.2,1.76],stone:[1.48,1.48]};
const fallback={brick:"#b56a50",wood:"#a7754e",tile:"#f2f0eb",cloth:"#e0dad4",cement:"#cecdcb",stone:"#eae8e1"};
const rough={glass:.15,metal:.43,wood:.53,cloth:.96,tile:.47,brick:.91},bump={brick:.018,wood:.004,cloth:.0019,stone:.007,cement:.007};
function makeSurfaces(T,lite){
 const doc=typeof document>"u"?null:document,palette=new Map(),swatches=new Map(),signs=new Map(),rnd=sequence(790601);
 const tex=(name,w,h,reps,draw)=>{
  if(!doc)return null;const c=doc.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d",{willReadFrequently:true});if(!g)return null;
  draw(g,w,h);const t=new T.CanvasTexture(c);t.name="Teaching / "+name;t.colorSpace=T.SRGBColorSpace;t.anisotropy=lite?2:4;if(reps)t.wrapS=t.wrapT=T.RepeatWrapping;return t;
 };
 const mottle=(g,w,h,amt)=>{const a=g.getImageData(0,0,w,h),d=a.data;for(let i=0;i<d.length;i+=4){const s=(rnd()+rnd()-.9)*amt;d[i]+=s;d[i+1]+=s;d[i+2]+=s;}g.putImageData(a,0,0);};
 const blobs=(g,w,h,x,y,r,c0,c1)=>{for(const dx of [0,x<r?w:-w])for(const dy of [0,y<r?h:-h]){const a=x+dx,b=y+dy;if(a<-r||a>w+r||b<-r||b>h+r)continue;const f=g.createRadialGradient(a,b,0,a,b,r);f.addColorStop(0,c0);f.addColorStop(1,c1);g.fillStyle=f;g.fillRect(a-r,b-r,r*2,r*2);}};
 const maps={
  brick:()=>tex("Setapak clay courses",512,256,true,(g,w,h)=>{
   g.fillStyle="#ad9080";g.fillRect(0,0,w,h);
   for(let i=0;i<16;i++)for(let j=0;j<8;j++){
    const dy=i*16,dx=j*64+(i%2?32:0),r=161+rnd()*51,gr=67+rnd()*40,bs=`rgb(${r},${gr},${gr*.64+rnd()*13})`;
    for(const x of dx+64>w?[dx,dx-w]:[dx]){g.fillStyle="#734537";g.fillRect(x,dy,62,15);g.fillStyle=bs;g.fillRect(x+.6,dy+1,60.9,13.6);g.fillStyle="rgba(255,212,162,.25)";g.fillRect(x+.5,dy+1,60,1);g.fillStyle="rgba(45,20,16,.13)";g.fillRect(x+60,dy+2,1,12);}
   }
   mottle(g,w,h,34);
  }),
  tile:()=>tex("Glazed campus floor",256,256,true,(g,w,h)=>{
   g.fillStyle="#8e8b80";g.fillRect(0,0,w,h);
   for(let y=0;y<h;y+=64)for(let x=0;x<w;x+=64){const v=234+rnd()*18;g.fillStyle=`rgb(${v},${v-2},${v-6})`;g.fillRect(x+.8,y+.8,62.7,62.7);g.fillStyle="rgba(255,255,255,.63)";g.fillRect(x+1,y+1,62,1);}
   mottle(g,w,h,7);
  }),
  wood:()=>tex("Strip timber",512,256,true,(g,w,h)=>{
   g.fillStyle="#583a2b";g.fillRect(0,0,w,h);
   for(let y=0;y<h;y+=16){const sm=Math.floor(rnd()*205);for(let j=0;j<2;j++){const x=sm+j*256,v=134+rnd()*62,pl=`rgb(${v},${v*.68},${v*.44})`;for(const u of [x,x-w]){g.fillStyle=pl;g.fillRect(u,y,255,15.3);for(let k=0;k<9;k++){g.fillStyle=k%2?"rgba(255,224,172,.17)":"rgba(67,26,13,.19)";g.fillRect(u+rnd()*50,y+rnd()*16,rnd()*184+15,.74);}}}}
   mottle(g,w,h,14);
  }),
  cloth:()=>tex("Velour and broadloom",256,256,true,(g,w,h)=>{
   const r=sequence(93702);g.fillStyle="#f8f5ee";g.fillRect(0,0,w,h);
   for(let y=0;y<h;y+=2){g.fillStyle=y%6?"rgba(111,96,88,.09)":"rgba(119,109,99,.15)";g.fillRect(0,y,w,.86);for(let x=0;x<w;x+=3){g.fillStyle=r()>.42?"rgba(255,254,252,.16)":"rgba(118,104,101,.13)";g.fillRect(x+y%4*.5,y,.92,1.71);}}
   for(let i=0;i<46;i++)blobs(g,w,h,w*r(),h*r(),35*r()+11,"rgba(84,81,71,.061)","rgba(211,210,182,0)");
   mottle(g,w,h,27);
  }),
  cement:()=>tex("Trowel-worn C002 concrete",256,256,true,(g,w,h)=>{
   const r=sequence(11282);g.fillStyle="#deded9";g.fillRect(0,0,w,h);
   for(let i=0;i<530;i++){const rad=1+r()*28;blobs(g,w,h,r()*w,r()*h,rad,i%3?"rgba(60,63,59,.095)":"rgba(243,240,220,.27)","rgba(151,153,140,0)");}
   for(let i=0;i<175;i++){g.strokeStyle=i%3?"rgba(215,215,209,.86)":"rgba(113,110,96,.29)";const x=r()*w,y=r()*h;g.lineWidth=.25+r()*.85;g.beginPath();g.moveTo(x,y);g.lineTo(x+3+r()*23,y-1-r()*5);g.stroke();}
   mottle(g,w,h,34);
  }),
  stone:()=>tex("Aggregate and limewash",256,256,true,(g,w,h)=>{
   g.fillStyle="#f0eee9";g.fillRect(0,0,w,h);
   for(let i=0;i<1900;i++){g.fillStyle=i%5?"rgba(148,138,118,.14)":"rgba(83,70,63,.3)";g.fillRect(rnd()*w,rnd()*h,1.3*rnd()+.35,1.2*rnd()+.55);}
   mottle(g,w,h,19);
  }),
  shadow:()=>tex("Contact softness",128,128,false,(g,w,h)=>{const m=g.createRadialGradient(64,64,0,64,64,64);for(const [s,c] of [[0,"rgba(11,10,6,.72)"],[.44,"rgba(15,13,8,.52)"],[.73,"rgba(17,15,8,.20)"],[1,"rgba(19,16,7,0)"]])m.addColorStop(s,c);g.fillStyle=m;g.fillRect(0,0,w,h);}),
  signs:()=>tex("Wayfinding & marks",lite?1024:2048,lite?1024:2048,false,()=>{})
 };
 const color=s=>palette.get(s)??(palette.set(s,new T.Color(s).toArray()),palette.get(s));
 function material(k){
  if(swatches.has(k))return swatches.get(k);
  const p={name:"Teaching / "+k,vertexColors:true};if(maps[k])p.map=maps[k]();if(!doc&&fallback[k])p.color=fallback[k];
  if(k==="shadow")Object.assign(p,{transparent:true,depthWrite:false,opacity:.52});else if(k==="signs")p.alphaTest=.33;else if(k==="glass")Object.assign(p,{opacity:.22,transparent:true,depthWrite:false,side:T.DoubleSide});else if(k==="leaf")p.side=T.DoubleSide;
  const m=k==="glow"||k==="shadow"?new T.MeshBasicMaterial(p):new T.MeshStandardMaterial({...p,roughness:rough[k]??.84,metalness:k==="metal"?.26:.009});
  if(!lite&&p.map&&bump[k]){m.bumpMap=p.map;m.bumpScale=bump[k];}
  swatches.set(k,m);return m;
 }
 function atlas(line,ink,base,art){
  const key=[line,ink,base,art].join("|");if(signs.has(key))return signs.get(key);
  const i=signs.size;if(i>=64)throw Error("Teaching atlas overflow");
  const x=i%4*512,y=Math.floor(i/4)*128,r=[(x+3)/2048,1-(y+125)/2048,(x+509)/2048,1-(y+3)/2048];signs.set(key,r);
  const t=material("signs").map;
  if(t){
   const g=t.image.getContext("2d"),k=t.image.width/2048;g.save();g.scale(k,k);g.translate(x,y);g.beginPath();g.rect(0,0,512,128);g.clip();
   if(base){g.fillStyle=base;g.fillRect(0,0,512,128);}g.textAlign="center";g.textBaseline="middle";g.fillStyle=ink;
   if(typeof art==="function")art(g);
   else{g.font=(art==="thin"?"500 ":"700 ")+(art==="heading"?97:art==="thin"?86:88)+"px Arial, sans-serif";g.translate(256,67);g.scale((art==="loose"?455:479)/Math.max(1,g.measureText(line).width),1);g.fillText(line,0,0);}
   g.restore();t.needsUpdate=true;
  }
  return r;
 }
 return{material,color,dimensions,atlas,swatches,signs};
}
export{makeSurfaces,sequence};
