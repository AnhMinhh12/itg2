#!/usr/bin/env python3
"""
Mở rộng đối chiếu số dòng & tổng số liệu (kỳ 01/12/2026 - 20/12/2026, đơn vị 001)
cho 15 báo cáo mới ngoài 25 báo cáo đã đối chiếu trước đó.
Tái sử dụng logic chuẩn (đọc tham số thực tế từ request 1002, tôn trọng mốc snapshot 23/12/2026).
"""
import asyncio
import json
import sys
from pathlib import Path

ROOT = Path("/home/admin/itg2")
sys.path.insert(0, str(ROOT / "scripts"))
import compareReports1002 as cr  # noqa: E402

EXTRA_REPORTS = [
    ("ERP", "Lịch sử thay đổi giá", "/SO/Report/SOBCLSGia", "so_luong"),
    ("ERP", "Bảng kê giấy báo giá", "/SO/Report/SOBKBaoGia", "so_luong"),
    ("ERP", "Bảng kê phiếu yêu cầu đổi trả hàng bán", "/SO/Report/SOBKYCDoiTra", "so_luong"),
    ("ERP", "Bảng kê chi tiết hàng bán trả lại", "/SO/Report/SOBKCTHangTraLai", "so_luong"),
    ("ERP", "Báo cáo bán hàng theo 2 chỉ tiêu", "/SO/Report/SOBC2ChiTieu", "so_luong"),
    ("ERP", "Doanh số bán hàng theo nhóm hàng", "/SO/Report/SOBCDSTheoNhomVT", "so_luong"),
    ("ERP", "Tổng hợp hàng bán bị trả lại", "/SO/Report/SOTongHopHangTraLai", "so_luong"),
    ("ERP", "Báo cáo bán hàng CostDown", "/SO/Report/SOBCBHCostDown", "so_luong"),
    ("ERP", "Tình trạng đổi trả hàng bán", "/SO/Report/SOBCTinhTrangDoiHang", "so_luong"),
    ("ERP", "Bảng kê phiếu yêu cầu nhập hàng", "/PO/Report/POBkYcnhap", "so_luong"),
    ("ERP", "Bảng kê phiếu yêu cầu đổi trả NCC", "/PO/Report/POBKYCDoiTra", "so_luong"),
    ("ERP", "Bảng kê phiếu xuất trả lại NCC", "/PO/Report/POBKXuatTra", "so_luong"),
    ("ERP", "Tổng hợp hàng xuất trả lại NCC", "/PO/Report/POTHXuatTra", "so_luong"),
    ("ERP", "Lịch sử thay đổi giá NCC", "/PO/Report/POBCLSGia", "so_luong"),
    ("ERP", "Báo cáo cấu trúc sản phẩm", "/MF/Reports/MfBcCauTrucSP", "sl_dinh_muc"),
]

# Override REPORTS list cleanly and run main comparison workflow
cr.REPORTS = EXTRA_REPORTS
OUT = ROOT / "docs/evidence/20261226/extra_reports_compare.json"


async def run():
    if not cr.check_cdp_available():
        raise RuntimeError("CDP 19344 không sẵn sàng.")
    st, login = cr.itg2_req(
        "/api/auth/login",
        method="POST",
        body={"username": "IT.ERP", "password": cr.get_local_admin_password(), "ma_dvcs": "001"},
    )
    if st != 200 or not login.get("token"):
        raise RuntimeError(f"Đăng nhập ITG2 thất bại: HTTP {st}")
    token = login["token"]

    from playwright.async_api import async_playwright
    results = []
    async with async_playwright() as p:
        browser = await p.chromium.connect_over_cdp(cr.CDP_URL)
        ctx = browser.contexts[0]
        for app, title, route, qty_key in EXTRA_REPORTS:
            r1002 = await cr.fetch_1002_report(ctx, app, route, qty_key)
            filters = r1002.get("filters") or {}
            defaults = {"dfrom": cr.DATE_FROM_ISO, "dto": cr.DATE_TO_ISO, "cma_dvcs": "001"}
            values = {**defaults, **{k: v for k, v in filters.items() if k not in defaults}}
            st_itg, data_itg = cr.itg2_req(
                "/api/reports/documents",
                "POST",
                {"route": route, "values": values, "requestedPage": 1},
                token=token,
            )
            m1 = r1002.get("metrics") or {}
            m2 = (cr.extract_metrics(data_itg, qty_key) if st_itg == 200 else None) or {}
            t1, t2 = m1.get("total"), m2.get("total")
            q1, q2 = m1.get("qtySum"), m2.get("qtySum")
            same_t = (t1 is not None and t2 is not None and int(t1) == int(t2))
            same_q = (q1 is not None and q2 is not None and str(q1) == str(q2))
            verdict = "MATCH_ALL" if (same_t and same_q) else ("MATCH_ROWS" if same_t else ("NO_1002" if t1 is None else "DIFF"))
            item = {
                "app": app, "title": title, "route": route, "qtyKey": qty_key,
                "verdict": verdict,
                "http1002": r1002.get("status"), "total1002": t1, "qty1002": str(q1) if q1 is not None else None,
                "httpItg2": st_itg, "totalItg2": t2, "qtyItg2": str(q2) if q2 is not None else None,
                "pgFn": data_itg.get("pgFunction") if isinstance(data_itg, dict) else None,
                "filters1002": filters,
                "error1002": r1002.get("error") or "",
            }
            results.append(item)
            print(f"[{verdict:10s}] {route:36s} | 1002: total={str(t1):>6s} qty={str(q1):>14s} | ITG2: total={str(t2):>6s} qty={str(q2):>14s}")

    OUT.write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\nSaved to {OUT}")


if __name__ == "__main__":
    asyncio.run(run())
