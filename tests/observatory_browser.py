"""python tests/observatory_browser.py http://127.0.0.1:4544"""
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome')
    for width in [360, 1440]:
        page = browser.new_page(viewport={'width':width,'height':900}, color_scheme='dark' if width==360 else 'light')
        errors=[]
        page.on('pageerror',lambda err: errors.append(str(err)))
        page.set_default_timeout(6500)
        def visit(path):
            assert page.goto(sys.argv[1]+path).status==200
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),path
        visit('/trials')
        studies=page.locator('#studies article:visible')
        assert studies.count()==50
        page.locator('input[name=query]').fill('genotropin')
        assert studies.count()==9
        page.locator('[name=max]').fill('0')
        assert studies.count()==1
        page.locator('[name=status]').select_option('completed')
        assert studies.count()==0
        page.get_by_role('button', name='Clear filters').click()
        page.wait_for_function('document.querySelectorAll("#studies article:not([hidden])").length===50')
        visit('/trials/results/none')
        assert studies.count()==27
        visit('/trials/results/posted')
        assert studies.count()==23
        visit('/trials/nct-01169103')
        assert page.locator('main a[href*="pubmed.ncbi"]').count()==2
        visit('/products/genotropin')
        assert page.locator('main a[href^="/trials/nct"]').count()==9
        visit('/trials?collection=Aging+and+GH+secretion')
        assert studies.count()==6
        visit('/archive')
        for slug in ['1985','withdrawn-or-discontinued','hgh-anti-aging']:
            visit('/archive/'+slug)
            page.locator('main summary').first.click()
            assert page.locator('main details[open] li').count()>0
            assert page.evaluate('Array.from(document.querySelectorAll(\'main a[href^="#"]\')).every(a=>document.getElementById(a.hash.substring(1)))')
        visit('/')
        page.locator('#hero-search').fill('Rudman')
        page.locator('#hero-search-results a[href="/archive/hgh-anti-aging"]').first.wait_for()
        assert not errors,errors
        print(width,'observatory, archive, citation targets and search passed')
        page.close()
    browser.close()
