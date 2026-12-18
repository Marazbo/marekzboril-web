export async function souhrn(store,now) {
  const date = new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Prague'});
  const totals = {};
  const days = [];
  for (let n=7;n>0;n--) {
    const day = date.format(now-n*86400000);
    const data = await store.get(day+'.json',{type:'json'});
    const sum={den:day,zobrazeni:0,telefon:0,email:0,pokus:0};
    for (const [page,row] of Object.entries(data || {})) {
      const current = totals[page] ??= {zobrazeni:0,telefon:0,email:0,pokus:0};
      for (const key of Object.keys(current)) {
        const value = row[key==='zobrazeni'?'strana':key] || 0;
        current[key]+=value;
        sum[key]+=value;
      }
    }
    days.push({...sum,zaznam:Boolean(data)});
  }
  const total = Object.values(totals).reduce((a,r)=>a+r.zobrazeni,0);
  const pages = Object.entries(totals).map(([url,row])=>({url,...row,
    podilZobrazeniProcent:total?Math.round(row.zobrazeni*1000/total)/10:0
  })).sort((a,b)=>b.zobrazeni-a.zobrazeni);
  return {od:days[0].den,do:days[6].den,
    poznamka:'Kliknutí ani pokus o odeslání nepotvrzují získání klienta. Chybějící den nemusí znamenat nulovou návštěvnost.',
    dny:days,stranky:pages};
}
