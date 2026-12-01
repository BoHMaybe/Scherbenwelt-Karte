import asyncio,sys,os,threading,functools,http.server,socketserver,re
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(Q,directory=os.path.abspath('web101')));srv.daemon_threads=True;threading.Thread(target=srv.serve_forever,daemon=True).start();URL='http://127.0.0.1:%d/'%srv.server_address[1]
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch()
        ctx=await br.new_context(**p.devices['iPhone 13']);await ctx.route(re.compile(r'^https?://(?!127\.0\.0\.1)'),lambda r:r.abort())
        pg=await ctx.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)[:200]))
        await pg.goto(URL);await pg.wait_for_function("()=>typeof atlas!=='undefined'&&atlas.cities&&atlas.cities.length",timeout=300000);await pg.wait_for_timeout(2500)
        await pg.evaluate("()=>{$('tabSheets').click();const d=document.createElement('div');d.id='t1101';d.style.cssText='position:fixed;inset:0;overflow:auto;z-index:99999;background:#f6eedb;padding:10px';d.innerHTML='<div class=\"v1086sheet\">'+v1097HeerCard(atlas.besitz.blutaar.heere[0],'blutaar',false)+'</div>';document.body.appendChild(d)}")
        await pg.wait_for_timeout(500);el=await pg.query_selector('#t1101')
        t=await pg.evaluate("()=>document.getElementById('t1101').innerText");print('Faktoren je Lage' in t, 'Lange Belagerung' in t)
        await pg.evaluate("()=>{const s=[...document.querySelectorAll('#t1101 .v1097sub')].find(x=>/Kampfkraft/.test(x.textContent));s.scrollIntoView()}");await pg.screenshot(path='v1101/heer_spieler.png')
        print('Fehler',er[:3]);await br.close()
        br=await p.chromium.launch(args=['--js-flags=--max-old-space-size=6144']);pg=await br.new_page();await pg.route(re.compile(r'^https?://'),lambda r:r.abort())
        await pg.goto('file://'+os.path.abspath('out/Scherbenwelt_Atlas_Arbeitsstand_v11_01.html'),timeout=900000);await pg.wait_for_function("()=>typeof atlas!=='undefined'&&atlas.cities&&atlas.cities.length",timeout=900000);await pg.wait_for_timeout(3000)
        print('SL Kämpfen wie CU-A01:',await pg.evaluate("()=>{const a=forceIndex.army.get('CU-A01');const x=v1zxEff(a);return x?x.cur:null}"),' FH-0503:',await pg.evaluate("()=>{const x=v1zxEff(forceIndex.army.get('FH-0503'));return x?[x.cur,x.sit.length]:null}"),await pg.evaluate("()=>{const h=v1097HeerDaten(forceIndex.army.get('FH-0503'));return h.kk?h.kk.sit.slice(0,3).map(s=>[s[1],Math.round(s[4])]):null}"))
        await br.close()
asyncio.run(main())
