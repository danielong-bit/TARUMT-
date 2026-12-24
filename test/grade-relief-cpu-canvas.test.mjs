import assert from 'node:assert/strict';
import test from 'node:test';
import {addReliefLayer} from '../src/grade-contours.mjs';

test('relief image uses CPU-readable canvas without changing source pixels, dimensions or SVG',()=>{
 const width=2,height=2,rgba=new Uint8ClampedArray([30,40,60,0,71,105,93,225,23,43,37,97,45,56,67,255]);
 const shade={width,height,rgba,bounds:[10,20,14,24]},paths=[{major:true,d:'M1 2L3 4'},{major:false,d:'M5 6L7 8'}];
 const state={};
 const node=(name)=>({name,attrs:{},children:[],setAttribute(k,v){this.attrs[k]=String(v);},append(x){this.children.push(x);}});
 const doc={createElementNS(_ns,name){return node(name);},createElement(name){
  assert.equal(name,'canvas');
  const canvas={width:0,height:0,getContext(type,options){
   assert.equal(type,'2d');assert.deepEqual(options,{willReadFrequently:true});
   return {createImageData(w,h){assert.deepEqual([w,h],[width,height]);return {data:new Uint8ClampedArray(w*h*4)};},
    putImageData(image,x,y){assert.deepEqual([x,y],[0,0]);state.pixels=image.data.slice();}};
  },toDataURL(mime){assert.equal(mime,'image/png');assert.deepEqual([canvas.width,canvas.height],[width,height]);return 'data:image/png;base64,proof';}};
  return canvas;
 }};
 const svg={ownerDocument:doc,prepend(layer){state.layer=layer;}};
 const layer=addReliefLayer(svg,paths,shade,(x,z)=>[x*2,z*3]);
 assert.strictEqual(state.layer,layer);
 assert.deepEqual(state.pixels,rgba);
 assert.deepEqual(layer.attrs,{class:'guide-relief','aria-hidden':'true','pointer-events':'none'});
 assert.deepEqual(layer.children[0].attrs,{x:'20',y:'60',width:'8',height:'12',href:'data:image/png;base64,proof',class:'guide-relief-shade',opacity:'.96',preserveAspectRatio:'none'});
 assert.deepEqual(layer.children.slice(1).map(x=>x.attrs),[{d:'M1 2L3 4',class:'major'},{d:'M5 6L7 8',class:'minor'}]);
});
