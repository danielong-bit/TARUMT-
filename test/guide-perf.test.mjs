import test from 'node:test';
import assert from 'node:assert/strict';
import {atlasTools} from '../src/guide-map-panel.mjs';

function element(){
 const events={},attrs={};
 return {style:{},children:[],classList:{toggle(){}},
  append(...nodes){this.children.push(...nodes);},
  setAttribute(k,v){attrs[k]=v;},
  getAttribute(k){return attrs[k];},
  addEventListener(k,fn){events[k]=fn;},
  key(key){events.keydown({key,preventDefault(){},stopPropagation(){}});},
 };
}

test('Places lays out pins once per scale, even after many key pans and reopens',()=>{
 const dialog=element(),svg=element(),groups=[];
 let writes=0,reads=0;
 Object.defineProperties(svg,{
  clientHeight:{get(){reads++;return 400;}},
  clientWidth:{get(){reads++;return 600;}},
 });
 for(let id=0;id<40;id++){
  const pin=element();
  pin.setAttribute=k=>{if(k==='transform')writes++;};
  groups.push({pin,label:element(),x:id%8*60,y:Math.floor(id/8)*50,stop:{id,label:'Gate 1'}});
 }
 const atlas=atlasTools({dialog,svg,groups,frames:{west:[0,0,500,300]},dom:element,create:element,
  top:element(),body:element(),list:element(),mapPane:element(),disclaimer:element(),note:element()});
 dialog.open=false;
 atlas.setRegion('west');
 assert.equal(writes,0);
 dialog.open=true;atlas.opened();
 assert.equal(writes,40);
 dialog.open=false;atlas.closed();atlas.setRegion('west');
 dialog.open=true;atlas.opened();
 assert.equal(writes,40);
 svg.key('+');
 assert.equal(writes,80);
 const before=reads,view=svg.getAttribute('viewBox');
 for(let i=0;i<41;i++)svg.key(i%2?'ArrowLeft':'ArrowRight');
 assert.notEqual(svg.getAttribute('viewBox'),view);
 assert.equal(writes,80);
 assert.equal(reads,before);
 svg.key('Home');
 assert.equal(writes,120);
 assert.equal(svg.getAttribute('viewBox'),'0 0 500 300');
});
