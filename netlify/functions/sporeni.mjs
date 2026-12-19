import { compareSavings } from '../lib/sporeni.mjs';
// Fixed public comparison. No question, amount, cookies or client headers.
export default async function (request) {
  if(request.method!=='GET') return new Response(null,{status:405});
  try {
    const res=await fetch('https://www.banky.cz/prehled-a-porovnani/sporici-ucet/',{
      redirect:'error',signal:AbortSignal.timeout(7000)
    });
    if(!res.ok) throw Error();
    const rows=compareSavings(await res.text());
    return Response.json({rows,checked:Date.now()},{headers:{
      'Cache-Control':'public, max-age=300','Netlify-CDN-Cache-Control':'public, s-maxage=3600'
    }});
  } catch {
    return new Response(null,{status:503,headers:{'Cache-Control':'no-store'}});
  }
}
