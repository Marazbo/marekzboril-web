// Fixed public source. No question, cookies or visitor headers are forwarded.
export default async function (request) {
  if (request.method !== 'GET') return new Response(null, {status:405});
  try {
    const source = await fetch('https://www.hypoindex.cz/hypoindex-vyvoj/', {
      signal:AbortSignal.timeout(6000), redirect:'error'
    });
    if (!source.ok) throw new Error();
    const html = await source.text();
    const series = html.match(/labels:\s*\[([^\]]+)\],\s*datasets:\s*\[\{\s*label:\s*'Průměrná úrokov[aá] sazba',\s*data:\s*\[([^\]]+)\]/u);
    if (!series) throw new Error();
    const dates = series[1].split(',');
    const values = series[2].split(',');
    const period = dates.at(-1).trim().match(/^'(0[1-9]|1[0-2])\/(\d{2})'$/);
    const rate = values.at(-1).trim().match(/^'(\d{1,2}(?:\.\d{1,2})?)'$/);
    if (!period || !rate || dates.length !== values.length) throw new Error();
    const month = Number(period[1]), year = 2000 + Number(period[2]);
    const now = new Date();
    const age = (now.getUTCFullYear()-year)*12 + now.getUTCMonth()+1-month;
    if (age < 0 || age > 1 || Number(rate[1]) <= 0) throw new Error();
    return Response.json({year,month,rate:Number(rate[1])}, {
      headers:{'Cache-Control':'public, max-age=300','Netlify-CDN-Cache-Control':'public, s-maxage=3600'}
    });
  } catch {
    return new Response(null, {status:503,headers:{'Cache-Control':'no-store'}});
  }
}
