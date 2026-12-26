#!/usr/bin/env python3
"""
Đợt 23: Đối chiếu số dòng thực tế (kỳ 01/12/2026 - 20/12/2026, đơn vị 001)
cho 15 báo cáo MES mới có dữ liệu trên 4173.
"""
import asyncio
import json
import sys
from pathlib import Path

ROOT = Path("/home/admin/itg2")
sys.path.insert(0, str(ROOT / "scripts"))
import compareReports1002 as cr  # noqa: E402

BATCH23_REPORTS = [
    ("MES", "Báo cáo nhân sự vận hành theo PLV", "/MES/Report/MESBCNSVH", "so_luong"),
    ("MES", "Báo cáo tổng hợp hàng NG theo PLV", "/MES/Report/MESBCDangKyNGByIdOI", "so_luong"),
    ("MES", "Báo cáo thời gian dừng chuyền theo PLV", "/MES/Report/MfBCTGDC", "so_luong"),
    ("MES", "Báo cáo NVL sử dụng theo mã lô KH", "/MES/Report/MfBCNVLByMaLoKH", "so_luong"),
    ("MES", "Báo cáo version OI theo mã dây chuyền", "/MES/Report/MESBCVersionOI", "so_luong"),
    ("MES", "Báo cáo tổng hợp lỗi dừng chuyền", "/MES/Reports/BCTHLDC", "so_luong"),
    ("MES", "Báo cáo tổng kết hàng sản xuất", "/MES/Reports/BCTKHSX", "so_luong"),
    ("MES", "Bảng thống kê chuẩn bị sản xuất", "/MES/Report/MESBKCBSX", "so_luong"),
    ("MES", "Bảng thống kê cấp nguyên vật liệu", "/MES/Report/MESBKCapNVL", "so_luong"),
    ("MES", "Bảng thống kê đăng ký NG trong SX", "/MES/Report/MESBKDangKyNG", "so_luong"),
    ("MES", "Bảng kê danh sách nhân viên đứng máy", "/MES/Report/BKDSNVDM", "so_luong"),
    ("MES", "Bảng kê đóng thùng theo serial SP", "/MES/Report/MESBKDTDG", "so_luong"),
    ("MES", "Bảng kê đóng gói, đóng thùng", "/MES/Report/BKDGDT", "so_luong"),
    ("MES", "Bảng kê gộp, tách thùng", "/MES/Report/MESBKGopTachThung", "so_luong"),
    ("MES", "Bảng kê Work Order", "/MES/Report/MESBKWO", "so_luong"),
]

OUT = ROOT / "docs/evidence/20261226/extra_reports_batch23.json"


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
        for app, title, route, qty_key in BATCH23_REPORTS:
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
            same_t = (t1 is not None and t2 is not None and int(t1) == int(t2))
            verdict = "MATCH_ROWS" if same_t else ("NO_1002" if t1 is None else "DIFF")
            item = {
                "app": app, "title": title, "route": route, "verdict": verdict,
                "http1002": r1002.get("status"), "total1002": t1,
                "httpItg2": st_itg, "totalItg2": t2,
                "pgFn": data_itg.get("pgFunction") if isinstance(data_itg, dict) else None,
                "filters1002": filters,
                "error1002": r1002.get("error") or "",
            }
            results.append(item)
            print(f"[{verdict:10s}] {route:38s} | 1002: total={str(t1):>8s} | ITG2: total={str(t2):>8s}", flush=True)

    OUT.write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\nSaved to {OUT}")


if __name__ == "__main__":
    asyncio.run(run())
