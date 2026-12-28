import sys
from playwright.sync_api import sync_playwright
base=sys.argv[1]
path='/archive/unpublished-files'
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome')
    for width in (360,1440):
        p=b.new_page(viewport={'width':width,'height':900},color_scheme='dark' if width==360 else 'light')
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.set_default_timeout(12000)
        p.goto(base+'/')
        assert p.locator(f'main a[href="{path}"]').count()==1
        p.locator('#hero-search').fill('unpublished')
        p.locator(f'#hero-search-results a[href="{path}"]').click()
        p.wait_for_url(base+path)
        rows=p.locator('article[data-kind]:visible')
        assert rows.count()==54 and p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert p.evaluate("[...document.querySelectorAll('main a[href^=\"#\"]')].every(a=>document.getElementById(a.hash.slice(1)))")
        for key,n in dict(journal=12,public=5,linked=12,possible=9,open=14,zero=2).items():
            p.locator(f'[data-group="{key}"]').click()
            assert rows.count()==n
        p.locator('#file-tools input').fill('zzzzzzzz')
        assert rows.count()==0
        p.locator('a[href="#nct-02092077"]').first.click()
        p.locator('#nct-02092077:target').wait_for()
        assert rows.count()==54
        p.locator('#file-tools input').fill('33754315')
        assert rows.count()==2
        p.locator('#file-tools button[type=reset]').click()
        p.wait_for_function("document.querySelectorAll('article[data-kind]:not([hidden])').length===54")
        p.locator('#file-tools input').fill('NCT-05391620')
        assert rows.count()==1
        rows.first.locator('summary').click()
        assert rows.first.locator('details a').count()>=2
        rows.first.locator('h3 a').click()
        p.locator(f'a[href="{path}#nct-05391620"]').click()
        p.locator('#nct-05391620:target').wait_for()
        p.goto(base+'/trials/results/none')
        assert p.locator(f'main a[href="{path}"]').count()==1
        assert not errors,errors
        print(width,'54 files, 6 counts, search, hash reveal, evidence and reciprocal links passed')
        p.close()
    b.close()
