import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {bake,withBaker} from './bake.mjs';
import {sampleBlend,sampleProbe} from './probes.mjs';

const geometry = {bounds:[-.1,-.1,.1,.1],size:[2,2],y:1,spp:768,bounces:3};
const present = {sun:[-1,1,.5],sunColor:[2,3,4],sky:[.45,.5,.7]};
const config = {...geometry,timelines:{present}};
withBaker(exe=>{
  const render = scene=>bake(scene,exe).timelines.present;
  const empty = render(config);
  assert.deepEqual(empty.rgb,Array(4).fill(present.sky).flat(),'Open field should integrate exactly to sky, not sky+sun');
  assert.equal(empty.stats.paths,3072);
  assert.equal(empty.stats.segments,3072);
  const wall = {min:[1,0,-80],max:[2,40,80],albedo:[1,.2,0]};
  const noSky = {present:{...present,sky:[0,0,0],sunColor:[2,2,2]}};
  const redWall = render({...config,timelines:noSky,boxes:[wall],bounces:1});
  assert(redWall.rgb[0]>.1 && Math.abs(redWall.rgb[0]*.2-redWall.rgb[1])<1e-6 && redWall.rgb[2]===0,'Bounce must carry surface color');
  const dark = render({...config,boxes:[wall],timelines:noSky,bounces:0});
  assert(dark.rgb.every(c=>c===0),'No sun on primary');
  const behind = render({...config,boxes:[wall],timelines:{present:{...noSky.present,sun:[1,1,0]}},bounces:1});
  assert(behind.rgb.every(c=>c===0),'Sun behind wall cannot light the camera-facing side');
  const white = {min:[-8,3,-8],max:[8,4,8],albedo:[.85,.85,.85]};
  const overhang = {...config,boxes:[white],ground:[.9,.9,.9]};
  const noBounce = render({...overhang,bounces:0});
  const one = render({...overhang,bounces:1});
  const three = render(overhang);
  assert(noBounce.rgb[0]<.05,'Roof must block most incident sky');
  assert(one.rgb[0]<three.rgb[0] && three.stats.meanLuminanceByDepth[2]>0 && three.stats.meanLuminanceByDepth[3]>0,'Later bounces must contribute');
  assert.deepEqual(three,render(overhang),'Same scene and seed must be reproducible');
  const solid = render({...config,boxes:[{min:[-1,0,-1],max:[1,5,1],albedo:[.1,.1,.1]}]});
  assert.equal(solid.stats.relocated,4,'Probes inside solids must be moved');
  assert.throws(()=>render({...config,boxes:[{...wall,max:[0,3,4]}]}),/extent/);
  assert.throws(()=>render({...config,spp:-1}),/spp/);
  const sample = {size:[2,2],bounds:[10,-10,20,10],timelines:{
    present:{rgb:[1,0,0, 0,1,0, 0,0,1, 2,1,1]},after:{rgb:Array(12).fill(0)}}};
  assert.deepEqual(sampleProbe(sample,'present',10,-10),[1,0,0]);
  assert.deepEqual(sampleProbe(sample,'present',20,-10),[0,1,0]);
  assert.deepEqual(sampleProbe(sample,'present',20,10),[2,1,1]);
  assert.deepEqual(sampleProbe(sample,'present',-100,50),[0,0,1]);
  assert.deepEqual(sampleProbe(sample,'present',15,0),[.75,.5,.5]);
  assert.deepEqual(sampleBlend(sample,.5,15,0),[.375,.25,.25]);
  const scene=JSON.parse(readFileSync(new URL('./scene.json',import.meta.url)));
  const cached=JSON.parse(readFileSync(new URL('./irradiance.json',import.meta.url)));
  const fresh=bake(scene,exe);
  assert.deepEqual(JSON.parse(JSON.stringify(fresh)),cached,'Checked-in probe cache differs from rebake');
  for (const key of ['present','after']) {
    const {stats,rgb}=cached.timelines[key];
    assert.equal(stats.paths,cached.spp*cached.size[0]*cached.size[1]);
    assert.equal(cached.bounces,5);
    assert.equal(stats.meanLuminanceByDepth.length,6);
    assert(stats.meanLuminanceByDepth.every(value=>value>0));
    assert(stats.meanLuminanceByDepth[2]>0 && stats.meanLuminanceByDepth[3]>0);
    assert(new Set(rgb).size>100,'Spatial field is unexpectedly flat');
  }
  assert.notDeepEqual(cached.timelines.present.rgb,cached.timelines.after.rgb);
  console.log('Passed: skylight integral, spectral bounce, sun orientation, overhang, depth contributions, relocation, invalid input, sampling, interpolation, scene cache and both timelines.');
});
