import asyncio,os,re,sys,json
from playwright.async_api import async_playwright
S=sys.argv[1];F=sys.argv[2]
async def main():
  async with async_playwright() as p:
    br=await p.chromium.launch(args=['--js-flags=--max-old-space-size=6144']);ctx=await br.new_context(viewport={'width':1440,'height':1000});await ctx.route(re.compile(r'^https?://'),lambda r:r.abort())
    pg=await ctx.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]));pg.on('dialog',lambda d:asyncio.ensure_future(d.accept()))
    await pg.goto('file://'+os.path.abspath(F),timeout=900000);await pg.wait_for_function("()=>typeof atlas!=='undefined'&&atlas.cities&&atlas.cities.length",timeout=900000);await pg.wait_for_timeout(3000)
    await pg.evaluate("()=>{localStorage.removeItem('scherbenweltCharaktere');$('tabSheets').click()}");await pg.wait_for_timeout(800)
    await pg.evaluate("()=>document.querySelector('[data-v1095sub=charaktere]').click()");await pg.wait_for_timeout(800)
    await pg.evaluate("()=>{V1102.modus='neu'}");await pg.set_input_files('#v1102file',S+'/st7/ddb/ddb.pdf');await pg.wait_for_timeout(1500)
    await pg.evaluate("()=>document.querySelector('.v1102dlg [data-ok]').click()");await pg.wait_for_timeout(800)
    await pg.select_option('#v1102lay','klasse');await pg.wait_for_timeout(800)
    async def shot(name):
      await pg.evaluate("()=>document.querySelector('.v1104pg').scrollIntoView()");el=await pg.query_selector('.v1104pg');bb=await el.bounding_box()
      await pg.set_viewport_size({'width':1440,'height':int(bb['height'])+300});await pg.wait_for_timeout(200);await pg.evaluate("()=>document.querySelector('.v1104pg').scrollIntoView()");await el.screenshot(path=S+'/v1105/'+name+'.png');await pg.set_viewport_size({'width':1440,'height':1000});print(name,int(bb['height']))
    for k in ['k1','k2','k3']:
      await pg.evaluate("k=>document.querySelector('[data-v1102s='+k+']').click()",k);await pg.wait_for_timeout(600);await shot('kleriker_'+k)
    await pg.evaluate("()=>document.querySelector('[data-v1102s=k1]').click()");await pg.wait_for_timeout(400)
    print('Ressourcen:',await pg.evaluate("()=>[...document.querySelectorAll('.v1105res .v1105rl')].map(x=>x.textContent)"))
    await pg.evaluate("()=>{const i=document.querySelector('[data-v1105r]');i.click()}");await pg.wait_for_timeout(200)
    await pg.fill('[data-v1105k=\"k:Deity\"]','Testgott');await pg.dispatch_event('[data-v1105k=\"k:Deity\"]','change')
    await pg.evaluate("()=>document.querySelector('[data-v1105a=kurz]').click()");await pg.wait_for_timeout(300)
    print('lokal:',await pg.evaluate("()=>JSON.stringify({k:V1102.list[0].lokal.k,res:V1102.list[0].lokal.res})"))
    for kl in ['moench','kaempfer','zauberer','hexenmeister','waldlaeufer','barbar']:
      await pg.select_option('[data-v1105k=_klasse]',kl);await pg.wait_for_timeout(700)
      await pg.evaluate("()=>{const b=document.querySelector('[data-v1102s=k1]');if(b)b.click()}");await pg.wait_for_timeout(400)
      await pg.evaluate("()=>document.querySelector('.v1105c-klasse').scrollIntoView()");el=await pg.query_selector('.v1105c-klasse');await el.screenshot(path=S+'/v1105/sek_'+kl+'.png')
    print('Fehler:',er[:5]);await br.close()
asyncio.run(main())
