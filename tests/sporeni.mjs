import test from 'node:test';
import assert from 'node:assert/strict';
import {compareSavings} from '../netlify/lib/sporeni.mjs';
import handler from '../netlify/functions/sporeni.mjs';

const banks=['mbank','fio-banka','csob','trinity-bank','air-bank','creditas','artesa'];
const html='<table><tr><th data-type="a">Úrok 100 000 Kč</th><th>Úrok 400 000 Kč</th><th>Úrok 1 mil. Kč</th></tr>'+
  banks.map((bank,id)=>'<tr data-id="'+id+'"><td><a href="/'+(id===6?'druzstevni-zalozny':'banky')+'/'+bank+'/"></a></td>'+
    '<td><strong>'+(id===5?'Dětské konto':'Účet')+'</strong></td><td></td><td></td>'+
    [0,1,2].map(n=>'<td><strong>'+(id>=5?9:n===id||n===2&&id===3?4:1)+',15&nbsp;%</strong></td>').join('')+'</tr>').join('')+
  '</table><tr><td><strong>Ostatní</strong></td><td data-p="1">Pět plateb</td></tr>';
test('Rozliší vklady, shodu, záložnu, dětský produkt i poznámku podle ID',()=>{
  const rows=compareSavings(html);
  assert.deepEqual(rows.map(r=>r.leaders.map(l=>l.bank)),[['mBank'],['Fio banka'],['ČSOB','Trinity Bank']]);
  assert.equal(rows[1].leaders[0].note,'Pět plateb');
  assert.equal(rows[0].rate,4.15);
  for(const changed of [html.replace('400 000','200 000'),html.replace('4,15','?'),html.replace('mbank','unknown')])
    assert.throws(()=>compareSavings(changed));
});
test('Pevná URL, bez předání dat a bez odhadování při chybě',async t=>{
  t.mock.method(globalThis,'fetch',async(url,opts)=>{
    assert.equal(url,'https://www.banky.cz/prehled-a-porovnani/sporici-ucet/');
    assert.equal(opts.headers,undefined);
    assert.equal(opts.body,undefined);
    return new Response(html);
  });
  assert.equal((await handler({method:'GET'})).status,200);
  assert.equal((await handler({method:'POST'})).status,405);
  globalThis.fetch.mock.mockImplementation(async()=>new Response('error'));
  assert.equal((await handler({method:'GET'})).status,503);
});
