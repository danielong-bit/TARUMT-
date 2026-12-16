// Original game-space interpretation of the Faculty of Built Environment's
// D108 gallery. The block, two teaching labs and visual cues are documented;
// orientation, circulation and the climb fit the existing game shell.
const G=.13,F=3.579,H=6.516,ink='#253038',coal='#30383e',steel='#7a858a';
const bone='#efede4',clay='#b74c40',ocean='#28759d';
const left=6.02,right=7.54,Z=1.44,half=.728;
const mid=(a,b)=>(a+b)/2;
export function d108Treads(){
  const a=[];let x=right+18*.267+.91;
  for(let j=0;j<18;j++){
    if(j===9){a.push({x:x-.455,w:.91,y:mid(G,F),name:'half'});x-=.91;}
    a.push({x:x-.1335,w:.267,y:G+(j+1)*(F-G)/18,name:'step-'+String(j+1).padStart(2,'0')});x-=.267;
  }
  return a;
}
export function d108Bay(kit,k,api){
  const anchor=Object.freeze([...k.origin]),[dx,dz]=anchor;
  const zones=[-1,1].map(s=>({
    id:s<0?'teaching-d108-white':'teaching-d108-black',
    displayName:'D108 · '+(s<0?'White Box':'Black Box')+' · BIM Centre',
    status:'photo-interior',referencePeriod:'FOBE gallery; illustrative first-floor arrangement',
    // Stay beyond the central ground-level passage. Never caption it as D108.
    bounds:[dx+(s<0?-13.16:1.86),dz+5.31,dx+(s<0?-1.86:13.16),dz+11.76]
  }));
  function solid(x,z,w,d,minY,maxY,why){
    const range={minY,maxY,gradeAnchor:anchor},rect={x:dx+x,z:dz+z,w,d,yaw:0};
    api.block(rect.x,rect.z,w,d,0,range);
    kit.solids.push({...rect,...range,label:k.label,why});kit.stats.colliders++;
  }
  function deck(id,x,z,w,d,y,priority=20){
    api.support({id:'d108-'+id,x:dx+x,z:dz+z,w,d,y,priority,gradeAnchor:anchor});
  }
  // Keep the old ground bays and all fittings closed at ground level. They
  // must no longer cast infinite invisible columns into the upper rooms.
  const lower={...k,block:(x,z,w,d)=>solid(x,z,w,d,-.15,F-.15,'D ground fitting'),
    solid(x,y,z,w,h,d,c,m){k.box(x,y,z,w,h,d,c,m);solid(x,z,w,d,-.15,Math.min(F-.15,y+h*.5),'D ground body');}};
  const splitRail=(rail,limit,y)=>{
    for(const [l,r] of [[-limit,left],[right,limit]]){
      rail(k,mid(l,r),3.072,r-l,y);
      solid(mid(l,r),3.072,r-l,.184,F-.132,F+1.022,'D108 gallery parapet');
    }
  };
  const build=()=>{
    flight(k,solid,deck);
    studio(k,solid,deck);
    redRoof(k);
  };
  return {zones,lower,splitRail,build};
}

