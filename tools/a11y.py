"""Contrast, focus and target-size checks for every prototype screen. Usage: python3 tools/a11y.py"""
import asyncio,os,json
from playwright.async_api import async_playwright
B='http://localhost:8765'
R=['dashboard','map','telemetry','alerts','assets','operators','maintenance','ledger','system']
JS=r"""()=>{
const P=c=>{const m=c.match(/rgba?\(([^)]+)\)/);if(!m)return null;const v=m[1].split(/[, \/]+/).map(Number);return [v[0],v[1],v[2],v[3]===undefined?1:v[3]]};
const L=([r,g,b])=>{const f=x=>{x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)};return .2126*f(r)+.7152*f(g)+.0722*f(b)};
const over=(t,b)=>[0,1,2].map(i=>t[i]*t[3]+b[i]*(1-t[3])).concat(1);
const bg=e=>{const st=[];for(let n=e;n&&n.nodeType===1;n=n.parentElement){const c=P(getComputedStyle(n).backgroundColor);if(c&&c[3]>0){st.push(c);if(c[3]===1)break}}let b=[10,12,13,1];for(const c of st.reverse())b=over(c,b);return b};
const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&+s.opacity>0};
const out={contrast:[],small:[],noname:[],nofocus:[]};const seen=new Set();
const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
while(w.nextNode()){const t=w.currentNode,e=t.parentElement;if(!t.textContent.trim()||!vis(e)||e.closest('.maplibregl-map,[aria-hidden=true],svg'))continue;
 const s=getComputedStyle(e);let fg=P(s.color);if(!fg)continue;const b=bg(e);fg=over(fg,b);const a=L(fg),c=L(b),cr=(Math.max(a,c)+.05)/(Math.min(a,c)+.05);
 const px=parseFloat(s.fontSize),big=px>=24||(px>=18.66&&+s.fontWeight>=700),dis=e.closest('[disabled],[aria-disabled=true],.dis');
 if(!dis&&cr<(big?3:4.5)){const k=s.color+'|'+b.map(Math.round).join(',');if(!seen.has(k)){seen.add(k);out.contrast.push(cr.toFixed(2)+' '+px+'px '+s.color+' "'+t.textContent.trim().slice(0,28)+'" .'+e.className)}}}
document.querySelectorAll('button,a[href],input,select,[tabindex]:not([tabindex="-1"])').forEach(e=>{if(!vis(e)||e.closest('.maplibregl-map,.specimens'))return;const r=(e.tagName==='INPUT'&&e.closest('label')||e).getBoundingClientRect();
 if(r.width<24||r.height<24)out.small.push(Math.round(r.width)+'x'+Math.round(r.height)+' '+(e.textContent.trim().slice(0,20)||e.id||e.className));
 if(!(e.textContent.trim()||e.getAttribute('aria-label')||e.getAttribute('title')||e.placeholder))out.noname.push(e.outerHTML.slice(0,80))});
document.querySelectorAll('[data-id],[data-alert],[data-set],[data-f],[data-toggle],[data-v],[data-t],[data-go],[data-ack],[data-svc],[data-toast]').forEach(e=>{if(vis(e)&&e.tabIndex<0&&!e.closest('.maplibregl-map'))out.nofocus.push(e.tagName+'.'+e.className)});
out.small=[...new Set(out.small)];out.nofocus=[...new Set(out.nofocus)];return out}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME','/home/ubuntu/.local/bin/google-chrome'),args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':1600,'height':1000});tot=0;SEEN=set()
        await pg.goto(B+'/index.html');await pg.wait_for_timeout(800)
        for r in R:
            for v in (['live'] if r=='system' else ['live','loading','empty','error']):
                await pg.evaluate(f"location.hash='#/{r}'");await pg.wait_for_timeout(150)
                if r!='system':await pg.click(f'[data-v={v}]')
                await pg.wait_for_timeout(2500 if r=='map' and v=='live' else 150)
                if r=='assets' and v=='live':await pg.click('tr[data-id]');await pg.wait_for_timeout(500)
                o=await pg.evaluate(JS);n=sum(len(x) for x in o.values());tot+=n
                for k,x in o.items():
                    for y in x:
                        if (k,y) not in SEEN:SEEN.add((k,y));print(r,v,k,y)
            if r!='system':await pg.click('[data-v=live]')
        # keyboard: every tab stop must show a focus indicator
        await pg.evaluate("location.hash='#/dashboard'");await pg.wait_for_timeout(300);bad=[];stops=0
        for r in R:
            await pg.evaluate(f"location.hash='#/{r}'");await pg.wait_for_timeout(1500 if r=='map' else 200)
            await pg.evaluate("document.activeElement.blur()");first=None
            for _ in range(140):
                await pg.keyboard.press('Tab')
                i=await pg.evaluate("(()=>{const e=document.activeElement;if(!e||e===document.body)return null;const s=getComputedStyle(e.tagName==='INPUT'&&e.closest('label')||e);return [e.tagName+'.'+e.className+'#'+e.id+':'+e.textContent.trim().slice(0,16),(s.outlineStyle!=='none'&&parseFloat(s.outlineWidth)>=2)||s.boxShadow!=='none',!!e.closest('.maplibregl-map')]})()")
                if not i:break
                if first is None:first=i[0]
                elif i[0]==first:break
                stops+=1
                if not i[1] and not i[2]:bad.append(r+' '+i[0])
        print('tab stops',stops,'without focus indicator',sorted(set(bad)))
        # keyboard operation
        await pg.evaluate("location.hash='#/assets'");await pg.wait_for_timeout(300)
        await pg.focus('tr[data-id]');await pg.keyboard.press('Enter');await pg.wait_for_timeout(500)
        print('Enter opens asset drawer',await pg.evaluate("document.querySelector('#drawer').classList.contains('open')"))
        await pg.keyboard.press('Escape');await pg.wait_for_timeout(300)
        print('Escape closes drawer',not await pg.evaluate("document.querySelector('#drawer').classList.contains('open')"))
        await pg.keyboard.press('/');print('/ focuses search',await pg.evaluate("document.activeElement.id"))
        await pg.set_viewport_size({'width':1280,'height':800});await pg.wait_for_timeout(300);ov=[]
        for r in R:
            await pg.evaluate(f"location.hash='#/{r}'");await pg.wait_for_timeout(300)
            if await pg.evaluate("(()=>{const m=document.querySelector('.main'),t=document.querySelector('.top');return m.scrollWidth>m.clientWidth||t.scrollWidth>t.clientWidth||document.documentElement.scrollWidth>innerWidth})()"):ov.append(r)
        await pg.evaluate("document.activeElement.blur()");await pg.keyboard.press('/')
        print('1280 overflow',ov,'/ focuses search at 1280',await pg.evaluate("document.activeElement.id"))
        print('issues',len(SEEN)+len(set(bad))+len(ov));await b.close()
asyncio.run(main())
