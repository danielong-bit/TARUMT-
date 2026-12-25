// Worker route. Only submission is public. Never serve uploaded bytes as HTML.
export async function reportApi(request,bucket,owner){
 const url=new URL(request.url),method=request.method;
 const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
 const fail=status=>json({error:status},status);
 if(method!=='POST'&&!owner)return fail(403);
 if(!bucket)return fail(503);
 if(method!=='GET'&&(request.headers.get('origin')!==url.origin||request.headers.get('content-type')!=='application/json'))return fail(403);
 const id=url.searchParams.get('id'),prefix='issues/';
 const states=['New','In progress','Resolved'];
 const summary=r=>({state:r.state,date:r.date,preview:Array.from(r.item.note).slice(0,64).join(''),place:Array.from(r.item.place).slice(0,35).join('')});
 async function save(key,r,etag){
  const info=btoa(unescape(encodeURIComponent(JSON.stringify(summary(r)))));
  return bucket.put(key,JSON.stringify(r),{customMetadata:{info},onlyIf:etag?{etagMatches:etag}:{etagDoesNotMatch:'*'}});
 }
 try{
  if(method==='POST'){
   if(Number(request.headers.get('content-length'))>7400000)return fail(413);
   const raw=await request.text();
   if(raw.length>7400000)return fail(413);
   const item=JSON.parse(raw);
   if(!validReport(item)||typeof item.photo!=='string'&&item.photo!=null||!item.scene.startsWith('data:image/jpeg;base64,/9j/')||item.photo&&!item.photo.startsWith('data:image/jpeg;base64,/9j/'))return fail(400);
   const key=prefix+await fingerprint(item.id+':'+item.scene+':'+item.note+':'+item.photo+JSON.stringify(item.marks));
   await save(key,{item,date:Date.now(),state:states[0]});
   return json({received:true},201);
  }
  if(method==='GET'&&!id){
   const page=await bucket.list({prefix,limit:100,include:['customMetadata'],cursor:url.searchParams.get('cursor')||undefined});
   return json({rows:page.objects.map(o=>({id:o.key.slice(prefix.length),...JSON.parse(decodeURIComponent(escape(atob(o.customMetadata.info))))})),cursor:page.truncated?page.cursor:null});
  }
  if(!/^[a-f0-9]{64}$/.test(id))return fail(400);
  const obj=await bucket.get(prefix+id);
  if(!obj)return fail(404);
  const r=await obj.json();
  if(method==='GET')return json(r);
  if(method!=='PATCH')return fail(405);
  const {state}=await request.json();
  if(!states.includes(state))return fail(400);
  r.state=state;
  if(!await save(prefix+id,r,obj.etag))return fail(409);
  return json({state});
 }catch(err){return fail(err instanceof SyntaxError?400:503);}
}
