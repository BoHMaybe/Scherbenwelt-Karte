
/* ================================================================ V11.07 · Ablehnen mit Begründung, Nachricht an Spieler, Zufallszahl, Entscheidungsrad
   Prüfstempel (Charaktere, Schiffe, Gebäude): zusätzlich „Ablehnen“ mit Pflicht-Begründung. Ablage in online/freigaben.json je Bogen als
   ab:{fp,zeit,x} (gilt für genau diesen Stand); Freigeben entfernt ihn, jede Änderung des Spielers macht den Bogen wieder „Prüfung ausstehend“.
   Abgelehnte Bögen zählen nicht als offen. Heer-Anträge: Ablehnen nur mit Begründung.
   Freigeben, Nur Hinweis, Ablehnen (Bögen und Heer-Anträge) schicken automatisch eine Flüster-Nachricht der Spielleitung an den Spieler.
   Würfelfenster: Reiter „Zufallszahl“ (ganze Zahl von–bis, Kugel im eigenen Würfelstil) und „Rad“ (Entscheidungsrad, bis 12 Felder à 50 Zeichen,
   3 s Laufzeit). Ergebnisse wie Würfe (offen / für mich, Einblendung, Protokoll). Keine Wirkung auf Atlasdaten oder Wirtschaft. */
const V1107={art:{charaktere:'Charakter',schiffe:'Schiff',gebaeude:'Gebäude'},f7:{zv:1,zb:100,zl:'',rl:'',rad:Array(12).fill('')}};
/* ---------------- Nachricht an Spieler (Flüstern der Spielleitung) */
async function v1107Fl(ben,txt){try{if(typeof V1100==='undefined'||V1100.mode!=='sl'||!txt)return;let sp=swListe().find(s=>s.benutzer===ben);if(!sp&&typeof v1095SpListe==='function')sp=(await v1095SpListe()).find(s=>s.benutzer===ben);if(!sp||!sp.repo)return;
 const m={id:'sl-'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),t:Date.now(),x:String(txt).slice(0,2000)};swChat(ben).sl.n.push(m);
 swMerk(sp.repo,'fluestern/sl.json',o=>{o=o||{v:1,n:[]};o.n=swCut(o.n);if(!o.n.some(x=>x.id===m.id))o.n.push(m);return o},'Flüstern · Spielleitung');swUi()}catch(e){console.warn('Nachricht an Spieler',e)}}
/* ---------------- Prüfstempel mit Ablehnung */
function v1107Item(kind,id){const L=kind==='schiffe'?(typeof V1086!=='undefined'&&V1086.list):kind==='gebaeude'?V1097.geb.list:kind==='charaktere'?(typeof V1102!=='undefined'&&V1102.list):null;return (L||[]).find(x=>x.id===id)||null}
function v1107Name(kind,it){try{return kind==='charaktere'?v1102Name(it):(it.name||it.id)}catch(e){return it&&it.id||''}}
async function v1107Sichern(kind){if(kind==='schiffe'&&V1095.dirty)await v1095Speichern();if(kind==='gebaeude'&&V1097.geb.dirty)await v1097GebSave();if(kind==='charaktere'&&typeof V1102!=='undefined'&&V1102.dirty)await v1102Save()}
{const _s=v1097StampState;v1097StampState=async function(kind,ben,item){const st=await _s.apply(this,arguments);st.ab=!!(st&&!st.ok&&st.e&&st.e.ab&&st.e.ab.fp===st.fp);return st}}
v1097Stamp=async function(box,kind,ben,item){if(!box)return;if(!ben||ben==='lokal'||V1095.mode==='lokal'){box.innerHTML='';return}let st;try{st=await v1097StampState(kind,ben,item)}catch(e){box.innerHTML='';return}
 let h=st.ok?'<div class="v1097stamp ok">SL freigegeben<small>'+esc(v1097Dt(st.e.zeit))+'</small></div>':st.ab?'<div class="v1097stamp v1107ab">Abgelehnt<small>'+esc(v1097Dt(st.e.ab.zeit))+'</small></div>':'<div class="v1097stamp wait">'+(st.e?'Geändert – Prüfung ausstehend':'Prüfung ausstehend')+'</div>';
 if(st.ab&&st.e.ab.x)h+='<div class="v1097hinw v1107abx">Begründung SL: '+esc(st.e.ab.x)+'</div>';
 if(st.e&&st.e.hinweis)h+='<div class="v1097hinw">Hinweis SL: '+esc(st.e.hinweis)+'</div>';
 const da=' data-k="'+kind+'" data-b="'+esc(ben)+'" data-id="'+esc(item.id)+'"';
 if(v1097Sl())h+='<div class="v1097slbox"><input type="text" data-v1097hinw placeholder="Hinweis an Spieler (optional)" value="'+esc((st.e&&st.e.hinweis)||'')+'"><button type="button" data-v1107a="frei"'+da+(st.ok?' data-war="1" title="Bereits freigegeben; Hinweis aktualisieren"':'')+'>'+(st.ok?'Hinweis speichern':'Freigeben')+'</button><button type="button" data-v1107a="hinweis"'+da+'>Nur Hinweis</button>'
  +(st.ok?'':'<button type="button" data-v1107a="ab" class="v1107abb"'+da+'>'+(st.ab?'Begründung ändern':'Ablehnen')+'</button>')+'</div>';
 box.innerHTML=h;box.dataset.fp=st.fp};
