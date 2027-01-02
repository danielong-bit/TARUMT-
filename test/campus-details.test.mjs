import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {CharacterAdapter} from '../src/sandbox/characterAdapter.mjs';
import {broom} from '../src/sandbox/streetProps.mjs';
import {portrait} from '../src/sandbox/portraits.mjs';

test('campus ID and both phone owners have different drawn portraits',()=>{
 const ids=['Campus player','Mei','Dan'].map(n=>portrait(n,'ta-portrait'));
 assert.equal(new Set(ids).size,3);
 for(const svg of ids)assert.match(svg,/<svg[^>]*class="ta-portrait".*<path/);
});

test('broom stays attached to the left hand and follows the floor during patrol and retrieval',t=>{
 const a=new CharacterAdapter({role:'cleaner'});t.after(()=>a.dispose());
 const sweep=broom(a),brush=a.root.getObjectByName('Cleaner · broom');
 a.root.position.set(3,-.718,5);a.root.scale.setScalar(.94);
 for(const motion of ['Sweep','Retrieve','Walk']){
  a.play(motion,true);
  for(let i=0;i<60;i++){
   a.root.rotation.y+=.025;a.update(1/60,.7);sweep(i/60);
   const tip=brush.localToWorld(new Vector3(0,1.0095,0));
   assert.ok(Math.abs(tip.y-a.root.position.y)<.04);
   assert.ok(brush.getWorldPosition(new Vector3()).distanceTo(a.sockets.left.getWorldPosition(new Vector3()))<.001);
  }
 }
});
