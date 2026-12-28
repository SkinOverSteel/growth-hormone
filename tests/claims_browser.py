"""Run with python tests/claims_browser.py http://localhost:4321 (Playwright + Chrome)."""
import json
from pathlib import Path
import sys
from playwright.sync_api import expect, sync_playwright

base = sys.argv[1].rstrip('/')
claims = json.loads((Path(__file__).parents[1] / 'data/claims.json').read_text(encoding='utf8'))
def total(topics=(), tiers=()):
    return sum((not topics or c['topic'] in topics) and (not tiers or c['tier'] in tiers) for c in claims)

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(channel='chrome')
    page = browser.new_page()
    page.set_default_timeout(4000)
    rows = page.locator('[data-claim]:visible')
    # A topic page ships only its own claims.
    page.goto(base + '/claims/topic/molecule')
    expect(page.locator('[data-claim]')).to_have_count(total(['molecule']))
    # Another filter opens the full page with the selection.
    page.locator('input[value=assays]').click(no_wait_after=True)
    expect(rows).to_have_count(total(['molecule', 'assays']))
    page.go_back()
    expect(page.locator('input[value=assays]')).not_to_be_checked()
    expect(rows).to_have_count(total(['molecule']))
    # A shared filter URL loads once.
    loads = []
    page.on('load', lambda: loads.append(page.url))
    page.goto(base + '/claims?topic=assays&tier=clinical')
    expect(rows).to_have_count(total(['assays'], ['clinical']))
    page.wait_for_timeout(500)
    assert len(loads) == 1, loads
    browser.close()
print('Claims filters verified.')
