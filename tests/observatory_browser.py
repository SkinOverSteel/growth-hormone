"""python tests/observatory_browser.py http://127.0.0.1:4544"""
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome')
    for width in [360, 1440]:
        page = browser.new_page(viewport={'width':width,'height':900}, color_scheme='dark' if width==360 else 'light')
        errors=[]
        page.on('pageerror',lambda err: errors.append(str(err)))
        page.set_default_timeout(15000)
        def visit(path):
            assert page.goto(sys.argv[1]+path).status==200
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),path
        visit('/trials')
        studies=page.locator('#studies article:visible')
        assert studies.count()==100
        page.locator('input[name=query]').fill('genotropin')
        assert studies.count()==10
        page.locator('[name=max]').fill('0')
        assert studies.count()==1
        page.locator('[name=status]').select_option('completed')
        assert studies.count()==0
        page.get_by_role('button', name='Clear filters').click()
        page.wait_for_function('document.querySelectorAll("#studies article:not([hidden])").length===100')
        visit('/trials/results/none')
        assert studies.count()==54
        visit('/trials/results/posted')
        assert studies.count()==46
        visit('/trials/nct-01169103')
        assert page.locator('main a[href*="pubmed.ncbi"]').count()==2
        visit('/products/genotropin')
        assert page.locator('main a[href^="/trials/nct"]').count()==10
        visit('/trials?collection=Aging+and+GH+secretion')
        assert studies.count()==6
        for name,(total,posted) in {'GH secretagogues and releasing hormones': [12, 8], 'Athletic performance and exercise': [10, 1], 'Pediatric growth': [10, 2], 'Metabolic outcomes': [10, 6], 'Stopped development studies': [8, 6]}.items():
            visit('/trials')
            page.locator('.sets summary').click()
            page.locator('.sets a').filter(has_text=name).click()
            page.wait_for_function('(n)=>document.querySelectorAll("#studies article:not([hidden])").length===n',arg=total)
            for route,count in [('/trials/results/posted',posted),('/trials/results/none',total-posted)]:
                link=page.locator('nav[aria-label="Registry results"] a[href*="'+route+'?"]')
                assert int(link.locator('b').inner_text())==count
                link.click()
                page.wait_for_function('(n)=>document.querySelectorAll("#studies article:not([hidden])").length===n',arg=count)
                assert page.locator('[name=collection]').input_value()==name
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        visit('/products/nutropin-aq')
        assert page.locator('main a[href^="/trials/nct"]').count()==3
        visit('/trials/nct-02420353')
        assert page.locator('main a[href*="Athletic"]').count()
        visit('/')
        for phrase,part in [('pediatric growth','/trials?collection=Pediatric'),('NCT02420353','/trials/nct-02420353'),('powerlifting','/trials/nct-07398248')]:
            page.locator('#hero-search').fill(phrase)
            page.locator(f'#hero-search-results a[href^="{part}"]').first.wait_for()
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
