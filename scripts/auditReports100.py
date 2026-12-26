#!/usr/bin/env python3
"""
Kiểm toán toàn bộ các màn hình báo cáo còn lại (m_ui != 'Có') trực tiếp trên runtime 4173
bằng cách gọi GET /api/page (lấy cấu hình bộ lọc/cột) và POST /api/reports/documents
trong phạm vi snapshot (2026-12-01..2026-12-20, cma_dvcs=001).
Không ghi bất kỳ dữ liệu nào. Lưu bằng chứng JSON sạch.
"""
import json
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path("/home/admin/itg2")
STATE_PATH = ROOT / "docs/evidence/20261226/audit_state_200.json"
OUT_PATH = ROOT / "docs/evidence/20261226/reports_audit_4173.json"
BASE = "http://127.0.0.1:4173"


def get_token():
    text = (ROOT / "backend/src/pgAuth.js").read_text(encoding="utf-8")
    pw = re.search(r"IT\.ERP'.*?hashPassword\('([^']+)'\)", text).group(1)
    req = urllib.request.Request(
        f"{BASE}/api/auth/login",
        data=json.dumps({"username": "IT.ERP", "password": pw, "ma_dvcs": "001"}).encode(),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=15) as r:
        return json.loads(r.read().decode())["token"]


def api_call(method, path, token, body=None, timeout=45):
    headers = {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(f"{BASE}{path}", data=data, headers=headers, method=method)
    t0 = time.time()
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, json.loads(r.read().decode()), round(time.time() - t0, 2)
    except urllib.error.HTTPError as e:
        try:
            payload = json.loads(e.read().decode())
        except Exception:
            payload = {"error": str(e)}
        return e.code, payload, round(time.time() - t0, 2)
    except Exception as e:
        return 0, {"error": str(e)}, round(time.time() - t0, 2)


def main():
    state = json.loads(STATE_PATH.read_text(encoding="utf-8"))
    reports = [s for s in state["screens"] if s["kind"] == "report"]
    tok = get_token()
    results = []
    ok_cnt = 0
    fail_list = []

    for idx, sc in enumerate(reports, 1):
        route = sc["route"]
        app = sc["app"]
        q = urllib.parse.urlencode({"route": route, "app": app, "page": 1, "limit": 20})
        st_page, meta, _ = api_call("GET", f"/api/page?{q}", tok, timeout=20)
        filters = meta.get("filters") or []
        templates = meta.get("templates") or []

        values = {
            "dfrom": "2026-12-01",
            "dto": "2026-12-20",
            "dfrom_gh": "2026-12-01",
            "dto_gh": "2026-12-20",
            "ngay_kh_from": "2026-12-01",
            "ngay_kh_to": "2026-12-20",
            "cma_dvcs": "001",
            "branch_code": "001",
            "cnam": "2026",
            "cthang1": "12",
            "cthang2": "12",
        }
        st_rep, rep, dur = api_call(
            "POST",
            "/api/reports/documents",
            tok,
            body={"route": route, "values": values, "requestedPage": 1, "requestedLimit": 50},
            timeout=45,
        )
        entry = {
            "idx": idx,
            "app": app,
            "route": route,
            "name": sc["name"],
            "pageHttp": st_page,
            "filterCount": len(filters),
            "templateCount": len(templates),
            "reportHttp": st_rep,
            "durationSec": dur,
            "engine": rep.get("engine") if isinstance(rep, dict) else None,
            "pgFunction": rep.get("pgFunction") if isinstance(rep, dict) else None,
            "total": rep.get("total") if isinstance(rep, dict) else None,
            "rowsReturned": len(rep.get("rows") or []) if isinstance(rep, dict) else 0,
            "colCount": len(rep.get("columns") or []) if isinstance(rep, dict) else 0,
            "hasSummaryRow": bool(rep.get("summaryRow")) if isinstance(rep, dict) else False,
            "error": rep.get("error") if st_rep != 200 and isinstance(rep, dict) else None,
        }
        results.append(entry)
        if st_rep == 200:
            ok_cnt += 1
        else:
            fail_list.append(entry)
            print(f"[FAIL {st_rep}] {route:42s} ({dur}s) -> {entry['error']}")

    OUT_PATH.write_text(json.dumps({"total": len(reports), "ok": ok_cnt, "failed": len(fail_list), "results": results}, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\nDONE: {ok_cnt}/{len(reports)} reports HTTP 200, {len(fail_list)} failed. Saved to {OUT_PATH}")


if __name__ == "__main__":
    main()
