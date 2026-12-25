"""Merge read-only HTTP evidence from 1002 (ERP & MES) across 200 authorized screens
and cross-reference against ITG2 (snapshot.js + ITG2_HTTP.xlsx).
Strictly preserves zero secrets, tokens, headers, cookies, or business data values.
"""
import json
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment

ROOT = Path('/home/admin/itg2')
EV = ROOT / 'docs/evidence/20261225'
OUT_JSON = EV / '1002_API_MAP.json'
OUT_XLSX = EV / 'DOI_CHIEU_API_1002_ITG2_20261225.xlsx'
OUT_MD = ROOT / 'DOI_CHIEU_API_1002_ITG2_20261225.md'

COMMON_PREFIXES = ('/ConfigAPI/', '/SysAPI/', '/signalr/', '/ExtenAPI/')

def load_json(name):
    return json.loads((EV / name).read_text(encoding='utf-8'))

def service_of(path):
    parts = [p for p in path.split('/') if p]
    return parts[0] if parts else 'ROOT'

def is_common(path):
    return path.startswith(COMMON_PREFIXES)

def merge_calls(existing, incoming):
    seen = {}
    for c in existing + incoming:
        key = (c['method'], c['path'])
        if key not in seen:
            seen[key] = {
                'method': c['method'],
                'path': c['path'],
                'queryKeys': set(c.get('queryKeys', [])),
                'bodyKeys': set(c.get('bodyKeys', [])),
                'statuses': set([c.get('status', 0)]),
                'contentType': c.get('contentType', ''),
                'respShape': c.get('respShape'),
            }
        else:
            seen[key]['queryKeys'].update(c.get('queryKeys', []))
            seen[key]['bodyKeys'].update(c.get('bodyKeys', []))
            seen[key]['statuses'].add(c.get('status', 0))
            if not seen[key]['contentType'] and c.get('contentType'):
                seen[key]['contentType'] = c['contentType']
            if seen[key]['respShape'] is None and c.get('respShape') is not None:
                seen[key]['respShape'] = c['respShape']
    out = []
    for item in seen.values():
        out.append({
            'method': item['method'],
            'path': item['path'],
            'queryKeys': sorted(item['queryKeys']),
            'bodyKeys': sorted(item['bodyKeys']),
            'statuses': sorted(item['statuses']),
            'contentType': item['contentType'],
            'respShape': item['respShape'],
        })
    return sorted(out, key=lambda x: (is_common(x['path']), x['path'], x['method']))

