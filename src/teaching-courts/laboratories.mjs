// Ground-level scenes, based on the public Faculty of Built Environment
// 360° tours of C002, C004 and C005 (see TEACHING-REFERENCES). These are
// connected reconstructions, not scans or an assertion of their room order.
import {sides,tau} from './bay-kit.mjs';
import {ceilingLamp,ceilingFan,fallen} from './fixtures.mjs';

const steel='#a1a59b', white='#f5f3e8',ice='#ebede9';
const mint='#badbc9', darkMint='#8eb7a6', dust='#9b998a';
const grey='#56605c',window='#badbd6',board='#e3e9df',floor=.126;
const name={C002:'BUILDING WORKSHOP',C004:'STRUCTURAL ANALYSIS',C005:'BUILDING SERVICES'};
const normal={E:'W',W:'E',N:'S',S:'N'};

// All three have a clear east–west aisle from the courtyard connector and
// their own open doorway on the long face. No collision proxy spans the room.
function local(k,sx,sz){
  const pos=([x,y,z])=>[x*sx,y,z*sz];
  const side=n=>'EW'.includes(n)?sx>0?n:normal[n]:'NS'.includes(n)?sz>0?n:normal[n]:n;
  return {
    lite:k.lite,rand:k.rand,
    box:(x,y,z,w,h,d,c,m,e,a=0)=>k.box(x*sx,y,z*sz,w,h,d,c,m,e,sx*sz*a),
    block:(x,z,w,d,a=0)=>k.block(x*sx,z*sz,w,d,sx*sz*a),
    sign:(n,x,y,z,...args)=>k.sign(side(n),x*sx,y,z*sz,...args),
    plane:(n,x,y,z,...args)=>k.plane(side(n),x*sx,y,z*sz,...args),
    ring:(x,y,z,...args)=>k.ring(x*sx,y,z*sz,...args),
    beam:(p,q,...args)=>k.beam(pos(p),pos(q),...args),
    face:(points,...args)=>k.face((sx!==sz?points.slice().reverse():points).map(pos),...args),
    contact:(x,z,...args)=>k.contact(x*sx,z*sz,...args),
    repeated:(id,make,x,y,z,yaw,s,ink)=>k.repeated(id,make,x*sx,y,z*sz,(sx<0?Math.PI:0)+sx*sz*(yaw||0),s,ink)
  };
}

function doublePane(k,start,end,z,top=2.831,bottom=1.373,n=6){
  const {box,plane}=k,x=(start+end)/2,w=end-start,h=top-bottom,y=bottom+h*.5;
  box(x,y,z,w,h,.036,window,'glass');
  for(let i=0;i<=n;i++)box(start+w*i/n,y,z,.047,h+.045,.055,grey);
  for(const dy of [bottom,(top+bottom)/2,top])box(x,dy,z,w,.046,.058,grey);
  box(x,bottom-.042,z,w+.071,.063,.213,'#dce5d6');
  // Cool seam under the lintel, brighter air along the sill.
  plane('N',x,top-.089,z-.032,w,.124,'#a6c9c6','glass');
}

