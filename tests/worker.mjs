import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../cloudflare/asistent.mjs';

async function chat(question, responses=[]) {
  const body=JSON.stringify({question,topic:'',search:true});
  const req=new Request('https://example.org/chat',{method:'POST',body,headers:{
    Origin:'https://marekzboril.cz','Content-Type':'application/json',
    'Content-Length':String(Buffer.byteLength(body)),'CF-Connecting-IP':'192.0.2.1'
  }});
  const res=await worker.fetch(req,{
    LIMIT:{limit:async()=>({success:true})},
    AI:{run:async()=>({response:responses.shift()})}
  });
  assert.equal(res.status,200);
  return res.json();
}
test('Rozlišení chatu, vyhledávání a odborných zdrojů bez sítě',async t=>{
  t.mock.method(globalThis,'fetch',async url=>{
    if (url.endsWith('SitemapDictionary.xml')) return new Response('<loc>https://www.banky.cz/slovnik/ltv/</loc>');
    throw Error('Síť vypnuta');
  });
  const greeting='Dobrý den, co vás zajímá?';
  assert.equal((await chat('Dobrý den',['CHAT',greeting])).reply,greeting);
  assert.equal((await chat('Jaké máte nabídky?')).listings,true);
  assert.equal((await chat('Životní pojištění')).source.name,'Swiss Life Select');
  assert.equal((await chat('Jak refinancovat hypotéku?')).source.name,'ČNB');
  assert.equal((await chat('Co je LTV?')).source.name,'Banky.cz');
  assert.equal((await chat('Kdo byl Koperník?',['Koperník'])).wiki,undefined);
});
