// Diagram centroids from the filled rectangles on the 1900 px map. The
// public panorama shows DK 2's brick exterior. The teaching-room panorama
// is not numbered, so its accessible interior is explicitly representative.
import {sides} from './bay-kit.mjs';
import {chair,ceilingLamp,grove,fallen,vine} from './fixtures.mjs';
import {installLectureBank} from './lecture-bank.mjs';
import {installDk6} from './dk6.mjs';

const blue='#273659',indigo='#172850',edge='#425877',light='#e9e4d5';
const sky='#99c9d0',sash='#4f5f61',brick='#f2dfd2',dark='#41484b';
const colors=['#b63e3a','#e4af23','#246ecb','#3a9e61','#ca602d','#75527d'];

export const lectureMap=[
 [1,254.41,583.82],[4,300.44,583.82],
 [2,254.41,547.56],[3,300.44,547.56],
 [5,254.41,481.52],[8,300.44,481.52],
 [6,254.41,445.25],[7,300.44,445.25]
];

function lectureShell(k,x,z,id,open=false,graded=false){
  const {solid,plane,box,sign}=k;
  const h=id>=5?4.871:4.709;
  const hw=3.916,hd=id===3?3.059:id===1||id===4?2.393:3.795;
  const entrySide=id===1||id===4?-1:1;
  const near=entrySide>0?'S':'N';
  if(!open){
    solid(x,h/2,z,hw*2,h,hd*2,brick,'brick');
    box(x,.286,z,hw*2+.053,.49,hd*2+.079,blue);
  }
  // Deep blue blade pier, dark high louvers and light catch under the eaves.
  for(const sx of sides){
    const side=sx>0?'E':'W',ex=x+sx*(hw+.014);
    box(ex,2.492,z+entrySide*(hd-.63),.168,5.012,.721,indigo);
    for(const j of [-1,1]){
      const p=z+j*(hd-.997)*.47;
      plane(side,ex+sx*.003,3.435,p,hd-.978,.756,'#3e5352','paint','scene',[.54,.55,1.42,1.26]);
      for(const i of [0,.273])box(ex+sx*.043,3.252+i,p,.06,.036,hd-.947,sash);
      box(ex+sx*.067,3.881,p,.272,.086,hd-.734,edge);
    }
  }
  for(const signZ of sides){
    const face=signZ>0?'S':'N',zz=z+signZ*hd;
    for(const side of [-1,0,1]){
      const dx=x+side*2.226;
      plane(face,dx,3.451,zz+signZ*.011,1.861,.625,'#3e5752','paint','scene',[.51,.55,1.22,1.04]);
      box(dx,3.465,zz+signZ*.037,.052,.652,.042,'#959c95');
      box(dx,3.841,zz+signZ*.128,2.044,.069,.342,blue);
    }
  }
  box(x,h+.027,z,2*hw+.61,.427,hd*2+.668,blue);
  box(x,h+.292,z,2*hw+.708,.099,hd*2+.752,edge);
  box(x,h+.395,z,2*hw+.146,.109,hd*2+.089,'#625d57');
  const u=x+(id%2===1?1.971:-1.971),v=z+entrySide*hd;
  if(!open){
    box(u,1.336,v+entrySide*.036,1.947,2.613,.092,blue);
    for(const sx of sides){
      const dx=u+sx*.426;
      plane(near,dx,1.341,v+entrySide*.091,.832,2.369,'#68756f');
      plane(near,dx,1.732,v+entrySide*.101,.69,.81,'#33474b');
      box(u+sx*.094,1.176,v+entrySide*.129,.046,.331,.047,'#bcbdbc');
    }
  }
  box(u,2.85,v+entrySide*.325,2.676,.15,.891,edge);
  box(u,2.914,v+entrySide*.374,2.763,.058,1.043,light);
  sign(near,x+(id%2===1?-1.832:1.832),1.967,v+entrySide*.03,1.687,.565,'DK '+id,'#f9f5ef','#243255');
  // The DK 3 sill uses the shared court datum, .095 above this footway.
  // Seat its underside below the paving and stop short of the walking lane.
  if(graded&&id===3)box(u,-.024,v+.221,2.215,.117,.535,'#aaa79b','stone');
  else box(u,.072,v+entrySide*.409,2.215,.117,.911,'#aaa79b','stone');
  if(id!==3&&id!==1&&id!==4){
    for(const sx of sides){
      box(u+sx*1.048,.398,v+entrySide*.529,.041,.686,.07,light);
      box(u+sx*1.048,.764,v+entrySide*.438,.041,.048,.805,light);
      k.block(u+sx*1.048,v+entrySide*.438,.051,.807);
    }
  }
  if(open)return {hw,hd,h,u,brick,blue};
  if(id===3||id===7)vine(k,x-hw-.089,h-.08,z-.245,2.8,'W');
  if(id===5||id===8){
    for(let i=-1;i<=1;i++)grove(k,x+i*.68,.052,z-hd-.29,.569);
  }
}

