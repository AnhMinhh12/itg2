"""Generate evidence-based API & business gap matrix (Excel + Markdown) from existing ITG2 artifacts.
Does NOT fabricate or guess 1002 backend endpoint counts.
"""
import json
from collections import Counter
from pathlib import Path
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment

ROOT = Path('/home/admin/itg2')
EVIDENCE_XLSX = ROOT / 'docs/evidence/20261225/ITG2_HTTP.xlsx'
EVIDENCE_JSON = ROOT / 'docs/evidence/20261225/ITG2_HTTP.json'
OUT_XLSX = ROOT / 'docs/evidence/20261225/ITG2_API_GAP_MATRIX.xlsx'
OUT_MD = ROOT / 'API_GAP_MATRIX_20261225.md'

STATUS_LABELS = [
    '1. Đã khôi phục và kiểm thử nghiệp vụ',
    '2. Đã triển khai nhưng chưa đối chiếu số liệu',
    '3. Đã có API nhưng thiếu nghiệp vụ',
    '4. Chỉ có giao diện',
    '5. Chưa triển khai',
    '6. Chưa đủ bằng chứng xác định',
    '7. Phụ thuộc hệ thống bên ngoài',
]

STATUS_COLORS = {
    '1. Đã khôi phục và kiểm thử nghiệp vụ': 'D9EAD3',
    '2. Đã triển khai nhưng chưa đối chiếu số liệu': 'CFE2F3',
    '3. Đã có API nhưng thiếu nghiệp vụ': 'FFF2CC',
    '4. Chỉ có giao diện': 'FCE5CD',
    '5. Chưa triển khai': 'F4CCCC',
    '6. Chưa đủ bằng chứng xác định': 'EFEFEF',
    '7. Phụ thuộc hệ thống bên ngoài': 'EAD1DC',
}

def infer_module(app, route):
    parts = [p for p in str(route or '').split('/') if p]
    if not parts:
        return app
    p0 = parts[0].upper()
    if app == 'ERP':
        mapping = {
            'SO': 'Bán hàng (SO)',
            'PO': 'Mua hàng (PO)',
            'IN': 'Kho vận (IN)',
            'HANDY': 'Đóng gói / QR (Handy)',
            'MF': 'Sản xuất / BOM (MF)',
            'DOCUMENT': 'Tài liệu',
        }
        return mapping.get(p0, p0)
    if app == 'MES':
        p1 = parts[1].upper() if len(parts) > 1 else ''
        mapping = {
            'QC': 'Chất lượng (QC)',
            'MF': 'Điều hành SX (MF)',
            'VOUCHERS': 'Kỹ thuật / Vận hành',
            'REPORT': 'Báo cáo MES',
            'LISTS': 'Danh mục MES',
            'PRODUCTION': 'Điều hành SX (Lab/Internal)',
        }
        return mapping.get(p1, p1 or 'MES')
    return p0

