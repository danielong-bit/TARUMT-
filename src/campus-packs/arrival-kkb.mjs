// Bangunan Tan Sri Khaw Kai Boh. The tower belongs on the short LEFT side
// of the south elevation. The older exposed brick, air-con trays and folded
// eaves are the important contrast with the adjacent modern administration.
const tan=0xb5afa0, white=0xe1dfd0, stone=0x988f80, navy=0x374a50;
const brick=0xc47e5d, bronze=0x67564b;
function wave(k,u){
  const {box,beam,block,surface,lite,inLayer}=k;
  const start=5.07,end=11.98,steps=lite?16:24;
  const pos=(i,x=0,dy=0)=>{
    const t=i/steps;
    // Keep a low, level landing below the bilingual beam before arching over
    // the traffic lane. This avoids the glass cutting through the name sign.
    const arch=Math.max(0,(t-.142)/.858);
    return [u+x,3.048+.161*t+1.463*Math.pow(Math.sin(Math.PI*arch),1.36)+dy,start+(end-start)*t];
  };
  for(let j=0;j<steps;j++){
    for(const side of [-1,1]){
      const a=1.22*side;
      surface('skylight',[pos(j,a),pos(j,0),pos(j+1,0),pos(j+1,a)],0xdabe81);
      beam(pos(j,a),pos(j+1,a),.073,0xe2e2d6,'box');
      beam(pos(j,a,-.13),pos(j+1,a,-.13),.036,0xc3c3b2,'box');
      if(j%2===0)beam(pos(j,a,-.15),pos(j,a),.033,white,'box');
    }
    beam(pos(j),pos(j+1),.044,white,'box');
    if(j%2===0)beam(pos(j,-1.23,-.06),pos(j,1.23,-.06),.044,white,'box');
    if(!lite&&j%2===0)beam(pos(j,-1.17,.009),pos(j,1.17,.009),.015,0xb5ad92,'box');
  }
  for(const s of [-1,1]){
    for(const [i,v,lead] of [[0,5.01,1],[steps,11.98,-1]]){
      const x=u+s*1.09;
      box(x,.17,v,.174,.19,.17,stone);block(x,v,.165,.165,'wave canopy footing');
      const base=[x,.18,v];beam(base,pos(i,1.21*s,-.095),.074,white);
      box(x,.214,v,.157,.051,.153,0x888b85,0,'metal');
      beam([x,2.135,v],pos(i+lead*Math.floor(steps*.14),s*1.21,-.11),.059,0xd5d4c7);
    }
  }
  inLayer('after',()=>{for(let j=1;j<steps-1;j+=5)beam(pos(j,-1.26,-.06),pos(j,-1.26,-.26),.021,0x7e4a36);});
}
function conditioners(k,u,y,v,n,step,side=1){
  const {box,face,part,beam,lite}=k;
  for(let i=0;i<n;i++){
    if((i+2)%6===0)continue;
    const x=u+i*step;
    box(x,y,v,.595,.382,.323,i%4===1?0x9a9f9d:0xd0cec0);
    box(x,y-.21,v,.632,.039,.355,0x5e6463);
    box(x+.177,y+.032,v+.165*side,.084,.032,.009,0x49738a);
    if(lite&&i%2)continue;
    part('pole',x-.09,y,v+.17*side,.257,.01,.257,0x4b5655,0,'wall',Math.PI/2);
    if(!lite){
      for(let j=-2;j<=2;j++)box(x-.09,y+j*.041,v+.18*side,.245,.011,.01,0xc2c2b6);
      beam([x+.25,y-.15,v],[x+.38,y-.28,v-.12*side],.028,0x828078);
    }
  }
}
export function buildKKB(k){
  const {box,solid,block,face,surface,part,pillar,beam,doors,label,tiles,hedge,pot,vine,inLayer,lite}=k;
  const U=-9.95,gable=.15;
  // The scale is map-compressed. A walkable external entry is taken out of
  // the original solid rectangle while all administrative doors stay shut.
  solid(0,1.68,-1.20,31.42,3.36,6.25,0x8d8478,'Block A back');
  for(const [l,r] of [[-15.71,-13.78],[-6.12,15.71]]){
    const x=(l+r)/2,w=r-l;
    solid(x,1.68,2.64,w,3.36,1.44,0xe1ddce,'Block A flank');
    box(x,.42,3.388,w,.69,.065,0x816d5b);
    face('brick',x,.42,3.432,w,.664,0xc69473,0,[0,0,w/.99,.66]);
    const count=Math.max(1,Math.floor(w/1.38));
    for(let j=0;j<count;j++){
      const z=l+w*(j+.5)/count;
      box(z,2.27,3.415,w/count-.083,.52,.095,0x485454);
      for(let i=-1;i<=1;i++)box(z,2.27+i*.123,3.475,w/count-.082,.038,.044,tan);
      inLayer('close',()=>{
        const n=lite?4:10;
        for(let a=1;a<n;a++)box(z+w/count*(a/n-.5),2.27,3.473,.026,.528,.036,0xb6b5a9);
      });
      if(j%3===2)box(z+.38,1.77,3.476,.081,2.99,.081,0xbdbbaa);
    }
  }
  box(0,6.32,-.38,31.46,6.02,7.96,white);
  for(const sign of [-1,1]){
    const front=sign===1,v=front?3.626:-4.386,yaw=front?0:Math.PI;
    const offset=front?-.35:.35;
    const metal=0x78807b;
    box(0,4.04,v,31.49,1.41,.14,0x9b6251);
    face('brick',0,4.015,v+.078*sign,31.48,1.32,brick,yaw,[0,0,27,1.4]);
    for(const y of [3.37,4.25,4.68,6.17])box(0,y,v+sign*.104,31.52,.088,.196,white);
    for(let i=0;i<16;i++){
      const x=-14.66+i*1.95;
      for(const [y,h] of [[5.405,1.31],[7.84,1.51]]){
        box(x,y,v+.098*sign,1.815,h,.107,(i*3+Math.round(y))%5<2?0x71817c:0x394e52,0,'glass');
        for(let j=lite&&!front?0:-1;j<=(lite&&!front?0:1);j++)box(x+j*.458,y,v+.17*sign,.032,h,.048,metal);
        box(x,y-h*.5,v+sign*.182,1.928,.051,.178,0xcad0c7);
      }
      if(i%4===0&&(!lite||front))box(x-.923,4.63,v+.129*sign,.079,2.55,.094,white);
    }
    // Recessed grey cells, projecting light fins and continuous floor band.
    for(const y of [6.66,9.006])box(0,y,v+.295*sign,31.54,y>7?.75:.945,.655,0x979a9b);
    for(let i=0;i<=16;i++)box(-15.63+i*1.95,7.69,v+.455*sign,.087,2.54,.85,0xb9b9af);
    if(front){
      box(0,3.34,v+.356,31.5,.216,.803,0x8e8981);
      inLayer('close',()=>{
        conditioners(k,-5.1,7.39,v+.39,12,1.825);
        conditioners(k,-4.03,3.696,v+.423,10,1.99);
        conditioners(k,-14.83,7.39,v+.39,2,1.39);
        for(let j=-6;j<=4;j++)box(.48+j*2.19,5.31,v+.184,.112,1.073,.021,0xb3b29f);
        for(let i=0;i<=4;i++)box(0,3.071+i*.049,v+.28,31.53,.023,.618,0x777778,0,'wall',-.12);
      });
    }
  }
  // Pitched brown tiled roof, side returns, dark gutter and lower classroom ends.
  const L=-15.93,R=15.93,r=12.87,back=-4.68,front=4.39;
  for(const side of [-1,1]){
    const v=side<0?back:front;
    surface('brick',[[L,9.375,v],[R,9.375,v],[r,11.055,gable],[-r,11.055,gable]],0x796054,[0,0,14,1.59]);
    surface('paired',[[side*15.93,9.375,back],[side*15.93,9.375,front],[side*r,11.055,gable]],0x68564b);
    box(0,9.348,v,31.91,.097,.087,bronze);
    for(const s of [-1,1])beam([s*15.95,9.42,v],[s*r,11.09,gable],.098,0x795c4e);
    inLayer('close',()=>{
      for(let j=1;j<=11;j++){
        const t=j/12;
        box(0,9.401+t*1.68,v+(gable-v)*t,(15.875-3.02*t)*2,.045,.071,0x846f60);
      }
    });
  }
  box(0,11.066,gable,25.8,.13,.135,0x625148);
  for(const s of [-1,1]){
    const x=s*15.758;
    face('brick',x,4.62,-.28,8.01,9.24,0xb8795b,s*Math.PI/2,[0,0,7.8,10]);
    for(const h of [3.41,6.58,9.28])box(x,h,-.28,.18,.206,8.25,tan);
    for(const h of [2.19,5.63,7.97]){
      box(x+s*.069,h,-.38,.093,1.11,4.98,navy,0,'glass');
      for(let j=-3;j<=3;j++)box(x+s*.14,h,-.38+j*.74,.065,1.14,.042,0x929a96);
      box(x+s*.11,h+.65,-.38,.285,.095,5.24,0xb7b4a7);
    }
  }
  // Historic blue type on the gable is the lettering visible in the aerial
  // and 2024 university brochure, not a claim about present-day branding.
  label('kkbRoof',-.89,9.711,4.236,15.02,.665);
  for(let i=0;i<10;i++)box(-8.03+i*1.595,9.441,4.165,.035,.26,.049,0x788889);
  box(U,8.351,3.708,1.979,9.52,2.18,0xb77558);
  face('brick',U,8.351,4.809,1.98,9.524,0xc28061,0,[0,0,1.7,9.5]);
  for(const s of [-1,1])face('brick',U+s*1.002,8.77,3.708,2.178,8.68,0xb36d51,s*Math.PI*.5,[0,0,1.74,8.77]);
  box(U,13.149,3.71,2.052,.146,2.22,0x81433b);
  label('crest',U,12.09,4.846,1.06,1.23);
  label('tower',U,9.068,4.846,.95,4.21);
  label('age',U,6.39,4.847,1.45,.35);
  // Portico with three flagstaffs, deep block beam and a smaller public
  // bilingual inscription. The doors are intentionally not a portal.
  tiles(U,3.813,7.71,3.765,12,6,[0xb6a789,0xb8a98b,0xae9b81],0x766755,.093);
  doors(U,2.015,5.88,2.69,8,0x35454b,0x8a8e87);block(U,2.066,5.90,.26,'KKB closed entrance');
  box(U,3.765,4.13,8.00,1.037,3.36,0xaba89f);
  box(U,4.291,4.136,8.082,.039,3.399,0xc6c4be);
  box(U,.133,2.395,4.023,.039,.42,0x655d52);
  for(const s of [-1,1])box(U+2.12*s,.115,2.447,.08,.022,.58,0x857c70);
  box(U,3.242,4.398,7.95,.111,2.78,0x747268);
  for(const s of [-1,1]){
    const u=U+s*3.295;
    pillar(u,4.79,.42,.5,3.24,0xa46a51,'portico brick pier');
    face('brick',u,1.68,5.049,.42,3.03,brick,0,[0,0,.36,3.3]);
    pot(U+s*2.65,3.21,.806);
  }
  for(let i=-1;i<=1;i++){
    const u=U+2.55*i;
    beam([u,4.186,5.54],[u,7.74,5.54],.036,white,'pole','metal');
    part('bud',u,7.755,5.54,.079,.079,.079,0xd4b873);
  }
  label('kkb',U,3.96,5.834,7.12,.348);
  label('kkbZh',U,3.535,5.834,3.637,.322);
  // Narrow graphite soffit reveals distinguish the heavy porch from glass.
  for(const p of [-2.55,-1.33,0,1.3,2.54])box(U+p,3.16,4.417,.024,.027,2.68,0x4e5350);
  wave(k,U);
  // A compressed, clipped verge keeps the curved through-lane unobstructed.
  hedge(-2.13,4.47,6.55,1.17,.566);
  hedge(8.19,4.51,10.88,1.20,.53);
  // Garden topiary in the photographs is massed in irregular clouds;
  // small forked trunks and tapering lobes, not an avenue of cones.
  for(const [x,s,tilt] of [[-4.28,.78,.11],[-2.541,1.074,.15],[-.612,.869,-.21],[4.117,1.12,-.14],[6.55,.68,.13],[10.473,1.097,.34],[12.416,.803,.142]]){
    const foot=4.473;
    beam([x,.19,foot],[x+tilt,2.682*s,foot+.13],.138,0x625342,'pole');
    for(let i=0;i<6;i+=lite?2:1){
      const t=i/5,ox=s*.481*Math.cos(i*3.3)*(1-.61*t),u=x+ox+tilt*t;
      const d=(1.41-.66*t)*s,h=(1.53+.307*i)*s+.369,v=foot+.194*Math.sin(i*5.07);
      beam([x+.089,h*.631,foot],[u,h,v],.068,0x5c4b3b);
      k.flankBush(u,h,v,d,(lite?1.46:1.13)*s,Math.min(1.097,d),[0x4e703a,0x506e38,0x588237,0x619044,0x597f43,0x739248][i],i*1.417+tilt);
    }
  }
  inLayer('now',()=>{for(let i=-2;i<=2;i++)box(U+i*1.245,3.175,4.456,.47,.036,.092,0xffffde,0,'lamp');});
  for(const [u,y,z,d] of [[-13.37,4.35,5.91,1.49],[U+2.91,4.33,5.91,.91],[4.6,6.84,4.36,2.25],[6.206,6.83,4.36,1.54],[8.126,9.41,4.39,1.73],[12.08,3.081,4.38,2.051]])vine(u,y,z,d);
  return k.finish();
}
