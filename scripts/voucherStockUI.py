"""Optional Chromium check. Receive the disposable session over stdin."""
import json
import openpyxl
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
        page.reload()
        page.goto(origin + "/#/Document")
        page.get_by_title('/QA/2026',exact=True).click()
        page.get_by_role('button',name='Tạo thư mục',exact=True).click()
        page.get_by_label('Tên thư mục').fill('Kiểm tra')
        page.get_by_role('button',name='Tạo',exact=True).click()
        page.get_by_title('/QA/2026/Kiểm tra',exact=True).wait_for()
        page.locator('input[type=file]').first.set_input_files({'name':'kiemtra.txt','mimeType':'text/plain','buffer':b'ITG2'})
        page.get_by_text('kiemtra.txt',exact=True).first.wait_for()
        page.reload()
        page.get_by_title('/QA/2026/Kiểm tra',exact=True).click()
        page.get_by_text('kiemtra.txt',exact=True).first.wait_for()
        page.get_by_title('Lên một cấp').click()
        page.get_by_text('kiemtra.txt',exact=True).first.wait_for(state='hidden')
        print('Chromium tạo thư mục con, tải tệp, mở lại và lên cấp cha đạt')
        page.goto(origin + "/#/MF/Lists/MfBOM")
        page.get_by_text("Nội dung update", exact=True).first.wait_for()
        print("Chromium MfBOM hiển thị Nội dung update")
        page.goto(origin + "/#/IN/List/DMVatTu")
        page.locator('tbody tr').filter(has_text='XL').first.wait_for()
        with page.expect_download(timeout=15000) as event:
            page.get_by_title('Xuất Excel (.xlsx)',exact=True).click()
        book = root / 'lab-items.xlsx'
        event.value.save_as(book)
        sheet = openpyxl.load_workbook(book).active
        assert sheet.max_row == session['items'] + 1, (sheet.max_row,session['items'])
        codes = {v for row in sheet.values for v in row}
        assert all('XL'+str(i) in codes for i in range(205))
        print('Chromium xuất Excel đủ',session['items'],'vật tư qua nhiều trang')
        page.goto(origin + "/#/PO/PR1/PR1Overview")
        page.locator("button[title*=YCN]").click()
        picker = page.get_by_role("dialog", name="Lấy dữ liệu từ Yêu cầu nhập hàng (YCN)")
        picker.locator("tr").filter(has_text="PO1YCN").get_by_role("button").click()
        page.get_by_text("Đã kéo đầu phiếu và 1 dòng vật tư chi tiết", exact=False).wait_for()
        with page.expect_download() as event:
            page.get_by_title('Xuất Excel tab chi tiết').click()
        detail = root / 'lab-pr1.xlsx'
        event.value.save_as(detail)
        sheet = openpyxl.load_workbook(detail).active
        assert sheet.max_row==2 and 'LAB-FG' in list(sheet.values)[1]
        print("Chromium PR1 lấy một dòng từ YCN và xuất Excel đạt")
    finally:
        browser.close()
