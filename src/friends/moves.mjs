// Room snapshots own the roster. Until the next snapshot each colour slot
// belongs to one player. WebSocket delivers both message types in order.
export const movementProtocol='moves-v1';

// [slot] means the player opened the map. Otherwise the row carries position
// in millimetres, heading in 0.0001 radians, motion and year. Server-side
// arrivals always use the original unrounded coordinates.
export function moveRow({color,pose:p}){
 return p?[color,Math.round(p.x*1000),Math.round(p.y*1000),Math.round(p.z*1000),
  Math.round(p.yaw*10000),Number(p.moving),p.era]:[color];
}

export function applyMoves(state,packet){
 const players=state.players.slice();
 for(const row of packet.moves){
  const [slot,x,y,z,yaw,moving,era]=row;
  const index=players.findIndex(p=>p.color===slot);
  if(index<0)continue;
  const pose=row.length===1?null:{x:x/1000,y:y/1000,z:z/1000,yaw:yaw/10000,moving:!!moving,era};
  players[index]={...players[index],pose};
 }
 const arrived=players.filter(p=>packet.arrived.includes(p.color)).map(p=>p.id);
 return {...state,players,arrived};
}
