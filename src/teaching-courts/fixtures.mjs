// Lightweight repeatable campus furniture, trims and seasonal details.
import {sides,tau} from './bay-kit.mjs';
const light='#f9faf6';
const frame='#454444';
const seatPalette=['#1772b1','#203f83','#274887','#182f6f','#eeae19'];
export function chair(k,x,y,z,yaw,style='stack',hue=seatPalette[0]) {
  const wide=style==='banquet',writing=style==='lecture';
  // Facing +X. The back is a real tapered curved shell, not a billboard.
  const key='Seat '+style+' '+hue;
  k.repeated(key,({box,face})=>{
    const leg=wide?'#a89c85':frame;
    const top=wide?.96:.86;
    const path=[[.45,.165,-.175],[.59,.204,-.207],[top-.055,.218,-.252],[top-.015,.18,-.258],[top,.116,-.261]];
    const side=(i,d)=>[path[i][2]+d,path[i][0],path[i][1]];
    const neg=([x,y,z])=>[x,y,-z];
    for(let i=0;i+1<path.length;i++){
      const p=side(i,.012),q=side(i+1,.012),u=side(i,-.018),v=side(i+1,-.018);
      face([neg(p),neg(q),q,p],hue,'paint','scene',[.78,.99,.99,.78]);
      face([u,v,neg(v),neg(u)],hue,'paint','scene',[.68,.86,.86,.68]);
      face([p,q,v,u],hue,'paint','scene',.74);
      face([neg(u),neg(v),neg(q),neg(p)],hue,'paint','scene',.84);
    }
    const p=side(path.length-1,.012),q=side(path.length-1,-.018);
    face([neg(p),neg(q),q,p],hue);
    box(.016,.455,0,.426,wide?.065:.045,.416,hue);
    if(wide&&!k.lite){
      // A stitched edge and warm metal tube catching the light on the curved back.
      for(const s of sides){
        const bottom=side(1,-.019),top=side(3,-.018);
        const rim=[bottom,top,[top[0]-.006,top[1],top[2]-.014],[bottom[0]-.006,bottom[1],bottom[2]-.014]];
        face(s===1?rim:rim.map(neg).reverse(),'#b69d7b','paint','scene',[.76,1.1,.95,.54]);
      }
      const a=side(3,-.019),b=side(4,-.018);
      face([a,b,neg(b),neg(a)],'#ac756c','paint','scene',[.6,.76,.83,.62]);
    }
    // Slender folded tubing, triangular prism rather than dozens of cylinders.
    for(const sx of sides)for(const sz of sides){
      const r=.014;
      const a=x=>[sx*(.165+.037*x),.437-.432*x,sz*(.168+.016*x)];
      const b=(x,i)=>{const p=a(x),t=i*tau/3;return [p[0]+Math.sin(t)*r,p[1],p[2]+Math.cos(t)*r];};
      for(let i=0;i<3;i++)face([b(1,i),b(1,i+1),b(0,i+1),b(0,i)],leg);
    }
    if(writing){
      box(.02,.594,-.214,.028,.32,.035,'#24242a');
      box(.112,.752,-.139,.341,.036,.266,'#36373c');
    }
  },x,y,z,yaw);
}
export function ceilingLamp(k,x,y,z,w=1.2,d=.56){
  k.box(x,y,z,w,.066,d,'#c6c5bc');
  k.plane('D',x,y-.034,z,w-.055,d-.055,'#737971');
  k.plane('D',x,y-.036,z,w-.058,d-.058,'#f9fcff','glow','present');
  if(!k.lite){
    for(const s of [-.33,-.166,0,.166,.33])k.plane('D',x+s*w,y-.041,z,.011,d-.04,'#adb6af');
  }
}
export function ceilingFan(k,x,y,z,r=.69) {
  k.ring(x,y-.14,z,.025,.28,'#a1a098','paint',6);
  k.ring(x,y-.28,z,.107,.118,'#f0ead8','paint',9,.14);
  for(let i=0;i<3;i++) {
    const a=i*tau/3,c=Math.cos(a),s=Math.sin(a);
    const end=(u,v,h)=>[x+u*c-v*s,y-.277+h,z+s*u+c*v];
    const pts=[end(.09,-.041,0),end(.09,.041,.018),end(r,.076,.037),end(r,-.076,-.015)];
    k.face(pts,'#bdbeb2');k.face(pts.reverse(),'#e0dcd0');
  }
}
export function aircon(k,x,y,z,normal=1,s=.8){
  k.box(x,y,z,s,s*.68,s*.37,'#dbd8cc','paint');
  const t=z+normal*s*.189,side=normal===1?'S':'N';
  k.plane(side,x-.12*s,y,t,.67*s,.56*s,'#4f5150');
  for(let i=0;i<7;i++)k.plane(side,x-.12*s,y+(i-3)*.077*s,t+normal*.004,.67*s,.017*s,'#b7b4a9');
  k.plane(side,x+.33*s,y+.15*s,t,.16*s,.056*s,'#6c92a3');
  for(const n of sides)k.box(x+n*s*.35,y-s*.38,z,.054,.07,s*.48,'#797c76','paint');
}
export function grove(k,x,y,z,r=.5,era='scene',tall=1){
  const colors=['#52682e','#8c9a42','#5b7e39','#628448','#6b8446'];
  const n=k.lite?7:13;
  for(let i=0;i<n;i++){
    const theta=tau*i/n+k.rand()*.52,l=r*(.68+k.rand()*.48),h=r*tall*(.62+k.rand()*.5);
    const lobe=(a,b,v)=>[x+Math.sin(theta)*a*l+Math.cos(theta)*b*l,y+h*v,z+Math.cos(theta)*a*l-Math.sin(theta)*b*l];
    const color=colors[i%colors.length];
    const b=lobe(.02,0,0),p=lobe(.58,-.156,.83),q=lobe(.58,.166,.82),m=lobe(.54,0,.94),e=lobe(1,.01,.71);
    k.face([b,p,m],color,'leaf',era,[.29,.83,1]);k.face([b,m,q],color,'leaf',era,[.3,1,.71]);
    k.face([m,p,e],color,'leaf',era,[1,.83,.76]);k.face([m,e,q],color,'leaf',era,[.99,.88,.67]);
  }
}
export function vine(k,x,y,z,len=2.1,direction='N') {
  const sx=(direction==='S'||direction==='N')?1:0,sz=1-sx;
  const sign=(direction==='N'||direction==='W')?-1:1;
  const sample=(s,d,v)=>[x+sx*d+sign*sz*v,y-s,z+sz*d+sign*sx*v];
  const steps=Math.ceil(len/(k.lite?.21:.14));
  let p=sample(0,0,.011);
  for(let i=1;i<=steps;i++){
    const s=len*i/steps, u=.07*Math.sin(i*.63)+s*.022;
    const q=sample(s,u,.049+Math.cos(i*.82)*.03);
    k.face([p,q,[q[0]+sx*.017,q[1],q[2]+sz*.017],[p[0]+sx*.018,p[1],p[2]+sz*.018]],'#535526','leaf','after');
    const c=['#60783e','#6f8a4b','#8b9c58','#415b38'][i%4],e=i%2?-1:1,r=.068+k.rand()*.114;
    const a=sample(s+.025,u+.66*e*r,r*.55),b=sample(s+.87*r,u+.41*e*r,r),t=sample(s+1.43*r,u+1.17*e*r,r*.79);
    k.face([q,a,t],c,'leaf','after',[.52,.87,.66]);k.face([q,t,b],c,'leaf','after',[.58,.72,1]);p=q;
  }
}
export function stoneTable(k,x,z,color='#5b7963'){
  k.repeated('Terrazzo table / '+color,({ring,beam})=>{
    ring(0,.038,0,1.37,.065,'#9e9b89','paint',18);
    ring(0,.805,0,.546,.085,'#dcd8c5','paint',18);
    ring(0,.404,0,.109,.708,color,'paint',7,.149);
    for(let i=0;i<6;i++){
      const dx=Math.cos(i*tau/6),dz=Math.sin(i*tau/6);
      ring(dx*.915,.496,dz*.915,.188,.068,'#d7d2c0','paint',10);
      for(const s of sides)beam([dx*.915+dz*s*.09,.065,dz*.915-dx*s*.09],[dx*.915+dz*s*.055,.463,dz*.915-dx*s*.055],.064,color);
    }
  },x,.021,z,k.rand()*.52);
  k.block(x,z,1.96,1.96);
  k.contact(x,z,2.65,2.65,.097);
}
export function notices(k,side,x,y,z,w=1.2,h=.82,word='STUDIO'){
  k.sign(side,x,y,z,w,h,word,'#f5eeda','#6a6551',g=>{
    g.fillStyle='#ddd6bc';g.fillRect(7,4,498,120);g.fillStyle='#514b44';g.fillRect(13,7,486,114);
    for(let i=0;i<5;i++) {
      g.save();g.translate(66+i*94,66);g.rotate((i%3-1)*.053);
      g.fillStyle=['#eeeae2','#c2d6dc','#f1d9a8','#ebe6da','#cfc5ad'][i];g.fillRect(-36,-48,75,94);
      g.fillStyle=['#725047','#233445','#55694f'][i%3];g.fillRect(-31,-38,64,8);
      if(i===2){
        g.font='bold 15px Arial';g.fillText(word,1,-16,62);
        g.strokeRect(-29,0,60,35);g.strokeRect(-20,1,18,27);g.strokeRect(-6,5,17,17);
      }else for(let j=0;j<9;j++)g.fillRect(-30,-20+j*7,46+Math.sin(i+j)*12,1.6);
      g.restore();
    }
  });
}
export function fallen(k,x,y,z,r=1,density=10){
  for(let i=0;i<(k.lite?density*.6:density);i++){
    const a=k.rand()*tau,dx=x+r*(k.rand()-.5),dz=z+r*(k.rand()-.5),l=.06+k.rand()*.15;
    const p=(u,v,o)=>[dx+(Math.cos(a)*u+Math.sin(a)*v)*l,y+o,dz+(Math.sin(a)*u-Math.cos(a)*v)*l];
    k.face([p(-.58,0,.004),p(-.07,-.17,.001),p(.62,0,.008),p(.13,.22,.002)],i%3?'#956034':'#67412a','leaf','after');
  }
}
