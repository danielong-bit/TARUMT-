// Short cross-sections between the fixed Arena slab, DTAR landing and
// court bench. The DEM knows the hillside, but cannot resolve either kerb.
import {smooth} from './grade-field.mjs';
import {gateAngle,gateCenter} from './gate-alignment.mjs';
import {COURT_BENCH} from './arena-court-grade.mjs';

// Constant middle grade with a tangent run-in and run-out. A full
// smoothstep here would make the footpath down from the court too steep.
function ramp(t){
 const ease=.246;
 if(t<=0)return 0;
 if(t>=1)return 1;
 if(t<ease)return t*t/(2*ease*(1-ease));
 if(t>1-ease)return 1-(1-t)**2/(2*ease*(1-ease));
 return (t-ease/2)/(1-ease);
}
const elbow=(t,r)=>t<=-r?0:t>=r?t:(t+r)**2/(4*r);

function portico(x,z,y,arena){
 // Follow the two straights and the return bend of gate6-dropoff.
 const axis=33.91+.1454*elbow(42.34-x,2.6)+.0915*elbow(x-42.34,2.6)+.683*elbow(x-56.88,3.6);
 const north=32.07+(axis-2.38-32.07)*smooth((x-26)/5)-elbow(x-52,3)*.093-elbow(x-56.88,3.6)*.683;
 const platform=.25*smooth((x-18)/12)+1.02*smooth((x-28)/18)+.62*smooth((x-43)/14);
 const along=(x-57)*.78+(z-35.24)*.626;
 const carriageway=platform-.82*smooth(along/25);
 const shelf=arena+(COURT_BENCH.y-arena)*smooth((x-25)/7.52);
 const surface=shelf+(carriageway-shelf)*ramp((z-25.94)/(north-25.94));
 const w=smooth((z-25.94)/1.2)*smooth((x-17.6)/5.4)*smooth((73-x)/9)*smooth((axis+7.4-z)/4);
 return y+(surface-y)*w;
}

export function arenaApproachGrade(x,z,y,arena,hall){
 if(x>17.6&&x<73&&z>25.94&&z<56)return portico(x,z,y,arena);
 if(x>22&&x<29&&z>-38.8&&z<-27){
  // Loft the upper footway between the existing north drive and the
  // covered hall ramp. Keep the west toe on the lower Arena slab.
  const north=hall-.82*smooth((29-x)/7);
  const t=Math.max(0,Math.min(1,(x-18.7)/9.8));
  const south=arena+(hall-arena)*(.76*t+.24*smooth(t));
  const toe=23.25+.22*(z+32);
  const bank=arena+(hall-arena)*smooth((x-toe)/3.85);
  const landing=north+(bank-north)*smooth((z+38.8)/6.45);
  const section=landing+(south-landing)*smooth((z+32.25)/5.25);
  return y+(section-y)*smooth((x-22)/2.25);
 }
 return y;
}

// Blend the three parking spaces into the drop-off lane. Keep the
// transition up to Bayu Walk behind the wheels, under the colonnade.
const c=Math.cos(gateAngle),s=Math.sin(gateAngle);
export function arenaParkingGrade(x,z,y){
 if(x<8||x>27||z<26||z>44)return y;
 const dx=x-gateCenter[0],dz=z-gateCenter[1],u=dx*c-dz*s,v=dx*s+dz*c;
 const weight=smooth((u-33)/3)*smooth((48-u)/2.7)*smooth((v+.55)/3.3)*smooth((8.4-v)/2);
 const apron=.134*smooth((u-37)/10);
 return y+(apron-y)*weight;
}
