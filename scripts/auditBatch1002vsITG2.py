#!/usr/bin/env python3
"""
So sánh trực tiếp giao diện, cột, bộ lọc, toolbar và trạng thái HTTP (chỉ đọc)
giữa hệ thống gốc 1002 (qua Edge CDP 19344) và ITG2 (4173 qua Chromium headless).
Không thực hiện bất kỳ thao tác ghi nào trên 1002. Không đóng tab có sẵn của người dùng.
Không lưu token, mật khẩu hay dữ liệu nhạy cảm.
"""
import argparse
import asyncio
import json
import re
import urllib.request
from datetime import datetime
from pathlib import Path

from playwright.async_api import async_playwright

ROOT = Path("/home/admin/itg2")
CDP_URL = "http://127.0.0.1:19344"
BASE_1002 = "http://10.0.6.2:1002"
BASE_ITG2 = "http://127.0.0.1:4173"
CHROMIUM_BIN = "/tmp/htmp-playwright-browser/chrome-linux/headless_shell"
STATE_PATH = ROOT / "docs/evidence/20261226/audit_state_200.json"

EXTRACT_JS = """() => {
  const clean = s => (s || '').replace(/\\s+/g, ' ').trim();
  const visible = el => {
    if (!el) return false;
    const st = window.getComputedStyle(el);
    if (st.display === 'none' || st.visibility === 'hidden' || st.opacity === '0') return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };

  // Headings / Breadcrumbs
  const headings = [...document.querySelectorAll('h1,h2,h3,.breadcrumb,.page-title,[class*="breadcrumb"],[class*="title"]')]
    .filter(visible).map(e => clean(e.innerText)).filter(t => t && t.length < 120);

  // Buttons / toolbar actions
  const buttons = [...document.querySelectorAll('button, a.btn, [role="button"], .dx-button, .k-button')]
    .filter(visible)
    .map(e => clean(e.innerText || e.getAttribute('title') || e.getAttribute('aria-label')))
    .filter(t => t && t.length < 60);

  // Table headers (jqGrid on 1002, DevExtreme, Kendo, AG-Grid, standard table on ITG2)
  const headerSelectors = [
    '.ui-jqgrid-htable th[role="columnheader"]',
    '.ui-jqgrid-htable th',
    '.dx-datagrid-headers td[role="columnheader"]',
    '.k-grid-header th',
    '.ag-header-cell-text',
    'table thead th',
    '[role="columnheader"]',
  ];
  let columns = [];
  for (const sel of headerSelectors) {
    const els = [...document.querySelectorAll(sel)].filter(visible);
    const cols = els.map(e => clean(e.innerText)).filter(Boolean);
    if (cols.length >= 2) {
      columns = cols;
      break;
    }
  }

  // Visible form / filter inputs & labels
  const labels = [...document.querySelectorAll('label, .dx-field-item-label-text, .form-label')]
    .filter(visible).map(e => clean(e.innerText)).filter(t => t && t.length < 80);

  const inputs = [...document.querySelectorAll('input:not([type="hidden"]), select, textarea')]
    .filter(visible)
    .map(e => ({
      type: e.type || e.tagName.toLowerCase(),
      placeholder: clean(e.getAttribute('placeholder')),
      name: e.getAttribute('name') || '',
      aria: clean(e.getAttribute('aria-label')),
    })).slice(0, 40);

  // Row count estimate
  const rowSelectors = [
    '.ui-jqgrid-btable tr.jqgrow',
    '.dx-datagrid-rowsview tr.dx-data-row',
    '.k-grid-content tbody tr',
    '.ag-center-cols-container .ag-row',
    'table tbody tr',
  ];
  let visibleRows = 0;
  for (const sel of rowSelectors) {
    const n = [...document.querySelectorAll(sel)].filter(visible).length;
    if (n > visibleRows) visibleRows = n;
  }

  // Pagination / summary text
  const bodyText = clean(document.body?.innerText || '');
  const pagerMatch = bodyText.match(/(Tổng\\s*số[^\\n]{0,40}|\\d+[\\.,]?\\d*\\s*(bản ghi|dòng|items|kết quả)|Trang\\s*\\d+\\s*\\/\\s*\\d+)/gi) || [];

  return {
    url: window.location.href,
    title: document.title,
    headings: [...new Set(headings)].slice(0, 10),
    buttons: [...new Set(buttons)].slice(0, 40),
    columns: columns.slice(0, 60),
    labels: [...new Set(labels)].slice(0, 40),
    inputsCount: inputs.length,
    inputs: inputs.slice(0, 20),
    visibleRows,
    pagerHints: [...new Set(pagerMatch)].slice(0, 8),
    hasEmptyHint: /không có dữ liệu|no data|chưa có dữ liệu/i.test(bodyText),
    bodyLen: bodyText.length,
  };
}"""


def get_itg2_token():
    text = (ROOT / "backend/src/pgAuth.js").read_text(encoding="utf-8")
    m = re.search(r"IT\.ERP'.*?hashPassword\('([^']+)'\)", text)
    if not m:
        raise RuntimeError("Cannot locate default local password in pgAuth.js")
    pw = m.group(1)
    req = urllib.request.Request(
        f"{BASE_ITG2}/api/auth/login",
        data=json.dumps({"username": "IT.ERP", "password": pw, "ma_dvcs": "001"}).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=15) as resp:
        data = json.loads(resp.read().decode("utf-8"))
        return data.get("token"), data.get("user")


