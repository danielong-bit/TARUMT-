// The same ribbed wall treatment and stepped seat colour bands can be seen
// six years apart in the university's event photographs. The drawn curves,
// lectern, ceiling module and anonymous exercise below are original geometry.
import {sides,tau} from './bay-kit.mjs';
import {ceilingLamp,vine} from './fixtures.mjs';

const lid=4.63,alloy='#b9c2c7',charcoal='#2e323b',black='#212331';

function walls(k,ix,iz,door){
  // Local right/up axes face inward. A stepped room needs the frieze to
  // follow the rake; a level stripe at entry height swallows the last row.
  const join=x=>2.64+1.04*Math.max(0,x+1.03)/(ix+1.03);
  let walked=0;
  function wall(x,z,dx,dz,r,isDoor=false){
    const pt=(u,y,t)=>[x+dx*u-dz*t,y,z+dz*u+dx*t];
    // Door wall's U axis points toward negative X.
    const runs=isDoor?[[-r,-door-.94],[-door+.94,r]]:[[-r,r]];
    for(const [a,b] of runs){
      const cap=u=>join(x+dx*u);
      const h=Math.max(cap(a),cap(b)),pivot=dx?(-1.03-x)/dx:NaN;
      const points=a<pivot&&pivot<b?[a,pivot,b]:[a,b];
      for(let j=1;j<points.length;j++){
        const lo=points[j-1],hi=points[j];
        k.face([pt(lo,.121,.008),pt(hi,.121,.008),pt(hi,cap(hi),.008),pt(lo,cap(lo),.008)],
          '#c6cbd0','paint','scene',[.62,.62,1,1]);
      }
      k.face([pt(a,.121,.014),pt(b,.121,.014),pt(b,.211,.014),pt(a,.211,.014)],'#7b7f83');
      const step=k.lite?.081:.046;
      for(let y=.229;y<h-.018;y+=step){
        // End each rib physically below the raking trim. Merely hiding a long
        // strip behind the frieze left grazing-angle lines over its paint.
        const top=Math.min(h-.011,y+step*.45);
        const cut=top>2.62?(top-2.62)*(ix+1.03)/1.04-1.03:-Infinity;
        const lo=dx===1?Math.max(a,cut-x):a,hi=dx===-1?Math.min(b,x-cut):b;
        if(hi-lo>.001)k.face([pt(lo,y,.011),pt(hi,y,.011),pt(hi,top,.011),pt(lo,top,.011)],
          '#979fa6','paint','scene',[.59,.59,1,1]);
      }
      const n=Math.max(1,Math.round((b-a)/.81));
      for(let i=0;i<=n;i++){
        const p=a+.019+(b-a-.038)*i/n;
        k.face([pt(p-.013,.137,.018),pt(p+.013,.137,.018),pt(p+.013,cap(p+.013),.018),pt(p-.013,cap(p-.013),.018)],
          '#e5e6e2','paint','scene',[.8,.85,1,.93]);
      }
    }
    // Each band shares its edge vertices with the next. No decals, text,
    // hidden source photographs, or second layer fighting at grazing angles.
    const n=k.lite?18:32;
    const edge=u=>{
      const a=(walked+r+u)*tau/(4*(ix+iz)),low=join(x+dx*u),span=lid-low;
      const f=.275+.236*Math.cos(a*7-1.07);
      const g=f+(.57+.386*Math.sin(a*5+1.69))*(1-f);
      return [low-.009,low+.021,low+span*f,low+span*g,lid].map(y=>pt(u,y,.022));
    };
    const hues=['#7b8995','#81b6de','#254c91','#b9c8da'];
    let previous=edge(-r);
    for(let j=1;j<=n;j++){
      const next=edge(-r+2*r*j/n);
      for(let i=0;i<4;i++)k.face([previous[i],next[i],next[i+1],previous[i+1]],hues[i]);
      previous=next;
    }
    walked+=r*2;
  }
  wall(-ix,0,0,-1,iz);wall(0,-iz,1,0,ix);
  wall(ix,0,0,1,iz);wall(0,iz,-1,0,ix,true);
}

function ceiling(k,ix,iz){
  // Acoustic tile grid with dark sound-absorbing bays and return-air grilles.
  const w=ix/6,d=iz/6;
  k.plane('D',0,lid,0,2*ix,2*iz,'#bfc2bb');
  for(let i=-6;i<6;i++)for(let j=-6;j<6;j++){
    if((i+1)%4===0 || i%4===0){
      k.plane('D',(i+.5)*w,lid-.004,(j+.5)*d,w-.012,d-.012,'#616e77');
    }
  }
  for(let i=-5;i<6;i++){
    k.plane('D',i*w,lid-.007,0,.012,iz*2,'#858d8d');
    k.plane('D',0,lid-.01,i*d,ix*2,.012,'#858d8d');
  }
  for(const x of [-4*w,0,4*w])for(const z of [-3.5*d,.5*d,3.5*d])
    ceilingLamp(k,x,lid-.042,z,1.187,.562);
  for(const x of [-2*w,2*w])for(const z of [-2*d,2*d]){
    k.box(x,lid-.042,z,.826,.079,.826,'#d7d4c9');
    k.plane('D',x,lid-.086,z,.716,.716,'#605f58');
    k.plane('D',x,lid-.089,z,.573,.573,'#c8c7bc');
    if(!k.lite)for(const s of sides){
      k.plane('D',x+s*.328,lid-.09,z,.014,.675,alloy);
      k.plane('D',x,lid-.091,z+s*.328,.644,.014,alloy);
    }
  }
}

