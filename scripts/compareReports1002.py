"""Phase 3 Shadow-Run numeric comparison between 1002 (read-only via Edge CDP) and ITG2 (4173).
Compares aggregate metrics only (total rows, returned count, sum of key numeric fields) on the
historical window 2026-12-01..2026-12-20 (prior to the 2026-12-23 snapshot).
Stores ZERO sensitive rows, tokens, cookies, or credentials.
"""
import asyncio
import json
import re
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlparse
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment
from playwright.async_api import async_playwright

ROOT = Path('/home/admin/itg2')
CDP_URL = 'http://127.0.0.1:19344'
BASE_1002 = 'http://10.0.6.2:1002'
BASE_ITG2 = 'http://127.0.0.1:4173'
OUT_MD = ROOT / 'DOI_CHIEU_SO_LIEU_20261225.md'
OUT_XLSX = ROOT / 'docs/evidence/20261225/DOI_CHIEU_SO_LIEU_20261225.xlsx'

REPORTS = [
    ('ERP', 'Tổng hợp bán hàng', '/SO/Report/SOTH1', 'so_luong'),
    ('ERP', 'Bảng kê đơn hàng bán', '/SO/Report/SOBKDonHang', 'so_luong'),
    ('ERP', 'Bảng kê phiếu xuất kho bán hàng', '/SO/Report/SOBKHoaDonBH', 'so_luong'),
    ('ERP', 'Báo cáo tiến độ giao hàng', '/SO/Report/SOBCTienDoGH', 'so_luong'),
    ('ERP', 'Tổng hợp hàng nhập mua', '/PO/Report/POThNhap', 'so_luong'),
    ('ERP', 'Báo cáo tình trạng đơn hàng mua', '/PO/Report/POStatus', 'so_luong'),
    ('ERP', 'Bảng kê phiếu nhập kho', '/IN/Report/InBKNhap', 'so_luong'),
    ('ERP', 'Bảng kê phiếu xuất kho', '/IN/Report/InBKXuat', 'so_luong'),
    ('ERP', 'Báo cáo tồn kho (tại 20/12)', '/IN/Report/InBCTonKho', 'so_luong'),
    ('ERP', 'Tổng hợp nhập xuất tồn', '/IN/Report/InBCTHNXT', 'ton_cuoi'),
]

COMMON_PREFIXES = ('/ConfigAPI/', '/SysAPI/', '/signalr/', '/ExtenAPI/')

def itg2_req(path, method='GET', body=None, token=None):
    data = json.dumps(body).encode('utf-8') if body is not None else None
    headers = {'Content-Type': 'application/json'}
    if token:
        headers['Authorization'] = f'Bearer {token}'
    req = urllib.request.Request(f'{BASE_ITG2}{path}', data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=45) as resp:
            return resp.status, json.loads(resp.read().decode('utf-8'))
    except urllib.error.HTTPError as e:
        try:
            payload = json.loads(e.read().decode('utf-8'))
        except Exception:
            payload = {'error': str(e)}
        return e.code, payload

def get_local_admin_password():
    text = (ROOT / 'backend/src/pgAuth.js').read_text(encoding='utf-8')
    m = re.search(r"IT\.ERP'.*?hashPassword\('([^']+)'\)", text)
    if not m:
        raise RuntimeError('Cannot locate default local password in pgAuth.js')
    return m.group(1)

def extract_metrics(data, qty_key):
    rows = []
    total = None
    if isinstance(data, list):
        rows = data
    elif isinstance(data, dict):
        for k in ('Result', 'result', 'rows', 'data', 'Data', 'list', 'items'):
            v = data.get(k)
            if isinstance(v, list):
                rows = v
                break
        for tk in ('total', 'Total', 'totalCount', 'records', 'TotalRecords'):
            if data.get(tk) is not None:
                try:
                    total = int(data[tk])
                except Exception:
                    pass
                break
    if total is None and rows and isinstance(rows[0], dict):
        for tk in ('total', 'Total'):
            if rows[0].get(tk) is not None:
                try:
                    total = int(rows[0][tk])
                except Exception:
                    pass
                break
    if total is None:
        total = len(rows)

    # Check if there is a summary row (systotal == 1) or sum first page
    sum_qty = 0.0
    summary_found = False
    for r in rows:
        if not isinstance(r, dict):
            continue
        if r.get('systotal') == 1 or r.get('sysorder') == 0:
            v = r.get(qty_key)
            if v is not None:
                try:
                    sum_qty = float(v)
                    summary_found = True
                    break
                except Exception:
                    pass
    if not summary_found:
        for r in rows:
            if not isinstance(r, dict):
                continue
            v = r.get(qty_key)
            if v is not None:
                try:
                    sum_qty += float(v)
                except Exception:
                    pass
    return {
        'total': total,
        'pageRows': len(rows),
        'sumQty': round(sum_qty, 4),
        'hasSummaryRow': summary_found,
    }

