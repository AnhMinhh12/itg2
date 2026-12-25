"""Read-only HTTP API capture for exact source routes on 1002 (ERP & MES) + safe report preview clicks.
Never clicks any write action. Never saves headers, cookies, tokens, query values or data values.
"""
import argparse
import asyncio
import json
import re
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import parse_qs, urlparse
from playwright.async_api import async_playwright

ROOT = Path('/home/admin/itg2')
BASE_ORIGIN = 'http://10.0.6.2:1002'
CDP_URL = 'http://127.0.0.1:19344'
STATIC_EXT = re.compile(r'\.(js|css|png|jpg|jpeg|gif|svg|woff2?|ttf|eot|ico|map|html)(\?|$)', re.I)

def extract_shape(obj, depth=0):
    if depth > 2:
        return type(obj).__name__
    if obj is None:
        return 'null'
    if isinstance(obj, bool):
        return 'bool'
    if isinstance(obj, (int, float)):
        return 'number'
    if isinstance(obj, str):
        return 'string'
    if isinstance(obj, list):
        return 'array(0)' if not obj else {'_type': 'array', 'sample': extract_shape(obj[0], depth + 1)}
    if isinstance(obj, dict):
        return {k: extract_shape(obj[k], depth + 1) for k in list(obj.keys())[:25]}
    return type(obj).__name__

def extract_body_keys(raw):
    if not raw:
        return []
    raw = raw.strip()
    if raw.startswith('{') or raw.startswith('['):
        try:
            data = json.loads(raw)
            if isinstance(data, dict):
                return sorted(data.keys())[:40]
            if isinstance(data, list) and data and isinstance(data[0], dict):
                return sorted(data[0].keys())[:40]
        except Exception:
            pass
    if '=' in raw and '&' in raw:
        return sorted(set(p.split('=', 1)[0] for p in raw.split('&') if '=' in p))[:40]
    return []

def normalize_path(path):
    clean = path.rstrip('/') if path != '/' else '/'
    out = []
    for s in clean.split('/'):
        if re.fullmatch(r'\d{4,}', s):
            out.append(':id')
        elif re.fullmatch(r'[0-9a-fA-F-]{16,}', s):
            out.append(':uuid')
        else:
            out.append(s)
    return '/'.join(out)

def load_mes_source_map():
    text = (ROOT / 'src/data/mes1002.js').read_text(encoding='utf-8')
    arr = json.loads(text[text.index('['):])
    mp = {}
    for _mod, _grp, items in arr:
        for label, src_route, kind in items:
            itg_route = src_route if src_route.startswith('/MES/') else '/MES' + src_route
            mp[itg_route] = (label, src_route, kind)
    return mp

async def capture_list(targets, out_path, click_report=False):
    results = []
    async with async_playwright() as pw:
        browser = await pw.chromium.connect_over_cdp(CDP_URL)
        ctx = browser.contexts[0]
        for idx, t in enumerate(targets, 1):
            app = t['app']
            route = t['route']
            src_route = t['sourceRoute']
            kind = t['kind']
            base_app = 'ERP' if app == 'ERP' else 'MES'
            full_url = f'{BASE_ORIGIN}/Solution/{base_app}/#{src_route}'

            page = await ctx.new_page()
            page.set_default_timeout(15000)
            calls_map = {}
            pending = []

            def on_req(req):
                if req.resource_type not in ('xhr', 'fetch') or not req.url.startswith(BASE_ORIGIN):
                    return
                parsed = urlparse(req.url)
                if STATIC_EXT.search(parsed.path):
                    return
                calls_map[req] = {
                    'method': req.method,
                    'path': normalize_path(parsed.path),
                    'queryKeys': sorted(parse_qs(parsed.query, keep_blank_values=True).keys()),
                    'bodyKeys': extract_body_keys(req.post_data),
                    'status': 0,
                    'contentType': '',
                    'respShape': None,
                }

            async def on_res_async(res):
                entry = calls_map.get(res.request)
                if not entry:
                    return
                entry['status'] = res.status
                ctype = (res.headers.get('content-type') or '').split(';')[0].strip()
                entry['contentType'] = ctype
                if 'json' in ctype:
                    try:
                        entry['respShape'] = extract_shape(await res.json())
                    except Exception:
                        entry['respShape'] = 'unparseable-json'

            def on_res(res):
                if res.request in calls_map:
                    pending.append(asyncio.create_task(on_res_async(res)))

            page.on('request', on_req)
            page.on('response', on_res)
            rec = {'app': app, 'route': route, 'sourceRoute': src_route, 'kind': kind, 'clickedReport': False, 'error': None, 'calls': []}
            try:
                await page.goto(full_url, wait_until='networkidle', timeout=18000)
                if click_report and kind == 'report':
                    btn = page.get_by_role('button', name='Xem báo cáo', exact=True).first
                    try:
                        await btn.wait_for(state='visible', timeout=5000)
                        await btn.click(timeout=4000)
                        rec['clickedReport'] = True
                        await page.wait_for_timeout(800)
                        await page.wait_for_load_state('networkidle', timeout=25000)
                    except Exception:
                        pass
                else:
                    await page.wait_for_timeout(600)
            except Exception as exc:
                rec['error'] = type(exc).__name__

            if pending:
                await asyncio.gather(*pending, return_exceptions=True)
            page.remove_listener('request', on_req)
            page.remove_listener('response', on_res)
            await page.close()
            rec['calls'] = list(calls_map.values())
            results.append(rec)
            biz = [c['path'] for c in rec['calls'] if not c['path'].startswith(('/ConfigAPI/', '/SysAPI/', '/signalr/', '/ExtenAPI/'))]
            print(f"[{idx}/{len(targets)}] {app} {src_route} -> {len(rec['calls'])} calls (biz={len(biz)})" + (f" [click={rec['clickedReport']}]" if click_report else '') + (f" [err={rec['error']}]" if rec['error'] else ''), flush=True)

    payload = {
        'capturedAt': datetime.now(timezone.utc).isoformat(),
        'source': BASE_ORIGIN,
        'screenCount': len(results),
        'totalCalls': sum(len(r['calls']) for r in results),
        'clickedReport': click_report,
        'screens': results,
    }
    Path(out_path).write_text(json.dumps(payload, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f"SAVED {out_path} | screens={len(results)} calls={payload['totalCalls']}", flush=True)

def main():
    p = argparse.ArgumentParser()
    p.add_argument('--mode', choices=['mes-fixed', 'reports-erp', 'reports-mes'], required=True)
    p.add_argument('--out', required=True)
    args = p.parse_args()

    screens = json.loads((ROOT / 'scripts/screens.json').read_text(encoding='utf-8'))
    mes_map = load_mes_source_map()
    targets = []
    for s in screens:
        app, route, kind = s['app'], s['route'], s['kind']
        src_route = mes_map[route][1] if (app == 'MES' and route in mes_map) else route
        item = {'app': app, 'route': route, 'sourceRoute': src_route, 'kind': kind}
        if args.mode == 'mes-fixed':
            if app == 'MES' and src_route != route:
                targets.append(item)
        elif args.mode == 'reports-erp':
            if app == 'ERP' and kind == 'report':
                targets.append(item)
        elif args.mode == 'reports-mes':
            if app == 'MES' and kind == 'report':
                targets.append(item)

    asyncio.run(capture_list(targets, args.out, click_report=(args.mode != 'mes-fixed')))

if __name__ == '__main__':
    main()
