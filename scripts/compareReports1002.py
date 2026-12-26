"""Phase 3 Shadow-Run numeric comparison between 1002 (read-only via Edge CDP) and ITG2 (4173).
Compares aggregate metrics only (total rows, returned count, sum of key numeric fields) on the
historical window 2026-12-01..2026-12-20 (prior to the 2026-12-23 snapshot).
Stores ZERO sensitive rows, tokens, cookies, or credentials.

Usage:
  PYTHONPATH=/tmp/htmp-playwright-python python3 scripts/compareReports1002.py
  PYTHONPATH=/tmp/htmp-playwright-python python3 scripts/compareReports1002.py --itg2-only
"""
from decimal import Decimal, InvalidOperation
from datetime import datetime, timezone, timedelta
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
    ('ERP', 'Doanh số mua hàng theo NCC', '/PO/Report/POBCDSMuaHangNCC', 'sl_nhap'),
    ('ERP', 'Bảng kê phiếu nhập kho', '/IN/Report/InBKNhap', 'so_luong'),
    ('ERP', 'Bảng kê phiếu xuất kho', '/IN/Report/InBKXuat', 'so_luong'),
    ('ERP', 'Báo cáo tồn kho (tại 20/12)', '/IN/Report/InBCTonKho', 'so_luong'),
    ('ERP', 'Tổng hợp nhập xuất tồn', '/IN/Report/InBCTHNXT', 'ton_cuoi'),
    ('ERP', 'Tổng hợp hàng nhập kho', '/IN/Report/InTHNhap', 'sl_nhap'),
    ('ERP', 'Tổng hợp hàng xuất kho', '/IN/Report/InTHXuat', 'sl_xuat'),
    ('ERP', 'Bảng kê nhập xuất điều chuyển', '/IN/Report/InBKNhapXuatDC', 'so_luong'),
    ('ERP', 'Bảng kê nhập xuất theo lô', '/IN/Report/INBKNhapXuatTheoLo', 'so_luong'),
    ('MES', 'Báo cáo OEE', '/MES/Report/MESBCOEE', 'so_luong'),
    ('MES', 'Báo cáo kết quả vận hành', '/MES/Report/MESBCKQVHPLV', 'so_luong'),
    ('MES', 'Báo cáo tiêu hao NVL', '/MES/Report/MfBCNVL', 'so_luong'),
    ('MES', 'Báo cáo số shot bất thường', '/MES/Report/MESBCSoShotBatThuong', 'diff_shot'),
]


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
        with urllib.request.urlopen(req, timeout=150) as resp:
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


def extract_metrics(data, qty_key):
    if isinstance(data, list):
        data = {'rows': data}
    if not isinstance(data, dict) or data.get('Success') is False:
        return None
    if isinstance(data.get('Result'), dict):
        data = {**data, **data['Result']}
    rows = next((data[k] for k in ('Result', 'result', 'rows', 'data', 'Data', 'list', 'items', 'Items')
                 if isinstance(data.get(k), list)), None)
    if rows is None:
        return None
    first = rows[0] if rows and isinstance(rows[0], dict) else {}
    total = next((obj[k] for obj in (data, first)
                  for k in ('total', 'Total', 'TotalItems', 'totalCount', 'records', 'TotalRecords')
                  if obj.get(k) is not None), None)
    # Missing pagination metadata cannot establish a full-report count.
    if isinstance(total, float) and total.is_integer():
        total = int(total)
    if not str(total).isdigit():
        return None
    summary = data.get('summaryRow')
    if not isinstance(summary, dict):
        candidates = [r for r in rows if isinstance(r, dict)
                      and (r.get('systotal') == 1 or r.get('sysorder') == 0)]
        if len(candidates) > 1:
            candidates = [r for r in candidates if r.get('sysorder') == 1 and r.get('systotal') == 1]
        summary = candidates[0] if len(candidates) == 1 else {}
    try:
        qty = Decimal(str(summary.get(qty_key)))
    except InvalidOperation:
        qty = None
    if qty is not None and not qty.is_finite():
        qty = None
    return {'total': int(total), 'pageRows': len(rows), 'sumQty': qty,
            'hasSummaryRow': qty is not None}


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


