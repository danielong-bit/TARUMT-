export const eveningSky = `
if(evening>0.5){
 vec3 originalSky=c;
 vec2 uv=d.xz/(.175+y)*2.46+vec2(clock*.002,0.);
 // Distort the broad cloud banks with a finer moving layer and
 // sample density toward the sun for a warm, broken silver lining.
 vec2 detail=uv*7.5+vec2(.004*clock,0.);
 float curl=n(detail)*.5+n(detail*2.27)*.26+n(detail*5.1)*.16+n(detail*11.1)*.08;
 uv+=vec2(.29,.19)*(curl-.5);
 float f=0.,amp=.52;
 for(int i=0;i<6;i++){
   f+=amp*n(uv);uv=mat2(1.74,1.16,-1.16,1.74)*uv+3.23;amp*=.49;
 }
 f+=.14*(curl-.5);
 float haze=pow(s,6.), core=pow(s,85.);
 float puff=smoothstep(.42,.59,f)*smoothstep(.005,.13,y);
 float edge=exp(-18.*abs(f-.51));
 float filaments=smoothstep(.47,.77,curl)*smoothstep(.35,.56,f)*(1.-smoothstep(.61,.79,f));
 vec3 air=mix(vec3(.42,.315,.41),vec3(.028,.143,.32),smoothstep(.0,.8,y));
 air+=vec3(.84,.255,.012)*haze*(1.-smoothstep(.07,.51,y));
 vec3 shade=mix(vec3(.067,.104,.184),vec3(.24,.125,.105),haze);
 vec3 cloudColor=shade+vec3(2.15,.74,.11)*(edge*.82+.054+filaments*.49)*haze+vec3(.17,.125,.115)*edge;
 c=mix(air,cloudColor,puff)+vec3(1.68,.59,.089)*core*(1.-.82*puff);
 c+=vec3(6.,3.2,1.3)*(smoothstep(.99989,.99996,s)+.16*pow(s,700.))*(1.-.91*puff);
 vec3 moon=normalize(vec3(-.11,.54,-1.));
 float r=distance(d,moon);
 c+=vec3(.64,.76,1.)*((1.-smoothstep(.034,.035,r))*smoothstep(.033,.037,distance(d,normalize(moon+vec3(-.014,.012,0.))))+.12*exp(-24.*r))*(1.-puff);
 c=mix(c,originalSky*vec3(.71,.54,.56),detailed*.32);
 c*=mix(vec3(1.),vec3(.52,.59,.84),dusk);
 c=mix(c,high,.38*(1.-smoothstep(-.09,.02,d.y)));
}
`;
