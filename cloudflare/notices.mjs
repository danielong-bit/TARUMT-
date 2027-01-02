import key from './notice-public.json';
const headers={'Cache-Control':'no-store'};
export async function notices(request,storage){
 const reply=(data,status=200)=>Response.json(data,{status,headers});
 if(request.method==='GET')return reply(await storage.get('board')??{revision:0,items:[]});
 if(request.method!=='PUT')return reply({},405);
 const size=Number(request.headers.get('Content-Length'));
 if(!size||size>10000)return reply({},413);
 try{
  const {payload,signature}=await request.json();
  if(typeof payload!=='string'||typeof signature!=='string')return reply({},400);
  const pub=await crypto.subtle.importKey('jwk',key,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
  const ok=await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},pub,
   Uint8Array.from(atob(signature),c=>c.charCodeAt(0)),new TextEncoder().encode(payload));
  if(!ok)return reply({},403);
  const {host,revision,action,title,body,credit,id}=JSON.parse(payload);
  if(host!==new URL(request.url).hostname)return reply({},403);
  const board=await storage.get('board')??{revision:0,items:[]};
  if(board.revision!==revision)return reply({},409);
  if(action==='remove'){
   if(!board.items.some(n=>n.id===id))return reply({},404);
   board.items=board.items.filter(n=>n.id!==id);
  }else if(action==='post'&&typeof title==='string'&&title.trim()&&title.length<=80&&
    typeof body==='string'&&body.trim()&&body.length<=800&&typeof credit==='string'&&credit.length<=200){
   board.items.unshift({title,body,credit,id:crypto.randomUUID(),date:Date.now()});
   board.items=board.items.slice(0,20);
  }else return reply({},400);
  board.revision++;
  await storage.put('board',board);
  return reply(board);
 }catch{return reply({},400);}
}
