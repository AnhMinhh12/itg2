#!/usr/bin/env python3
"""
Xây dựng và cập nhật Ma trận kiểm toán toàn bộ 200 màn hình ERP/MES ITG2.
Tạo/cập nhật:
  - docs/evidence/20261226/audit_state_200.json
  - MA_TRAN_200_MAN_HINH.xlsx
  - KIEM_TOAN_TOAN_BO_ITG2.md
  - DANH_SACH_LOI_VA_THIEU_SOT.md
  - TIEN_DO_KHOI_PHUC_ITG2.md
"""

import json
import os
from datetime import datetime
from pathlib import Path
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

ROOT = Path("/home/admin/itg2")
STATE_PATH = ROOT / "docs/evidence/20261226/audit_state_200.json"
OLD_MATRIX = ROOT / "docs/evidence/20261225/ITG2_API_GAP_MATRIX.xlsx"
API_MAP_1002 = ROOT / "docs/evidence/20261225/1002_API_MAP.json"
SNAP_26 = ROOT / "docs/evidence/20261226/20261226T123036275335Z/snapshot.xlsx"

COLUMNS = [
    "STT",
    "Phân hệ",
    "Module",
    "Tên màn hình",
    "Route",
    "Loại",
    "Trạng thái trên 1002",
    "Trạng thái trên ITG2",
    "Kết quả đối chiếu giao diện",
    "Kết quả đối chiếu cột",
    "Kết quả đối chiếu bộ lọc",
    "Kết quả đối chiếu biểu mẫu",
    "Chức năng đã hoạt động",
    "Chức năng còn thiếu",
    "API gốc",
    "API ITG2",
    "Function DB",
    "Bảng DB",
    "Kết quả đối chiếu dữ liệu",
    "Phạm vi snapshot",
    "Mức độ nghiêm trọng",
    "Nguyên nhân",
    "File source cần sửa",
    "Trạng thái sửa",
    "Kết quả kiểm thử lại",
    "Đường dẫn bằng chứng",
    "Ngày kiểm tra",
    # 6 mốc tách biệt theo yêu cầu mục 13
    "Mốc: Đã mở",
    "Mốc: Kiểm tra UI",
    "Mốc: Kiểm tra chức năng",
    "Mốc: Kiểm tra nghiệp vụ",
    "Mốc: Kiểm tra dữ liệu",
    "Mốc: Nghiệm thu hoàn chỉnh",
]

POSTED_VOUCHERS = {
    "/IN/PND", "/IN/PXA", "/SO/HDA", "/SO/DX2", "/SO/HDF",
    "/PO/PR1", "/PO/PXC", "/IN/PXB", "/PO/YCN",
    "/SO/SQ1", "/SO/SO1", "/SO/TO2", "/PO/BG0", "/PO/PO1",
    "/MES/QC/IQC", "/MES/QC/PQC",
}

def load_1002_api_map():
    with open(API_MAP_1002, encoding="utf-8") as f:
        data = json.load(f)
    by_route = {}
    for s in data.get("screens", []):
        r = s.get("route")
        calls = s.get("calls") or []
        biz = []
        for c in calls:
            p = c.get("path", "")
            m = c.get("method", "GET")
            if any(k in p for k in ("SOAPI", "POAPI", "INAPI", "MFAPI", "MESAPI", "QCAPI", "HandyAPI", "VSAPI", "/CONFIG/")):
                biz.append(f"{m} {p}")
        by_route[r] = {
            "sourceRoute": s.get("sourceRoute") or r,
            "error": s.get("error"),
            "bizCalls": sorted(set(biz)),
            "allCallsCount": len(calls),
        }
    return by_route

def load_snapshot_26():
    if not SNAP_26.exists():
        return {}
    wb = openpyxl.load_workbook(SNAP_26, data_only=True)
    ws = wb.active
    headers = [ws.cell(1, c).value for c in range(1, ws.max_column + 1)]
    out = {}
    for r in range(2, ws.max_row + 1):
        row = {headers[c - 1]: ws.cell(r, c).value for c in range(1, ws.max_column + 1)}
        route = row.get("Route")
        if route:
            out[route] = row
    return out

