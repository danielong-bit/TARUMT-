// TAR UMT, KL · 14 March 2017 and 13 April 2023. See docs/DK6-V7.md.
// The campus diagram is compressed. This is a playable interpretation of
// the photographed room, not an as-built plan or an exit/evacuation guide.
import {sides} from './bay-kit.mjs';
import {fixedChair} from './lecture-bank.mjs';
import {fitDk6} from './dk6-fitout.mjs';

const floor=.124,first=-.92,pitch=.654,rise=.128,half=2.196,wall=.17;
const rows=['#ca3f49','#ff953b','#f5dd35','#19aa84','#516cb3','#9185ad'];
const mid=(a,b)=>(a+b)*.5;

function envelope(k,{hw,hd,h,u,brick,blue},ix,iz){
  // Retain the outside dimensions, facade, entry centre, canopy and original
  // guard positions. Replace the closed collision box, not just its image.
  const jamb=.94,top=2.64;
  for(const s of sides){
    k.solid(s*(hw-wall*.5),h*.5,0,wall,h,hd*2,brick,'brick');
    k.box(s*(hw+.009),.286,0,.035,.49,hd*2+.079,blue);
  }
  function span(a,b,s){
    k.solid(mid(a,b),h*.5,s*(hd-wall*.5),b-a,h,wall,brick,'brick');
    k.box(mid(a,b),.286,s*(hd+.014),b-a,.49,.051,blue);
  }
  span(-ix,ix,-1);
  span(-ix,u-jamb,1);span(u+jamb,ix,1);
  k.box(u,mid(h,top),hd-wall*.5,jamb*2,h-top,wall,brick,'brick');
  // Fold the glazed leaves out beside the opening, inside the existing rails.
  const frame='#626e78';
  k.box(u,top-.048,hd-wall*.5,jamb*2,.096,.254,frame);
  for(const s of sides){
    const x=u+s*(jamb-.031),z=hd+.416;
    k.box(x,1.369,hd-wall*.5,.062,2.488,.251,frame);
    k.box(x,1.349,z,.038,2.374,.818,'#474044','glass');
    for(const t of sides){
      k.box(x,1.349,z+t*.427,.064,2.405,.041,frame);
      k.box(x,1.349+t*1.185,z,.064,.047,.879,frame);
    }
    k.box(x,1.422,z,.043,.201,.811,'#857978','glass');
    k.box(x-s*.072,1.267,z+.314,.034,.582,.039,'#c3c5be','metal');
    for(const t of sides)k.box(x-s*.043,1.267+t*.268,z+.314,.062,.024,.034,frame);
  }
  k.sign('N',u,2.764,iz-.058,.75,.192,'KELUAR','#eaf7eb','#368578');
}

function rake(k,api,{u,hd},ix,iz){
  const [ox,oz]=k.origin;
  function foot(id,x,z,w,d,y){
    api.support({id:'dk6-'+id,x:ox+x,z:oz+z,w,d,y,priority:24+y,gradeAnchor:k.origin});
  }
  const end=hd+.8645,begin=hd-.0465;
  k.box(u,.073,mid(iz,begin),1.88,.115,begin-iz,'#aaa79b','stone');
  foot('sill',u,mid(iz,end),1.84,end-iz,.1305);

  // One interval per walking surface. The paired treads on each side
  // reach the exact seated floor level, then join a level rear crossover.
  function deck(a,b,z,d,y,id){
    const x=mid(a,b),bottom=.013;
    k.box(x,mid(bottom,y),z,b-a,y-bottom,d,'#bcb8ae','stone');
    k.plane('U',x,y+.001,z,b-a,d,'#dedad2','tile');
    if(id)foot(id,x,z,b-a,d,y);
  }
  const start=first+.5*pitch,back=start+(rows.length-1)*pitch;
  deck(-ix,start,0,iz*2,floor,'front');
  deck(back,ix,0,iz*2,floor+2*(rows.length-1)*rise,'landing');
  for(const s of sides){
    const z=s*mid(half,iz),d=iz-half,aisle=s<0?'north':'south';
    for(let i=0;i<2*(rows.length-1);i++){
      const a=start+i*pitch/2,y=floor+(i+1)*rise;
      deck(a,a+.5*pitch,z,d,y,aisle+'-'+(i+1));
      k.plane('U',a+.023,y+.003,z,.033,d-.017,'#555962','metal');
      k.plane('W',a-.002,y-.015,z,d-.017,.028,'#808083','metal');
    }
  }
  const front=first-pitch*.5;
  k.block(mid(front,back),0,back-front,2*half);
  // DK 2 and DK 6 use one molded seat prototype, but face opposite ways.
  const turned={lite:k.lite,repeated:(key,make,x,y,z,yaw=0,s=1,ink=null)=>
    k.repeated(key,make,x,y,z,Math.PI+yaw,s,ink)};
  rows.forEach((hue,i)=>{
    const x=first+i*pitch,y=floor+2*i*rise;
    if(i)deck(x-.5*pitch,x+.5*pitch,0,2*half,y);
    k.contact(x,0,.605,2*half-.014,y+.005);
    k.box(x,y+.373,0,.077,.06,2*half-.19,'#282a32');
    for(let j=0;j<8;j++){
      const z=(j-3.5)*.544,open=(j+2*i)%5===1||i===1&&j===4;
      fixedChair(turned,x,y,z,i===1&&(j===3||j===4)?rows[0]:hue,open);
      if(i===1&&j===4){
        k.box(x-.146,y+.729,z-.07,.193,.009,.146,'#ede4ca','paint','after',-.09);
        k.box(x-.129,y+.739,z-.066,.103,.009,.012,'#284477','paint','after',.28);
      }
    }
  });
}

export function installDk6(k,api,shell){
  const ix=shell.hw-wall,iz=shell.hd-wall,[x,z]=k.origin;
  envelope(k,shell,ix,iz);
  rake(k,api,shell,ix,iz);
  fitDk6(k,ix,iz,shell.u,floor);
  return {id:'teaching-dk6',displayName:'DK 6 · 2023 interpretation',status:'photo-interior',
    referencePeriod:'2017 and 2023 teaching photographs; compressed geometry, route inferred',
    bounds:[x-ix,z-iz,x+ix,z+iz]};
}
