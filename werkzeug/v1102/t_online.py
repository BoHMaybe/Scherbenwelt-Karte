import asyncio,os,re,json,base64,hashlib,time,sys,threading,functools,http.server,socketserver
from playwright.async_api import async_playwright
S=sys.argv[1]
ROOT={'BoHMaybe/scherbenwelt-sl':S+'/sl_t100/','BoHMaybe/scherbenwelt-tisch':S+'/tisch_t100/'}
for n in ['bernd','drew','tink','slevin','haraku','blutaar','gast1','gast2']: ROOT['BoHMaybe/scherbenwelt-'+n]=S+'/rep100/'+n+'/'
ACC={'EIG':{'BoHMaybe/scherbenwelt-bernd':'rw','BoHMaybe/scherbenwelt-tisch':'rw'},'SLR':{'BoHMaybe/scherbenwelt-sl':'r'},'SLG':'all'}
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(Q,directory=S+'/site_t100'));srv.daemon_threads=True;threading.Thread(target=srv.serve_forever,daemon=True).start();URL='http://localhost:%d/'%srv.server_address[1]
N={'put':0,'get':0}
async def api(route):
    rq=route.request;m=re.search(r'/repos/([^/]+/[^/]+)/contents/?([^?]*)',rq.url);repo,path=m.group(1),m.group(2);H={'access-control-allow-origin':'*','content-type':'application/json'}
    tok=(rq.headers.get('authorization') or '').replace('Bearer ','');a=ACC.get(tok);w=rq.method=='PUT'
    if repo not in ROOT or not a or (a!='all' and (repo not in a or (w and a[repo]!='rw'))):return await route.fulfill(status=404 if not w else 403,body='{}',headers=H)
    f=ROOT[repo]+path
    if rq.method=='GET':
        N['get']+=1
        if os.path.isdir(f):
            L=[{'name':x,'path':path+'/'+x,'type':'dir' if os.path.isdir(f+'/'+x) else 'file','sha':hashlib.sha1(open(f+'/'+x,'rb').read()).hexdigest() if os.path.isfile(f+'/'+x) else 'd'} for x in sorted(os.listdir(f))]
            return await route.fulfill(status=200,body=json.dumps(L),headers=H)
        if not os.path.isfile(f):return await route.fulfill(status=404,body='{}',headers=H)
        c=open(f,'rb').read()
        if 'raw' in (rq.headers.get('accept') or ''):return await route.fulfill(status=200,body=c,headers=H)
        return await route.fulfill(status=200,body=json.dumps({'sha':hashlib.sha1(c).hexdigest(),'size':len(c),'content':base64.b64encode(c).decode() if len(c)<1e6 else ''}),headers=H)
    if w:
        N['put']+=1;b=json.loads(rq.post_data);cur=hashlib.sha1(open(f,'rb').read()).hexdigest() if os.path.isfile(f) else None
        if (b.get('sha') or None)!=cur:return await route.fulfill(status=409,body='{}',headers=H)
        c=base64.b64decode(b['content']);os.makedirs(os.path.dirname(f),exist_ok=True);open(f,'wb').write(c)
        return await route.fulfill(status=200,body=json.dumps({'content':{'sha':hashlib.sha1(c).hexdigest()}}),headers=H)
async def login(c,u,pw):
    pg=await c.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]));pg.on('dialog',lambda d:asyncio.ensure_future(d.accept()))
    await pg.goto(URL);await pg.fill('#u',u);await pg.fill('#p',pw);await pg.click('#b')
    await pg.wait_for_function("typeof atlas!=='undefined'&&document.getElementById('swTisch')",timeout=300000);await pg.wait_for_timeout(3500)
    return pg,er
def J(p): return json.load(open(p))
P=S+'/st7/ddb/'
async def sub(pg):
    await pg.evaluate("$('tabSheets').click()");await pg.wait_for_timeout(700);await pg.evaluate("document.querySelector('[data-v1095sub=charaktere]').click()");await pg.wait_for_timeout(2500)