def init_state_from_sources():
    wb = openpyxl.load_workbook(OLD_MATRIX, data_only=True)
    ws = wb["200 màn hình"]
    headers = [ws.cell(1, c).value for c in range(1, ws.max_column + 1)]
    api1002 = load_1002_api_map()
    snap26 = load_snapshot_26()

    screens = []
    for idx, r in enumerate(range(2, ws.max_row + 1), start=1):
        row = {headers[c - 1]: ws.cell(r, c).value for c in range(1, ws.max_column + 1)}
        route = row["Route ITG2"]
        app = row["Phân hệ"]
        module = row["Module"]
        name = row["Tên màn hình"]
        kind = row["Loại"]
        api_itg2 = row["API ITG2 dự kiến"] or ""
        fn_db = row["Hàm/Màn đích"] or ""
        tables_db = row["Bảng PG liên quan"] or ""
        a1002 = api1002.get(route, {})
        biz_calls = a1002.get("bizCalls", [])
        api_orig = "\n".join(biz_calls[:5]) if biz_calls else "Chưa quan sát khi mở mặc định"
        st_1002 = "Đã mở khảo sát" + (f" ({len(biz_calls)} API)" if biz_calls else " (chưa thấy API nghiệp vụ)")

        # Mặc định trung thực theo trạng thái thực tế ngày 26/12/2026
        status = "UNVERIFIED"
        ui_cmp = "UNVERIFIED"
        col_cmp = "UNVERIFIED"
        filter_cmp = "UNVERIFIED"
        form_cmp = "UNVERIFIED" if kind in ("voucher", "list", "process", "qr") else "N/A"
        data_cmp = "UNVERIFIED"
        snap_scope = "Chưa đối chiếu (snapshot 2026-12-23T08:02:37Z)"
        severity = "Medium"
        cause = ""
        files_to_fix = ""
        fix_status = "Chưa kiểm toán sâu"
        retest = "Chưa kiểm thử lại"
        evidence = "docs/evidence/20261225/1002_API_MAP.json"
        func_ok = "Mở được màn hình"
        func_missing = "Chưa kiểm toán chi tiết UI/nút bấm/nghiệp vụ"
        m_open = "Có"
        m_ui = "Chưa"
        m_func = "Chưa"
        m_biz = "Chưa"
        m_data = "Chưa"
        m_accept = "Chưa"

        # 25 báo cáo đã đối chiếu ngày 26/12
        if route in snap26:
            s26 = snap26[route]
            kl = str(s26.get("Kết luận") or "")
            note = str(s26.get("Ghi chú") or "")
            t1002 = s26.get("Total 1002")
            titg2 = s26.get("Total ITG2")
            evidence = "docs/evidence/20261226/20261226T123036275335Z/snapshot.xlsx"
            if "Khớp số dòng và tổng" in kl or "khớp số dòng và tổng" in kl.lower():
                status = "PARTIAL"
                data_cmp = f"PASS (1002={t1002}, ITG2={titg2}, khớp tổng)"
                snap_scope = "Trong mốc snapshot 23/12/2026"
                m_data = "Có"
                func_ok = "Xem báo cáo, khớp số dòng & tổng (01–20/12/2026)"
                func_missing = "Chưa đối chiếu chi tiết cột/bộ lọc/export Excel/in ấn"
            elif "Chỉ khớp số dòng" in kl or "khớp số dòng" in kl.lower():
                status = "PARTIAL"
                data_cmp = f"PARTIAL (khớp {titg2} dòng, chưa khớp/chưa chốt chỉ tiêu tổng)"
                snap_scope = "Trong mốc snapshot 23/12/2026"
                func_missing = f"Cần đối chiếu chi tiêu từng dòng/tổng; {note}"
            elif "vượt mốc" in kl.lower() or "loại" in kl.lower():
                status = "OUT_OF_SNAPSHOT"
                data_cmp = f"OUT_OF_SNAPSHOT ({note})"
                snap_scope = "Vượt mốc snapshot 23/12/2026 (bộ lọc phụ/năm)"
            elif "chưa có" in kl.lower() or "thiếu đối chứng" in kl.lower():
                status = "BLOCKED" if route in ("/IN/Report/InBKNhapXuatDC", "/MES/Report/MfBCNVL") else "EXTERNAL"
                data_cmp = f"{status} ({note})"
                snap_scope = "Chưa có số đối chứng từ 1002"
                cause = note
            else:
                status = "UNVERIFIED"
                data_cmp = f"UNVERIFIED (1002={t1002}, ITG2={titg2}; {note})"
                snap_scope = "Chưa xác định thời điểm sửa sau snapshot"
                cause = note

        # Chứng từ
        if kind == "voucher":
            if route in POSTED_VOUCHERS:
                status = "PARTIAL"
                func_ok = "CRUD + ghi sổ lab (post_*) + in A4/PDF (chưa đối chiếu mẫu gốc)"
                func_missing = "Ghi sổ đang tắt trên 4173 (chốt an toàn); chưa đối chiếu UI/form/kế thừa/in với 1002"
                m_biz = "Lab"
                severity = "High"
            else:
                status = "PARTIAL"
                func_ok = "CRUD + đổi trạng thái cơ bản"
                func_missing = "Chưa xác minh đầy đủ nghiệp vụ ghi sổ/liên kết/UI/form so với 1002"
                severity = "High"

        # /Document đã chuyển sang PG
        if route == "/Document":
            status = "PARTIAL"
            func_ok = "CRUD tài liệu PostgreSQL (itg2_app.documents), thùng rác, giới hạn 5MB"
            func_missing = "Chưa đối chiếu UI, thư mục mặc định và quyền so với 1002"
            api_itg2 = "GET/POST/PUT/DELETE /api/documents"
            tables_db = "itg2_app.documents"
            severity = "Medium"

        # 2 báo cáo dblink cũ
        if route == "/Handy/PrintQRCode/BCNXTheoSerial":
            status = "PARTIAL"
            func_ok = "Thay dblink bằng bcnxtserialcarton_local đọc public.ctlo"
            func_missing = "Chưa đối chiếu UI/bộ lọc/dữ liệu với 1002 (1002 chưa thấy API khi mở mặc định)"
            severity = "High"
        if route == "/MES/Report/MESBCSoShotBatThuong":
            status = "EXTERNAL"
            func_ok = "Thay dblink bằng bcsoshotbatthuong_local đọc iot_data_production"
            func_missing = "Dữ liệu iot_data_production chỉ tới 17/07/2023; 3S tách sang HTMP_3SIOTHUB_DATA; 1002 timeout"
            severity = "High"
            cause = "Phụ thuộc nguồn dữ liệu PLC/IoT ngoài (HTMP_3SIOTHUB_DATA)"

        screens.append({
            "stt": idx,
            "app": app,
            "module": module,
            "name": name,
            "route": route,
            "kind": kind,
            "status_1002": st_1002,
            "status_itg2": status,
            "ui_cmp": ui_cmp,
            "col_cmp": col_cmp,
            "filter_cmp": filter_cmp,
            "form_cmp": form_cmp,
            "func_ok": func_ok,
            "func_missing": func_missing,
            "api_orig": api_orig,
            "api_itg2": api_itg2,
            "fn_db": fn_db,
            "tables_db": tables_db,
            "data_cmp": data_cmp,
            "snap_scope": snap_scope,
            "severity": severity,
            "cause": cause,
            "files_to_fix": files_to_fix,
            "fix_status": fix_status,
            "retest": retest,
            "evidence": evidence,
            "audit_date": "2026-12-26",
            "m_open": m_open,
            "m_ui": m_ui,
            "m_func": m_func,
            "m_biz": m_biz,
            "m_data": m_data,
            "m_accept": m_accept,
            "source_route_1002": a1002.get("sourceRoute", route),
        })
    return {
        "updatedAt": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "snapshotCapturedUtc": "2026-12-23T08:02:37.554Z",
        "batchesCompleted": [],
        "issues": [],
        "screens": screens,
    }

