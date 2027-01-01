"""Run with python tests/products_browser.py http://localhost:4321 (Playwright + Chrome)."""
import json
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

base = sys.argv[1].rstrip('/')
records = json.loads((Path(__file__).parents[1] / 'data/products.json').read_text(encoding='utf8'))
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(channel='chrome')
    page = browser.new_page(viewport={'width': 360, 'height': 800})
    page.set_default_timeout(4000)
    page.goto(base + '/products')
    page.get_by_role('combobox', name='Approval date').select_option('missing')
    rows = page.locator('[data-product]:visible')
    assert rows.count() == sum('approval_date' not in p for p in records)
    assert rows.first.evaluate('row => row.getBoundingClientRect().right <= innerWidth')
    page.get_by_role('combobox', name='Labeler').select_option('Eli Lilly and Company')
    assert 'Humatrope' in rows.first.inner_text()
    page.get_by_role('combobox', name='Status').select_option('withdrawn')
    assert rows.count() == 0
    page.get_by_role('button', name='Clear filters').click()
    from playwright.sync_api import expect
    expect(rows).to_have_count(len(records))
    assert rows.count() == len(records)
    page.set_viewport_size({'width': 1280, 'height': 800})
    assert rows.count() == len(records)
    page.set_viewport_size({'width': 320, 'height': 800})
    page.goto(base + '/products#compare')
    compare = page.locator('#compare')
    compare.get_by_role('combobox', name='First product').select_option('asellacrin')
    compare.get_by_role('combobox', name='Second product').select_option('humatrope')
    assert compare.get_by_role('columnheader').all_inner_texts() == ['Brand', 'Asellacrin', 'Humatrope']
    assert compare.get_by_role('row', name='Approved').inner_text().split() == ['Approved', 'pre-1982', '—']
    assert compare.get_by_role('link').count() >= 4
    assert compare.locator('table').evaluate('t => t.getBoundingClientRect().right <= innerWidth')
    page.goto(base + '/products/history')
    events = page.get_by_role('list', name='Regulatory timeline').locator('li')
    assert events.count() > len([p for p in records if p['status'] == 'withdrawn']) * 2
    assert events.first.evaluate("e => getComputedStyle(e, '::before').content != 'none'")
    assert events.locator('a[href^="/claims/"]').count() == events.count()
    assert events.locator('a[href^="/products/"]').count() > 0
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    browser.close()