/* Prüfliste: abgelehnte Bögen zählen nicht als offen (ersetzt die Zählung aus V10.97/V11.02 mit gleicher Struktur) */
v1097Offen=async function(force){if(!v1097Sl())return null;if(!force&&V1097.offen&&Date.now()-V1097.offenT<60000)return V1097.offen;const L=await v1095SpListe(),fr=await v1097Fr(true),o={schiffe:0,gebaeude:0,heere:0,charaktere:0,abgelehnt:0,alle:{},_ch:1};
 await Promise.all(L.map(async sp=>{const tok=v1097TokSL(),a={schiffe:[],gebaeude:[],antraege:[],charaktere:[]};
  const chk=async(kind,file,key,nm)=>{try{const g=await v1097Get(sp.repo,file,tok);for(const s of ((g.obj||{})[key]||[])){const st=await v1097StampState(kind,sp.benutzer,s);if(st.ok)continue;if(st.ab){o.abgelehnt++;continue}a[kind].push(nm(s));o[kind]++}}catch(e){}};
  await chk('schiffe','boegen/schiffe.json','schiffe',s=>s.name||s.id);await chk('gebaeude','boegen/gebaeude.json','gebaeude',s=>s.name||s.id);
  if(typeof V1102_DATEI!=='undefined')await chk('charaktere',V1102_DATEI,'charaktere',c=>v1102Name(c));
  try{const g=await v1097Get(sp.repo,'boegen/heere.json',tok);for(const x of ((g.obj||{}).antraege||[])){x._b=sp.benutzer;x._n=sp.name;a.antraege.push(x);if(!(((fr.antraege||{})[sp.benutzer]||{})[x.id]))o.heere++}}catch(e){}
  o.alle[sp.benutzer]=a}));
 V1097.offen=o;V1097.offenT=Date.now();v1097TabZahl();return o};
function v1107Dlg(titel,vor,ok){const d=document.createElement('div');d.className='swdlg v1102dlg';d.innerHTML='<div style="width:min(420px,calc(100vw - 32px))"><h4>'+esc(titel)+'</h4><textarea data-v1107t maxlength="1000" rows="4" style="width:100%;box-sizing:border-box;background:#120f0b;color:#f3e6c8;border:1px solid #5a4a30;border-radius:6px;padding:6px;font:14px system-ui" placeholder="Begründung (Pflicht)">'+esc(vor||'')+'</textarea><div class="v1107dm" style="color:#e7a6a6;font-size:12px;min-height:16px"></div><div class="v1086bar"><button type="button" class="swgo" data-ok>Ablehnen</button><button type="button" data-x>Abbrechen</button></div></div>';
 document.body.appendChild(d);const ta=d.querySelector('textarea');setTimeout(()=>ta.focus(),30);
 d.addEventListener('click',e=>{const b=e.target.closest('button');if(e.target===d||(b&&b.hasAttribute('data-x'))){d.remove();return}if(b&&b.hasAttribute('data-ok')){const x=ta.value.trim();if(!x){d.querySelector('.v1107dm').textContent='Bitte eine Begründung eintragen.';return}d.remove();ok(x)}})}
