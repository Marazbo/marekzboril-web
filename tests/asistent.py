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
      window.fetch=async (url,options)=>{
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
      await check('Příklad','téma');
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
