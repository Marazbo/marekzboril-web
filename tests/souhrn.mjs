import test from 'node:test';
import assert from 'node:assert/strict';
import { souhrn } from '../netlify/lib/souhrn.mjs';

test('Uzavřený týden v Praze včetně změny času a chybějících dat', async()=>{
  const keys=[];
  const data=await souhrn({get:async key=>{
    keys.push(key);
    if(keys.length===2) return null;
    return {'/':{strana:4,telefon:1},'/finance/':{strana:1,pokus:2}};
  }},Date.parse('2026-03-30T05:15Z'));
  assert.equal(new Set(keys).size,7);
  assert.equal(data.od,'2026-03-23');
  assert.equal(data.do,'2026-03-29');
  assert.equal(data.dny[1].zaznam,false);
  assert.equal(data.stranky[0].podilZobrazeniProcent,80);
  assert.equal(data.stranky[1].pokus,12);
});
