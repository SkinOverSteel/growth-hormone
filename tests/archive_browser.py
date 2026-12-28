"""Run with python tests/archive_browser.py https://growth-hormone.com"""
import sys
from playwright.sync_api import sync_playwright
stories = [('Pettigrew','hgh-doping-files'),('ibutamoren','secretagogue-boom'),('Cuttler','billion-dollar-height-industry'),('Segredo','hgh-black-market'),('Kabi','recombinant-revolution')]
base=sys.argv[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    for w in (360,1440):
        page=browser.new_page(viewport={'width':w,'height':900},color_scheme='dark' if w==360 else 'light')
        errors=[]
        page.on('pageerror',lambda err:errors.append(str(err)))
        page.set_default_timeout(12000)
        for term,slug in stories:
            path='/archive/'+slug
            page.goto(base+'/')
            assert page.locator(f'main a[href="{path}"]').count()
            page.locator('#hero-search').fill(term)
            page.locator(f'#hero-search-results a[href="{path}"]').click()
            page.wait_for_url(base+path)
            assert page.locator('main h1').count()==1
            if term in ('Pettigrew','ibutamoren'):
                cards=page.locator('main .score a')
                assert cards.count()==(3 if term=='Pettigrew' else 2)
                for card in cards.all():
                    target=card.get_attribute('href')
                    card.click()
                    page.wait_for_url(base+target)
                    assert page.locator('main h1').count()==1
                    page.go_back()
                    page.wait_for_url(base+path)
                assert 'Rudman' not in page.locator('main').inner_text()
            assert page.locator('main details').count()>=5
            for s in page.locator('main summary').all(): s.click()
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            assert page.evaluate('Array.from(document.querySelectorAll(\'main a[href^="#"]\')).every(a=>document.getElementById(a.hash.slice(1)))')
            print(w,slug,page.locator('main li[id^="source-"]').count(),'documents')
            page.locator('.site-search-toggle').click()
            page.locator('#site-search').fill(term)
            page.locator(f'#site-search-results a[href="{path}"]').wait_for()
        assert not errors,errors
        page.close()
    browser.close()
