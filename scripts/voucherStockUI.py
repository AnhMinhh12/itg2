"""Optional Chromium check. Receive the disposable session over stdin."""
import json
import os
import sys
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

session = json.load(sys.stdin)
root = Path(os.environ['ITG_LAB_BUILD']).resolve()
origin = 'http://127.0.0.1:14825'

def serve(route):
    url = route.request.url
    if not url.startswith(origin + '/'):
        return route.abort()
    path = urlparse(url).path
    if path.startswith('/api/'):
        return route.continue_()
    if path == '/':
        html = (root / 'index.html').read_text().replace('<html ', '<html data-snapshot="true" ')
        return route.fulfill(body=html, content_type='text/html')
    file = (root / path.lstrip('/')).resolve()
    if file.is_relative_to(root) and file.is_file():
        return route.fulfill(path=file)
    return route.abort()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('ITG_CHROMIUM'))
    page = browser.new_page()
    page.set_default_timeout(6000)
    page.route('**/*', serve)
    page.add_init_script("localStorage.setItem('itg_local_token'," + json.dumps(session['token']) + ")")
    page.goto(origin + '/#/IN/List/INTonKhoTucThoi')
    try:
        page.locator('#ma_kho').fill(session['warehouse'])
        page.get_by_role('button', name='Tính thử', exact=True).click()
        page.get_by_text('0 chênh lệch', exact=True).wait_for()
        for item, qty in [('LAB-FG','4'), ('TEST-RM','80')]:
            row = page.locator('tr').filter(has_text=item)
            row.wait_for()
            cells = row.locator('td').all_inner_texts()
            print('Chromium', cells)
            assert cells.count(qty) >= 2
    finally:
        page.screenshot(path=str(root / 'lab-stock.png'))
        browser.close()
