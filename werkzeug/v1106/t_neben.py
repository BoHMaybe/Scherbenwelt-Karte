import asyncio,os,re,sys,json
from playwright.async_api import async_playwright
S=sys.argv[1];F=sys.argv[2];O=sys.argv[3]
async def main():
  async with async_playwright() as p:
    br=await p.chromium.launch(args=['--js-flags=--max-old-space-size=6144']);ctx=await br.new_context(viewport={'width':1440,'height':1000});await ctx.route(re.compile(r'^https?://'),lambda r:r.abort())
    pg=await ctx.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]));pg.on('dialog',lambda d:asyncio.ensure_future(d.accept()))
    await pg.goto('file://'+os.path.abspath(F),timeout=900000);await pg.wait_for_function("()=>typeof atlas!=='undefined'&&atlas.cities&&atlas.cities.length",timeout=900000);await pg.wait_for_timeout(3000)
    await pg.evaluate("()=>{localStorage.removeItem('scherbenweltCharaktere');$('tabSheets').click()}");await pg.wait_for_timeout(800)
    await pg.evaluate("()=>document.querySelector('[data-v1095sub=charaktere]').click()");await pg.wait_for_timeout(800)
    await pg.evaluate("()=>{V1102.modus='neu'}");await pg.set_input_files('#v1102file',S+'/st7/ddb/ddb.pdf');await pg.wait_for_timeout(1500)
    await pg.evaluate("()=>document.querySelector('.v1102dlg [data-ok]').click()");await pg.wait_for_timeout(800)
    # Altkauf ohne Klasse/Stufe: Fingerabdruck wie V11.05
    r=await pg.evaluate("""()=>{const c=V1102.list[0];v1103JobsSetzen(c,['schmieden','ledern','verzaubern','schriftrollen','angeln']);const N=v1103N(c);N.ap.kaeufe.push({id:'x1',k:'asi',ap:2,x:'Feat Alt',t:'2026-11-30'});
      v1102Changed();return JSON.stringify(v1103PfN(c).ap.k)}""");print('PfN Altkauf:',r)
    await pg.evaluate("()=>{V1102.seite='neben';v911Render()}");await pg.wait_for_timeout(800)
    # Schnellwahl Kalligrafie Grad 5-7, eintragen
    await pg.evaluate("()=>document.querySelector('[data-v1106a=schnell][data-k=schriftrollen][data-p=\"2\"]').click()");await pg.wait_for_timeout(300)
    print('Form nach Schnellwahl:',await pg.evaluate("()=>[document.querySelector('[data-v1103p=schriftrollen]').value,document.querySelector('[data-v1103x=schriftrollen]').value]"))
    await pg.evaluate("()=>document.querySelector('[data-v1103a=plus][data-k=schriftrollen]').click()");await pg.wait_for_timeout(300)
    # Fischtabelle: Zeile, Eingabe
    await pg.evaluate("()=>document.querySelector('[data-v1106a=ezneu][data-k=angeln]').click()");await pg.wait_for_timeout(300)
    await pg.fill('[data-v1106e=\"angeln|fisch|0|2\"]','14');await pg.fill('[data-v1106e=\"angeln|fisch|0|3\"]','Glutbarsch')
    await pg.evaluate("()=>document.querySelector('[data-v1106a=ezneu][data-k=verzaubern][data-e=projA]').click()");await pg.wait_for_timeout(300)
    await pg.fill('[data-v1106e=\"verzaubern|projA|0|0\"]','Langschwert');await pg.fill('[data-v1106e=\"verzaubern|projA|0|5\"]','3/14 Tage')
    print('eig:',await pg.evaluate("()=>JSON.stringify(v1103N(V1102.list[0]).jobs.map(j=>[j.k,j.eig||null,j.log.length]))"))
    print('PfN unverändert durch eig:',await pg.evaluate("()=>JSON.stringify(v1103PfN(V1102.list[0]))"))
    print('Würfel:',await pg.evaluate("()=>[...document.querySelectorAll('.v1103wl')].map(x=>x.textContent)"))
    for k in ['schriftrollen','ledern','angeln','verzaubern','schmieden']:
      await pg.evaluate("k=>{document.querySelectorAll('.v1103job').forEach(j=>{if(j.querySelector('[data-k='+k+']'))j.querySelectorAll('details').forEach(d=>d.open=true)})}",k)
    await pg.wait_for_timeout(300);el=await pg.query_selector('.v1103grid');bb=await el.bounding_box()
    await pg.set_viewport_size({'width':1440,'height':int(bb['height'])+300});await pg.evaluate("()=>document.querySelector('.v1103grid').scrollIntoView()");await el.screenshot(path=O+'/jobs.png');await pg.set_viewport_size({'width':1440,'height':1000})
    # AP
    await pg.evaluate("()=>document.querySelector('[data-v1102s=ap]').click()");await pg.wait_for_timeout(500)
    async def kauf(k,kl,st,x,ap=None):
      await pg.select_option('[data-v1103apk]',k);await pg.wait_for_timeout(300)
      await pg.fill('[data-v1106fkl]',kl);await pg.dispatch_event('[data-v1106fkl]','change');await pg.wait_for_timeout(300)
      if ap is not None: await pg.fill('[data-v1103apn]',str(ap))
      await pg.fill('[data-v1106fst]',str(st));await pg.fill('[data-v1103apx]',x)
      await pg.evaluate("()=>document.querySelector('[data-v1106a=apneu]').click()");await pg.wait_for_timeout(300)
      return await pg.evaluate("()=>document.getElementById('status')?document.getElementById('status').textContent:''")
    print(await kauf('asi','Cleric',4,'Feat War Caster'))
    print(await kauf('asi','Wizard',4,'ASI Int +2'))
    print(await kauf('andere','Wizard',5,'Arcane Recovery'))
    print(await kauf('andere','Wizard',5,'Ritual Casting'))
    print(await kauf('z14','Wizard',5,'Shield'))
    print('AP-Form nach fremder Klasse:',await pg.evaluate("()=>document.querySelector('[data-v1103apn]').value"))
    print(await kauf('z14','Cleric',5,'Bless',ap=2))
    print('Käufe:',await pg.evaluate("()=>JSON.stringify(v1103N(V1102.list[0]).ap.kaeufe.map(x=>[x.k,x.ap,x.kl||'',x.st||0]))"))
    print('Hinweise:',await pg.evaluate("()=>JSON.stringify(v1106Pruef(V1102.list[0]))"))
    print('Diff-Probe:',await pg.evaluate("()=>JSON.stringify(v1103DiffN({jobs:[],ap:{g:3,k:[]}},v1103PfN(V1102.list[0])).map(x=>x.n).slice(-1))"))
    el=await pg.query_selector('.v1102sheet');bb=await el.bounding_box();await pg.set_viewport_size({'width':1440,'height':int(bb['height'])+300});await el.screenshot(path=O+'/ap.png')
    await pg.set_viewport_size({'width':390,'height':900});await pg.wait_for_timeout(400);el=await pg.query_selector('.v1102sheet');bb=await el.bounding_box();await pg.set_viewport_size({'width':390,'height':int(bb['height'])+300});await el.screenshot(path=O+'/ap_mobil.png')
    sw=await pg.evaluate("()=>document.documentElement.scrollWidth");print('scrollWidth mobil',sw)
    print('Fehler:',er[:5]);await br.close()
asyncio.run(main())
