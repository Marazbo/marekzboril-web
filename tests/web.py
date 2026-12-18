"""Kontrola lokálních odkazů, metadat a indexace bez externích dotazů."""
import re,json
from pathlib import Path
from urllib.parse import urljoin,urlsplit
from xml.etree import ElementTree
from html.parser import HTMLParser

base='https://marekzboril.cz'
class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids=set()
        self.links=[]
        self.meta={}
        self.headings=0

    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if 'id' in a: self.ids.add(a['id'])
        if tag=='h1': self.headings+=1
        if tag=='meta': self.meta[a.get('property',a.get('name'))]=a.get('content')
        if a.get('rel')=='canonical': self.meta['canonical']=a['href']
        for k in ['href','src','action']:
            if k in a: self.links.append(a[k])

pages={}
for f in Path('.').rglob('index.html'):
    if 'node_modules' in f.parts: continue
    path='/'+str(f).removesuffix('index.html')
    p=pages[path]=Page()
    s=f.read_text()
    p.feed(s)
    assert p.headings==1 and p.meta['description'],path
    assert p.meta['canonical']==p.meta['og:url']==base+path,path
    assert Path(urlsplit(p.meta['og:image']).path.lstrip('/')).is_file()
    for data in re.findall(r'<script type="application/ld\+json">(.*?)</script>',s,re.S):
        json.loads(data)
assert {n.text for n in ElementTree.parse('sitemap.xml').iterfind('.//{*}loc')}=={base+p for p in pages}
for path,p in pages.items():
    for href in p.links:
        link=urlsplit(urljoin(base+path,href))
        if link.hostname!='marekzboril.cz': continue
        if link.path in pages:
            if link.fragment:
                assert link.fragment in pages[link.path].ids or (link.path=='/finance/kalkulacky/' and link.fragment in ('dostupnost','investice','rezerva','refinancovani')),(path,href)
        else: assert Path(link.path.lstrip('/')).is_file(), (path,href)
print(len(pages),'stránek OK')