function shell(k,room){
  const {box,plane,block,sign}=k;
  const workshop=room==='C002', ceramic=room==='C005';
  const floorKind=workshop?'cement':'tile';
  plane('U',7.84,floor,8.50,11.868,6.86,workshop?'#b7bab1':ceramic?'#efeee6':'#f5f1e8',floorKind);
  if(ceramic)for(let i=0;i<24;i++)for(let j=0;j<14;j++){
    if((i+j)%2===0)plane('U',2.16+i*.48,floor+.0015,5.32+j*.48,.477,.477,'#919699','tile');
  }
  // Court wall: clear 2.1 m entrance and a real clerestory or shutter.
  for(const [a,b] of [[1.89,6.79],[8.91,13.84]]){
    const x=(a+b)/2,w=b-a;
    block(x,5.099,w,.207);
    box(x,1.74,5.099,w,3.435,.19,mint,'stone');
    plane('N',x,1.77,4.996,w,3.338,white,'stone');
    box(x,.184,5.099,w,.131,.238,'#90897d');
    if(a===1.89){
      plane('N',x,2.31,4.977,w-.59,.378,'#405957','metal','scene',[.72,.66,1,1.41]);
      for(const j of [-1,0,1])box(x+1.09*j,2.317,4.958,.039,.40,.036,'#d1d6d2');
      box(x,2.584,4.887,w-.31,.076,.263,white);
    }
  }
  box(7.85,2.978,5.099,2.121,.957,.191,mint);
  plane('N',7.85,2.977,4.996,2.124,.95,white,'stone');
  for(const x of [6.816,8.884])box(x,1.296,5.099,.067,2.46,.275,'#575f56','metal');
  box(7.85,2.535,5.099,2.12,.089,.248,grey);
  sign('N',7.85,2.873,4.971,1.676,.447,room+' · '+name[room],'#fbf9ee','#2c504a',g=>{
    g.font='bold 71px Arial';g.fillText(room,256,46,362);
    g.font='bold 31px Arial';g.fillText(name[room],256,99,463);
  });
  sign('S',7.85,2.726,5.208,.647,.19,'KELUAR','#eef4e7','#338558');
  // A second unblocked opening in the short wall faces the covered link.
  for(const [a,b] of [[5.097,7.431],[9.222,11.978]]){
    const z=(a+b)*.5,d=b-a;
    box(1.919,1.76,z,.179,3.43,d,mint,'stone');
    plane('W',1.823,1.729,z,d,3.411,white,'stone');
    block(1.914,z,.206,d);box(1.916,.205,z,.222,.139,d,grey);
  }
  box(1.918,2.965,8.327,.179,.97,1.827,white,'stone');
  for(const z of [7.458,9.212]){
    box(1.918,1.32,z,.231,2.396,.047,grey,'metal');
    box(2.381,1.321,z,.89,2.387,.039,'#838d83');
    plane(z<8.2?'S':'N',2.381,1.639,z+(z<8.2?.027:-.027),.731,1.26,'#5e7978','metal');
    block(2.381,z,.887,.05);
  }
  // Outer wall with two banks of high, dark metal-framed windows.
  box(7.85,.703,11.889,11.982,1.346,.208,mint,'stone');
  box(7.85,3.11,11.889,11.982,.661,.208,mint,'stone');
  block(7.85,11.889,12.018,.231);
  for(const x of [2.27,7.862,13.421])box(x,2.08,11.889,.794,1.414,.201,mint,'stone');
  doublePane(k,2.655,7.483,11.856);
  doublePane(k,8.241,13.039,11.856);
  box(7.86,2.944,12.208,11.999,.1,.621,white,'stone');
  box(7.86,1.317,12.077,11.996,.082,.301,'#d8d2c2');
  box(13.754,1.766,8.508,.229,3.496,6.991,'#ecd3c2','brick');
  plane('W',13.633,1.752,8.499,6.914,3.473,mint,'stone');
  block(13.754,8.508,.237,6.991);
  // Overhead beams, grouped lamps, surface-mounted conduit and wall wear.
  for(const x of [2.098,6.63,9.965,13.238]){
    box(x,3.284,8.56,.213,.401,6.779,'#cedfd3');
    box(x,1.681,11.781,.22,3.284,.212,'#c1ded1');
  }
  box(7.85,2.989,11.701,11.537,.033,.041,darkMint);
  box(7.85,3.019,5.271,11.813,.034,.037,'#d6e1d7');
  for(const z of [6.771,10.39])for(const x of [3.859,7.96,11.588])ceilingLamp(k,x,3.351,z,1.289,.539);
  if(workshop)for(const x of [5.387,10.832])ceilingFan(k,x,3.369,8.293,.648);
  else for(const x of [4.371,11.378]){
    box(x,2.988,11.461,1.403,.307,.417,'#f0eae0');
    plane('N',x,2.925,11.243,1.224,.112,'#3e514d');
    box(x,2.956,11.233,1.229,.023,.051,'#e1e0d3');
  }
  for(const x of [4.361,11.591])k.contact(x,11.696,6.691,.835,.133);
  for(const z of [6.126,10.299])k.contact(13.451,z,1.037,4.043,.133);
  for(const x of [5.11,11.39])fallen(k,x,.141,5.924,1.352,7);
}

function boardPanel(k,x,y,z,w,h,a='S'){
  const side=a==='S'?1:-1;
  k.box(x,y,z,w,h,.055,'#7d867e');
  k.plane(a,x,y,z+side*.032,w-.059,h-.072,board);
  k.box(x,y-h/2,z+side*.064,w,.04,.143,'#999f95');
  k.box(x+.17,y-h/2+.03,z+side*.108,.178,.023,.023,'#315680');
}

