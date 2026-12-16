// Block L and Bayu edge in the game frame. See docs/BLOCK-L-REFERENCES.md.
// These are walkable approximations, not survey coordinates or access claims.
export const anchor=Object.freeze([-49.75,6.16]);
export const roadApron=.2, top=-.85, tile=.132;
export const branch=Object.freeze({
  cPad:[-69.4,4.36,9,10.7,4.4],
  yardPad:[-57.14,25.44,6.00,1.8,5.2],
  // Keep the two unequal rectangles: a single wider pad distorts the C slope.
  front:[-48.87,3.42,16.32,34.04,7.5],
  rear:[-53.25,-14.86,16.5,17.4,6.25]
});
export const blockLPads=sample=>[
  ['yum-yum',...branch.front,top],
  ['yum-rear',...branch.rear,top],
  ['yum-c-landing',...branch.cPad,sample(-88.4,0)],
  ['yum-yard-landing',...branch.yardPad,sample(-59.04,23.72)]
];
export const riseWest=Object.freeze({id:'yum-west',x:-60.965,z:8.11,w:7.87,d:2.32});
export const riseYard=Object.freeze({id:'yum-yard',x:-55.77,z:22.49,w:2.04,d:4.10});
export const threshold=Object.freeze({x:-42.48,z:17.45,yaw:.69,pitch:.115,supportId:'yum-foyer'});
export const bayuRoof=Object.freeze({x:-35.84,z:7.10,angle:.193,scale:.678});
export const mainCross=Object.freeze([-36.20,7.33]);
export const cCross=Object.freeze([-70.91,2.65]);
export const forecourt=Object.freeze([[-40.78,8.06],[-41.45,7.70],[-43.51,7.23],[-44.49,7.10],[-46.29,6.04],[-49.75,6.16],[-54.12,5.87],[-55.42,7.35],[-56.54,8.11]]);
export const cLeg=Object.freeze([[-74.50,-.34],[-74.04,-.34],[-74.04,2.65],cCross,[-66.87,3.15],[-66.97,8.11],[-65.05,8.11]]);
export const arenaLeg=Object.freeze([forecourt[0],mainCross,[-31.54,6.11],[-30.30,6],[-30.30,0],[-26.80,0]]);
