// node scripts/compact-paths.mjs paths.json > src/overview/path-data.mjs
// Discard sampled links unused by any shortest route to a published entrance.
import {readFileSync} from 'node:fs';
const {stops,rows}=JSON.parse(readFileSync(process.argv[2],'utf8'));
const active=new Set(),links=rows.map(()=>new Set()),roads=rows.map(()=>[]);
rows.forEach(([x,z,c,...next],i)=>{
 for(const j of next){
  const [u,v,k]=rows[j],cost=Math.hypot(x-u,z-v)*(k+c)/2;
  roads[i].push([j,cost]);roads[j].push([i,cost]);
 }
});
for(const start of Object.values(stops)){
 const prev=[],open=new Set([start]),dist=new Float64Array(rows.length).fill(Infinity);
 dist[start]=0;
 while(open.size){
  let i=null;
  for(const j of open)if(i===null||dist[j]<dist[i])i=j;
  open.delete(i);
  for(const [j,d] of roads[i])if(dist[j]>dist[i]+d){
   prev[j]=i;dist[j]=dist[i]+d;open.add(j);
  }
 }
 for(const [key,target] of Object.entries(stops)){
  if(!Number.isFinite(dist[target]))throw Error('Unreachable stop '+key);
  for(let i=target;i!==start;i=prev[i]){
   const j=prev[i];active.add(i);active.add(j);
   links[Math.min(i,j)].add(Math.max(i,j));
  }
 }
}
const ids=[...active].sort((a,b)=>a-b);
const remap=new Map(ids.map((id,i)=>[id,i]));
for(const key in stops)stops[key]=remap.get(stops[key]);
console.log('// Generated from the 2026 scene. See scripts/bake-paths.mjs and compact-paths.mjs.');
console.log('export const graph={stops:'+JSON.stringify(stops)+',rows:[');
for(const i of ids)console.log(JSON.stringify([...rows[i].slice(0,3),...[...links[i]].map(id=>remap.get(id))])+',');
console.log(']};');
