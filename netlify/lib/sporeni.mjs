const names = new Map(Object.entries({
  mbank:'mBank','trinity-bank':'Trinity Bank','raiffeisen-bank':'Raiffeisenbank',
  'vseobecna-uverova-banka':'VÚB','fio-banka':'Fio banka','air-bank':'Air Bank',
  'jt-banka':'J&T Banka',csob:'ČSOB',creditas:'Banka CREDITAS','partners-banka':'Partners Banka',
  oberbank:'Oberbank','komercni-banka':'Komerční banka','ceska-sporitelna':'Česká spořitelna',
  'moneta-money-bank':'MONETA Money Bank','unicredit-bank':'UniCredit Bank',
  'volksbank-raiffeisenbank-nordoberpfalz-eg':'Volksbank Raiffeisenbank Nordoberpfalz'
}));
const text = s=>s.replace(/<[^>]*>/g,'').replace(/&nbsp;|&#160;/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
export function compareSavings(html) {
  const table=html.match(/<table[^>]*>([\s\S]*?)<\/table>/)?.[1] || '';
  const headers=[...table.matchAll(/<th\b[^>]*>([\s\S]*?)<\/th>/g)].map(m=>text(m[1]));
  const amounts=[100000,400000,1000000];
  if(headers.slice(-3).join('|')!=='Úrok 100 000 Kč|Úrok 400 000 Kč|Úrok 1 mil. Kč') throw Error('columns');
  const notes=html.match(/<strong>Ostatní<\/strong>([\s\S]*?)<\/tr>/)?.[1] || '';
  const terms=new Map([...notes.matchAll(/<td data-p="(\d+)">([\s\S]*?)<\/td>/g)].map(m=>[m[1],text(m[2])]));
  const rows=[];
  for(const [,row] of table.matchAll(/<tr\b([^>]*>[\s\S]*?)<\/tr>/g)){
    if(row.includes('<th ') || row.includes('href="/druzstevni-zalozny/')) continue;
    const slug=row.match(/href="\/banky\/([a-z0-9-]+)\/"/)?.[1];
    const id=row.match(/data-id="(\d+)"/)?.[1];
    const bank=names.get(slug);
    const cells=[...row.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/g)].map(m=>m[1]);
    const product=text(cells[1]?.match(/<strong>([^<]+)<\/strong>/)?.[1] || '');
    if(!bank || !id || !product || cells.length!==7) throw Error('row');
    if(/junior|děti|dětsk|cizí měně|výpověd|pro mladé/i.test(product)) continue;
    const rates=cells.slice(-3).map(cell=>{
      const value=text(cell);
      if(value==='-' || value==='N/A') return null;
      if(!/^\d{1,2},\d{1,2} ?%$/.test(value)) throw Error('rate');
      return parseFloat(value.replace(',','.'));
    });
    const detail=terms.get(id)||'';
    const note=detail.length<=210 && detail!=='-' && !/https?:|www\.|[<>@]/i.test(detail)?detail:'';
    rows.push({bank,product,rates,note});
  }
  return amounts.map((amount,i)=>{
    const valid=rows.filter(r=>r.rates[i]>0).sort((a,b)=>b.rates[i]-a.rates[i]);
    if(new Set(valid.map(r=>r.bank)).size<5) throw Error('incomplete');
    const rate=valid[0].rates[i];
    return {amount,rate,leaders:valid.filter(r=>r.rates[i]===rate).map(({bank,product,note})=>({bank,product,note}))};
  });
}