def render_excel(state):
    wb = openpyxl.Workbook()
    ws_sum = wb.active
    ws_sum.title = "Tổng quan"

    screens = state["screens"]
    statuses = ["PASS", "PARTIAL", "FAIL", "MISSING", "UNVERIFIED", "BLOCKED", "EXTERNAL", "OUT_OF_SNAPSHOT"]
    counts = {s: 0 for s in statuses}
    erp_counts = {s: 0 for s in statuses}
    mes_counts = {s: 0 for s in statuses}
    for sc in screens:
        st = sc["status_itg2"]
        counts[st] = counts.get(st, 0) + 1
        if sc["app"] == "ERP":
            erp_counts[st] = erp_counts.get(st, 0) + 1
        else:
            mes_counts[st] = mes_counts.get(st, 0) + 1

    header_fill = PatternFill("solid", fgColor="1F4E78")
    header_font = Font(color="FFFFFF", bold=True)
    thin = Side(style="thin", color="CCCCCC")
    border = Border(left=thin, right=thin, top=thin, bottom=thin)

    ws_sum.append(["BÁO CÁO KIỂM TOÁN TOÀN BỘ 200 MÀN HÌNH ERP/MES ITG2", "", "", ""])
    ws_sum["A1"].font = Font(size=14, bold=True, color="1F4E78")
    ws_sum.append(["Cập nhật lúc", state["updatedAt"], "Mốc snapshot DB", state["snapshotCapturedUtc"]])
    ws_sum.append([])
    ws_sum.append(["Trạng thái", "ERP", "MES", "Tổng"])
    for c in range(1, 5):
        cell = ws_sum.cell(4, c)
        cell.fill = header_fill
        cell.font = header_font
    for st in statuses:
        ws_sum.append([st, erp_counts[st], mes_counts[st], counts[st]])
    ws_sum.append(["TỔNG CỘNG", sum(erp_counts.values()), sum(mes_counts.values()), len(screens)])

    ws_sum.append([])
    ws_sum.append(["Mốc kiểm toán tách biệt", "Đã hoàn thành", "Chưa hoàn thành", "Ghi chú"])
    for c in range(1, 5):
        cell = ws_sum.cell(ws_sum.max_row, c)
        cell.fill = header_fill
        cell.font = header_font

    milestones = [
        ("Đã mở được màn hình", "m_open"),
        ("Đã kiểm tra giao diện", "m_ui"),
        ("Đã kiểm tra chức năng", "m_func"),
        ("Đã kiểm tra nghiệp vụ", "m_biz"),
        ("Đã kiểm tra dữ liệu", "m_data"),
        ("Đã nghiệm thu hoàn chỉnh", "m_accept"),
    ]
    for label, key in milestones:
        done = sum(1 for sc in screens if sc.get(key) == "Có")
        lab_only = sum(1 for sc in screens if sc.get(key) == "Lab")
        note = f"Ngoài ra {lab_only} màn mới đạt ở Lab" if lab_only else ""
        ws_sum.append([label, done, len(screens) - done, note])

    for col_idx, w in enumerate([34, 18, 18, 42], start=1):
        ws_sum.column_dimensions[get_column_letter(col_idx)].width = w

    # Sheet 2: 200 màn hình
    ws = wb.create_sheet("200 màn hình")
    ws.append(COLUMNS)
    for c in range(1, len(COLUMNS) + 1):
        cell = ws.cell(1, c)
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)

    status_fills = {
        "PASS": PatternFill("solid", fgColor="C6EFCE"),
        "PARTIAL": PatternFill("solid", fgColor="FFEB9C"),
        "FAIL": PatternFill("solid", fgColor="FFC7CE"),
        "MISSING": PatternFill("solid", fgColor="F4B084"),
        "UNVERIFIED": PatternFill("solid", fgColor="E7E6E6"),
        "BLOCKED": PatternFill("solid", fgColor="D9E1F2"),
        "EXTERNAL": PatternFill("solid", fgColor="EAD1DC"),
        "OUT_OF_SNAPSHOT": PatternFill("solid", fgColor="DDEBF7"),
    }

    for sc in screens:
        row_vals = [
            sc["stt"], sc["app"], sc["module"], sc["name"], sc["route"], sc["kind"],
            sc["status_1002"], sc["status_itg2"], sc["ui_cmp"], sc["col_cmp"],
            sc["filter_cmp"], sc["form_cmp"], sc["func_ok"], sc["func_missing"],
            sc["api_orig"], sc["api_itg2"], sc["fn_db"], sc["tables_db"],
            sc["data_cmp"], sc["snap_scope"], sc["severity"], sc["cause"],
            sc["files_to_fix"], sc["fix_status"], sc["retest"], sc["evidence"],
            sc["audit_date"], sc["m_open"], sc["m_ui"], sc["m_func"],
            sc["m_biz"], sc["m_data"], sc["m_accept"],
        ]
        ws.append(row_vals)
        r_idx = ws.max_row
        st_cell = ws.cell(r_idx, 8)
        if sc["status_itg2"] in status_fills:
            st_cell.fill = status_fills[sc["status_itg2"]]
        for c in range(1, len(COLUMNS) + 1):
            ws.cell(r_idx, c).alignment = Alignment(vertical="top", wrap_text=True)
            ws.cell(r_idx, c).border = border

    widths = [6, 8, 22, 32, 34, 10, 26, 16, 20, 20, 20, 20, 32, 36, 36, 28, 22, 24, 30, 26, 12, 32, 28, 18, 24, 34, 12, 10, 10, 10, 10, 10, 12]
    for i, w in enumerate(widths, start=1):
        ws.column_dimensions[get_column_letter(i)].width = w
    ws.freeze_panes = "F2"
    ws.auto_filter.ref = f"A1:{get_column_letter(len(COLUMNS))}{ws.max_row}"

    # Sheet 3: Lỗi và thiếu sót
    ws_err = wb.create_sheet("Lỗi và thiếu sót")
    err_cols = ["Mã lỗi", "Mức độ", "Route / Phạm vi", "Mô tả lỗi / thiếu sót", "Nguyên nhân", "File cần sửa", "Trạng thái", "Bằng chứng", "Ngày"]
    ws_err.append(err_cols)
    for c in range(1, len(err_cols) + 1):
        ws_err.cell(1, c).fill = header_fill
        ws_err.cell(1, c).font = header_font
    for iss in state.get("issues", []):
        ws_err.append([
            iss.get("id"), iss.get("severity"), iss.get("scope"), iss.get("desc"),
            iss.get("cause"), iss.get("files"), iss.get("status"), iss.get("evidence"), iss.get("date")
        ])
    for i, w in enumerate([12, 12, 30, 46, 38, 30, 16, 32, 12], start=1):
        ws_err.column_dimensions[get_column_letter(i)].width = w

    wb.save(ROOT / "MA_TRAN_200_MAN_HINH.xlsx")

