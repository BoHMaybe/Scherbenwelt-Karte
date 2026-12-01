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
    await pg.evaluate("()=>{for(const k of ['schmieden','angeln'])document.querySelector('[data-v1103job='+k+']').click()}");await pg.evaluate("()=>document.querySelector('.v1102dlg [data-ok]').click()");await pg.wait_for_timeout(800)
    await pg.evaluate("()=>{const c=V1102.list[0];c.neben.jobs[0].log.push({t:'2026-11-30',p:30,x:'Test'});v1102Changed()}")
    print('Optionen:',await pg.evaluate("()=>[...document.querySelectorAll('#v1102lay option')].map(o=>o.textContent)"))
    for L,pages in [('p24',['s1','s2','neben']),('p14',['s1','s2','s3','ap']),('alt',['s1','neben'])]:
      await pg.select_option('#v1102lay',L);await pg.wait_for_timeout(700)
      for sk in pages:
        await pg.evaluate("k=>document.querySelector('[data-v1102s='+k+']').click()",sk);await pg.wait_for_timeout(600)
        await pg.evaluate("()=>document.querySelector('.v1104pg').scrollIntoView()");await pg.wait_for_timeout(200)
        el=await pg.query_selector('.v1104pg');bb=await el.bounding_box();print(L,sk,'Höhe',int(bb['height']),'Würfel',await pg.evaluate("()=>document.querySelectorAll('.v1104pg .swdbtn').length"))
        await pg.set_viewport_size({'width':1440,'height':int(bb['height'])+400});await pg.wait_for_timeout(200);await pg.evaluate("()=>document.querySelector('.v1104pg').scrollIntoView()");await pg.wait_for_timeout(200)
        await el.screenshot(path=S+'/v1104/d_'+L+'_'+sk+'.png');await pg.set_viewport_size({'width':1440,'height':1000})
    # laufende Werte im Layout
    await pg.select_option('#v1102lay','p24');await pg.wait_for_timeout(500);await pg.evaluate("()=>document.querySelector('[data-v1102s=s1]').click()");await pg.wait_for_timeout(300)
    await pg.fill('.v1104pg [data-v1102l=CurrentHP]','29');await pg.dispatch_event('.v1104pg [data-v1102l=CurrentHP]','change')
    await pg.evaluate("()=>document.querySelector('[data-v1102s=s2]').click()");await pg.wait_for_timeout(300);await pg.evaluate("()=>{document.querySelector('.v1104pg [data-v1102vorb]').click();document.querySelector('.v1104pg [data-v1102slot]').click()}");await pg.wait_for_timeout(200)
    print('lokal:',await pg.evaluate("()=>JSON.stringify(V1102.list[0].lokal)"),'layout',await pg.evaluate("()=>V1102.list[0].layout"))
    await pg.select_option('#v1102lay','ddb');await pg.wait_for_timeout(500);print('zurück ddb Seite:',await pg.evaluate("()=>V1102.seite"),(await pg.query_selector('.v1102p1')) is not None)
    print('Fehler:',er[:5]);await br.close()
asyncio.run(main())
