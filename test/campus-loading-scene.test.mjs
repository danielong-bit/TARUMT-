import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import config from '../vite.config.mjs';

const plugin=config.plugins.find(p=>p.name==='tar-umt-opening');
const html=plugin.transformIndexHtml(readFileSync(new URL('../index.html',import.meta.url),'utf8'));
const intro=html.slice(0,html.indexOf('</dialog>'));

test('the KL scene and the emblem can share one offline document without SVG ID collisions',()=>{
 const ids=new Set();
 for(const [,id] of intro.matchAll(/ id="([^"]+)"/g)){
  assert.ok(!ids.has(id),'duplicate '+id);
  ids.add(id);
 }
 for(const [,id] of intro.matchAll(/(?: href="|url\()#([^")]+)/g))assert.ok(ids.has(id),'missing '+id);
 const scene=intro.slice(intro.indexOf('<div class="kl-scene"'));
 for(const name of ['kl-skyline','kl-body','kl-kerb','kl-cat','kl-heart'])assert.ok(scene.includes('class="'+name+'"'),name);
 assert.doesNotMatch(scene,/<(?:img|image|script|foreignObject)\b| href="(?!#)|url\((?!#)|<!--campus-/);
});

test('the cat responds during streaming, ignores repeated taps and yields to skip when ready',()=>{
 let jumps=0,hearts=0,busy=false;
 const cat={animate(){jumps++;}};
 const heart={animate(){hearts++;busy=true;},getAnimations(){return busy?[{}]:[];}};
 const view={showModal(){this.open=true;},querySelector:s=>({'.kl-cat':cat,'.kl-heart':heart})[s]};
 const pet={};
 const elements={'loading-view':view,'kl-pet':pet,'loading-retry':{}};
 const script=html.match(/<\/dialog>\s*<script>([\s\S]*?)<\/script>/)[1];
 runInNewContext(script,{document:{getElementById:id=>elements[id]},window:{addEventListener(){}}});
 assert.ok(view.open);
 pet.onclick();pet.onclick();
 assert.deepEqual([jumps,hearts],[1,1]);
 busy=false;
 view.onclick=()=>{view.open=false;};
 pet.onclick();view.onclick();
 assert.deepEqual([jumps,hearts],[1,1]);
 assert.equal(view.open,false);
});
