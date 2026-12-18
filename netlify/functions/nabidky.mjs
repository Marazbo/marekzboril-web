// Only titles and IDs on the public broker profile. Never infer availability.
export default async function (request) {
  if (request.method !== 'GET') return new Response(null,{status:405});
  try {
    const res = await fetch('https://swisslife-reality.cz/marek.zboril', {
      redirect:'error',signal:AbortSignal.timeout(6000)
    });
    if (!res.ok) throw new Error();
    const html = await res.text();
    if (!/<h1[^>]*>\s*Marek Zbořil\s*<\/h1>/i.test(html)) throw new Error();
    const items = [];
    for (const match of html.matchAll(/<a[^>]+href="\/bo\/(\d+)\?agent_urlName=marek\.zboril"[^>]*>([\s\S]*?)<\/a>/g)) {
      const title = match[2].match(/<h2[^>]*>([^<]+)<\/h2>/)?.[1];
      if (!title || items.some(item=>item.id===match[1])) continue;
      items.push({id:match[1],title:title.replace(/&#(\d{1,5});/g,(_,n)=>String.fromCharCode(Number(n)))
        .replace(/&amp;/g,'&').replace(/\bm2\b/g,'m²').trim().slice(0,160)});
      if (items.length===6) break;
    }
    if (!items.length) throw new Error();
    return Response.json(items,{headers:{'Cache-Control':'public, max-age=120','Netlify-CDN-Cache-Control':'public, s-maxage=900'}});
  } catch {
    return new Response(null,{status:503,headers:{'Cache-Control':'no-store'}});
  }
}