def classify_screen(row):
    app, name, route, kind, lab_res, clicked, actual_http, exp_api, exp_branch, target, tables, orig_route, orig_title, orig_http = row
    route = str(route or '')
    exp_branch = str(exp_branch or '')
    actual_http = str(actual_http or '')
    tables = str(tables or '')
    lab_res = str(lab_res or '')

    if 'dblink' in exp_branch.lower() or route in ('/Handy/PrintQRCode/BCNXTheoSerial', '/MES/Report/MESBCSoShotBatThuong'):
        return (
            '7. Phụ thuộc hệ thống bên ngoài',
            'Cần thay lib.dblink bằng bảng/dịch vụ nội bộ',
            'Hàm PL/pgSQL gọi lib.dblink ra server nguồn; lab báo SQLSTATE 3F000.',
        )
    if route == '/Document':
        return (
            '4. Chỉ có giao diện',
            'Lưu tạm trong IndexedDB trình duyệt',
            'Chưa có backend lưu trữ tài liệu ERP.',
        )
    if route in ('/IN/PXA', '/IN/PND', '/SO/HDA'):
        return (
            '3. Đã có API nhưng thiếu nghiệp vụ',
            'Lab có ghi sổ; runtime 4173 chưa bật ghi sổ',
            'Đã kiểm thử post_pxa/post_pnd/post_hda trong lab (chốt ITG_VOUCHER_LAB=1). Còn thiếu lô/serial/vị trí, HDA không sinh ct00, chưa có kiểm soát duyệt nhiều cấp và tham chiếu sau duyệt.',
        )
    if route in ('/SO/SO1', '/MES/MF/PD1'):
        return (
            '3. Đã có API nhưng thiếu nghiệp vụ',
            'Đã thử lưu/duyệt cơ bản trong lab + truy xuất',
            'Đã có API voucher và GET /api/mes/trace. Thiếu duyệt nhiều cấp, khóa tham chiếu khi sửa/xóa và tự động sinh PD1 từ nhu cầu SO1.',
        )
    if route in ('/Handy/PrintQRCode/Materials', '/Handy/PrintQRCode/Products', '/Handy/PrintQRCode/Productss',
                 '/Handy/PrintQRCode/SplitCarton', '/Handy/PrintQRCode/MergeCartons', '/Handy/PrintQRCode/Pallets'):
        return (
            '1. Đã khôi phục và kiểm thử nghiệp vụ',
            'Đã cấp quyền đóng gói & kiểm thử 4173',
            'Đã kiểm thử PostgreSQL thật (PACKAGING.md). Cần đối chiếu thêm mẫu in vật lý và quy ước mã tem gốc 1002.',
        )
    if route == '/Handy/PrintQRCode/CartonInfo':
        return (
            '2. Đã triển khai nhưng chưa đối chiếu số liệu',
            'GET /api/carton đọc lịch sử 1 cấp',
            'Đã tra cứu được pallet/tách/gộp thử trên 4173; chưa xác nhận toàn bộ quy tắc phân loại lịch sử 1002.',
        )
    if route == '/SO/Report/SOBKImportGia':
        return (
            '1. Đã khôi phục và kiểm thử nghiệp vụ',
            'Giá khách hàng loại 3 (BGC)',
            'GET/POST /api/import/prices đã kiểm thử rollback & UI validate CSV/XLSX (1002 từng trả 404). Chưa hỗ trợ giá chung/nhóm.',
        )
    if route == '/IN/List/INTonKhoTucThoi':
        return (
            '2. Đã triển khai nhưng chưa đối chiếu số liệu',
            'Tính thử chỉ đọc, không ghi cdvt13',
            'GET /api/production/stock-report khớp SELECT gốc cho MOLD01/KHO-IN/KHO-GCN (chênh 4 dòng chưa rõ nguyên nhân nghiệp vụ).',
        )
    if route in ('/MES/QC/OQC', '/IN/Report/BCCanhBaoHSD') or 'OQC' in str(name):
        return (
            '2. Đã triển khai nhưng chưa đối chiếu số liệu',
            'Đã có POST /api/quality (oqc/expiry)',
            'OQC kiểm tra status_qc=1 → 3/5 trong lab & UI; chưa khóa đơn vị. Gia hạn HSD cần đảm bảo audit dmloupdatehsd cùng giao dịch.',
        )
    if route in ('/IN/Report/InSO1', '/IN/Report/InBCTonKho'):
        return (
            '2. Đã triển khai nhưng chưa đối chiếu số liệu',
            'Lab thiếu bảng cấu hình (start_date/sys_listoptions)',
            f'Trên erp_full ngày 24/12 đã đạt HTTP 200; trong lab T166218114 lỗi HTTP 422 do runVoucherLab.sh chưa copy đủ bảng phụ trợ.',
        )
    if route == '/MES/Production':
        return (
            '3. Đã có API nhưng thiếu nghiệp vụ',
            'Truy xuất & xem mes_oi_confirm',
            'Có GET /api/production & GET /api/mes/trace. 9 lời gọi ghi/MRP/OEE cũ vẫn thuộc SQLite server.js, chưa chuyển PostgreSQL.',
        )
    if route == '/IN/MesInventory':
        return (
            '2. Đã triển khai nhưng chưa đối chiếu số liệu',
            'Đọc cdvt13 chỉ đọc',
            'Khớp 698.912 dòng cdvt13 trên 4173; chưa có truy xuất giao dịch ct70bsp theo từng lệnh.',
        )
    if route == '/IN/Report/INBCTrangThaiKho':
        return (
            '2. Đã triển khai nhưng chưa đối chiếu số liệu',
            'Màn thẻ vị trí kho',
            'Dùng /api/warehouse/balances & catalog từ cdvt13; chưa đối chiếu số liệu vật lý 1002.',
        )
    if kind == 'voucher':
        return (
            '3. Đã có API nhưng thiếu nghiệp vụ',
            'CRUD + đổi trạng thái chưa ghi sổ',
            'Dùng GET/POST /api/voucher & /api/voucher/approve. Chưa nối post_*, chưa duyệt nhiều cấp, chưa bảo toàn khóa dòng khi sửa.',
        )
    if kind == 'report':
        if '422' in lab_res:
            return (
                '6. Chưa đủ bằng chứng xác định',
                'Lỗi HTTP 422 trong lab',
                'Cần kiểm tra lại với dữ liệu và bảng phụ trợ đầy đủ.',
            )
        if '200' in actual_http and 'reports/documents' in actual_http:
            return (
                '2. Đã triển khai nhưng chưa đối chiếu số liệu',
                'POST /api/reports/documents HTTP 200 trong lab',
                'Cần đối chiếu từng dòng/tổng/bộ lọc/xuất file với 1002 trên dữ liệu thật.',
            )
        return (
            '6. Chưa đủ bằng chứng xác định',
            'Chưa kích hoạt POST /api/reports/documents khi mở',
            'Cần kiểm tra lại thao tác UI và điều kiện lọc.',
        )
    if kind == 'list':
        if 'GET /api/page' in actual_http or 'GET /api/data' in actual_http:
            return (
                '2. Đã triển khai nhưng chưa đối chiếu số liệu',
                'CRUD cơ bản qua /api/page và /api/data/:table',
                'Chưa có kiểm tra quy tắc nghiệp vụ riêng từng danh mục hoặc phân quyền theo user/đơn vị.',
            )
        return (
            '6. Chưa đủ bằng chứng xác định',
            'Chỉ xác thực khi mở màn hình',
            'Cần kiểm tra tương tác thêm trên UI.',
        )
    return (
        '6. Chưa đủ bằng chứng xác định',
        'Cần log thao tác 1002 và kiểm thử sâu',
        'Chưa đủ bằng chứng để xếp vào nhóm đã hoàn thành.',
    )

