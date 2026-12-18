import { getStore } from '@netlify/blobs';

const paths = new Set([
  '/clanky/rezerva-na-bydleni/',
  '/finance/kalkulacky/',
  '/', '/o-mne/', '/finance/', '/reality/', '/reality/odhad-ceny/',
  '/finance/hypotecni-kalkulacka/', '/finance/hypoteky/', '/finance/investice/',
  '/finance/pojisteni/', '/caste-otazky/', '/clanky/', '/clanky/prohlidka-bytu/',
  '/clanky/porovnani-hypotek/', '/clanky/konec-fixace/', '/clanky/rezerva-a-investice/'
]);
const events = new Set(['strana', 'telefon', 'email', 'pokus']);
const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Prague' });

export default async function (request) {
  const { headers, method } = request;
  if (method !== 'POST') return new Response(null, { status: 405 });
  const origin = new URL(request.url).origin;
  if (headers.get('origin') !== origin || headers.get('sec-fetch-site') !== 'same-origin'
    || headers.get('dnt') === '1' || headers.get('sec-gpc') === '1'
    || Number(headers.get('content-length')) > 120) return new Response(null, { status: 403 });
  const [event, path, extra] = (await request.text()).split(' ');
  if (!events.has(event) || !paths.has(path) || extra !== undefined)
    return new Response(null, { status: 400 });

  // Preview and production never share counters. No public read handler.
  const production = origin === 'https://marekzboril.cz';
  const store = getStore({ name: production ? 'mz-soucty' : 'mz-test', consistency: 'strong' });
  const key = today.format(new Date()) + '.json';
  for (let attempt = 0; attempt < 4; attempt++) {
    const current = await store.getWithMetadata(key, { type: 'json' });
    const data = current?.data ?? {};
    data[path] ??= {};
    data[path][event] = (data[path][event] ?? 0) + 1;
    const condition = current ? { onlyIfMatch: current.etag } : { onlyIfNew: true };
    const result = await store.setJSON(key, data, condition);
    if (result.modified) return new Response(null, { status: 204 });
  }
  return new Response(null, { status: 503 });
}
