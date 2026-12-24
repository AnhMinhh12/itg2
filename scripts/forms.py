"""Read only voucher layouts in new tabs. Never submit a form."""
import json, asyncio, subprocess, sys
from playwright.async_api import async_playwright
forms=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
import {byParent} from './src/data/overview.js'
console.log(JSON.stringify(Object.entries(byParent).map(([route,x])=>[route,x.route,x.tabs,x.details])))
"""]))
probe=r"""async ({local,expected})=>{
 const text=e=>e.innerText.replace(/\s+/g,' ').trim().replace(/\s*\*$/,'')
 const els=s=>[...document.querySelectorAll(s)].filter(e=>e.offsetWidth&&e.offsetHeight)
 const tabList=()=>els(local?'button[aria-pressed],button.border-gray-200':'.tab-bar li,.nav-tabs li').filter(e=>text(e)&&text(e).length<60)
 const wait=ms=>new Promise(r=>setTimeout(r,ms))
 for(let i=0;i<16&&!tabList().length;i++) await wait(150)
 await wait(300)
 const labels=()=>els('label').map(e=>{let n=e.cloneNode(true);n.querySelectorAll('input,button,select,textarea').forEach(v=>v.remove());return n.textContent.replace(/\s+/g,' ').trim().replace(/\s*\*$/,'')}).filter(Boolean)
 const rows=()=>els('thead tr').map(r=>[...r.querySelectorAll('th')].filter(e=>e.offsetWidth).map(text)).filter(r=>r.length&&!r.includes('×'))
 let out={hash:location.hash.split('?')[0],tabs:tabList().map(text),labels:labels(),rows:rows(),visited:{}}
 for(let label of [...expected].reverse()){
  const tab=tabList().find(e=>text(e)===label)
  if(!tab)continue
  tab.click()
  await wait(260)
  out.visited[label]={rows:rows(),labels:labels()}
 }
 return out
}"""
async def main():
 async with async_playwright() as p:
  c=(await p.chromium.connect_over_cdp('http://127.0.0.1:19225')).contexts[0]
  local=sys.argv[1]=='local'
  page=await c.new_page()
  try:
   for route,path,tabs,details in forms:
    if '/Vouchers/' in route or len(sys.argv)>2 and route not in sys.argv[2:]:continue
    app='MES' if route.startswith('/MES/') else 'ERP'
    if not local:path=route[4:] if app=='MES' else route
    base='http://127.0.0.1:14173/' if local else 'http://10.0.6.2:1002/Solution/'+app+'/'
    try:
     await page.goto('about:blank')
     await page.goto(base+'#'+path,timeout=16000)
     if not local:
      add=page.locator('div[title="Thêm mới"] > a.menu-grid:visible').first
      await add.wait_for(timeout=12000)
      if page.url.split('#')[-1]!=path:raise RuntimeError('redirect')
      await add.click(timeout=3500)
      await asyncio.sleep(1.2)
     w=await asyncio.wait_for(page.evaluate(probe,dict(local=local,expected=tabs+details)),40)
    except Exception as e:w={'error':type(e).__name__}
    print(json.dumps([route,w],ensure_ascii=False),flush=True)
  finally:await page.close()
asyncio.run(main())