def main():
    wb_in = openpyxl.load_workbook(EVIDENCE_XLSX, read_only=True, data_only=True)
    data_in = json.loads(EVIDENCE_JSON.read_text(encoding='utf-8'))

    screens_rows = list(wb_in['Màn hình'].iter_rows(min_row=2, values_only=True))
    http_rows = list(wb_in['HTTP ITG2'].iter_rows(min_row=2, values_only=True))
    voucher_rows = list(wb_in['Chứng từ'].iter_rows(min_row=2, values_only=True))
    codes = data_in.get('codes', {})

    wb = openpyxl.Workbook()
    ws_sum = wb.active
    ws_sum.title = 'Tổng quan'

    # Sheet 2: 200 screens
    ws_scr = wb.create_sheet('200 màn hình')
    scr_headers = [
        'Phân hệ', 'Module', 'Tên màn hình', 'Route ITG2', 'Loại',
        'HTTP lab thực tế', 'API ITG2 dự kiến', 'Hàm/Màn đích', 'Bảng PG liên quan',
        'Trạng thái phân loại', 'Ghi chú đối chiếu', 'Hành động tiếp theo',
        'Tiêu đề 1002 (24/12)', 'HTTP gốc 1002', 'Log HTTP 1002'
    ]
    ws_scr.append(scr_headers)

    status_counts = Counter()
    app_status_counts = Counter()

    for r in screens_rows:
        app, name, route, kind, lab_res, clicked, actual_http, exp_api, exp_branch, target, tables, orig_route, orig_title, orig_http = r
        module = infer_module(app, route)
        status, note, next_act = classify_screen(r)
        if route in codes:
            note = f"{note} (SQLSTATE {codes[route]})"
        status_counts[status] += 1
        app_status_counts[(app, status)] += 1
        row_out = [
            app, module, name, route, kind,
            actual_http or '—', exp_api or '—', target or '—', tables or '—',
            status, note, next_act,
            orig_title or '—', orig_http or '—', 'Chưa thu log'
        ]
        ws_scr.append(row_out)
        fill = PatternFill('solid', fgColor=STATUS_COLORS[status])
        ws_scr.cell(ws_scr.max_row, 10).fill = fill

    # Sheet 3: 42 ITG2 API registrations
    ws_api = wb.create_sheet('42 API ITG2')
    ws_api.append([
        'Phương thức và đường dẫn', 'Chế độ đăng ký', 'Màn UI đã gọi (lab)', 'Lượt từ UI', 'Lượt từ test',
        'Nguồn backend', 'Client tĩnh', 'Trạng thái phân loại', 'Ghi chú nghiệp vụ / giới hạn'
    ])
    for r in http_rows:
        ep, mode, scr_cnt, ui_cnt, test_cnt, src, cli = r
        if mode == 'Chặn 403':
            st = '3. Đã có API nhưng thiếu nghiệp vụ'
            note = 'Chặn chủ động để không gọi tùy ý hàm PostgreSQL.'
        elif mode == 'Chỉ lab':
            st = '1. Đã khôi phục và kiểm thử nghiệp vụ'
            note = 'POST /api/mes/demand gọi mfkhsx_po_fc() chỉ trong lab đơn vị 001; chặn HDA nháp/hủy bằng 409.'
        elif ep in ('POST /api/qr/generate', 'POST /api/carton/split', 'POST /api/carton/merge', 'POST /api/pallet/pack',
                    'GET /api/import/prices', 'POST /api/import/prices'):
            st = '1. Đã khôi phục và kiểm thử nghiệp vụ'
            note = 'Đã kiểm thử PostgreSQL thật (xem PACKAGING.md / PRICE_IMPORT_MES.md).'
        elif ep in ('POST /api/voucher', 'POST /api/voucher/approve'):
            st = '3. Đã có API nhưng thiếu nghiệp vụ'
            note = 'Ghi sổ PXA/PND/HDA chỉ bật trong lab; runtime 4173 chưa bật. Thiếu duyệt nhiều cấp, bảo toàn dòng, lô/serial/vị trí.'
        elif ep in ('POST /api/data/:table', 'PUT /api/data/:table/:rowid', 'DELETE /api/data/:table',
                    'POST /api/local/batch', 'POST /api/import/grid'):
            st = '3. Đã có API nhưng thiếu nghiệp vụ'
            note = 'Chặn bảng thử trong lab; ngoài lab chưa kiểm soát ràng buộc tham chiếu/nghiệp vụ từng bảng.'
        elif ep == 'GET /api/production':
            st = '3. Đã có API nhưng thiếu nghiệp vụ'
            note = 'Chỉ đọc mes_oi_confirm; 9 API ghi/MRP/OEE cũ vẫn nằm ở SQLite server.js.'
        elif ep in ('POST /api/reports/documents', 'GET /api/production/stock-report', 'GET /api/mes/trace',
                    'GET /api/carton', 'GET /api/quality', 'POST /api/quality',
                    'GET /api/warehouse/items', 'GET /api/warehouse/balances', 'GET /api/warehouse/catalog',
                    'GET /api/machines/latest', 'GET /api/reports/bom-components', 'GET /api/page', 'GET /api/meta/page',
                    'GET /api/data/:table', 'GET /api/voucher', 'GET /api/dashboards/summary', 'GET /api/dashboards/charts'):
            st = '2. Đã triển khai nhưng chưa đối chiếu số liệu'
            note = 'Đã hoạt động trên PostgreSQL; cần đối chiếu đầy đủ số liệu/bộ lọc với 1002.'
        else:
            st = '2. Đã triển khai nhưng chưa đối chiếu số liệu'
            note = 'API hạ tầng/xác thực/audit cục bộ itg2_app.'
        ws_api.append([ep, mode, scr_cnt, ui_cnt, test_cnt, src, cli, st, note])
        ws_api.cell(ws_api.max_row, 8).fill = PatternFill('solid', fgColor=STATUS_COLORS[st])

    # Sheet 4: 29 Vouchers
    ws_v = wb.create_sheet('29 chứng từ')
    ws_v.append([
        'Route', 'Tên chứng từ', 'Đầu phiếu', 'Chi tiết', 'Trigger', 'Hàm post ứng viên',
        'Trạng thái cấu hình', 'Kết quả API lab', 'Trạng thái phân loại', 'Ghi chú'
    ])
    for r in voucher_rows:
        route, name, hdr, dtl, trg, fn, sts, lab = r
        if route in ('/IN/PXA', '/IN/PND', '/SO/HDA'):
            st = '3. Đã có API nhưng thiếu nghiệp vụ'
            note = 'Đã gọi post_* trong lab (không lô/serial/vị trí). HDA chưa rõ nhánh ct00. Runtime 4173 chưa bật ghi sổ.'
        elif route in ('/SO/SO1', '/MES/MF/PD1'):
            st = '3. Đã có API nhưng thiếu nghiệp vụ'
            note = 'Đã kiểm thử lưu/duyệt cơ bản + truy xuất. Thiếu duyệt nhiều cấp và liên kết tự động SO1 → MRP → PD1.'
        elif fn and fn not in ('—', 'MoldSetupWorkspace'):
            st = '3. Đã có API nhưng thiếu nghiệp vụ'
            note = f'Có ứng viên {fn} trong DB nhưng chưa nối vào API duyệt.'
        else:
            st = '6. Chưa đủ bằng chứng xác định'
            note = 'Chưa kiểm thử ghi sổ hoặc luồng nghiệp vụ chuyên biệt.'
        ws_v.append([route, name, hdr, dtl, trg, fn, sts, lab, st, note])
        ws_v.cell(ws_v.max_row, 9).fill = PatternFill('solid', fgColor=STATUS_COLORS[st])

    # Sheet 1: Summary
    ws_sum.append(['Hạng mục', 'Giá trị', 'Ghi chú'])
    ws_sum.append(['Ngày lập báo cáo', '2026-12-25', 'Đối chiếu dựa trên bằng chứng thực tế trong workspace'])
    ws_sum.append(['Lượt lab tham chiếu', data_in.get('run'), 'docs/evidence/20261225/ITG2_HTTP.json'])
    ws_sum.append(['Tổng màn hình kiểm kê', len(screens_rows), '122 ERP + 78 MES'])
    ws_sum.append(['Tổng đăng ký API snapshot.js', len(http_rows), 'Bao gồm 1 route chỉ lab và 1 route chặn 403'])
    ws_sum.append(['Tổng chứng từ kiểm kê', len(voucher_rows), 'VOUCHER_INVENTORY.md'])
    ws_sum.append(['Tổng API backend hệ thống gốc 1002', 'CHƯA XÁC ĐỊNH', 'Chưa có log HTTP/HAR từ Edge 1002 (cổng 19333 chưa mở, 19225 trả 404). Không dùng ước lượng 315–670.'])
    ws_sum.append(['', '', ''])
    ws_sum.append(['Phân loại 200 màn hình', 'Số lượng', 'Tỷ lệ'])
    for label in STATUS_LABELS:
        cnt = status_counts[label]
        ws_sum.append([label, cnt, f'{cnt / len(screens_rows) * 100:.1f}%'])
        ws_sum.cell(ws_sum.max_row, 1).fill = PatternFill('solid', fgColor=STATUS_COLORS[label])

    ws_sum.append(['', '', ''])
    ws_sum.append(['Phân loại theo App', 'ERP', 'MES'])
    for label in STATUS_LABELS:
        ws_sum.append([label, app_status_counts[('ERP', label)], app_status_counts[('MES', label)]])

    # Styling & AutoFilter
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
                if len(val) > max_len:
                    max_len = len(val)
            ws.column_dimensions[col[0].column_letter].width = min(max(12, max_len + 2), 48)

    wb.save(OUT_XLSX)

    # Generate Markdown report
    lines = [
        '# Ma trận đối chiếu API & khoảng trống backend ITG2 · 25/12/2026',
        '',
        '> **Nguyên tắc bằng chứng:** Hiện **chưa có log HTTP từ hệ thống gốc `10.0.6.2:1002`** trong phiên này (`127.0.0.1:19333` chưa mở, `127.0.0.1:19225` trả HTTP `404`). Do đó **chưa xác định tổng số API thực tế của backend 1002** và **không sử dụng** con số ước lượng `315–670` làm kết luận.',
        '',
        'Tệp Excel có bộ lọc theo phân hệ, module và trạng thái: [ITG2_API_GAP_MATRIX.xlsx](docs/evidence/20261225/ITG2_API_GAP_MATRIX.xlsx).',
        '',
        '## 1. Tổng hợp phân loại 200 màn hình ITG2',
        '',
        '| Trạng thái | ERP | MES | Tổng | Tỷ lệ |',
        '| --- | ---: | ---: | ---: | ---: |',
    ]
    for label in STATUS_LABELS:
        erp_c = app_status_counts[('ERP', label)]
        mes_c = app_status_counts[('MES', label)]
        tot = erp_c + mes_c
        lines.append(f'| {label} | {erp_c} | {mes_c} | {tot} | {tot/len(screens_rows)*100:.1f}% |')

    lines += [
        '',
        '## 2. Phát hiện mới về 4 báo cáo HTTP 422 trong lab `T166218114`',
        '',
        'Kiểm tra trực tiếp định nghĩa hàm trên `itg2-full-db` (chỉ đọc) và `scripts/runVoucherLab.sh`:',
        '',
        '| Báo cáo | SQLSTATE (lab) | Nguyên nhân xác minh |',
        '| --- | --- | --- |',
        '| `/IN/Report/InBCTonKho` | `42601` | Hàm `public.inbctonkho` gọi `sys_getstartdate(dto)` (bảng `start_date`) và đọc `sys_listoptions`. `scripts/runVoucherLab.sh` **không copy `sys_listoptions` và `start_date`** vào database lab (trong khi `erp_full` có 851 dòng `sys_listoptions` và 1 dòng `start_date`, đã đạt HTTP 200 ngày 24/12). |',
        '| `/IN/Report/InSO1` | `42703` | Lỗi trong lab cần tái kiểm sau khi bổ sung `start_date`/`sys_listoptions` và đối chiếu tham số mặc định; trên `erp_full` ngày 24/12 đã pass HTTP 200 sau khi vá `editem` và `ins_where`. |',
        '| `/Handy/PrintQRCode/BCNXTheoSerial` | `3F000` | Hàm `bcnxtserialcarton` phụ thuộc schema `lib` (`lib.dblink`) ra server nguồn ngoài. |',
        '| `/MES/Report/MESBCSoShotBatThuong` | `3F000` | Hàm `bcsoshotbatthuong` phụ thuộc schema `lib` (`lib.dblink`) ra server nguồn ngoài. |',
        '',
        '## 3. Rà soát mã nguồn backend hiện tại (`backend/src/`)',
        '',
        '| File | Vai trò | Khoảng trống / rủi ro đã phát hiện |',
        '| --- | --- | --- |',
        '| `pgVoucherPosting.js` | Ghi sổ thử PXA, PND, HDA | Chỉ chạy khi `ITG_VOUCHER_LAB=1` và `itg2.lab=itg2_voucher_lab`. Chặn vật tư lô/serial/vị trí/ĐVT quy đổi. `post_hda` chủ động tắt `_post_ledger_yn := false` trước khi ghi `ct00`. |',
        '| `pgWrite.js` | CRUD, batch, voucher, duyệt, QC | Ngoài lab chưa gọi `post_*` và chưa chặn sửa/xóa sau duyệt. Khi sửa chứng từ, `savePgVoucher` **xóa toàn bộ `ct*` rồi insert lại và đánh số lại `ln`/`stt_rec0`**, làm rủi ro mất khóa tham chiếu. `applyPgQualityAction` (gia hạn HSD) đang nuốt lỗi (`try/catch`) khi insert `dmloupdatehsd`. |',
        '| `pgDemandLab.js` | Tính nhu cầu `mfkhsx_po_fc()` | Chỉ lab đơn vị `001`. Chặn bằng `409` nếu còn HDA nháp/hủy liên kết SO1. Chưa đồng bộ `table_stats`. |',
        '| `pgMesTrace.js` | Truy xuất SO1 → TO2, PD1 → PND, lịch máy | Đã hoàn thiện chỉ đọc; chưa có khóa nối trực tiếp SO1 → PD1 cho dữ liệu lịch sử. |',
        '| `pgInstantStock.js` | Tính thử tồn kho tức thời | Chỉ đọc, chưa ghi lại `cdvt13`; 4 dòng chênh lệch trên `KHO-IN`/`KHO-GCN` chưa xác định nguyên nhân nghiệp vụ. |',
        '| `pgPackaging.js` | Sinh tem, tách/gộp thùng, đóng pallet | Đã chạy PostgreSQL thật trên 4173; chưa nghiệm thu máy in vật lý và quy ước mã tem 1002. |',
        '| `pgPrices.js` | Import giá bán khách hàng loại 3 | Đã có khóa dòng `dmbanggia` và kiểm tra trùng khoảng ngày; chưa hỗ trợ giá chung/nhóm hoặc sửa/xóa giá. |',
        '| `pgLocal.js` | Thực thi báo cáo PL/pgSQL | Có 15 alias hàm, chưa bao phủ hết các route lỗi/timeout; `InSO1`/`InBCTonKho` cần đủ bảng cấu hình. |',
        '| `server.js` / `localDb.js` | Nhánh SQLite cũ | 9 lời gọi `/api/production/*` còn nằm ở đây, chưa chuyển sang PostgreSQL. |',
        '',
        '## 4. Hạng mục backend còn thiếu (ưu tiên triển khai tiếp)',
        '',
        '1. **Thu log HTTP gốc 1002** (khi SSH reverse tunnel `19333` sẵn sàng) để hoàn thiện ánh xạ endpoint gốc ↔ ITG2.',
        '2. **Sửa `scripts/runVoucherLab.sh`** bổ sung `start_date` và `sys_listoptions` (chỉ đọc schema/config) để lab phản ánh đúng lỗi thật của `InSO1` / `InBCTonKho`.',
        '3. **Hoàn thiện vòng đời chứng từ trong lab:** bảo toàn khóa dòng `ln`/`stt_rec0` khi sửa chi tiết nháp, kiểm soát sửa/xóa khi đã có chứng từ tham chiếu, duyệt nhiều cấp (`SQ1`, `PR0`, `PO1`), hủy sau phát sinh chứng từ sau, đổi kho, lô/serial/vị trí, ngoại tệ/thuế.',
        '4. **Xác minh nghiệp vụ kế toán HDA** (vì sao `post_hda` tắt `_post_ledger_yn` từ 10/2024) và **nghiệp vụ liên kết SO1–HDA khi hủy** (ảnh hưởng `mfkhsx_po_fc()`).',
        '5. **Sửa lỗi nuốt exception trong `applyPgQualityAction` (`expiry`)** để đảm bảo `dmlo` và `dmloupdatehsd` nguyên tử, bổ sung kiểm tra đơn vị cho `oqc`.',
        '6. **BOM/MRP & điều hành MES:** thay dần dữ liệu dựng sẵn bằng luồng thật SO1 → nhu cầu → kế hoạch → PD1 → lịch máy → xuất NVL → xác nhận sản lượng → QC → nhập TP → HDA.',
        '7. **Thay thế `lib.dblink`** cho `BCNXTheoSerial` và `MESBCSoShotBatThuong`.',
        '8. **Phân quyền theo người dùng & đơn vị** thay cho giới hạn duy nhất `IT.ERP` (`ADMIN`).',
        '',
        '## 5. Lệnh tái tạo',
        '',
        '```bash',
        'python3 scripts/buildGapMatrix.py',
        '```',
    ]
    OUT_MD.write_text('\n'.join(lines) + '\n', encoding='utf-8')
    print(f'Wrote {OUT_XLSX} and {OUT_MD}')
    for k in STATUS_LABELS:
        print(f'  {k}: {status_counts[k]}')

if __name__ == '__main__':
    main()
