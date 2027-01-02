// The student's 3D phone texture and the OS use the same small vector illustration.
function artwork(name){
 const mei=name==='Mei',dan=name==='Dan';
 const hair=mei?'#382031':'#202337',skin=mei?'#ffc79f':dan?'#c57b54':'#edab7d';
 const shade=mei?'#e78f7a':dan?'#a15938':'#ce7950';
 const shirt=mei?'#b03672':dan?'#5455bc':'#13529e';
 const paths=[
  [mei?'#ffe2cf':dan?'#c6eee4':'#d3ebff','M0 0H100V100H0Z'],
  [hair,mei?'M17 77C25 60 7 12 47 10Q85 6 80 52Q80 73 86 76Q51 88 17 77':'M23 49Q12 14 41 15Q51 6 77 14L73 19Q85 21 76 49Z'],
  [shirt,'M6 104Q9 81 34 77L50 75L66 77Q92 82 94 104'],
  [shade,'M40 61H60V76L66 78Q50 99 34 78L40 76Z'],
  [skin,'M26 42Q15 37 20 51Q22 57 28 56Q34 72 50 72Q66 72 72 56Q79 57 81 47Q81 40 74 42V30Q61 15 27 28Z'],
  [hair,mei?'M23 52Q18 16 48 15Q83 14 75 54L70 38Q60 36 54 24Q45 37 30 39L26 55Z':'M24 52L21 33L28 20L58 15L76 26L75 50L69 33L62 28Q57 34 43 36L47 31L30 37L27 51Z'],
  [mei?'#754159':'#404159','M29 26Q36 15 51 18Q38 19 29 26'],
  [hair,'M32 43Q36 39 43 42V44Q37 42 32 44M57 42Q64 39 68 43V44Q63 42 57 44'],
  [hair,'M36 49a2.4 3.1 0 1 0 4.8 0a2.4 3.1 0 1 0 -4.8 0M59 49a2.4 3.1 0 1 0 4.8 0a2.4 3.1 0 1 0 -4.8 0'],
  [shade,'M49 51L46 56L52 56L49 55Z'],
  ['#803c3e','M42 60Q50 64 58 60Q51 71 42 60'],
  ['#fff8ed','M44 61Q50 63 56 61Q50 66 44 61'],
  ['#fff8ed','M32 77L35 76Q50 94 65 76L68 77Q50 100 32 77']
 ];
 if(mei)paths.push(['#ffb34b','M67 27L70 26L75 34L72 35ZM24 55a2 2 0 1 0 4 0a2 2 0 1 0 -4 0']);
 else if(!dan)paths.push([hair,'M27 44H47V47H53V44H73L70 55Q61 60 53 54V49H47V54Q39 60 30 55ZM30 46L32 54Q40 57 45 53V46ZM55 46V53Q61 57 68 54L70 46Z']);
 return paths;
}
export function portrait(name,style){
 return '<svg aria-hidden="true" class="'+style+'" viewBox="0 0 100 100">'+
  artwork(name).map(([fill,d])=>'<path fill-rule="evenodd" fill="'+fill+'" d="'+d+'"/>').join('')+'</svg>';
}
export function paintPortrait(ctx,name,x,y,size){
 if(!ctx.arc||typeof Path2D==='undefined')return;
 ctx.save();ctx.translate(x,y);ctx.scale(size/100,size/100);
 ctx.beginPath();ctx.arc(50,50,50,0,Math.PI*2);ctx.clip();
 for(const [fill,d] of artwork(name)){ctx.fillStyle=fill;ctx.fill(new Path2D(d),'evenodd');}
 ctx.restore();
}