def url_1002_for(app, source_route):
    if app == "MES":
        return f"{BASE_1002}/Solution/MES/#{source_route}"
    return f"{BASE_1002}/Solution/ERP/#{source_route}"


async def inspect_page(page, url, wait_ms=2500, use_networkidle=False):
    console_errs = []
    http_errs = []

    def on_console(msg):
        if msg.type == "error":
            console_errs.append(msg.text[:200])

    def on_response(resp):
        if resp.status >= 400:
            u = resp.url.split("?")[0]
            http_errs.append(f"{resp.status} {resp.request.method} {u}")

    page.on("console", on_console)
    page.on("response", on_response)
    err = None
    data = {}
    try:
        try:
            await page.goto(url, wait_until="networkidle" if use_networkidle else "domcontentloaded", timeout=20000)
        except Exception:
            await page.wait_for_timeout(1500)
        await page.wait_for_timeout(wait_ms)
        data = await page.evaluate(EXTRACT_JS)
    except Exception as e:
        err = str(e)[:300]
    finally:
        page.remove_listener("console", on_console)
        page.remove_listener("response", on_response)
    return {
        "error": err,
        "consoleErrors": console_errs[:10],
        "httpErrors": sorted(set(http_errs))[:15],
        "snapshot": data,
    }


async def run_audit(routes, out_dir):
    state = json.loads(STATE_PATH.read_text(encoding="utf-8"))
    by_route = {s["route"]: s for s in state["screens"]}
    token, user = get_itg2_token()

    results = []
    async with async_playwright() as p:
        # 1. Connect to Edge CDP (1002)
        cdp_browser = await p.chromium.connect_over_cdp(CDP_URL)
        cdp_ctx = cdp_browser.contexts[0]

        # 2. Launch headless Chromium for ITG2 (4173)
        itg_browser = await p.chromium.launch(executable_path=CHROMIUM_BIN, headless=True)
        itg_ctx = await itg_browser.new_context(viewport={"width": 1440, "height": 900})
        pitg = await itg_ctx.new_page()
        await pitg.goto(BASE_ITG2, wait_until="domcontentloaded", timeout=20000)
        await pitg.evaluate(
            """([t, u]) => {
              localStorage.setItem('itg_local_token', t);
              localStorage.setItem('itg_local_user', JSON.stringify(u));
            }""",
            [token, user],
        )
        await pitg.reload(wait_until="domcontentloaded", timeout=20000)
        await pitg.wait_for_timeout(1500)

        try:
            for r in routes:
                meta = by_route.get(r, {"app": "ERP", "name": r, "source_route_1002": r})
                u1002 = url_1002_for(meta["app"], meta.get("source_route_1002", r))
                uitg = f"{BASE_ITG2}/#{r}"
                p1002 = await cdp_ctx.new_page()
                try:
                    res_1002 = await inspect_page(p1002, u1002, wait_ms=1500, use_networkidle=True)
                finally:
                    await p1002.close()
                res_itg = await inspect_page(pitg, uitg, wait_ms=2200, use_networkidle=False)

                c1002 = res_1002["snapshot"].get("columns", [])
                citg = res_itg["snapshot"].get("columns", [])
                b1002 = res_1002["snapshot"].get("buttons", [])
                bitg = res_itg["snapshot"].get("buttons", [])

                item = {
                    "route": r,
                    "name": meta.get("name"),
                    "app": meta.get("app"),
                    "url1002": u1002,
                    "urlItg2": uitg,
                    "s1002": res_1002,
                    "sitg2": res_itg,
                    "diffSummary": {
                        "cols1002Count": len(c1002),
                        "colsItg2Count": len(citg),
                        "rows1002": res_1002["snapshot"].get("visibleRows", 0),
                        "rowsItg2": res_itg["snapshot"].get("visibleRows", 0),
                        "httpErr1002": len(res_1002["httpErrors"]),
                        "httpErrItg2": len(res_itg["httpErrors"]),
                        "buttons1002Count": len(b1002),
                        "buttonsItg2Count": len(bitg),
                    },
                }
                results.append(item)
                print(
                    f"[{meta.get('app')}] {r:32s} | "
                    f"1002: cols={len(c1002):2d} rows={item['diffSummary']['rows1002']:2d} httpErr={item['diffSummary']['httpErr1002']} | "
                    f"ITG2: cols={len(citg):2d} rows={item['diffSummary']['rowsItg2']:2d} httpErr={item['diffSummary']['httpErrItg2']}"
                )
        finally:
            await itg_browser.close()

    out_path = Path(out_dir)
    out_path.mkdir(parents=True, exist_ok=True)
    (out_path / "compare.json").write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Saved evidence to {out_path / 'compare.json'}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--routes", nargs="+", required=True)
    ap.add_argument("--out", required=True)
    args = ap.parse_args()
    asyncio.run(run_audit(args.routes, args.out))


if __name__ == "__main__":
    main()
