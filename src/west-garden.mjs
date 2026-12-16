// Details visible from the historical official garden panorama. All vertices,
// patterns, material variation and silhouettes are hand-authored; no imagery.
// Perimeter treatment and the independent return ramp are game adaptations.
import {grove,vine} from './teaching-courts/fixtures.mjs';
const tau=2*Math.PI, signs=[-1,1];
const tint=['#9e4335','#ba5d44','#ad4a37','#9b453d','#c86e50'];
const steel='#3e3631',shade='#64443b',white='#dfddce';
const sides=(x,z,u,v,a)=>[x+Math.cos(a)*u+Math.sin(a)*v,z-Math.sin(a)*u+Math.cos(a)*v];

function roof(k,x,y,z){
  const r=2.41,h=1.006;
  // Hip facets, lapped red barrel courses, contrasting edge caps and rafters.
  for(let j=0;j<4;j++){
    const a=j*Math.PI*.5;
    const pt=(u,v,lift=0)=>{const [xx,zz]=sides(x,z,u,r-v,a);return [xx,y+v*h/r+lift,zz];};
    k.face([pt(-r,0),pt(r,0),pt(0,r)],tint[j],'paint','scene',[.92,.82,1.15]);
    k.face([pt(r,0,-.041),pt(-r,0,-.041),pt(0,r,-.041)],shade);
    k.beam(pt(-r,0,-.045),pt(r,0,-.045),.102,'#73382f','paint','scene',.084);
    const count=k.lite?18:24;
    const dx=2*r/count;
    for(let n=0;n<count;n++){
      const u=-r+(n+.5)*dx,t=r-Math.abs(u);
      const shoulder=dx*.29,top=Math.min(t-.023,r-.019);
      const accents=tint[(n*7+j)%tint.length];
      for(const sign of signs){
        const u1=u+sign*shoulder;
        const q=[pt(u,-.031,.079),pt(u1,-.026,.014),pt(u1,Math.min(r-Math.abs(u1)-.005,r-.013),.013),pt(u,top,.079)];
        k.face(sign===1?q:q.reverse(),accents,'paint','scene',sign===1?.83:1.16);
        const cap=[pt(u,-.031,.079),pt(u1,-.026,.014),pt(u,-.025,.008)];
        k.face(sign===1?cap.reverse():cap,'#6b352b');
      }
    }
    for(let n=1;n<=6;n++){
      const t=n*r/7,span=r-t;
      k.beam(pt(-span,t,.013),pt(span,t,.013),.021,'#80362c');
      if(!k.lite)k.beam(pt(-span,t+.014,.021),pt(span,t+.014,.021),.009,'#cd8260');
    }
    const corner=pt(r,0,.084),peak=pt(0,r,.082);
    k.beam(corner,peak,.151,'#a74837','paint','scene',.162);
    k.beam(pt(r,0,.154),pt(0,r,.154),.063,'#d38b65');
    // Actual reference uses splayed, dark V posts beneath a warm terracotta hip.
    k.beam(pt(-r,0,-.12),pt(0,r,-.12),.084,steel);
    for(let u=-1.56;u<=1.57;u+=.52){
      k.beam(pt(u,.014,-.099),pt(u,r-Math.abs(u),-.099),.053,steel);
    }
    for(let t=.49;t<2.2;t+=.52)k.beam(pt(-(r-t),t,-.16),pt(r-t,t,-.16),.063,steel);
    if(j%2===0){
      k.beam(pt(-.68,.596,-.235),pt(.68,.596,-.235),.091,steel);
      k.beam(pt(-.58,.596,-.278),pt(.58,.596,-.278),.055,'#fff2cb','glow','present');
    }
  }
  k.ring(x,y+h+.142,z,.154,.104,'#ab5440','paint',10,.105);
}

function pavilion(k,g,p){
  const {x,y,z,w,d}=p;
  k.box(x,g+.033,z,w-.112,.142,d-.112,'#deccb1','stone');
  k.box(x,y-.044,z,w,.088,d,'#ece4d5','tile');
  for(const side of signs){
    for(const [u,v,a,b]of [[.05,w/2+.31,w+.69,.555],[w/2+.31,.0,.555,d]]){
      k.box(x+side*u,g-.0245,z+side*v,a,.057,b,'#645d52','cement');
    }
    k.plane('U',x,g+.007,z+side*(w/2+.187),w+.662,.323,'#ac9d84','stone');
    k.plane('U',x+side*(w/2+.187),g+.008,z,.323,d,'#ac9d84','stone');
    for(const sideZ of signs){
      const px=x+side*1.813,pz=z+sideZ*1.813;
      const base=[px,y+.03,pz];
      k.box(px,y+.037,pz,.212,.075,.212,steel,'metal');
      k.beam(base,[x+side*1.89,y+2.467,z+sideZ*1.103],.073,steel,'metal');
      k.beam(base,[x+side*1.103,y+2.467,z+sideZ*1.89],.073,steel,'metal');
      k.block(px-side*.145,pz-sideZ*.145,.561,.561);
      k.contact(px,pz,.757,.757,y+.004);
    }
    k.box(x+side*1.731,y+2.416,z,.091,.14,3.52,steel,'metal');
    k.box(x,y+2.416,z+side*1.731,3.52,.14,.091,steel,'metal');
    for(let i=0;i<(k.lite?9:22);i++){
      const t=2.68, u=(k.rand()-.5)*5.11;
      const r=.058+k.rand()*.058;
      k.ring(x+u,g+.021,z+side*t,r,.059,'#726c56','stone',6,.031);
      k.ring(x+side*t,g+.014,z+u,r,.048,'#5e6159','stone',6,.034);
    }
  }
  roof(k,x,y+2.29,z);
  for(const [px,pz]of [[x+.45,z+.1],[x-.26,z-.65],[x-.68,z+1.96]]){
    vine(k,px,y+2.448,pz,1.196,'S');
  }
  k.contact(x,z,5.12,5.12,y+.004);
}

