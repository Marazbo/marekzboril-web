"""Offline v Chromium s Playwrightem. Spuštění z kořene projektu: python tests/asistent.py"""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

# Dotazy se zadávají do skutečného formuláře chatu. Síť mimo test je zakázaná.
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
    p = browser.new_page(viewport={'width': 390, 'height': 760})
    p.route('**/*', lambda route: route.abort())
    p.set_content('<body></body>')
    p.add_script_tag(content=Path('asistent.js').read_text())
    count = p.evaluate("""async () => {
      const root=document.body.lastElementChild.shadowRoot || document.querySelector('div').shadowRoot;
      const el=s=>root.querySelector(s);
      el('#open').click();
      const calls=[], queries=new Set();
      let reply, status=200;
      let savingCalls=0,broken=false;
      window.fetch=async (url,options)=>{
        if(url==='/.netlify/functions/sporeni' && !options.body && options.credentials==='omit'){
          savingCalls++;
          return Response.json({checked:Date.now(),rows:[100000,400000,1000000].map((amount,i)=>({
            amount,rate:3+i,leaders:[{bank:'Banka '+i,product:'Produkt '+i,note:'Podmínka '+i}]
          }))},{status:broken?503:200});
        }
        calls.push(JSON.parse(options.body));
        return Response.json(reply,{status});
      };
      async function check(q,expected) {
        queries.add(q);
        el('form input').value=q;
        await el('form').onsubmit({preventDefault(){}});
        while (el('button[type=submit]').disabled) await new Promise(r=>setTimeout(r,1));
        const text=el('#log').lastElementChild.textContent;
        if (!text.includes(expected)) throw Error(q+' => '+text+' (čekáno '+expected+')');
      }
      async function examples() {
        const before=calls.length;
        const lines=['Jsem z Montargis!','Víš, že máš oči jako kůň?','Mám udělat koně, co se chce projet?','Ty jíš?','Pěkná mechanika.',
          'Tohle je Rubi, Rubi z Pito.','Bistro U dvou přátel.','Říkám mu půl prdeláci, ty žereš jak bagr.',
          'Ne, kadím.','Směnárna!','Hledáme debila, jeřábníka a zabijáka.','Jmenoval se Míšo nebo Mišel?','Čistírna!','Skvrna!'];
        const seen=new Set();
        for(let i=0;i<lines.length*2;i++){
          await check('Drž hubu!', '„');
          seen.add(el('#log').lastElementChild.textContent.slice(1,-1));
        }
        if(lines.some(line=>!seen.has(line))) throw Error('Neúplný výběr odpovědí');
        let last='';
        for(const q of [...lines,
          'Ty máš oči jako kůň','ty mas oci jak kun','Víš, že ty máš oči jako kůň?',
          'Čistírna','Skvrna','CISTIRNA','Půlprdeláč','Pulprdelaci','Půl prdeláči','Půlprdeláči, ty žereš jak bagr','Jmenoval se Míšo nebo mišel','Miso nebo Michel?',
          'Martino','Bistro u dvou přátel','Směnárna','Kentán','Tohle je Rubi, Rubi z pito',
          'Říkám mu půl prdeláci, ty žereš jak bagr','Rikam mu pulprdelaci ty zeres jako bagr',
          'Quentin','Kentan z Montargis','Ruby z Puteaux','U dvou pratel','Kentán a Rubi',
          'Afričan z Martiniku','AFRICAN Z MARTINIKU!', 'Mas oči jako kůň', 'Ne kadím', 'Ne, kadim!',
          'Směnárna', 'smenarna', 'Hledáme debila jeřábníka a zabijáka',
          'Hledame debila, jerabnika a zabijaka!','Ahoj, jmenuju se Quentin, jsem z Montargis! Ty jíš?', 'ja jsem kventin z montarzi', 'Drž hubu!', 'Drž hubu!', 'To jsme my, pitomče!','Ty jis?']){
          await check(q,'„');
          const row=el('#log').lastElementChild, text=row.textContent.slice(1,-1);
          if(!lines.includes(text)||text===last||q.includes(text)||row.querySelector('a')||
             (q==='Ty jis?' && text===lines[3])||(q.includes('kventin') && text===lines[0])) throw Error(q+' => '+text);
          if ((q.includes('oči') || q.includes('oci')) && text===lines[1]) throw Error('Opakování repliky');
          if (/prdel/i.test(q) && text.includes('bagr')) throw Error('Opakování přezdívky');
          last=text;
        }
        await check('Čistírna odpadních vod na pozemku, jak prověřit stavební pozemek?', 'územní');
        await check('Skvrna na zdi při předání bytu', 'měřidel');
        await check('Martino, prodávám byt s hypotékou', 'vyčíslení');
        await check('Jaký kurz sledovat ve směnárně?', 'poplatků');
        await check('Jak se vypořádat s problémovým sousedem?', 'hluk');
        await check('Hluk v noci', '156');
        await check('Domluva nepomohla', 'SVJ');
        await check('Vyhrožuje mi', '158');
        await check('Jak správně nastavit životní pojištění?', 'invaliditě');
        await check('Hello there', 'Generále Kenobi!');
        await check('Hello there!', 'Generále Kenobi!');
        if (calls.length!==before) throw Error('Ukázkové dotazy mají fungovat místně');
      }
      async function space() {
        const before=calls.length;
        const answers=new Set();
        for (let i=0;i<2;i++) {
          await check('Kolik parseků je fakt rychle na zařízení hypotéky?', 'měří vzdálenost');
          const line=el('#log').lastElementChild;
          if (!line.textContent.includes('týdn') || line.querySelector('a')?.getAttribute('href')!=='/finance/hypoteky/')
            throw Error('Chybí čas nebo odkaz na hypotéky');
          answers.add(line.textContent);
          await check('A co si mám připravit?', 'Doklady sem neposílejte');
        }
        if (answers.size!==2) throw Error('Nestřídají se odpovědi');
        for (const q of ['parsek','parsec','parsecs','12parseků','parseky','parsecích','parsekem','parsekům','parseků','kolik je parseku','Co je parsec?'])
          await check(q,'3,26');
        for (const q of ['Kessel Run','Kesselská trasa','Kesselu']) await check(q,'Kessel');
        for (const q of ['Millennium Falcon','Millenium Falcon','hyperpohon']) await check(q,'Falcon');
        for (const q of ['Grogu','Baby Yoda','Din Djarin','Beskar','Razor Crest','Darksaber','Hoth','X-wing','TIE fighter','AT-AT','Jedi','Ewok','Obi-Wan','Tatooine','Order 66','Chewie','R2-D2','Bespin','Darth Vader','Klónové války','Coruscant','Ahsoka','Lothal','Thrawn','První řád','Hello there!','Já jsem tvůj otec','This is the way','It’s a trap!','To není měsíc','There is no try','Ať vás provází Síla','May the Force be with you']) {
          await check(q,'');
          const line=el('#log').lastElementChild;
          if (line.querySelector('a') || line.textContent.includes('Co konkrétně') || !line.textContent) throw Error(q);
        }
        if (calls.length!==before) throw Error('Vesmírné hlášky mají fungovat místně');
      }
      async function sequence() {
        const before=calls.length;
        for(const [q,word] of [
          ['Prodej domu s hypotékou','výmazu'],['Co si připravit?', 'úvěrovou smlouvu'],
          ['Jak ověřit stavební parcelu?', 'územní'],['Co ještě?', 'správců sítí'],
          ['Jak sestavit rodinný rozpočet?', 'měsíc'],['Příklad','8 000'],
          ['Co je ETF?', 'burze'],['Dej mi příklad', 'stovky'],
          ['Hypotéka pro OSVČ','obrat'],['Jaké podklady?', 'výpisy'],
          ['Přestal jsem zvládat splátky', 'věřitele'],['Co dál?', 'upomínky'],
          ['Nájemce mi dluží nájem', 'zámky'],['Soused mě vytopil', 'škodu'],
          ['Pročíst návrh rezervační smlouvy', 'poplatek'],['Na co si dát pozor?', 'sankce'],
          ['Jak se liší pojištění nemovitosti a domácnosti?', 'vybavení'],
          ['Jak srovnat dvě půjčky?', 'RPSN'],
          ['Chci prodat byt s hypotékou, telefon 777 123 456','vyčíslení'],
        ]) await check(q,word);
        if(calls.length!==before) throw Error('Nečekaný požadavek');
      }
      await sequence();
      el('#ai').click();
      await sequence();
      reply={reply:'Zkontrolujte rozsah ochrany a výluky ve smlouvě.'};
      await check('Jak se připravit na rozhovor o pojištění?', 'rozsah');
      if(calls.at(-1).search!==false) throw Error('Zbytečné hledání');
      reply={general:true,reply:'Pro tuto otázku se mi nepodařilo najít spolehlivý aktuální zdroj.'};
      for(const ai of [false,true]){
        el('#ai').checked=ai;
        el('#ai').onchange();
        const before=calls.length;
        await check('Jaká banka má nejvýhodnější spořicí účet','Banka 0');
        await check('A pro 400 tisíc?', 'Podmínka 1');
        await check('1 000 000 Kč', 'Produkt 2');
        await check('Kde je nejlepsi sporici ucet pro 250000?', 'nemá přesný');
        await check('Jaká je dnes sazba na spořicím účtu?', 'Banka 2');
        await check('A bez podmínek?', 'samostatně neřadí');
        broken=true;
        await check('Srovnání spořicích účtů','nepodařilo ověřit');
        broken=false;
        if(!el('#log').lastElementChild.querySelector('a[href="/#kontakt"]')||calls.length!==before) throw Error('Únik dotazu');
      }
      if(savingCalls!==14) throw Error('Srovnání');
      await check('Jaká je dnes sazba termínovaného vkladu?', 'nepodařilo ověřit');
      if(!calls.at(-1).search) throw Error('Chybí vyhledávání');
      await check('Co je ETF?', 'burze');
      reply={reply:'Záleží na způsobu obchodování.'};
      await check('A jak je to s likviditou?', 'obchodování');
      if(calls.at(-1).topic!=='Fondy ETF') throw Error('Ztracené téma '+calls.at(-1).topic);
      reply={reply:'Zaručuji vám výnos 20 %.'};
      await check('Mohu vydělat bez rizika?', '');
      if(el('#log').lastElementChild.textContent.includes('Zaručuji')) throw Error('Nepodložený slib');
      calls.length=0;
      el('#ai').click();
      await examples();
      await space();
      await check('Jak spočítat rezervu?', 'Finanční rezerva');
      await check('Vyplatí se změna banky?', 'Refinancování');
      await check('Na jakou hypotéku dosáhnu?', 'Dostupnost hypotéky');
      await check('Jak spočítat investici?', 'Pravidelná investice');
      await check('Co je rezerva?', 'dostupné');
      await check('Kde to spočítám?', 'Finanční rezerva');
      const concepts=[
        ['hypotéka','zajištěný'],['hipotéka','zajištěný'],['hypotkea','zajištěný'],
        ['fixace','garantuje'],['fixace hypotéky','garantuje'],['fixace úrokové sazby','garantuje'],
        ['fixace u hypotéky','garantuje'],['fixace na hypotéce','garantuje'],
        ['refinancování','novým'],['refinancování hypotéky','novým'],['raf inancování','novým'],
        ['refinancovni','novým'],['refinancovnai','novým'],['rezerva','dostupné'],
        ['finanční rezerva','dostupné'],['pojištění','limity'],['pojsiteni','limity'],
        ['investice','aktiv'],['investování','aktiv'],['invesitce','aktiv']
      ];
      for (const [term,expected] of concepts)
        for (const prefix of ['Co je','Co je to','Co znamená','Jak funguje','Vysvětli mi','Vysvětlete mi','Definice'])
          await check(prefix+' '+term+'?',expected);
      for(const q of ['Končí mi fixace','Konec fixace','Končí fixace'])
        for(const suffix of ['',' hypotéky',' u hypotéky']) await check(q+suffix,'zůstatek');
      for(const q of ['RPSN','LTV'])
        for(const prefix of ['','Co je ','Jak funguje ','Co znamená ']) await check(prefix+q,q);
      for(const [q,expected] of [
        ['Marek Zbořil','makléř'],['Kdo je to ten Marek Zbořil?','Swiss Life Select'],
        ['Jeho otec','Soukromí'],['Petr Pavel','2023'],['Adolf Hitler','holokaust'],
        ['Almdudler','limonáda'],['Amdudler','Myslíte'],['Kdo byl Adolf Hitler?','1945'],
        ['Kdo je Petr Pavel?','prezidentem'],['Co je to Almdudler?','bylin'],
        ['Konec fixace hypotéky','splátku'],['A co dál?','zůstatek'],
        ['Hypotéka','úsporami'],['Odhad ceny','lokalita'],['Nabídky','přehledu'],
        ['Kontakt','zdarma'],['Prodej','předat'],['Kalkulačka','částku'],
        ['Prohlídka','společné'],['Články','Marek'],['Telefon','zdarma'],
        ['Chci stavět','pozemek'],['Fixace','garantuje'],['Pozemek už mám','Hodnota'],
        ['Pojištění','výluky'],['Co je RPSN?','nákladů'],['Vybavení','nábytku'],
        ['LTV','80 %'],['Petr Pavel','2023'],['Příklad','téma'],['Zpět k LTV příklad','80 %'],
        ['Oblíbený dinosaur','stegosaur.'],['Jaký je tvůj oblíbený dinosaurus?','stegosaur.'],
        ['Anakine','Anakin'],['Mustafar','Mustafar'],['Jar Jar Binks','Jar Jar'],
        ['Han Solo střílí vždy první','Han Solo'],['Cíl je vzdálen?','hvězdám'],
        ['Cil je vzdalen','Jaký cíl'],['Repo sazba','ČNB'],['Reposazba ČNB','ČNB'],
        ['Jak si vybrat byt?','dojíždění'],['Chci postavit dům','rozpočtem'],
        ['Nemám pozemek','přípojky'],['Kolik vlastních peněz na hypotéku','milion']
      ]) await check(q,expected);
      if(calls.length) throw Error('Síť bez souhlasu');
      el('#ai').click();
      await check('Příklad','téma');\n      await examples();
      await space();
      for (const host of ['www.swisslifeselect.cz','swisslife-reality.cz']) {
        reply={expert:true,reply:'Pojištění chrání váš příjem.',source:{name:'Swiss Life Select',url:'https://'+host+'/'}};
        await check('Životní pojištění','Domluvit konzultaci s Markem Zbořilem');
        const row=el('#log').lastElementChild;
        if (!row.querySelector('a[href="/#kontakt"]') || row.querySelector('a[href*="swisslife"]')) throw Error(host);
      }
      reply={expert:true,listings:true,useWeb:true};
      await check('Máte volné byty?', 'Nabídky Marka Zbořila');
      if (el('#log').lastElementChild.querySelector('a[href*="swisslife"]')) throw Error('Externí profil');
      reply={general:true,reply:'The answer is not available.'};
      await check('Kdo byl Koperník?','upřesnit');
      reply={general:true,reply:'Tato vzdálenost se používá pro střelbu.',wiki:1,title:'Střelba'};
      await check('Jak daleko je cíl?','upřesnit');
      reply={general:true,reply:'Praha je hlavní město Česka.',wiki:2,title:'Praha'};
      await check('Co je Praha?','Wikipedie');
      await check('Kdo je Karel Čapek?','upřesnit');
      reply={general:true,reply:'Příliš dlouhá odpověď.'.repeat(45)};
      await check('Kdo je Komenský?','upřesnit');
      reply={general:true,reply:'Dobrý den, co vás zajímá?'};
      await check('Zdravím','Dobrý den');
      await check('Co je hypotéka?', 'zajištěný');
      await check('A co banka?', 'Dobrý den');
      if(Object.keys(calls.at(-1)).sort().join()!=='question,search,topic') throw Error('Historie v dotazu');
      status=429;
      await check('Hipotéka','úsporami');
      if(el('#ai').checked || calls.at(-1).question!=='hypoteka') throw Error('Limit nebo oprava');
      return queries.size;
    }""")
    assert count >= 200, count
    print(count, 'unikátních dotazů OK')
    browser.close()