function front(k,ix,y){
  // A roll-down screen, frame and weighted lower rail above the lectern.
  const x=-ix+.169,z=-.44;
  k.box(x,4.41,z,.127,.131,2.912,'#d2d7d5');
  for(const s of sides)k.box(x,4.523,z+s*1.26,.067,.209,.046,'#838d93');
  k.box(x,3.235,z,.039,2.238,2.81,charcoal);
  k.box(x,2.097,z,.078,.055,2.823,black);
  k.plane('E',x+.023,3.235,z,2.727,2.156,'#dfdfd8');
  // An invented perspective exercise. No real names, contact data, or slides.
  k.plane('E',x+.028,3.235,z,2.685,1.538,'#b6cbd2','glow','present');
  const draw=(u,v,w,h,tint)=>k.plane('E',x+.031,v,z-u,w,h,tint,'glow','present');
  draw(-.922,3.773,.562,.062,'#416988');
  for(let i=0;i<3;i++)draw(-.924+i*.037,3.60-i*.082,.554-i*.077,.022,'#688795');
  for(let n=0;n<3;n++){
    const a=.71-n*.151,b=.447-.091*n,u=.403;
    for(const s of sides){
      draw(u+s*a,3.217,.014,b*2,'#45617a');
      draw(u,3.217+s*b,2*a-.014,.014,'#45617a');
    }
  }
  // Freestanding wheeled whiteboard, fitted between the screen and entrance.
  const wx=-ix+.299,wz=2.102;
  k.box(wx,y+1.544,wz,.065,1.246,2.036,alloy);
  k.plane('E',wx+.035,y+1.544,wz,1.974,1.186,'#eeefed');
  k.box(wx+.068,y+.925,wz,.103,.023,1.872,alloy);
  for(const s of sides){
    const leg=wz+s*.82;
    k.box(wx,y+.544,leg,.037,.911,.043,alloy);
    k.box(wx,y+.091,leg,.465,.036,.052,alloy);
    for(const t of sides)k.box(wx+.186*t,y+.037,leg,.058,.074,.059,charcoal);
    k.box(wx+.082,y+.943,wz+.091*s,.022,.017,.128,s>0?'#436190':'#904150');
  }
  k.block(wx,wz,.49,2.06);
  k.contact(wx,wz,.579,2.156,y+.005);

  // Honey-coloured teaching console, dark monitor back, signal and power runs.
  const px=-2.748,pz=-.436,wood='#ddac7e';
  k.solid(px,y+.53,pz,.582,1.06,.726,wood,'wood');
  for(const side of sides)k.box(px+side*.292,y+.551,pz,.022,1.1,.743,wood,'wood');
  k.box(px,y+1.086,pz,.626,.047,.77,'#bb8d65','wood');
  k.plane('E',px+.307,y+.472,pz,.71,.071,charcoal);
  k.plane('E',px+.307,y+.278,pz,.71,.034,charcoal);
  k.contact(px,pz,.813,.911,y+.005);
  k.box(px,y+1.129,pz,.172,.038,.231,black);
  k.box(px,y+1.226,pz,.047,.19,.039,charcoal);
  k.box(px,y+1.359,pz,.072,.304,.469,black);
  k.plane('W',px-.039,y+1.359,pz,.44,.274,'#607a85','glow','present');
  if(k.lite)return;
  for(let i=0;i<8;i++)k.plane('E',px+.038,y+1.41,pz-.084+.024*i,.01,.051,'#585963');
  for(let i=0;i<2;i++){
    const cable=[[0,1.277,.093],[.104,1.122,.342],[.17,1.121,.403],[.184,.624,.426],
      [.128,.197,.438],[.131,.017,.524],[-.148,.017,.55],[-.403,.017,.397],[-.486,.016,.243]];
    const path=cable.map(([a,b,c])=>[px+a-i*.063,y+b,pz+c+i*.027]);
    for(let j=1;j<path.length;j++)k.beam(path[j-1],path[j],.009,black);
  }
}

export function fitDk6(k,ix,iz,door,floor){
  walls(k,ix,iz,door);
  ceiling(k,ix,iz);
  front(k,ix,floor);
  vine(k,3.369,4.504,iz-.054,1.55,'N');
}