def main():
    p1 = load_json('1002_HTTP_PART1.json')
    p2 = load_json('1002_HTTP_PART2.json')
    mes_fixed = load_json('1002_HTTP_MES_FIXED.json')
    rep_erp = load_json('1002_HTTP_REPORTS_ERP.json')
    rep_mes = load_json('1002_HTTP_REPORTS_MES.json')

    # Read ITG2 metadata from ITG2_HTTP.xlsx
    wb_itg = openpyxl.load_workbook(EV / 'ITG2_HTTP.xlsx', read_only=True, data_only=True)
    itg_screens = {}
    for r in wb_itg['Màn hình'].iter_rows(min_row=2, values_only=True):
        app, name, route, kind, lab_res, clicked, actual_http, exp_api, exp_branch, target, tables, orig_route, orig_title, orig_http = r
        itg_screens[(app, route)] = {
            'app': app, 'name': name, 'route': route, 'kind': kind,
            'itg_http_lab': actual_http, 'itg_api_expected': exp_api,
            'itg_branch': exp_branch, 'itg_target': target, 'itg_tables': tables,
            'orig_title_2412': orig_title, 'orig_http_2412': orig_http,
        }

    # Build merged map by (app, route)
    merged = {}
    for s in p1['screens'] + p2['screens']:
        k = (s['app'], s['route'])
        merged[k] = {
            'app': s['app'],
            'route': s['route'],
            'sourceRoute': s.get('sourceRoute', s['route']),
            'kind': s['kind'],
            'clickedReport': bool(s.get('clickedReport')),
            'error': s.get('error'),
            'calls': list(s.get('calls', [])),
        }

    # Replace MES screens whose route lacked prefix fix
    for s in mes_fixed['screens']:
        k = (s['app'], s['route'])
        merged[k] = {
            'app': s['app'],
            'route': s['route'],
            'sourceRoute': s.get('sourceRoute', s['route']),
            'kind': s['kind'],
            'clickedReport': bool(s.get('clickedReport')),
            'error': s.get('error'),
            'calls': list(s.get('calls', [])),
        }

    # Union calls from report preview clicks
    for s in rep_erp['screens'] + rep_mes['screens']:
        k = (s['app'], s['route'])
        if k in merged:
            merged[k]['sourceRoute'] = s.get('sourceRoute', merged[k]['sourceRoute'])
            merged[k]['clickedReport'] = merged[k]['clickedReport'] or bool(s.get('clickedReport'))
            merged[k]['calls'] = merge_calls(merged[k]['calls'], s.get('calls', []))
            if not merged[k]['error'] and s.get('error'):
                merged[k]['error'] = s['error']
        else:
            merged[k] = s

    # Normalize calls on every screen
    all_screens = []
    ep_agg = {}
    for k in sorted(merged.keys()):
        s = merged[k]
        s['calls'] = merge_calls([], s['calls'])
        info = itg_screens.get(k, {})
        s['name'] = info.get('name', '')
        s['itgApi'] = info.get('itg_api_expected', '')
        s['itgHttpLab'] = info.get('itg_http_lab', '')
        s['itgTarget'] = info.get('itg_target', '')
        s['itgTables'] = info.get('itg_tables', '')
        s['origTitle'] = info.get('orig_title_2412', '')
        all_screens.append(s)
        for c in s['calls']:
            ek = (c['method'], c['path'])
            if ek not in ep_agg:
                ep_agg[ek] = {
                    'method': c['method'],
                    'path': c['path'],
                    'service': service_of(c['path']),
                    'category': 'Dùng chung / Hạ tầng' if is_common(c['path']) else 'Nghiệp vụ',
                    'queryKeys': set(),
                    'bodyKeys': set(),
                    'statuses': set(),
                    'screens': set(),
                    'respShape': c['respShape'],
                }
            e = ep_agg[ek]
            e['queryKeys'].update(c['queryKeys'])
            e['bodyKeys'].update(c['bodyKeys'])
            e['statuses'].update(c['statuses'])
            e['screens'].add(f"{s['app']}:{s['sourceRoute']}")
            if e['respShape'] is None and c['respShape'] is not None:
                e['respShape'] = c['respShape']

    endpoints = []
    for ek in sorted(ep_agg.keys(), key=lambda x: (is_common(x[1]), service_of(x[1]), x[1], x[0])):
        e = ep_agg[ek]
        endpoints.append({
            'endpoint': f"{e['method']} {e['path']}",
            'method': e['method'],
            'path': e['path'],
            'service': e['service'],
            'category': e['category'],
            'screenCount': len(e['screens']),
            'statuses': sorted(e['statuses']),
            'queryKeys': sorted(e['queryKeys']),
            'bodyKeys': sorted(e['bodyKeys']),
            'sampleScreens': sorted(e['screens'])[:10],
            'respShape': e['respShape'],
        })

    svc_counts = Counter(e['service'] for e in endpoints)
    biz_eps = [e for e in endpoints if e['category'] == 'Nghiệp vụ']
    common_eps = [e for e in endpoints if e['category'] != 'Nghiệp vụ']
    scr_with_biz = sum(1 for s in all_screens if any(not is_common(c['path']) for c in s['calls']))

    # Save JSON
    payload = {
        'generatedAt': datetime.now(timezone.utc).isoformat(),
        'source': 'http://10.0.6.2:1002',
        'scopeNote': 'Quan sát chỉ đọc khi mở 200 màn hình và bấm Xem báo cáo (không thực hiện thao tác ghi, import, duyệt, xóa trên 1002 gốc).',
        'screenCount': len(all_screens),
        'screensWithBusinessApi': scr_with_biz,
        'uniqueEndpointsTotal': len(endpoints),
        'uniqueBusinessEndpoints': len(biz_eps),
        'uniqueCommonEndpoints': len(common_eps),
        'serviceBreakdown': dict(sorted(svc_counts.items())),
        'endpoints': endpoints,
        'screens': all_screens,
    }
    OUT_JSON.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

    # Save Excel
    wb = openpyxl.Workbook()
    ws_sum = wb.active
    ws_sum.title = 'Tổng quan'
    ws_sum.append(['Hạng mục', 'Giá trị', 'Ghi chú'])
    ws_sum.append(['Ngày đối chiếu', '2026-12-25', 'Thu trực tiếp chỉ đọc qua Edge CDP 19344'])
    ws_sum.append(['Hệ thống gốc', 'http://10.0.6.2:1002', 'Phiên ERP/MES được cấp quyền (không ghi dữ liệu)'])
    ws_sum.append(['Tổng màn hình đã quét', len(all_screens), '122 ERP + 78 MES'])
    ws_sum.append(['Màn có API nghiệp vụ quan sát được', scr_with_biz, f'{len(all_screens)-scr_with_biz} màn cần tham số lọc, trả 404 hoặc không gọi XHR'])
    ws_sum.append(['Tổng endpoint 1002 quan sát được (method + path)', len(endpoints), 'Chưa gồm các action ghi (Save/Update/Delete/Approve/Import/Print)'])
    ws_sum.append(['  — Endpoint nghiệp vụ', len(biz_eps), 'Không tính ConfigAPI/SysAPI/ExtenAPI/signalr'])
    ws_sum.append(['  — Endpoint dùng chung / hạ tầng', len(common_eps), 'ConfigAPI, SysAPI, ExtenAPI, signalr'])
    ws_sum.append(['', '', ''])
    ws_sum.append(['Phân bổ theo service gốc 1002', 'Số endpoint', 'Ghi chú'])
    for svc, cnt in sorted(svc_counts.items(), key=lambda x: (-x[1], x[0])):
        ws_sum.append([svc, cnt, 'Hạ tầng' if svc in ('ConfigAPI', 'SysAPI', 'ExtenAPI', 'signalr') else 'Nghiệp vụ'])

    ws_ep = wb.create_sheet('Endpoint 1002 gốc')
    ws_ep.append(['Nhóm', 'Service', 'Phương thức', 'Đường dẫn API 1002', 'Số màn gọi', 'HTTP Status', 'Tên tham số Query', 'Tên trường Body', 'Cấu trúc JSON phản hồi (tóm tắt)', 'Màn mẫu'])
    for e in endpoints:
        shape_str = json.dumps(e['respShape'], ensure_ascii=False)[:180] if e['respShape'] is not None else '—'
        ws_ep.append([
            e['category'], e['service'], e['method'], e['path'], e['screenCount'],
            ','.join(map(str, e['statuses'])),
            ', '.join(e['queryKeys']) or '—',
            ', '.join(e['bodyKeys']) or '—',
            shape_str,
            ', '.join(e['sampleScreens'][:4]),
        ])

    ws_scr = wb.create_sheet('200 màn hình 1002 vs ITG2')
    ws_scr.append([
        'Phân hệ', 'Tên màn hình', 'Loại', 'Route ITG2', 'Route gốc 1002', 'Bấm Xem BC',
        'API nghiệp vụ 1002 quan sát được', 'HTTP Status 1002', 'Tên tham số 1002',
        'API ITG2 dự kiến', 'HTTP Lab ITG2', 'Hàm/Màn đích ITG2', 'Bảng PG ứng viên', 'Ghi chú'
    ])
    for s in all_screens:
        biz = [c for c in s['calls'] if not is_common(c['path'])]
        biz_str = '\n'.join(f"{c['method']} {c['path']}" for c in biz) if biz else '—'
        st_str = ','.join(sorted(set(str(st) for c in biz for st in c['statuses']))) if biz else '—'
        q_str = ', '.join(sorted(set(k for c in biz for k in (c['queryKeys'] + c['bodyKeys'])))) if biz else '—'
        note = ''
        if not biz:
            if s['error']:
                note = f"Lỗi điều hướng: {s['error']}"
            elif s['kind'] == 'report':
                note = 'Chưa trả API khi mở/xem mặc định (cần tham số hoặc 404)'
            else:
                note = 'Chưa gọi API nghiệp vụ khi mở màn'
        ws_scr.append([
            s['app'], s['name'], s['kind'], s['route'], s['sourceRoute'],
            'Có' if s['clickedReport'] else 'Không',
            biz_str, st_str, q_str,
            s['itgApi'] or '—', s['itgHttpLab'] or '—', s['itgTarget'] or '—', s['itgTables'] or '—', note
        ])

    # Style sheets
    for ws in wb.worksheets:
        for cell in ws[1]:
            cell.font = Font(bold=True, color='FFFFFF')
            cell.fill = PatternFill('solid', fgColor='005E9C')
            cell.alignment = Alignment(vertical='center', wrap_text=True)
        ws.freeze_panes = 'A2'
        ws.auto_filter.ref = ws.dimensions
        for col in ws.columns:
            max_len = 0
            for c in col[:205]:
                val = str(c.value or '')
                first_line = max((len(line) for line in val.splitlines()), default=0)
                if first_line > max_len:
                    max_len = first_line
            ws.column_dimensions[col[0].column_letter].width = min(max(12, max_len + 2), 54)

    wb.save(OUT_XLSX)

    # Save Markdown summary
    no_biz_list = [s for s in all_screens if not any(not is_common(c['path']) for c in s['calls'])]
    md = [
        '# Đối chiếu API thực tế `10.0.6.2:1002` ↔ `ITG2` · 25/12/2026',
        '',
        '> **Phạm vi bằng chứng:** Thu thập **chỉ đọc** trực tiếp qua Edge CDP (`127.0.0.1:19344`) trên đủ **200/200 màn hình** được cấp quyền (`122` ERP + `78` MES), gồm mở màn hình và bấm `Xem báo cáo` (riêng báo cáo chỉ đọc). Không bấm bất kỳ thao tác ghi (`Save/Update/Delete/Approve/Import/Print`) trên `1002` gốc. Không lưu token, cookie, header hay dữ liệu nghiệp vụ nhạy cảm.',
        '',
        '- Excel lọc theo phân hệ/service/trạng thái: [DOI_CHIEU_API_1002_ITG2_20261225.xlsx](docs/evidence/20261225/DOI_CHIEU_API_1002_ITG2_20261225.xlsx)',
        '- JSON cấu trúc sạch: [1002_API_MAP.json](docs/evidence/20261225/1002_API_MAP.json)',
        '',
        '## 1. Số liệu endpoint thực tế đã xác minh (luồng xem & xem báo cáo)',
        '',
        '| Chỉ tiêu | Số lượng | Ghi chú |',
        '| --- | ---: | --- |',
        f'| Màn hình đã quét | {len(all_screens)} | 122 ERP + 78 MES |',
        f'| Màn có API nghiệp vụ quan sát được | {scr_with_biz} | {len(no_biz_list)} màn chưa gọi API nghiệp vụ (xem mục 3) |',
        f'| **Tổng endpoint `1002` quan sát được** | **{len(endpoints)}** | Đếm duy nhất `(method, path)`, chưa gồm action ghi |',
        f'| — Endpoint nghiệp vụ | {len(biz_eps)} | Theo từng phân hệ `SOAPI/POAPI/INAPI/MFAPI/MESAPI/QCAPI/HandyAPI` |',
        f'| — Endpoint dùng chung / hạ tầng | {len(common_eps)} | `ConfigAPI`, `SysAPI`, `ExtenAPI`, `signalr` |',
        '',
        '## 2. Phân bổ theo Service gốc trên `1002`',
        '',
        '| Service | Số endpoint | Loại |',
        '| --- | ---: | --- |',
    ]
    for svc, cnt in sorted(svc_counts.items(), key=lambda x: (-x[1], x[0])):
        kind_s = 'Hạ tầng / dùng chung' if svc in ('ConfigAPI', 'SysAPI', 'ExtenAPI', 'signalr') else 'Nghiệp vụ'
        md.append(f'| `{svc}` | {cnt} | {kind_s} |')

    md += [
        '',
        f'## 3. Các màn chưa gọi API nghiệp vụ khi mở / xem mặc định ({len(no_biz_list)} màn)',
        '',
        '| Phân hệ | Route gốc `1002` | Loại | Lỗi / ghi chú |',
        '| --- | --- | --- | --- |',
    ]
    for s in no_biz_list:
        note = s['error'] or ('Bấm xem mặc định chưa gọi API (cần lọc hoặc 404)' if s['kind'] == 'report' else 'Chưa phát sinh XHR nghiệp vụ khi mở')
        md.append(f"| {s['app']} | `{s['sourceRoute']}` | {s['kind']} | {note} |")

    md += [
        '',
        '## 4. Ý nghĩa khi so với kiến trúc ITG2',
        '',
        f'- **Hệ thống gốc `1002`** tách riêng controller/endpoint cho từng danh mục, chứng từ và báo cáo (`/<Module>API/api/<Group>/<Name>API/<Action>`). Vì vậy chỉ riêng luồng **đọc/xem báo cáo** đã có **{len(endpoints)}** endpoint phân tán trên {len(svc_counts)} service.',
        '- **ITG2 hiện tại** dùng kiến trúc hợp nhất (42 đăng ký trong `snapshot.js`), gộp hầu hết đọc danh mục vào `GET /api/page`, `GET /api/data/:table`, gộp đọc/ghi chứng từ vào `/api/voucher`, và gộp toàn bộ báo cáo vào `POST /api/reports/documents`.',
        '- **Không lấy số lượng API làm thước đo tiến độ hoàn thành:** ITG2 không cần nhân bản 1-1 hàng trăm endpoint giống `1002`, mà cần đảm bảo **đủ quy tắc nghiệp vụ, khóa tham chiếu, ghi sổ, phân quyền và khớp số liệu** cho từng luồng.',
        '- **Phần chưa đo được từ `1002`:** các endpoint **ghi nghiệp vụ** (`Save`, `Update`, `Delete`, `Approve`, `Unapprove`, `Cancel`, `Import`, `Print`, `Lookup` động khi gõ phím trong form). Không thực hiện các thao tác này trên `1002` để bảo vệ dữ liệu gốc.',
        '',
        '## 5. Lệnh tái tạo',
        '',
        '```bash',
        'python3 scripts/build1002Mapping.py',
        '```',
    ]
    OUT_MD.write_text('\n'.join(md) + '\n', encoding='utf-8')
    print(f'DONE: screens={len(all_screens)} withBiz={scr_with_biz} totalEps={len(endpoints)} bizEps={len(biz_eps)} commonEps={len(common_eps)}')
    print('Services:', dict(sorted(svc_counts.items(), key=lambda x: (-x[1], x[0]))))

if __name__ == '__main__':
    main()