def render_markdown(state):
    screens = state["screens"]
    statuses = ["PASS", "PARTIAL", "FAIL", "MISSING", "UNVERIFIED", "BLOCKED", "EXTERNAL", "OUT_OF_SNAPSHOT"]
    counts = {s: sum(1 for sc in screens if sc["status_itg2"] == s) for s in statuses}
    erp_c = {s: sum(1 for sc in screens if sc["app"] == "ERP" and sc["status_itg2"] == s) for s in statuses}
    mes_c = {s: sum(1 for sc in screens if sc["app"] == "MES" and sc["status_itg2"] == s) for s in statuses}

    m_open = sum(1 for sc in screens if sc["m_open"] == "Có")
    m_ui = sum(1 for sc in screens if sc["m_ui"] == "Có")
    m_func = sum(1 for sc in screens if sc["m_func"] == "Có")
    m_biz = sum(1 for sc in screens if sc["m_biz"] == "Có")
    m_biz_lab = sum(1 for sc in screens if sc["m_biz"] == "Lab")
    m_data = sum(1 for sc in screens if sc["m_data"] == "Có")
    m_accept = sum(1 for sc in screens if sc["m_accept"] == "Có")

    md = [
        "# Kiểm toán toàn bộ 200 màn hình ERP/MES ITG2 · 26/12/2026",
        "",
        f"- **Cập nhật lần cuối:** `{state['updatedAt']}`",
        f"- **Mốc snapshot DB (`itg2_app.snapshot_meta`):** `{state['snapshotCapturedUtc']}` (15:02:37 ngày 23/12/2026 giờ VN)",
        "- **File ma trận chi tiết:** [MA_TRAN_200_MAN_HINH.xlsx](MA_TRAN_200_MAN_HINH.xlsx)",
        "- **Nguyên tắc:** Không tính `UNVERIFIED` hoặc `BLOCKED` là `PASS`. Không dùng số liệu cảm tính 85–90% trước đây.",
        "",
        "## 1. Thống kê trạng thái 200 màn hình",
        "",
        "| Trạng thái | ERP | MES | Tổng |",
        "| --- | ---: | ---: | ---: |",
    ]
    for st in statuses:
        md.append(f"| `{st}` | {erp_c[st]} | {mes_c[st]} | {counts[st]} |")
    md.append(f"| **Tổng cộng** | **{sum(erp_c.values())}** | **{sum(mes_c.values())}** | **{len(screens)}** |")
    md.extend([
        "",
        "## 2. Thống kê theo từng mốc kiểm toán (tách biệt)",
        "",
        "| Mốc kiểm toán | Đạt | Chưa đạt | Ghi chú |",
        "| --- | ---: | ---: | --- |",
        f"| Đã mở được màn hình | {m_open}/200 | {200 - m_open} | Quét thực tế trên ITG2 & 1002 |",
        f"| Đã kiểm tra giao diện (1002 ↔ ITG2) | {m_ui}/200 | {200 - m_ui} | Đối chiếu trực quan UI, cột, bộ lọc, toolbar |",
        f"| Đã kiểm tra chức năng | {m_func}/200 | {200 - m_func} | Kiểm tra nút bấm, tìm kiếm, sắp xếp, export, in |",
        f"| Đã kiểm tra nghiệp vụ | {m_biz}/200 | {200 - m_biz} | Thêm {m_biz_lab} màn chứng từ mới xác minh ở Lab |",
        f"| Đã kiểm tra dữ liệu (trong mốc snapshot) | {m_data}/200 | {200 - m_data} | Đối chiếu số dòng/tổng/cột với 1002 |",
        f"| Đã nghiệm thu hoàn chỉnh | {m_accept}/200 | {200 - m_accept} | Đạt đủ UI + Chức năng + Nghiệp vụ + Dữ liệu |",
        "",
        "## 3. Nhật ký các đợt kiểm toán đã thực hiện",
        "",
    ])
    if not state.get("batchesCompleted"):
        md.append("- Khởi tạo ma trận kiểm toán baseline ngày 26/12/2026 từ source code hiện tại, `1002_API_MAP.json` và kết quả đối chiếu 25 báo cáo `snapshot.xlsx`.")
    else:
        for b in state["batchesCompleted"]:
            md.append(f"### {b['title']} ({b['date']})")
            md.append(f"- **Phạm vi:** {b['scope']}")
            md.append(f"- **Phát hiện:** {b['findings']}")
            md.append(f"- **Đã sửa:** {b['fixes']}")
            md.append(f"- **Kiểm thử lại:** {b['retest']}")
            md.append("")
    (ROOT / "KIEM_TOAN_TOAN_BO_ITG2.md").write_text("\n".join(md) + "\n", encoding="utf-8")

    # DANH_SACH_LOI_VA_THIEU_SOT.md
    err_md = [
        "# Danh sách lỗi và thiếu sót ITG2 · 26/12/2026",
        "",
        f"Cập nhật lúc `{state['updatedAt']}`.",
        "",
        "| Mã | Mức độ | Phạm vi / Route | Mô tả lỗi / thiếu sót | Nguyên nhân | File sửa | Trạng thái | Bằng chứng |",
        "| --- | --- | --- | --- | --- | --- | --- | --- |",
    ]
    for iss in state.get("issues", []):
        err_md.append(
            f"| {iss['id']} | {iss['severity']} | `{iss['scope']}` | {iss['desc']} | {iss['cause']} | `{iss['files']}` | {iss['status']} | {iss['evidence']} |"
        )
    if not state.get("issues"):
        err_md.append("| — | — | — | Đang bắt đầu kiểm toán đợt 1 để ghi nhận các lỗi xác minh bằng bằng chứng thực tế. | — | — | — | — |")
    (ROOT / "DANH_SACH_LOI_VA_THIEU_SOT.md").write_text("\n".join(err_md) + "\n", encoding="utf-8")

    # TIEN_DO_KHOI_PHUC_ITG2.md
    prog_md = [
        "# Tiến độ khôi phục hệ thống ERP/MES ITG2 · 26/12/2026",
        "",
        f"- **Cập nhật:** `{state['updatedAt']}`",
        f"- **Runtime UAT:** `http://127.0.0.1:4173` (`erp_full`, PostgreSQL 15 native, `ITG_ENABLE_RBAC=1`, chốt ghi sổ `ITG_VOUCHER_LAB` tắt)",
        f"- **Mốc snapshot:** `{state['snapshotCapturedUtc']}`",
        "",
        "## Tổng quan kiểm toán 200 màn hình",
        f"- `PASS`: **{counts['PASS']}** | `PARTIAL`: **{counts['PARTIAL']}** | `FAIL`: **{counts['FAIL']}** | `MISSING`: **{counts['MISSING']}** | `UNVERIFIED`: **{counts['UNVERIFIED']}** | `BLOCKED`: **{counts['BLOCKED']}** | `EXTERNAL`: **{counts['EXTERNAL']}** | `OUT_OF_SNAPSHOT`: **{counts['OUT_OF_SNAPSHOT']}**",
        f"- Đã kiểm tra UI: **{m_ui}/200** | Đã kiểm tra chức năng: **{m_func}/200** | Đã kiểm tra nghiệp vụ: **{m_biz}/200** (+{m_biz_lab} lab) | Đã kiểm tra dữ liệu: **{m_data}/200** | Nghiệm thu hoàn chỉnh: **{m_accept}/200**",
        "",
        "## Các hạng mục mở song song (ngoài kiểm toán từng màn hình)",
        "1. Nguồn dữ liệu PLC/IoT thời gian thực (`iot_data_production` chỉ tới 17/07/2023; 3S tách sang `HTMP_3SIOTHUB_DATA`).",
        "2. Nghiệm thu máy in tem QR, Carton, Pallet vật lý.",
        "3. Chốt nghiệp vụ `HDA` (`_post_ledger_yn := false` từ 04/10/2024; hủy `HDA` có xóa `stt_rec_so1` hay không).",
        "4. Kiểm thử nhiều người dùng đồng thời, phân quyền chi tiết nhiều đơn vị, backup/restore độc lập.",
    ]
    (ROOT / "TIEN_DO_KHOI_PHUC_ITG2.md").write_text("\n".join(prog_md) + "\n", encoding="utf-8")

def main():
    if STATE_PATH.exists():
        state = json.loads(STATE_PATH.read_text(encoding="utf-8"))
        state["updatedAt"] = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    else:
        STATE_PATH.parent.mkdir(parents=True, exist_ok=True)
        state = init_state_from_sources()
        STATE_PATH.write_text(json.dumps(state, ensure_ascii=False, indent=2), encoding="utf-8")
    render_excel(state)
    render_markdown(state)
    print(f"OK: {len(state['screens'])} screens written to MA_TRAN_200_MAN_HINH.xlsx and MD reports.")

if __name__ == "__main__":
    main()
