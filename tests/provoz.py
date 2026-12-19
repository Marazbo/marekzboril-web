"""Úsporná kontrola veřejné produkce. Bez formulářů, bez čtení statistik."""
import json,time
from urllib.request import urlopen
from xml.etree import ElementTree

site='https://marekzboril.cz'
def read(url):
    start=time.monotonic()
    with urlopen(url,timeout=15) as page:
        assert page.url==url and page.status==200,url
        result=page.read()
        if url.endswith('/'):
            assert 'frame-ancestors' in page.headers.get('Content-Security-Policy',''),url
            assert b'<h1' in result and b'vzhled.js' in result,url
    if time.monotonic()-start>4: print('Pomalá odezva, ověřit opakovaně',url)
    return result

urls=[node.text for node in ElementTree.fromstring(read(site+'/sitemap.xml')).iterfind('.//{*}loc')]
assert urls and set(urls)=={n.text for n in ElementTree.parse('sitemap.xml').iterfind('.//{*}loc')}
for url in urls:
    assert url.startswith(site+'/')
    read(url)
for path in ('/web.css','/asistent.js','/vzhled.js','/kontakt.js','/finance/kalkulacky/plan.js'):
    assert read(site+path).strip()==open('.'+path,'rb').read().strip(),path
assert json.loads(read(site+'/.netlify/functions/hypoindex'))['rate']>0
assert json.loads(read(site+'/.netlify/functions/nabidky'))
assert [r['amount'] for r in json.loads(read(site+'/.netlify/functions/sporeni'))['rows']]==[100000,400000,1000000]
print(len(urls),'stránek, skripty a veřejné zdroje OK')
