// Illustrative weekday activity, in fractional Kuala Lumpur hours. These
// values are for ambient animation, not measurements or a class timetable.
const rhythm=[
 [0,.045],[5,.045],[6,.12],[7,.52],[8,.98],[9,.80],[10,.57],
 [11,.64],[12.5,1],[14,.72],[15,.61],[16,.72],[17,.95],
 [18,.78],[19,.55],[20,.31],[21,.18],[23,.07],[24,.045]
];
export function klHour(now=Date.now()){
 const date=new Date(now+8*3600000);
 return date.getUTCHours()+Math.floor(date.getUTCMinutes()/15)/4;
}
export function densityAt(hour,location=''){
 const h=(hour%24+24)%24;
 const i=rhythm.findIndex(([t])=>t>h);
 const [a,lo]=rhythm[i-1],[b,hi]=rhythm[i];
 const base=lo+(hi-lo)*(h-a)/(b-a);
 const peak=(time,width)=>Math.max(0,1-Math.abs(h-time)/width);
 const entrance=/gate|bus stop|citc/i.test(location);
 const food=/yum|eat|café|canteen/i.test(location);
 const sports=/court|arena|sports|pool/i.test(location);
 const boost=entrance?.23*(peak(7.75,1.75)+peak(17.5,1.5))-.23*peak(12.5,1.75)
  :food?.24*peak(12,2):sports?.22*peak(18,2):0;
 return Math.max(0,Math.min(1,base+boost));
}
export function onCampus(hour,id,location){
 // A fixed threshold per person avoids random flicker when the time changes.
 return hour==null||((id*.61803398875+.176)%1)<densityAt(hour,location);
}
