"""Read-only HTTP API structure collector for authorized 1002 ERP/MES screens via Edge CDP.
Strictly strips all headers, cookies, tokens, query values, and business data values.
Only records: app, route, kind, method, path, query_keys, body_keys, response_shape, status.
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
SCREENS_FILE = ROOT / 'scripts/screens.json'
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
        if not obj:
            return 'array(0)'
        first = extract_shape(obj[0], depth + 1)
        return {'_type': 'array', 'sample': first}
    if isinstance(obj, dict):
        keys = list(obj.keys())[:25]
        return {k: extract_shape(obj[k], depth + 1) for k in keys}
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
    # form-urlencoded fallback
    if '=' in raw and '&' in raw:
        return sorted(set(part.split('=', 1)[0] for part in raw.split('&') if '=' in part))[:40]
    return []

def normalize_path(path):
    # Collapse trailing slash (except root) and numeric/hex IDs while keeping semantic route intact
    clean = path.rstrip('/') if path != '/' else '/'
    segs = clean.split('/')
    out = []
    for s in segs:
        if re.fullmatch(r'\d{4,}', s):
            out.append(':id')
        elif re.fullmatch(r'[0-9a-fA-F-]{16,}', s):
            out.append(':uuid')
        else:
            out.append(s)
    return '/'.join(out)

async def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--cdp', default=CDP_URL)
    parser.add_argument('--start', type=int, default=0)
    parser.add_argument('--limit', type=int, default=200)
    parser.add_argument('--out', default=str(ROOT / 'docs/evidence/20261225/1002_HTTP_READONLY.json'))
    parser.add_argument('--click-report', action='store_true')
    args = parser.parse_args()

    screens = json.loads(SCREENS_FILE.read_text(encoding='utf-8'))
    target_screens = screens[args.start:args.start + args.limit]
    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)

    results = []
    async with async_playwright() as pw:
        browser = await pw.chromium.connect_over_cdp(args.cdp)
        ctx = browser.contexts[0]
        for idx, s in enumerate(target_screens, 1):
            app = s['app']
            route = s['route']
            kind = s['kind']
            base_app = 'ERP' if app == 'ERP' else 'MES'
            full_url = f'{BASE_ORIGIN}/Solution/{base_app}/#{route}'

            page = await ctx.new_page()
            page.set_default_timeout(15000)
            calls_map = {}

            def on_request(req):
                if req.resource_type not in ('xhr', 'fetch'):
                    return
                if not req.url.startswith(BASE_ORIGIN):
                    return
                parsed = urlparse(req.url)
                if STATIC_EXT.search(parsed.path):
                    return
                qkeys = sorted(parse_qs(parsed.query, keep_blank_values=True).keys())
                bkeys = extract_body_keys(req.post_data)
                calls_map[req] = {
                    'method': req.method,
                    'path': normalize_path(parsed.path),
                    'queryKeys': qkeys,
                    'bodyKeys': bkeys,
                    'status': 0,
                    'contentType': '',
                    'respShape': None,
                }

            async def on_response(res):
                entry = calls_map.get(res.request)
                if not entry:
                    return
                entry['status'] = res.status
                ctype = (res.headers.get('content-type') or '').split(';')[0].strip()
                entry['contentType'] = ctype
                if 'json' in ctype:
                    try:
                        data = await res.json()
                        entry['respShape'] = extract_shape(data)
                    except Exception:
                        entry['respShape'] = 'unparseable-json'

            pending_tasks = []
            def on_resp_wrap(res):
                if res.request in calls_map:
                    pending_tasks.append(asyncio.create_task(on_response(res)))

            page.on('request', on_request)
            page.on('response', on_resp_wrap)

            entry_res = {
                'i': s['i'],
                'app': app,
                'route': route,
                'kind': kind,
                'clickedReport': False,
                'error': None,
                'calls': [],
            }

            try:
                await page.goto(full_url, wait_until='networkidle', timeout=18000)
                await page.wait_for_timeout(450)
                if args.click_report and kind == 'report':
                    btn = page.get_by_role('button', name='Xem báo cáo', exact=True)
                    if await btn.count() and await btn.first.is_visible():
                        await btn.first.click(timeout=3000)
                        entry_res['clickedReport'] = True
                        await page.wait_for_timeout(400)
                        await page.wait_for_load_state('networkidle', timeout=18000)
            except Exception as exc:
                entry_res['error'] = type(exc).__name__

            if pending_tasks:
                await asyncio.gather(*pending_tasks, return_exceptions=True)

            page.remove_listener('request', on_request)
            page.remove_listener('response', on_resp_wrap)
            await page.close()

            entry_res['calls'] = list(calls_map.values())
            results.append(entry_res)
            print(f"[{idx}/{len(target_screens)}] {app} {route} ({kind}) -> {len(entry_res['calls'])} calls" + (f" [err={entry_res['error']}]" if entry_res['error'] else ''), flush=True)

    # Aggregate unique endpoints (method, path)
    ep_counter = Counter()
    ep_meta = {}
    for r in results:
        for c in r['calls']:
            key = f"{c['method']} {c['path']}"
            ep_counter[key] += 1
            meta = ep_meta.setdefault(key, {
                'method': c['method'],
                'path': c['path'],
                'statuses': set(),
                'queryKeys': set(),
                'bodyKeys': set(),
                'screens': set(),
                'respShape': c['respShape'],
            })
            meta['statuses'].add(c['status'])
            meta['queryKeys'].update(c['queryKeys'])
            meta['bodyKeys'].update(c['bodyKeys'])
            meta['screens'].add(f"{r['app']}:{r['route']}")
            if meta['respShape'] is None and c['respShape'] is not None:
                meta['respShape'] = c['respShape']

    endpoints = []
    for key, count in ep_counter.most_common():
        m = ep_meta[key]
        endpoints.append({
            'endpoint': key,
            'method': m['method'],
            'path': m['path'],
            'count': count,
            'screenCount': len(m['screens']),
            'statuses': sorted(m['statuses']),
            'queryKeys': sorted(m['queryKeys']),
            'bodyKeys': sorted(m['bodyKeys']),
            'respShape': m['respShape'],
            'sampleScreens': sorted(m['screens'])[:8],
        })

    payload = {
        'capturedAt': datetime.now(timezone.utc).isoformat(),
        'source': BASE_ORIGIN,
        'screenCount': len(results),
        'totalCalls': sum(len(r['calls']) for r in results),
        'uniqueEndpoints': len(endpoints),
        'clickedReport': args.click_report,
        'endpoints': endpoints,
        'screens': results,
    }
    out_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f"SAVED {out_path} | screens={len(results)} calls={payload['totalCalls']} uniqueEndpoints={len(endpoints)}", flush=True)

if __name__ == '__main__':
    asyncio.run(main())
