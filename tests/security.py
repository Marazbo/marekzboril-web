"""Simulace hlaviček Netlify nebo ověření publikované verze. Žádné skutečné POST."""
import sys
from pathlib import Path
from mimetypes import guess_type
from shutil import which
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

headers = dict(line.strip().split(': ', 1) for line in Path('_headers').read_text().splitlines()[1:])
policy = headers['Content-Security-Policy'].split('; ')
for rule in ["script-src 'self'", "frame-ancestors 'none'", "form-action 'self'", "object-src 'none'", "base-uri 'none'"]:
    assert rule in policy
assert headers['X-Frame-Options'] == 'DENY'
assert headers['X-Content-Type-Options'] == 'nosniff'
local = len(sys.argv) == 1
base = 'https://test.invalid' if local else sys.argv[1].rstrip('/')
worker = 'https://mz-asistent.marekzboril-web.workers.dev/chat'

def route_request(route):
    req = route.request
    path = urlsplit(req.url).path
    if req.url == worker:
        route.fulfill(json={'reply':'Česká odpověď pro kontrolu.'}, headers={'Access-Control-Allow-Origin':base})
    elif path.startswith('/.netlify/functions/'):
        route.fulfill(status=204)
    elif req.method != 'GET' or not req.url.startswith(base+'/'):
        route.abort()
    elif local:
        file = Path(path.lstrip('/') or '.')
        if file.is_dir():
            file = file / 'index.html'
        assert file.resolve().is_relative_to(Path.cwd())
        route.fulfill(path=file, headers=headers, content_type=guess_type(file)[0] or 'application/octet-stream')
    else:
        route.continue_()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
    for width in [390, 1366]:
        p = browser.new_page(viewport={'width':width,'height':760})
        p.set_default_timeout(10000)
        p.route('**/*', route_request)
        p.add_init_script("""window.violations=[];
          document.addEventListener('securitypolicyviolation',e=>violations.push(e.effectiveDirective))""")
        paths = ['/', '/reality/odhad-ceny/', '/finance/hypotecni-kalkulacka/', '/finance/kalkulacky/']
        if local and width == 390:
            paths += sorted(set('/'+str(f.parent)+'/' for f in Path('.').glob('*/**/index.html')
                                if f.parts[0] not in ['node_modules','.git'])-set(paths))
        p.emulate_media(color_scheme='light')
        for path in paths:
            response = p.goto(base+path)
            assert response.ok, path
            for key, value in headers.items():
                assert response.header_value(key) == value, (key,path)
            toggle = p.locator('.theme-toggle')
            assert toggle.is_visible(), path
            if path == '/':
                assert p.locator('html').get_attribute('data-theme') == 'light'
                p.emulate_media(color_scheme='dark')
                p.wait_for_selector('html[data-theme=dark]')
                toggle.click()
                assert p.locator('html').get_attribute('data-theme') == 'light'
                p.emulate_media(color_scheme='light')
                toggle.press('Enter')
            assert p.locator('html').get_attribute('data-theme') == 'dark', path
            assert toggle.get_attribute('aria-label') == 'Přepnout na světlý režim'
            if path in paths[:2]:
                form = p.locator('.contact-form')
                assert form.locator('[name=bot-field]').is_hidden()
                for name, val in [('jmeno','Test'),('telefon','123456789'),('email','test@example.org'),('zprava','Kontrola')]:
                    form.locator('#'+name).fill(val)
                assert form.evaluate("""f=>{
                  const d=new FormData(f);
                  return f.checkValidity() && d.get('form-name')==='kontakt' &&
                    d.get('bot-field')==='' && d.get('zprava')===(f.hasAttribute('data-odhad')?
                      'Žádost o odhad ceny zdarma\\nKontrola':'Kontrola');
                }""")
                assert form.evaluate("""f=>{
                  const submit=()=>f.dispatchEvent(new Event('submit',{cancelable:true}));
                  return submit() && !submit();
                }""")
            if path == '/':
                p.locator('#open').click()
                p.locator('#ai').check()
                p.locator('dialog form input').fill('Dobrý den')
                p.keyboard.press('Enter')
                p.get_by_text('Česká odpověď pro kontrolu.',exact=False).wait_for()
                p.keyboard.press('Escape')
            if path == paths[2]:
                before = p.locator('#monthly').inner_text()
                p.locator('#rate').fill('0')
                assert before and p.locator('#monthly').inner_text() != before
            if path == '/finance/kalkulacky/':
                def total():
                    return ''.join(p.locator('#results dd').first.inner_text().split())
                assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
                p.locator('#fields input').nth(1).fill('0')
                assert total()=='5760000Kč'
                for key,label in [('refinancovani','Vyplatí'),('investice','Jak může'),('rezerva','Jak velkou')]:
                    p.select_option('#plan',key)
                    p.locator('#plan-title').filter(has_text=label).wait_for()
                    inputs=p.locator('#fields input')
                    last=p.locator('#results dd').last
                    if key=='refinancovani':
                        inputs.nth(3).fill('5')
                        assert '6000' in ''.join(last.inner_text().split()) and '-' in last.inner_text()
                    elif key=='investice':
                        inputs.nth(2).fill('0')
                        assert total()==''.join(last.inner_text().split())=='360000Kč'
                        inputs.nth(2).fill('-2,5')
                        assert int(''.join(c for c in last.inner_text() if c.isdigit()))<360000
                    else:
                        assert total()=='100000Kč' and ''.join(last.inner_text().split())=='40000Kč'
                        inputs.first.fill('')
                        assert inputs.first.get_attribute('aria-invalid')=='true'
            assert not p.evaluate('violations'), (path,p.evaluate('violations'))
        print(width,len(paths),'OK')
        p.close()
    browser.close()
