export default {
 fetch(request,env){
  const {pathname,origin,hostname}=new URL(request.url);
  if(pathname==='/api/notices'){
   if(request.method!=='GET'&&(request.method!=='PUT'||request.headers.get('Origin')!==origin))return new Response(null,{status:403});
   return env.ROOMS.getByName('notices-'+hostname).fetch(request);
  }
  if(pathname!=='/api/friends'&&pathname!=='/api/friends/online')return env.ASSETS.fetch(request);
  if(request.method!=='GET')return new Response(null,{status:405});
  if(pathname==='/api/friends'&&(request.headers.get('Origin')!==origin||
     request.headers.get('Sec-Fetch-Site')==='cross-site'))return new Response(null,{status:403});
  return env.ROOMS.getByName(hostname).fetch(request);
 }
};
