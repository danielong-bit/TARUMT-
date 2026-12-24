import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {loadingStage,updateLoading,loadingMarkup} from '../src/loading-screen.mjs';
const text=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('real scene milestones advance monotonically and do not claim a completed load',()=>{
 const messages=['Loading buildings…','Loading streets…','Preparing terrain…','Loading Jalan Malinja…','Preparing campus views…','Preparing graphics…'];
 const stages=messages.map(loadingStage);
 assert.deepEqual(stages.map(s=>s.step),[1,2,3,4,5,6]);
 assert.ok(stages.every(s=>s.step<s.total&&s.zh));
 assert.equal(loadingStage('not a known stage'),null);
});
test('status and accessible stage progress update together and reset for a new entry',()=>{
 const status={},progress={value:0,max:7,setAttribute(k,v){this[k]=v;}},label={};
 const box={dataset:{},querySelector(s){return ({'.campus-loading-status':status,'progress':progress,'.campus-loading-step':label})[s];}};
 updateLoading(box,'Loading streets…',{lang:'zh'});
 assert.equal(status.textContent,'正在载入道路…');
 assert.equal(progress.value,2);
 assert.equal(label.textContent,'02 / 07');
 updateLoading(box,'Entering campus…',{lang:'zh',reset:true});
 assert.equal(progress.value,0);
 assert.equal(status.textContent,'正在进入校园…');
});
test('all dynamic entry and first-frame cards share the branded logo and status markup',()=>{
 const markup=loadingMarkup('data:image/webp;base64,TEST',{lang:'zh'});
 assert.match(markup,/<img[^>]+alt="TAR UMT"/);
 assert.match(markup,/<progress[^>]+max="7"/);
 assert.match(markup,/campus-loading-status/);
 assert.match(text('src/overview/ui.mjs'),/loadingMarkup\(crest/);
 assert.match(text('src/overview/portal.mjs'),/loadingMarkup\(crestFile/);
 assert.match(text('index.html'),/id="loading-view"[\s\S]*?gate-tar-umt\.webp/);
});
