// Foot position and support must both match the guide landing. This keeps
// the activities out of adjacent corridors and the street above Block L.
function atFloor(id,x,y,z,radius){
 return p=>p?.supportId===id&&Math.abs(p.y-y)<.1&&Math.hypot(p.x-x,p.z-z)<=radius;
}

const dishes=['Nasi lemak','Chicken rice','Vegetarian noodles'];

export const activities=[
 {
  id:'class',title:'Attend finance class',place:'DK 2 · Lecture room',visit:'dk2',
  near:atFloor('dk2-front',-157.4806,-.427874,-27.1846,3.2),
  question:'You save RM200 at 5% annual interest. How much interest do you earn in one year?',
  choices:['RM5','RM10','RM210'],
  result(index){
   if(index===1)return {complete:true,text:'Correct! RM200 × 0.05 = RM10 in interest. Class dismissed!'};
   return {complete:false,text:index===2?'RM210 is the total balance. Subtract the RM200 you started with.':'Try multiplying RM200 by 0.05.'};
  }
 },
 {
  id:'lunch',title:'Pick your lunch',place:'Yum Yum · Dining hall',visit:'round-tables',
  near:atFloor('yum-hall',-46.31,-.718,-3.75,5),
  question:'What would you like for lunch at Yum Yum?',
  choices:dishes,
  result(index){
   if(!Number.isInteger(index)||index<0||index>=dishes.length)return {complete:false,text:'Pick a dish first.'};
   return {complete:true,text:dishes[index]+' served! You take a seat at a round table.'};
  }
 }
];
