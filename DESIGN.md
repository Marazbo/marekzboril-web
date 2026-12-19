# Marek Zbořil – vizuální a obsahový směr

Hlavní značkou je Marek Zbořil. Návaznost na [Swiss Life Select](https://www.swisslifeselect.cz/) vyjadřuje paleta z českého webu. Červená #d82034 zvýrazňuje hlavní akci, vínová #a11c36 odkazy, antracitová #353535 text a patičku. Bílé a světle šedé (#f4f4f4) plochy oddělují témata.

Úvod vede ke konzultaci a telefonu. Následují služby, odhad a kalkulačka, nabídky, O mně, spolupráce, časté otázky, dva nejnovější články a kontakt. Ověřené reference později zařadit před otázky. Navigaci držet ve stejném pořadí na všech stránkách (Reality, Nabídky, Finance, O mně, Články, Kontakt). Portrét a snímky nabídek použít po ověření práv a přiřazení ke konkrétní osobě či nemovitosti.

## Původ obrázků

Pro web používat vlastní ilustrace nebo bezplatné snímky s doloženou licencí pro komerční web. U každé převzaté fotografie zaznamenat autora, zdroj, datum, licenci a podmínky uvedení autora. U nabídek použít výhradně ověřené fotografie dané nemovitosti.

Soubory mesto.svg, bydleni.svg a rozpocet.svg vznikly pro tento web kresbou z geometrických tvarů bez převzatých obrázků, fontů či externích knihoven. Sdílecí obrázek sdileni.png je výřez z mesto.svg. Panorama je stylizované. U starších JPG a WebP z revize cb45f9b nebyla v historii ani metadatech doložena licence, proto je bez dalšího ověření nevracet.

## Stránky služeb

/reality/ a /finance/ sdílejí s úvodem web.css. Při změnách navigace a patičky kontrolovat všechny stránky včetně článků. Nabídky a formulář udržovat na úvodu, kam vedou odkazy /#properties a /#kontakt.

## Články

V přehledu zobrazovat pouze rubriku, v záhlaví článku měsíc a rok vydání. Přesné datum ponechat v datetime a datePublished. U zdrojů zachovat den ověření.

Psát česky a jednoduše. Každý text má odpovědět na běžnou otázku klienta a ukázat konkrétní příklad. Modelové částky označit. Při publikaci aktualizovat přehled /clanky/, odkaz u příslušné služby a sitemap.xml.

## Bezplatný odhad

/reality/odhad-ceny/ nabízí osobní orientační odhad pro prodej. Formulář používá stejná pole a příjem přes Netlify jako kontakt na úvodu. Při úpravě formuláře nebo informací o soukromí zkontrolovat obě stránky.

## Hypoteční kalkulačka

/finance/hypotecni-kalkulacka/ počítá anuitní splátky lokálně, bez přenosu vstupů. Sazba je modelová, pevná po celou splatnost. Bez poplatků a pojištění. Kontrolní příklad pro 3 miliony Kč při 5 % na 30 let vychází na 16 105 Kč měsíčně.

## Osobní představení

Na /o-mne/ a v úvodu psát střídmě v první osobě. Přístup ke klientům vysvětlovat na běžných situacích, bez sebechvály a výčtu úspěchů.

## Pohyb ilustrací

Při úpravách synchronizovat statické SVG a jejich varianty -motion.svg. Animace je jednorázová. Prvek picture vybírá pohyb pouze při prefers-reduced-motion: no-preference. Výchozí obrázek zůstává statický.

## Finance, vyhledávání a soukromí

V sekci Finance jsou samostatné stránky hypoték, pojištění a investic. Kalkulačka sčítá celé roky a měsíce, celkem 1 až 600 splátek. Příklad při 0 % a 18 měsících je 180 000 Kč / 18 = 10 000 Kč. Při změnách ověřit také kombinaci 1 roku a 6 měsíců.

Při publikaci přidat stránku do sitemap.xml, odkaz ze související stránky, kanonickou URL, strukturovaná data a cestu v seznamu povolených stránek počítadla. Na úvodu ponechat dva nejnovější články. Hradec Králové uvádět tam, kde to dává smysl. Neuvádět sídlo jako místo pro návštěvy bez domluvy.

Statistiky udržovat neveřejné. Žádné skutečné počty v repozitáři ani veřejné rozhraní pro čtení. Souhrny případně odesílat jen majiteli. Nesbírat identifikátory, obsah formulářů ani hodnoty kalkulačky. Rozlišovat zobrazení, kliknutí, pokusy o odeslání a přijaté poptávky. Přijaté poptávky ověřovat v Netlify Forms, doručení v poště.

## Ochrana osobních údajů

Informace o formulářích a měření udržovat společně na /ochrana-osobnich-udaju/. Odkaz patří do patičky a ke krátkému upozornění před odesláním každého formuláře. Samotnou informační stránku ponechat bez měření.

## Asistent MZ

Spořicí účty v obou režimech porovnávat podle tří modelových vkladů přes netlify/functions/sporeni.mjs. Z Banky.cz se čte veřejná tabulka bez předání dotazu a částky. Datum načtení není zárukou platnosti nabídky. Při změně struktury nebo výpadku zobrazit odkaz a nepřebírat staré sazby.

Na stránkách služeb a obsahu používat místní klasifikaci českých dotazů v asistent.js bez placeného API ve výchozím režimu. Odpovědi a vzorové dotazy aktualizovat spolu se službami. Na úvodní stránce čerpat nabídky přímo z karet. Konverzaci neukládat ani neposílat do statistik. Osobní doporučení přenechat Markovi.

Volitelná AI po souhlasu v chatu používá Worker mz-asistent pouze na tarifu Workers Free. Nasazovat cloudflare/asistent.mjs zvlášť jako ES modul s vazbou AI (Workers AI) a LIMIT (ratelimit 6/60 s, namespace 20081), bez logování obsahu. Netlify Worker nespouští, žádný token nepotřebuje. Při chybě nebo vyčerpání limitu zůstává místní odpověď. Po změně ověřit české odpovědi, vypnutí AI a záložní režim.

Praktické scénáře v asistent.js vyřizovat místně v obou režimech. Při zapnuté AI směrovat ostatní psané dotazy po kontrole citlivých vzorů přes Cloudflare. Pro obecné praktické otázky bez potřeby vyhledávání lze použít search=false. Aktuální údaje vyžadují zdroj. Návaznost udržovat jen pomocí pevného názvu tématu. Regrese ověřovat offline přes tests/asistent.py a tests/poradna.py. Rychlá tlačítka zůstávají místní. U kontaktu a inzerce Worker vrací pokyn zobrazit údaje webu. Základní sazby načítá z pevné adresy ČNB bez předání dotazu, při výpadku ukázat odkaz bez odhadu hodnoty.

U obecných dotazů se souhlasem s AI může Worker vyhledat stručné heslo na české Wikipedii. Odkazy vytvářet jen z ověřených identifikátorů zdroje, nikdy z adres navržených modelem. Kurzy, inflaci a základní sazby čerpat z ČNB včetně data nebo období. Bez zdroje neslibovat aktuálnost. Plošné hledání na internetu není součástí tohoto bezplatného režimu.

Průměrnou nabídkovou sazbu načítá v obou režimech funkce hypoindex z měsíční řady Swiss Life Hypoindex. Zachovat označení, měsíc a aktivní odkaz na Hypoindex.cz. Text dotazu se při tomto vyhledání nikam neposílá.

U dotazů na Marka Zbořila má přednost profesní profil z /o-mne/. Nevyhledávat jmenovce na Wikipedii. Osobní spekulace neověřovat. U navazujících odpovědí v chatu držet jen téma, bez ukládání historie mimo prohlížeč.

Odborné zdroje chatu (18. 12. 2026). Banky.cz poskytují slovník přes SitemapDictionary a veřejná hesla. ČNB doplňuje doporučení k refinancování. U Swiss Life Select průběžně ověřovat 14 vlastních shrnutí v cloudflare/asistent.mjs podle odkazů, protože přímé načítání z Workeru bylo odmítnuto. Nabídky čte netlify/functions/nabidky.mjs z veřejného profilu marek.zboril na Swiss Life Select Reality podle ID a jména. V chatu používat Swiss Life pouze jako zdroj. Odkazovat na služby a nabídky na vlastním webu a na kontakt s Markem Zbořilem. Těmto webům neposílat konverzaci.

## Světlý a tmavý režim
Vzhled na všech stránkách vychází z nastavení zařízení. Ruční volbu ukládá vzhled.js pouze v prohlížeči pod klíčem mz-vzhled. V navigaci ponechat přepínač vpravo nahoře. Při změnách barev ověřit také formuláře, kalkulačku a chat v obou režimech.

## Rozvoj webu od 18. 12. 2026
Výpočty na /finance/kalkulacky/ probíhají v prohlížeči. Do URL smí pouze typ výpočtu. Hypoindex načíst na žádost bez hodnot uživatele. U nových článků vytvořit také náhled příkazem python .github/sdileni.py cesta/index.html. Před publikací spustit python tests/web.py a testy z GitHub Actions.
Denní kontrola inzerce porovnává profil i detaily. Spustit python tests/nabidky.py a aktualizovat společně HTML a ItemList. Výpadek nebo chybějící nabídku ověřit ručně u zdroje. Nic neoznačovat za prodané bez potvrzení. Pro týdenní údržbu použít python tests/provoz.py nad aktuálním main a znovu prověřit případné pomalé odezvy.
V pondělí v 05:15 UTC se plánovaná funkce prehled pokusí sestavit neveřejný týdenní přehled z denních součtů za minulý týden v Praze. V Netlify Blobs přepíše jen mz-soucty/prehled.json. Nezveřejňovat ani neodesílat počty. Pokus o odeslání nepotvrzuje doručení.
