
/* ===== V11.35 · Testmodus (nur Spielleitung): Knopf „Test“ oben rechts. Aktiv → rot umrandet, nichts wird gespeichert oder hochgeladen:
   keine schreibenden Netzaufrufe (PUT/POST/PATCH/DELETE, Antwort wird nur vorgetäuscht), kein localStorage/sessionStorage, keine IndexedDB-Schreibvorgänge,
   kein „Arbeitsstand speichern“, keine Exporte/Downloads. Beenden lädt die App neu (Teständerungen verfallen). Standard aus, wird nicht gemerkt. ===== */
const V1135={an:false,n:0};
{const _f=window.fetch.bind(window);window.fetch=function(u,o){const m=String((o&&o.method)||(u&&u.method)||'GET').toUpperCase();
 if(V1135.an&&!['GET','HEAD'].includes(m)){V1135.n++;const sha='test'+Date.now().toString(36)+V1135.n,b={sha,content:{sha,path:''},commit:{sha},object:{sha},test:1};
  return Promise.resolve(new Response(JSON.stringify(b),{status:m==='POST'?201:200,headers:{'Content-Type':'application/json'}}))}return _f(u,o)}}
{const P=Storage.prototype,_s=P.setItem,_r=P.removeItem,_c=P.clear;P.setItem=function(){if(V1135.an)return;return _s.apply(this,arguments)};P.removeItem=function(){if(V1135.an)return;return _r.apply(this,arguments)};P.clear=function(){if(V1135.an)return;return _c.apply(this,arguments)}}
if(typeof IDBObjectStore!=='undefined'){const P=IDBObjectStore.prototype;for(const k of ['put','add','delete','clear'])if(P[k]){const _o=P[k];P[k]=function(){if(V1135.an)return this.count();return _o.apply(this,arguments)}}}
{const _k=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){if(V1135.an&&this.hasAttribute('download')){try{status('Testmodus: Speichern und Exporte sind gesperrt.',true)}catch(e){}return}return _k.apply(this,arguments)}}
document.addEventListener('click',e=>{if(!V1135.an)return;const b=e.target.closest&&e.target.closest('#saveButton,#exportButton');if(!b)return;e.preventDefault();e.stopImmediatePropagation();try{status('Testmodus: Speichern und Exporte sind gesperrt.',true)}catch(x){}},true);
function v1135Zeigen(){const b=document.getElementById('v1135Btn'),r=document.getElementById('v1135Rand');if(b){b.classList.toggle('an',V1135.an);b.textContent=V1135.an?'Test aktiv':'Test';b.title=V1135.an?'Testmodus aktiv: nichts wird gespeichert oder hochgeladen. Klicken zum Beenden (App lädt neu).':'Testmodus: Änderungen werden weder gespeichert noch hochgeladen.'}if(r)r.style.display=V1135.an?'block':'none'}
function v1135Init(){try{if(!sbSl()||document.getElementById('v1135Btn'))return}catch(e){return}
 const css=document.createElement('style');css.textContent='#v1135Btn{position:fixed;top:6px;right:8px;z-index:2147483646;font:600 12px Inter,sans-serif;padding:4px 10px;border-radius:5px;border:1px solid #8a2018;background:#fffaf0;color:#8a2018;cursor:pointer;box-shadow:0 1px 3px rgba(0,0,0,.25)}#v1135Btn.an{background:#c0201a;color:#fff}#v1135Rand{position:fixed;inset:0;border:5px solid #c0201a;pointer-events:none;z-index:2147483645;display:none}';document.head.appendChild(css);
 const r=document.createElement('div');r.id='v1135Rand';document.body.appendChild(r);const b=document.createElement('button');b.id='v1135Btn';b.type='button';document.body.appendChild(b);
 b.addEventListener('click',()=>{if(!V1135.an){V1135.an=true;v1135Zeigen();try{status('Testmodus aktiv – Änderungen werden weder gespeichert noch hochgeladen.')}catch(e){}return}
  if(window.confirm('Testmodus beenden? Die App lädt neu; alle Änderungen aus dem Test gehen verloren.')){try{window.onbeforeunload=null}catch(e){}location.reload()}});v1135Zeigen()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',v1135Init);else v1135Init();setTimeout(v1135Init,1500);
