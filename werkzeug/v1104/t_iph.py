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
  async with async_playwright() as p:
    b=await p.chromium.launch();cb=await b.new_context(**p.devices['iPhone 13']);await cb.route('https://api.github.com/**',api)
    pb,eb=await login(cb,'bernd','pw-bernd-test');await sub(pb);await pb.wait_for_timeout(1500)
    await pb.evaluate("()=>{V1102.cur=V1102.list.find(c=>!c.ohne).id;v911Render()}");await pb.wait_for_timeout(1500)
    shots=[]
    for L,sk in [('p24','s1'),('p24','s2'),('p14','s1'),('alt','s1')]:
      await pb.select_option('#v1102lay',L);await pb.wait_for_timeout(800);await pb.evaluate("k=>document.querySelector('[data-v1102s='+k+']').click()",sk);await pb.wait_for_timeout(800)
      await pb.evaluate("()=>document.querySelector('.v1104pg').scrollIntoView()");await pb.wait_for_timeout(300);f=S+'/v1104/i_'+L+sk+'.png';await pb.screenshot(path=f);shots.append(f)
    await pb.evaluate("v1102Save()");await pb.wait_for_timeout(2500)
    print('Breite',await pb.evaluate("[document.documentElement.scrollWidth,innerWidth]"),'Layout gespeichert',[c.get('layout') for c in J(S+'/rep100/bernd/boegen/charaktere.json')['charaktere']],'Fehler',eb[:3]);await b.close()
asyncio.run(main())
