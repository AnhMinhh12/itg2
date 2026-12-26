#!/usr/bin/env python3
"""
Đợt 24: Đối chiếu số dòng thực tế (kỳ 01/12/2026 - 20/12/2026, đơn vị 001)
cho 8 báo cáo MES/QC cuối cùng có dữ liệu trên 4173.
"""
import asyncio
import json
import sys
from pathlib import Path

ROOT = Path("/home/admin/itg2")
sys.path.insert(0, str(ROOT / "scripts"))
import compareReports1002 as cr  # noqa: E402

BATCH24_REPORTS = [
    ("MES", "Bảng kê đóng thùng theo NV đứng máy", "/MES/Report/MESBKDongThung", "so_luong"),
    ("MES", "Bảng kê bổ sung shot", "/MES/Report/MESBKBoSungShot", "so_luong"),
    ("MES", "Bảng kê chi tiết bỏ shot", "/MES/Report/MESBKCTBoShot", "so_luong"),
    ("MES", "Bảng kê thay đổi cavity", "/MES/Report/MESBKTDCavity", "so_luong"),
    ("MES", "Báo cáo tỷ lệ lỗi nguyên vật liệu", "/MES/QC/Report/QcBcTLLoiNVL", "so_luong"),
    ("MES", "Báo cáo tổng hợp lỗi nguyên vật liệu", "/MES/QC/Report/QcBcTHLoiNVL", "so_luong"),
    ("MES", "Bảng kê phiếu IQC, IPQC", "/MES/QC/Report/QcBkIQCIPQC", "so_luong"),
    ("MES", "Bảng kê chi tiết bài kiểm tra theo mã hàng", "/MES/QC/Report/BKCTQCDmvt", "so_luong"),
]

OUT = ROOT / "docs/evidence/20261226/extra_reports_batch24.json"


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
        for app, title, route, qty_key in BATCH24_REPORTS:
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
            print(f"[{verdict:10s}] {route:40s} | 1002: total={str(t1):>8s} | ITG2: total={str(t2):>8s}", flush=True)

    OUT.write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\nSaved to {OUT}")


if __name__ == "__main__":
    asyncio.run(run())
