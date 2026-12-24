import asyncio,json,sys,os
from playwright.async_api import async_playwright
menu={x['i']:x for x in json.load(open('scripts/screens.json'))}
js=r"""async report=>{
const all=(s,e=document)=>[...e.querySelectorAll(s)],vis=e=>e.offsetWidth&&e.offsetHeight&&getComputedStyle(e).visibility!='hidden',txt=e=>e.innerText.replace(/\s+/g,' ').trim()
const rows=()=>all('thead tr').filter(vis).map(r=>all('th,td',r).filter(vis).map(txt)).filter(r=>r.some(t=>t&&!/^[~×# ]+$/.test(t)))
const sleep=()=>new Promise(r=>setTimeout(r,130))
for(let i=0;i<33;i++){if(rows().length||all('button,a').some(e=>vis(e)&&/^xem báo cáo$/i.test(txt(e))))break;await sleep()}
await sleep()
let labels=all('label').filter(vis).map(txt).filter(t=>t&&t.length<75)
const tabs=()=>all('[role=tab],.nav-tabs li,.k-tabstrip-items li,.tab-bar li,.tab-bar button,button[data-tab]').filter(vis).map(txt)
let before=tabs(),types=all('input,select,textarea').filter(vis).map(e=>e.type)
let btn=all('button,a').find(e=>vis(e)&&/^xem báo cáo$/i.test(txt(e)))
if(report&&btn){btn.click();for(let i=0;i<70&&!rows().length;i++)await sleep();await sleep()}
return {messages:all('[role=alert],.toast-error,.alert-danger').filter(vis).map(txt).map(x=>x.slice(0,120)),alerts:all(".alert,.toast-message,.k-notification,.validation-summary-errors,.modal-title").filter(vis).map(txt).map(x=>x.slice(0,120)),before,types,after:tabs(),spans:all('thead tr').filter(vis).map(e=>all('th,td',e).filter(vis).map(c=>[c.colSpan,c.rowSpan])),hash:location.hash,title:document.title,labels,clicked:!!btn&&report,rows:rows(),ids:all('thead').filter(vis).map(e=>e.closest('table').id)}
}"""
async def main():
 async with async_playwright() as p:
  b=await p.chromium.connect_over_cdp('http://127.0.0.1:19225');c=b.contexts[0]
  q=iter(map(int,sys.argv[1:]) if sys.argv[1:] else menu)
  async def worker():
   a,l=await c.new_page(),await c.new_page()
   async def get(page,url,report):
    try:
     url=url.replace("/#","/?ui_check="+str(i)+"#")
     await page.goto('about:blank')
     await page.goto(url,wait_until='load',timeout=18000)
     probe=js
     if ':14173/' in url:
      probe=js.replace('i<70','i<510').replace('i<33','i<14')
     w=await asyncio.wait_for(page.evaluate(probe,report),80)
     w['preview']=await page.locator('text=Chỉ hiển thị cấu trúc').count()
     w['api']=await page.evaluate("performance.getEntriesByType('resource').filter(e=>e.name.includes('/api/reports/')).map(e=>e.responseStatus)")
     w['http']=await page.evaluate("performance.getEntriesByType('resource').filter(e=>e.name.includes('/api/')&&e.responseStatus>=400).map(e=>e.responseStatus)")
     return w
    except Exception as ex:return dict(error=str(ex)[:90])
   for i in q:
    x=menu[i];s='http://10.0.6.2:1002/Solution/'+x['app']+'/#'+x.get('sourceRoute',x['route']);t='http://127.0.0.1:14173/#'+x['route'];r=x['kind']=='report'
    u,v=await asyncio.gather(get(a,s,r) if not os.getenv('LOCAL_ONLY') else asyncio.sleep(0,result={}),get(l,t,r) if not os.getenv('SOURCE_ONLY') else asyncio.sleep(0,result={}))
    print(json.dumps([i,u,v],ensure_ascii=False),flush=True)
   await a.close();await l.close()
  await asyncio.gather(*(worker() for _ in range(3 if os.getenv('LOCAL_ONLY') else 1)))
asyncio.run(main())
