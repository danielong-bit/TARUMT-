import {RIMBA_ARRIVAL} from './campus-packs/rimba.mjs';

// These indices are persisted across visits. Append new letters at the end.
const notes=[
 ['A spare bus ticket',
  'The ink has faded except for the number 2. On the back, someone wrote, “I missed three shuttles that day. I wanted to keep talking to you.”'],
 ['A Yum Yum receipt',
  'Two iced teas, one plate of rice. A pencil line splits the total in half. Below it, in another hand, “Next lunch is on me. Same tree?”'],
 ['A pressed leaf',
  'The leaf has turned to lace. You hold it up to the light. Through a gap in its veins, a fresh green leaf hangs from the same branch.']
];

export const letter=Object.freeze({
 title:'Under the Rimba Tree',
 place:'The Rimba',
 visit:'rimba',
 near(p){
  if(p?.supportId!=='ground')return false;
  const dx=p.x-RIMBA_ARRIVAL.x,dz=p.z-RIMBA_ARRIVAL.z;
  return dx*dx+dz*dz<=9;
 },
 question:'At the garden walk, you find an empty envelope marked “Open in 2126”. What will you leave inside?',
 choices:Object.freeze(notes.map(([item])=>item)),
 read(index){return Number.isInteger(index)?notes[index]?.[1]??'':'';}
});
