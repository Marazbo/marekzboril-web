# Asistent MZ

Provozní rozhodnutí pro verzi 2.0

- V prohlížeči mají přednost ověřené odpovědi a známé narážky. Korekce pracuje s omezeným slovníkem a ponechává původní text v chatu.
- K návaznosti slouží až tři témata v paměti stránky. Při zavření nebo změně souhlasu se vymažou. Cloudflare dostane při zapnuté AI jen aktuální dotaz a jedno téma. Při vyčerpání limitu se použije místní odpověď.
- Aktuální sazby a kurzy vyžadují odpovídající zdroj. Pro odborná témata mají přednost ČNB, Swiss Life, Banky.cz a podklady webu. Wikipedie slouží pro obecné znalosti. Kontrola jazyka a souvislosti je orientační.
- Při další úpravě přidejte příklad chyby do tests/asistent.py nebo tests/worker.mjs. Z kořene spusťte python tests/asistent.py s Playwrightem a Chromiem nebo Chromem a node --test tests/worker.mjs s Node 22 nebo novějším. Testy používají simulované síťové odpovědi.
- Zkontrolujte výsledek na mobilní i desktopové šířce. Ověřte nasazení webu na Netlify a samostatně shodu modulu Cloudflare s cloudflare/asistent.mjs. Při návratu změny obnovte dotčené části ze stejné ověřené revize.
