// Tropical equivalents of the reference controls; independent of the camera path.
export const TOUR_WEATHER=Object.freeze({
 clear:Object.freeze({cloud:0,wet:0,rain:0,mist:0,label:'晴朗'}),
 cloudy:Object.freeze({cloud:.92,wet:0,rain:0,mist:0,label:'多云'}),
 wet:Object.freeze({cloud:.40,wet:1,rain:0,mist:.15,label:'雨后'}),
 rain:Object.freeze({cloud:1,wet:1,rain:1,mist:.44,label:'季候雨'}),
 mist:Object.freeze({cloud:.50,wet:.28,rain:0,mist:1,label:'薄雾'})
});
export const TOUR_TIME=Object.freeze({day:'白天',dusk:'黄昏',night:'入夜'});
export const TOUR_SPEEDS=Object.freeze([.75,1,1.25]);
export function createTourWeather(){
 const target={weather:'clear',period:'day',speed:1};
 const mix={cloud:0,wet:0,rain:0,mist:0,dusk:0,night:0,speed:1,afterglow:0};
 return {target,mix,
  select(key,value){
   if(key==='weather'&&Object.hasOwn(TOUR_WEATHER,value)||key==='period'&&Object.hasOwn(TOUR_TIME,value)){
    target[key]=value;return true;
   }
   if(key==='speed'&&TOUR_SPEEDS.includes(Number(value))){target.speed=Number(value);return true;}
   return false;
  },
  step(dt,reduced=false){
   if(!Number.isFinite(dt)||dt<=0)return mix;
   const amt=reduced?1:-Math.expm1(-2.8*Math.min(dt,.10));
   const weather=TOUR_WEATHER[target.weather];
   const ease=(n,b)=>Math.abs(b-n)<.0001?b:n+(b-n)*amt;
   for(const k of ['cloud','wet','rain','mist'])mix[k]=ease(mix[k],weather[k]);
   mix.dusk=ease(mix.dusk,Number(target.period==='dusk'));
   mix.night=ease(mix.night,Number(target.period==='night'));
   mix.speed=ease(mix.speed,target.speed);
   mix.afterglow=ease(mix.afterglow,Number(target.weather==='wet'&&target.period==='dusk'));
   return mix;
  }
 };
}

export function installTourRain(T,scene,lite){
 let seed=2387;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const count=lite?140:310,positions=new Float32Array(count*6);
 const seeds=Array.from({length:count},()=>[random()*34-17,random()*15,random()*34-17]);
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));
 const mat=new T.LineBasicMaterial({color:0xcbdce7,transparent:true,opacity:0,depthWrite:false});
 const lines=new T.LineSegments(geo,mat);lines.visible=false;lines.frustumCulled=false;scene.add(lines);
 return (amount,t,p,enabled)=>{
  lines.visible=enabled&&amount>.025;
  if(!lines.visible)return;
  const at=geo.attributes.position;
  for(let i=0;i<count;i++){
   const [x,y,z]=seeds[i], k=i*2, fall=((y-t*19)%15+15)%15;
   at.setXYZ(k,p.x+x-.18*fall,p.y+fall-4,p.z+z);
   at.setXYZ(k+1,p.x+x-.18*fall+.10,p.y+fall-4.56,p.z+z-.015);
  }
  at.needsUpdate=true;
  mat.opacity=.23*amount;
 };
}

// Append to the existing sky after its horizon adapter. At zero, preserve
// its coefficients exactly and keep the optional cumulus anchors intact.
export function installTourSky(material){
 material.fragmentShader=('uniform float tourCloudCover,tourNight; '+material.fragmentShader)
  .replace('smoothstep(.49,.74,m)','smoothstep(.49-.19*tourCloudCover,.74-.14*tourCloudCover,m)')
  .replace('cloud*.76','cloud*.76*(1.-tourNight*.84)')
  .replace('pow(s,27.)*(.19+dusk*.16)','pow(s,27.)*(.19+dusk*.16)*(1.-tourNight)*(1.-tourCloudCover*.78)')
  .replace('smoothstep(.9990,.99955,s);','smoothstep(.9990,.99955,s)*(1.-tourNight)*(1.-tourCloudCover*.94);');
}

// Only the dissipating, reflective wet dusk gets the V11 treatment.
// Calm dusk, active rain, noon, and night remain independent.
export function tourAfterglowWeight(mix){
 return mix?.afterglow??0;
}

// Blend the unmodified V11 sky profile smoothly from the base tour sky.
export function blendTourAfterglowShader(original){
 return original.replace('if(evening>0.5)','if(evening>0.001)')
  .replace(/}\s*$/,'c=mix(originalSky,c,evening); }');
}
