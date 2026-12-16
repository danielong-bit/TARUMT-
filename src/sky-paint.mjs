import {SKY} from './sports-plan.mjs';

// One coherent, mipmapped surface for the painted markings. The old stacks of
// overlapping millimetre-deep boxes self-shadowed into zebra patterns from
// a runner's eye level. Keep their exact field/oval dimensions and world axes.
// A single world-unit UV fan maps the original 64-chord outline without seams.
export function skyPaint(material,lite=false){
  const width=lite?1024:1536,height=lite?1592:2416,W=42.72,D=67.94;
  const paint=material('Sky Field · EPDM and artificial turf',0x63905a,width,height,(g,w,h)=>{
    const {PI,sin,cos}=Math;
    const path=(r,fill,stroke,weight=.043)=>{
      g.beginPath();
      g.moveTo(r,SKY.halfStraight);
      g.arc(0,SKY.halfStraight,r,0,PI);
      g.lineTo(-r,-SKY.halfStraight);
      g.arc(0,-SKY.halfStraight,r,PI,PI*2);
      g.closePath();
      if(fill){g.fillStyle=fill;g.fill();}
      if(stroke){g.strokeStyle=stroke;g.lineWidth=weight;g.stroke();}
    };
    const rect=(x,z,w,d,ink)=>{g.fillStyle=ink;g.fillRect(x-w/2,z-d/2,w,d);};
    const line=(x,z,u,v,ink,weight=.044)=>{
      g.strokeStyle=ink;g.lineWidth=weight;
      g.beginPath();g.moveTo(x,z);g.lineTo(u,v);g.stroke();
    };
    const stroke=(x,z,w,d,ink,t=.076)=>{
      g.lineWidth=t;g.strokeStyle=ink;g.strokeRect(x-w/2,z-d/2,w,d);
    };
    g.fillStyle='#96a5a1';g.fillRect(0,0,w,h);
    g.save();g.translate(w/2,h/2);g.scale(w/W,h/D);
    const red='#b02f29',ivory='#fff6e3',green='#457732',chalk='#f5f4dc',yellow='#edb23c',blue='#71b5c3';
    const inner=SKY.inner,outer=inner+SKY.lanes*SKY.laneWidth;
    path(outer+.17,'#726f63');path(outer+.126,'#c9c1ab');path(outer+.072,red);
    path(inner-.132,green);path(inner-.056,null,'#d1cbc0',.086);
    // Keep the home bend continuous. Extra straight stripes crossed the curved lanes.
    for(let j=0;j<8;j++){
      path(inner+.54*(j+.5),null,j%2?'#a72821':'#b12f27',.519);
    }
    for(let j=0;j<=8;j++){
      const x=inner+.54*j;
      path(x,null,ivory,.04);
    }
    for(const z of [-10.98,10.98])line(inner,z,outer,z,ivory,Math.abs(z)<12?.075:.051);
    for(let j=0;j<8;j++){
      const x=inner+.54*(j+.5),z=-9.4+1.53*j;
      g.fillStyle=ivory;g.font='bold 0.565px Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';
      // Draw numerals in native atlas pixels for consistently shaped glyphs.
      g.save();g.scale(.01,.01);g.font='bold 59px Arial, sans-serif';
      for(const zz of [-10.46,11.47])g.fillText(String(j+1),x*100,zz*100,39);
      g.restore();
      line(-x-.24,z,-x+.24,z,ivory,.053);
      rect(-x,z-.12,.103,.196,j%2?yellow:blue);
      for(const k of [-8.3,-4.1,3.3,6.7]){
        rect(x-.174,k,.123,.057,k>0?yellow:blue);
        rect(x+.174,k,.123,.057,k>0?yellow:blue);
      }
      for(const zp of [-5.12,5.12]){
        line(-x-.168,zp-.102,-x,zp,blue,.048);line(-x,zp,-x+.168,zp-.102,blue,.048);
      }
    }
    // Full-size reference pitch represented by a 24 × 37.5 game projection.
    // The subtle banding is alternating turf pile, not a strong checkerboard.
    rect(0,0,25,39.6,'#4b874c');
    for(let k=0;k<12;k++)rect(0,(k-5.5)*3.3,24.996,3.304,k%2?'#4a8035':'#407833');
    stroke(0,0,24,37.5,chalk,.082);
    line(-12,0,12,0,chalk,.075);
    const circle=(x,z,r,a=0,b=PI*2,weight=.075)=>{
      g.beginPath();g.arc(x,z,r,a,b);g.lineWidth=weight;g.strokeStyle=chalk;g.stroke();
    };
    circle(0,0,3.2);
    rect(0,0,.132,.132,chalk);
    for(const s of [-1,1]){
      stroke(0,s*15.83,14.25,5.84,chalk,.067);
      stroke(0,s*17.765,6.49,1.97,chalk,.068);
      rect(0,s*14.83,.131,.131,chalk);
      const a=-s*PI/2;
      circle(0,s*14.83,3.2,a-.926,a+.926,.064);
      for(const j of [-1,1]){
        const b=Math.atan2(-s,-j);circle(12*j,18.75*s,.361,b-PI/4,b+PI/4,.055);
      }
    }
    g.restore();
    // Stable micro-grain with no scene RNG or runtime per-frame work.
    const img=g.getImageData(0,0,w,h),d=img.data;
    let state=8317;
    for(let i=0;i<d.length;i+=4){
      state=(Math.imul(1664525,state)+1013904223)>>>0;
      const t=((state>>>24)/255-.5)*(d[i]>190?7:22);
      d[i]+=t;d[i+1]+=t;d[i+2]+=t;
    }
    g.putImageData(img,0,0);
  });
  if(paint.map){
    paint.map.repeat.set(1/W,-1/D);paint.map.offset.set(.5,.5);
    paint.map.anisotropy=lite?2:8;
  }
  return paint;
}

