#!/usr/bin/env python3
"""
Kiểm toán UI thực tế trên Chromium headless cho toàn bộ 100 màn hình báo cáo còn lại trên ITG2 (4173).
Kiểm tra: mở trang, 0 lỗi console/JS, 0 lỗi HTTP, số lượng bộ lọc hiển thị, nút Xem báo cáo.
"""
import asyncio
import json
import re
import urllib.request
from pathlib import Path
from playwright.async_api import async_playwright

ROOT = Path("/home/admin/itg2")
BASE_ITG2 = "http://127.0.0.1:4173"
CHROMIUM_BIN = "/tmp/htmp-playwright-browser/chrome-linux/headless_shell"
STATE_PATH = ROOT / "docs/evidence/20261226/audit_state_200.json"
OUT_PATH = ROOT / "docs/evidence/20261226/itg2_reports_ui_100.json"


def get_token():
    text = (ROOT / "backend/src/pgAuth.js").read_text(encoding="utf-8")
    pw = re.search(r"IT\.ERP'.*?hashPassword\('([^']+)'\)", text).group(1)
    req = urllib.request.Request(
        f"{BASE_ITG2}/api/auth/login",
        data=json.dumps({"username": "IT.ERP", "password": pw, "ma_dvcs": "001"}).encode(),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=15) as r:
        d = json.loads(r.read().decode())
        return d["token"], d["user"]


EXTRACT_JS = """() => {
  const clean = s => (s || '').replace(/\\s+/g, ' ').trim();
  const visible = el => {
    if (!el) return false;
    const st = window.getComputedStyle(el);
    if (st.display === 'none' || st.visibility === 'hidden') return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const h1 = [...document.querySelectorAll('h1,h2')].filter(visible).map(e => clean(e.innerText)).filter(Boolean);
  const buttons = [...document.querySelectorAll('button')].filter(visible).map(e => clean(e.innerText || e.title || e.getAttribute('aria-label'))).filter(Boolean);
  const labels = [...document.querySelectorAll('label')].filter(visible).map(e => clean(e.innerText)).filter(t => t && t.length < 80);
  const inputs = [...document.querySelectorAll('input:not([type="hidden"]), select')].filter(visible).length;
  const hasErrorBoundary = /Không thể hiển thị trang này/i.test(document.body?.innerText || '');
  return { title: document.title, h1: h1.slice(0, 3), buttons: [...new Set(buttons)].slice(0, 25), labels: [...new Set(labels)].slice(0, 30), inputs, hasErrorBoundary };
}"""


async def main():
    state = json.loads(STATE_PATH.read_text(encoding="utf-8"))
    rem = [s for s in state["screens"] if s["m_ui"] != "Có"]
    token, user = get_token()

    results = []
    ok_cnt = 0
    async with async_playwright() as p:
        browser = await p.chromium.launch(executable_path=CHROMIUM_BIN, headless=True)
        ctx = await browser.new_context(viewport={"width": 1440, "height": 900})
        page = await ctx.new_page()
        await page.goto(BASE_ITG2, wait_until="domcontentloaded", timeout=20000)
        await page.evaluate(
            "([t,u])=>{localStorage.setItem('itg_local_token',t);localStorage.setItem('itg_local_user',JSON.stringify(u));}",
            [token, user],
        )
        await page.reload(wait_until="domcontentloaded", timeout=20000)
        await page.wait_for_timeout(1200)

        for idx, sc in enumerate(rem, 1):
            route = sc["route"]
            c_errs, h_errs = [], []
            on_c = lambda m: c_errs.append(m.text[:160]) if m.type == "error" else None
            on_r = lambda r: h_errs.append(f"{r.status} {r.request.method} {r.url.split('?')[0]}") if r.status >= 400 else None
            page.on("console", on_c)
            page.on("response", on_r)
            try:
                await page.goto(f"{BASE_ITG2}/#{route}", wait_until="domcontentloaded", timeout=15000)
                await page.wait_for_timeout(700)
                snap = await page.evaluate(EXTRACT_JS)
            except Exception as e:
                snap = {"error": str(e)[:200], "hasErrorBoundary": True, "buttons": [], "labels": [], "inputs": 0}
            finally:
                page.remove_listener("console", on_c)
                page.remove_listener("response", on_r)

            is_ok = (not snap.get("hasErrorBoundary")) and (len(h_errs) == 0) and (len(c_errs) == 0)
            if is_ok:
                ok_cnt += 1
            else:
                print(f"[UI_ERR] {route}: http={h_errs} console={c_errs} eb={snap.get('hasErrorBoundary')}")
            results.append({
                "route": route,
                "name": sc["name"],
                "ok": is_ok,
                "httpErrors": h_errs,
                "consoleErrors": c_errs,
                "h1": snap.get("h1", []),
                "labelCount": len(snap.get("labels", [])),
                "labels": snap.get("labels", [])[:12],
                "inputs": snap.get("inputs", 0),
                "hasViewBtn": any("Xem báo cáo" in b for b in snap.get("buttons", [])),
            })
        await browser.close()

    OUT_PATH.write_text(json.dumps({"total": len(rem), "ok": ok_cnt, "results": results}, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"DONE: {ok_cnt}/{len(rem)} report screens passed Chromium UI audit on 4173. Saved to {OUT_PATH}")


if __name__ == "__main__":
    asyncio.run(main())
