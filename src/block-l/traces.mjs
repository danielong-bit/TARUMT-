// Restrained, fictional wet-season aftermath. It never changes public movement.
export function traces(k){
  const {piece,bar,box,rand}=k;k.set('after');
  for(const [x,z,h]of [[-46.25,4.71,3.05],[-46.21,-2.62,3.18],[-48.683,16.80,2.424],[-54.35,18.42,3.085],[-56.49,9.53,3.143],[-51.59,4.96,3.04],[-40.994,4.02,3.86]]){
    for(let strand=0;strand<(k.lite?3:6);strand++){
      const u=x+(rand()-.5)*.544,v=z+(rand()-.5)*.185;
      let prev=[u,h,v],n=3+Math.floor(rand()*9);
      for(let i=1;i<=n;i++){
        const px=u+.068*Math.sin(strand+i*.71),py=h-i*.165,pz=v+.048*Math.cos(.56*i);
        const b=[px,py,pz];bar(prev,b,.012,0x615941,'paint');prev=b;
        const s=i%2?1:-1;
        piece('leaf',px+s*.062,py,pz,.191,.056,.103,i%3?0x5f7443:0x6a8544,'paint',s*.69,.953,-s*.63);
      }
    }
  }
  for(const [x,z,s]of [[-43.41,14.16,.82],[-54.15,6.24,.71],[-49.77,-2.64,.61],[-45.19,-9.3,.695],[-55.31,17.41,.601]]){
    for(let i=0;i<11;i++){
      const u=x+(rand()-.5)*1.75*s,v=z+(rand()-.5)*1.14*s;
      piece('leaf',u,.011+i*.00011,v,.091+.149*rand(),.019,.078,rand()>.4?0x977337:0x605a2f,'paint',rand()*Math.PI);
    }
    for(let i=0;i<(k.lite?3:6);i++){
      const u=x+(rand()-.5)*1.19*s,v=z+(rand()-.5)*.74*s;
      piece('drum',u,.0028+i*.00027,v,(.77+rand())*s,.0041,(.45+rand()*.51)*s,0x82908a,'rain',rand()*.186);
    }
  }
  for(const [x,z]of [[-53.42,-12.36],[-53.42,1.28],[-53.42,13.81]]){
    box(x,.073,z,.407,.137,.409,0x737157,'coat');
  }
}
