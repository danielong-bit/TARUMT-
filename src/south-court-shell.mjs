// A shadow-casting barrel roof, open wall skirt and built-up lattice ribs.
// White/blue, faded pink and darkened infill are based on TAR UMT's 2024
// KL campus renovation photographs. Sizes are scaled to the V5 footprint.
const {PI,cos,sin}=Math;
const steel=0x676d69,zinc=0xbcbdb0,cream=0xe6e1d4,ochre=0xb48a51,
  navy=0x284663,red=0x983f32,dark=0x394743,blue=0x34578d;
const phases=[red,0xb78635,navy,red,navy];
const grid=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
function grill(w,x,z,len,height=2.04,alongZ=true){
 const {quad,rod,block}=w;
 const p=(u,v)=>[x+(alongZ?0:u),v,z+(alongZ?u:0)];
 const n=-len/2,f=len/2;
 quad('link',p(n,.14),p(n,height),p(f,height),p(f,.14),0x304e42,1,len/.151,(height-.14)/.15);
 for(const y of [.15,height])rod('frame',p(n,y),p(f,y),.042,dark);
 for(const u of [n,f])rod('steel',p(u,.06),p(u,height+.02),.064,0x3b5449);
 block(x,z,alongZ?.08:len,alongZ?len:.08,'low green fence');
}
export function benches(w,x,z,length,side,accent=blue){
 const {rod,rect,block,lite}=w;
 const dx=p=>x-side*p;
 for(let k=0;k<3;k++){
  const y=.38+.3*k,u=dx(.82-k*.30);
  rect('steel',u,y,z,.263,.072,length,k===2?accent:0x878e85);
  if(!lite)rect('frame',u-side*.136,y-.014,z,.014,.032,length,0xc1c4bf);
 }
 const n=Math.ceil(length/2.2);
 for(const v of grid(z-length*.5+.07,z+length*.5-.07,n)){
  rod('frame',[dx(.075),.072,v],[dx(.075),1.36,v],.056,steel);
  rod('frame',[dx(.094),.06,v],[dx(.86),.06,v],.053,steel);
  rod('frame',[dx(.09),.998,v],[dx(.87),.263,v],.061,steel);
  rod('frame',[dx(.81),.07,v],[dx(.81),.36,v],.054,steel);
 }
 rect('steel',dx(.085),1.30,z,.067,.16,length,accent);
 block(dx(.49),z,.95,length,'three-row bleacher');
}
function archProfile(half,y,rise,x){return y+rise*cos(PI*.5*x/half);}
function roofSheet(w,s){
 const {quad,rod,lite}=w,{x,z0,z1,eave,rise,half,scheme}=s;
 const outer=half+(scheme==='east'?.70:.21);
 const over=scheme==='east'?.65:.22;
 const h=t=>archProfile(outer,eave,rise,t);
 const steps=grid(-outer,outer,lite?15:26);
 // Bands run over the whole arch, not the length of the building.
 const neutral=0xdedfd8,blush=0xe7c5c1,slate=0x687a87;
 const skin=scheme==='volley'?[blue,neutral,blue,neutral,blue,blush,neutral,blush,neutral,blush]:
  scheme==='east'?[neutral,blush,neutral,blush,neutral,blush,neutral]:[neutral,blush,slate,neutral,blush];
 const zs=grid(z0-over,z1+over,skin.length);
 for(let i=0;i<steps.length-1;i++){
  const l=steps[i],r=steps[i+1],top=(x0,z,y=0)=>[x+x0,h(x0)+y,z];
  const u0=l/2.6,u1=r/2.6;
  for(let j=0;j<skin.length;j++){
   const a=zs[j],b=zs[j+1];
   quad('roof',top(l,a),top(l,b),top(r,b),top(r,a),skin[j],1,1,1,'scene',
    [u0,a/3.45,u0,b/3.45,u1,b/3.45,u1,a/3.45]);
  }
  const a=zs[0],b=zs.at(-1);
  quad('roof',top(r,a,-.052),top(r,b,-.052),top(l,b,-.052),top(l,a,-.052),0x858b8d,1,1,1,'scene',
    [u1,a/3.45,u1,b/3.45,u0,b/3.45,u0,a/3.45]);
  for(const z of [a,b]){
   quad('steel',top(l,z),top(r,z),top(r,z,-.139),top(l,z,-.139),cream);
   // Separate the cap from the chord to avoid zero-area triangles at x=±half.
   const panelY=eave-.177;
   quad('shade',top(l,z,-.135),top(r,z,-.135),[x+r,panelY,z],[x+l,panelY,z],0xb7b8b2);
  }
 }
 // Sweeping bottom chord, upper rail and chevron webbing of each truss.
 const ribs=grid(z0,z1,scheme==='volley'?(lite?6:8):(lite?3:4));
 const xx=grid(-half,half,lite?10:16);
 for(const z of ribs){
  const p=(x0,y)=>[x+x0,h(x0)-y,z];
  for(let j=0;j<xx.length-1;j++){
   const l=xx[j],r=xx[j+1],m=(l+r)*.5;
   rod('frame',p(l,.58),p(r,.58),.055,ochre);
   rod('frame',p(l,.135),p(r,.135),.044,ochre);
   rod('frame',p(l,.565),p(m,.132),.029,0xc9a364);
   if(!lite)rod('frame',p(m,.132),p(r,.565),.029,0xc9a364);
  }
 }
 for(const u of grid(-half,half,lite?6:12)){
  const y=h(u)-.105;rod('frame',[x+u,y,z0],[x+u,y,z1],.049,0x727b80);
 }
 for(let j=0;j<ribs.length-1;j++){
  const a=ribs[j],b=ribs[j+1];
  if(j%3===0)for(const s of [-1,1])rod('frame',[x+half*.64*s,h(half*.64)-.61,a],
    [x-half*.64*s,h(half*.64)-.61,b],.022,0x777973);
  for(const side of [-1,1]){
   const u=x+half*.57*side,y=h(half*.57)-.65;
   rod('frame',[u,y,a],[u,y,b],.036,0x585e5d);
   if(!lite){
    w.rect('frame',u,y-.033,(a+b)/2,.117,.079,1.19,0x4a5356);
    w.rect('frame',u,y-.073,(a+b)/2,.094,.021,1.06,cream);
   }
  }
 }
}
// Grey ribbed wall sheets alternate with tall strips of opal polycarbonate.
// The public concourse is open below; avoid inventing brick room blocks.
function curtain(w,point,len,sill,top,scheme,axis,side){
 const {quad,rod,lite}=w;
 const n=Math.max(3,Math.floor(len/1.84)),d=len/n;
 const marks=grid(-len/2,len/2,n);
 for(let i=0;i<n;i++){
  const a=marks[i],b=marks[i+1],r=b-d*.24;
  const tin=scheme==='east'?0xaaaab1:scheme==='west'?0x9e9d96:0x9da1a6;
  const stripe=scheme==='volley'&&axis==='long'&&i<n/2&&side===1&&i%3===1;
  quad('roof',point(a,sill),point(a,top),point(r,top),point(r,sill),stripe?0x4b6991:tin,1,(r-a)*.96,(top-sill)/3.5);
  quad('glass',point(r,sill),point(r,top),point(b,top),point(b,sill),0xb1d1da);
  if(!lite)for(const q of [r,a])rod('frame',point(q,sill),point(q,top),.036,0x747b78);
 }
 for(const y of [sill,(sill+top)/2,top])rod('frame',point(-len/2,y),point(len/2,y),.062,steel);
 const bays=2*n;
 for(let i=0;i<bays;i++){
  const start=-len/2+len*i/bays,end=start+len/bays;
  rod('frame',point(start,top-(i%2?.02:.50)),point(end,top-(i%2?.50:.02)),.036,ochre);
 }
 rod('frame',point(-len/2,top-.51),point(len/2,top-.51),.059,ochre);
}
export function shelter(w,s){
 const {rect,block,rod}=w;
 const {x,z0,z1,half,eave,scheme}=s;
 const span=z1-z0,z=(z0+z1)/2;
 const sill=scheme==='east'?2.18:2.58;
 roofSheet(w,s);
 for(const side of [-1,1]){
  const q=x+side*half;
  const posts=grid(z0,z1,scheme==='volley'?9:4);
  for(let i=0;i<posts.length;i++){
   let t=posts[i];
   // Align the struts flanking the two net ends; avoid a pillar in the
   // north/south pedestrian link between the two volleyball courts.
   if(scheme==='volley')t=[z0,-13.86,-9.68,-5.64,-2.36,3.16,7.32,11.74,16.02,z1][i];
   const colour=scheme==='east'?i%2?red:navy:phases[(i+(side===1?2:0))%phases.length];
   rect('steel',q,eave/2,t,.138,eave,.138,colour);
   rect('ceramic',q,.19,t,.215,.29,.216,0x949993);
   block(q,t,.21,.21,'canopy post');
  }
  const p=(a,b)=>[q,b,z+a];
  curtain(w,p,span,sill,eave-.16,scheme,'long',side);
  rect('steel',q+side*(scheme==='east'?.64:.19),eave-.065,z,.136,.121,span+.46,0x505853);
  if(scheme!=='east'||side<0){
   const y=sill-.112,reach=scheme==='volley'?.55:.49;
   // Slim rain hood over the lower opening, below the braced cladding.
   w.quad('shade',p(-span/2,y),p(span/2,y),[q+side*reach,y-.105,z1],[q+side*reach,y-.105,z0],0xc5c6bc);
   rod('frame',[q+side*reach,y-.105,z0],[q+side*reach,y-.105,z1],.052,steel);
  }
  const end=side<0?z0:z1;
  curtain(w,(u,h)=>[x+u,h,end],2*half,sill,eave-.16,scheme,'end',side);
  for(const edge of [-1,1]){
   const q=x+edge*half;
   rod('frame',[q,sill,end-2.48*side],[q,eave-.68,end],.048,ochre);
   rod('frame',[q,eave-.68,end-2.48*side],[q,sill,end],.048,ochre);
   rect('steel',q+edge*.108,(eave-.12)/2,end,.062,eave-.12,.063,0x777b77);
  }
 }
}
export {grill};
