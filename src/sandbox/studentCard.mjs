import {CanvasTexture,SRGBColorSpace} from 'three';

// Fictional prop only. No user images, personal data or machine-readable identifiers.
export function studentCard(brandUrl){
 const c=document.createElement('canvas');c.width=800;c.height=496;
 const g=c.getContext('2d');
 const texture=new CanvasTexture(c);texture.colorSpace=SRGBColorSpace;
 const rect=(x,y,w,h,r,color)=>{
  g.fillStyle=color;g.beginPath();g.roundRect(x,y,w,h,r);g.fill();
 };
 function label(text,x,y,size,color='#17202a'){
  g.font='bold '+size+'px Arial, sans-serif';g.fillStyle=color;g.fillText(text,x,y);
 }
 function circle(x,y,r,color){
  g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill();
 }
 rect(0,0,800,496,24,'#fffaf2');g.clip();
 g.strokeStyle='#e9e2dc';g.lineWidth=2;
 for(let i=0;i<6;i++)for(let j=-1;j<2;j++){
  g.beginPath();
  for(let n=0;n<=6;n++){
   const a=n*Math.PI/3;
   g.lineTo(457+i*67+44*Math.cos(a),46+j*77+(i%2)*38+44*Math.sin(a));
  }
  g.stroke();
 }
 rect(530,82,305,48,24,'#ca2532');label('STUDENT',586,117,34,'white');
 const brand=new Image();
 brand.onload=()=>{g.drawImage(brand,43,36,382,111);texture.needsUpdate=true;};
 brand.src=brandUrl;
 // An illustrated avatar wearing the same blue shirt as the first-person rig.
 g.save();rect(50,180,215,280,12,'#e5eff4');g.clip();
 circle(157,482,106,'#184e7b');
 rect(131,315,54,85,23,'#b8734c');circle(158,266,72,'#242738');
 for(const x of [97,219])circle(x,296,14,'#ce8553');
 rect(98,222,120,143,58,'#dc935e');
 rect(89,204,139,52,25,'#242738');
 for(const x of [133,182])circle(x,284,6,'#251c20');
 g.strokeStyle='#723b29';g.lineWidth=5;g.beginPath();g.arc(157,310,19,.35,2.8);g.stroke();
 g.restore();
 label('CAMPUS PLAYER',419,236,34);
 label('DEMO  ·  01',435,289,30);
 label('IN-GAME PROP',470,371,24,'#852832');
 // Purely decorative, evenly spaced strokes.
 for(let i=0;i<37;i++)rect(424+i*9,392,4,43,1,'#283443');
 label('CAMPUS CHAOS',495,469,21);
 return texture;
}
