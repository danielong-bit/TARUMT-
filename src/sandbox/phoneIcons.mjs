import crest from '../assets/tarcapp.png?inline';

// Filled marks share the same 64-unit optical bounds in the grid and dock.
const art={
 feed:`<path d="M49 22C44 7 16 7 14 30c-2 27 29 29 35 15 6-15-19-22-23-11-3 9 13 12 14-2 1-11-10-13-15-7"
   fill="none" stroke="white" stroke-width="4.3" stroke-linecap="round"/>`,
 delivery:`<path d="M10 31h44c-1 10-8 17-15 18H25c-9-2-14-9-15-18M23 51h18v3H23z"/>
 <path d="M21 26q-4-3-1-7t0-6m12 12q-4-3-1-7t0-8m12 16q-4-3-1-7t0-6" fill="none" stroke="white" stroke-width="3.5" stroke-linecap="round"/>
 <path d="M17 35q2 7 10 9" fill="none" stroke="#ff7742" stroke-width="3" stroke-linecap="round"/>`,
 wear:`<path d="M26 20a6 6 0 1 1 9 5l-3 2v3L11 42q-4 4 2 5h38q6-1 2-5L32 30" fill="none" stroke="white" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,
 shuttle:`<rect x="17" y="42" width="7" height="12" rx="3"/><rect x="40" y="42" width="7" height="12" rx="3"/>
 <rect x="14" y="10" width="36" height="38" rx="8"/><g fill="#0a7ff5"><rect x="18" y="20" width="28" height="14" rx="3"/><rect x="24" y="14" width="16" height="3" rx="1.5"/><circle cx="21" cy="41" r="3"/><circle cx="43" cy="41" r="3"/></g>`,
 messages:`<path d="M32 11C2 11 2 37 17 45l-4 9 13-6C62 54 66 11 32 11Z"/>`,
 gallery:`<path fill="#191c24" d="M10 25q0-5 5-5h5l4-6h16l4 6h5q5 0 5 5v20q0 5-5 5H15q-5 0-5-5Z"/>
 <circle cx="32" cy="34" r="14" fill="#090a0c" stroke="#888e98" stroke-width="1.7"/>
 <circle cx="32" cy="34" r="10" fill="#243653"/><circle cx="32" cy="34" r="6" fill="#060c22"/>
 <circle cx="28" cy="30" r="3" fill="#87caff"/><circle cx="37" cy="38" r="2" fill="#b0a3ff"/><circle cx="47" cy="25" r="2.5" fill="#ffd67a"/>`,
 settings:`<g fill="#535967">${Array.from({length:12},(_,i)=>'<rect x="29" y="8" width="6" height="11" rx="1.4" transform="rotate('+30*i+' 32 32)"/>').join('')}
 <circle cx="32" cy="32" r="19"/><circle cx="32" cy="32" r="12" fill="#e1e5e9"/><circle cx="32" cy="32" r="8" fill="#707580"/><circle cx="32" cy="32" r="5" fill="#c5c9d0"/></g>`
};
export const apps=[
 ['feed','Confessions'],['delivery','Yum Yum'],['wear','Wardrobe'],['shuttle','Shuttle'],
 ['messages','Messages'],['gallery','Camera'],['settings','Settings'],['campus','TARCApp']
];
export function appTile(id,badge=0,dock=false){
 const title=apps.find(a=>a[0]===id)[1];
 const picture=id==='campus'?'<img alt="" src="'+crest+'">':
  '<svg aria-hidden="true" viewBox="0 0 64 64">'+art[id]+'</svg>';
 return `<button data-app="${id}" aria-label="${title}"><i>${picture}${badge?'<b>'+badge+'</b>':''}</i>${dock?'':'<span>'+title+'</span>'}</button>`;
}
