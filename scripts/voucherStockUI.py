"""Optional Chromium check. Receive the disposable session over stdin."""
import json
import os
import secrets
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
        for item, qty in [('LAB-FG','4'), ('TEST-RM',str(80 + 2 * 12))]:
            row = page.locator('tr').filter(has_text=item)
            row.wait_for()
            cells = row.locator('td').all_inner_texts()
            print('Chromium', cells)
            assert cells.count(qty) >= 2
        page.screenshot(path=str(root / 'lab-stock.png'))
        page.get_by_role('button', name='IT.ERP', exact=True).click()
        page.get_by_text('Quản trị tài khoản', exact=True).click()
        dialog = page.get_by_role('dialog', name='Quản trị tài khoản')
        dialog.get_by_role('button', name='Tạo tài khoản').click()
        form = page.get_by_role('dialog')
        form.get_by_label('Tên đăng nhập').fill('UI.LAB')
        form.get_by_label('Họ tên').fill('Kiểm thử giao diện')
        form.get_by_label('Vai trò').select_option('QC')
        form.get_by_label('Mật khẩu mới').fill(secrets.token_urlsafe(20))
        form.get_by_role('button', name='Lưu tài khoản').click()
        dialog.get_by_role('button', name='Sửa UI.LAB').click()
        form.get_by_label('Cho phép đăng nhập').uncheck()
        form.get_by_role('button', name='Lưu tài khoản').click()
        dialog.get_by_label('Tìm tài khoản').fill('UI.LAB')
        dialog.get_by_role('row').filter(has_text='UI.LAB').get_by_text('Đã khóa').wait_for()
        print('Chromium account creation, role assignment, lock and search passed')
    finally:
        browser.close()
