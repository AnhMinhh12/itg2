"""Observe the disposable ITG2 build only. Never store headers, query values or payloads."""
import asyncio
import json
import os
import sys
from pathlib import Path
from datetime import datetime, timezone
import re
from urllib.parse import urlparse
from playwright.async_api import async_playwright

origin = 'http://127.0.0.1:14825'
root = Path(os.environ['ITG_LAB_BUILD']).resolve()
session = json.load(sys.stdin)
token = session['token']
screens = json.loads(Path('scripts/screens.json').read_text())
assert len(screens) == len({s['route'] for s in screens}) == 200

async def serve(route):
    req = route.request
    if not req.url.startswith(origin + '/'):
        return await route.abort()
    path = urlparse(req.url).path
    if path.startswith('/api/'):
        if req.method == 'GET' or (req.method == 'POST' and path in ('/api/reports/documents','/api/so/chithiloxuat/data')):
            return await route.continue_()
        return await route.abort()
    if path == '/':
        html = (root/'index.html').read_text().replace('<html ', '<html data-snapshot="true" ')
        return await route.fulfill(body=html, content_type='text/html')
    file = (root/path.lstrip('/')).resolve()
    if file.is_relative_to(root) and file.is_file():
        return await route.fulfill(path=file)
    return await route.abort()

async def main():
    targets = set(os.getenv('ITG_SCREEN_ROUTES','').split(',')) - {''}
    work = iter(s for s in screens if not targets or s['route'] in targets)
    with (root/'screens.jsonl').open('w') as out:
        async with async_playwright() as pw:
            browser = await pw.chromium.launch(executable_path=os.getenv('ITG_CHROMIUM'))
            context = await browser.new_context(service_workers='block')
            await context.route('**/*', serve)
            await context.add_init_script("localStorage.setItem('itg_local_token',"+json.dumps(token)+")")
            async def worker():
                for s in work:
                    page = await context.new_page()
                    calls = {}
                    def observe(req):
                        path = urlparse(req.url).path
                        if path.startswith('/api/'):
                            calls[req] = [req.method, path, 0]
                    def response(res):
                        if res.request in calls:
                            calls[res.request][2] = res.status
                    page.on('request', observe)
                    page.on('response', response)
                    result = dict(route=s['route'], clicked=False)
                    try:
                        await page.goto(origin+'/#'+s['route'],wait_until='networkidle',timeout=12000)
                        if s['kind']=='report':
                            btn = page.get_by_role('button', name='Xem báo cáo',exact=True)
                            if await btn.count() and await btn.first.is_visible():
                                await btn.first.click(timeout=3000)
                                result['clicked']=True
                                await page.wait_for_timeout(350)
                                await page.wait_for_load_state('networkidle', timeout=12000)
                        result['matched']=await page.evaluate('location.hash.slice(1)')==s['route']
                    except Exception as exc:
                        result['error']=type(exc).__name__
                    finally:
                        await page.close()
                    result['calls']=list(calls.values())
                    print(json.dumps(result),file=out,flush=True)
            await asyncio.gather(*(worker() for _ in range(5)))
            await browser.close()


def export_evidence(folder, log, run, date):
    screens = sorted(map(json.loads,(folder/'screens.jsonl').read_text().splitlines()),key=lambda x:x['route'])
    codes = dict(re.findall(r"report unavailable\s*\{\s*route: '([^']+)',\s*reason: '\w+',\s*code: '([0-9A-Z]{5})'",log.read_text()))
    result = dict(run=run,date=date,codes=codes,screens=screens,trial=session['trialCalls'])
    (folder/'ITG2_HTTP.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')

asyncio.run(main())
export_evidence(root,Path(os.environ['ITG_TRIAL_SOCKET']).parent/'server.log',session['run'],datetime.now(timezone.utc).date().isoformat())
# Không đồng nhất phiên Chromium hoàn thành với HTTP đạt.
observed = [json.loads(line) for line in (root/'screens.jsonl').read_text().splitlines()]
selected = set(os.getenv('ITG_SCREEN_ROUTES','').split(',')) - {''}
assert {s['route'] for s in observed} == (selected or {s['route'] for s in screens})
failures = [s['route'] for s in observed if not s.get('matched') or s.get('error') or
            not s['calls'] or any(not 200 <= status < 300 for _,_,status in s['calls'])]
assert not failures, failures
print('Chromium đúng đường dẫn và HTTP thành công',len(observed),'màn hình')