function table(k,x,g,z,ink){
  k.ring(x,g+.012,z,1.289,.023,'#adac9a','stone',24);
  k.ring(x,g+.779,z,.574,.078,'#dfdbcf','stone',24);
  k.ring(x,g+.708,z,.175,.081,ink,'paint',10,.245);
  for(let j=0;j<4;j++){
    const a=j*tau/4+.24;
    const pt=(r,y)=>[x+Math.cos(a)*r,g+y,z+Math.sin(a)*r];
    k.beam(pt(.342,.024),pt(.091,.402),.125,ink);
    k.beam(pt(.091,.402),pt(.358,.736),.122,ink);
  }
  // Speckled stone stools on orange X-feet, not indoor cafeteria chairs.
  for(let j=0;j<6;j++){
    const angle=j*tau/6+.135,u=Math.cos(angle),v=Math.sin(angle);
    const xx=x+.937*u,zz=z+.937*v;
    k.ring(xx,g+.46,zz,.182,.052,'#e1dfd4','stone',12);
    for(const t of signs){
      k.beam([xx+v*.108*t,g+.024,zz-u*.108*t],[xx-v*.091*t,g+.435,zz+u*.091*t],.066,ink);
      k.beam([xx+u*.092*t,g+.025,zz+v*.092*t],[xx-u*.082*t,g+.428,zz-v*.082*t],.058,ink);
    }
    k.contact(xx,zz,.62,.62,g+.025);
  }
  k.block(x,z,2.102,2.04);k.contact(x,z,2.012,2.012,g+.026);
}

function palm(k,x,g,z,s){
  // Original pinnate palm prototype. Only one trunk footprint per clump.
  const foot=[x,g,z], crown=[x+.16*s,g+3.036*s,z-.185*s];
  k.beam(foot,crown,.151*s,'#716353','stone','scene',.136*s);
  k.block(x+.064,z-.075,.237*s,.228*s);
  for(let n=0;n<13;n++){
    const t=n/13;
    k.ring(x+t*.16*s,g+t*3.036*s,z-.185*t*s,.112*s,.052*s,'#968771','stone',7,.09*s);
  }
  for(let j=0;j<(k.lite?8:12);j++){
    const angle=j*2.4,c=Math.cos(angle),q=Math.sin(angle),reach=s*(1.38+k.rand()*.77);
    const lift=s*(.924+k.rand()*.61),drop=s*(.516+k.rand()*.72);
    const p=(t,off,dy=0)=>[
      crown[0]+reach*t*c-q*off,
      crown[1]+lift*Math.sin(t*2.536)-drop*t*t+dy,
      crown[2]+reach*t*q+c*off];
    const amount=k.lite?7:13;
    for(let n=0;n<amount;n++){
      const t=n/amount,u=(n+1)/amount;
      const a=p(t,0),b=p(u,0),hue=['#647a3d','#788043','#4c6834','#547744'][j%4];
      for(const side of signs){
        const off=side*(.061+.258*Math.sin(Math.PI*t))*(k.lite?1.17:1);
        k.face([a,b,p(u,off,-.098),p(t,off*.83,-.047)],hue,'leaf','scene',[.51,.79,.97,.76]);
        if(!k.lite){
          const end=p(u+.059,off*1.42,-.28-.04*k.rand());
          k.face([p(t,off*.791,-.043),end,p(u,off*.86,-.109)],hue,'leaf','scene',[.65,.88,1.14]);
        }
      }
    }
  }
}

