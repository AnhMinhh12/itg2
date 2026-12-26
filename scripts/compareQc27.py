"""Đối chiếu đúng đường dẫn GetData đã kiểm toán, chỉ lưu số tổng và tham số an toàn."""
import asyncio
import json
import sys
import compareReports1002 as cr
from playwright.async_api import async_playwright

OUT = cr.ROOT / 'docs/evidence/20261226'
REPORTS = ['QcBcTLLoiNVL','QcBkIQCIPQC','BKCTQCDmvt','QcBcTHLoiNVL','POBCLSGia',
           'InBCTonTheoKho','INBCTonLoTheoViTriDemo','INBCViTriKhoTrong','BCTKHSX']

async def run():
    screens = json.loads((OUT/'audit_state_200.json').read_text())['screens']
    destination = OUT/'reports27.json'
    result = json.loads(destination.read_text()) if destination.exists() else []
    selected = sys.argv[1:] or REPORTS
    if not set(selected)<=set(REPORTS):
        raise ValueError('Tên báo cáo ngoài phạm vi kiểm tra')
    status, login = cr.itg2_req('/api/auth/login','POST',dict(username='IT.ERP',password=cr.get_local_admin_password(),ma_dvcs='001'))
    if status != 200:
        raise RuntimeError('Không đăng nhập được UAT')
    async with async_playwright() as pw:
        browser = await pw.chromium.connect_over_cdp(cr.CDP_URL)
        for name in selected:
            screen = next(s for s in screens if s['route'].endswith('/'+name))
            route = screen['route']
            source = await cr.fetch_1002_report(browser.contexts[0],screen['app'],route,'so_luong',
                source_route=screen['source_route_1002'],endpoint=screen['api_orig'].split()[1])
            filters = source.get('filters',{})
            row = dict(route=route,path=source['path'],filters=filters,error=source['error'],
                       total1002=(source['metrics'] or {}).get('total'))
            if row['total1002'] is not None:
                status,data = cr.itg2_req('/api/reports/documents','POST',
                    dict(route=route,values=filters,requestedPage=1),token=login['token'])
                row.update(http=status,totalItg2=(cr.extract_metrics(data,'so_luong') or {}).get('total'))
            print(row,flush=True)
            if row['total1002'] is None and any(r['route']==route and r['total1002'] is not None for r in result):
                continue
            result = [r for r in result if r['route']!=route] + [row]
            destination.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')

if __name__=='__main__':
    asyncio.run(run())
