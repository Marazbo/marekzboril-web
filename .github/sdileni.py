"""Sestavení náhledů z titulku stránky a vlastní ilustrace webu."""
from pathlib import Path
from html import escape,unescape
import re,sys
from shutil import which
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
    page=browser.new_page(viewport={'width':1200,'height':630})
    for f in (map(Path,sys.argv[1:]) if sys.argv[1:] else Path('.').rglob('index.html')):
        if 'node_modules' in f.parts: continue
        s=f.read_text()
        title=unescape(re.search(r'<title>(.*?)</title>',s)[1].split(' | ')[0])
        if f==Path('index.html'): title='Reality a finance v Hradci Králové'
        key='-'.join(f.parent.parts) or 'uvod'
        file=Path('images/sdileni')/(key+'.png')
        art=Path('images/mesto.svg').read_text()
        page.set_content("""<!doctype html><meta charset="utf-8">
<style>
body{margin:0;background:#f8f6f2;color:#29292b;font:600 30px system-ui}
main{width:690px;padding:64px 0 0 72px}
div{display:flex;align-items:center;gap:21px}
b{background:#d82034;color:white;padding:13px;border-radius:6px;letter-spacing:-2px}
svg{position:absolute;right:-170px;bottom:0;height:630px;width:auto;clip-path:ellipse(68% 68% at 80% 60%)}
h1{font:normal 68px/1.09 Georgia,serif;text-wrap:balance;margin:0;letter-spacing:-2px}
section{display:flex;height:355px;align-items:center}
p{font-size:24px;color:#a11c36;letter-spacing:1px;margin:0}
</style>"""+art+'<main><div><b>MZ</b>Marek Zbořil</div><section><h1>'+escape(title)+'</h1></section><p>marekzboril.cz</p></main>')
        assert page.locator('h1').bounding_box()['height']<350,title
        page.screenshot(path=str(file))
        url='https://marekzboril.cz/'+str(file)
        s=re.sub(r'https://marekzboril.cz/images/sdileni[^"]*?\.png',url,s)
        if 'twitter:card' not in s:
            s=s.replace('</head>',f'''  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Marek Zbořil · {escape(title)}">
  <meta name="twitter:card" content="summary_large_image">
</head>''')
        f.write_text(s)
    browser.close()