async def fetch_1002_report(ctx, app, route, qty_key):
    page = await ctx.new_page()
    page.set_default_timeout(20000)
    captured = []
    pending = []

    async def on_res_async(res):
        if res.request.resource_type not in ('xhr', 'fetch'):
            return
        if not res.url.startswith(BASE_1002):
            return
        p = urlparse(res.url).path
        if p.startswith(COMMON_PREFIXES) or re.search(r'\.(html|js|css)$', p, re.I):
            return
        try:
            body = await res.json()
            captured.append((res.status, p, extract_metrics(body, qty_key)))
        except Exception:
            captured.append((res.status, p, None))

    def on_res(res):
        pending.append(asyncio.create_task(on_res_async(res)))

    page.on('response', on_res)
    base_app = 'ERP' if app == 'ERP' else 'MES'
    err = None
    try:
        await page.goto(f'{BASE_1002}/Solution/{base_app}/#{route}', wait_until='domcontentloaded', timeout=25000)
        btn = page.get_by_role('button', name='Xem báo cáo', exact=True).first
        await btn.wait_for(state='visible', timeout=15000)
        await page.wait_for_timeout(400)
        # Set standard date inputs (01/12/2026 .. 20/12/2026) via Angular model/input events
        await page.evaluate('''() => {
            const setVal = (el, val) => {
                if (!el) return;
                el.value = val;
                el.dispatchEvent(new Event('input', { bubbles: true }));
                el.dispatchEvent(new Event('change', { bubbles: true }));
                el.dispatchEvent(new Event('blur', { bubbles: true }));
            };
            const inputs = [...document.querySelectorAll('input[type="text"], input:not([type])')].filter(e => e.offsetParent !== null);
            const dateInputs = inputs.filter(e => /\\d{2}\\/\\d{2}\\/\\d{4}/.test(e.value || ''));
            if (dateInputs.length >= 2) {
                setVal(dateInputs[0], '01/12/2026');
                setVal(dateInputs[1], '20/12/2026');
            } else if (dateInputs.length === 1) {
                setVal(dateInputs[0], '20/12/2026');
            }
        }''')
        await page.wait_for_timeout(300)
        await btn.click(timeout=4000)
        await page.wait_for_timeout(1200)
        await page.wait_for_load_state('networkidle', timeout=35000)
    except Exception as exc:
        err = type(exc).__name__

    if pending:
        await asyncio.gather(*pending, return_exceptions=True)
    await page.close()
    valid = [c for c in captured if c[2] is not None]
    if valid:
        st, p, metrics = valid[-1]
        return {'status': st, 'path': p, 'metrics': metrics, 'error': err}
    return {'status': 0, 'path': '', 'metrics': None, 'error': err or 'no-json-response'}

