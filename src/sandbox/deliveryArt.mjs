// Small vector product illustrations shared by the catalogue and the checkout.
function paint(name,colors,x=100,y=30){
 return `<linearGradient id="@${name}" x2="${x}%" y2="${y}%">${colors.split(' ').map((color,i,a)=>
  `<stop offset="${i/(a.length-1)}" stop-color="#${color}"/>`).join('')}</linearGradient>`;
}
const tea=paint('tea','a84613 ed8c32 ffbb5e da6414 9d390f',99,12)+paint('film','ffffff f3dcbb ffffff f4cdb3 ffffff')+`
 <path d="M62 41Q24 3 52 5T67 41" stroke="#ef313b" fill="none" stroke-width="3.5"/>
 <path d="M92 80 117 8h8l-24 78" fill="#118271"/><path d="m98 74 22-65" stroke="#9bf5cc" stroke-width="2"/>
 <ellipse cx="121" cy="8" rx="4.1" ry="1.6" fill="#075146"/>
 <path d="M62 33Q81 46 132 34l-9 67 6 21-13-1q-32 10-56 1l-11 1 7-23-4-51Z" fill="url(#@film)" fill-opacity=".54" stroke="#dba577" stroke-width="1.6"/>
 <path d="M55 60Q79 49 128 56l-8 47 5 16-12-1q-26 10-49 1h-11l6-17Z" fill="url(#@tea)"/>
 <ellipse cx="91" cy="59" rx="36" ry="8" fill="#b95218"/>
 <path d="m98 56 7-20 8-1-7 23Z" fill="#199d87"/>
 ${[[60,52,17],[78,49,-12],[92,56,21],[107,48,-5],[80,69,12],[108,76,23],[64,85,11]].map(([x,y,r],i)=>
 `<g transform="translate(${x} ${y}) rotate(${r} 7 6)" opacity="${i<4?.8:.35}">
 <rect width="15" height="13" rx="3" fill="#ffd998" stroke="#ffedc1"/>
 <path d="M2 10V3h10" fill="none" stroke="#fff" stroke-width="2.4"/></g>`).join('')}
 <path fill="#fff" opacity=".56" d="m62 38 6 66-7-15-6-39Zm60 5-9 67 6-17 9-53ZM57 117l21-7-12 7Zm55-9 10 9-15-3Z"/>
 <path d="M61 33q15 13 70 2M62 43l7 12m52 8-4 16m-48 26 2 6" fill="none" stroke="white" stroke-width="3"/>
 <path d="m62 36-10-8 3 12-11 10 17-5 3-4 12-6Z" fill="#ed3342"/>
 <rect x="54" y="36" width="14" height="6" rx="3" fill="#ff6156"/>`;
const slippers=paint('foam','135bb9 228ef0 0b4bae')+paint('strap','a2f6ff 34cdff 0e75ce',70,90)+
 [-1,1].map(side=>`<g transform="translate(${90+side*28} 67) scale(${side} 1) rotate(10)">
 <path d="M-20-40Q-18-59 3-54Q31-49 23-16L16 28Q16 58-4 58Q-24 59-19 29Z" fill="#082e77"/>
 <path d="M-20-44Q-18-63 3-58Q31-53 23-20L16 24Q16 54-4 54Q-24 55-19 25Z" fill="url(#@foam)" stroke="#76daff" stroke-width="2"/>
 <path d="M-14-38q3-17 17-15Q24-49 18-20L11 23Q10 48-4 48Q-19 48-14 23Z" fill="none" stroke="#61bdff" stroke-width="2" stroke-dasharray="1 3"/>
 <path d="M-16 8q-3-22 12-37Q19-19 17 6" stroke="#0b3e89" stroke-width="9" fill="none"/>
 <path d="M-16 3Q-19-23-4-33Q19-23 17 2" stroke="url(#@strap)" stroke-width="9" fill="none"/>
 <path d="M-18-6Q-18-21-4-36Q14-26 18-9" stroke="#c4fcff" stroke-width="2.2" fill="none"/>
 <circle cx="-4" cy="-32" r="4" fill="#fcf5c6"/>
 <path d="M-8 22h8m-8 5h8" stroke="#b3efff" stroke-width="3"/></g>`).join('');
