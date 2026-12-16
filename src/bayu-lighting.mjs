// Three anchored fixtures at the existing festoon strings, just below each housing.
// Dusk retains two low-power lamps; direct light and the offline bounce use the same data.
export const bayuLights=[
 {position:[0,3.339,17.8],day:26,dusk:9.5},
 {position:[0,3.339,.3],day:33,dusk:12.8},
 {position:[0,3.409,-14.2],day:28,dusk:0},
];
export const bayuRadius=13.5,bayuDecay=1.76,bayuDayColor=0xfff3df,bayuDuskColor=0xffbf82;
export function bakeDuskLights(T){
 return bayuLights.filter(lamp=>lamp.dusk>0).map(lamp=>[
  ...lamp.position,...new T.Color(bayuDuskColor).multiplyScalar(lamp.dusk).toArray(),bayuRadius,bayuDecay
 ]);
}