function rack(k,x,z){
  const {box,beam,block,contact}=k;
  const shelf='#d1c8ac';
  for(const u of sides)for(const v of sides)box(x+u*.638,1.49,z+v*.519,.049,2.76,.045,shelf,'metal');
  for(let i=0;i<5;i++)box(x,.372+i*.548,z,1.287,.062,1.064,shelf,'metal');
  for(const side of sides)for(let i=0;i<4;i++){
    const sx=x+side*.638,b=.376+.548*i,j=i%2===0?1:-1;
    beam([sx,b,z+.49*j],[sx,b+.547,z-.49*j],.036,'#beaf94','metal');
  }
  block(x,z,1.302,1.066);contact(x,z,2.691,1.875,.133);
  for(let i=0;i<8;i++)box(x-.286+(i%3)*.296,.443+Math.floor(i/3)*.09,z+(i%2)*.012,.241,.077,.816,'#8c705f');
  for(let i=0;i<3;i++){
    k.ring(x+.347-i*.369,1.671,z,.113,.307,['#9e7562','#d7b364','#e6e1d0'][i],'paint',9,.149);
    box(x-.159,.995+i*.081,z,.749,.077,.693,i%2?'#7c7770':'#9a9381');
    box(x-.432,.446+i*.062,z-.402,.272,.062,.118,'#78726b');
  }
  for(let i=0;i<4;i++)box(x+(i-1.5)*.273,2.229,z,.254,.346,.675,i%2?'#827d74':'#8b8e7d');
  box(x+.025,2.73,z,.78,.241,.626,'#64675f');
}

function wheelbarrow(k,x,z){
  // A basin reconstructed from eight trapezoids, axle, supports and one rim.
  const tire='#383833',metal='#929789';
  const quad=(u,v,y)=>[x+.44*u,y,z+.269*v];
  const lip=(u,v)=>[x+.511*u,.754,z+.343*v];
  const low=(u,v)=>quad(u*.732,v*.812,.43);
  for(const s of sides){
    const q=[lip(s,-1),lip(s,1),low(s,1),low(s,-1)],r=[lip(-1,s),lip(1,s),low(1,s),low(-1,s)];
    for(const p of [q,r]){k.face(p,metal);k.face(p.reverse(),'#79796e');}
    k.beam(lip(-1,s),lip(1,s),.024,metal,'metal');
    k.beam([x-.904,.612,z+.168*s],[x+.563,.327,z+.135*s],.033,'#72786d','metal');
    k.beam([x-.333,.533,z+.167*s],[x-.274,.136,z+.211*s],.026,metal,'metal');
    k.beam([x-.274,.136,z+.211*s],[x+.026,.451,z+.169*s],.026,metal,'metal');
  }
  k.plane('U',x,.441,z,.651,.44,dust);
  const pt=(i,r,d)=>[x+.562+Math.cos(i*tau/14)*r,.312+Math.sin(i*tau/14)*r,z+d];
  for(let i=0;i<14;i++){
    for(const v of sides){
      const f=[pt(i,.18,v*.045),pt(i+1,.18,v*.045),pt(i+1,.098,v*.045),pt(i,.098,v*.045)];
      k.face(v>0?f:f.reverse(),tire);
      k.face([pt(i,.098,v*.043),pt(i+1,.098,v*.043),[x+.562,.312,z+v*.043]],steel,'leaf');
    }
    k.face([pt(i,.178,-.045),pt(i+1,.178,-.045),pt(i+1,.178,.045),pt(i,.178,.045)],tire);
  }
  k.contact(x,z,2.049,1.206,.133);k.block(x-.073,z,1.683,.686);
}

