import {productArt} from './deliveryArt.mjs';

export const products={
 tea:{name:'Ikat Tepi Teh Ice',note:'Ikat tepi, ais lebih!',price:'4.50',detail:'Milk tea on ice · 3 sips'},
 selipar:{name:'Selipar (Pair)',note:'Lepak mode on',price:'8.00',detail:'Blue pair · Wear with short pants'},
 umbrella:{name:'Foldable Umbrella',note:'KL hujan again?',price:'15.00',detail:'Pocket size · Open or fold by hand'},
 pants:{name:'Borrowed Long Pants',note:'Settle dress code',price:'25.00',detail:'Auto-equip · Trainers and ID included'}
};
export const flavours=['Biasa','Kurang Manis','Kaw'];
export const replies=['Thanks Auntie!','Jangan tumpah'];
export const title=o=>products[o.item].name+(o.item==='tea'?' · '+o.sugar:'');
export const stars=o=>`<div class="yy-stars" role="group" aria-label="Rate your order">${[1,2,3,4,5].map(n=>
 `<button data-rating="${n}" aria-label="${n} stars" aria-pressed="${n===o.rating}" class="${n<=o.rating?'yy-lit':''}">★</button>`
).join('')}</div>`;

const pin='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s8-8 8-13A8 8 0 1 0 4 9c0 5 8 13 8 13Z"/><circle cx="12" cy="9" r="3" fill="white"/></svg>';
function previous(o){
 return `<div class="yy-usual">${productArt(o.item,'last')}
 <div><strong>${o.delivered?'Same as usual ah?':'Order #'+o.id+' · In flight'}</strong>
 <span>${o.delivered?title(o):'Look up to catch!'}</span></div>
 ${o.delivered?'<button class="yy-again" data-reorder>Reorder</button>':'<button data-app="home">Home</button>'}</div>`;
}
function receipt(o){
 return `<section class="yy-receipt"><strong>Order #${o.id} · ${o.delivered?'Delivered':'In flight'}</strong>
 <p>Auntie · ${o.response??o.line}</p>
 <div class="yy-choice">${replies.map((text,i)=>`<button data-reply="${i}" aria-pressed="${o.reply===i}">${text}</button>`).join('')}</div>
 ${o.delivered?`<p>${o.rating?'Thanks for the '+o.rating+' stars!':'Rate your delivery'}</p>${stars(o)}`:''}</section>`;
}
export function deliveryView(order){
 const queued=order&&!order.delivered;
 return `<div class="yy">
 <div class="yy-catalog">
  <div class="yy-top"><button data-app="home" aria-label="Back to Home"><svg viewBox="0 0 20 20"><path d="m13 3-7 7 7 7"/></svg>Back</button>
  <span>${pin}TAR UMT Gate 1</span></div>
  <h2>Yum Yum <span>· Campus Airdrop</span></h2>
  ${order?previous(order):''}
  <div class="yy-tabs" role="group" aria-label="Product category">${['Popular','Drinks','Gear'].map((t,i)=>
    `<button data-category="${t}" aria-pressed="${i===0}">${t}</button>`).join('')}</div>
  <div class="yy-grid">${Object.entries(products).map(([key,p])=>
   `<button class="yy-tile" data-product="${key}" ${queued?'disabled':''}>
    ${productArt(key)}<strong>${p.name}</strong><span>${p.note}</span>
    <b>RM 0</b><i aria-hidden="true"></i></button>`).join('')}</div>
  ${order?receipt(order):''}
 </div>
 <div class="yy-overlay" hidden></div></div>`;
}
export function checkout(key,sugar){
 const p=products[key];
 return `<button class="yy-shade" data-dismiss tabindex="-1" aria-label="Dismiss"></button>
 <section class="yy-sheet" role="dialog" aria-modal="true" aria-label="${p.name}">
  <button class="yy-close" data-dismiss aria-label="Back to menu"><svg viewBox="0 0 24 24"><path d="m6 6 12 12M6 18 18 6"/></svg></button>
  <div class="yy-hero" data-product="${key}">${productArt(key,'hero')}</div>
  <div class="yy-details"><strong>${p.name}</strong><p>${p.detail}</p>
  ${key==='tea'?`<div class="yy-choice" role="group" aria-label="Tea preference">${flavours.map(v=>
   `<button data-sugar="${v}" aria-pressed="${v===sugar}">${v}</button>`).join('')}</div>`:''}
  <div class="yy-price">Total <s>RM ${p.price}</s><b>RM 0</b></div>
  <button class="yy-order" data-order="${key}">Order Now</button></div>
 </section>`;
}

// Keep the catalogue mounted so closing checkout preserves its filter and scroll position.
export function menuClick(button,sugar){
 const root=button.closest('.yy'),b=button.dataset;
 if(!root)return;
 const catalog=root.querySelector('.yy-catalog'),overlay=root.querySelector('.yy-overlay');
 if(b.category){
  root.querySelectorAll('[data-category]').forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
  root.querySelectorAll('.yy-tile').forEach(el=>{
   el.hidden=b.category!=='Popular'&&(b.category==='Drinks')!==(el.dataset.product==='tea');
  });
 }else if(b.product){
  overlay.innerHTML=checkout(b.product,sugar);overlay.hidden=false;
  catalog.inert=true;
  overlay.querySelector('.yy-close').focus({preventScroll:true});
 }else if(b.dismiss!==undefined){
  const item=overlay.querySelector('[data-order]').dataset.order;
  overlay.hidden=true;overlay.replaceChildren();catalog.inert=false;
  catalog.querySelector('[data-product="'+item+'"]').focus({preventScroll:true});
 }else if(b.sugar){
  overlay.querySelectorAll('[data-sugar]').forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
 }
}
