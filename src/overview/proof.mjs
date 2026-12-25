// Derived from the game itself so corrections can be checked without a 3D camera.
import {roundBends} from './approaches.mjs';
import {perimeter} from './perimeter.mjs';
import {arenaWorld,roofEdge,trackRing,arena} from './arena-plan.mjs';
import {pagar,bayCount,bayPoint,bayDepth} from './arena-access.mjs';
const palette={sport:'#087e7c',study:'#2860a2',gate:'#117e50',food:'#b2541e',book:'#754aab',hall:'#754aab',office:'#465785',home:'#835544',park:'#377331',bus:'#0a697a'};
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export function checkMap(plan,draft=false){
 const x=u=>Math.round((u+325)*3),y=v=>Math.round((v+155)*3)+106;
 const parts=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2160 1770" width="2160" height="1770" font-family="Arial, sans-serif" fill="#1a364e">',
 '<rect width="2160" height="1770" fill="#fff"/>',
 '<text x="46" y="64" font-size="38" font-weight="bold">TAR UMT  /  Kuala Lumpur</text>',
 '<text x="2100" y="62" text-anchor="end" font-size="26">'+(draft?'Local draft':'Game model')+'    ·    Aerial reference plan    /    '+plan.places.length+' locations</text>',
 '<rect x="36" y="100" width="2088" height="1014" rx="14" fill="#e9f0df"/><clipPath id="bounds"><rect x="36" y="100" width="2088" height="1014" rx="14"/></clipPath><g clip-path="url(#bounds)">'];
 const poly=arr=>arr.map(([u,v])=>x(u)+','+y(v)).join(' ');
 for(const [kind,pts,width] of plan.roads){
  parts.push('<polyline points="'+poly(kind==='road'?roundBends(pts,6):pts)+'" stroke="'+(kind==='road'?'#b9c4c5':'#fff')+'" stroke-linejoin="round" stroke-linecap="round" stroke-width="'+(width*3)+'" fill="none"/>');
 }
 parts.push('<polyline points="'+poly(perimeter)+'" stroke="#008ff0" stroke-linejoin="round" stroke-dasharray="12 5" stroke-width="3" fill="none"/>');
 function box(p,color,w=p.w,d=p.d){
  parts.push('<rect transform="translate('+x(p.x)+' '+y(p.z)+') rotate('+(-p.yaw*180/Math.PI||0)+')" x="'+(-1.5*w)+'" y="'+(-1.5*d)+'" width="'+w*3+'" height="'+d*3+'" fill="'+color+'" stroke="#fff" stroke-width="2"/>');
 }
 for(const b of plan.wings)box(b,b.roof==='hostel'?'#e8be7e':'#8fa6b6');
 for(const b of plan.pools)box(b,'#36aacc');
 for(const b of plan.courts)box(b,'#77bda6',b.width,b.depth);
 for(const [path,color] of [[roofEdge,'#cad1d4'],[trackRing(arena.lanes).map(p=>arenaWorld(...p)),'#cf7959'],[trackRing(0).map(p=>arenaWorld(...p)),'#55a97e']])
  parts.push('<polygon points="'+poly(path)+'" fill="'+color+'"/>');
 for(let i=0;i<bayCount;i++)parts.push('<polygon points="'+poly([bayPoint(i),bayPoint(i,bayDepth),bayPoint(i+1,bayDepth),bayPoint(i+1)])+'" fill="#889499" stroke="#fff"/>');
 parts.push('<polyline points="'+poly(pagar)+'" fill="none" stroke="#47565a" stroke-width="2"/>');
 for(const t of plan.trees??[])parts.push('<circle cx="'+x(t.x)+'" cy="'+y(t.z)+'" r="6" fill="#508456"/>');
 parts.push('</g><text x="2030" y="175" font-size="21" text-anchor="middle">N</text><path d="M2030 188l-14 44 14-9 14 9Z"/>');
 const entries=[...plan.places].sort((a,b)=>(a.baseX??a.x)-(b.baseX??b.x));
 entries.forEach((p,i)=>{
  const k=String(i+1).padStart(2,'0'),tone=palette[p.kind];
  const badge=(u,v)=>'<g transform="translate('+u+' '+v+')"><circle r="16" fill="'+tone+'" stroke="white" stroke-width="2"/><text fill="white" text-anchor="middle" font-size="16" font-weight="bold" y="5">'+k+'</text></g>';
  const left=59+Math.floor(i/14)*417,top=1160+i%14*39;
  parts.push(badge(x(p.x),y(p.z)),badge(left,top),'<text x="'+(left+27)+'" y="'+(top+7)+'" font-size="19">'+escape(p.title+(p.title===p.label||p.label.length>22?'':'  /  '+p.label))+'</text>');
 });
 parts.push('<text x="45" y="1736" font-size="18" fill="#637c87">TAR UMT KL  ·  2026    /    Numbers ordered west to east. Terrain, building heights and routes are scaled for the game; for model reference only.</text></svg>');
 return parts.join('');
}
export function fadeLabel(distance,priority){
 const end=priority===2?980:priority===1?635:469;
 const t=Math.min(1,Math.max(0,(end-distance)/133));
 return t*t*(3-2*t);
}
