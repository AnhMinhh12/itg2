"""Phase 3 Shadow-Run numeric comparison between 1002 (read-only via Edge CDP) and ITG2 (4173).
Compares aggregate metrics only (total rows, returned count, sum of key numeric fields) on the
historical window 2026-12-01..2026-12-20 (prior to the 2026-12-23 snapshot).
Stores ZERO sensitive rows, tokens, cookies, or credentials.

Usage:
  PYTHONPATH=/tmp/htmp-playwright-python python3 scripts/compareReports1002.py
  PYTHONPATH=/tmp/htmp-playwright-python python3 scripts/compareReports1002.py --itg2-only
"""
import argparse
import asyncio
import json
import re
import urllib.error
import urllib.request
from pathlib import Path
from urllib.parse import urlparse
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment

ROOT = Path('/home/admin/itg2')
CDP_URL = 'http://127.0.0.1:19344'
BASE_1002 = 'http://10.0.6.2:1002'
BASE_ITG2 = 'http://127.0.0.1:4173'
OUT_MD = ROOT / 'DOI_CHIEU_SO_LIEU_20261225.md'
OUT_XLSX = ROOT / 'docs/evidence/20261225/DOI_CHIEU_SO_LIEU_20261225.xlsx'

DATE_FROM_VN = '01/12/2026'
DATE_TO_VN = '20/12/2026'
DATE_FROM_ISO = '2026-12-01'
DATE_TO_ISO = '2026-12-20'

# 25 core ERP/MES reports spanning SO, PO, IN, MF, MES
REPORTS = [
    ('ERP', 'Tổng hợp bán hàng', '/SO/Report/SOTH1', 'so_luong'),
    ('ERP', 'Bảng kê đơn hàng bán', '/SO/Report/SOBKDonHang', 'so_luong'),
    ('ERP', 'Bảng kê phiếu xuất kho bán hàng', '/SO/Report/SOBKHoaDonBH', 'so_luong'),
    ('ERP', 'Báo cáo tiến độ giao hàng', '/SO/Report/SOBCTienDoGH', 'so_luong'),
    ('ERP', 'Bảng kê lệnh giao hàng', '/SO/Report/SOBKLenhGiaoHang', 'so_luong'),
    ('ERP', 'Doanh số bán hàng theo khách hàng', '/SO/Report/SOBCDSTheoKH', 'so_luong'),
    ('ERP', 'Báo cáo quy trình bán hàng', '/SO/Report/SOBCQuyTrinhBH', 'so_luong'),
    ('ERP', 'Tổng hợp hàng nhập mua', '/PO/Report/POThNhap', 'so_luong'),
    ('ERP', 'Báo cáo tình trạng đơn hàng mua', '/PO/Report/POStatus', 'so_luong'),
    ('ERP', 'Bảng kê đơn hàng mua', '/PO/Report/POBKDonHang', 'so_luong'),
    ('ERP', 'Bảng kê phiếu nhập hàng', '/PO/Report/POBknhap', 'so_luong'),
    ('ERP', 'Bảng kê phiếu yêu cầu mua hàng', '/PO/Report/POBKYCMua', 'so_luong'),
    ('ERP', 'Doanh số mua hàng theo NCC', '/PO/Report/POBCDSMuaHangNCC', 'so_luong'),
    ('ERP', 'Bảng kê phiếu nhập kho', '/IN/Report/InBKNhap', 'so_luong'),
    ('ERP', 'Bảng kê phiếu xuất kho', '/IN/Report/InBKXuat', 'so_luong'),
    ('ERP', 'Báo cáo tồn kho (tại 20/12)', '/IN/Report/InBCTonKho', 'so_luong'),
    ('ERP', 'Tổng hợp nhập xuất tồn', '/IN/Report/InBCTHNXT', 'ton_cuoi'),
    ('ERP', 'Tổng hợp hàng nhập kho', '/IN/Report/InTHNhap', 'so_luong'),
    ('ERP', 'Tổng hợp hàng xuất kho', '/IN/Report/InTHXuat', 'so_luong'),
    ('ERP', 'Bảng kê nhập xuất điều chuyển', '/IN/Report/InBKNhapXuatDC', 'so_luong'),
    ('ERP', 'Bảng kê nhập xuất theo lô', '/IN/Report/INBKNhapXuatTheoLo', 'so_luong'),
    ('MES', 'Báo cáo OEE', '/MES/Report/MESBCOEE', 'so_luong'),
    ('MES', 'Báo cáo kết quả vận hành', '/MES/Report/MESBCKQVHPLV', 'so_luong'),
    ('MES', 'Báo cáo tiêu hao NVL', '/MES/Report/MfBCNVL', 'so_luong'),
    ('MES', 'Báo cáo số shot bất thường', '/MES/Report/MESBCSoShotBatThuong', 'diff_shot'),
]

