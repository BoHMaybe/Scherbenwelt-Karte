import asyncio,os,re,sys,json
from playwright.async_api import async_playwright
S=sys.argv[1];F=sys.argv[2]
async def main():
  async with async_playwright() as p:
    br=await p.chromium.launch(args=['--js-flags=--max-old-space-size=6144']);ctx=await br.new_context(viewport={'width':1440,'height':1000},accept_downloads=True);await ctx.route(re.compile(r'^https?://'),lambda r:r.abort())
    pg=await ctx.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]));pg.on('dialog',lambda d:asyncio.ensure_future(d.accept()))
    await pg.goto('file://'+os.path.abspath(F),timeout=900000);await pg.wait_for_function("()=>typeof atlas!=='undefined'&&atlas.cities&&atlas.cities.length",timeout=900000);await pg.wait_for_timeout(3000)
    await pg.evaluate("()=>{localStorage.removeItem('scherbenweltCharaktere');$('tabSheets').click()}");await pg.wait_for_timeout(800)
    await pg.evaluate("()=>document.querySelector('[data-v1095sub=charaktere]').click()");await pg.wait_for_timeout(800)
    await pg.evaluate("()=>{V1102.modus='neu'}");await pg.set_input_files('#v1102file',S+'/st7/ddb/ddb.pdf');await pg.wait_for_timeout(1500)
    await pg.evaluate("()=>{for(const k of ['schmieden','alchemie','gift'])document.querySelector('[data-v1103job='+k+']').click()}");await pg.screenshot(path=S+'/v1106/l_dlg.png')
    await pg.evaluate("()=>document.querySelector('.v1102dlg [data-ok]').click()");await pg.wait_for_timeout(800)
    print('Jobs:',await pg.evaluate("()=>JSON.stringify(V1102.list[0].neben)"))
    await pg.evaluate("()=>document.querySelector('[data-v1102s=neben]').click()");await pg.wait_for_timeout(500)
    async def plus(k,n,x,t=None):
      await pg.fill('[data-v1103p='+k+']',str(n));await pg.fill('[data-v1103x='+k+']',x)
      if t: await pg.fill('[data-v1103t='+k+']',t)
      await pg.evaluate("k=>document.querySelector('[data-v1103a=plus][data-k='+k+']').click()",k);await pg.wait_for_timeout(300)
    await plus('schmieden',60,'Langschwert','2026-11-20');await plus('schmieden',45,'Ritterrüstung','2026-11-25')
    await plus('alchemie',250,'Altbestand','2026-11-26');await plus('gift',255,'Altbestand','2026-11-27');await plus('alchemie',7,'Tränke heute')
    print('Stand:',await pg.evaluate("()=>JSON.stringify(v1103Stand(V1102.list[0]).liste.map(x=>[x.J.n,x.pts,x.roh,x.lv,x.gm,x.heute,x.lim]))"),'Slot',await pg.evaluate("()=>v1103Stand(V1102.list[0]).slot"))
    await pg.screenshot(path=S+'/v1106/l_neben.png',full_page=True)
    await pg.evaluate("()=>document.querySelector('[data-v1102s=ap]').click()");await pg.wait_for_timeout(400)
    await pg.select_option('[data-v1103apk]','asi');await pg.wait_for_timeout(300);await pg.fill('[data-v1106fkl]','Cleric');await pg.fill('[data-v1106fst]','4');await pg.fill('[data-v1103apx]','Feat Tough');await pg.evaluate("()=>document.querySelector('[data-v1106a=apneu]').click()");await pg.wait_for_timeout(300)
    print('AP:',await pg.evaluate("()=>JSON.stringify(V1102.list[0].neben.ap)"))
    await pg.screenshot(path=S+'/v1106/l_ap.png',full_page=True)
    await pg.evaluate("()=>document.querySelector('[data-v1102s=bogen]').click()");await pg.wait_for_timeout(400)
    print('Mini:',await pg.evaluate("()=>(document.querySelector('.v1103mini')||{}).innerText"))
    # Update mit PDF: Nebenjobs bleiben
    await pg.evaluate("()=>{V1102.modus='upd'}");await pg.set_input_files('#v1102file',S+'/st7/ddb/ddb_upd.pdf');await pg.wait_for_timeout(1500);await pg.evaluate("()=>document.querySelector('.v1102dlg [data-ok]').click()");await pg.wait_for_timeout(500)
    print('nach Update Jobs/AP gleich:',await pg.evaluate("()=>[V1102.list[0].d.f['CLASS LEVEL'],v1103Aktiv(V1102.list[0]).length,V1102.list[0].neben.ap.kaeufe.length,V1102.list[0].neben.jobs[0].log.length]"))
    # Datei sichern
    async with pg.expect_download() as dl:
      await pg.evaluate("()=>document.querySelector('[data-v1103a=datei]').click()")
    d=await dl.value;fp=S+'/v1106/'+d.suggested_filename;await d.save_as(fp);print('Datei:',d.suggested_filename,os.path.getsize(fp))
    # ohne Bogen
    await pg.evaluate("()=>document.querySelector('[data-v1103a=ohne]').click()");await pg.wait_for_timeout(400);await pg.fill('#v1103name','Bruder Kessel');await pg.evaluate("()=>document.querySelector('[data-v1103job=angeln]').click()")
    await pg.screenshot(path=S+'/v1106/l_ohne_dlg.png');await pg.evaluate("()=>document.querySelector('.v1102dlg [data-ok]').click()");await pg.wait_for_timeout(800)
    print('Liste:',await pg.evaluate("()=>V1102.list.map(c=>[v1102Name(c),v1103Ohne(c),v1103Aktiv(c).map(j=>j.k)])"))
    await pg.screenshot(path=S+'/v1106/l_ohne.png')
    # Datei einlesen: ersten löschen, dann einlesen
    await pg.evaluate("()=>{V1102.cur=V1102.list[0].id;v911Render()}");await pg.wait_for_timeout(300);await pg.evaluate("()=>document.querySelector('[data-v1102a=del]').click()");await pg.wait_for_timeout(400)
    await pg.set_input_files('#v1103file',fp);await pg.wait_for_timeout(800);print('Einlese-Dialog:',(await pg.evaluate("()=>document.querySelector('.v1102dlg').innerText"))[:200])
    await pg.evaluate("()=>document.querySelector('.v1102dlg [data-ok]').click()");await pg.wait_for_timeout(500)
    print('nach Einlesen:',await pg.evaluate("()=>V1102.list.map(c=>[v1102Name(c),c.d.f['CLASS LEVEL'],v1103Aktiv(c).map(j=>j.k),(c.lokal.w||{}).CurrentHP])"))
    print('Fehler:',er[:5]);await br.close()
asyncio.run(main())
