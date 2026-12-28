// Share the slow gust envelope across the entire campus. Phase modulation
// changes the breeze's pace without a new noise texture or per-tree work.
export function sampleBreeze(out,time,reduce){
 if(reduce)return out.set(0,0);
 const gust=Math.sin(time*.73)+.5*Math.sin(time*1.61);
 return out.set(time*1.3+.31*gust,.73+.18*gust);
}