COMMON_PREFIXES = ('/ConfigAPI/', '/SysAPI/', '/signalr/', '/ExtenAPI/')
QTY_FALLBACK_KEYS = (
    'so_luong', 'ton_cuoi', 'ton13', 'sl_nhap', 'sl_xuat', 'so_luong_yc',
    'so_luong_dh', 'so_luong_giao', 'tien2', 'tien', 'diff_shot',
)


def check_cdp_available():
    try:
        with urllib.request.urlopen(f'{CDP_URL}/json/version', timeout=3) as resp:
            return resp.status == 200
    except Exception:
        return False


def itg2_req(path, method='GET', body=None, token=None):
    data = json.dumps(body).encode('utf-8') if body is not None else None
    headers = {'Content-Type': 'application/json'}
    if token:
        headers['Authorization'] = f'Bearer {token}'
    req = urllib.request.Request(f'{BASE_ITG2}{path}', data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            return resp.status, json.loads(resp.read().decode('utf-8'))
    except urllib.error.HTTPError as e:
        try:
            payload = json.loads(e.read().decode('utf-8'))
        except Exception:
            payload = {'error': str(e)}
        return e.code, payload
    except Exception as e:
        return 0, {'error': str(e)}


def get_local_admin_password():
    text = (ROOT / 'backend/src/pgAuth.js').read_text(encoding='utf-8')
    m = re.search(r"IT\.ERP'.*?hashPassword\('([^']+)'\)", text)
    if not m:
        raise RuntimeError('Cannot locate default local password in pgAuth.js')
    return m.group(1)


def _pick_num(row, qty_key):
    if not isinstance(row, dict):
        return None
    for k in (qty_key, *QTY_FALLBACK_KEYS):
        if k in row and row[k] is not None and row[k] != '':
            try:
                return float(row[k])
            except Exception:
                continue
    return None


def extract_metrics(data, qty_key):
    rows = []
    total = None
    summary_row = None

    if isinstance(data, list):
        rows = data
    elif isinstance(data, dict):
        if isinstance(data.get('summaryRow'), dict):
            summary_row = data['summaryRow']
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

    # 1) Prefer explicit summaryRow (ITG2 full-report total)
    sum_qty = None
    summary_found = False
    if summary_row is not None:
        v = _pick_num(summary_row, qty_key)
        if v is not None:
            sum_qty = v
            summary_found = True

    # 2) Otherwise check systotal == 1 / sysorder == 0 inside rows (1002 & raw PL/pgSQL)
    if not summary_found:
        for r in rows:
            if not isinstance(r, dict):
                continue
            if r.get('systotal') == 1 or r.get('sysorder') == 0:
                v = _pick_num(r, qty_key)
                if v is not None:
                    sum_qty = v
                    summary_found = True
                    break

    # 3) Fallback: sum returned rows
    if not summary_found:
        acc = 0.0
        for r in rows:
            v = _pick_num(r, qty_key)
            if v is not None:
                acc += v
        sum_qty = acc

    return {
        'total': total,
        'pageRows': len(rows),
        'sumQty': round(sum_qty or 0.0, 4),
        'hasSummaryRow': summary_found,
    }


ANGULAR_SET_DATES_JS = """([dfromVn, dtoVn, dfromIso, dtoIso]) => {
    const parseDate = (iso) => {
        const [y, m, d] = iso.split('-').map(Number);
        return new Date(y, m - 1, d, 0, 0, 0);
    };
    const fromDateObj = parseDate(dfromIso);
    const toDateObj = parseDate(dtoIso);
    let updatedByAngular = 0;

    const inputs = [...document.querySelectorAll('input[type="text"], input:not([type])')]
        .filter(e => e.offsetParent !== null);
    const dateInputs = inputs.filter(e =>
        /\\d{2}\\/\\d{2}\\/\\d{4}/.test(e.value || '') ||
        /ngay|dfrom|dto|date/i.test((e.getAttribute('ng-model') || e.name || e.id || ''))
    );

    const setEl = (el, vnVal, dateObj) => {
        if (!el) return;
        if (window.angular) {
            try {
                const ngEl = window.angular.element(el);
                const ngModel = ngEl.controller('ngModel');
                const scope = ngEl.scope();
                if (ngModel) {
                    ngModel.$setViewValue(vnVal);
                    ngModel.$commitViewValue();
                    ngModel.$render();
                    updatedByAngular++;
                }
                if (scope) {
                    const expr = el.getAttribute('ng-model') || '';
                    const applyPath = (obj, path, val) => {
                        const parts = path.split('.');
                        let cur = obj;
                        for (let i = 0; i < parts.length - 1; i++) {
                            if (cur[parts[i]] == null) return false;
                            cur = cur[parts[i]];
                        }
                        const leaf = parts[parts.length - 1];
                        const curVal = cur[leaf];
                        cur[leaf] = (curVal instanceof Date) ? dateObj : vnVal;
                        return true;
                    };
                    if (expr) applyPath(scope, expr, vnVal);
                    if (!scope.$$phase) scope.$apply();
                }
            } catch (_) {}
        }
        el.value = vnVal;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
        el.dispatchEvent(new Event('blur', { bubbles: true }));
    };

    if (dateInputs.length >= 2) {
        setEl(dateInputs[0], dfromVn, fromDateObj);
        setEl(dateInputs[1], dtoVn, toDateObj);
    } else if (dateInputs.length === 1) {
        setEl(dateInputs[0], dtoVn, toDateObj);
    }

    // Also synchronize common report scope keys (dfrom / dto / tu_ngay / den_ngay)
    if (window.angular) {
        try {
            const viewEl = document.querySelector('[ng-view], [ui-view], form') || document.body;
            const sc = window.angular.element(viewEl).scope();
            const patchObj = (obj) => {
                if (!obj || typeof obj !== 'object') return;
                for (const k of ['dfrom', 'tu_ngay', 'ngay_ct1', 'date_from', 'dFrom']) {
                    if (k in obj) obj[k] = (obj[k] instanceof Date) ? fromDateObj : dfromVn;
                }
                for (const k of ['dto', 'den_ngay', 'ngay_ct2', 'date_to', 'dTo']) {
                    if (k in obj) obj[k] = (obj[k] instanceof Date) ? toDateObj : dtoVn;
                }
            };
            if (sc) {
                for (const bag of [sc, sc.model, sc.filter, sc.param, sc.params, sc.data, sc.vm, sc.$ctrl]) {
                    patchObj(bag);
                }
                if (!sc.$$phase) sc.$apply();
            }
        } catch (_) {}
    }
    return { dateInputCount: dateInputs.length, updatedByAngular };
}"""


async def fetch_1002_report(ctx, app, route, qty_key):
    page = await ctx.new_page()
    page.set_default_timeout(25000)
    captured = []
    pending = []
    got_report = asyncio.Event()

    async def on_res_async(res):
        if res.request.resource_type not in ('xhr', 'fetch'):
            return
        if not res.url.startswith(BASE_1002):
            return
        p = urlparse(res.url).path
        if p.startswith(COMMON_PREFIXES) or re.search(r'\.(html|js|css)$', p, re.I):
            return
        if res.request.method.upper() == 'GET' and ('Lookup' in p or 'GetList' in p or 'Combo' in p):
            return
        try:
            body = await res.json()
            metrics = extract_metrics(body, qty_key)
            captured.append((res.status, p, metrics))
            if res.status == 200 and (metrics['total'] > 0 or res.request.method.upper() == 'POST'):
                got_report.set()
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
        await page.wait_for_timeout(500)
        await page.evaluate(ANGULAR_SET_DATES_JS, [DATE_FROM_VN, DATE_TO_VN, DATE_FROM_ISO, DATE_TO_ISO])
        await page.wait_for_timeout(300)
        captured.clear()
        got_report.clear()
        await btn.click(timeout=5000)
        try:
            await asyncio.wait_for(got_report.wait(), timeout=45.0)
            await page.wait_for_timeout(600)
        except asyncio.TimeoutError:
            err = 'ReportResponseTimeout'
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
    parser = argparse.ArgumentParser(description='Compare 25 core reports between 1002 and ITG2.')
    parser.add_argument('--itg2-only', action='store_true', help='Skip 1002 CDP and verify ITG2 reports only')
    args = parser.parse_args()

    use_1002 = (not args.itg2_only) and check_cdp_available()
    if not args.itg2_only and not use_1002:
        print(f'WARN: Edge CDP {CDP_URL} is unavailable — running ITG2 verification only.', flush=True)

    pw_local = get_local_admin_password()
    st_login, login_res = itg2_req('/api/auth/login', 'POST', {'username': 'IT.ERP', 'password': pw_local, 'ma_dvcs': '001'})
    if st_login != 200 or not login_res.get('token'):
        raise RuntimeError(f'ITG2 login failed: {st_login}')
    token = login_res['token']

    results = []
    try:
        ctx = None
        pw_cm = None
        if use_1002:
            from playwright.async_api import async_playwright
            pw_cm = async_playwright()
            pw = await pw_cm.__aenter__()
            browser = await pw.chromium.connect_over_cdp(CDP_URL)
            ctx = browser.contexts[0]

        for idx, (app, name, route, qty_key) in enumerate(REPORTS, 1):
            r1002 = await fetch_1002_report(ctx, app, route, qty_key) if use_1002 else {
                'status': 0, 'path': '', 'metrics': None, 'error': 'CDP_UNAVAILABLE'
            }
            st_itg, data_itg = itg2_req(
                '/api/reports/documents',
                'POST',
                {
                    'route': route,
                    'values': {'dfrom': DATE_FROM_ISO, 'dto': DATE_TO_ISO, 'cma_dvcs': '001'},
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
            elif not use_1002:
                verdict = 'ITG2 OK (CHỜ CDP 19344)'
                note = 'summaryRow' if (m_itg and m_itg['hasSummaryRow']) else 'page-sum'
            elif not m_1002:
                verdict = '1002 CHƯA THU ĐƯỢC'
                note = str(r1002['error'] or '')
            elif m_1002['total'] == m_itg['total'] and abs(m_1002['sumQty'] - m_itg['sumQty']) < 0.01:
                verdict = 'KHỚP 100%'
            elif m_1002['total'] == m_itg['total']:
                verdict = 'KHỚP SỐ DÒNG (KHÁC TỔNG SL)'
                note = f"1002 sum={m_1002['sumQty']} vs ITG2 sum={m_itg['sumQty']}"
            else:
                verdict = 'CHÊNH LỆCH'
                note = f"total 1002={m_1002['total']} vs ITG2={m_itg['total']}"

            fn_itg2 = ''
            if isinstance(data_itg, dict):
                fn_itg2 = data_itg.get('function') or data_itg.get('source') or data_itg.get('engine') or ''

            row = {
                'app': app, 'name': name, 'route': route, 'qtyKey': qty_key,
                'status1002': r1002['status'], 'api1002': r1002['path'],
                'total1002': m_1002['total'] if m_1002 else None,
                'sum1002': m_1002['sumQty'] if m_1002 else None,
                'statusItg2': st_itg,
                'fnItg2': fn_itg2,
                'totalItg2': m_itg['total'] if m_itg else None,
                'sumItg2': m_itg['sumQty'] if m_itg else None,
                'verdict': verdict,
                'note': note,
            }
            results.append(row)
            print(
                f"[{idx:02d}/{len(REPORTS)}] {route:36s} -> 1002(total={row['total1002']},sum={row['sum1002']}) "
                f"vs ITG2(HTTP {st_itg}, total={row['totalItg2']}, sum={row['sumItg2']}) => {verdict}",
                flush=True,
            )

        if pw_cm is not None:
            await pw_cm.__aexit__(None, None, None)
    finally:
        itg2_req('/api/auth/logout', 'POST', {}, token=token)

    # Write Excel
    OUT_XLSX.parent.mkdir(parents=True, exist_ok=True)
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
    itg_ok = sum(1 for r in results if r['statusItg2'] == 200)
    mode_note = 'Đối chiếu song song `1002` ↔ `ITG2` qua Edge CDP `19344`.' if use_1002 else \
        'Edge CDP `19344` hiện chưa kết nối — đã kiểm chứng trước toàn bộ 25 báo cáo trên ITG2 `4173`; khi mở lại SSH tunnel `19344` chỉ cần chạy lại `scripts/compareReports1002.py`.'
    md = [
        '# Đối chiếu số liệu Shadow Run `1002` ↔ `ITG2` · 25/12/2026',
        '',
        f'- **Kỳ đối chiếu:** `{DATE_FROM_VN}` – `{DATE_TO_VN}` (trước thời điểm chụp snapshot `23/12/2026`), đơn vị `001`.',
        f'- **Chế độ chạy:** {mode_note}',
        '- **Bản Excel có bộ lọc:** [DOI_CHIEU_SO_LIEU_20261225.xlsx](docs/evidence/20261225/DOI_CHIEU_SO_LIEU_20261225.xlsx)',
        f'- **Kết quả nhanh:** ITG2 đạt HTTP 200 `{itg_ok}/{len(results)}` báo cáo; khớp 100% với 1002: `{exact}/{len(results)}`.',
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