const umbrella=paint('violet','a778ff 7a47d9 422694',30,100)+paint('lilac','e4d5ff af8afb 7553d2',0,100)+`
 <g transform="rotate(-17 90 70)">
 <path d="M90 11v101a12 12 0 0 0 24 0v-4" fill="none" stroke="#35295a" stroke-width="7" stroke-linecap="round"/>
 <path d="M90 71v32" stroke="#c7b8de" stroke-width="4"/>
 <path d="M25 72Q32 20 90 17Q149 21 155 72Q140 58 126 72Q104 60 90 75Q70 60 54 72Q41 60 25 72" fill="url(#@violet)"/>
 <path d="M25 72Q32 20 90 17Q54 36 54 72Q41 60 25 72M90 17Q128 37 126 72Q104 60 90 75Z" fill="url(#@lilac)"/>
 <path d="M32 55Q47 23 87 19Q62 34 57 51Q70 29 92 19" fill="#fff" opacity=".35"/>
 <path d="M90 17q32 15 36 55" stroke="#efddff" stroke-width="1.4" fill="none"/>
 <circle cx="90" cy="16" r="4.3" fill="#ffa528"/></g>
 <path d="M39 38l-7 6m20-23-7 6m93 56-7 6m16 7-7 6" fill="none" stroke="#9263db" stroke-width="4" stroke-linecap="round"/>`;
const pants=paint('denim','234567 466991 244768 1b304c',95,10)+`
 <g transform="rotate(9 90 70)">
 <path d="M57 13h66l12 108-32 3-14-66-11 66-32-3Z" fill="url(#@denim)"/>
 <path d="M58 13h64v12H58Zm32 40-3 2-14 67 6 1Zm22 69 16-2-11-64Z" fill="#142d48"/>
 <path d="M57 24h66m-19 1q3 14 22 16M75 25q-3 13-20 16M96 24v20l-7 6V24m-24 24-8 54m59-54 8 54" fill="none" stroke="#becee3" stroke-width="1.5" stroke-dasharray="3 1.6"/>
 <path d="M67 12v15m46-15v15m-67 90 33 3m24 0 33-3" stroke="#58799a" stroke-width="6"/>
 <circle cx="90" cy="19" r="3.2" fill="#ffc054"/>
 <path d="M67 44l4-6 4 6-4 3Zm43 0 2-5 3 4-2 3Z" fill="#e5b672"/></g>`;
const tissue=paint('tissue','92ecdc 56d3c5 1cb9ab 17979b',70,20)+`
 <g transform="rotate(-11 90 72)">
 <path fill="#168a90" d="M28 62l20-19h102l4 53-22 23H31z"/>
 <path fill="#bcfff1" d="M28 62l20-19h102l-20 20z"/>
 <rect x="28" y="61" width="105" height="58" rx="6" fill="url(#@tissue)"/>
 <path fill="#06787f" d="M55 54q0-7 44-6t24 7q-41 5-68-1"/>
 <path fill="#fff" d="M64 54Q74 44 59 26q13-8 27-4l24-12q14 15 7 36l-6 8Z"/>
 <path fill="#cfe7ed" d="M82 53Q96 36 86 22q20 17 8 31M110 54l7-23-1 18Z"/>
 <path fill="#fff" opacity=".42" d="M29 91q12 25 48 14t55-6v15q0 4-5 4H32q-3 0-3-5Z"/>
 <g fill="white" transform="translate(52 86)">${[0,72,144,216,288].map(a=>'<ellipse cy="-8" rx="4.5" ry="7" transform="rotate('+a+')"/>').join('')}<circle r="5" fill="#ffbd43"/></g>
 <text font-family="system-ui" x="70" y="91" font-weight="800" font-size="16" fill="#075566">Soft</text></g>`;
const art={tea,selipar:slippers,umbrella,pants,tissue};
export function productArt(item,slot='tile'){
 return `<svg class="yy-art" aria-hidden="true" viewBox="0 0 180 140">
 <ellipse cx="90" cy="128" rx="46" ry="6" fill="#3b2720" opacity=".1"/>
 ${art[item].replaceAll('@','yy-'+slot+'-')}</svg>`;
}
