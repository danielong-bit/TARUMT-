import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import {prepareCampusRoads} from '../src/refine-road.mjs';
import {SURFACE} from '../src/campus-packs/campus-road-surfaces.mjs';

test('lite uses full-detail error for centered asphalt and thin road strokes, not a paint lift',()=>{
 const root=new T.Group();
 const entries=[[SURFACE.drive,true],[SURFACE.paint,true],[.080,true],[SURFACE.walk,false],[.178,false],[.077,false]];
 const objects=entries.map(([y],k)=>{
  const g=new T.BufferGeometry(),x=4*k;
  const p=[x,y,0,x,y,2,x+2,y,0];
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute([0,0,0,1,1,0],2));
  g.setAttribute('color',new T.Float32BufferAttribute(new Array(9).fill(1),3));
  g.setIndex([0,1,2]);
  const o=new T.Mesh(g);o.name='Campus streets / '+k+':0:0';root.add(o);return o;
 });
 const grade=(x,z)=>.016*z*(2-z);
 const lite=prepareCampusRoads(T,{roots:[root],grade,lite:true});
 const full=prepareCampusRoads(T,{roots:[root],grade,lite:false});
 entries.forEach(([y,refined],i)=>{
  const o=objects[i];assert.ok(full.has(o));
  assert.equal(lite.has(o),refined);
  assert.equal(o.geometry.index.count,3);
  if(!refined)return;
  const g=lite.get(o),p=g.attributes.position;
  assert.deepEqual(g.index.array,full.get(o).index.array);
  assert.deepEqual(p.array,full.get(o).attributes.position.array);
  for(let n=0;n<p.count;n++)assert.equal(p.getY(n),Math.fround(y));
 });
});
