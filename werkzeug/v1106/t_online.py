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
ST="(document.getElementById('v1102stamp')||{innerText:''}).innerText.split('\\n')[0]"
SEIT="(document.getElementById('v1102seit')||{innerText:''}).innerText"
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
    await upload(pb,P+'ddb.pdf','neu')
    await pb.evaluate("()=>{for(const k of ['schmieden','angeln'])document.querySelector('[data-v1103job='+k+']').click()}");await pb.evaluate("document.querySelector('.v1102dlg [data-ok]').click()");await pb.wait_for_timeout(800)
    await pb.evaluate("v1102Save()");await pb.wait_for_timeout(2500)
    C=J(S+'/rep100/bernd/boegen/charaktere.json');print('Repo:',[(c['name'],[j['k'] for j in c['neben']['jobs']]) for c in C['charaktere']])
    cs=await b.new_context(viewport={'width':1440,'height':900});await cs.route('https://api.github.com/**',api)
    ps,es=await login(cs,'sl','pw-sl-test');await sub(ps);await ps.wait_for_timeout(3000);await ps.select_option('#v1102z','bernd');await ps.wait_for_timeout(3500)
    await ps.evaluate("document.querySelector('#v1102stamp [data-v1097a=frei]').click()");await ps.wait_for_timeout(3500)
    print('SL freigegeben:',await ps.evaluate(ST),'| frei n:',J(S+'/rep100/bernd/boegen/charakter-frei.json')['frei'][C['charaktere'][0]['id']].get('n'))
    await pb.evaluate("V1097.frT=0;V1102.geladen=null;v911Render()");await pb.wait_for_timeout(3500);await pb.evaluate("()=>document.querySelector('[data-v1102s=neben]').click()");await pb.wait_for_timeout(1500)
    await pb.fill('[data-v1103p=schmieden]','12');await pb.fill('[data-v1103x=schmieden]','Dolch und Kurzschwert');await pb.evaluate("document.querySelector('[data-v1103a=plus][data-k=schmieden]').click()");await pb.wait_for_timeout(500)
    await pb.evaluate("document.querySelector('[data-v1106a=ezneu][data-k=angeln]').click()");await pb.wait_for_timeout(300);await pb.fill('[data-v1106e="angeln|fisch|0|3"]','Glutbarsch')
    await pb.evaluate("v1102Save()");await pb.wait_for_timeout(2500);await pb.evaluate("v911Render()");await pb.wait_for_timeout(2500)
    print('Fisch im Repo:',[j.get('eig') for j in J(S+'/rep100/bernd/boegen/charaktere.json')['charaktere'][0]['neben']['jobs']]);print('Spieler nach Punkten:',await pb.evaluate(ST),'| Stufe',await pb.evaluate("v1103Stand(V1102.list[0]).liste.map(x=>x.J.n+' '+x.lv+' ('+x.pts+')')"))
    await pb.evaluate("()=>document.querySelector('.v1103job').scrollIntoView()");await pb.wait_for_timeout(300);await pb.screenshot(path=S+'/v1106/o_iph_neben.png')
    await pb.evaluate("document.querySelector('[data-v1103a=jobs]').click()");await pb.wait_for_timeout(400);await pb.evaluate("document.querySelector('[data-v1103job=bognern]').click()");await pb.evaluate("document.querySelector('.v1102dlg [data-ok]').click()");await pb.wait_for_timeout(500)
    await pb.evaluate("()=>document.querySelector('[data-v1102s=ap]').click()");await pb.wait_for_timeout(500);await pb.fill('[data-v1106fkl]','Cleric');await pb.dispatch_event('[data-v1106fkl]','change');await pb.wait_for_timeout(300);await pb.fill('[data-v1106fst]','5');await pb.fill('[data-v1103apx]','Cantrip Toll the Dead');await pb.evaluate("document.querySelector('[data-v1106a=apneu]').click()");await pb.wait_for_timeout(500)
    await pb.evaluate("v1102Save()");await pb.wait_for_timeout(2500);await pb.evaluate("v911Render()");await pb.wait_for_timeout(2500)
    print('Spieler nach Jobwahl/AP:',await pb.evaluate(ST),'| seit:',(await pb.evaluate(SEIT))[:300].replace('\n',' / '))
    await pb.screenshot(path=S+'/v1106/o_iph_ap.png')
    await ps.evaluate("V1097.frT=0;V1097.offenT=0;V1102.geladen=null;v911Render()");await ps.wait_for_timeout(1000);await ps.select_option('#v1102z','bernd');await ps.wait_for_timeout(4000)
    print('SL Änderungen:',(await ps.evaluate(SEIT))[:300].replace('\n',' / '))
    await ps.screenshot(path=S+'/v1106/o_sl_diff.png')
    await ps.evaluate("document.querySelector('[data-v1102a=zurueck]').click()");await ps.wait_for_timeout(800);await ps.evaluate("v1102Save()");await ps.wait_for_timeout(3000)
    c=J(S+'/rep100/bernd/boegen/charaktere.json')['charaktere'][0];print('nach Zurücksetzen: aktiv',[j['k'] for j in c['neben']['jobs'] if not j.get('aus')],'AP',c['neben']['ap'],'Protokoll Schmieden',[e['p'] for e in c['neben']['jobs'][0]['log']])
    await ps.wait_for_timeout(1500);print(' SL Stempel:',await ps.evaluate(ST))
    await pb.evaluate("V1102.geladen=null;v911Render()");await pb.wait_for_timeout(3000)
    await pb.evaluate("document.querySelector('[data-v1103a=ohne]').click()");await pb.wait_for_timeout(400);await pb.fill('#v1103name','Bruder Kessel');await pb.evaluate("document.querySelector('[data-v1103job=kraeuter]').click()");await pb.evaluate("document.querySelector('.v1102dlg [data-ok]').click()");await pb.wait_for_timeout(800)
    await pb.evaluate("v1102Save()");await pb.wait_for_timeout(2500)
    print('Repo nach ohne Bogen:',[(c['name'],c.get('ohne'),[j['k'] for j in c['neben']['jobs'] if not j.get('aus')]) for c in J(S+'/rep100/bernd/boegen/charaktere.json')['charaktere']])
    await pb.screenshot(path=S+'/v1106/o_iph_ohne.png')
    print('Fehler Spieler',eb[:4],'SL',es[:4]);await b.close()
asyncio.run(main())
