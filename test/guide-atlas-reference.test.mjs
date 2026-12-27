import test from 'node:test';
import assert from 'node:assert/strict';
import {atlasTools} from '../src/guide-map-panel.mjs';
function node(tag,cls='',text=''){
 cls=cls??'';const props={},classes=new Set(cls.split(' ').filter(Boolean)),events={};
 const o={tag,cls,textContent:text,children:[],style:{},hidden:false,disabled:false,scrollTop:0,scrollLeft:0,
  append(...els){this.children.push(...els)},setAttribute(k,v){props[k]=String(v)},getAttribute(k){return props[k]},
  addEventListener(k,v){(events[k]??=[]).push(v)},querySelector(){return null},focus(){},
  classList:{toggle(k,v){v?classes.add(k):classes.delete(k)},contains:k=>classes.has(k)},
  click(){for(const cb of events.click??[])cb({preventDefault(){}})},
  fire(k,e){for(const cb of events[k]??[])cb(e)}
 };return o;
}
const find=(root,cls)=>root.cls?.split(' ').includes(cls)?root:root.children.map(n=>find(n,cls)).find(Boolean);
const byText=(root,text)=>root.textContent===text?root:root.children.map(n=>byText(n,text)).find(Boolean);
test('original map is an optional separate view that zooms, fits, closes and resets without invoking travel',()=>{
 const dialog=node('dialog'),svg=node('svg'),list=node('ul'),head=node('header'),top=node('div'),mapPane=node('div'),body=node('div');
 const n=()=>node('div');let arrivals=0;
 const atlas=atlasTools({dialog,svg,list,head,top,mapPane,body,last:n(),note:n(),disclaimer:n(),credits:n(),playerNote:n(),notice:n(),dom:node,create:(tag)=>node(tag),frames:{west:[0,0,100,100],east:[100,0,100,100]},groups:[],arrive:()=>arrivals++,referenceUrl:'./map-previews/official-campus-map.webp'});
 const ref=find(body,'atlas-reference'),button=find(top,'atlas-ref-toggle'),scroll=find(ref,'atlas-reference-scroll'),img=scroll.children[0];
 assert(ref.hidden);assert.equal(img.src,undefined);
 button.click();assert(!ref.hidden);assert.equal(button.getAttribute('aria-expanded'),'true');assert.equal(img.src,'./map-previews/official-campus-map.webp');
 const buttons=find(ref,'atlas-reference-buttons'),plus=buttons.children[1],fit=buttons.children[2];
 plus.click();assert.equal(img.style.width,'140%');assert.equal(img.classList.contains('fit'),false);fit.click();assert.equal(img.style.width,'100%');assert(img.classList.contains('fit'));
 let cancelled=false;dialog.fire('cancel',{preventDefault(){cancelled=true;}});assert(cancelled);assert(ref.hidden);button.click();atlas.closed();assert(ref.hidden);assert.equal(arrivals,0);
});