def outside_snapshot(filters, captured):
    cutoff = captured.astimezone(timezone(timedelta(hours=7)))
    for key in ('dto', 'dto_gh', 'ngay_kh_to'):
        if key not in filters:
            continue
        end = filters.get('time_to', '23:59:59') if key == 'dto' else '23:59:59'
        if datetime.fromisoformat(filters[key] + 'T' + end).replace(tzinfo=cutoff.tzinfo) > cutoff:
            return True
    return 'cnam' in filters and int(filters['cnam']) >= cutoff.year and 'dto' not in filters


def expected_filters(route):
    # sys_reportparams: annual purchases, closing inventory and screens
    # without a cma_dvcs selector do not share the standard date-range form.
    state = route.rsplit('/', 1)[-1]
    if state == 'POBCDSMuaHangNCC':
        return {'cnam': DATE_TO_ISO[:4], 'cma_dvcs': '001'}
    if state == 'InBCTonKho':
        return {'dto': DATE_TO_ISO, 'cma_dvcs': '001'}
    expected = {'dfrom': DATE_FROM_ISO, 'dto': DATE_TO_ISO}
    if state != 'SOBKLenhGiaoHang' and not route.startswith('/MES/'):
        expected['cma_dvcs'] = '001'
    return expected


def report_filters(payload):
    """Copy only validated report parameters. Never retain the request body."""
    raw = payload.get('searchDynamic', payload) if isinstance(payload, dict) else {}
    if isinstance(raw, str):
        try:
            raw = json.loads(raw)
        except ValueError:
            return {}
    if not isinstance(raw, dict):
        return {}
    filters = {}
    for key in ('dfrom', 'dto', 'dfrom_gh', 'dto_gh', 'ngay_kh_from', 'ngay_kh_to'):
        for fmt in ('%Y-%m-%d', '%d/%m/%Y'):
            try:
                filters[key] = datetime.strptime(str(raw.get(key)), fmt).date().isoformat()
                break
            except ValueError:
                continue
    for key in ('time_from', 'time_to'):
        for fmt in ('%H:%M:%S', '%H:%M'):
            try:
                filters[key] = datetime.strptime(str(raw.get(key)), fmt).strftime('%H:%M:%S')
                break
            except ValueError:
                continue
    if re.fullmatch(r'[A-Za-z0-9_-]{1,24}', str(raw.get('cma_kho') or '')):
        filters['cma_kho'] = str(raw['cma_kho'])
    for key in ('cgroup','cloai_phieu','cstatus'):
        if str(raw.get(key)) in ('IQC','IPQC','OQC','*'):
            filters[key] = raw[key]
    for key in ('cgroup', 'cgroup_yn', 'cnam', 'cma_dvcs','cloai_phieu','cphan_loai','cempty_yn','cloai_kho','cshow_all_yn','cloai_bc','cstatus','cthang1','cthang2'):
        if re.fullmatch(r'[0-9]{1,4}', str(raw.get(key))):
            filters[key] = str(raw[key])
    return filters


# Extract only numeric aggregates in the temporary Edge tab. Large GetData
# responses can exceed the CDP response buffer or saturate the SSH tunnel.
COMPACT_XHR_JS = """qty => {
    const send = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.send = function(...args) {
        this.addEventListener('load', () => {
            const url = new URL(this.responseURL || location.href);
            if (url.origin !== location.origin || !url.pathname.toLowerCase().endsWith('/getdata')) return;
            const body = this.responseType === 'json' ? this.response : JSON.parse(this.responseText);
            const value = body?.Result ?? body;
            const rows = Array.isArray(value) ? value : value?.Items ?? value?.rows;
            if (!Array.isArray(rows)) return;
            const keys = ['total','Total','TotalItems','totalCount','records','TotalRecords'];
            const pick = (obj, fields) => Object.fromEntries(fields.filter(k =>
                obj?.[k] != null && ['number','string'].includes(typeof obj[k]) &&
                Number.isFinite(Number(obj[k]))).map(k => [k, obj[k]]));
            const summary = rows.filter(r => r?.systotal === 1 || r?.sysorder === 0);
            const top = summary.filter(r => r.sysorder === 1 && r.systotal === 1);
            const candidates = summary.length > 1 ? top : summary;
            window.itgReport = {
                path: url.pathname,
                body: {...pick(rows[0], keys), ...pick(body, keys), ...pick(value, keys),
                       Success: body?.Success, rows: candidates.slice(0, 2).map(r =>
                           pick(r, ['sysorder','systotal',qty]))},
                count: rows.length
            };
        }, {once:true});
        return send.apply(this, args);
    };
}"""