function edging(k,g){
  // Small stepped planter wall and tufted planting soften the clipped site.
  for(const [x,z,w,d,n,h]of [
    [-191.4,11.227,2.38,.983,7,1.64],[-188.41,11.214,2.82,.94,9,1.54],
    [-192.48,16.03,.52,6.65,10,1.75],[-192.394,21.605,.61,3.089,6,1.6],
    [-188.736,23.352,5.527,.718,10,1.42],[-181.91,23.46,2.323,.553,5,1.36]
  ]){
    k.box(x,g+.151,z,w,.314,d,'#dcb99a','brick');
    k.box(x,g+.321,z,w+.069,.063,d+.069,'#978672','stone');
    k.plane('U',x,g+.357,z,w-.095,d-.092,'#584c38');
    k.block(x,z,w+.044,d+.047);
    for(let i=0;i<n;i++){
      const t=(i+.5)/n-.5;
      const a=x+(w>d?t*w:.105*(k.rand()-.5)),b=z+(d>=w?t*d:.125*(k.rand()-.5));
      grove(k,a,g+.346,b,.38+k.rand()*.377,'scene',h);
      if(i%3===0)grove(k,a,g+.38,b,.434,'after',1.915);
    }
  }
  for(const [x,z,h]of [[-187.98,11.26,1.032],[-192.38,20.28,.912],[-182.183,23.394,1.063]])palm(k,x,g,z,h);
  // Paired rectangular paving stones, as seen in the canteen–DK panorama.
  for(let i=0;i<11;i++){
    const z=16.816+i*.613;
    for(const side of signs){
      const x=-184.62+side*.354,yr=g+.014;
      k.box(x,g+.003,z,.654,.022,.558,'#b4ae9d','stone');
      k.plane('U',x,yr+.002,z,.59,.486,'#c6c2b2','stone');
      for(const edge of signs)k.plane('U',x+edge*.278,yr+.004,z,.009,.47,'#9c9989');
    }
  }
  // A garden path crosses below the stair landing without putting furniture
  // across the clear north-south line or the step-free return.
  for(let j=0;j<6;j++)for(const sign of signs){
    const x=-187.07+j*.387,z=15.973+sign*.268;
    k.box(x,g+.002,z,.343,.021,.461,'#b7ae98','stone');
  }
  // Soft-edged river pebbles are low, never invisible knee-high blockers.
  for(let i=0;i<(k.lite?140:440);i++){
    const x=-192.7+k.rand()*12.39,z=10.83+k.rand()*12.925;
    if(z<16.59&&x>-186.2||x>-182.43&&z<20.28||Math.abs(x+184.62)<.72)continue;
    const size=.021+k.rand()*.043;
    k.plane('U',x,g+.002,z,size,size*.76,i%3===0?'#766f5e':'#beb6a0');
  }
  for(let i=0;i<(k.lite?40:126);i++){
    const x=-192.4+k.rand()*11.052,z=16.951+k.rand()*6.696;
    const y=g+.024+(x<-187.4&&x>-191.54&&z<18.04?.187:0);
    const u=.129*k.rand()+.05,v=.052*k.rand()+.027;
    k.face([[x-u,y,z],[x,y+.013,z+v],[x+u*.60,y,z],[x-.015,y+.012,z-v]],i%2?'#a39141':'#795030','leaf','after');
  }
}

function courtyardObjects(k,g){
  const x=-190.196,z=21.045;
  table(k,x,g,z,'#b45135');
  // Low garden bench in the lee of the perimeter, framed by twin slab feet.
  k.box(-191.23,g+.435,12.373,2.068,.104,.408,'#8f9982','stone');
  for(const side of signs)k.box(-191.23+side*.699,g+.189,12.373,.153,.399,.32,'#928c77','stone');
  k.block(-191.23,12.373,2.12,.432);
  // Two-tone litter bin and globe lamp. These are landmarks at the ramp exit.
  const u=-188.193,v=22.304;
  k.ring(u,g+.205,v,.217,.41,'#415f46','paint',14,.241);
  k.ring(u,g+.433,v,.241,.157,'#454439','paint',14,.241);
  k.ring(u,g+.7,v,.246,.389,'#dcac39','paint',14,.226);
  k.ring(u,g+.929,v,.226,.061,'#d9aa3c','paint',14,.157);
  k.plane('S',u,g+.729,v+.238,.183,.109,'#373a31');
  k.block(u,v,.478,.476);
  const bx=-192.415,bz=12.677;
  k.ring(bx,g+1.051,bz,.058,2.101,'#a6aaa2','metal',8,.047);
  for(let j=0;j<7;j++){
    const a=-Math.PI*.5+j*Math.PI/7,b=a+Math.PI/7;
    k.ring(bx,g+2.214+(Math.sin(a)+Math.sin(b))*.081,bz,Math.max(.005,.162*Math.cos(a)),.162*(Math.sin(b)-Math.sin(a)),white,'stone',12,Math.max(.005,.162*Math.cos(b)),'scene',false);
  }
  k.block(bx,bz,.11,.11);
}

export function gardenCourt(k,g,p){
  pavilion(k,g,p);
  edging(k,g);
  courtyardObjects(k,g);
  // Cut-wall cream fascia carries a sparse trailing layer only in Aftermath.
  for(const [x,z]of [[-188.13,10.64],[-189.95,10.64],[-190.33,10.64],[-191.91,10.64]])vine(k,x,.02,z,1.025,'S');
}