function flight(k,solid,deck){
  const {box,beam,sign}=k,steps=d108Treads(),start=steps[0].x+.1335;
  const pad=13.97;
  box(mid(start,pad),G-.038,Z,pad-start,.076,half*2,'#bbb6a8','stone');
  deck('toe',mid(start,pad),Z,pad-start,2*half,G);
  for(const [i,{x,w,y,name}] of steps.entries()){
    box(x,mid(.094,y),Z,w,y-.094,2*half,'#e2dccc','stone');
    box(x+w*.5-.024,y-.012,Z,.049,.026,2*half,'#77756c');
    if(!k.lite)box(x+w*.5-.092,y+.003,Z,.017,.008,2*half-.07,'#8a8269');
    deck(name,x,Z,w,2*half,y,33+i);
    if(y>.64)solid(x,Z,w,2*half,-.16,y-.511,'D108 undercroft');
  }
  box(mid(left,right),mid(.10,F),mid(.706,2.811),right-left,F-.10,2.105,'#d9d5ca','stone');
  deck('landing',mid(left,right),mid(.706,3.17),right-left,3.17-.706,F);
  solid(mid(left,right),mid(.706,2.81),right-left,2.104,-.2,F-.35,'D108 stair end');
  const runs=[[start,start-9*.267,G,mid(F,G)],[start-9*.267,right+9*.267,mid(F,G),mid(F,G)],[right+9*.267,right,mid(F,G),F]];
  for(const s of [-1,1]){
    const z=Z+s*(half+.022);
    solid(mid(right,start),z,start-right,.104,-.06,F+1.07,'D108 stair guard');
    for(const [a,b,y,t] of runs){
      for(let j=0;j<=3;j++){
        const q=j/3,x=a+q*(b-a),h=y+q*(t-y);
        box(x,h+.521,z,.056,1.072,.058,coal,'metal');
      }
      for(const h of [.16,.54,1.034])beam([a,y+h,z],[b,t+h,z],.054,h===1.034?steel:coal,'metal');
    }
  }
  for(const [x,z,w,d] of [[left,1.884,.1,2.458],[mid(left,right),.682,right-left,.085],
     [right,2.648,.094,.954]]){
    solid(x,z,w,d,.06,F+1.036,'D108 landing rail');
    box(x,F+.512,z,w,.961,d,'#eee3d4','brick');
    box(x,F+1.02,z,w+.056,.062,d+.055,bone);
    // Only the edge up to the landing is exposed below.
    if(x===left||z===.682)box(x,F*.5,z,w,F,d,'#d6d5cc','stone');
  }
  const banner=(side,x,y,z,w,h,msg)=>{
    box(x,y,z,side==='N'?w:.062,h,side==='N'?.062:w,ink);
    sign(side,x+(side==='E'?.035:0),y,z-(side==='N'?.035:0),w-.018,h-.014,msg,bone,ink);
  };
  banner('N',9.54,1.66,.664,2.368,.384,'D108   /   BIM CENTRE');
  banner('E',left+.03,F+1.34,1.45,1.422,.389,'‹   D108');
  for(const d of [-1,1])box(left+.026,F+1.105,1.45+d*.51,.051,.309,.05,steel);
}

function studio(k,solid,deck){
  const {box,plane,sign}=k,cap=H-F;
  const wall=(x,z,w,d,c,name)=>{
    box(x,mid(F,H),z,w,cap,d,c);
    solid(x,z,w,d,F-.06,H,name);
  };
  // One upper support avoids virtual seams at the twin doors. Its underside
  // shares the original slab datum. It never spans the central courtyard.
  deck('gallery',0,mid(2.899,11.88),26.48,11.88-2.899,F);
  solid(0,mid(2.899,11.88),26.48,11.88-2.899,F-.21,F-.012,'D108 existing slab');
  plane('U',0,F,4.1,26.4,2.412,'#c9c9c4','cement');
  wall(0,8.572,.172,6.656,coal,'BIM centre divider');
  for(const s of [-1,1]){
    const dark=s>0,paint=dark?'#555a5c':'#f2f0e6';
    const boxName=dark?'BLACK BOX':'WHITE BOX';
    wall(s*13.225,8.544,.133,6.618,paint,'D108 end wall');
    wall(s*6.654,11.849,13.24,.179,paint,'D108 backing');
    plane('U',s*6.612,F+.002,8.554,13.105,6.524,dark?'#969998':'#ebeae5','cement');
    plane('D',s*6.634,H-.024,8.549,13.198,6.566,dark?'#626467':'#e1e0db');
    solid(s*12.853,4.171,.204,2.19,F,F+1.035,'D108 existing end guard');
    // Tall laboratory partition with dark expanded mesh and an open door.
    for(const [a,b] of [[.07,3.148],[5.052,13.286]]){
      const x=s*mid(a,b),len=b-a,z=5.258;
      solid(x,z,len,.18,F-.09,H,'D108 glazed studio screen');
      box(x,F+.277,z,len,.553,.121,coal,'metal');
      box(x,F+2.644,z,len,.58,.138,coal,'metal');
      plane('N',x,F+1.454,z,len,1.818,'#a8c7c7','glass');
      const n=Math.ceil(len/1.631);
      for(let i=0;i<=n;i++)box(s*(a+len*i/n),F+cap*.5,z,.071,cap,.171,ink,'metal');
      for(let i=0;i<n;i++){
        const t=s*(a+len*(i+.5)/n);
        sign('N',t,F+1.446,z-.072,len/n-.025,1.812,'BIM grille',ink,null,grille);
      }
    }
    for(const side of [-1,1])box(4.1*s+.91*side,F+1.214,5.256,.094,2.428,.18,'#b5bfbc','metal');
    box(4.1*s,F+2.64,5.243,2.018,.573,.18,ink);
    sign('N',4.1*s,F+2.514,5.143,1.746,.281,'D108 / '+boxName,bone,ink);
    sign('S',4.1*s,F+2.514,5.347,.945,.223,'KELUAR',bone,'#287057');
    // Fitted display wall: original diagrams, not copied campus artwork.
    for(let i=0;i<4;i++){
      const x=s*(6.12+1.86*i),word=['PLAN','MODEL','DETAIL','BUILD'][i];
      box(x,F+1.417,5.151,.765,1.654,.045,ink);
      sign('N',x,F+1.417,5.124,.739,1.625,word,'#f8f6eb','#366985',poster(i,word));
      if(!k.lite)box(x,F+2.293,5.07,.066,.072,.138,steel);
    }
    sign('N',s*1.559,F+1.51,5.128,2.353,.472,'BIM CENTRE',bone,'#246b9c');
    sign('N',s*1.559,F+1.128,5.128,2.353,.241,'BUILDING INFORMATION MODELLING',ink,bone);
    // The source's ceiling lattice contrasts with pale outer masonry.
    for(let i=0;i<10;i++)box(s*(.529+1.306*i),H-.161,4.169,.054,.099,2.025,coal,'metal');
    for(let j=0;j<3;j++)box(s*6.611,H-.128,3.254+.842*j,13.18,.116,.075,ink,'metal');
    for(let i=0;i<4;i++)pendant(k,s*(1.752+3.111*i),4.089,1);
    for(const z of [6.324,9.376])deskRow(k,solid,s,z,dark);
    // White workstation partitions are intentionally distinct. Only the
    // dark lab uses the warm low pendants seen in the faculty photographs.
    for(let j=0;j<3;j++){
      const z=6.183+j*2.37;
      box(s*6.644,H-.077,z,13.129,.098,.061,dark?ink:steel);
      for(const x of [2.49,6.274,10.741]){
        if(dark)pendant(k,s*x,z,.74);
        else{
          box(s*x,H-.091,z,1.54,.112,.335,steel);
          plane('D',s*x,H-.151,z,1.473,.28,'#f6fbff','glow','present');
        }
      }
    }
    // The small tabletop model is an original teaching prop. Its footprint,
    // teaching graphic and placement are not claimed as current objects.
    demonstration(k,solid,s);
    for(const x of [1.45,4.526,7.602,10.678]){
      const v=s*x;
      box(v,F+1.656,11.732,2.729,1.456,.049,dark?'#344249':'#97a7a6','metal');
      plane('N',v,F+1.655,11.699,2.584,1.298,dark?'#647a84':'#d4e0df','glow');
      for(let i=0;i<6;i++)box(v-1.181+i*.457,F+1.655,11.684,.033,1.32,.042,steel);
      box(v,F+1.109,11.658,2.671,.075,.109,steel);
    }
  }
}