function vestibule(k){
  const {box,block,solid,sign,plane}=k;
  const h=5.438;
  box(0,.057,0,9.28,.128,7.604,'#aaa096','stone');
  plane('U',0,.124,0,9.138,7.536,light,'tile');
  for(const s of sides){
    const side=s>0?'E':'W',inside=s>0?'W':'E';
    solid(s*4.578,h*.5,0,.227,h,7.632,brick,'brick');
    plane(inside,s*4.455,h*.5,0,7.335,h-.201,sky);
    box(4.728*s,2.688,-2.917,.261,5.411,.821,indigo);
    box(4.713*s,.303,0,.075,.465,7.609,blue);
    for(const z of [-1.991,0,1.991]){
      plane(side,s*4.715,3.885,z,1.714,.692,'#435956','paint','scene',[.47,.49,1.25,1.18]);
      box(s*4.828,4.309,z,.366,.115,1.956,indigo);
      box(s*4.743,3.878,z,.039,.661,.063,light);
    }
  }
  for(const s of sides){
    const near=s>0?'S':'N',inner=s>0?'N':'S';
    const z=3.709*s;
    for(const [x,w]of [[-1.427,6.313],[3.936,1.267]]){
      solid(x,h*.5,z,w,h,.243,brick,'brick');
      plane(inner,x,2.675,z-s*.131,w,5.161,sky);
      box(x,.291,z+s*.142,w,.48,.067,blue);
    }
    box(2.522,4.014,z,1.601,2.864,.243,brick,'brick');
    plane(inner,2.522,4.043,z-s*.134,1.601,2.789,sky);
    for(const x of [1.744,3.299])box(x,1.366,z,.067,2.535,.272,indigo);
    box(2.523,2.614,z,1.603,.106,.301,edge);
    box(2.52,2.939,z+s*.273,2.776,.131,.907,edge);
    box(2.52,3.026,z+s*.343,2.849,.056,1.023,light);
    box(2.52,.069,z+s*.229,2.087,.123,.72,'#aaa391','stone');
    sign(inner,2.524,2.787,z-s*.147,.871,.212,'KELUAR','#eaf7eb','#368578');
    sign(near,1.099,1.969,z+s*.133,1.067,.481,'DK 2','#f1f4f7','#1d2950');
    // Small ribbon windows above the high brick plane and a corner fin.
    for(const x of [-3.439,-1.23,.972,3.173]){
      plane(near,x,3.891,z+s*.138,1.793,.691,'#41575b','paint','scene',[.52,.53,1.38,1.06]);
      box(x,4.308,z+s*.244,2.08,.095,.329,indigo);
      box(x,3.899,z+s*.154,.067,.705,.032,light);
    }
    box(-3.912,2.631,z+s*.197,.653,5.467,.172,indigo);
    if(s<0)for(const a of sides){
      box(2.521+a*.978,.465,z+s*.772,.051,.821,.051,light);
      k.beam([2.521+a*.978,.997,z+s*.162],[2.521+a*.978,.867,z+s*.974],.045,light);
      block(2.521+a*.978,z+s*.557,.053,.863);
    }
  }
  box(0,5.367,0,9.841,.429,8.294,blue);
  box(0,5.626,0,9.911,.121,8.365,edge);
  box(0,5.747,0,9.574,.125,8.11,'#6e6c64','metal');
  box(0,5.101,0,9.21,.116,7.418,'#c8c6be');
}

