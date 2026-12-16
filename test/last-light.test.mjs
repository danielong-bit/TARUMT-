import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {SKY,trackLap} from '../src/sports-plan.mjs';
import {fitRain,standLights} from '../src/last-light.mjs';

test('switching levels reuses one target, covers all eight lanes and restores the street mesh',()=>{
 const shape=new T.CircleGeometry(1);
 const mirror=new Reflector(shape,{textureWidth:16,textureHeight:16});
 const target=mirror.getRenderTarget();
 mirror.material.uniforms.opacity={value:0};
 const setRoof=fitRain(T,mirror,new T.Texture());
 const offset=.78735;
 setRoof(true,offset);
 assert.match(mirror.material.fragmentShader,/if\(onDeck\)/);
 assert.equal(mirror.material.uniforms.onDeck.value,true);
 assert.ok(mirror.position.y>offset+SKY.slab+.016&&mirror.position.y<offset+SKY.roof);
 const box=new T.Box3().setFromObject(mirror);
 for(let lane=1;lane<=8;lane++)for(const [x,z] of trackLap(lane)){
   assert.ok(x>box.min.x&&x<box.max.x&&z>box.min.z&&z<box.max.z);
 }
 setRoof(false,0);
 assert.equal(mirror.material.uniforms.onDeck.value,false);
 assert.equal(mirror.geometry,shape);
 assert.equal(mirror.getRenderTarget(),target);
 mirror.dispose();
});

test('the seven working canopy lamps fade with the era and switch off downstairs',()=>{
 const arena=new T.Group(),tick=standLights(T,arena);
 const lamps=arena.children[0];
 assert.equal(lamps.geometry.attributes.position.count,7);
 tick(true,.5,true,720);
 assert.equal(lamps.material.uniforms.power.value,.5);
 assert.ok(lamps.visible&&lamps.material.depthTest);
 for(const state of [[true,1,true],[false,0,true],[true,0,false]]){
  tick(...state,720);
  assert.equal(lamps.visible,false);
 }
});
