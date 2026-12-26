"""Chạy bản build trong Chromium, chỉ đọc chứng từ qua API 4173. Không lưu PDF, số phiếu hoặc phiên."""
import json
import io
import openpyxl
from decimal import Decimal
import os
import re
import subprocess
from pathlib import Path
from urllib.parse import urlencode,urlsplit
from playwright.sync_api import sync_playwright
import compareReports1002 as cr

root=Path(os.environ['ITG_LAB_BUILD']).resolve()
origin=cr.BASE_ITG2
views=json.loads(subprocess.check_output(['node','--input-type=module','-e',
    "import {byParent} from './src/data/overview.js';console.log(JSON.stringify(byParent))"]))
codes=set(re.findall(r'^  (\w+): \{ code:',Path('src/components/erp/voucherPrint.js').read_text(),re.M))
assert len(codes)==26
status,auth=cr.itg2_req('/api/auth/login','POST',dict(username='IT.ERP',password=cr.get_local_admin_password(),ma_dvcs='001'))
assert status==200

def serve(route):
    req=route.request
    if not req.url.startswith(origin+'/') or req.method!='GET':
        return route.abort()
    path=urlsplit(req.url).path
    if path.startswith('/api/'):
        return route.continue_()
    if path=='/':
        return route.fulfill(body=(root/'index.html').read_text().replace('<html ','<html data-snapshot="true" '),content_type='text/html')
    file=(root/path.lstrip('/')).resolve()
    if file.is_relative_to(root) and file.is_file():
        return route.fulfill(path=file)
    route.abort()

output=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ['ITG_CHROMIUM'])
    context=browser.new_context(service_workers='block')
    context.route('**/*',serve)
    context.add_init_script("localStorage.setItem('itg_local_token',"+json.dumps(auth['token'])+")")
    page=context.new_page()
    page.set_default_timeout(9000)
    for route,v in views.items():
        if v['code'] not in codes:
            continue
        item={'route':route}
        output.append(item)
        try:
            app='MES' if route.startswith('/MES/') else 'ERP'
            params=dict(route=route,app=app,limit=1)
            if route=='/SO/DX2':
                params['filter_ma_gd']='4'
                item['sourceFilter']='ma_gd=4'
            st,data=cr.itg2_req('/api/page?'+urlencode(params),token=auth['token'])
            assert st==200
            row=next(iter(data.get('rows',[])),None)
            item['hasSource']=bool(row)
            item['sourceCodeMatch']=str((row or {}).get('ma_ct','')).strip()==v['code']
            if row and route=='/SO/DX2':
                item['deliverySource']=row['ma_ct'].strip()=='HDA' and str(row['ma_gd'])=='4'
                assert item['deliverySource']
            if row:
                http,doc=cr.itg2_req('/api/voucher?'+urlencode(dict(route=route,id=row['_rowid'])),token=auth['token'])
                assert http==200
                lines=doc.get('rawLines',[])
                item['sourceRows']=len(lines)
            target=v['route']
            if row:
                target+=('&' if '?' in target else '?')+urlencode({'row':row['_rowid']})
            page.goto(origin+'/#'+target,wait_until='domcontentloaded')
            page.wait_for_load_state('networkidle')
            item['routeMatched']=page.evaluate('location.hash.slice(1)')==target
            assert item['routeMatched']
            if row:
                page.get_by_title('Sửa',exact=True).first.wait_for()
            with page.expect_popup() as opened:
                page.get_by_title('In phiếu A4 / A5',exact=True).click()
            popup=opened.value
            try:
                popup.locator('table.grid').wait_for()
                item['columns']=popup.locator('table.grid thead th').count()
                item['rows']=popup.locator('table.grid tbody tr').count()
                item['numberMatch']=str(row['so_ct']).strip() in popup.locator('.docno').inner_text() if row and row.get('so_ct') else None
                if row and lines and popup.locator('.summary .qty').count() and all(x.get('so_luong') is not None for x in lines):
                    raw=popup.locator('.summary .qty').first.inner_text()
                    printed=Decimal(raw.replace('.','').replace(',','.'))
                    item['qtyMatchesSoLuong']=abs(printed-sum(Decimal(str(x['so_luong'])) for x in lines))<=Decimal('0.00001')
                item['signatures']=popup.locator('.sigs strong').count()
                pdf=popup.pdf(format='A4',prefer_css_page_size=True)
                info=subprocess.check_output(['pdfinfo','-'],input=pdf).decode()
                item['a4']='(A4)' in info
                item['pages']=int(re.search(r'Pages:\s+(\d+)',info)[1])
            finally:
                popup.close()
            if row:
                button=page.get_by_title('Xuất Excel tab chi tiết',exact=True)
                if button.count() and button.is_enabled():
                    with page.expect_download() as downloaded:
                        button.click()
                    with open(downloaded.value.path(),'rb') as f:
                        book=openpyxl.load_workbook(io.BytesIO(f.read()),read_only=True)
                    item['excelRows']=sum(1 for r in book.active.values)-1
                    book.close()
                page.get_by_title('Sửa',exact=True).first.click()
                page.get_by_title('Lưu',exact=True).first.wait_for()
                item['editFields']=page.locator('input:visible,select:visible,textarea:visible').count()
            page.goto('about:blank')
        except Exception as exc:
            item['error']=type(exc).__name__
            page.close()
            page=context.new_page()
            page.set_default_timeout(9000)
        print(item,flush=True)
        Path('docs/evidence/20261226/prints28.json').write_text(json.dumps(output,ensure_ascii=False,indent=2)+'\n')
    browser.close()
assert len(output)==26
assert all(item.get('numberMatch') and item.get('a4') and item.get('signatures') and item.get('editFields')
           and (item.get('sourceCodeMatch') or item.get('deliverySource'))
           and item.get('rows')==item.get('sourceRows')==item.get('excelRows')
           and item.get('qtyMatchesSoLuong',True) for item in output)
