// One 512² sRGB atlas for the whole campus. Upper half is a transparent
// desk row, lower half is a wall. Only the shader moves as the viewer walks.
const cache = new WeakMap();
export function classroomAtlas(T) {
 if (cache.has(T)) return cache.get(T);
 const canvas = document.createElement('canvas');
 canvas.width = canvas.height = 512;
 const c = canvas.getContext('2d');
 const box = (x, y, w, h, color) => { c.fillStyle = color; c.fillRect(x, y, w, h); };
 const circle = (x,y,r,color) => {
  c.fillStyle = color; c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.fill();
 };
 const line = (x,y,u,v,color,w=1) => {
  c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
 };
 const palette = ['#437374','#a66446','#e0af62','#37516a','#75969a','#d1bea0'];
 // A row of workstations, with curved chair backs, books and dark monitors.
 for (const x of [4, 127, 270, 393]) {
  for (const dx of [6,106]) box(x+dx,201,4,54,'#283437');
  box(x,196,115,6,'#c59663');box(x,202,115,4,'#805436');
  box(x+5,206,105,13,'#6f4c38');
  box(x+50,178,6,17,'#3a4444');box(x+38,193,30,3,'#252e32');
  box(x+24,151,58,35,'#1e292d');box(x+26,153,54,30,'#405461');
  box(x+26,153,54,3,'#93b5bd');box(x+27,157,10,26,'#314354');
  for(let i=0;i<5;i++) box(x+41,160+i*4,12+(7*i)%22,1,i%3?'#85b9b4':'#ebc48c');
  for(let i=0;i<3;i++) box(x+88+i,193-i*3,19,3,palette[i]);
  box(x+31,214,4,42,'#212b30');box(x+78,214,4,42,'#212b30');
  box(x+26,183,57,42,'#21353f');box(x+27,182,55,31,'#365663');
  box(x+28,182,53,2,'#648490');box(x+42,188,22,4,'#152a37');
 }
 c.translate(0,256);
 const wash=c.createLinearGradient(0,0,0,256);
 wash.addColorStop(0,'#706c5d');wash.addColorStop(.18,'#f1eada');
 wash.addColorStop(.7,'#c8c6ac');wash.addColorStop(1,'#8b8a78');
 box(0,0,512,256,wash);box(0,244,512,12,'#3c423e');
 // Blackboard, chalk ledge, projection screen rail.
 box(99,61,293,113,'#817966');box(96,58,293,113,'#51483c');
 box(100,62,285,105,'#1f504b');box(95,167,295,4,'#dcc5a1');
 box(104,28,274,7,'#6e7168');box(104,26,274,6,'#e3e1d6');
 box(130,164,16,3,'#dfc57a');box(167,161,19,6,'#714a3a');
 c.font='italic 15px Georgia';c.fillStyle='#e5e8c8';
 c.fillText('y = A sin(ωt + φ)',119,91);c.fillText('T = 2π / ω',119,118);
 line(232,115,369,115,'#d2e0ca');line(246,77,246,151,'#d2e0ca');
 for(let i=0;i<115;i++)line(246+i,115-26*Math.sin(i*.097),247+i,115-26*Math.sin((i+1)*.097),'#f6da88',2);
 c.save();c.translate(415,47);c.scale(1.36,1);c.translate(-415,-47);
 circle(415,47,19,'#303938');circle(415,47,16,'#f5edd3');
 line(415,47,415,35,'#283033',2);line(415,47,423,51,'#283033',2);
 c.restore();
 box(10,76,70,179,'#363834');box(13,79,64,173,'#915939');
 box(23,93,44,69,'#524432');box(25,95,40,65,'#6c8586');box(62,184,11,4,'#e7d7aa');
 box(407,107,99,146,'#594433');
 for(let j=0;j<4;j++) {
  box(412,111+j*35,89,31,'#282727');
  for(let i=0;i<12;i++) {
   const h=18+(i*19+j*5)%12, x=414+i*7, y=142+j*35-h;
   box(x,y,6,h,palette[(i*5+j*j)%6]);box(x,y+5,6,2,'#d3c8ae');
  }
 }
 box(117,205,267,45,'#805435');box(111,199,278,8,'#bc8853');
 box(299,172,46,27,'#2b3b44');box(290,198,59,2,'#606969');
 const tex=new T.CanvasTexture(canvas);
 tex.name='Classroom / wall and desks'; tex.colorSpace=T.SRGBColorSpace;
 cache.set(T,tex);
 return tex;
}
