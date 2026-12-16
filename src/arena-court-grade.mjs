import {smooth} from './grade-field.mjs';

// The two neighbouring legacy slabs share one hardcourt bench. In game units,
// not measured ground levels. Short northern fade clears DTAR; the uphill side
// needs a wider transition to meet the original eastern bank without a cliff.
export const COURT_BENCH=Object.freeze({x:46.91,z:12.84,w:28.78,d:26.20,y:4.2});
export function arenaCourtHeight(x,z,y){
 if(x<=25||x>=78.5||z<=-6.4||z>=35.1)return y;
 const a=Math.max((32.52-x)/7.52,(x-61.30)/17.2,0);
 // Shorten the north-west transition to leave the old steep embankment
 // outside this fit. The east interval remains longer beside the bypass.
 const north=4.18+1.96*smooth((x-30)/14);
 const b=Math.max((-.26-z)/north,(z-25.94)/9.16,0);
 if(a>=1||b>=1)return y;
 if(!a&&!b)return COURT_BENCH.y;
 return y+(COURT_BENCH.y-y)*(1-smooth(a))*(1-smooth(b));
}