function buildingWorkshop(k){
  const {box,plane,sign,beam,block,ring}=k;
  for(const x of [8.427,10.126])rack(k,x,10.818);
  // A low timber pallet & stacked sample bags near the racking.
  for(const x of [8.014,8.324,8.634])box(x,.214,9.843,.128,.153,.79,'#907345');
  for(let i=0;i<4;i++)box(8.325,.305,9.556+i*.189,.89,.045,.176,'#ba9663');
  box(8.287,.398,9.822,.648,.143,.449,'#bfb090','paint','scene',-.148);
  box(8.287,.481,9.822,.193,.021,.384,'#567561','paint','scene',-.148);
  block(8.317,9.852,.911,.825);
  // Stacked salvage samples of brick / concrete / timber in three low bays.
  for(let i=0;i<4;i++)box(12.801,.455,7.199+i*1.034,1.635,.641,.124,'#afa896','stone');
  box(12.033,.248,8.764,.138,.282,3.296,'#b1a895','stone');
  block(12.806,8.729,1.68,3.35);
  for(let i=0;i<5;i++)for(let j=0;j<3;j++){
    const v=(i*17+j*5)%7;
    box(12.346+(i%3)*.288,.181+j*.117,7.451+Math.floor(i/3)*.28,.245,.109,.227,['#8f5641','#a65943','#aa7e64'][v%3]);
  }
  for(let i=0;i<6;i++)beam([12.179,.189,8.518+i*.108],[13.438,.965,8.502+i*.108],.063,i%2?'#aa865f':'#a07752','paint','scene',.089);
  box(12.823,.428,9.83,1.39,.611,.782,'#7d7973','stone');
  box(12.331,.469,10.975,1.703,.676,1.062,'#9c988e','stone');
  block(12.331,10.99,1.731,1.064);
  wheelbarrow(k,11.826,6.288);
  boardPanel(k,11.642,1.826,5.232,2.923,1.164);
  for(const x of [3.408,4.984]){
    box(x,1.421,5.266,1.429,1.179,.077,'#8c8273','stone');
    for(const s of sides)box(x+s*.678,1.059,5.31,.069,1.923,.081,'#8f6d4d');
  }
  sign('S',4.194,2.569,5.256,1.181,.308,'UTAMAKAN KESELAMATAN','#f4f7df','#28734e',g=>{
    g.font='bold 39px Arial';g.fillText('SAFETY        FIRST',256,40,484);
    g.fillRect(235,30,54,15);g.fillRect(254,11,16,52);
    g.font='bold 29px Arial';g.fillText('UTAMAKAN KESELAMATAN',256,92,479);
  });
  for(let i=0;i<3;i++){
    const x=2.63+i*.615;
    ring(x,.363,5.794,.229,.454,'#3e403e','paint',12,.279);
    ring(x,.582,5.794,.285,.049,'#2f3533','paint',12);
    box(x,.624,5.794,.218,.039,.077,'#292c2e');
  }
  block(3.245,5.803,1.847,.63);
  // Glazing-side sink and a small worktop with a tap and exposed downpipe.
  box(4.059,1.035,11.241,1.96,.122,.764,'#a5aaa3','metal');
  box(4.057,.875,11.279,.706,.201,.499,'#929b91','metal');
  plane('U',4.072,1.098,11.241,.621,.391,'#66766e');
  for(const x of [3.266,4.879])for(const z of [10.964,11.555])box(x,.594,z,.037,.883,.033,steel,'metal');
  box(4.04,.552,11.311,.056,.784,.06,'#d5dcd2');
  box(3.88,1.242,11.538,.043,.346,.047,steel,'metal');
  box(3.88,1.412,11.451,.043,.047,.207,steel,'metal');
  block(4.062,11.243,1.997,.774);
  for(const x of [5.498,5.922,6.319])ring(x,.333,11.187,.15,.421,x<5.78?'#d7bc55':'#d5dbcf','paint',10,.19);
  block(5.9,11.187,1.226,.425);
}

function stool(k,x,z) {
  k.repeated('Circular timber lab stool',({box,ring,beam})=>{
    ring(0,.583,0,.176,.046,'#c4975b','paint',12);
    ring(0,.305,0,.036,.518,'#2f3033','paint',6);
    for(let i=0;i<4;i++){
      const angle=i*tau/4,dx=Math.cos(angle),dz=Math.sin(angle);
      beam([0,.179,0],[.21*dx,.016,.21*dz],.027,'#333333');
      box(.21*dx,.018,.21*dz,.044,.044,.044,'#2d3030');
    }
    for(let i=0;i<8;i++){
      const p=a=>[Math.cos(a)*.143,.169,Math.sin(a)*.143];
      const a=i*tau/8,b=(i+1)*tau/8;
      // Flat open hoop in a black steel frame.
      const P=p(a),Q=p(b);
      beam(P,Q,.011,'#292e2f');
    }
  },x,.126,z);
}

