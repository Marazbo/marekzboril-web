"""Porovná veřejný výběr s profilem a cenami. Neúspěch nikdy neznamená prodej."""
from html import unescape
import json, re
from pathlib import Path
from urllib.request import urlopen
from urllib.parse import urlsplit

def read(url):
    with urlopen(url, timeout=15) as page:
        assert urlsplit(page.url).hostname == 'swisslife-reality.cz'
        return unescape(page.read().decode()), page.url

home = Path('index.html').read_text()
cards = re.findall(r'<a class="listing" href="([^"]+)">(.*?)</a>', home, re.S)
schema = next(x for x in map(json.loads,re.findall(r'<script type="application/ld\+json">(.*?)</script>',home,re.S)) if x.get('@type')=='ItemList')
assert [row['url'] for row in schema['itemListElement']] == [url for url,_ in cards]
profile,_ = read('https://swisslife-reality.cz/marek.zboril')
assert re.search(r'<h1[^>]*>\s*Marek Zbořil\s*</h1>',profile)
ids = set(re.findall(r'/bo/(\d+)\?agent_urlName=marek\.zboril',profile))
assert ids, 'Profil neobsahuje ověřitelná ID. Prověřit zdroj, nabídky ponechat.'
local_ids = {url.split('-')[-1] for url,_ in cards}
if ids != local_ids:
    only_site = ', '.join(sorted(local_ids - ids)) or 'žádné'
    only_profile = ', '.join(sorted(ids - local_ids)) or 'žádné'
    raise AssertionError(f'Pouze na webu: {only_site}. Pouze na profilu: {only_profile}. Ověřte detaily a stránkování.')
for url,card in cards:
    code=url.split('-')[-1]
    detail,final=read(url)
    assert final.rstrip('/').endswith('-'+code) and 'Marek Zbořil' in detail,code
    amounts = re.findall(r'([\d\s]+)Kč(\/m²)?',unescape(card))
    assert amounts
    for value,unit in amounts:
        price=' '.join(value.split())+' Kč'+(' (Za m2)' if unit else '')
        assert '<strong>'+price+'</strong>' in ' '.join(detail.split()),code
print(len(cards),'ověřených cen a odkazů')

# Kontroluj také skutečně nasazený výběr, nikoli jen soubory v main.
with urlopen('https://marekzboril.cz/', timeout=15) as page:
    assert page.url == 'https://marekzboril.cz/'
    live = page.read().decode()
assert re.findall(r'<a class="listing" href="([^"]+)">(.*?)</a>', live, re.S) == cards, 'Rozdíl na živém webu'
