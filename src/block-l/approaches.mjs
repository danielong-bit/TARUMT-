import {campusSiteHeight} from '../campus-height.mjs';
import {riseWest,riseYard,top} from './placement.mjs';
import {H} from './kit.mjs';

const cream=0xe3dcca, dark=0x777368, pole=0x858578;
// Two separate changes of level identifiable in west/south Street View.
// The DEM sets the feet. Tread spacing and the sheltered landing are fitted.
export function approaches(k){
  const {a,box,bar,solid,support,horizontal,counts}=k;
  const low=a.highRelief?campusSiteHeight('yum-c-landing')-top:0;
  const yard=a.highRelief?campusSiteHeight('yum-yard-landing')-top:0;
  k.set('shell');
  // A slab also walls off the cut underneath it. All walking surfaces are
  // unambiguously assigned to the upper datum by the shared support writer.
  function flat(id,x0,x1,z0,z1,y,c=0xf6f2e8){
    box((x0+x1)/2,y-.109,(z0+z1)/2,x1-x0,.21,z1-z0,0xb6b3a6,'coat');
    horizontal(x0,x1,z0,z1,y,c);support(id,x0,x1,z0,z1,y);
  }
  flat('yum-c-tile',-68.02,-65.76,2.06,6.95,low);
  flat('yum-c-foot',-68.02,-64.90,6.95,9.27,low);
  // C is deliberately reached by turning at the crossing rather than by
  // continuing straight towards the northern loading bay.
  for(const [x,z]of [[-67.97,2.11],[-65.85,2.11],[-67.97,5.84],[-65.85,5.84],[-67.97,9.22],[-65.06,9.22],[-65.06,7.0]]){
    box(x,low+1.4,z,.087,2.8,.087,cream,'metal');box(x,low+.17,z,.158,.34,.158,0xb2aa96,'coat');solid(x,z,.163,.163);
  }
  for(const [x,z,len,side]of [[-67.97,6.55,5.32,1],[-65.85,4.48,4.8,1],[-66.56,9.21,2.78,0]]){
    const w=side?.074:len,d=side?len:.074;
    solid(x,z,w,d);
    box(x,low+.06,z,w,.12,d,dark,'coat');
    for(const h of [.41,.81])box(x,low+h,z,w,.051,d,0xd8d6b5,'metal');
    for(let i=0;i<4;i++)box(x+(side?0:1)*(i/3-.5)*len,low+.427,z+(side?1:0)*(i/3-.5)*len,.048,.86,.048,0xc5c6ac,'metal');
  }
  // Orange-red segmented rain cover above the dogleg.
  const oxides=[0xb44932,0xb04a36,0x9f412e,0xa54431];
  function hood(x0,x1,z0,z1,y,i){
    const x=(x0+x1)/2,z=(z0+z1)/2,w=x1-x0,d=z1-z0;
    box(x,y-.102,z,w,.112,d,0xd5d1c9,'metal');
    box(x,y-.004,z,w+.1,.07,d+.08,oxides[i%4],'rib');
    for(const sign of [-1,1]){
      box(x,y-.103,z+sign*d*.489,w+.12,.196,.055,0xb84530,'metal');
      box(x+sign*w*.49,y-.095,z,.046,.18,d,0x9b4630,'metal');
    }
    const lines=Math.ceil(w/.251);
    for(let j=0;j<lines;j++)box(x0+w*(j+.5)/lines,y+.045,z,.018,.035,d+.08,0xc35d3d,'metal');
    box(x,y-.224,z,.062,.152,d,0xc4c4af,'metal');
  }
  hood(-68.18,-65.62,1.92,6.76,low+2.91,0);
  hood(-68.18,-64.46,6.71,9.49,low+2.95,1);
  const W=riseWest, S=riseYard;
  // Independent square cuts avoid a broad artificial trough in front of C.
  if(a.highRelief){
    for(const q of [W,S])a.terrainCut?.({...q,id:q.id+'-cut'});
  }
  function steps(spec,lower,west){
    const count=west?12:10,len=west?spec.w:spec.d,width=west?spec.d:spec.w;
    const lead=west?.68:0,tail=west?.85:0,mid=west?1.18:0;
    const tread=(len-lead-tail-mid)/count,dy=-lower/count;
    const A=west?spec.x-len/2:spec.z+len/2;
    const level=(i)=>lower+i*dy;
    const loc=(u,v)=>west?[A+u,spec.z+v]:[spec.x+v,A-u];
    const span=(du,dv)=>west?[du,dv]:[dv,du];
    const place=(u,z,y,l,w,h,c,s='coat')=>{
      const [x0,z0]=loc(u,z),[dx,dz]=span(l,w);
      box(x0,y,z0,dx,h,dz,c,s);
    };
    function segment(id,u,l,h,tread=false){
      const [x,z]=loc(u+l*.5,0),[w,d]=span(l,width);
      const depth=h-lower+.29;
      box(x,h-depth*.5-.002,z,w,depth,d,0xbebbae,'coat');
      horizontal(x-w/2,x+w/2,z-d/2,z+d/2,h,tread?0xe2e0dc:0xfcf6eb);
      support(spec.id+'-'+id,x-w/2,x+w/2,z-d/2,z+d/2,h,{stair:tread});
      if(tread){
        place(u+.032,0,h+.003,.060,width-.19,.005,0x737366,'metal');
        place(u+.085,0,h+.003,.016,width-.19,.005,0xaaa480,'metal');
        for(const side of [-1,1])place(u+l*.5,side*(width/2-.081),h+.065,l,.147,.129,0xe3e0d0);
        counts.risers++;
      }
    }
    if(lead)segment('start',0,lead,lower);
    if(mid)segment('landing',lead+tread*6,mid,level(6));
    if(tail)segment('head',len-tail,tail,0);
    for(let i=0;i<count;i++)segment(String(i+1).padStart(2,'0'),lead+i*tread+(i>=6?mid:0),tread,level(i+1),true);
    for(const sign of [-1,1]){
      const v=sign*(width*.5-.069),[x,z]=loc(len/2,v),[w,d]=span(len,.139);
      solid(x,z,w,d);
      const buttress=(u,y,height=.92)=>{
        place(u,v,y+height/2-.074,.063,.074,height+.164,cream,'metal');
        if(west&&height>1.7)place(u,v,y+.085,.156,.155,.226,0xb3ad9c,'metal');
      };
      const handrail=(u0,u1,h0,h1,n)=>{
        const [x0,z0]=loc(u0,v),[x1,z1]=loc(u1,v);
        for(const h of [.42,.899])bar([x0,h0+h,z0],[x1,h1+h,z1],h===.42?.038:.058,cream,'metal',h===.42?.038:.058,'stem');
        for(let i=0;i<n;i++){const f=i/n;buttress(u0+(u1-u0)*f,h0+(h1-h0)*f);}
      };
      if(west){
        handrail(0,lead,lower,lower,1);
        handrail(lead,lead+6*tread,lower,level(6),3);
        handrail(lead+6*tread,lead+6*tread+mid,level(6),level(6),1);
        handrail(lead+6*tread+mid,len-tail,level(6),0,3);
        handrail(len-tail,len,0,0,1);buttress(len,0);
        for(const [u,y]of [[.61,lower],[lead+6*tread+.13,level(6)],[len-tail,0]])buttress(u,y,2.94);
      }else{
        handrail(0,len,lower,0,5);buttress(len,0);
      }
    }
    if(west){
      const unit=len/5;
      for(let i=0;i<5;i++){
        const start=A+unit*i,h=level(Math.min(12,i*3+1))+3.00;
        hood(start-.048,start+unit+.056,spec.z-1.40,spec.z+1.40,h,i);
        if(i){
          // The high end has a vertical flashing, not an open gap in the roof.
          const gap=Math.max(.06,level(Math.min(12,i*3+1))-level((i-1)*3+1));
          box(start,h-.08-gap*.5,spec.z,.036,gap+.08,2.8,0x9c412d,'rib');
        }
      }
    }
  }
  steps(W,low,true);steps(S,yard,false);
  flat('yum-yard-foot',-57.07,-54.52,24.54,25.99,yard);
  // Recovery bin where the low landing meets the lawn, clear of the path.
  if(a.highRelief){
    const x=-65.26,z=5.83;
    box(x,low+.306,z,.495,.81,.48,0x2e7654,'poly');
    box(x,low+.745,z,.545,.095,.515,0xe6b833,'poly');
    box(x,low+.578,z+.244,.24,.16,.012,0xe6e1be);
    solid(x,z,.545,.515);
  }
}