function lectureRoom(k,api) {
  const {box,plane}=k;
  // Faculty illustration: reseda-blue walls interrupted by right-angle
  // cobalt motifs, ribbed pale dado and the grey-white ceiling checker.
  for(const s of sides){
    const n=s>0?'N':'S',z=s*3.557;
    for(const end of sides)box(end*4.418,2.627,z,.129,4.974,.112,'#86b8bc');
    for(const x of [-3.746,-2.042,-.355,1.028]){
      const y=x<0?3.759:3.117,dy=5-y;
      plane(n,x,y+dy*.5,z,.142,dy,'#3178aa');
      plane(n,x+(x>0?-.409:.572),y,z-s*.004,x>0?.969:1.278,.149,'#246395');
    }
    plane(n,-1.347,1.064,z,6.096,1.9,'#c6cfca','tile');
    plane(n,3.896,1.056,z,.988,1.89,'#cfd1c9','tile');
    for(let j=0;j<13;j++)plane(n,-1.326,.208+j*.14,z-s*.013,6.011,.018,'#a1b7ae');
    box(-1.359,3.106,s*3.419,1.638,.346,.255,'#e9eae1');
    plane(n,-1.364,3.012,s*3.284,1.399,.081,'#394944');
    box(-.202,3.172,s*3.505,.099,.394,.097,'#333b40');
    const x=s*4.438;
    plane(s>0?'W':'E',x,1.031,0,7.086,1.841,'#cad6cf','tile');
    for(const j of [-2,0,2]){
      const dz=j*1.407;
      plane(s>0?'W':'E',x,4.318,dz,.162,1.39,'#276599');
      plane(s>0?'W':'E',x-s*.007,3.644,dz+(j<0?.342:-.342),.841,.149,'#2669a2');
    }
  }
  // Keep the original 2-D preview when there is no walk-height controller.
  if(api)installLectureBank(k,api,colors);
  else for(const side of sides){
    const cz=side*1.933;
    for(let row=0;row<6;row++){
      const x=1.099-.907*row;
      const y=.135+row*.095;
      box(x,(y+.119)*.5,cz,.909,y-.114,2.269,'#ccbfa8','tile');
      box(x,y+.096,cz,.07,.191,2.206,'#383e40');
      for(let j=0;j<4;j++){
        const index=(j+5*row+(side>0?2:1)+(row%3===0?3:1))%6;
        chair(k,x,y,side*(1.091+.552*j),0,'lecture',colors[index]);
      }
    }
    k.contact(-1.22,cz,6.809,3.448,.128);
    k.block(-1.224,cz,5.525,2.265);
  }
  for(let col=0;col<14;col++)for(let row=0;row<12;row++){
    const tone=col<6&&row%4<2||col>7&&row>1&&row<10?'#555e63':'#adb6b7';
    plane('D',(col-6.5)*.635,5.021,(row-5.5)*.594,.621,.581,tone);
  }
  for(const x of [-3.245,-1.165,1.121,3.399])for(const z of [-2.276,0,2.276])ceilingLamp(k,x,4.965,z,1.056,.463);
  // Unlit roll-down screen, mobile boards on opposite sides and lecturer's desk.
  box(4.356,3.341,0,.062,2.099,3.655,'#444542');
  plane('W',4.311,3.336,0,3.533,1.973,'#e2ebe8','paint','scene',[.83,.91,1.11,1.04]);
  box(4.323,4.438,0,.174,.094,3.847,light);
  for(const s of sides){
    box(4.104,1.383,s*2.007,.086,1.164,2.674,'#8e9997');
    plane('W',4.053,1.386,s*2.007,2.571,1.081,'#dce6e0');
    for(const ds of sides){
      const z=s*2.007+1.184*ds;
      box(4.104,.49,z,.038,.726,.042,'#68736f');
      box(4.104,.189,z,.452,.057,.065,'#666d69');
    }
    k.block(4.104,s*2.007,.459,2.67);
  }
  box(3.736,.963,-.232,.557,.067,1.66,'#cbbea8');
  for(const z of [-.929,.458])box(3.741,.536,z,.5,.832,.069,'#787e7a');
  box(3.748,.728,.795,.612,1.199,.673,'#a47e56','wood');
  box(3.763,1.389,.798,.654,.139,.69,'#616b69');
  k.block(3.815,.031,.799,2.229);
  // Someone left a notebook on the writing ledge before the second timeline.
  if(!api)box(.334,1.013,.938,.224,.029,.179,'#dbd3b8','paint','after',-.19);
  fallen(k,2.687,.147,2.567,1.688,14);
  vine(k,1.706,4.501,3.445,2.64,'N');
}

export function installLectureQuadrangle(kit,map,api=null){
  const zones=[];
  for(const [group,first,last]of [['DK 1–4',1,4],['DK 5–8',5,8]]){
    const origin=map(277.44,first===1?565.69:463.38);
    const k=kit.district(group+' · lecture court',origin,7490+first);
    for(const [id,u,v]of lectureMap){
      if(id===2||id<first||id>last)continue;
      const [x,z]=map(u,v);
      if(id===6 && api?.dk6){
        const hall=kit.district('DK 6 · 2023 interpretation',[x,z],27164);
        zones.push(installDk6(hall,api,lectureShell(hall,0,0,6,true)));
        hall.finish();
      }else lectureShell(k,x-origin[0],z-origin[1],id,false,!!api);
    }
    k.finish();
  }
  // Offset the centre of the playable room slightly north, leaving the
  // lateral Gate 3 footway clear of the ground opening on its south side.
  const [x,z]=map(254.41,547.56),interior=kit.district('DK 2 · representative lecture room',[x,z-.855],91131);
  vestibule(interior);lectureRoom(interior,api);
  interior.finish();
  return zones;
}

