import sys
from playwright.sync_api import sync_playwright

base=sys.argv[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    for w in [360,1440]:
        page=browser.new_page(viewport={'width':w,'height':900},color_scheme='dark' if w==360 else 'light')
        errors=[]
        page.on('pageerror',lambda err:errors.append(str(err)))
        page.set_default_timeout(9000)
        page.goto(base+'/')
        page.locator('#hero-search').fill('graveyard')
        page.locator('#hero-search-results a[href="/archive/gh-graveyard"]').click()
        page.locator('#find-file').wait_for()
        items=page.locator('[data-file]:visible')
        assert items.count()==29
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        for tag,count in [('program',1),('product',10),('trial',18)]:
            page.locator(f'[data-filter="{tag}"]').click()
            assert items.count()==count
        box=page.locator('#find-file')
        for query,n in [('recruitment',9),('NCT01909479',1),('junkxyz',0)]:
            box.fill(query)
            assert items.count()==n,(query,items.count())
        box.fill('NCT01614171')
        items.first.get_by_text('Study file').click()
        page.locator('a[href="/archive/gh-graveyard#nct-01614171"]').click()
        page.locator('#nct-01614171:target').wait_for()
        page.locator('[data-filter="trial"]').click()
        box.fill('MOD-4023')
        items.first.get_by_text('Study file').click()
        page.locator('a[href="/archive/gh-graveyard#nct-01909479"]').click()
        page.locator('#nct-01909479:target').wait_for()
        page.goto(base+'/archive')
        page.locator('.site-search-toggle').click()
        page.locator('#site-search').fill('graveyard')
        page.locator('#site-search-results a[href="/archive/gh-graveyard"]').wait_for()
        assert not errors, errors
        print(w,'search, filters and study links passed')
        page.close()
    browser.close()