function pendant(k,x,z,r){
  const drop=.286*r;
  k.box(x,H-.036-drop*.5,z,.034,drop,.034,ink);
  k.ring(x,H-.086-drop,z,.176*r,.152*r,ink,'metal',8,.055*r);
  k.ring(x,H-.17-drop,z,.147*r,.027*r,'#ffda9a','glow',8,.143*r,'present');
}
function deskRow(k,solid,s,z,dark){
  const {box,sign}=k;
  const x=s*9.156,length=7.52,top=dark?'#585f63':'#dfddd2';
  box(x,F+.744,z,length,.063,.88,top);
  box(x,F+.711,z,length,.028,.883,dark?ink:steel);
  box(x,F+.92,z-.408,length,.47,.062,dark?'#6c7071':'#eae6dd');
  solid(x,z+.328,length,1.644,F,F+1.353,'BIM workstations and chairs');
  k.contact(x,z+.316,length+.613,2.247,F+.012);
  for(let j=0;j<=5;j++)box(s*(5.426+1.491*j),F+.372,z,.046,.711,.752,dark?coal:steel);
  for(let j=0;j<5;j++){
    const cx=s*(6.165+j*1.491),tower=cx-.464;
    box(cx+.126,F+1.115,z-.052,.618,.372,.069,ink);
    box(cx+.126,F+.939,z-.053,.076,.269,.061,steel);
    box(cx+.126,F+.797,z-.043,.239,.032,.202,coal);
    const variant=(j+(z>8?2:0)+(dark?0:1))%3;
    sign('S',cx+.126,F+1.119,z-.013,.58,.334,'Model screen '+variant,bone,'#ecebe5',
      g=>screenArt(g,variant),'present');
    box(cx+.131,F+.794,z+.266,.424,.026,.142,dark?ink:'#869497');
    box(cx+.423,F+.794,z+.245,.07,.036,.107,ink);
    box(tower,F+1.013,z-.067,.239,.466,.451,'#20282f','metal');
    sign('S',tower,F+1.016,z+.164,.19,.412,'PC fan',ocean,ink,frontFan,'present');
    sign('E',tower+.122,F+1.017,z-.063,.412,.414,'PC case',ocean,ink,caseFan,'present');
    box(tower,F+1.214,z+.166,.058,.015,.01,steel);
    if(!k.lite)for(let i=0;i<4;i++)box(cx+.116,F+.809,z+.227+i*.027,.346,.006,.014,'#768186');
    const p=cx+.06,c=z+.846;
    box(p,F+.459,c,.483,.078,.46,dark?'#465459':'#606e72');
    box(p,F+.747,c+.212,.446,.423,.065,coal,'paint','scene');
    box(p,F+.575,c+.214,.043,.215,.051,ink);
    box(p,F+.264,c,.063,.356,.06,steel);
    for(const a of [0,Math.PI/2])box(p,F+.106,c,.478,.038,.046,ink,'paint','scene',a);
    for(const t of [-1,1]){
      box(p+t*.209,F+.065,c,.059,.103,.061,ink);
      box(p,F+.065,c+t*.209,.059,.103,.061,ink);
      if(!k.lite){
        box(p+t*.236,F+.543,c,.029,.197,.034,steel);
        box(p+t*.236,F+.652,c,.055,.031,.266,ink);
        box(p+t*.195,F+.771,c+.25,.026,.347,.014,steel);
      }
    }
  }
}
function demonstration(k,solid,s){
  const {box,sign}=k,x=s*1.77,z=8.405;
  box(x,F+.776,z,1.754,.074,2.139,bone);
  for(const d of [-1,1])box(x+s*d*.753,F+.375,z,.071,.744,1.997,steel);
  box(x,F+.835,z,1.131,.044,1.775,'#80998b');
  for(let j=0;j<3;j++){
    const y=F+.925+j*.175;
    box(x,y,z,.882-.142*j,.142,1.29-.245*j,'#9ebcc9');
    box(x,y+.081,z,.965-.142*j,.026,1.36-.245*j,bone);
    for(const t of [-1,1])for(let n=0;n<4;n++)
      box(x+t*(.421-.071*j),y,z+(.392-.074*j)*(n/1.5-1),.037,.168,.054,bone);
  }
  solid(x,z,1.761,2.158,F,F+1.385,'BIM study model');
  k.contact(x,z,2.2,2.694,F+.014);
  const face=s>0?'E':'W';
  box(s*.137,F+1.785,z,.096,1.659,2.961,ink);
  sign(face,s*.192,F+1.795,z,2.884,1.562,'Model screen',bone,'#d3e4e5',screenArt,'present');
}