async function v1107Ab(kind,ben,id,x){const it=v1107Item(kind,id);if(!it)return;await v1107Sichern(kind);const fp=await v1097Fp(V1097_PF[kind](it)),zeit=new Date().toISOString();
 await v1097FrSet(o=>{const B=o.boegen[ben]=o.boegen[ben]||{},k=kind+':'+id,old=B[k]||null;B[k]=Object.assign({fp:null,zeit:null,hinweis:''},old||{},{ab:{fp,zeit,x}})});
 status('Abgelehnt: '+v1107Name(kind,it));V1097.offenT=0;v911Render();v1107Fl(ben,V1107.art[kind]+' „'+v1107Name(kind,it)+'“ abgelehnt. Begründung: '+x)}
async function v1107Hinweis(kind,ben,id,hw){const it=v1107Item(kind,id);if(!it)return;
 await v1097FrSet(o=>{const B=o.boegen[ben]=o.boegen[ben]||{},k=kind+':'+id,old=B[k]||null;B[k]=Object.assign({fp:null,zeit:null},old||{},{hinweis:hw})});
 status('Hinweis gespeichert.');V1097.offenT=0;v911Render();if(hw)v1107Fl(ben,'Hinweis zu '+V1107.art[kind]+' „'+v1107Name(kind,it)+'“: '+hw)}
function v1107Init(){if(V1107._init)return;V1107._init=1;
 document.addEventListener('click',async e=>{const t=e.target;if(!t.closest||typeof V1M==='undefined'||V1M.top!=='boegen')return;
  const b=t.closest('[data-v1107a]');if(b){e.preventDefault();e.stopPropagation();const a=b.dataset.v1107a,kind=b.dataset.k,ben=b.dataset.b,id=b.dataset.id,box=b.closest('.v1097slbox'),hwi=box&&box.querySelector('[data-v1097hinw]'),hw=hwi?hwi.value.trim():'';
   try{if(a==='frei'){const it=v1107Item(kind,id),nm=it?v1107Name(kind,it):id,war=b.dataset.war==='1';b.disabled=true;await v1097FreiSetzen(kind,ben,id,hw,true);
     v1107Fl(ben,war?(hw?'Hinweis zu '+V1107.art[kind]+' „'+nm+'“: '+hw:''):V1107.art[kind]+' „'+nm+'“ freigegeben.'+(hw?' Hinweis: '+hw:''));return}
    if(a==='hinweis'){if(!hw){status('Bitte zuerst einen Hinweis eintragen.',true);return}b.disabled=true;await v1107Hinweis(kind,ben,id,hw);return}
    if(a==='ab'){let vor='';try{const fr=await v1097Fr(),x=(((fr.boegen||{})[ben]||{})[kind+':'+id]||{}).ab;vor=x&&x.x||''}catch(x){}
     const it=v1107Item(kind,id);v1107Dlg((it?V1107.art[kind]+' „'+v1107Name(kind,it)+'“':'Bogen')+' ablehnen',vor,async x=>{try{await v1107Ab(kind,ben,id,x)}catch(err){status('Nicht ausgeführt: '+err.message,true)}});return}}
   catch(err){status('Nicht ausgeführt: '+err.message,true);b.disabled=false}return}
  /* Heer-Anträge: Ablehnen nur mit Begründung; Nachricht an den Spieler */
  const h=t.closest('[data-v1097a="genehmigen"],[data-v1097a="ablehnen"]');if(!h||!v1097Sl())return;e.preventDefault();e.stopPropagation();
  const a=h.dataset.v1097a,box=h.closest('.v1097slbox'),hwi=box&&box.querySelector('[data-v1097hinw]'),hw=hwi?hwi.value.trim():'',ben=h.dataset.b,an=((((V1097.offen||{}).alle||{})[ben]||{}).antraege||[]).find(x=>x.id===h.dataset.id);if(!an)return;
  if(a==='ablehnen'&&!hw){status('Bitte eine Begründung eintragen (Feld neben den Knöpfen).',true);if(hwi){hwi.placeholder='Begründung (Pflicht beim Ablehnen)';hwi.focus()}return}
  h.disabled=true;try{let n=0;if(a==='genehmigen')n=v1097Anwenden(an);
   await v1097FrSet(o=>{const A=o.antraege[ben]=o.antraege[ben]||{};A[an.id]={status:a==='genehmigen'?'genehmigt':'abgelehnt',zeit:new Date().toISOString(),hinweis:hw,n}});
   status(a==='genehmigen'?'Antrag genehmigt: '+n+' Änderung(en) übernommen'+(v1095L()?' – wird automatisch veröffentlicht.':' – Arbeitsstand speichern.'):'Antrag abgelehnt.');V1097.offenT=0;v911Render();
   const nm=an.heerName||an.heer;v1107Fl(ben,a==='genehmigen'?'Antrag für Heer „'+nm+'“ genehmigt.'+(hw?' Hinweis: '+hw:''):'Antrag für Heer „'+nm+'“ abgelehnt. Begründung: '+hw)}
  catch(err){status('Nicht ausgeführt: '+err.message,true);h.disabled=false}},true);
 /* Würfelfenster: Zufallszahl und Rad */
 document.addEventListener('input',e=>{const t=e.target;if(!t.dataset||!t.closest||!t.closest('#swPanel'))return;const F=V1107.f7;if(t.dataset.sw7)F[t.dataset.sw7]=t.value;else if(t.dataset.sw7r!=null)F.rad[+t.dataset.sw7r]=t.value.slice(0,50)},true);
 document.addEventListener('click',e=>{const t=e.target;if(!t.closest)return;const b=t.closest('#swPanel [data-sw7-go],#swPanel [data-sw7-leer]');if(!b)return;e.preventDefault();
  if(b.hasAttribute('data-sw7-leer')){V1107.f7.rad=Array(12).fill('');V1100._ui='';swUi();return}if(b.dataset.sw7Go==='zahl')sw7Zahl();else sw7Rad()},true);
 try{document.head.insertAdjacentHTML('beforeend','<style id="v1107css">.v1097stamp.v1107ab{color:#9b2c1f;border-color:#9b2c1f;background:rgba(155,44,31,.06)}.v1107abx{color:#9b2c1f}.v1097slbox .v1107abb{border-color:#9b2c1f;color:#9b2c1f}'
  +'.swpanel .swtabs{flex-wrap:wrap}.sw7grid{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px}.sw7grid input{width:100%;box-sizing:border-box;min-width:0}.sw7n{font-size:11px;color:#a8977a;margin-bottom:8px}'
  +'.sw7rad{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);filter:drop-shadow(0 10px 22px rgba(0,0,0,.6))}.sw7rad .sw7w{width:100%;height:100%}.sw7zeig{position:absolute;left:50%;top:-6px;transform:translateX(-50%);width:0;height:0;border-left:13px solid transparent;border-right:13px solid transparent;border-top:24px solid #f0c75e;filter:drop-shadow(0 2px 3px rgba(0,0,0,.6))}'
  +'.sw7erg{position:absolute;left:50%;transform:translateX(-50%);background:#1b1712;color:#f3e6c8;border:1px solid #c9a24a;border-radius:8px;padding:6px 12px;font:600 15px system-ui;max-width:calc(100vw - 32px);text-align:center;opacity:0;transition:opacity .25s}'
  +'</style>')}catch(e){}}
