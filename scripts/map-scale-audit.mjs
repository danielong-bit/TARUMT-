// Reproduce the horizontal distance check from the frozen public map anchors.
// These are straight lines between mapped reference objects, not walks or a survey.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const d=JSON.parse(readFileSync(new URL('../docs/map-evidence/anchor-datum.json',import.meta.url),'utf8'));
const codes=process.argv.slice(2);
assert(codes.length%2===0,'Pass location codes in pairs');
const find=(k)=>{const q=d.anchors.find(a=>a.code===k);assert(q?.mappedReferenceLatLon?.length===2,'No comparable anchor: '+k);return q;};
const angle=Math.PI/180;
function distance(a,b){
 const p=a[0]*angle,q=b[0]*angle,dlon=(b[1]-a[1])*angle;
 return 12742017.6*Math.asin(Math.sqrt(Math.sin((q-p)*.5)**2+Math.cos(p)*Math.cos(q)*Math.sin(dlon*.5)**2));
}
for(let i=0;i<codes.length;i+=2){
 const a=find(codes[i]),b=find(codes[i+1]),[x,z]=a.modelXZ,[u,v]=b.modelXZ;
 const gameUnits=Math.hypot(x-u,z-v), mappedMetres=distance(a.mappedReferenceLatLon,b.mappedReferenceLatLon);
 console.log(JSON.stringify({a:a.code,b:b.code,gameUnits:+gameUnits.toFixed(1),mappedMetres:Math.round(mappedMetres),metresPerGameUnit:+(mappedMetres/gameUnits).toFixed(2)}));
}
