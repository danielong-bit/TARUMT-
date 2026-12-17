import {H,PI} from './kit.mjs';

const black=0x302f2f;
const laminates=[0x92b7bc,0xdfdace,0x9ebabb,0xb5ce6c,0xc3cf99,0xacc8c8,0xdedfd9,0x91bec6];
const blue=[0x20365d,0x1d355d,0x1b3964,0x263659,0x254172,0x162956];
function chair(k,x,z,sign,yaw,color){
  const {box,piece,lite}=k;
  // Seats face the table, so the curved crown lies behind the sitter.
  const a=yaw+(sign<0?PI:0),c=Math.cos(a),s=Math.sin(a);
  const at=(xx,zz)=>[x+xx*c+zz*s,z-xx*s+zz*c];
  const [xb,zb]=at(0,.162);
  piece('round',x,.438,z,.427,.057,.395,color,'poly',a);
  piece('back',xb,.621,zb,.489,.412,.119,color,'poly',a);
  // Tubular legs with slight splay rather than a single central stool foot.
  for(const side of [-1,1]){
    for(const d of [-1,1]){
      const [xp,zp]=at(side*.161,d*.145);
      box(xp,.205,zp,.021,.418,.021,black,'metal',a,d*.052,-side*.059);
    }
    if(!lite){
      const [xx,zz]=at(side*.158,0);
      box(xx,.388,zz,.023,.024,.338,black,'metal',a);
    }
  }
  k.counts.chairs++;
}
function table(k,left,right,z,color,n=2){
  const {box,piece,rand,lite}=k,x=(left+right)/2,w=right-left;
  piece('round',x,.755,z,w-.008,.045,.74,color,'poly');
  for(const s of [-1,1]){
    const xi=x+s*(w/2-.122);
    box(x,.695,z+s*.238,w-.218,.068,.033,black,'metal');
    for(const t of [-1,1])box(xi,.36,z+t*.24,.041,.724,.041,black,'metal');
    box(xi,.13,z,.041,.038,.493,black,'metal');
    if(!lite)box(xi,.682,z,.043,.071,.489,black,'metal');
  }
  box(x,.141,z,w-.20,.043,.031,black,'metal');
  for(let i=0;i<n;i++){
    const seat=left+(i+.5)*w/n;
    for(const sign of [-1,1]){
      const heading=(rand()-.5)*.21,offset=.543+.061*rand();
      const choice=Math.floor(rand()*blue.length);
      chair(k,seat+(rand()-.5)*.048,z+sign*offset,sign,heading,blue[choice]);
    }
  }
  k.counts.tables++;
}
function run(k,z,spans,color,tabletops){
  for(const [a,b,n=1,chairs=2]of spans){
    for(let i=0;i<n;i++){
      const left=a+(b-a)*i/n,right=a+(b-a)*(i+1)/n;
      table(k,left,right,z,color,chairs);
      tabletops.push({left,right,z});
    }
    const x=(a+b)/2;
    k.solid(x,z,b-a+.015,1.606);
    k.contact(x,z,b-a+.62,2.15);
  }
}
export function dining(k){
  const {box,piece,fan,counts}=k;
  k.set('salon');
  // Newer seating: cooler and less saturated than the historical orange/yellow
  // runs. Human-scale spaces, not a one-table-fits-the-entire-aisle prism.
  const rows=[-16.84,-14.60,-12.36,-10.12,-7.66,-5.44,-3.20,-.96,1.28,3.52,9.29,11.55,13.81,16.07];
  const tabletops=[];
  for(const [i,z]of rows.entries()){
    const spans=[];
    if(i<4)spans.push([-56.70,-53.65,2]);
    if(i>=4){
      // The narrow middle leaves an independent west aisle at x≈−55.3.
      if(i%2===1)spans.push([-54.54,-53.27,1]);
    }
    // The graded entrance has a round four-stool table at (-52.02, -5.25).
    if(!k.a.highRelief||i!==5)spans.push([-53.15,-50.70,2]);
    if(i<3)spans.push([-48.82,-46.99,1,3]);
    if(i>=4&&i<10&&(!k.a.highRelief||i>8))spans.push([-48.82,-46.42,2]);
    run(k,z,spans,laminates[(i*3+2)%laminates.length],tabletops);
  }
  // Serve the public room in two banks with a longitudinal aisle. Behind this
  // line is the cross passage, not another chair row.
  for(const z of [-18.40,-14.60,-10.10,-5.53,-1.21,3.15]){
    for(const x of [-52.06,-47.87])fan(x,3.19,z,counts.fans+1);
    if(z< -7.01)fan(-55.85,3.19,z,counts.fans+1);
  }
  for(const z of [9.79,13.18,16.98])for(const x of [-55.01,-51.42])fan(x,3.19,z,counts.fans+1);
  // Unpaired right-angle suspended lights are clear in the June 2024 view.
  // Two different arm lengths keep them distinct from the old square grid.
  for(const [n,z]of [-18.91,-14.36,-10.00,-5.05,-.65,3.63,9.20,13.10,17.25].entries()){
    const end=z>7;
    for(const x of end?[-53.64,-50.38]:[-53.61,-49.82]){
      const s=(n%2===0?1:-1),t=x< -52?-1:1;
      const light=(x,z,w,d)=>{
        k.set('salon');box(x,2.993,z,w,.052,d,0xdfdac7,'metal');
        k.set('present');box(x,2.957,z,w-.013,.031,d-.013,0xffeaba,'lamp');
      };
      light(x, z,1.638,.064);light(x+.786*t,z+s*.403,.064,.81);
      k.set('salon');
      for(const [u,v]of [[x-.734*t,z],[x+.768*t,z+s*.73]])box(u,3.091,v,.013,.191,.013,0x94a19e,'metal');
      counts.lights++;
    }
  }
  for(let i=0;i<11;i++){
    const z=-19.72+i*2.188;
    const xs=z< -6?[-57.08,-54.78,-50.51,-46.93]:[-55.30,-50.46,-46.93];
    for(const x of xs){
      k.set('salon');piece('drum',x,3.180,z,.169,.025,.169,0x777568,'metal');
      k.set('present');piece('drum',x,3.162,z,.132,.016,.132,0xfff6d9,'lamp');
      counts.lights++;
    }
  }
  for(const z of [5.23,7.28]){
    k.set('shell');box(-50.0,3.126,z,1.32,.096,.134,0x7d7975,'metal');
    k.set('present');box(-50.0,3.069,z,1.25,.044,.10,0xffefe4,'lamp');
  }
  // A few in-use places for scale, not hundreds of identical props.
  for(const [i,[hint,z]]of [[-55.85,-14.6],[-51.66,-12.36],[-51.65,-7.66],[-53.91,-5.44],[-52.65,-3.20],[-51.42,1.28],[-47.83,3.52],[-51.36,11.55],[-52.65,16.07]].entries()){
    // A removed table must not leave a floating meal in the accessible aisle.
    const top=tabletops.find(t=>t.z===z&&hint>=t.left&&hint<=t.right&&t.right-t.left>=.68);
    if(!top)continue;
    const x=Math.max(top.left+.26,Math.min(top.right-.38,hint)),ang=.025+.044*i;
    k.set('present');
    piece('round',x,.794,z,.461,.031,.305,i%2?0xa74428:0x778a70,'poly',ang);
    piece('drum',x-.025,.823,z,.225,.032,.225,0xe5e4d9,'poly');
    piece('cone',x-.028,.854,z,.175,.044,.185,i%2?0xf9efdc:0xc77b27,'poly');
    for(let j=0;j<3;j++)piece('drum',x+.025-j*.041,.882,z+Math.sin(j)*.026,.048,.026,.048,[0xb64822,0x638544,0xe7ba41][j],'paint');
    box(x+.139,.831,z,.014,.014,.197,0xa4acaa,'metal',ang+.12);
    piece('cone',x+.294,.862,z-.058,.072,.171,.072,i%2?0xd3c49f:0xc4d4d4,'poly',0,PI);
    piece('drum',x+.294,.954,z-.058,.075,.015,.075,cream,'poly');
    box(x+.298,.994,z-.055,.007,.092,.008,0x699785,'poly',0,.14);
    k.set('after');
    if(i%3===0)piece('round',x,.795,z,.461,.032,.305,0x864e38,'poly',ang-.34);
    for(let j=0;j<3;j++)piece('leaf',x+.09*j,.786+j*.002,z+Math.sin(j)*.086,.145,.018,.071,0x88703e,'paint',ang+j*.73);
  }
}
const cream=0xfaf4e9;
