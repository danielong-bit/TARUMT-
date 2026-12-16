import {readFileSync} from 'node:fs';
const data=JSON.parse(readFileSync(new URL('./rimba-walks.json',import.meta.url),'utf8'));
export const RIMBA_ROUTES=Object.freeze(Object.fromEntries(data.walks.map(({id,points})=>[id,points])));
export const RIMBA_VIEWS=Object.freeze(data.views);