// The university's aerial cover shows brick ends, white gables and red
// pitched roofs. Only D's two bars receive this cap; the old C roof stays.
function redRoof(k){
  const e=10.417,r=12.093,x=13.75;
  for(const t of [-1,1]){
    const z=7.53*t,p=z-4.93,q=z+4.93;
    k.face([[-x,e,p],[-x,r,z],[x,r,z],[x,e,p]],clay,'paint','scene',[.88,1,1,.88]);
    k.face([[-x,r,z],[-x,e,q],[x,e,q],[x,r,z]],'#b25548','paint','scene',[1,.84,.84,1]);
    for(const s of [-1,1]){
      const a=[[x*s,e,p],[x*s,e,q],[x*s,r,z]];
      k.face(s<0?a:a.reverse(),bone);
      for(const i of [p,q])k.beam([x*s,e,i],[x*s,r,z],.108,'#813b35');
      k.box(0,e-.071,z+4.909*s,2*x,.172,.11,'#d5d0c6','stone');
    }
    k.box(0,r+.029,z,2*x+.129,.12,.19,'#a54139');
    if(!k.lite)for(let i=0;i<=34;i++)for(const zz of [p,q]){
      const v=-x+.27+(2*x-.54)*i/34;
      k.beam([v,e+.009,zz],[v,r+.009,z],.016,'#97443c');
    }
  }
}