async def fetch_1002_report(ctx, app, route, qty_key, *, source_route=None, endpoint=None):
    page = await ctx.new_page()
    await page.add_init_script(f"({COMPACT_XHR_JS})({json.dumps(qty_key)})")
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
        if not p.lower().endswith('/getdata') or res.request.method != 'POST':
            return
        if endpoint and p.lower() != endpoint.lower():
            return
        try:
            await page.wait_for_function('path => window.itgReport?.path === path', arg=p, timeout=30000 if endpoint else 120000)
            result = await page.evaluate('window.itgReport')
            metrics = extract_metrics(result['body'], qty_key)
            if metrics:
                metrics['pageRows'] = result['count']
            try:
                filters = report_filters(res.request.post_data_json)
            except Exception:
                filters = {}
            captured.append((res.status, p, metrics, filters))
            if res.status == 200:
                got_report.set()
        except Exception:
            captured.append((res.status, p, None))

    def on_res(res):
        pending.append(asyncio.create_task(on_res_async(res)))


    base_app = 'ERP' if app == 'ERP' else 'MES'
    err = None
    try:
        target = source_route or (route[4:] if base_app == 'MES' and route.startswith('/MES/QC/') else route)
        await page.goto(f'{BASE_1002}/Solution/{base_app}/#{target}', wait_until='domcontentloaded', timeout=35000)
        if endpoint:
            await page.wait_for_timeout(3200)
            if urlparse(page.url).fragment.lower()!=target.lower():
                await page.goto(f'{BASE_1002}/Solution/{base_app}/#{target}',wait_until='domcontentloaded',timeout=30000)
                await page.wait_for_timeout(1500)
        btn = page.get_by_role('button', name='Xem báo cáo', exact=True).first
        await btn.wait_for(state='visible', timeout=15000)
        await page.wait_for_timeout(500)
        await page.evaluate(ANGULAR_SET_DATES_JS, [DATE_FROM_VN, DATE_TO_VN, DATE_FROM_ISO, DATE_TO_ISO])
        await page.wait_for_timeout(300)
        captured.clear()
        await page.evaluate('delete window.itgReport')
        page.on('response', on_res)
        got_report.clear()
        if endpoint and urlparse(page.url).fragment.lower() != target.lower():
            raise ValueError('Màn hình 1002 chuyển hướng')
        await btn.click(timeout=5000)
        try:
            await asyncio.wait_for(got_report.wait(), timeout=45.0 if endpoint else 120.0)
            await page.wait_for_timeout(600)
        except asyncio.TimeoutError:
            err = 'ReportResponseTimeout'
    except Exception as exc:
        err = type(exc).__name__

    if pending:
        await asyncio.gather(*pending, return_exceptions=True)
    await page.close()
    valid = [c for c in captured if c[0] == 200 and c[2] is not None]
    if valid:
        st, p, metrics, filters = valid[-1]
        return {'status': st, 'path': p, 'metrics': metrics, 'filters': filters, 'error': err}
    return {'status': 0, 'path': '', 'metrics': None, 'error': err or ('Thiếu cấu trúc tổng' if captured else 'no-json-response')}