/* ---------------- Zufallszahl und Entscheidungsrad */
function sw7Hell(hex,f){const m=/^#?([0-9a-f]{6})$/i.exec(hex||'');if(!m)return hex;const n=parseInt(m[1],16),c=[n>>16,(n>>8)&255,n&255].map(v=>Math.max(0,Math.min(255,Math.round(f<0?v*(1+f):v+(255-v)*f))));return '#'+c.map(v=>v.toString(16).padStart(2,'0')).join('')}
function sw7Pat(st,id){return st.bild?'<pattern id="'+id+'" patternUnits="objectBoundingBox" width="1" height="1"><image href="'+swE(st.bild)+'" x="0" y="0" width="100" height="100" preserveAspectRatio="xMidYMid slice" opacity="'+(+st.deck||0.35)+'"/></pattern>':''}
function sw7Kugel(txt,st,font,uid){const p='sw7p'+uid,g='sw7g'+uid,L=String(txt).length,fs=L<=2?38:L===3?30:L===4?24:L===5?20:L<=7?15:12;
 return '<svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true"><defs><radialGradient id="'+g+'" cx="34%" cy="28%" r="78%"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".32" stop-color="#fff" stop-opacity=".06"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient>'+sw7Pat(st,p)+'</defs>'
  +'<circle cx="50" cy="50" r="46" fill="'+swE(st.farbe)+'" stroke="rgba(0,0,0,.55)" stroke-width="3"/>'+(st.bild?'<circle cx="50" cy="50" r="46" fill="url(#'+p+')"/>':'')+'<circle cx="50" cy="50" r="46" fill="url(#'+g+')"/>'
  +'<circle cx="50" cy="50" r="31" fill="rgba(0,0,0,.12)" stroke="rgba(255,255,255,.25)" stroke-width="1.2"/>'
  +'<text x="50" y="52" text-anchor="middle" dominant-baseline="middle" font-family=\''+font.replace(/'/g,'')+'\' font-size="'+fs+'" font-weight="700" fill="'+swE(st.schrift)+'" stroke="rgba(0,0,0,.35)" stroke-width=".6">'+swE(txt)+'</text></svg>'}
function sw7Seg(n,i,r){const a=360/n,c=i*a,P=d=>{const q=(d-90)*Math.PI/180;return (50+r*Math.cos(q)).toFixed(2)+' '+(50+r*Math.sin(q)).toFixed(2)};return 'M50 50 L'+P(c-a/2)+' A'+r+' '+r+' 0 '+(a>180?1:0)+' 1 '+P(c+a/2)+' Z'}
function sw7RadSvg(O,st,font,uid,mini){const n=O.length,p='sw7p'+uid,r=mini?46:47,a=360/n,fs=n<=3?7.5:n<=6?6.5:n<=9?5.6:5,cut=Math.max(6,Math.floor(36/(fs*0.56))),c2=sw7Hell(st.farbe,-0.38);
 let h='<svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true"><defs>'+sw7Pat(st,p)+'</defs>';
 O.forEach((o,i)=>{h+='<path d="'+sw7Seg(n,i,r)+'" fill="'+(i%2?c2:swE(st.farbe))+'" stroke="rgba(0,0,0,.45)" stroke-width=".8" data-i="'+i+'"/>'});
 if(st.bild)h+='<circle cx="50" cy="50" r="'+r+'" fill="url(#'+p+')"/>';
 if(!mini)O.forEach((o,i)=>{const s=String(o),t=s.length>cut?s.slice(0,cut-1)+'…':s;h+='<g transform="rotate('+(i*a).toFixed(2)+' 50 50)"><text x="50" y="'+(50-r*0.56).toFixed(2)+'" transform="rotate('+(i*a>180.01?90:-90)+' 50 '+(50-r*0.56).toFixed(2)+')" text-anchor="middle" dominant-baseline="middle" font-family=\''+font.replace(/'/g,'')+'\' font-size="'+fs+'" font-weight="700" fill="'+swE(st.schrift)+'">'+swE(t)+'</text></g>'});
 return h+'<circle cx="50" cy="50" r="'+r+'" fill="none" stroke="#c9a24a" stroke-width="2.4"/><circle cx="50" cy="50" r="'+(mini?9:7)+'" fill="#1b1712" stroke="#c9a24a" stroke-width="1.6"/></svg>'}
{const _d=swDieSvg;swDieSvg=function(s,txt,st,font,uid){if(s==='o')return sw7Kugel(txt,st,font,uid);if(s==='r')return sw7RadSvg(['','','','','',''],st,font,uid,true);return _d.apply(this,arguments)}}
{const _z=swZus;swZus=function(R){if(R&&R.typ==='zahl')return {f:'Zufallszahl '+R.von+' bis '+R.bis,z:'Ergebnis: '+R.e,x:''};
 if(R&&R.typ==='rad')return {f:'Entscheidungsrad ('+(R.o||[]).length+' Felder)',z:(R.o||[]).join(' · '),x:'Gewählt: '+R.e};return _z.apply(this,arguments)}}
{const _l=swLogHtml;swLogHtml=function(){const t=V1100.tab;if(t==='zahl'||t==='rad'){V1100.tab='wuerfeln';try{return _l.apply(this,arguments)}finally{V1100.tab=t}}return _l.apply(this,arguments)}}
{const _w=swWHtml;swWHtml=function(){const tab=V1100.tab,T='<div class="swtabs">'+[['wuerfeln','Würfeln'],['zahl','Zufallszahl'],['rad','Rad'],['log','Protokoll']].map(([k,l])=>'<button data-sw-tab="'+k+'" class="'+(tab===k?'on':'')+'">'+l+'</button>').join('')+'</div>';
 if(tab!=='zahl'&&tab!=='rad')return _w.apply(this,arguments).replace(/<div class="swtabs">[\s\S]*?<\/div>/,()=>T);const F=V1107.f7;
 let h='<header><b>Würfel</b><button type="button" data-sw-x>×</button></header>'+T+'<div class="swbody">';
 if(tab==='zahl')h+='<div class="swrow"><label>Von <input type="number" step="1" data-sw7="zv" value="'+swE(F.zv)+'" style="width:110px"></label><label>Bis <input type="number" step="1" data-sw7="zb" value="'+swE(F.zb)+'" style="width:110px"></label></div>'
  +'<div class="swrow"><label style="flex:1">Wofür <input type="text" data-sw7="zl" value="'+swE(F.zl)+'" placeholder="Zufallszahl" maxlength="80" style="flex:1"></label></div>'
  +'<div class="swrow">'+swVisHtml()+'<button type="button" class="swgo" data-sw7-go="zahl">Zahl ziehen</button></div><div class="sw7n">Ganze Zahl, Grenzen eingeschlossen.</div>';
 else h+='<div class="sw7grid">'+F.rad.map((x,i)=>'<input type="text" data-sw7r="'+i+'" maxlength="50" value="'+swE(x)+'" placeholder="Feld '+(i+1)+'">').join('')+'</div>'
  +'<div class="swrow"><label style="flex:1">Wofür <input type="text" data-sw7="rl" value="'+swE(F.rl)+'" placeholder="Entscheidungsrad" maxlength="80" style="flex:1"></label></div>'
  +'<div class="swrow">'+swVisHtml()+'<button type="button" class="swgo" data-sw7-go="rad">Rad drehen</button><button type="button" data-sw7-leer style="background:none;border:1px solid #5a4a30;color:#e8d8b3;border-radius:6px;padding:7px 10px;cursor:pointer">Leeren</button></div>'
  +'<div class="sw7n">Mindestens 2 Felder ausfüllen; leere Felder zählen nicht.</div>';
 return h+'<h4 style="margin:12px 0 4px;font:600 12px system-ui;color:#c9b48a;text-transform:uppercase;letter-spacing:1px">Letzte Würfe</h4><ul class="swlog"></ul></div><div class="swfehler"></div>'}}
function sw7R(o){return Object.assign({id:(V1100.ich||'x')+'-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,6),t:Date.now(),ben:V1100.ich||'lokal',name:V1100.name||'',b:0,m:'n',k:V1100.vis==='verdeckt'?'verdeckt':'offen'},o)}
async function sw7Fertig(R,anim){swAdd(R);V1100._ui='';swUi();if(V1100.mode==='lokal'){const L=swLS('swWuerfeLokal')||[];L.push(R);swLS('swWuerfeLokal',L.slice(-100))}
 else{const z=swZiel(R);if(z&&z[0])swMerk(z[0],z[1],swAppendW(R),'Wurf · '+V1100.name)}
 try{await anim(swMeinStil())}catch(e){}swToast(R,true);swUi();return R}
function sw7Ruhig(st){if(!st.anim)return true;try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}}
function sw7Zahl(){const F=V1107.f7,a=Number(F.zv),b=Number(F.zb);
 if(!Number.isInteger(a)||!Number.isInteger(b)){swToast({l:'Zufallszahl',x:'Bitte ganze Zahlen für Von und Bis eintragen.'});return}
 if(a>=b){swToast({l:'Zufallszahl',x:'„Bis“ muss größer als „Von“ sein.'});return}if(Math.abs(a)>1e9||Math.abs(b)>1e9){swToast({l:'Zufallszahl',x:'Zahlen bis höchstens 1 000 000 000.'});return}
 const v=a-1+swRnd(b-a+1),R=sw7R({l:String(F.zl||'Zufallszahl').slice(0,120),typ:'zahl',von:a,bis:b,f:'Zahl '+a+'–'+b,d:[{s:'o',r:[v]}],e:v});
 return sw7Fertig(R,st=>sw7KugelAnim(R,st))}
async function sw7KugelAnim(R,st){if(sw7Ruhig(st))return;const font=await swFont(st.font),box=document.createElement('div');box.className='swanim';box.setAttribute('data-sw','tisch');document.body.appendChild(box);
 const W=innerWidth,H=innerHeight,sz=Math.max(96,Math.min(150,W/3)),el=document.createElement('div');el.className='swdie';el.style.width=el.style.height=sz+'px';box.appendChild(el);const uid=++V1100_UID;
 const zeig=v=>{el.innerHTML=sw7Kugel(v,st,font,uid)};zeig(R.von);const tx=W/2-sz/2,ty=H/2-sz/2,sx=W-40,sy=H-60;
 const a=el.animate([{transform:'translate('+sx+'px,'+sy+'px) scale(.35)',opacity:0},{transform:'translate('+((sx+tx)/2)+'px,'+(ty-H*0.12)+'px) scale(1.08)',opacity:1,offset:.55},{transform:'translate('+tx+'px,'+ty+'px) scale(1)',opacity:1}],{duration:1300,easing:'cubic-bezier(.2,.7,.25,1)',fill:'forwards'});
 const t0=performance.now();let nx=0;const tick=()=>{const p=(performance.now()-t0)/1300;if(p>=1)return;if(performance.now()>=nx){zeig(R.von-1+swRnd(R.bis-R.von+1));nx=performance.now()+40+p*p*220}requestAnimationFrame(tick)};requestAnimationFrame(tick);
 await a.finished.catch(()=>{});zeig(R.e);el.animate([{transform:'translate('+tx+'px,'+ty+'px) scale(1)'},{transform:'translate('+tx+'px,'+ty+'px) scale(1.12)'},{transform:'translate('+tx+'px,'+ty+'px) scale(1)'}],{duration:320});
 await new Promise(r=>setTimeout(r,1000));box.style.transition='opacity .35s';box.style.opacity='0';setTimeout(()=>box.remove(),400)}
function sw7Rad(){const F=V1107.f7,O=F.rad.map(x=>String(x||'').trim().slice(0,50)).filter(Boolean);if(O.length<2){swToast({l:'Entscheidungsrad',x:'Mindestens 2 Felder ausfüllen.'});return}
 const i=swRnd(O.length)-1,R=sw7R({l:String(F.rl||'Entscheidungsrad').slice(0,120),typ:'rad',o:O,i,f:'Rad '+O.length,d:[{s:'r',r:[i+1]}],e:O[i]});
 return sw7Fertig(R,st=>sw7RadAnim(R,st))}
async function sw7RadAnim(R,st){if(sw7Ruhig(st))return;const font=await swFont(st.font),box=document.createElement('div');box.className='swanim';box.setAttribute('data-sw','tisch');document.body.appendChild(box);
 const sz=Math.round(Math.max(220,Math.min(360,innerWidth-40,innerHeight-160))),n=R.o.length,a=360/n,uid=++V1100_UID;
 const w=document.createElement('div');w.className='sw7rad';w.style.width=w.style.height=sz+'px';w.innerHTML='<div class="sw7w">'+sw7RadSvg(R.o,st,font,uid,false)+'</div><div class="sw7zeig"></div>';box.appendChild(w);
 const erg=document.createElement('div');erg.className='sw7erg';erg.style.top='calc(50% + '+(sz/2+14)+'px)';erg.textContent=R.e;box.appendChild(erg);
 w.animate([{opacity:0,transform:'translate(-50%,-50%) scale(.6)'},{opacity:1,transform:'translate(-50%,-50%) scale(1)'}],{duration:220,fill:'forwards'});
 const rot=360*6+(360-R.i*a)+(Math.random()-0.5)*a*0.6,wh=w.querySelector('.sw7w');
 await wh.animate([{transform:'rotate(0deg)'},{transform:'rotate('+rot.toFixed(1)+'deg)'}],{duration:3000,easing:'cubic-bezier(.12,.62,.1,1)',fill:'forwards'}).finished.catch(()=>{});
 const seg=wh.querySelector('path[data-i="'+R.i+'"]');if(seg){const c=seg.cloneNode();c.setAttribute('fill','none');c.setAttribute('stroke','#f0c75e');c.setAttribute('stroke-width','2.6');c.removeAttribute('data-i');seg.ownerSVGElement.appendChild(c)}erg.style.opacity='1';
 await new Promise(r=>setTimeout(r,1300));box.style.transition='opacity .35s';box.style.opacity='0';setTimeout(()=>box.remove(),400)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',v1107Init);else v1107Init();