// Artwork occupies a handful of the existing teaching atlas cells. These
// drawings are generic architectural studies, not campus plans or software UI.
function grille(g){
  g.scale(4,1);g.strokeStyle='#242c32';g.lineWidth=.86;
  g.beginPath();
  for(let i=-128;i<256;i+=10){
    g.moveTo(i,0);g.lineTo(i+90,128);g.moveTo(i,0);g.lineTo(i-90,128);
  }
  g.stroke();
}
function shape(g,c,points){
  g.beginPath();for(const [x,y] of points)g.lineTo(x,y);g.closePath();g.fillStyle=c;g.fill();
}
function studyDrawing(g,u,v,w,h,tone='#f5f2e4'){
  for(let j=0;j<3;j++){
    const a=w*(1-.17*j),b=h*(1-.19*j),y=v-j*h*.82;
    shape(g,'#4e7386',[[u-a,y],[u,y+b],[u,y+b-h*.68],[u-a,y-h*.68]]);
    shape(g,'#7cb1be',[[u+a,y],[u,y+b],[u,y+b-h*.68],[u+a,y-h*.68]]);
    shape(g,tone,[[u-a,y-h*.68],[u,y-b-h*.68],[u+a,y-h*.68],[u,y+b-h*.68]]);
    g.strokeStyle='#ddeaf0';g.lineWidth=Math.max(.5,w*.016);g.beginPath();
    for(const s of [-1,1])for(let i=1;i<6;i++){
      const x=u+a*i*s/6,yy=y+b*(1-i/6);
      g.moveTo(x,yy);g.lineTo(x,yy-h*.66);
    }
    g.stroke();
  }
}
function screenArt(g,variant=0){
  g.scale(512/224,1);
  g.fillStyle='#194979';g.fillRect(0,0,224,10);
  g.fillStyle='#cad6db';g.fillRect(0,10,224,18);g.fillRect(0,28,36,100);
  for(let i=0;i<14;i++){
    g.fillStyle=i%3?'#7895a5':'#397c8b';g.fillRect(4+15*i,14,9,8);
    g.fillRect(7,35+6*i,17+i%3*4,.94);
  }
  g.strokeStyle='#d2d9d8';g.lineWidth=.68;g.beginPath();
  for(let i=0;i<12;i++){g.moveTo(36+i*14,122);g.lineTo(87+i*11,78);g.moveTo(51,80+i*4);g.lineTo(224,80+i*4);}
  g.stroke();
  if(variant===2)elevation(g,132,103,136,18);
  else studyDrawing(g,132,97,57,19,variant===1?'#a4c292':'#f2c47f');
}
function elevation(g,u,v,w,h){
  for(let j=0;j<3;j++){
    const width=w*(1-.17*j),x=u-width*.5,y=v-(j+1)*h;
    g.fillStyle='#87b6bf';g.fillRect(x,y,width,h);
    g.fillStyle='#4c7589';
    for(let i=0;i<8;i++)g.fillRect(x+width*i/8+2,y+3,width/8-3,h-6);
    g.fillStyle='#dda354';g.fillRect(x-4,y-1,width+8,3);
  }
  g.fillStyle='#809d80';g.fillRect(u-w*.67,v,w*1.34,h*.32);
}
function poster(i,word){
  return g=>{
    g.scale(8,1);
    g.fillStyle=['#73959d','#cda278','#7b8992','#e4ac67'][i];g.fillRect(0,0,64,103);
    g.fillStyle=i%2?'#ead7b4':'#aac9cf';g.fillRect(0,65,64,38);
    g.strokeStyle='#e5edeb';g.lineWidth=.68;g.beginPath();
    for(let j=0;j<7;j++){g.moveTo(56-j*9,13);g.lineTo(56-j*9,100);g.moveTo(0,20+12*j);g.lineTo(64,20+12*j);}
    g.stroke();
    if(i===2)elevation(g,32,74,46,13);
    else studyDrawing(g,31,71-i*4,26,12+i,'#ffefce');
    g.fillStyle='#fafaf5';g.font='bold 11px Arial';g.fillText(word,32,115,54);
  };
}
function ring(g,x,y,r,c){
  const a=g.createRadialGradient(x,y,0,x,y,r);
  a.addColorStop(0,'#8dc3ff');a.addColorStop(.38,'#283465');a.addColorStop(.72,c);
  a.addColorStop(.81,'#b2eafd');a.addColorStop(.88,c);a.addColorStop(1,'#1a1c28');
  g.fillStyle=a;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
}
function frontFan(g){
  g.scale(8,1);ring(g,32,36,26,'#5364f1');ring(g,32,90,26,'#915ff2');
}
function caseFan(g){
  g.scale(4,1);g.fillStyle='#283349';g.fillRect(9,11,105,98);
  g.fillStyle='#303b52';for(let i=0;i<8;i++)g.fillRect(21+i*11,18,6,83);
  ring(g,55,48,35,'#44adff');g.fillStyle='#1d2839';g.fillRect(12,87,84,14);
  g.fillStyle='#53cad8';g.fillRect(16,89,74,2);
}
