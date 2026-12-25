import {CROSSING_PORTAL} from '../yum-rimba-crossing.mjs';
import {cCross,tile} from '../block-l/placement.mjs';
import {campusSiteHeight} from '../campus-height.mjs';

// Aerial representation of the one accepted 2019/reverse-2026 walking portal.
// The photo fit already owns the registered-in-game span: do not extend, add a
// second roof, move the road, or infer an elevated deck. This distant model
// omits individual fascia ribs; its high plates, beams and extensions are
// exact walking-mesh dimensions. The same four supports continue to their
// existing lower-shelter feet; only the drawing, not collision, is emitted.
export function rimbaCrossingOverview(box,grade){
 const h=CROSSING_PORTAL,span=h.east-h.west,depth=h.south-h.north;
 const x=(h.east+h.west)/2,z=(h.north+h.south)/2,y=grade(...cCross)+h.clearance;
 const red='#98473a',cream='#c9c2ae',galv='#b8b8a7',paving='#858575';
 box(x,y+.12,z,span,.12,depth,cream);
 box(x,y+.23,z,span+.10,.11,depth+.10,red);
 for(const side of [-1,1])box(x,y+.19,z+side*(depth/2+.055),span+.13,.43,.08,red);
 for(const xx of [h.west,h.east])box(xx,y+.19,z,.075,.43,depth+.11,red);
 for(const zz of [h.north+.24,h.south-.23])box(x,y-.05,zz,span-.10,.12,.11,cream);
 for(const xx of [h.west+.14,h.east-.30])box(xx,y-.05,z,.10,.12,depth,cream);
 const westRoofBase=grade(-74.19,1.35),eastLanding=campusSiteHeight('yum-c-landing')+tile;
 // Source-matched existing lower columns; these are continuations of the
 // same four support anchors, not additional independent portal legs.
 for(const pz of [.54,2.85]){
  const px=-74.19-.685,base=grade(px,pz),top=westRoofBase+2.74,H=top-base;
  box(px,(top+base)/2-.031,pz,.092,H+.064,.1,galv);
  box(px,base+.1,pz,.182,.2,.182,paving);
 }
 box(-67.97,eastLanding+1.4,2.11,.087,2.8,.087,'#e3dcca');
 box(-67.97,eastLanding+.17,2.11,.158,.34,.158,'#b2aa96');
 const rise=(px,pz,base,pad=false)=>{
  const H=y-.08-base;
  if(H<=0)throw Error('Aerial crossing portal no longer clears its existing lower wing');
  box(px,base+H/2,pz,.108,H,.108,cream);
  if(pad)box(px,base+.085,pz,.18,.17,.18,paving);
 };
 for(const pz of [.54,2.85])rise(-74.19-.685,pz,westRoofBase+2.70);
 rise(-67.97,2.11,eastLanding+2.8);
 rise(-67.97,.54,grade(-67.97,.54),true);
}