async def upload(pg,f,modus):
    await pg.evaluate("m=>{V1102.modus=m}",modus);await pg.set_input_files('#v1102file',f);await pg.wait_for_timeout(1500)
async def main():
  for f in [S+'/rep100/bernd/boegen/charaktere.json',S+'/rep100/bernd/boegen/charakter-frei.json']:
    if os.path.exists(f): os.remove(f)
  F0=S+'/sl_t100/online/freigaben.json'
  if os.path.exists(F0):
    o=J(F0);[v.pop(k) for v in o.get('boegen',{}).values() for k in [k for k in v if k.startswith('charaktere:')]];json.dump(o,open(F0,'w'))
  async with async_playwright() as p:
    b=await p.chromium.launch()
    cb=await b.new_context(**p.devices['iPhone 13']);await cb.route('https://api.github.com/**',api)
    pb,eb=await login(cb,'bernd','pw-bernd-test');await sub(pb)
    await pb.screenshot(path=S+'/v1102/o_b0.png')
    await upload(pb,P+'ddb.pdf','neu');await pb.screenshot(path=S+'/v1102/o_b1_dlg.png');await pb.evaluate("document.querySelector('.v1102dlg [data-ok]').click()");await pb.wait_for_timeout(1000)
    await pb.evaluate("v1102Save()");await pb.wait_for_timeout(2500)
    C=J(S+'/rep100/bernd/boegen/charaktere.json');print('Spieler-Repo:',[(c['name'],len(c['d']['f']),len(c['d']['z'])) for c in C['charaktere']],'von',C['von'])
    await pb.wait_for_timeout(1500);print(' Stempel:',await pb.evaluate("($('v1102stamp')||{}).innerText"),'| ok',await pb.evaluate("JSON.stringify(V1102.ok)"))
    await pb.screenshot(path=S+'/v1102/o_b2_bogen.png',full_page=True)
    await pb.evaluate("()=>{const b=[...document.querySelectorAll('.v1102sheet .swdbtn')].find(x=>/Initiative/.test(x.title));b.click()}");await pb.wait_for_timeout(400);await pb.evaluate("document.querySelector('.swdlg [data-go]').click()");await pb.wait_for_timeout(3500)
    print(' Wurf:',await pb.evaluate("V1100.log[0].l+': '+V1100.log[0].e"))
    # laufende Werte + Nebenjob-Platzhalter
    await pb.fill('[data-v1102l=CurrentHP]','31');await pb.dispatch_event('[data-v1102l=CurrentHP]','change')
    await pb.evaluate("()=>{V1102.list[0].neben=[{name:'Test-Nebenjob',stufe:2}];v1102Changed()}")
    await pb.evaluate("()=>document.querySelector('[data-v1102s=zauber]').click()");await pb.wait_for_timeout(300);await pb.evaluate("()=>{document.querySelector('[data-v1102vorb]').click()}");await pb.wait_for_timeout(200)
    await pb.screenshot(path=S+'/v1102/o_b3_zauber.png');await pb.evaluate("v1102Save()");await pb.wait_for_timeout(2500)
    # SL
    cs=await b.new_context(viewport={'width':1440,'height':900});await cs.route('https://api.github.com/**',api)
    ps,es=await login(cs,'sl','pw-sl-test');await sub(ps);await ps.wait_for_timeout(4000)
    print('SL Reiter:',await ps.evaluate("$('tabSheets').textContent+' | '+[...document.querySelectorAll('[data-v1095sub]')].map(b=>b.textContent).join(' ')"))
    await ps.select_option('#v1102z','bernd');await ps.wait_for_timeout(3500)
    print(' SL sieht:',await ps.evaluate("[V1102.list.map(c=>c.name),($('v1102stamp')||{}).innerText]"))
    await ps.screenshot(path=S+'/v1102/o_s1.png')
    await ps.evaluate("document.querySelector('#v1102stamp [data-v1097a=frei]').click()");await ps.wait_for_timeout(3500)
    F=J(S+'/sl_t100/online/freigaben.json');print(' Freigabe:',{k:v['fp'] for k,v in F['boegen'].get('bernd',{}).items() if k.startswith('charaktere')},'| frei-Datei:',list(J(S+'/rep100/bernd/boegen/charakter-frei.json')['frei'].keys()))
    print(' SL Stempel:',await ps.evaluate("($('v1102stamp')||{}).innerText"))
    # Spieler: freigegeben
    await pb.evaluate("V1097.frT=0;V1102.geladen=null;v911Render()");await pb.wait_for_timeout(4000)
    await pb.evaluate("()=>document.querySelector('[data-v1102s=bogen]').click()");await pb.wait_for_timeout(1500)
    print('Spieler Stempel:',await pb.evaluate("($('v1102stamp')||{}).innerText"),'| ok',await pb.evaluate("JSON.stringify(V1102.ok)"))
    await pb.evaluate("()=>{const b=[...document.querySelectorAll('.v1102sheet .swdbtn')].find(x=>/Initiative/.test(x.title));b.click()}");await pb.wait_for_timeout(400);await pb.evaluate("document.querySelector('.swdlg [data-go]').click()");await pb.wait_for_timeout(3500)
    print(' Wurf freigegeben:',await pb.evaluate("V1100.log[0].l+': '+V1100.log[0].e"))
    # Update
    await upload(pb,P+'ddb_upd.pdf','upd');print(' Update-Dialog:',(await pb.evaluate("document.querySelector('.v1102dlg').innerText"))[:900])
    await pb.screenshot(path=S+'/v1102/o_b4_upd.png');await pb.evaluate("document.querySelector('.v1102dlg [data-ok]').click()");await pb.wait_for_timeout(800);await pb.evaluate("v1102Save()");await pb.wait_for_timeout(3000)
    c=J(S+'/rep100/bernd/boegen/charaktere.json')['charaktere'][0];print(' nach Update: Klasse',c['d']['f']['CLASS LEVEL'],'MaxHP',c['d']['f']['MaxHP'],'GP',c['d']['f']['GP'],'lokal',c['lokal'],'neben',c['neben'])
    print(' Stempel:',await pb.evaluate("($('v1102stamp')||{}).innerText"),'| seit:',(await pb.evaluate("($('v1102seit')||{}).innerText"))[:400])
    await pb.screenshot(path=S+'/v1102/o_b5_nachupd.png',full_page=False)
    # SL: Änderungsliste, zurücksetzen
    await ps.evaluate("V1097.frT=0;V1097.offenT=0;V1102.geladen=null;v911Render()");await ps.wait_for_timeout(1000);await ps.select_option('#v1102z','bernd');await ps.wait_for_timeout(4000)
    print('SL Änderungen:',(await ps.evaluate("($('v1102seit')||{}).innerText"))[:500]);await ps.screenshot(path=S+'/v1102/o_s2.png')
    await ps.evaluate("document.querySelector('[data-v1102a=zurueck]').click()");await ps.wait_for_timeout(800);await ps.evaluate("v1102Save()");await ps.wait_for_timeout(3000)
    c=J(S+'/rep100/bernd/boegen/charaktere.json')['charaktere'][0];print(' nach Zurücksetzen: Klasse',c['d']['f']['CLASS LEVEL'],'MaxHP',c['d']['f']['MaxHP'],'lokal',c['lokal'],'neben',c['neben'])
    await ps.wait_for_timeout(1500);print(' SL Stempel:',await ps.evaluate("($('v1102stamp')||{}).innerText"))
    print('Fehler Spieler',eb[:4],'SL',es[:4]);await b.close()
asyncio.run(main())
