const money = new Intl.NumberFormat('cs-CZ',{style:'currency',currency:'CZK',maximumFractionDigits:0});
function factor(rate,years) {
  const monthly=rate/1200;
  return monthly ? -Math.expm1(-12*years*Math.log1p(monthly))/monthly : 12*years;
}
const valuesByPlan = new Map();
const plans = {
  dostupnost: {
    title:'Kolik si mohu půjčit?',
    fields:[['Únosná měsíční splátka (Kč)',16000,1,10000000],['Roční úrok (%)',5,0,50],['Doba splácení (roky)',30,1,50]],
    result:([amount,rate,years])=>[['Orientační výše úvěru',amount*factor(rate,years)],['Při sazbě o jeden bod vyšší',amount*factor(rate+1,years)]],
    note:'Počítám se stejnou sazbou po celou dobu, bez poplatků a pojištění. Banka posoudí také příjmy, další závazky a hodnotu zástavy. Výsledek neznamená schválení úvěru.',
    link:'/finance/hypoteky/',more:'Jak řešit hypotéku'
  },
  refinancovani:{
    title:'Vyplatí se změnit banku?',
    fields:[['Zbývající dluh (Kč)',3000000,1,100000000],['Zbývající splatnost (roky)',20,1,50],['Nabídka stávající banky (% ročně)',5,0,50],['Nová nabídka (% ročně)',4.7,0,50],['Jednorázové náklady změny (Kč)',6000,0,10000000]],
    result:([debt,years,oldRate,newRate,fees])=>{
      const a=debt/factor(oldRate,years), b=debt/factor(newRate,years);
      return [['Splátka u stávající banky',a],['Splátka po změně',b],['Měsíční rozdíl ve prospěch změny',a-b],['Za první rok po odečtení nákladů',12*(a-b)-fees]];
    },
    note:'Záporný rozdíl znamená vyšší výdaje po změně. Porovnávám odchozí platby při stejné splatnosti a sazbách platných alespoň rok. Nezohledňuji rozdíl zůstatků dluhu ani průběžné poplatky.',
    link:'/clanky/konec-fixace/',more:'Co si zjistit před koncem fixace'
  },
  investice:{
    title:'Jak může růst pravidelná investice?',
    fields:[['Vklad na konci měsíce (Kč)',2000,1,1000000],['Doba investování (roky)',15,1,60],['Modelový roční výnos (%)',4,-30,30]],
    result:([amount,years,rate])=>{
      const r=Math.log1p(rate/100);
      const total=amount*12*years;
      return [['Celkem vložíte',total],['Modelová hodnota',r ? amount*Math.expm1(r*years)/Math.expm1(r/12) : total]];
    },
    note:'Model počítá se stálým výnosem bez daní, inflace a poplatků. Skutečná hodnota kolísá a můžete dostat zpět méně, než vložíte. Zkuste i záporný výnos.',
    link:'/finance/investice/',more:'Jak začít investovat'
  },
  rezerva:{
    title:'Jak velkou rezervu potřebuji?',
    fields:[['Nutné měsíční výdaje (Kč)',25000,1,10000000],['Počet měsíců bez příjmu',4,1,120],['Dostupné úspory (Kč)',60000,0,100000000]],
    result:([amount,months,saved])=>[['Cílová rezerva',amount*months],['Zbývá odložit',Math.max(0,amount*months-saved)]],
    note:'Do úspor započítejte jen peníze, které máte po ruce a nejsou určené na plánované výdaje.',
    link:'/clanky/rezerva-na-bydleni/',more:'Co patří do výdajů domácnosti'
  }
};
const select=document.querySelector('#plan');
const fields=document.querySelector('#fields');
const results=document.querySelector('#results');
function calculate() {
  valuesByPlan.set(select.value, Array.from(fields.querySelectorAll('input'),input=>input.value));
  const values=Array.from(fields.querySelectorAll('input'),input=>{
    const clean=input.value.trim().replace(/[ \u00a0\u202f]/g,'').replace(',','.');
    const n=Number(clean);
    const valid=/^-?\d+(\.\d{1,3})?$/.test(clean) && n>=Number(input.dataset.min) && n<=Number(input.dataset.max)
      && (input.dataset.decimal==='true' || Number.isInteger(n));
    input.setAttribute('aria-invalid',String(!valid));
    const error=document.getElementById(input.id+'-error');
    error.hidden=valid;
    if (valid) input.removeAttribute('aria-describedby');
    else input.setAttribute('aria-describedby',error.id);
    return valid ? n : NaN;
  });
  results.replaceChildren();
  if (values.some(Number.isNaN)) {
    const first=fields.querySelector('[aria-invalid=true]');
    results.textContent=first.labels[0].textContent+': '+first.title;
    return;
  }
  for(const [name,value] of plans[select.value].result(values)){
    const row=document.createElement('div');
    const label=document.createElement('dt'),sum=document.createElement('dd');
    label.textContent=name;
    sum.textContent=money.format(Math.round(value) || 0);
    row.append(label,sum);
    results.append(row);
  }
}
function show() {
  select.value=Object.hasOwn(plans,location.hash.slice(1)) ? location.hash.slice(1) : 'dostupnost';
  const plan=plans[select.value];
  document.querySelector('#plan-title').textContent=plan.title;
  document.querySelector('#note').textContent=plan.note;
  const more=document.querySelector('#more');
  more.href=plan.link;
  more.textContent=plan.more+' →';
  fields.replaceChildren();
  for(const [i,[text,value,min,max]] of plan.fields.entries()){
    const label=document.createElement('label'),input=document.createElement('input');
    const decimal=text.includes('%');
    input.inputMode=decimal?'decimal':'numeric';
    input.value=valuesByPlan.get(select.value)?.[i] ?? String(value).replace('.',',');
    input.id='plan-field-'+i;
    const error=document.createElement('small');
    error.id=input.id+'-error';
    const range=min.toLocaleString('cs-CZ')+' až '+max.toLocaleString('cs-CZ');
    input.title=decimal ? 'Zadejte číslo v rozsahu '+range+' (nejvýše 3 desetinná místa).'
                        : 'Zadejte celé číslo v rozsahu '+range+'.';
    error.textContent=input.title;
    Object.assign(input.dataset,{min,max,decimal});
    label.append(text,input);
    fields.append(label,error);
  }
  if (['dostupnost','refinancovani'].includes(select.value)) {
    const rate=fields.querySelectorAll('input')[select.value==='dostupnost'?1:3];
    const use=document.createElement('button'),status=document.createElement('p');
    use.type='button';
    use.textContent=select.value==='dostupnost'?'Použít sazbu Hypoindexu':'Použít Hypoindex pro novou nabídku';
    status.setAttribute('role','status');
    use.onclick=async()=>{
      use.disabled=true;
      status.textContent='Ověřuji sazbu…';
      const original=rate.value;
      try {
        const response=await fetch('/.netlify/functions/hypoindex',{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(9000)});
        if (!response.ok) throw Error();
        const data=await response.json();
        if (!Number.isInteger(data.month)||data.month<1||data.month>12||!Number.isInteger(data.year)||!Number.isFinite(data.rate)||data.rate<=0||data.rate>30) throw Error();
        if (!use.isConnected) return;
        const link=document.createElement('a');
        link.href='https://www.hypoindex.cz/';
        link.textContent='Swiss Life Hypoindex';
        status.replaceChildren(link,' · '+data.month+'/'+data.year+' · '+data.rate.toLocaleString('cs-CZ')+' % ročně. Průměrná nabídková sazba se může lišit od vaší nabídky.');
        if (rate.value===original) {
          rate.value=String(data.rate).replace('.',',');
          calculate();
        }
      } catch {
        status.textContent='Sazbu se nepodařilo ověřit. Zadejte prosím vlastní.';
      } finally { use.disabled=false; }
    };
    fields.append(use,status);
  }
  calculate();
}
select.onchange=()=>{location.hash=select.value;};
window.addEventListener('hashchange',show);
fields.oninput=calculate;
show();
