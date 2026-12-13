"""Capture board screenshots. Run: python3 -m http.server 8765 & python3 tools/capture.py"""
import asyncio, os
from playwright.async_api import async_playwright
CHROME=os.environ.get('CHROME','/home/ubuntu/.local/bin/google-chrome')
B='http://localhost:8765'
SHOTS=[('dashboard','dashboard',''),('map','map',''),('telemetry','telemetry',''),('alerts','alerts',''),('assets','assets',''),('operators','operators',''),('maintenance','maintenance',''),('ledger','ledger',''),
 ('assets_loading','assets','loading'),('assets_empty','assets','empty'),('assets_error','assets','error'),('map_error','map','error')]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':1600,'height':1000},device_scale_factor=1.5)
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:m.type=='error' and errs.append(m.text))
        for name,route,st in SHOTS:
            await pg.goto(f'{B}/index.html?state={st or "live"}#/{route}');await pg.reload()
            await pg.wait_for_timeout(5000 if route=='map' else 1500)
            await pg.screenshot(path=f'board/screens/{name}.png')
        await pg.goto(f'{B}/index.html#/assets');await pg.reload();await pg.wait_for_timeout(1200)
        await pg.click('tr[data-id="EX-204"]');await pg.wait_for_timeout(700);await pg.screenshot(path='board/screens/asset_detail.png')
        await pg.goto(f'{B}/index.html#/dashboard');await pg.reload();await pg.wait_for_timeout(1200)
        await pg.click('#tenant');await pg.wait_for_timeout(400);await pg.screenshot(path='board/screens/tenant.png')
        bp=await b.new_page(viewport={'width':2400,'height':1400},device_scale_factor=1)
        bp.on('pageerror',lambda e:errs.append(str(e)))
        await bp.goto(f'{B}/board.html');await bp.wait_for_timeout(2500)
        await bp.evaluate("document.querySelectorAll('img').forEach(i=>i.loading='eager')");await bp.wait_for_timeout(2500)
        await bp.screenshot(path='board/gantry-fleet-os-board.png',full_page=True)
        print('errors:',errs);await b.close()
asyncio.run(main())
