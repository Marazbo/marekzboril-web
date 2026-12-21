(() => {
  // Každý řádek obsahuje vzorové dotazy, odpověď a její zdroj.
  const contact = '/#kontakt';
  const topics = [
    ['odhad|cena nemovitosti|kolik stojí můj byt|hodnota domu|ocenění pozemku|za kolik prodám byt|odhadnout cenu',
      'Pro první odhad pomůže lokalita, plocha a stav nemovitosti. O odhad můžete požádat, i když zatím prodej jen zvažujete.', 'Odhad ceny', '/reality/odhad-ceny/'],
    ['prodej|prodat byt|prodávám dům|prodat nemovitost|prodat pozemek|jak prodat|prodejem',
      'Nejdřív si ujasněte, kdy potřebujete peníze a kdy můžete nemovitost předat. S Markem pak můžete probrat cenu a postup prodeje.', 'Prodej nemovitosti', '/reality/'],
    ['nabídky|nabídka|nemovitosti na prodej|hledám byt|koupit dům|koupě bytu|pronájem|pozemky|máte byty|inzeráty',
      'V přehledu nabídek najdete cenu a odkaz na fotografie. Aktuální dostupnost vám potvrdí Marek.', 'Zobrazit nabídky', '/#properties'],
    ['prohlídka|prohlídce bytu|na co dát pozor při koupi|prohlídku',
      'Kromě bytu si projděte i společné prostory. Zeptejte se na měsíční náklady a plánované opravy domu.', 'Na co se ptát', '/clanky/prohlidka-bytu/'],
    ['hypotéka|hypotéku|hypotéky|financování bydlení|úvěr|půjčka|dosáhnu na hypotéku',
      'Začněte cenou bydlení a vlastními úsporami. Nechte si rezervu na stěhování a opravy. Možnosti úvěru závisí i na příjmech a dalších závazcích.', 'Jak řešit hypotéku', '/finance/hypoteky/'],
    ['splátka|spočítat splátku|výpočet hypotéky|měsíční splátky|kalkulačka|kolik budu splácet|splátku úvěru',
      'Do kalkulačky zadejte jen částku, kterou si půjčujete, roční sazbu a dobu splácení. Výsledek je orientační.', 'Spočítat splátku', '/finance/hypotecni-kalkulacka/'],
    ['fixace|končí fixace|refinancování|refinancovat hypotéku|konec fixace',
      'Zjistěte datum konce fixace a zbývající dluh. Novou nabídku banky porovnejte s dalšími při stejné zbývající době splácení.', 'Konec fixace', '/clanky/konec-fixace/'],
    ['porovnat hypotéky|porovnání hypoték|nižší splátka|porovnat nabídky bank',
      'Nižší splátka může znamenat delší splácení. Porovnejte také poplatky, podmínky slev a celkovou částku.', 'Porovnání hypoték', '/clanky/porovnani-hypotek/'],
    ['pojištění|pojistit|pojistka|pojistku|pojistné',
      'Ujasněte si, jakou škodu by váš rozpočet těžko unesl. Ve smlouvě pak zkontrolujte limity, výluky a spoluúčast.', 'Pojištění', '/finance/pojisteni/'],
    ['investice|investovat|investování|spoření|investicemi',
      'Před investováním si určete, kdy peníze využijete a jaký pokles byste zvládli. Hodnota investic může i klesnout.', 'Investice', '/finance/investice/'],
    ['rezerva|rezervu|finanční rezervy',
      'Sečtěte nutné měsíční výdaje a zvažte, jak dlouho byste mohli být bez příjmu. Rezervu potřebujete mít rychle dostupnou.', 'Rezerva a investice', '/clanky/rezerva-a-investice/'],
    ['články|čtení|blog|rady',
      'Marek píše třeba o prohlídce bytu, konci fixace a finanční rezervě.', 'Přečíst články', '/clanky/'],
    ['kontakt|telefon|zavolat|email|schůzka|konzultace|spojit|napsat|schůzku|kolik stojí konzultace|zdarma',
      'První konzultace je zdarma a bez závazků. Markovi můžete zavolat nebo stručně napsat, co řešíte. Smlouvy předem posílat nemusíte.', 'Kontaktovat Marka', contact],
    ['kdo je marek|marek zbořil|o markovi|makléř|poradce',
      'Marek Zbořil propojuje realitní a finanční služby. Můžete s ním řešit prodej i financování dalšího bydlení.', 'O Markovi', '/o-mne/']
  ];

  // Klasifikace nejbližším sousedem podle kosinové podobnosti trojic znaků.
  const normalize = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
    .replace(/[^a-z0-9]+/g,' ').trim();
  function features(s) {
    const grams = new Set();
    for (const word of normalize(s).split(' ')) {
      if (word.length < 3 || /^(jak|mam|chci|potrebuji|muzete|dobry|den|prosim|chtel|bych|kde|kolik|stoji|mate)$/.test(word)) continue;
      const w = '^' + word + '$';
      for (let i=0; i<w.length-2; i++) grams.add(w.slice(i,i+3));
    }
    return grams;
  }
  const samples = topics.flatMap(t => t[0].split('|').map(s => [features(s), t]));
  const cnb = 'https://www.cnb.cz/cs/menova-politika/mp-nastroje/';
  const indexUrl = 'https://www.hypoindex.cz/';
  // Vlastní profil má přednost před vyhledáváním jmenovců.
  const profile = ['Marek Zbořil je realitní makléř a finanční konzultant ve Swiss Life Select v Hradci Králové. Pomáhá s prodejem nemovitostí i financováním bydlení.', 'O Markovi', '/o-mne/'];
  const build = ['U stavby domu začněte rozpočtem včetně přípojek a rezervy. Banka obvykle uvolňuje peníze postupně podle průběhu stavby. Máte už pozemek, nebo chcete financovat i jeho koupi?', 'Financování stavby', '/finance/hypoteky/'];
  const cover = ['Ano. Chcete chránit samotnou stavbu, vybavení domácnosti, nebo třeba příjem při delší nemoci? Podle toho se liší rozsah krytí i výluky, které stojí za to zkontrolovat.', 'Pojištění', '/finance/pojisteni/'];
  // Udržujeme pouze stručné téma, nikoliv předchozí zprávy.
  function financeReply(q, previous) {
    if (/^(co je |co znamena |jak funguje |co je to )?(fixace( urokove sazby)?( u hypoteky| hypoteky| na hypotece)?|hypoteka fixace)$/.test(q))
      return ['Fixace je období, po které vám banka garantuje stejnou úrokovou sazbu. Při tříleté fixaci se tedy sazba tři roky nemění. Po jejím skončení se může změnit i měsíční splátka.', 'Co si zjistit před koncem fixace', '/clanky/konec-fixace/'];
    if (/^(konec fixace|konci (mi )?fixace)( (u )?hypoteky)?$/.test(q))
      return ['Zjistěte si datum konce fixace a zůstatek úvěru. Požádejte banku o novou sazbu a splátku. Nabídky porovnejte při stejné délce fixace a zbývající splatnosti včetně poplatků.', 'Konec fixace', '/clanky/konec-fixace/'];
    const rpsn = /\brpsn\b/.test(q);
    const ltv = /\bltv\b/.test(q);
    const comparison = /rozdil|lisi|porovnat|versus|\bvs\b|jaky je vztah/.test(q);
    const mortgage = /hypote|uver na bydleni/.test(q) ||
      /hypoték|financování stavby|ltv|vlastní zdroje/i.test(previous);
    if ((rpsn || previous === 'RPSN') && /urok|sazb/.test(q) &&
        (comparison || /^a (co |jak )?urok/.test(q)) && !/aktual|dnes|repo/.test(q))
      return ['Úroková sazba říká, kolik platíte za půjčené peníze. RPSN navíc zahrnuje i další povinné náklady, třeba poplatek za sjednání. Dvě půjčky se stejným úrokem proto mohou mít různé RPSN.', 'RPSN na Banky.cz', 'https://www.banky.cz/slovnik/rpsn/'];
    if (previous === 'RPSN' && /priklad|ukaz mi|v praxi/.test(q))
      return ['Představte si dvě stejně vysoké půjčky se stejnou dobou splácení a úrokem. U jedné navíc zaplatíte povinný poplatek za sjednání. Při jinak stejných podmínkách bude mít vyšší RPSN.', 'RPSN na Banky.cz', 'https://www.banky.cz/slovnik/rpsn/'];
    if ((mortgage || /koup\w* (byt|dum|domu|nemovit)/.test(q)) &&
        /vlastni\w* (penez|zdroj|uspor|prostredk|vklad)|nasetren|nasetrit|ze sveho/.test(q))
      return ['Od kupní ceny odečtěte částku, kterou vám banka půjčí. Například při ceně 5 milionů a úvěru 4 miliony potřebujete vlastní milion plus rezervu na další výdaje. Banka při posouzení vychází i z odhadní hodnoty zástavy.', 'Vlastní zdroje a hypotéka', '/finance/hypoteky/'];
    if ((ltv && /co je|znamena|vypoc|funguje|priklad|^ltv$/.test(q)) ||
        (previous === 'LTV' && /priklad|vypoc|v praxi/.test(q)))
      return ['LTV vyjadřuje poměr úvěru k hodnotě nemovitosti v zástavě. Při úvěru 4 miliony a odhadu 5 milionů vychází LTV na 80 %. Jde o příklad výpočtu.', 'LTV na Banky.cz', 'https://www.banky.cz/slovnik/ltv/'];
    return null;
  }
  // Vyhodnocuje se pouze aktuální zpráva bez diakritiky.
  const galaxyClues = [
    /\b(star *wars|hvezdn(?:e valky|ych valek|ych valkach|ymi valkami|ym valkam))\b/,
    /\b(vesmir\w*|kosmos|kosmu|kosmick\w*|galaxi\w*|galaktick\w*|planet[a-z]*|souhvezdi|mlecna draha|slunecni soustav\w*|cern\w* dir[ayue]|supernov\w*|asteroid\w*|hyperprostor\w*|astronaut\w*|kosmonaut\w*)\b/,
    /\b(merkuru?|venus[ei]|mars|marsu|martan\w*|jupiter[ua]?|saturnu?|neptunu?|pluto|plutu|na uranu|na mesici|mesic a slunce|na slunci a mesici|mesicni zakladn\w*)\b/,
    /\b(tatooin\w*|naboo|coruscant\w*|alderaan\w*|hothu?|endoru?|dagobah\w*|kamino|kashyyyk\w*|jakku|geonosis|mandalore|bespin|yavin|mos eisley)\b/,
    /\b(darth\w*|vader\w*|skywalker\w*|obi *wan\w*|kenobi\w*|yoda|yodu|yody|yodou|grogu|chewbacc\w*|zvejkal\w*|leia|leiu|padme|ahsok\w*|palpatin\w*|kylo ren|boba fett\w*|jabba|mandalorian\w*|qui gon|dooku|mace windu|lando calrissian)\b/,
    /\b(jedi(?:ove|e|u|um|y|sky|ska|ske|skeho)?|sith|sithove|sithu|sithsky|padawan\w*|ewok\w*|wookie\w*|stormtrooper\w*|droid\w*|r2 *d2|c *3 *po|bb *8|sveteln\w* mec\w*|lightsaber\w*|hvezd\w* smrti|death star|millennium falcon|millenium falcon|sokol tisicileti|tisicilety sokol|x *wing\w*|tie fighter\w*|temn\w* stran\w* sily|at (?:te|vas) (?:provazi|doprovazi) sila|klonov\w* valk\w*|rozkaz 66)\b/,
    /^(luke|rey|finn|vader|uran|slunce|mesic|imperium|rebelove|kometa)$/
  ];
  function galaxyMention(q) {
    if (galaxyClues.some(pattern => pattern.test(q))) return true;
    // Hvězdy mohou označovat i hodnocení, celebrity nebo adresu.
    return /\b(hvezd[ayue]|hvezdami|hvezdach|hvezd|hvezdn\w* obloh\w*)\b/.test(q) &&
      !/\b(hodnoceni|recenz\w*|hotel\w*|ulic\w*|namesti|film\w*|sportovn\w*|popov\w*|u hvezdy|[1-5]|pet|ctyri|tri|dve|jedna)\b/.test(q);
  }
  const investmentClue = /invest|sporeni|sporit|rezerv|akci|fond|duchod/;
  const galaxy = [
    [/hypote|uver|splat|fixac|urok|bonit/, [
      'Banka mi uznala příjem z celé galaxie. Teď chce překlad výplatní pásky z droidštiny.',
      'Třicet let splácet budete. Polohu dětského pokoje proto dobře promyslete.',
      'Pilot zvládne skok do hyperprostoru. Skok ve splátce po fixaci si raději spočítá předem.',
      'Banka se ptala na další závazky. Počítá se i záchrana galaxie?',
      'Schválení hypotéky urychlit Silou nelze. Chybí ještě druhá strana potvrzení o příjmu.',
      'Dva měsíce na obloze, jedna splátka měsíčně. To jsme si raději nechali potvrdit písemně.'
    ]],
    [investmentClue, [
      'Strach cestou k ukvapeným rozhodnutím je.',
      'Celé úspory do jedné vesmírné stanice? Ještě bych se podíval na plány ventilace.',
      'Dlouhý investiční horizont mám. Moje planeta oběhne slunce jednou za osmdesát let.',
      'Rezerva na horší časy se hodí. Zvlášť když vám v neděli odejde hyperpohon.',
      'Droid mi spočítal výdaje za kávu na cestách. Teď ho raději nezapínám.',
      'Na důchod si přeji malý měsíc. Zatím mám našetřeno na jeho odvrácenou stranu.'
    ]],
    [/pojist|skod|kryti|spoluucast/, [
      'Ve smlouvě stojí pád stromu. O přistání křižníku na střeše se tam nepíše.',
      'Laserový meč do domácnosti patří. Propálená sedačka už je otázka na likvidátora.',
      'Pojistit celou flotilu šlo rychle. Pak přišla otázka, kdo všechno ji řídí.',
      'Droid uklidil byt i s příčkou. Teď hledáme jeho pojistku odpovědnosti.',
      'Po zásahu asteroidem vyplňte místo škody. Souřadnice kráteru postačí.',
      'U pojištění vesmírné pěchoty mě překvapila výluka na práci ve vesmíru.'
    ]],
    [/\bbyt\w*|dum|domu|bydlen|pozem|realit|nemovit|prode|koup|najem|odhad/, [
      'I v předaleké galaxii záleží na lokalitě.',
      'Dvě slunce, jižní orientace. Na prohlídku si vezměte brýle a zeptejte se na klimatizaci.',
      'Výhled na hvězdy ze všech pokojů. Střechu bude potřeba dodělat.',
      'Byt je po kompletní rekonstrukci. Původní zůstal jen duch bývalého mistra.',
      'Pozemek je rovinatý, sítě na hranici. Nejbližší soused je tři světelné roky daleko.',
      'Parkovací stání je v ceně. Křídla stíhačky ale budete muset sklopit.'
    ]],
    [/./, [
      'Mistr mě poslal hledat rovnováhu. Začal jsem příjmy a výdaji.',
      'Na temnou stranu jsem přešel včera. V pracovně mi přestala svítit žárovka.',
      'Droid tvrdí, že mluví šesti miliony jazyků. Katastrální vyhlášku jsem mu musel vysvětlit já.',
      'V radě mistrů zavládlo ticho. Někdo se zeptal, kdo sepíše zápis ze schůze.',
      'Světelný meč jsem na podpis smlouvy už podruhé nevzal. Propiska je přesnější.',
      'V hyperprostoru jsme byli za vteřinu. Zbytek cesty jsme hledali místo k zaparkování.'
    ]]
  ];
  const parsecs = /\b(?:\d+ *)?parse(?:[ck](?:u|um|em|y|ama|s|ach|ov\w*)?|cich)\b/;
  const kessel = /\b(kessel\w*|kesselsky prelet|kesselska trasa)\b/;
  const flight = /\b(millen+ium falcon\w*|tisicilet\w* sokol\w*|sokol tisicileti|falcon|hyperpohon\w*|hyperprostor\w*)\b/;
  const mortgageTime = [
    'Han Solo by to vzal zkratkou přes Kessel. Parseky ale měří vzdálenost. Vyřízení hypotéky obvykle zabere několik týdnů. Nejvíc pomůže mít připravené doklady k příjmům a nemovitosti.',
    'Ani Falcon neobejde odhad nemovitosti. Parseky měří vzdálenost, u hypotéky počítejte spíš s týdny. Banky se liší rychlostí schválení a před čerpáním ještě musíte splnit podmínky úvěru.'
  ];
  // Krátké filmové repliky v českém podání jsou v uvozovkách. Dovětek je vlastní.
  const references = [
    [/\b(rebels|rebelove|povstalecka aliance|odboj proti imperiu|prvni rad|galaktick\w* imperi\w*|nova republika|thrawn\w*|ezra bridger\w*|sabine wren|kanan jarrus|hera syndulla|starkiller|imperium vraci uder|navrat jediho|skryta hrozba|pomsta sithu|sila se probouzi|vzestup skywalkera|nova nadeje star wars)\b/, [
      'Povstalci hledají tajnou základnu. Trvají na diskrétním prodeji a dobrém spojení s okrajem galaxie.',
      'Impérium má na každou žádost formulář. Povstalci mají zase trochu problém doložit adresu trvalého pobytu.'
    ]],
    [/^hello there$/, ['Generále Kenobi!']],
    [/^(general kenobi|generale kenobi|zdravim generale kenobi)$/, ['Hello there!']],
    [parsecs, [
      'Jeden parsek je asi 3,26 světelného roku. Han Solo se chlubil, že Kesselskou trasu zvládl za méně než dvanáct parseků. Zkrátil si cestu.',
      'Parsek měří vzdálenost. Jeden odpovídá asi 3,26 světelného roku. Když je byt jeden parsek od centra, ani Han Solo by to nenazval pěší dostupností.'
    ]],
    [kessel, [
      'Kesselskou trasu prý Han Solo zvládl za méně než dvanáct parseků. Zkratku přes sousedův pozemek bych ale nejdřív ověřil v katastru.',
      'Na Kesselské trase se vzdálenost měří v parsecích. U bytu mám radši minuty pěšky na zastávku.'
    ]],
    [flight, [
      '„Mám z toho špatný pocit.“ Falcon má zase porouchaný hyperpohon a prohlídka začíná za pět minut.',
      'Millennium Falcon má výbornou polohu. Každé ráno si ji můžete vybrat znovu.'
    ]],
    [/\b(do or do not|there is no try|udelej nebo neudelej|(?<!baby )yod[auy]|yodou|dagobah\w*)\b/, [
      '„Udělej, nebo neudělej. Žádné zkoušení.“ U hypotéky bych si přesto nejdřív zkusil pár měsíců odkládat budoucí splátku.',
      'Yoda prý hledá bydlení v zeleni. Na Dagobahu už má zelené i stěny.'
    ]],
    [/\b(ja jsem tvuj otec|i am your father|vader\w*|luke|luk[ae] skywalker\w*)\b/, [
      '„Ne. Já jsem tvůj otec.“ Takovou odpověď Luke na otázku po ručiteli nečekal.',
      'Darth Vader chtěl byt s výhledem do vnitrobloku. Hlavně aby tam byl klid na dýchání.'
    ]],
    [/\b(obi *wan\w*|kenobi\w*|these aren t the droids|tohle nejsou ti droidi|mos eisley|stormtrooper\w*)\b/, [
      '„Tohle nejsou ti droidi, které hledáte.“ Obi-Wan by se hodil na každou prohlídku, kde majitel zapomněl uklidit.',
      'Obi-Wan si z celé nabídky vybral nejvyšší patro. Na výškovou převahu si potrpí.'
    ]],
    [/\b(this is the way|takova je cesta|grogu|baby yoda|din djarin\w*|mandalor\w*|beskar\w*|razor crest|darksaber|temny mec|bo katan\w*)\b/, [
      '„Taková je cesta.“ Mandalorian mi právě vysvětlil, kudy se chodí k domu. Věcné břemeno ještě prověřím.',
      'Grogu si na prohlídce vybral byt s jezírkem. Žáby už tak nadšené nebyly.'
    ]],
    [/\b(leia|leiu|leiy|alderaan\w*|r2 *d2|artoo|c *3 *po|threepio|bb *8|droid\w*)\b/, [
      '„Pomozte mi, Obi-Wane Kenobi. Jste má jediná naděje.“ Leia tu zprávu svěřila R2-D2. Dnes by stačil kontaktní formulář.',
      'R2-D2 projel celý byt bez jediného pípnutí. U schodů do sklepa už měl připomínky.'
    ]],
    [/\b(tatooin\w*|mos espa|jawa|jawove|tusken\w*|jabba|sarlacc\w*|podrac\w*)\b/, [
      'Na Tatooinu má byt dva západy slunce denně. Na venkovních žaluziích bych nešetřil.',
      'Na Tatooinu je voda nad zlato. V inzerátu mě proto nejvíc zajímá, co přesně zahrnují zálohy.'
    ]],
    [/\b(hothu?|tauntaun\w*|wampa|echo base|at at|at st|snowspeeder\w*)\b/, [
      'Na Hothu jsem se zeptal na energetickou náročnost. Makléř mi beze slova podal druhou bundu.',
      'Prohlídka na Hothu byla krátká. Rozhodl jsem se už u první okenní tabule, která zamrzla zevnitř.'
    ]],
    [/\b(hvezd\w* smrti|death star|to neni mesic|that s no moon|tarkin\w*|scarif\w*|rogue one|jyn erso|cassian andor|andor|galen erso|kyber krystal\w*)\b/, [
      '„To není měsíc.“ Při technické kontrole Hvězdy smrti bych začal u větrací šachty.',
      'Na Hvězdě smrti bylo volné celé patro. Trochu mě zarazilo, že pojišťovna odmítla krýt jedinou malou šachtu.'
    ]],
    [/\b(it s a trap|its a trap|ackbar\w*|endoru?|ewok\w*|mon calamari|druha hvezda smrti)\b/, [
      '„Je to past!“ Admirál Ackbar právě objevil poplatek schovaný v poznámce pod čarou.',
      'Na Endoru je dům v korunách stromů běžná věc. U prohlídky bych začal nosností větví.'
    ]],
    [/\b(chewbacc\w*|chewie|zvejkal\w*|wookie\w*|kashyyyk\w*)\b/, [
      'Chewbacca se při vstupu do bytu narovnal. Teď už víme, že světlá výška v inzerátu neseděla.',
      'Chewie chtěl prostorný sprchový kout. Po první prohlídce přidal do požadavků i pořádný filtr do odpadu.'
    ]],
    [/\b(jedi(?:ove|e|u|um|y|sky|ska|ske|skeho)?|jediho|padawan\w*|qui gon\w*|mace windu|ahsok\w*|sveteln\w* mec\w*|lightsaber\w*|midichlorian\w*|at (te|vas) (provazi|doprovazi) sila|may the force be with you)\b/, [
      '„Ať vás provází Síla.“ A při koupi staršího domu ideálně i stavební technik.',
      'Padawan se ptal, jak pozná skrytou vadu. Mistr Jedi mu podal vlhkoměr.'
    ]],
    [/\b(sith\w*|palpatin\w*|unlimited power|neomezena moc|sidious\w*|darth maul\w*|dooku\w*|kylo ren\w*|snoke|exegol|temn\w* stran\w* sily|rozkaz 66|order 66)\b/, [
      '„Neomezená moc!“ Palpatine má očividně jinou představu o úvěrovém limitu než jeho banka.',
      'Sithové jsou vždycky dva. Jeden čte smlouvu a druhý hledá, kde je háček.'
    ]],
    [/\b(x *wing\w*|y *wing\w*|a *wing\w*|b *wing\w*|tie (fighter|interceptor)\w*|star destroyer\w*|hvezdn\w* kriznik\w*|stihack\w* tie|red five|poe dameron\w*|wedge antilles)\b/, [
      '„Držte kurz!“ Pilot X-wingu to má jednodušší. My u hypotéky hlídáme ještě úrok.',
      'U X-wingu jsem si šířku garáže ověřil dvakrát. Jednou se složenými křídly a jednou pro jistotu.'
    ]],
    [/\b(bespin\w*|lando calrissian\w*|cloud city|oblacne mesto|karbonit\w*|boba fett\w*|jango fett\w*|slave 1|slave one)\b/, [
      'Lando na Bespinu slibuje bydlení nad mraky. U balkonu bych zkontroloval zábradlí.',
      'Na Bespinu umějí zmrazit leccos. Han Solo by příště dal přednost úrokové sazbě.'
    ]],
    [/\b(klonov\w* valk\w*|clone wars|kamino|geonosis|kapitan rex|velitel cody|bad batch|grievous\w*|501 legi\w*)\b/, [
      'Na Kaminu mi ukázali tři vzorové byty. U klonů mě asi nemělo překvapit, že jsou úplně stejné.',
      'Klonová armáda chtěla bydlet pod jednou střechou. Na tak velký půdorys už mi nestačil stůl.'
    ]],
    [/\b(coruscant\w*|naboo|padme|jakku|jedha|yavin\w*|ilum|dathomir\w*|lothal\w*|corelli[aeiu]|ahch to|crait|feluci[aei]|malachor|utapau|korriban|takodana)\b/, [
      'Při koupi bytu na jiné planetě si ověřte délku dne. Osm hodin slunce denně může znamenat něco úplně jiného.',
      'Výhled na celou planetu zní krásně. Pak vám dojde, že se na prohlídku musíte dostat na oběžnou dráhu.'
    ]],
    [/\b(jar *jar\w*|binks(?:e|ovi|i|em)?)\b/, [
      'Jar Jar Binks chtěl byt v přízemí. Až na prohlídce upřesnil, že myslí dno jezera na Naboo.',
      'Jar Jar Binks zakopl na prohlídce o koberec. Aspoň teď víme, že pod ním jsou parkety.'
    ]],
    [/\bmustafar\w*\b/, [
      'Na Mustafaru je podlahové topení v ceně. Vypínač zatím nikdo nenašel.',
      'Pozemek na Mustafaru má jednu zvláštnost. Po každé erupci se musí znovu zaměřit.'
    ]],
    [/\banakin\w*\b/, [
      'Anakin měl při výběru bytu jedinou podmínku. Co nejdál od pískoviště.',
      'Anakin odmítl krásný dům u moře. Všechno bylo v pořádku, dokud jsem nezmínil písečnou pláž.'
    ]],
    [/\b(han solo|hana sola|hane solo|hanem solem|hanu solovi|han strilel prvni)\b/, [
      'Jestli Han Solo vystřelil první, záleží na verzi filmu. Nabídku na byt ale podal první. Mám na to časové razítko.',
      'Han Solo byl na prohlídce první. Ještě teď ale hledá místo, kam zaparkovat Falcon.'
    ]]
  ];
  const nextLine = new Map();
  function galaxyReply(q) {
    const distance = parsecs.test(q);
    const loan = /\b(hypo\w*|hipotek\w*|uver\w*|pujc\w*|financovan\w*)\b/.test(q);
    const timing = /\b(rychl\w*|dlouho|trva\w*|stih\w*|lhut\w*|kdy|vyriz\w*|zariz\w*)\b/.test(q);
    const travel = distance || kessel.test(q) || flight.test(q);
    const reference = travel && loan && (distance || timing)
      ? [parsecs,mortgageTime]
      : references.find(([pattern]) => pattern.test(q));
    if (!reference && !galaxyMention(q)) {
      if (lastGalaxy === mortgageTime && /^(a )?(co (si )?(mam )?(pripravit|potrebuji)|jake (doklady|podklady))$/.test(q))
        return ['Začněte dokladem totožnosti, podklady k příjmům a informacemi o nemovitosti. Přesný seznam vám dá banka. Doklady sem neposílejte.', 'Jak řešit hypotéku', '/finance/hypoteky/'];
      const goal = /^(a )?((ten )?cil je|je (ten )?cil|je to k cili) (uz |jeste |moc |hodne )?(daleko|blizko|vzdalen(y)?)$/.test(q);
      const short = /^(a )?(jak daleko( je (to|cil|ten cil))?|je to (jeste )?daleko|za jak dlouho|jak dlouho( to potrva)?|kdy tam (budu|budeme)|co dal|jak na to|proc|opravdu)$/.test(q);
      if (lastGalaxy && (goal || short)) {
        const reply = lastGalaxy === investmentClue
          ? 'Vzdálenost k cíli tu měříme v letech. Kolik chcete naspořit a kolik můžete každý měsíc odkládat?'
          : 'Myslíte cestu ke hvězdám, nebo chcete probrat konkrétní finanční cíl?';
        return [reply, '', ''];
      }
      if (goal) return ['Jaký cíl máte na mysli?', '', ''];
      return null;
    }
    const [clue,lines] = reference || galaxy.find(([pattern]) => pattern.test(q));
    const i = nextLine.get(lines) ?? Math.floor(Math.random() * lines.length);
    nextLine.set(lines, (i + 1) % lines.length);
    if (lines === mortgageTime) return [lines[i], 'Jak řešit hypotéku', '/finance/hypoteky/', mortgageTime];
    return [lines[i], '', '', reference && investmentClue.test(q) ? investmentClue : clue];
  }

  // Všechny podmínky v řádku musí platit. Téma je pevný štítek, nikdy text klienta.
  const realty='/reality/', loan='/finance/hypoteky/', money='/finance/',
    invest='/finance/investice/', insurance=cover[2];
  const guides = [
    ['Kontrola pojistné ochrany',insurance,[/mezer|chybi|zkontrol|reviz/,/pojistn.*ochran|pojistn.*smlouv|pojistkach/],
      'Zkuste si představit delší výpadek příjmu nebo velkou škodu na bydlení. U každé situace si napište, kolik byste potřebovali, kolik by pojišťovna skutečně vyplatila a co pokryjí úspory. Zkontrolujte i výluky, čekací doby a případné překryvy smluv.'],
    ['Kontrola před koupí','/clanky/prohlidka-bytu/',[/prohlid|zkontrol|overit|prover|pozor/,/star\w* d[uoa]m|koupi domu|starsiho domu/],
      'Všímejte si vlhkosti u podlah, prasklin, stavu střechy a rozvodů. Vyžádejte si účty za energie a dokumentaci úprav. Na druhou prohlídku vezměte stavebního technika a odhadněte náklady oprav.'],
    ['Skryté vady',realty,[/skryt\w* vad/,/bytu|domu|nemovit|koupi|prodej/],
      'Vadu a datum zjištění zdokumentujte. Zabraňte dalším škodám a informujte prodávajícího písemně bez odkladu. Uchovejte inzerát i protokol. Příčinu může posoudit technik, postup a lhůty právník.'],
    ['Předání novostavby',realty,[/novostav|od developer/,/preda|prevz|prebir/],
      'Vezměte smlouvu, půdorys a seznam sjednaných standardů. Zkontrolujte okna, dveře, povrchy i funkčnost vybavení. Vady vyfoťte a do protokolu zapište, kdo a do kdy je odstraní.'],
    ['Výnos z pronájmu',invest,[/vynos|navratnost/,/pronaj|najemn|investicniho bytu/,/vypoc|spoc|pocita|zjist/],
      'Pro hrubý roční výnos vydělte roční nájemné bez záloh kupní cenou a vynásobte stem. Pro přesnější obrázek odečtěte neobsazenost, opravy a další náklady vlastníka. Započítejte i počáteční výdaje na pořízení a úpravy.'],
    ['Nájem a podnájem',realty,[/podnaje?m/,/rozdil|lisi|versus| nebo /],
      'Nájem uzavíráte s pronajímatelem, podnájem s nájemcem. U podnájmu prověřte původní nájemní smlouvu, potřebné souhlasy a dobu trvání nájmu. Na jeho skončení je podnájem navázán.'],
    ['Vlastní zdroje',loan,[/vlastni\w* (zdroj|pen|uspor)|bez uspor/,/hypot|koupi/],
      'Porovnejte kupní cenu s částkou, kterou banka nabídne podle odhadu a schopnosti splácet. Rozdíl pokryjete z vlastních zdrojů nebo prověříte další zajištění. Rezervu na opravy a stěhování počítejte zvlášť.'],
    ['Pojištění odpovědnosti',insurance,[/pojist\w* odpovednost|pojistka na blbost/],
      'Pojištění odpovědnosti může pokrýt škodu, za kterou odpovídáte jiné osobě. Rozlišujte běžný život, zaměstnání a podnikání. Zkontrolujte limit, výluky a zda jsou zahrnuté i vypůjčené věci.'],
    ['Pracovní neschopnost',insurance,[/pracovni neschopnost|neschopenk/,/pojist|kryt/],
      'Porovnejte běžné výdaje s příjmem během nemoci. Podle rezervy zvažte, od kterého dne potřebujete plnění. Ověřte čekací dobu, zpětné plnění, výluky a maximální dobu výplaty.'],
    ['Penzijní spoření',invest,[/penzijni sporeni|penzijko|\bdps\b/,/jak funguje|co je|co znamena|na co si dat pozor/],
      'U doplňkového penzijního spoření se příspěvky investují podle zvolené strategie. Porovnejte riziko, náklady, možnost příspěvku zaměstnavatele a podmínky výplaty. Předčasné ukončení může znamenat ztrátu podpory.'],
    ['Podílové fondy',invest,[/podilov\w* fond/,/co je|jak funguj|co znamena/],
      'Podílový fond sdružuje peníze investorů. Za vklad získáte podílové listy, jejichž hodnota se může měnit. Zjistěte, do čeho fond investuje, jaké má poplatky a kdy lze peníze vybrat.'],
    ['Stavební spoření',money,[/stavebni sporeni|stavebko/,/co je|jak funguje|pozor/],
      'U stavebního spoření porovnejte úrok z vkladů, poplatky a podmínky státní podpory. Pokud chcete také úvěr na bydlení, zjistěte potřebnou naspořenou částku a rozdíl mezi řádným a překlenovacím úvěrem.'],
    ['Daň z prodeje',contact,[/\bdan\w*\b/,/prodej|proda/],
      'U prodeje nemovitosti záleží mimo jiné na způsobu a datu nabytí, bydlišti a využití peněz. Připravte časovou osu a nabývací dokumenty pro daňového poradce. Bez posouzení okolností nelze potvrdit osvobození.'],
    ['Prodej s hypotékou',loan,[/proda|prodej/,/hypot|zastav/],
      'Požádejte banku o vyčíslení dluhu k plánovanému dni splacení a podmínky výmazu zástavy. S kupujícím a právníkem slaďte, kolik půjde přímo bance, kolik do úschovy a kdy dostanete zbytek.',
      'Připravte úvěrovou smlouvu, list vlastnictví a vyčíslení od banky. Zkontrolujte platnost vyčíslení i případné náklady na předčasné splacení.'],
    ['Koupě se zástavou',realty,[/koup|kupuji/,/zatizen|zastav|hypotek\w* prodavaj/],
      'Na listu vlastnictví ověřte, kdo má k nemovitosti zástavní právo. Vyžádejte si podmínky banky pro výmaz. Před podpisem nechte právníka sladit úschovu s úhradou dluhu a uvolněním kupní ceny.'],
    ['Prodej a koupě',realty,[/proda|prodej/,/koup|kupuji/],
      'Sepište termíny úhrad a předání obou nemovitostí. Počítejte s tím, že peníze z úschovy mohou přijít až po splatnosti nové koupě. Dřív než zaplatíte rezervaci, ověřte možnost překlenutí u banky.'],
    ['Odhad ceny','/reality/odhad-ceny/',[/odhad|oceneni/,/priprav|potreb|podklad|doloz/],
      'Pro první odhad pomůže lokalita, plocha, dispozice, stav a přehled rekonstrukcí. U bytu doplňte patro a výtah, u domu velikost pozemku. Přesnou adresu nemusíte psát do chatu.'],
    ['Příprava na focení',realty,[/foceni|nafot|fotograf/,/byt|dum|domu|nemovit|prodej/],
      'Ukliďte plochy, pusťte dovnitř denní světlo a schovejte osobní fotografie a dokumenty. Ukažte návaznost místností. Fotky by měly věrně zachytit i stav vybavení.'],
    ['Provize makléře',contact,[/proviz/,/makler|realit|prodej/],
      'Vyžádejte si cenu včetně případné DPH a seznam toho, které služby zahrnuje. Ověřte fotografie, inzerci, právní servis i úschovu. Konkrétní rozsah a odměnu s vámi probere Marek.'],
    ['Rezervační smlouva',realty,[/rezervacni\w* (smlouv|poplat|zalo)/],
      'Před podpisem zjistěte, koho rezervace zavazuje, kdy se poplatek vrací a zda se započte do ceny. Nechte si písemně upravit i situaci, kdy banka úvěr neschválí nebo odhad vyjde níž.',
      'Zkontrolujte lhůtu pro získání úvěru, sankce a přesné označení nemovitosti. Návrh dejte před platbou zkontrolovat nezávislému právníkovi.'],
    ['Úschova',realty,[/uschov/],
      'Při úschově drží peníze třetí strana do splnění smluvených podmínek. Prověřte účet nezávisle u poskytovatele, podmínky uvolnění peněz i postup při zamítnutí vkladu do katastru.'],
    ['Plomba v katastru',realty,[/plomb/,/katastr|byt|nemovit|vlastnictvi/],
      'Plomba upozorňuje na probíhající změnu v katastru. Podle čísla řízení zjistěte, čeho se týká. Před platbou ověřte, jak může ovlivnit váš převod.'],
    ['Věcné břemeno',realty,[/vecn\w* bremen|sluzebnost/],
      'Může jít třeba o právo souseda procházet přes pozemek. Na listu vlastnictví zjistěte, koho se týká. Přesný rozsah ověřte v příslušné listině a případně v geometrickém plánu.'],
    ['List vlastnictví',realty,[/list\w* vlastnictvi|vypis z katastru/],
      'V aplikaci Nahlížení do katastru nemovitostí od ČÚZK vyhledejte parcelu nebo jednotku podle obce a čísla. Zkontrolujte vlastníky, podíly, omezení a probíhající řízení.'],
    ['Stavební pozemek',realty,[/pozem|parcel/,/stavebni|prover|overit|zastavitel|na co si dat pozor/],
      'Ověřte územní plán a podmínky stavby na úřadě. Prověřte právní přístup z veřejné cesty, kapacitu sítí i cenu připojení. Samotné vedení u hranice nezaručuje možnost napojení.',
      'Vyžádejte si vyjádření správců sítí, podmínky obce a list vlastnictví. Do rozpočtu přidejte přípojky, terénní úpravy a případnou přístupovou cestu.'],
    ['Družstevní bydlení',realty,[/druzstevn/,/byt|podil|bydlen/],
      'Obvykle kupujete družstevní podíl spojený s nájmem bytu. Zkontrolujte stanovy, zbývající anuitu a závazky. Před rezervací si u banky ověřte možnosti zajištění úvěru.'],
    ['Hospodaření SVJ','/clanky/prohlidka-bytu/',[/\bsvj\b|spolecenstvi vlastniku/],
      'Před koupí si od prodávajícího vyžádejte zápisy ze schůzí, přehled úvěrů domu a plán oprav. Zjistěte, jak se plánované práce promítnou do měsíčních plateb.'],
    ['Předání bytu',realty,[/predani|predavaci protokol|prebiram/,/byt|domu|protokol|nemovit|najem/],
      'Do protokolu zapište datum, stav a čísla měřidel, počet klíčů, vybavení i vady. Vše vyfoťte, dohodněte přepis energií a ponechte každé straně podepsanou kopii.'],
    ['Neplacení nájmu',contact,[/neplat|dluz|dluzi/,/najem/],
      'Sepište dlužné částky a splatnosti, ověřte platby a nájemce písemně kontaktujte. Než přistoupíte k výpovědi, ověřte postup s právníkem. Neměňte sami zámky ani neodpojujte energie.'],
    ['Kauce',realty,[/kauc|jistot\w* u najmu/],
      'Kauci i podmínky vrácení zachyťte písemně. Při převzetí i vrácení bytu pořiďte fotografie a podepište protokol o stavu vybavení. Při srážkách žádejte položkový rozpis a podklady.'],
    ['Nájemní smlouva',realty,[/najemni\w* smlouv|smlouv\w* o (pro)?najmu/],
      'Oddělte nájemné, zálohy na služby a energie. Ujasněte si vyúčtování, kauci, dobu nájmu, změny nájemného a ukončení. Stav bytu s vybavením zachyťte při předání.'],
    ['Hypotéka pro OSVČ',loan,[/osvc|zivnostnik|podnikatel/,/hypot|uver/],
      'Připravte daňová přiznání a přehled příjmů a závazků. Banky mohou příjem počítat různě, třeba ze zisku nebo obratu. Před rezervací si ověřte, jak posoudí váš způsob podnikání.',
      'U paušální daně se zeptejte, za jaké období banka požaduje výpisy z účtu a jak doložit obrat. Doklady do chatu neposílejte.'],
    ['Čerpání na stavbu',loan,[/cerpa/,/stavb|vystav|stavim/],
      'Banka může uvolňovat peníze po etapách podle postupu prací a hodnoty zástavy. Porovnejte podmínky čerpání s termíny faktur. Zjistěte, kolik vlastních peněz bude potřeba před první platbou.'],
    ['Předčasné splacení',money,[/predcasn|mimoradn/,/spla|doplat/],
      'Požádejte věřitele o vyčíslení k vybranému datu včetně případných nákladů. Porovnejte úsporu úroků s poplatky. U částečné splátky zjistěte, zda se zkrátí splatnost, nebo klesne splátka.'],
    ['Potíže se splácením',contact,[/nezvlad|prestal jsem zvladat|nemam na|nestih|nemohu|nemuzu|neschopn/,/splac|splatk|splati/],
      'Kontaktujte věřitele co nejdřív, ideálně před splatností. Sepište nutné výdaje a navrhněte únosnou splátku. Zeptejte se na celkové náklady změny. Pomoci může i bezplatná dluhová poradna.',
      'Sepište všechny dluhy, termíny, úroky a případné upomínky. Další drahá půjčka může problém prohloubit. Neignorujte úřední dopisy.'],
    ['Konsolidace',money,[/konsolid|slouc\w* (pujc|uver|dluh)/],
      'Konsolidace spojuje více závazků do jednoho úvěru. Nižší splátka může znamenat delší splácení. Sečtěte zbývající platby původních úvěrů a porovnejte je s celkovou částkou nové nabídky včetně nákladů na změnu.'],
    ['Porovnání půjček',money,[/spotrebitelsk\w* uver|pujc(k|e)/,/porovn|vybrat|srovna|pozor/],
      'U stejné částky a splatnosti porovnejte RPSN i celkovou částku k zaplacení. Ověřte cenu doplňkového pojištění, podmínky předčasného splacení a následky prodlení.'],
    ['Kontokorent',money,[/kontokorent/],
      'Kontokorent dovoluje jít na běžném účtu do mínusu až do sjednaného limitu. Příchozí platby dluh snižují. Ověřte úrok z čerpaných peněz, poplatky a termín povinného dorovnání.'],
    ['Anuitní splátka',loan,[/anuitni splat|\banuita\b/],
      'Anuitní splátka obsahuje část jistiny i úrok. Při stejné sazbě a nezměněných podmínkách bývá celková splátka stejná, ale postupně klesá podíl úroku a roste splácená část dluhu.'],
    ['Bonita',loan,[/bonit[ayu]/],
      'Bonita vyjadřuje schopnost splácet. Banka posuzuje doložitelné příjmy, výdaje, další závazky a platební historii. Zohlednit může i nevyužité úvěrové limity.'],
    ['Kreditní karta',money,[/kreditni kart|kreditk/],
      'Kreditní kartou čerpáte úvěr. U nákupů lze často využít bezúročné období, pokud včas splatíte celou požadovanou částku. Minimální splátka obvykle nestačí. Výběry hotovosti mohou mít jiná pravidla.'],
    ['Rodinný rozpočet','/finance/kalkulacky/#rezerva',[/rodinn\w* rozpoc|osobni rozpoc|sestavit rozpocet/],
      'Od čistého příjmu odečtěte bydlení, splátky, jídlo a dopravu. Roční a nepravidelné výdaje přepočítejte na měsíc. Ze zbytku oddělte rezervu a peníze na konkrétní cíle.',
      'Například při čistém příjmu 40 000 Kč, běžných výdajích 30 000 Kč a ročních platbách 24 000 Kč zbývá měsíčně 8 000 Kč.'],
    ['Spoření',money,[/terminovan\w* vklad|sporic\w* ucet/],
      'U spořicího účtu bývají peníze rychle dostupné, sazba se může měnit. U termínovaného vkladu ověřte délku vázání a cenu za předčasný výběr. Pohotovostní rezervu potřebujete mít po ruce.'],
    ['Složené úročení','/finance/kalkulacky/#investice',[/slozen\w* uroc|urok z uroku/],
      'Při složeném úročení získáváte výnos i z dřívějších výnosů. Například při stálých 5 % ročně vzroste 10 000 Kč za dva roky na 11 025 Kč před daní a poplatky. Jde o modelový příklad.'],
    ['Diverzifikace',invest,[/diverzifik|rozloz\w* rizik/],
      'Diverzifikace znamená rozložení peněz mezi různé investice. I několik fondů může držet stejné firmy. Porovnejte složení, obory a regiony. Riziko ztráty tím zcela nezmizí.'],
    ['Fondy ETF',invest,[/\betf\b/],
      'ETF je fond obchodovaný na burze. Často sleduje určitý index. Před nákupem zjistěte, co fond drží, jaké má náklady a jak se do výsledku promítá měnové riziko. Hodnota může klesat.',
      'Například fond sledující široký akciový index může držet stovky firem. Úzce zaměřený fond může být závislý na jediném oboru.'],
    ['Firemní dluhopisy',invest,[/\bdluhopis(?:y|u|em|um|ech)?\b/],
      'Koupí dluhopisu půjčujete peníze emitentovi. Ten nemusí zvládnout platit úroky ani vrátit jistinu. Prověřte jeho hospodaření, dluhy, zajištění a možnost prodeje před splatností.'],
    ['Začátky investování',invest,[/zacit (s )?invest|zacinam invest|prvni investic/],
      'Nejdřív si nechte dostupnou rezervu. Určete, kdy budete peníze potřebovat a jak velký pokles unesete. U variant porovnejte rozložení rizika, náklady a možnost výběru.'],
    ['Dlouhodobý investiční produkt',invest,[/\bdip\b|dlouhodoby investicni produkt/,/^(?:dip|co |jak funguje|vysvetl|dlouhodoby)|invest|penzi|duchod/],
      'DIP je dlouhodobý investiční produkt pro spoření na stáří. Výsledek závisí na zvolených investicích a nákladech. Před výběrem ověřte podmínky daňové podpory a dopady předčasného ukončení.'],
    ['Příprava na důchod',invest,[/duchod|na penzi|na stari/,/spor|setr|priprav|invest/],
      'Odhadněte rozdíl mezi budoucími výdaji a očekávanou penzí. Přehled pojištění a odhad důchodu nabízí ePortál ČSSZ. Zohledněte inflaci, dobu do důchodu a případný příspěvek zaměstnavatele.'],
    ['Podpojištění',insurance,[/podpojist/],
      'Při podpojištění je pojistná částka nižší než pojistná hodnota majetku. Pojišťovna může podle podmínek krátit i dílčí škodu. Po rekonstrukci zkontrolujte cenu obnovy a nastavení indexace.'],
    ['Pojištění bydlení',insurance,[/domacnost/,/nemovit|stavb|budov/,/pojist/],
      'Pojištění nemovitosti obvykle chrání stavbu a její pevné části, pojištění domácnosti především movité vybavení. U kuchyňské linky, sklepa nebo vestavěných skříní ověřte zařazení a limity ve smlouvě.'],
    ['Škoda od souseda',insurance,[/soused\w* (?:me |nas )?vytopil|vytopil\w* (?:me|nas) soused/],
      'Upozorněte souseda nebo správce, aby se zastavil únik vody. Až bude bezpečno, škodu vyfoťte a sepište poškozené věci. Ozvěte se své pojišťovně a se sousedem ověřte, zda má pojištění odpovědnosti.'],
    ['Vytopení sousedů',insurance,[/vytopit souseda omylem|vytopil\w* (?:jsem |jsme )?soused/,/soused/],
      'Pokud je to bezpečné, zastavte přívod vody a upozorněte sousedy a správce. Škodu vyfoťte a ohlaste pojišťovně. Pro škodu u souseda prověřte pojištění odpovědnosti, pro vlastní škodu majetkové pojištění.'],
    ['Pojistná událost',insurance,[/pojistn\w* udalost|nahlasit skodu/],
      'Nejdřív zajistěte bezpečí a podle možností zabraňte další škodě. Stav zdokumentujte, uschovejte účtenky a škodu co nejdříve nahlaste pojišťovně. Před likvidací poškozených věcí ověřte její pokyny.'],
    ['Spoluúčast',insurance,[/spoluucast/],
      'Spoluúčast je část škody, kterou nesete sami. Například u plně kryté škody 20 000 Kč a pevné spoluúčasti 2 000 Kč by pojišťovna vyplatila 18 000 Kč.'],
    ['Pojištění auta',insurance,[/povinn\w* ruceni|havarijni\w* pojist/],
      'Povinné ručení kryje zejména újmu způsobenou jiným provozem vozidla. Havarijní pojištění může krýt škody na vlastním vozidle. Porovnejte rozsah rizik, spoluúčast a asistenci.'],
    ['Cestovní pojištění',insurance,[/cestovni\w* pojist|pojisteni na cest/],
      'Ověřte léčebné výlohy, převoz domů a odpovědnost. Zkontrolujte cílovou zemi, plánované sporty a výluky u dřívějších nemocí. Číslo asistenční služby si uložte ještě před odjezdem.'],
    ['Pojištění invalidity',insurance,[/invalidit/,/pojist|kryt/],
      'Odhadněte výpadek příjmu po započtení případného invalidního důchodu a náklady na úpravu bydlení. Ve smlouvě ověřte kryté stupně invalidity, nemoc i úraz, výluky a způsob výplaty.']
  ];
  function guide(q,previous) {
    if (/\b(aktual\w*|dnes|nyni|letos|nejlepsi|kolik|ktery|ktera|ktere|kde|proc|kdy|mohu|muzu|zrusit|vypoved\w*|dan\w*|sazb\w*|vyhodnejsi|jak dlouho|porovnej|doporuc\w*|20\d\d)\b/.test(q) &&
        !/proviz|list vlastnictvi|dan z prodeje/.test(q)) return null;
    if (/zdaneni|danov/.test(q)) return null;
    if (/porovnat|rozdil|versus|\bvs\b| nebo /.test(q) &&
        !/podnaje?m|sporici|terminovan|povinn|havarijni|domacnost|spotrebitelsk|pujc/.test(q)) return null;
    const next=/^(a )?(co dal|co jeste|co potrebuji|jake podklady|co si pripravit|na co si dat pozor)$/.test(q);
    const example=/^(a )?(priklad|dej mi priklad|ukaz mi priklad)$/.test(q);
    if (next || example) {
      const row=guides.find(([title])=>title===previous);
      if (row && row[4] && example===row[4].startsWith('Například')) return [row[4],row[1]===contact?'Probrat s Markem':row[0],row[1],undefined,row[0]];
      return null;
    }
    const row=guides.find(([, ,patterns])=>patterns.every(p=>p.test(q)));
    if (!row) return null;
    const [title,path,,text]=row;
    const label=path===contact?'Probrat s Markem':path===insurance?'Pojištění':path===realty?'Reality':path===loan?'Hypotéky':path===money?'Finance':path===invest?'Investice':title;
    return [text,label,path,undefined,title];
  }

  // Drž hubu! Pouze samostatná replika, nikdy část klientova dotazu.
  const movieLines = [
    ['Jsem z Montargis!', /^(?:(?:ja )?(?:jmenuju se |jmenuji se |jsem |sem )?(?:quentin|kv?[ae]nt[aeiy]n) (?:a )?)?(?:(?:ja )?(?:jsem|sem) )?z (?:montargis|montarzi|montarzy|montarzis)(?: ty jis)?$/],
    ['Víš, že máš oči jako kůň?', /^(?:vis ze )?(?:ty )?mas (?:ty )?oci (?:jako|jak) kun$/],
    ['Mám udělat koně, co se chce projet?', /^mam udelat kone (?:co|ktery) se chce projet$/],
    ['Pěkná mechanika.', /^pekna mechanika$/],
    ['Tohle je Rubi, Rubi z Pito.', /^(?:tohle je |to je )?rub[iy](?: rub[iy])?(?: z (?:pito|pyto|puteaux))?$/],
    ['Bistro U dvou přátel.', /^(?:bistro |hospoda |restaurace )?u (?:dvou|2) (?:pratel|kamaradu)$/],
    ['Říkám mu půl prdeláci, ty žereš jak bagr.', /^(?:(?:rikam (?:mu |ti )?)?pul ?prdelac[ieua]?(?: (?:ty )?zeres jako? bagr)?|(?:ty )?zeres jako? bagr)$/],
    ['Ne, kadím.', /^ne kadim$/],
    ['Směnárna!', /^(?:tohle je |to je )?smenarna$/],
    ['Hledáme debila, jeřábníka a zabijáka.', /^hledame (?:jednoho )?debila (?:a )?jerabnika (?:a )?zabijaka$/],
    ['Jmenoval se Míšo nebo Mišel?', /^(?:(?:jmenoval|menoval|jmenuje) se )?mi(?:so|sa|cho) (?:a )?nebo (?:misel|michel)$/],
    ['Čistírna!', /^(?:tohle je |to je )?cistirna$/],
    ['Skvrna!', /^(?:tohle je |to je )?skvrna$/],
    ['Ty jíš?', /^ty jis$/]
  ];
  const movieCues = [
    /^(?:ja jsem |jsem |jmenuju se )?(?:quentin|kv?[ae]nt[aeiy]n)$/,
    /^(?:komisar |inspektor )?martin(?:o|eau)$/,
    /^(?:(?:ja )?(?:jsem|sem|je to) )?african z (?:martiniku?|martinique)(?: jeho otec je joseph)?$/,
    /^(?:film |hlaska z filmu )?drz hubu$/,
    /^vidis (?:tamhlety|tamhle ty) dve tlusty baby$/,
    /^to jsme my pitomce$/,
    /^mam jednoho a vy mi z nej delate zeleninu$/,
    /^tvuj plan byl primo genialni(?: ale jeste ho trosku vylepsime)?$/,
    /^(?:hele )?kdybych mel srovnat mercedes a bmw$/,
    /^(?:(?:quentin|kv?[ae]nt[aeiy]n) a rub[iy]|rub[iy] a (?:quentin|kv?[ae]nt[aeiy]n))$/
  ];
  let lastMovieLine;
  const usedMovieLines = new Set();
  function movieReply(q) {
    const cue=movieLines.find(([,pattern])=>pattern.test(q));
    if (!cue && !movieCues.some(pattern=>pattern.test(q))) return null;
    const available=movieLines.filter(line=>line!==cue && line!==lastMovieLine &&
      !q.includes(normalize(line[0])));
    if (available.every(line=>usedMovieLines.has(line))) usedMovieLines.clear();
    const fresh=available.filter(line=>!usedMovieLines.has(line));
    lastMovieLine=fresh[Math.floor(Math.random()*fresh.length)];
    usedMovieLines.add(lastMovieLine);
    return ['„'+lastMovieLine[0]+'“','',''];
  }

  function directReply(q, previous) {
    if (/prevod na bezpecn\w* ucet|prevest.*bezpecn\w* ucet|falesn\w* banker|podvodn\w* (sms|odkaz|platb)|prozradil\w* pin|poslal\w* penize podvodnik|banka.*bezpecn\w* ucet/.test(q))
      return ['Přerušte hovor, nic dalšího nepotvrzujte a peníze nepřevádějte. Okamžitě zavolejte bance na číslo z karty nebo její aplikace. Požádejte o zabezpečení účtu a prověření plateb. Při probíhajícím podvodu volejte 158.', '', ''];
    const neighbor = /\bsoused/.test(q);
    const dispute = previous === 'Sousedský spor';
    if (neighbor || dispute) {
      if (/vyhroz|napadl|agresiv|nasil|ohrozu|zabit/.test(q))
        return ['Pokud vám teď hrozí nebezpečí, přesuňte se do bezpečí a volejte 158 nebo 112. Se sousedem se nekonfrontujte. Výhrůžky si uschovejte, pokud je to bezpečné.', 'Sousedský spor', ''];
      if (/hluk|hluc|dela ramus|nocni klid|rusi v noci|dupou|dupe|hlasit/.test(q))
        return ['Zapište si, kdy hluk začíná a jak dlouho trvá. Pokud je to bezpečné, zkuste se domluvit na konkrétní hodině ztišení. Při opakování informujte správce domu. Probíhající rušení nočního klidu můžete oznámit obecní policii na 156.', 'Sousedský spor', ''];
      if (dispute && /nepom|nefung|odmita|domluv|co dal/.test(q))
        return ['Sepište konkrétní události a navrhněte řešení písemně. V bytovém domě můžete zapojit správce nebo výbor SVJ, v nájmu i pronajímatele. Pokud obě strany souhlasí, může pomoci mediátor.', 'Sousedský spor', ''];
      if (neighbor && /problem|spor|vyporadat|konflikt|obtezu|neshod|zly|neprizpusob|sikan/.test(q))
        return ['Pokud je to bezpečné, řekněte sousedovi v klidu, co vám vadí, a navrhněte konkrétní změnu. Když se situace opakuje, zapisujte si události s datem a časem. Jde o hluk, výhrůžky, nebo něco jiného?', 'Sousedský spor', ''];
    }
    if (/\bzivotni\w* pojist|\bzivotk[oaue]|pojisteni zivota/.test(q) &&
        /nastav|sjedna|vybrat|zvolit|potrebu|na co|jak spravne/.test(q))
      return ['Spočítejte, kolik by domácnosti každý měsíc chybělo při dlouhé nemoci, invaliditě nebo úmrtí. Zvažte, jak dlouho byste pomoc potřebovali. Zohledněte dluhy, úspory i stávající krytí. Podle toho porovnejte pojistné částky, dobu krytí, čekací doby a výluky.', ...cover.slice(1)];
    const joke = galaxyReply(q);
    if (joke) return joke;
    if (/^(kdo (je|byl) (to )?)?petr pavel$/.test(q))
      return ['Petr Pavel je český generál ve výslužbě. V roce 2023 se stal prezidentem České republiky.', '', ''];
    if (/^(kdo (je|byl) (to )?)?adolf hitler$/.test(q))
      return ['Adolf Hitler byl diktátor nacistického Německa v letech 1933 až 1945. Jeho režim rozpoutal druhou světovou válku v Evropě a spáchal holokaust.', '', ''];
    if (/^(co je (to )?)?al?mdudler$/.test(q))
      return [(q.endsWith('amdudler') ? 'Myslíte Almdudler? Je to' : 'Almdudler je') + ' rakouská perlivá limonáda s výtažky z alpských bylin.', '', ''];
    if (/\bdino[sz]aur\w*\b/.test(q) &&
        /\b(nej)?obliben\w*\b|\b(nejradsi|nejradeji|oblibujes|preferujes)\b/.test(q) &&
        !/\b(muj|mojeho|u deti|mezi detmi|na svete)\b/.test(q))
      return ['Dlouho se mě nikdo nezeptal, jakej je můj oblíbenej dinosaur. Nezeptal. Dlouho se mě nikdo nezeptal. Je to stegosaur, je to stegosaur.', '', ''];
    const named = /\bzboril\w*\b|\b(marek|marka|markovi|markem)(?:$| (?:je|pracuje|dela|resi|pomaha|nabizi|umi|s|v|ve|z|na)\b)/.test(q);
    const about = named || previous === profile[1] || /\b(jeho|ten makler|ten poradce|o nem)\b/.test(q);
    if (/\b(kuloar\w*|drb[yu]?|pomluv\w*|penis\w*|pero|sexual\w*|intimn\w*)\b/.test(q) ||
        (about && /\b(otec|otce|matka|rodic\w*|manzel\w*|pritelkyn\w*|puvod\w*|narodnost\w*|rasy|rasa|afrikan\w*|soukrom\w*|prej|pry|rika se|bydli)\b/.test(q)))
      return ['Soukromí ani neověřené informace o lidech nekomentuji. Rád vám pomůžu s bydlením nebo financemi.', '', ''];
    if (named && /kontakt|zavolat|telefon|napsat|schuzk|e mail/.test(q))
      return ['Markovi můžete zavolat nebo napsat přes kontaktní formulář. První konzultace je zdarma a nezávazná.', 'Kontaktovat Marka', contact];
    if (/\bsmenarn\w*\b/.test(q) && /kurz|nakup|prodej|vymen|poplat/.test(q) && !/kde|nejbliz|otevir|adresa|dnes|aktual|eur|usd|dolar|nemovit|hypotek|prostor/.test(q))
      return ['Když kupujete cizí měnu, sledujte kurz „prodej“. Když ji měníte zpět na koruny, sledujte „nákup“. Před výměnou si nechte potvrdit konečnou částku včetně poplatků.', 'Finance', money];
    const practical = guide(q,previous);
    if (practical) return practical;
    if (/\b(stavet|postavit|vystavb\w*|stavb\w* domu|rozestaven\w*)\b/.test(q) &&
        !/pojist|stavebni povoleni|danov|zakon/.test(q)) return build;
    if (previous === build[1] && /pozem|^ano$|^ne$|parcel/.test(q)) {
      if (/nemam|^ne$|teprve|koupit|hledam/.test(q))
        return ['Před koupí ověřte, zda na pozemku můžete stavět, jak je zajištěný přístup a kolik budou stát přípojky. S bankou proberte financování pozemku i následné stavby.', ...build.slice(1)];
      if (/mam|vlastni|vlastnim/.test(q))
        return ['Hodnota vlastního pozemku může pomoci se zajištěním úvěru. Připravte si rozpočet stavby a plán jednotlivých etap a ověřte s bankou, kdy uvolní peníze.', ...build.slice(1)];
    }
    if (/pojist/.test(q) && /porad|pom[oau]|resite|umis|muzete/.test(q) &&
        !/domacnost|stavb|zivot|aut[oam]|vyluk|skod|odpovednost|nemovit|prij[em]|uraz/.test(q)) return cover;
    if (previous === cover[1] && /stavbu|nemovitost|samotny dum/.test(q))
      return ['U pojištění stavby porovnejte náklady na její obnovu s pojistnou částkou. Zkontrolujte také, zda smlouva zahrnuje vedlejší stavby a rizika typická pro danou lokalitu.', ...cover.slice(1)];
    if (previous === cover[1] && /prijem|prijmu|nemoc/.test(q))
      return ['Spočítejte, jaké výdaje byste při delší nemoci museli dál hradit a jak dlouho by stačila rezerva. U pojištění pracovní neschopnosti si ověřte, od kterého dne vzniká nárok na plnění.', ...cover.slice(1)];
    if (previous === cover[1] && /vybaveni|domacnost/.test(q))
      return ['Pojištění domácnosti se týká například nábytku a elektroniky. Sečtěte, kolik by stálo pořídit vybavení znovu, a ověřte limity na dražší věci.', ...cover.slice(1)];
    if (named || /kdo je (?:ten )?(?:makler|poradce)|kdo stoji za (?:timto )?webem/.test(q) ||
        /\b(nedela|dela|pracuje|zabyva se)\b.*(nemovitost|realit|financ)/.test(q) ||
        (previous === profile[1] && /\b(kdo|kde pracuje|cim|co dela|zameruje|je to|je on)\b/.test(q))) return profile;
    return null;
  }
  function answer(question) {
    const q = normalize(question);
    if (/\brpsn\b/.test(q))
      return ['RPSN je roční procentní sazba nákladů. Vedle úroku zahrnuje i další povinné náklady úvěru.', 'RPSN na Banky.cz', 'https://www.banky.cz/slovnik/rpsn/'];
    if (/\brepo\b|\breposaz|diskontni sazb|lombardni sazb/.test(q) ||
        (/\bcnb\b|cesk\w+ narodni bank/.test(q) && /sazb/.test(q)))
      return ['Aktuální sazby včetně data platnosti najdete v tabulce ČNB.', 'Sazby ČNB', cnb];
    if (/hypoindex/.test(q) || (/hypot[eé]|hypo\b|uver\w* na bydleni/.test(q) &&
        /urok|sazb/.test(q) && !/histor|loni|predpov|budou|vypoc|spocit|spl[aá]tk|20\d\d/.test(q)))
      return ['Průměrnou nabídkovou sazbu se nepodařilo ověřit. Aktuální Swiss Life Hypoindex najdete u zdroje.', 'Hypoindex.cz', indexUrl];
    const housing = /\b(?:nemovitost\w*|byt(?:u|y|em|e)?|dum|domu|domy|bydleni|rodinny domek)\b/.test(q);
    const choosing = /\b(?:vybrat|vybir\w*|vyber\w*|volit|zvolit|porovnat|rozhodnout|kriteri\w*)\b/.test(q);
    if (housing && choosing && !/proda|prodej|hypotek|pojist|uver|makler|invest|sazb/.test(q))
      return ['Začněte rozpočtem včetně oprav a měsíčních nákladů. Porovnejte dojíždění, dispozici a technický stav. Okolí si projděte i večer, kdy lépe posoudíte hluk a parkování.', 'Na co se ptát při prohlídce', '/clanky/prohlidka-bytu/'];
    if (/sazb|urok|garanc|garant|vynos|doporuc|nejlepsi|proviz|kam invest|schvali|kolik dostanu/.test(q))
      return ['Konkrétní podmínky ani osobní doporučení tu neurčím. Proberte svou situaci přímo s Markem.', 'Domluvit konzultaci', contact];
    for (const card of document.querySelectorAll('#properties a.listing')) {
      const city = card.querySelector('h3')?.textContent.trim();
      const id = card.querySelector('.kicker')?.textContent.match(/\d{4,}/)?.[0];
      if (!city || card.origin !== 'https://swisslife-reality.cz') continue;
      const place = normalize(city).split(' ')[0];
      if ((id && q.split(' ').includes(id)) || (place.length >= 4 && q.split(' ').includes(place))) {
        const detail = [...card.querySelectorAll('h3,p:not(.kicker),strong')].map(n => n.textContent.trim());
        return [detail.join(' · ') + '. Dostupnost ověřte u Marka.', 'Kontaktovat Marka', contact];
      }
    }
    const input = features(q);
    let best = .46, match;
    for (const [sample, topic] of samples) {
      let common = 0;
      for (const gram of sample) if (input.has(gram)) common++;
      const score = common / Math.sqrt(sample.size * input.size);
      if (common >= 3 && score > best) {
        best = score;
        match = topic;
      }
    }
    if (match && match[3] === '/o-mne/' && !/marek|markov|zboril|makler|poradce/.test(q)) match = null;
    return match ? match.slice(1) : ['Co konkrétně vás zajímá? Bez AI se zaměřuji na reality a finance. Zkuste dotaz rozvést do celé věty.', 'Napsat Markovi', contact];
  }

  // Opravujeme jen jednoznačné odchylky od známých delších slov.
  const vocabulary = ('hypoteka hypoteky hypoteku refinancovani refinancovat fixace ' +
    'pojisteni investice investovat sporeni rezervu rezerva kalkulacka splatka ' +
    'nemovitost nemovitosti prohlidka nabidky konzultace kontakt inflace reposazba ' +
    'hypoindex urokova konsolidace kontokorent domacnosti penzijni').split(' ');
  function closeWord(a,b) {
    if (Math.abs(a.length-b.length)>1) return false;
    if (a.length>b.length) return closeWord(b,a);
    let i=0;
    while (i<a.length && a[i]===b[i]) i++;
    if (a.length<b.length) return a.slice(i)===b.slice(i+1);
    return a.slice(i+1)===b.slice(i+1) ||
      (a[i]===b[i+1] && a[i+1]===b[i] && a.slice(i+2)===b.slice(i+2));
  }
  function correct(question) {
    const words = question.split(/([^\p{L}]+)/u);
    return words.map((word,i)=>{
      if (!/^\p{L}+$/u.test(word)) return word;
      const key = normalize(word);
      if (words[i+2] && /^\s+$/.test(words[i+1]) && /^\p{L}+$/u.test(words[i+2])) {
        const joined = key+normalize(words[i+2]);
        const found = vocabulary.filter(v=>v.length>=9 && closeWord(joined,v));
        if (found.length===1 && !vocabulary.includes(key) && !vocabulary.includes(normalize(words[i+2]))) {
          words[i+1]=words[i+2]='';
          return found[0];
        }
      }
      if (/^(fixaci|investici|nabidka|splatky|inflaci|kontaktu|kontaktni)$/.test(key) || key.length<5 || vocabulary.includes(key)) return word;
      const matches = vocabulary.filter(v=>v.slice(0,-1)!==key.slice(0,-1) && closeWord(key,v));
      return matches.length===1 ? matches[0] : word;
    }).join('');
  }

  const recent = [];
  function contextFor(q, previous) {
    const history = [previous,...recent];
    if (/^(a )?(uz )?(pozemek|parcelu) (uz )?(mam|nemam)$/.test(q) && history.includes(build[1])) return build[1];
    if (/^(a )?(vybaveni|domacnost|prijem|samotnou stavbu)$/.test(q) && history.includes(cover[1])) return cover[1];
    if (/^(a )?(vratme se k |zpet k )?(ltv|rpsn) (priklad|v praxi)$/.test(q))
      return q.includes('ltv') ? 'LTV' : 'RPSN';
    return previous;
  }
  const definitions = [
    [/^hypoteka$/, 'Hypotéka je úvěr zajištěný nemovitostí. Obvykle slouží ke koupi, stavbě nebo rekonstrukci bydlení.', 'Hypotéka','/finance/hypoteky/'],
    [/^refinancovani( hypoteky)?$/, 'Při refinancování splatíte původní úvěr novým. Porovnejte úrok, poplatky i celkovou částku při stejné splatnosti.', 'Konec fixace','/clanky/konec-fixace/'],
    [/^(financni )?rezerva$/, 'Finanční rezerva jsou rychle dostupné peníze na nečekané výdaje nebo výpadek příjmu.', ...topics.find(t=>t[0].startsWith('rezerva|')).slice(2)],
    [/^pojisteni$/, 'Pojištění pomáhá pokrýt finanční dopady sjednaných rizik. Ve smlouvě rozhodují limity, výluky a spoluúčast.', ...cover.slice(1)],
    [/^investovani$|^investice$/, 'Při investování vkládáte peníze do aktiv s očekáváním výnosu. Jejich hodnota může i klesnout.', ...topics.find(t=>t[0].startsWith('investice|')).slice(2)]
  ];
  // Výpočty probíhají jen na zařízení. Do odkazu patří pouze typ výpočtu.
  const tools = [
    ['rezerva', /rezerv\w*|financni polstar/, 'Finanční rezerva', 'Sečtěte nutné měsíční výdaje včetně bydlení. V kalkulačce uvidíte, kolik ještě chybí po započtení dostupných úspor.'],
    ['refinancovani', /refinanc\w*|zmen\w* bank\w*|konec fixace|konci mi fixace/, 'Refinancování', 'Porovnejte obě nabídky při stejném zůstatku a splatnosti. Započítejte i jednorázové náklady změny banky.'],
    ['investice', /invest\w*|pravideln\w* vklad\w*/, 'Pravidelná investice', 'Zkuste vedle očekávaného výnosu také nulu a pokles. Kalkulačka oddělí vaše vklady od výsledné hodnoty.'],
    ['dostupnost', /hypot\w*|uver\w*|pujcit|pujci/, 'Dostupnost hypotéky', 'Vyjděte z měsíční splátky, kterou unesete i s rezervou. Výpočet ukáže orientační částku a dopad vyšší sazby. Schválení záleží na bance.']
  ];
  function planning(q,previous) {
    if (/^(a )?(jake jsou |kolik jsou )?(aktualni )?(sazby|uroky)( dnes| ted)?$/.test(q) && /fixace|refinanc/i.test(previous))
      return answer('aktualni sazby hypotek');
    if (/^(a )?(jak dlouho (to )?trva|za jak dlouho|co potrebuji)( vyrizeni hypoteky)?$/.test(q) &&
        (/hypot/i.test(previous) || /hypoteky/.test(q)))
      return ['Vyřízení hypotéky může zabrat několik týdnů. Připravte podklady k příjmům a nemovitosti a před podpisem rezervace si u banky ověřte termín čerpání.', 'Jak řešit hypotéku','/finance/hypoteky/'];
    const follow = /^(a )?(kde (to )?|jak (to )?)?(spocitat|spocitam|spocitejte|spocitej|spocitat si|vypocitat|kalkulacka)( mi)?( to)?( prosim)?$/.test(q);
    const wants = /spocit|vypoc|kalkulac|kolik (si )?(muzu|mohu|potrebuji|nasporim|odkladat)|na jakou hypoteku|vyplati se|dostupnost hypotek|kolik mi banka/.test(q);
    if (!follow && !wants) return null;
    if (/^(kalkulacka|spocitat splatku)$/.test(q) && !previous) return null;
    if (/splatk/.test(q) && !/refinanc|zmen\w* bank/.test(q))
      return topics.find(t=>t[0].startsWith('splátka|')).slice(1);
    const key = follow ? normalize(previous) : q;
    const tool = tools.find(([,pattern])=>pattern.test(key));
    if (tool) return [tool[3],tool[2],'/finance/kalkulacky/#'+tool[0]];
    if (/^(financni kalkulacky|dalsi kalkulacky|jake mate kalkulacky)$/.test(q))
      return ['Můžete porovnat refinancování nebo si spočítat rezervu, investici a dostupnost hypotéky.','Finanční kalkulačky','/finance/kalkulacky/'];
    return null;
  }

  function intent(q,previous) {
    const concept=q.replace(/^(co je to|co je|co znamena|jak funguje|vysvetli mi|vysvetlete mi|definice) /,'');
    if (concept!==q && /fixace/.test(concept)) return financeReply(concept,previous);
    if (concept!==q || /^refinancovani/.test(q)) {
      const match=definitions.find(([pattern])=>pattern.test(concept));
      if (match) return match.slice(1);
    }
    if (/^(a )?(priklad|ukaz mi priklad|dej mi priklad)$/.test(q) && /fixace/i.test(previous))
      return ['Například u tříleté fixace platíte sjednanou sazbu tři roky, i když hypotéku splácíte dvacet let. Poté si s bankou domluvíte novou sazbu.', 'Fixace hypotéky','/clanky/konec-fixace/'];
    if (/^(a )?(co dal|co ted|co mam delat|co potom)$/.test(q) && /fixace/i.test(previous))
      return financeReply('konec fixace',previous);
    if (/^(a )?(jake jsou |kolik jsou )?(aktualni |dnesni )?(sazby|uroky)( dnes| ted)?$/.test(q) && !/hypot/i.test(previous))
      return ['Zajímají vás sazby hypoték, sazby ČNB, nebo úroky na spořicích účtech?', '', ''];
    if (/^(a )?(jak to funguje|proc|co dal|co ted|priklad|jak dlouho|kolik)$/.test(q) && !previous)
      return ['Které téma máte na mysli? Stačí doplnit pár slov.', '', ''];
    return null;
  }

  function credible(data,q,context) {
    const s=data.reply;
    if (typeof s!=='string' || !s.trim() || s.length>700 || /https?:|www\.|[<>]|i['’]m sorry|i can['’]t|\b(the|your|please|cannot|sorry|you|should)\b/i.test(s)) return false;
    if (!/[áčďéěíňóřšťúůýž]/i.test(s) && !/\b(je|pro|se|na|do|nebo|jak|co|jsou|ano)\b/i.test(s)) return false;
    if (/\b(?:garantuji|zarucuji|bezrizikov\w*|jisty zisk|urcite vam schvali|nemuzete prodelat)\b/.test(normalize(s)) &&
        !/\b(?:neni|neexistuje|nikdo|nejsou)\b/.test(normalize(s))) return false;
    if (!data.source && !data.wiki && /\d\s*(?:%|Kč|CZK|EUR)/i.test(s)) return false;
    const evidence=normalize(s+' '+(data.title || ''));
    if (/strel|naboj|zbran|puska/.test(evidence) && !/strel|naboj|zbran|puska/.test(q)) return false;
    if (data.wiki) {
      if (!Number.isSafeInteger(data.wiki) || data.wiki<=0 || typeof data.title!=='string') return false;
      const keys=normalize(q+' '+context).split(' ').filter(w=>w.length>=4 && !/^(ktery|ktera|jaky|jaka|jsou|znamena|funguje|prosim|rekni|vysvetli)$/.test(w));
      if (keys.length && !keys.some(w=>evidence.includes(w.slice(0,5)))) return false;
    }
    return true;
  }

  const host = document.createElement('div');
  const root = host.attachShadow({mode:'open'});
  root.innerHTML = `
    <style>
      :host{font:16px/1.45 system-ui,sans-serif;color:var(--ink,#353535)}
      *{box-sizing:border-box}
      button,input{font:inherit;border:1px solid #aaa;border-radius:8px;background:var(--surface,white);color:inherit;padding:9px}
      button,a{cursor:pointer;color:var(--wine,#961931);font-weight:600}
      button:hover{background:var(--tint,#f9eeee)}
      :focus-visible{outline:3px solid var(--ink,#353535);outline-offset:2px}
      #open,button[type=submit]{background:#c71930;color:white;border:0}
      #open{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:20;width:48px;height:48px;border-radius:50%;box-shadow:0 2px 10px #0003}
      dialog{color:inherit;background:var(--surface,white);width:min(390px,94vw);max-width:96vw;max-height:92dvh;border:0;border-radius:16px;padding:18px;margin:auto 3vw 4vh auto}
      #open:has(+ dialog[open]){visibility:hidden}
      dialog:has(#log:not(:empty)) > p{display:none}
      dialog::backdrop{background:#25252540}
      header,form,nav{display:flex;align-items:center;gap:8px}
      header{justify-content:space-between;font-size:19px}
      header button{border:0;font-size:24px;padding:2px 12px}
      nav{display:grid;grid-template-columns:1fr 1fr;font-size:14px}
      nav button{border-color:var(--line,#dfbcc2)}
      small{display:block;color:var(--muted,#575757);margin:10px 0}
      input{min-width:0;flex:1}
      label{display:flex;align-items:center;font-weight:600;gap:8px;cursor:pointer}
      #ai{flex:none;width:20px;height:20px;accent-color:#a11c36}
      small a{display:inline}
      form button{font-size:14px}
      dialog[open]{display:flex;flex-direction:column;box-sizing:border-box}
      dialog > :not(#log){flex-shrink:0}
      #log{max-height:52dvh;min-height:0;overflow:auto;overscroll-behavior:contain;overflow-wrap:anywhere;margin:12px 0}
      #log:not(:empty){min-height:110px}
      @media(max-width:520px){
        dialog{padding:12px;margin:auto 3vw max(2dvh,env(safe-area-inset-bottom)) auto;max-height:96dvh}
        nav{gap:5px}
        nav button{padding:6px}
        small{font-size:13px;line-height:1.35;margin:6px 0}
        #log{margin:8px 0}
      }
      @media(max-width:350px){#log div:nth-child(n){padding:6px;line-height:1.35}}
      #log div{padding:10px;background:var(--card,#f4f4f4);border-radius:9px;margin-bottom:6px}
      #log div:nth-child(odd){text-align:right;background:var(--tint,#fceff1)}
      a{display:block;margin-top:6px}
    </style>
    <button id="open" aria-label="Otevřít asistenta MZ" aria-haspopup="dialog" title="Asistent MZ">
      <svg viewBox="0 0 24 24" width="26" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true" style="display:block;margin:auto"><path d="M7 18H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-6l-6 4zM7 9h10M7 13h6"/></svg>
    </button>
    <dialog aria-label="Asistent MZ">
      <header><strong>Asistent MZ</strong><button autofocus aria-label="Zavřít asistenta">×</button></header>
      <p>S čím vám pomůžu?</p>
      <nav aria-label="Rychlé dotazy"><button>Odhad ceny</button><button>Nabídky</button><button>Hypotéka</button><button>Kontakt</button></nav>
      <div id="log" role="log" aria-label="Konverzace"></div>
      <label><input id="ai" type="checkbox" autocomplete="off" aria-describedby="notice">Zapnout odpovědi AI</label>
      <small id="notice">Se zapnutou AI souhlasíte s předáním dotazu a tématu službě Cloudflare a hledaných výrazů Wikipedii. AI se může mýlit. Bez AI chat zůstává v zařízení. Osobní údaje neuvádějte. <a href="/ochrana-osobnich-udaju/#asistent">Podrobnosti</a></small>
      <form autocomplete="off"><input required maxlength="250" spellcheck="false" aria-label="Váš dotaz" placeholder="Napište dotaz…"><button type="submit">Odeslat</button></form>
    </dialog>`;
  const get = selector => root.querySelector(selector);
  const dialog = get('dialog'), log = get('#log'), input = get('form input'), ai = get('#ai');
  get('#open').onclick = () => dialog.showModal();
  get('header button').onclick = () => dialog.close();
  let pending, lastGalaxy, topic = '';
  function cancel() {
    pending?.abort();
    pending = null;
    get('button[type=submit]').disabled = false;
  }
  ai.onchange = () => { cancel(); recent.length=0; lastGalaxy = undefined; topic = ''; };
  dialog.onclose = () => {
    cancel();
    ai.checked = false;
    recent.length=0;
    lastGalaxy = undefined;
    topic = '';
    log.replaceChildren();
    input.value = '';
  };
  const savingsUrl='https://www.banky.cz/prehled-a-porovnani/sporici-ucet/';
  const savingsTopic='Srovnání spořicích účtů';
  function savingsQuestion(q,previous) {
    const follow=previous===savingsTopic && /^(?:a |pro |pri |co |kdyz |na )*(?:\d|milion|jake podminky|bez podminek|bez karty)/.test(q)
      && !/hypot|pujc|uver|invest|pojist|terminovan|akci|koup/.test(q);
    const account=/\bsporici\w* (?:bankovni )?(?:ucet|uct\w*|konto)|\bsporak\b/.test(q);
    if (!follow && !(account && /nej|vyhod|sazb|uro[kc]|porovn|srovn|jaka banka|ktera banka|kde|nabidk|kolik|aktual|dnes/.test(q)
        && !/terminovan|jak (?:se )?(?:pocita|vypoc|zdan)|histor|loni|predpov/.test(q))) return null;
    if (/dets|deti|dite|eur\b|eurech|usd|dolar|junior|podnikatel/.test(q))
      return ['Toto srovnání zahrnuje běžné korunové spořicí účty pro dospělé. Pro jiný typ účtu zkontrolujte nabídky zvlášť.','Porovnat s Markem',contact];
    return ['Sazby se nepodařilo ověřit. V přehledu Banky.cz porovnejte úrok pro svou částku, limity a podmínky bonusu.',savingsTopic,savingsUrl];
  }
  function savingsText({rows,checked},q) {
    if(!Number.isFinite(checked) || Math.abs(Date.now()-checked)>7200000 || rows.length!==3 ||
       !rows.every((r,i)=>r.amount===[100000,400000,1000000][i] && Number.isFinite(r.rate) && r.rate>0 && r.leaders.length)) throw Error();
    const date=new Date(checked).toLocaleDateString('cs-CZ',{timeZone:'Europe/Prague'});
    const digits=q.replace(/(\d) (?=\d)/g,'$1');
    const amount=digits.match(/\b(\d+) *(tisic\w*|tis|milion\w*|mil|k)?\b/);
    const value=amount?Number(amount[1])*(amount[2]?.startsWith('mil')?1e6:amount[2]?1000:1):/\bmilion\b/.test(q)?1e6:null;
    const exact=rows.find(r=>r.amount===value);
    const show=exact?[exact]:rows;
    const lines=show.map(r=>r.amount.toLocaleString('cs-CZ')+' Kč – '+r.leaders.map(l=>l.bank+(exact?' ('+l.product+')':'')).join(', ')+' '+r.rate.toLocaleString('cs-CZ',{minimumFractionDigits:2})+' %');
    const note=exact?.leaders.length===1 && exact.leaders[0].note;
    const intro=/bez (?:podmin|kart|aktiv|prij)/.test(q)?'Účty bez podmínek zdroj samostatně neřadí. ':
      value && !exact?'Pro tuto částku tabulka nemá přesný údaj. ':'';
    return intro+'Nejvyšší uvedené roční sazby mezi porovnanými bankami podle Banky.cz (načteno '+date+')\n'+lines.join('\n')+
      '\n'+(note?'Detail z tabulky – '+note+'. ':'')+'Ověřte limit vkladu, požadovaný příjem a platby kartou. '+(exact?'':'Pro detail napište jednu z částek.');
  }

  async function ask(question, typed = false) {
    if (!question.trim()) return;
    cancel();
    let query = correct(question);
    const clean = s => normalize(s).replace(/^(?:dobry den|ahoj|zdravim|prosim) (?:prosim )?/, '');
    let q = clean(query);
    const previous = contextFor(q,topic);
    recent.unshift(topic);
    recent.length = Math.min(recent.length,2);
    if (/hypot/i.test(previous) && /^(a )?(jake jsou |kolik jsou )?(aktualni |dnesni )?(sazby|uroky)( dnes| ted)?$/.test(q)) {
      query = 'Aktuální sazby hypoték';
      q = normalize(query);
    }
    const direct = movieReply(clean(question)) || savingsQuestion(clean(question),previous) || directReply(q, previous) || financeReply(q, previous) || planning(q, previous) || intent(q,previous);
    const [reply, label, href, galaxyClue, guideTopic] = direct || answer(query);
    lastGalaxy = galaxyClue;
    const useAI = typed && ai.checked && !direct && !/@|(?:\d[ .+/-]*){6}|https?:|www\./i.test(question);
    const followUp = /^(a jak |a co |a proc |proc |co dal|a dal|co to |muzes to |ukaz|dej mi priklad|priklad|jak se to |jak to |cim se |a cim se )/.test(q);
    const term = q.match(/\b(rpsn|ltv|dsti|dti|iban|swift)\b/);
    if (guideTopic) topic = guideTopic;
    else if (direct) topic = href === '/clanky/konec-fixace/' && label.startsWith('Co si') ? 'Fixace hypotéky' : label.split(' na Banky.cz')[0];
    else if (term) topic = term[1].toUpperCase();
    else if (label !== 'Napsat Markovi' && (!followUp || !topic || label !== 'Domluvit konzultaci'))
      topic = href === indexUrl ? 'Hypotéky' : label;
    else if (!followUp && label === 'Napsat Markovi') topic = '';
    // U doplnění dotazu odešleme jen pevný název tématu, bez historie.
    const continuation = guides.some(([title])=>title===previous) &&
      /^(?:a |jak (?:to|se to)|co kdyz|proc |kolik |kdy |co jeste|co dal|priklad)/.test(q) &&
      !/\b(?:novy dotaz|zmenme|ted jine tema)\b/.test(q);
    if (!direct && continuation && !term && (label==='Napsat Markovi' || label==='Domluvit konzultaci')) topic=previous;
    const currentTopic = /^[\p{L} ]{1,45}$/u.test(topic) ? topic : '';
    if (['Zobrazit nabídky','Kontaktovat Marka'].includes(label)) topic = '';
    const line = document.createElement('div'), response = document.createElement('div');
    line.textContent = question;
    const message = document.createElement('span');
    message.textContent = useAI ? 'AI připravuje odpověď…' : reply;
    response.append(message);
    const link = document.createElement('a');
    link.href = href;
    link.textContent = label + ' →';
    link.onclick = () => dialog.close();
    if (href && label !== 'Napsat Markovi') response.append(link);
    function contactMark() {
      const action = document.createElement('a');
      action.href = contact;
      action.textContent = 'Domluvit konzultaci s Markem Zbořilem →';
      action.onclick = () => dialog.close();
      response.append(action);
    }
    if (href === '/#properties' || href === cover[2]) contactMark();
    log.append(line,response);
    function revealReply() {
      if (!response.isConnected || response !== log.lastElementChild) return;
      const top = response.getBoundingClientRect().top - log.getBoundingClientRect().top;
      log.scrollTop = Math.min(log.scrollHeight - log.clientHeight, log.scrollTop + top);
    }
    requestAnimationFrame(revealReply);
    input.value = '';
    if (href === savingsUrl) {
      link.textContent='Srovnání na Banky.cz →';
      contactMark();
    }
    if (!useAI && href !== indexUrl && href !== savingsUrl) return;
    const controller = new AbortController();
    pending = controller;
    get('button[type=submit]').disabled = true;
    const timeout = setTimeout(() => controller.abort(), 24000);
    try {
      if (href === savingsUrl) {
        message.textContent='Ověřuji sazby na Banky.cz…';
        const res=await fetch('/.netlify/functions/sporeni',{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'});
        if(!res.ok) throw Error();
        const data=await res.json();
        if(!controller.signal.aborted) {
          message.style.whiteSpace='pre-line';
          message.textContent=savingsText(data,clean(question));
        }
        return;
      }
      if (href === indexUrl) {
        message.textContent = 'Ověřuji Swiss Life Hypoindex…';
        const index = await fetch('/.netlify/functions/hypoindex', {
          signal:controller.signal, credentials:'omit', referrerPolicy:'no-referrer'
        });
        if (!index.ok) throw new Error();
        const {year,month,rate} = await index.json();
        if (!Number.isInteger(year) || !Number.isInteger(month) || month<1 || month>12 ||
            !Number.isFinite(rate) || rate<=0 || controller.signal.aborted) throw new Error();
        const period = new Date(year,month-1,1).toLocaleDateString('cs-CZ',{month:'long',year:'numeric'});
        const percent = rate.toLocaleString('cs-CZ',{minimumFractionDigits:2});
        message.textContent = 'Swiss Life Hypoindex za '+period+' uvádí průměrnou nabídkovou sazbu hypoték '+percent+' % ročně. Konkrétní nabídka banky závisí mimo jiné na délce fixace a podílu vlastních peněz.';
        return;
      }
      // U obecných praktických dotazů stačí jedna odpověď modelu bez plánování vyhledávání.
      const advice = /^(jak |na co |co (?:mam|si|bych|kdyz)|s cim )/.test(q) &&
        /hypote|pojist|invest|prodej|prodat|odhad|nemovit|koupi bytu|koupit byt/.test(q) &&
        !/aktual|dnes|nyni|letos|\d|cnb|sazb|urok|inflac|kurz|poplat|pravn|zakon|danov|\bdan|lhut|nabidk|kolik|zdroj|vyhled|banky cz|zboril|podpor|dotac|limit|podmink|predpis|refinanc/.test(q);
      const result = await fetch('https://mz-asistent.marekzboril-web.workers.dev/chat', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({question:query,topic:currentTopic,search:!advice}), signal:controller.signal,
        credentials:'omit', referrerPolicy:'no-referrer', redirect:'error'
      });
      if (!result.ok) {
        if (pending === controller && [429,503].includes(result.status)) {
          recent.length=0;
          ai.checked = false;
          topic = '';
        }
        throw new Error();
      }
      const data = await result.json();
      if (controller.signal.aborted) throw new Error();
      if (data.general && /nepodařilo najít spolehlivý aktuální zdroj/.test(data.reply) &&
          /hypote|uver|nemovit|pojist|invest|najem|sazb|sporici|terminovan|\bbyt[uy]?\b/.test(q)) {
        message.textContent = 'Aktuální údaj se mi nepodařilo ověřit. S Markem můžete projít konkrétní podmínky a podklady.';
        response.replaceChildren(message);
        contactMark();
        return;
      }
      if ((!data.useWeb || data.reply) && !credible(data,q,currentTopic)) {
        response.replaceChildren(message);
        message.textContent = label === 'Napsat Markovi'
          ? 'Odpověď se mi nepodařilo spolehlivě ověřit. Můžete prosím upřesnit otázku?'
          : reply;
        if (href && label !== 'Napsat Markovi') response.append(link);
        return;
      }
      if (data.expert && data.listings) {
        link.href = '/#properties';
        link.textContent = 'Nabídky Marka Zbořila →';
        response.replaceChildren(message,link);
        contactMark();
        message.textContent = 'Načítám nabídky z Markova profilu…';
        try {
          const res = await fetch('/.netlify/functions/nabidky',{credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal});
          if (!res.ok) throw new Error();
          const items = await res.json();
          if (!items.length) throw new Error();
          const titles = items.filter(item => /^\d+$/.test(item.id) && item.title).map(item => item.title);
          if (!titles.length) throw new Error();
          message.textContent = 'Z nabídky Marka Zbořila vybíráme ' + titles.join(' · ') + '.';
        } catch {
          message.textContent = 'Prohlédněte si nabídky na webu. Aktuální dostupnost vám potvrdí Marek.';
        }
        return;
      }
      if (data.expert && data.reply) {
        const url = new URL(data.source.url);
        if (!['https://www.banky.cz','https://www.swisslifeselect.cz','https://swisslife-reality.cz','https://www.cnb.cz'].includes(url.origin)) throw new Error();
        message.textContent = data.reply;
        response.replaceChildren(message);
        if (url.hostname === 'www.banky.cz' && url.pathname.startsWith('/slovnik/')) {
          const termName = url.pathname.split('/')[2].replaceAll('-', ' ');
          if (/^[a-z ]{2,45}$/.test(termName)) topic = termName.toUpperCase();
        }
        if (url.hostname === 'www.swisslifeselect.cz' || url.hostname === 'swisslife-reality.cz') {
          if (href && href.startsWith('/') && href !== contact) response.append(link);
          contactMark();
          return;
        }
        const citation = document.createElement('a');
        citation.href = url.href;
        citation.rel = 'noreferrer';
        citation.textContent = data.source.name + ' →';
        response.append(citation);
        if (href && href.startsWith('/') && href !== contact && url.hostname !== 'www.banky.cz') response.append(link);
        return;
      }
      if (data.source === 'inflation' && data.reply) {
        message.textContent = data.reply;
        link.href = 'https://www.cnb.cz/cs/';
        link.textContent = 'Inflace na webu ČNB →';
        response.append(link);
        topic = '';
        return;
      }
      if (data.source === 'exchange' && data.reply) {
        message.textContent = data.reply;
        link.href = 'https://www.cnb.cz/cs/financni-trhy/devizovy-trh/kurzy-devizoveho-trhu/kurzy-devizoveho-trhu/';
        link.textContent = 'Kurzovní lístek ČNB →';
        response.append(link);
        topic = '';
        return;
      }
      if (data.general && data.reply) {
        response.replaceChildren(message);
        message.textContent = 'AI · ' + data.reply;
        topic = '';
        if (Number.isSafeInteger(data.wiki) && data.wiki > 0) {
          link.href = 'https://cs.wikipedia.org/?curid=' + data.wiki;
          link.textContent = 'Wikipedie · ' + data.title + ' →';
          response.append(link);
          if (/^[\p{L} ]{1,45}$/u.test(data.title)) topic = data.title;
        }
        return;
      }
      if (typeof data.reply === 'string' && /\b(i['’]?m sorry|i (can['’]?t|cannot)|as an ai|i apologize|i am sorry)\b/i.test(data.reply))
        throw new Error();
      if (data.useWeb) {
        message.textContent = reply;
        return;
      }
      if (data.source === 'cnb' && data.reply) {
        message.textContent = data.reply;
        link.href = cnb;
        link.textContent = 'Sazby ČNB →';
        response.append(link);
        return;
      }
      if (!data.reply || controller.signal.aborted) throw new Error();
      if (data.outside) {
        link.remove();
        topic = '';
      }
      message.textContent = 'AI · ' + data.reply;
      if (advice && !data.outside && label==='Napsat Markovi') contactMark();
    } catch {
      message.textContent = 'Odpověď z webu · ' + reply;
    } finally {
      clearTimeout(timeout);
      if (pending === controller) cancel();
      requestAnimationFrame(revealReply);
    }
  }
  get('form').onsubmit = e => { e.preventDefault(); ask(input.value, true); input.blur(); };
  for (const button of root.querySelectorAll('nav button')) button.onclick = () => ask(button.textContent);
  document.body.append(host);
})();