function sampleBench(k,x,z,kind){
  k.box(x,1.038,z,2.515,.079,.979,'#e4dccd','wood');
  k.box(x,.424,z,2.321,.052,.875,'#c69e71');
  for(const u of sides)for(const v of sides)k.box(x+u*1.155,.571,z+v*.418,.054,.861,.064,'#33373a');
  for(const s of sides)stool(k,x+s*.712,z-.666);
  k.contact(x,z,3.911,2.574,.133);
  k.block(x,z-.169,2.561,1.511);
  if(kind==='truss'){
    // Small civil engineering demonstrator with a triangular web.
    k.box(x,1.139,z,1.943,.107,.391,steel,'metal');
    for(const s of sides)k.box(x+s*.931,1.59,z,.052,.953,.064,steel,'metal');
    for(const y of [1.328,1.834])k.box(x,y,z,1.897,.036,.048,'#b26043');
    for(let j=0;j<5;j++)k.beam([x-.913+j*.365,j%2===0?1.328:1.834,z],[x-.913+(j+1)*.365,j%2===0?1.834:1.328,z],.025,'#e2ded4','metal');
    k.box(x,2.059,z,1.955,.061,.057,steel,'metal');
  }else if(kind==='span'){
    k.box(x,1.148,z,1.734,.125,.376,steel,'metal');
    for(const dx of [-.76,.026,.781])k.box(x+dx,1.529,z,.055,.761,.053,steel,'metal');
    k.box(x,1.882,z,1.688,.043,.041,'#a44e4b');
    for(let j=0;j<11;j++){
      const a=j/11,p=t=>[x-.74+t*1.517,1.712-1.076*t*(1-t),z];
      k.beam(p(a),p(a+1/11),.013,'#6f7775','metal');
      k.box(x-.739+1.517*a,(1.887+p(a)[1])*.5,z,.012,1.883-p(a)[1],.012,'#647172');
    }
  }else if(kind==='model'){
    // Neutral, non-operating teaching display in the services room.
    k.box(x,1.461,z,1.263,.777,.17,'#7d817d','metal');
    k.plane('N',x,1.464,z-.092,1.18,.681,'#9ba8a4');
    k.plane('N',x-.291,1.62,z-.101,.393,.227,'#e4ddc5');
    for(let j=0;j<3;j++)k.box(x-.362+j*.14,1.345,z-.144,.091,.084,.107,ice);
    for(const sx of [.109,.397])k.box(x+sx,1.286,z-.156,.211,.282,.158,'#637373','metal');
    for(const sx of [.103,.404])k.box(x+sx,1.671,z-.113,.137,.139,.091,'#af413b');
  }else if(kind==='frame'){
    for(let i=0;i<3;i++){
      const z1=z+(i-1)*.224;
      for(const s of sides)k.box(x+.514*s,1.515,z1,.047,.827,.043,steel,'metal');
      k.box(x,1.918,z1,1.072,.032,.046,steel,'metal');
    }
    k.box(x,1.161,z,1.134,.184,.58,grey,'metal');
  }
}

function classroom(k,service){
  // Both rooms have pale walls and black steel benches; the checkerboard
  // floor is confined to the services lab, not a campus-wide texture.
  const {box,plane,block}=k;
  for(const [x,z,kind] of [[4.879,10.597,service?'model':'span'],[10.817,10.597,service?'frame':'truss'],[11.581,6.553,null],[4.646,6.41,null]])sampleBench(k,x,z,kind);
  boardPanel(k,4.729,1.861,5.264,2.762,1.204);
  boardPanel(k,11.316,1.868,5.264,2.984,1.209);
  for(const z of [6.352,10.697]){
    box(13.24,1.244,z,.763,2.212,1.342,'#b5b2a3');
    plane('W',12.849,1.467,z,.53,.918,'#706f63');
    for(const side of sides){
      const zz=z+side*.308;
      plane('W',12.851,1.466,zz,.56,1.655,'#44514c','metal','scene',[.42,.49,1.56,1.18]);
      box(12.837,1.337,z+side*.041,.026,.175,.021,'#dbdace','metal');
    }
    for(const y of [.951,1.424,1.961])box(12.83,y,z,.024,.019,1.161,'#919789');
    block(13.24,z,.764,1.342);
  }
  if(service){
    k.beam([7.812,3.385,8.477],[7.812,2.968,8.477],.031,'#aaa9a6');
    box(7.812,2.966,8.477,.343,.143,.262,'#c9cbc1');
    plane('N',7.944,2.974,8.34,.057,.053,'#65726e');
  }
}

export function installLabs(k){
  for(const [room,sx,sz]of [['C002',1,-1],['C004',-1,1],['C005',1,1]]){
    const unit=local(k,sx,sz);
    shell(unit,room);
    if(room==='C002')buildingWorkshop(unit);
    else classroom(unit,room==='C005');
  }
}