async def main():
    # Login to ITG2 4173
    pw_local = get_local_admin_password()
    st_login, login_res = itg2_req('/api/auth/login', 'POST', {'username': 'IT.ERP', 'password': pw_local, 'ma_dvcs': '001'})
    if st_login != 200 or not login_res.get('token'):
        raise RuntimeError(f'ITG2 login failed: {st_login}')
    token = login_res['token']

    results = []
    try:
        async with async_playwright() as pw:
            browser = await pw.chromium.connect_over_cdp(CDP_URL)
            ctx = browser.contexts[0]
            for idx, (app, name, route, qty_key) in enumerate(REPORTS, 1):
                r1002 = await fetch_1002_report(ctx, app, route, qty_key)
                st_itg, data_itg = itg2_req(
                    '/api/reports/documents',
                    'POST',
                    {
                        'route': route,
                        'values': {'dfrom': '2026-12-01', 'dto': '2026-12-20', 'cma_dvcs': '001'},
                        'requestedPage': 1,
                    },
                    token=token,
                )
                m_itg = extract_metrics(data_itg, qty_key) if st_itg == 200 else None
                m_1002 = r1002['metrics']

                verdict = 'CẦN KIỂM TRA'
                note = ''
                if st_itg != 200:
                    verdict = f'ITG2 LỖI {st_itg}'
                    note = str(data_itg.get('error', ''))[:80]
                elif not m_1002:
                    verdict = '1002 CHƯA THU ĐƯỢC'
                    note = str(r1002['error'] or '')
                elif m_1002['total'] == m_itg['total'] and abs(m_1002['sumQty'] - m_itg['sumQty']) < 0.01:
                    verdict = 'KHỚP 100%'
                elif m_1002['total'] == m_itg['total']:
                    verdict = 'KHỚP SỐ DÒNG (KHÁC TỔNG TRANG/CỘT)'
                    note = f"1002 sum={m_1002['sumQty']} vs ITG2 sum={m_itg['sumQty']}"
                else:
                    verdict = 'CHÊNH LỆCH'
                    note = f"total 1002={m_1002['total']} vs ITG2={m_itg['total']}"

                row = {
                    'app': app, 'name': name, 'route': route, 'qtyKey': qty_key,
                    'status1002': r1002['status'], 'api1002': r1002['path'],
                    'total1002': m_1002['total'] if m_1002 else None,
                    'sum1002': m_1002['sumQty'] if m_1002 else None,
                    'statusItg2': st_itg,
                    'fnItg2': data_itg.get('function', data_itg.get('source', '')) if isinstance(data_itg, dict) else '',
                    'totalItg2': m_itg['total'] if m_itg else None,
                    'sumItg2': m_itg['sumQty'] if m_itg else None,
                    'verdict': verdict,
                    'note': note,
                }
                results.append(row)
                print(f"[{idx}/{len(REPORTS)}] {route} -> 1002(total={row['total1002']},sum={row['sum1002']}) vs ITG2(total={row['totalItg2']},sum={row['sumItg2']}) => {verdict}", flush=True)
    finally:
        itg2_req('/api/auth/logout', 'POST', {}, token=token)

    # Write Excel
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = 'Đối chiếu số liệu'
    ws.append([
        'Phân hệ', 'Tên báo cáo', 'Route', 'Trường SL đối chiếu',
        'HTTP 1002', 'Total 1002', 'Tổng SL 1002',
        'HTTP ITG2', 'Hàm/Nguồn ITG2', 'Total ITG2', 'Tổng SL ITG2',
        'Kết luận', 'Ghi chú'
    ])
    for r in results:
        ws.append([
            r['app'], r['name'], r['route'], r['qtyKey'],
            r['status1002'], r['total1002'], r['sum1002'],
            r['statusItg2'], r['fnItg2'], r['totalItg2'], r['sumItg2'],
            r['verdict'], r['note']
        ])
    for cell in ws[1]:
        cell.font = Font(bold=True, color='FFFFFF')
        cell.fill = PatternFill('solid', fgColor='005E9C')
        cell.alignment = Alignment(vertical='center', wrap_text=True)
    ws.freeze_panes = 'A2'
    ws.auto_filter.ref = ws.dimensions
    for col in ws.columns:
        max_len = max((len(str(c.value or '')) for c in col), default=10)
        ws.column_dimensions[col[0].column_letter].width = min(max(12, max_len + 2), 45)
    wb.save(OUT_XLSX)

    # Write Markdown
    exact = sum(1 for r in results if r['verdict'] == 'KHỚP 100%')
    md = [
        '# Đối chiếu số liệu Shadow Run `1002` ↔ `ITG2` · 25/12/2026',
        '',
        '- **Kỳ đối chiếu:** `01/12/2026` – `20/12/2026` (trước thời điểm chụp snapshot `23/12/2026`), đơn vị `001`.',
        '- **Bản Excel có bộ lọc:** [DOI_CHIEU_SO_LIEU_20261225.xlsx](docs/evidence/20261225/DOI_CHIEU_SO_LIEU_20261225.xlsx)',
        f'- **Kết quả nhanh:** `{exact}/{len(results)}` khớp 100% cả tổng dòng lẫn tổng số lượng.',
        '',
        '| Báo cáo | Route | Total 1002 | Total ITG2 | Tổng SL 1002 | Tổng SL ITG2 | Nguồn ITG2 | Kết luận | Ghi chú |',
        '| --- | --- | ---: | ---: | ---: | ---: | --- | --- | --- |',
    ]
    for r in results:
        md.append(
            f"| {r['name']} | `{r['route']}` | {r['total1002']} | {r['totalItg2']} | {r['sum1002']} | {r['sumItg2']} | `{r['fnItg2']}` | **{r['verdict']}** | {r['note']} |"
        )
    OUT_MD.write_text('\n'.join(md) + '\n', encoding='utf-8')
    print(f'SAVED {OUT_MD} and {OUT_XLSX}')

if __name__ == '__main__':
    asyncio.run(main())