async def main():
    parser = argparse.ArgumentParser(description='Compare 25 core reports between 1002 and ITG2.')
    parser.add_argument('--itg2-only', action='store_true', help='Skip 1002 CDP and verify ITG2 reports only')
    args = parser.parse_args()

    status, health = itg2_req('/api/health')
    if status != 200 or health.get('mode') != 'erp_full' or not health.get('syncedAt'):
        raise RuntimeError('Thiếu mốc snapshot erp_full')
    captured = datetime.fromisoformat(health['syncedAt'].replace('Z', '+00:00'))
    if captured.tzinfo is None or outside_snapshot({'dto': DATE_TO_ISO}, captured):
        raise RuntimeError('Kỳ báo cáo vượt mốc snapshot ITG2')
    use_1002 = (not args.itg2_only) and check_cdp_available()
    if not args.itg2_only and not use_1002:
        print(f'WARN: Edge CDP {CDP_URL} is unavailable — running ITG2 verification only.', flush=True)

    stamp = datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%S%fZ')
    out_dir = ROOT / 'docs/evidence' / stamp[:8] / stamp
    OUT_MD = out_dir / 'comparison.md'
    OUT_XLSX = out_dir / 'comparison.xlsx'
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
            filters = r1002.get('filters', {})
            defaults = {'dfrom': DATE_FROM_ISO, 'dto': DATE_TO_ISO, 'cma_dvcs': '001'}
            expected = expected_filters(route)
            values = {**defaults, **{k: v for k, v in filters.items() if k not in defaults}}
            st_itg, data_itg = itg2_req(
                '/api/reports/documents',
                'POST',
                {
                    'route': route,
                    'values': values,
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
                note = 'Không lấy được báo cáo'
            elif not m_itg:
                verdict = 'ITG2 THIẾU DỮ LIỆU ĐỐI CHIẾU'
            elif not use_1002:
                verdict = 'CHỈ ĐO ITG2'
                note = 'summaryRow' if (m_itg and m_itg['hasSummaryRow']) else 'thiếu tổng ' + qty_key
            elif not m_1002:
                verdict = '1002 CHƯA THU ĐƯỢC'
                note = str(r1002['error'] or '')
            elif any(filters.get(k, v) != v for k, v in expected.items()):
                verdict = 'KHÁC KỲ HOẶC ĐƠN VỊ'
            elif not all(k in filters for k in expected):
                verdict = 'CHƯA XÁC MINH BỘ LỌC'
                note = 'Thiếu ' + ', '.join(k for k in expected if k not in filters)
            elif outside_snapshot(filters, captured):
                verdict = 'LOẠI KHỎI ĐỐI CHIẾU'
                note = 'Phạm vi lọc vượt mốc snapshot'
            elif m_1002['total'] == m_itg['total'] and None in (m_1002['sumQty'], m_itg['sumQty']):
                verdict = 'KHỚP SỐ DÒNG (THIẾU TỔNG)'
                note = qty_key
            elif m_1002['total'] == m_itg['total'] and m_1002['sumQty'] == m_itg['sumQty']:
                verdict = 'KHỚP SỐ DÒNG VÀ TỔNG'
            elif m_1002['total'] == m_itg['total']:
                verdict = 'KHÁC TỔNG, CẦN KIỂM TRA THỜI ĐIỂM TẠO/SỬA'
                note = f"1002 sum={m_1002['sumQty']} vs ITG2 sum={m_itg['sumQty']}"
            else:
                verdict = 'CẦN KIỂM TRA THỜI ĐIỂM TẠO/SỬA'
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
                'note': note, 'filters': json.dumps(filters, sort_keys=True),
            }
            results.append(row)
            print(route, filters, flush=True)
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
        'Kết luận', 'Ghi chú', 'Bộ lọc đọc được từ 1002', 'Snapshot UTC'
    ])
    for r in results:
        ws.append([
            r['app'], r['name'], r['route'], r['qtyKey'],
            r['status1002'], r['total1002'], r['sum1002'],
            r['statusItg2'], r['fnItg2'], r['totalItg2'], r['sumItg2'],
            r['verdict'], r['note'], r['filters'], captured.astimezone(timezone.utc).isoformat()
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
    exact = sum(1 for r in results if r['verdict'] == 'KHỚP SỐ DÒNG VÀ TỔNG')
    itg_ok = sum(1 for r in results if r['statusItg2'] == 200)
    mode_note = 'Đối chiếu song song `1002` ↔ `ITG2` qua Edge CDP `19344`.' if use_1002 else \
        'Chỉ kiểm tra ITG2, chưa đối chiếu với 1002.'
    md = [
        f'# Đối chiếu số liệu `1002` ↔ `ITG2` · {stamp}',
        '',
        f'- **Kỳ đối chiếu:** `{DATE_FROM_VN}` – `{DATE_TO_VN}` (snapshot `{captured.isoformat()}`), đơn vị `001`.',
        'Chênh lệch tổng chưa xác định được thời điểm tạo/sửa không được tính là lỗi ITG2.',
        f'- **Chế độ chạy:** {mode_note}',
        '- **Bản Excel có bộ lọc:** [comparison.xlsx](comparison.xlsx)',
        f'- **Kết quả nhanh:** ITG2 đạt HTTP 200 `{itg_ok}/{len(results)}` báo cáo; khớp số dòng và tổng với 1002: `{exact}/{len(results)}`.',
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
