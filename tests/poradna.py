"""Nezávislé scénáře chatu, bez externí sítě. Spustit z kořene projektu."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
from unicodedata import normalize, combining

cases = [
 ('Jak poznám mezery v pojistné ochraně?', 'překryvy'),
 ('Banka chce převod na bezpečný účet','nepřevádějte'),
 ('Co zkontrolovat při koupi domu?', 'vlhkosti'),
 ('Skryté vady bytu po koupi','prodávajícího'),
 ('Přebírám novostavbu','standardů'),
 ('Jak spočítat výnos z pronájmu?', 'neobsazenost'),
 ('Jaký je rozdíl mezi nájmem a podnájmem?', 'nájemcem'),
 ('Hypotéka bez úspor', 'odhad'),
 ('Co je pojistka na blbost?', 'odpovědnosti'),
 ('Jak pojistit pracovní neschopnost?', 'výplaty'),
 ('Jak funguje doplňkové penzijní spoření?', 'zaměstnavatele'),
 ('Jak fungují podílové fondy?', 'podílové listy'),
 ('Co je stavební spoření?', 'překlenovacím'),
 ('Prodávám byt s hypotékou','vyčíslení'),
 ('Jak koupit byt zatížený hypotékou?','výmaz'),
 ('Jak prodat byt a zároveň koupit dům?','termíny'),
 ('Co připravit k odhadu bytu?','plocha'),
 ('Jak připravit byt na focení?','osobní'),
 ('Kolik stojí provize makléře?','služby'),
 ('Na co si dát pozor u rezervační smlouvy?','vrací'),
 ('Jak funguje úschova kupní ceny?','uvolnění'),
 ('Co je plomba v katastru?','změn'),
 ('Kde najdu list vlastnictví?','katastru'),
 ('Co je věcné břemeno?','právo'),
 ('Jak prověřit stavební pozemek?','územní'),
 ('Chci koupit družstevní byt','podíl'),
 ('Jak prověřit SVJ před koupí?','schůzí'),
 ('Co zkontrolovat při předání bytu?','měřidel'),
 ('Co řešit v nájemní smlouvě?','služby'),
 ('Jak doložit stav bytu kvůli kauci?','fot'),
 ('Nájemník neplatí nájem','dlužné'),
 ('Musím platit daň z prodeje bytu?','poradce'),
 ('Jak získat hypotéku jako OSVČ?','přiznání'),
 ('Jak probíhá čerpání hypotéky na stavbu?','etap'),
 ('Chci předčasně splatit hypotéku','vyčíslení'),
 ('Jak porovnat spotřebitelské úvěry?','RPSN'),
 ('Co znamená konsolidace půjček?','splátka'),
 ('Nezvládám splácet úvěr','věřitele'),
 ('Jak funguje kontokorent?','mínusu'),
 ('Co je anuitní splátka?','jistiny'),
 ('Co je bonita?','závazky'),
 ('Jak funguje kreditní karta?','bezúročné'),
 ('Jak sestavit rodinný rozpočet?','nepravidelné'),
 ('Spořicí účet nebo termínovaný vklad?','výběr'),
 ('Co je složené úročení?','výnosů'),
 ('Jak funguje ETF?','burze'),
 ('Co znamená diverzifikace?','rozložení'),
 ('Jaká jsou rizika firemních dluhopisů?','emitent'),
 ('Jak začít investovat?','rezervu'),
 ('Jak spořit na důchod?','penzí'),
 ('Co je DIP?','dlouhodobý'),
 ('Co je podpojištění?','hodnot'),
 ('Jaký je rozdíl mezi pojištěním domácnosti a nemovitosti?','vybavení'),
 ('Vytopil jsem souseda','odpovědnosti'),
 ('Co dělat při pojistné události?','zdokumentujte'),
 ('Jak funguje spoluúčast?','škody'),
 ('Povinné ručení nebo havarijní pojištění?','vozidle'),
 ('Co řešit u cestovního pojištění?','léčebné'),
 ('Jak pojistit invaliditu?','příjmu'),
]
def plain(s):
    return ''.join(c for c in normalize('NFD',s) if not combining(c))
questions=[(v,e) for q,e in cases for v in (q,'Dobrý den, '+q,plain(q.lower()).rstrip('?'))]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
    p=browser.new_page()
    p.route('**/*',lambda r:r.abort())
    p.set_content('<body></body>')
    p.add_script_tag(content=Path('asistent.js').read_text())
    bad=p.evaluate("""async cases=>{
      const root=document.body.lastElementChild.shadowRoot, el=s=>root.querySelector(s);
      el('#open').click();
      let calls=0;
      window.fetch=async()=>{calls++;throw Error('offline')};
      const misses=[];
      for(const ai of [false,true])for(const [q,expected] of cases){
        el('#ai').checked=ai;
        el('#ai').onchange();
        el('form input').value=q;
        const before=calls;
        await el('form').onsubmit({preventDefault(){}});
        const row=el('#log').lastElementChild;
        const s=row.querySelector('span').textContent;
        if(!s.toLowerCase().includes(expected.toLowerCase())||calls!==before||row.querySelector('a[href*="swisslife"]'))
          misses.push([ai,q,s.slice(0,55)]);
        el('#log').replaceChildren();
      }
      return misses;
    }""",questions)
    print(len(questions)*2,'scénářů, neúspěšných',len(bad))
    for item in bad[:12]: print(item)
    browser.close()
    assert not bad
