
/* ================================================================
   V11.36 · Taverne Etappe 1 und Spielerchat
   Taverne (bis zur Freigabe nur Spielleitung): Reiter „Taverne“ mit Spielen (Kurztext, Lore, Klarstellungen und Regeln aus
   scherbenwelt-tisch/taverne/spiele.json), Bestenliste (Winrate ab Mindestpartien, längste Serie, Partien; Meister je Spiel,
   Großmeister der Tavernen), Meine Partien (laufende Partien und kurze Historie), Spiele-Knopf unten rechts.
   Daten: taverne/stats.json (Zähler je Spiel und Benutzer), taverne/historie/<benutzer>.json (letzte Partien), Tischbilder taverne/tische/.
   Spielerchat: Flüstern-Liste der Spieler mit Spielleitung, „Alle Spieler“ und Mitspielern; Ablage scherbenwelt-tisch/chat/,
   in der Ansicht der Spielleitung nicht enthalten. */
const V1136={T:'BoHMaybe/scherbenwelt-tisch',frei:false,sub:'spiele',sel:null,D:null,st:null,hi:null,err:'',img:{},lade:0,offen:[],
 pc:{},pcSha:{},pcOk:false,pcBusy:0,pcTimer:null,oeffne:0};
const TV_ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="3" y="3.5" width="10" height="14" rx="1.8" transform="rotate(-10 8 10.5)"/><rect x="11" y="10" width="10" height="10" rx="2"/><circle cx="13.8" cy="12.8" r="1" fill="currentColor" stroke="none"/><circle cx="16" cy="15" r="1" fill="currentColor" stroke="none"/><circle cx="18.2" cy="17.2" r="1" fill="currentColor" stroke="none"/></svg>';
const TV_ERG={s:'Sieg',n:'Niederlage',u:'Remis',a:'Abbruch (nicht gewertet)',f:'Frist verpasst'};
function tvSicht(){return V1136.frei||!atlas.player}
function tvOnline(){return typeof V1100!=='undefined'&&V1100.mode!=='lokal'}
function tvIch(){return V1100.mode==='sl'?'sl':V1100.ich}
function tvName(b){if(b==='sl')return 'Spielleitung';const s=swListe().find(x=>x.benutzer===b);return s?s.name:b}
function tvLS(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem('tv_'+k)||'null');localStorage.setItem('tv_'+k,JSON.stringify(v))}catch(e){return null}}
function tvDat(t){try{return new Date(t).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit',year:'2-digit'})}catch(e){return ''}}

/* ---------------- Spielerchat */
function tvPcKey(b){return b==='alle'?'alle':[V1100.ich,b].sort().join('~')}
function tvPcPartner(){return swListe().filter(s=>s.benutzer!==V1100.ich)}
function tvPcGel(){return tvLS('pcGel')||{}}
function tvPcUnread(key){const L=(V1136.pc[key]||{n:[]}).n,g=tvPcGel()[key]||0;return swCut(L).filter(m=>m.von!==V1100.ich&&m.t>g).length}
async function tvPcPoll(){if(V1100.mode!=='spieler'||V1136.pcBusy)return;V1136.pcBusy=1;const neu=[];
 try{const F=await swDir(V1136.T,'chat'),ich=V1100.ich;
  for(const f of F){if(!/\.json$/.test(f.name))continue;const key=f.name.slice(0,-5);if(key!=='alle'&&!key.split('~').includes(ich))continue;if(V1136.pcSha[key]===f.sha)continue;
   const o=await swRaw(V1136.T,'chat/'+f.name);V1136.pcSha[key]=f.sha;const alt=V1136.pc[key]||{n:[]},ids=new Set(alt.n.map(m=>m.id));
   const add=((o&&o.n)||[]).filter(m=>m&&m.id&&!ids.has(m.id));V1136.pc[key]={n:alt.n.concat(add).sort((a,b)=>a.t-b.t)};
   if(V1136.pcOk)add.filter(m=>m.von!==ich).forEach(m=>neu.push([key,m]))}
  V1136.pcOk=true}
 catch(e){}finally{V1136.pcBusy=0}
 const offen=V1100.panel==='c'&&String(V1100.chatSel||'')[0]==='@'?tvPcKey(V1100.chatSel.slice(1)):'';
 const vonW=new Map();for(const [k,m] of neu)if(k!==offen)vonW.set(k+'|'+m.von,[k,m]);
 for(const [k,m] of vonW.values())try{swToast({l:'Flüstern',x:'Neue Nachricht von '+tvName(m.von)+(k==='alle'?' (Alle Spieler)':'')})}catch(e){}
 swUi()}
function tvPcSend(txt){txt=String(txt||'').trim();if(!txt)return;const key=tvPcKey(V1100.chatSel.slice(1));
 const m={id:V1100.ich+'-'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),t:Date.now(),von:V1100.ich,x:txt.slice(0,2000)};
 (V1136.pc[key]=V1136.pc[key]||{n:[]}).n.push(m);
 swMerk(V1136.T,'chat/'+key+'.json',o=>{o=o&&Array.isArray(o.n)?o:{v:1,n:[]};o.n=swCut(o.n);if(!o.n.some(x=>x.id===m.id))o.n.push(m);o.n.sort((a,b)=>a.t-b.t);if(o.n.length>V1100_MAX)o.n=o.n.slice(-V1100_MAX);return o},'Spielerchat · '+V1100.name);
 V1100._ui='';swUi()}
function tvPcZeile(k,name,last,wer,n){return '<div class="swsp" data-sw-sp="'+swE(k)+'"><div><b>'+swE(name)+'</b><div class="swmeta" style="font-size:12px;color:#a8977a">'+(last?swE(wer+last.x.slice(0,60)):'Keine Nachrichten')+'</div></div>'+(n?'<span class="n">'+n+'</span>':'')+'</div>'}
function tvPcListe(){const ich=V1100.ich,C=swChat(ich),a=swCut(C.sp.n),b=swCut(C.sl.n),la=a[a.length-1],lb=b[b.length-1],last=la&&(!lb||la.t>lb.t)?la:lb;
 let h='<header><b>Flüstern</b><button type="button" data-sw-x>×</button></header><div class="swbody">';
 h+=tvPcZeile(ich,'Spielleitung',last,last&&last===la?'Du: ':'',b.filter(m=>m.t>(C.sp.gelesen||0)).length);
 for(const [k,name] of [['alle','Alle Spieler']].concat(tvPcPartner().map(s=>[s.benutzer,s.name]))){const key=tvPcKey(k),L=swCut((V1136.pc[key]||{n:[]}).n),l=L[L.length-1];
  h+=tvPcZeile('@'+k,name,l,l?(l.von===ich?'Du: ':k==='alle'?tvName(l.von)+': ':''):'',tvPcUnread(key))}
 return h+'</div><div class="swfehler"></div>'}
function tvPcHtml(){const sel=V1100.chatSel.slice(1),key=tvPcKey(sel),L=swCut((V1136.pc[key]||{n:[]}).n),ich=V1100.ich;
 let h='<header><button type="button" data-sw-back>‹</button><b>Flüstern · '+swE(sel==='alle'?'Alle Spieler':tvName(sel))+'</b><button type="button" data-sw-x>×</button></header>';
 h+='<div class="swbody"><div class="swchat">'+(L.length?L.map(m=>'<div class="swmsg'+(m.von===ich?' ich':'')+'">'+(sel==='alle'&&m.von!==ich?'<b style="display:block;font-size:11px;color:#e3c27a">'+swE(tvName(m.von))+'</b>':'')+swE(m.x)+'<small>'+new Date(m.t).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})+'</small></div>').join('')
  :'<div class="swmeta" style="color:#a8977a">Noch keine Nachrichten. Unterhaltung unter Spielern. Nachrichten werden nach '+V1100_TAGE+' Tagen gelöscht.</div>')+'</div></div>'
  +'<div class="swfehler"></div><div class="swsend"><textarea data-sw-msg maxlength="2000" placeholder="Nachricht …"></textarea><button type="button" class="swgo" data-sw-send>Senden</button></div>';
 const mx=Math.max(0,...L.map(m=>m.t)),g=tvPcGel();if(mx>(g[key]||0)){g[key]=mx;tvLS('pcGel',g);setTimeout(()=>{const b=document.querySelector('#swBtnC .swbadge');swUnread();if(b){b.hidden=!V1100.unread;b.textContent=V1100.unread>99?'99+':String(V1100.unread)}},0)}
 return h}
function tvPcTakt(){clearInterval(V1136.pcTimer);V1136.pcTimer=null;if(V1100.mode==='spieler'&&V1100.panel==='c')V1136.pcTimer=setInterval(()=>{if(V1100.panel!=='c'){tvPcTakt();return}if(!document.hidden)tvPcPoll()},10000)}
{const _c=swCHtml;swCHtml=function(){if(V1100.mode!=='spieler')return _c();const s=V1100.chatSel;if(V1136.oeffne||!s)return tvPcListe();if(String(s)[0]==='@')return tvPcHtml();
 return _c().replace('<header>','<header><button type="button" data-sw-back>‹</button>')}}
{const _o=swOpen;swOpen=function(p){tvPanelZu();if(p==='c'&&V1100.mode==='spieler'){V1136.oeffne=1;try{_o(p)}finally{V1136.oeffne=0}V1100.chatSel=null;V1100._ui='';swUi();tvPcPoll()}else _o(p);tvPcTakt()}}
{const _u=swUnread;swUnread=function(){let n=_u();if(V1100.mode==='spieler'){n+=tvPcUnread('alle');for(const s of tvPcPartner())n+=tvPcUnread(tvPcKey(s.benutzer));V1100.unread=n}return n}}
{const _s=swSend;swSend=function(t){if(V1100.mode==='spieler'&&String(V1100.chatSel||'')[0]==='@'){tvPcSend(t);return}return _s(t)}}
{const _p=swPoll;swPoll=async function(j){await _p(j);if(V1100.mode==='spieler')await tvPcPoll()}}

/* ---------------- Daten */
function tvSpiele(){return (V1136.D&&V1136.D.spiele)||[]}
function tvSp(id){return tvSpiele().find(s=>s.id===id)}
async function tvLaden(neu){if(!tvOnline()){V1136.err='Die Taverne ist nur angemeldet (online) verfügbar.';tvRender();return}if(V1136.lade)return;V1136.lade=1;
 try{const [D,st,hi]=await Promise.all([V1136.D&&!neu?V1136.D:swRaw(V1136.T,'taverne/spiele.json'),swRaw(V1136.T,'taverne/stats.json'),swRaw(V1136.T,'taverne/historie/'+tvIch()+'.json')]);
  V1136.D=D&&Array.isArray(D.spiele)?D:{spiele:[]};V1136.st=st&&st.s?st:{v:1,s:{}};V1136.hi=hi&&Array.isArray(hi.h)?hi:{v:1,h:[]};V1136.err=''}
 catch(e){V1136.err='Taverne nicht geladen: '+(e.message||e)}
 finally{V1136.lade=0;tvRender();tvPanelUi();tvKnopfUi()}}
/* Ergebnis buchen (ab Etappe 2 beim Partieende). E={id,sp,t,teil:[benutzer],ein:0|Gold je Spieler,erg:{b:'s'|'n'|'u'|'a'|'f'},gold:{b:±Gold}}
   Abbruch (a) wird nicht gewertet. Bereits gebuchte Partien (ids) werden übersprungen. */
function tvBuchen(E){const max=(V1136.D&&V1136.D.historie)||50;
 swMerk(V1136.T,'taverne/stats.json',o=>{o=o&&o.s?o:{v:1,s:{},ids:[]};o.ids=o.ids||[];if(o.ids.includes(E.id))return o;o.ids.push(E.id);if(o.ids.length>500)o.ids=o.ids.slice(-500);
  const S=o.s[E.sp]=o.s[E.sp]||{};for(const b of E.teil){const r=E.erg[b];if(!r||r==='a')continue;const x=S[b]=S[b]||{p:0,w:0,d:0,se:0,be:0};x.p++;
   if(r==='s'){x.w++;x.se++;x.be=Math.max(x.be,x.se)}else{if(r==='u')x.d++;x.se=0}}return o},'Taverne · Bestenliste');
 for(const b of E.teil)swMerk(V1136.T,'taverne/historie/'+b+'.json',o=>{o=o&&Array.isArray(o.h)?o:{v:1,h:[]};if(o.h.some(x=>x.id===E.id))return o;
  o.h.push({id:E.id,t:E.t||Date.now(),sp:E.sp,g:E.teil.filter(x=>x!==b),e:E.ein||0,r:E.erg[b]||'a',gd:(E.gold||{})[b]||0});o.h.sort((a,c)=>a.t-c.t);if(o.h.length>max)o.h=o.h.slice(-max);return o},'Taverne · Historie')}

/* ---------------- Bestenliste */
function tvMin(){return (V1136.D&&V1136.D.minPartien)||5}
function tvRang(sp){const S=((V1136.st&&V1136.st.s)||{})[sp]||{},min=tvMin();
 return Object.entries(S).map(([b,x])=>({b,p:x.p||0,w:x.w||0,d:x.d||0,be:x.be||0,wr:(x.p||0)>=min?(x.w||0)/x.p:null}))
  .sort((a,c)=>((c.wr==null?-1:c.wr)-(a.wr==null?-1:a.wr))||(c.be-a.be)||(c.p-a.p)||(c.w-a.w)||a.b.localeCompare(c.b))}
function tvMeister(sp){const r=tvRang(sp)[0];return r&&r.wr!=null?r:null}
function tvGesamt(){const A={},S=(V1136.st&&V1136.st.s)||{};
 for(const sp of Object.keys(S))for(const [b,x] of Object.entries(S[sp])){const g=A[b]=A[b]||{b,n:0,sp:[],w:0,p:0,be:0};g.w+=x.w||0;g.p+=x.p||0;g.be=Math.max(g.be,x.be||0)}
 for(const s of tvSpiele()){const m=tvMeister(s.id);if(m&&A[m.b]){A[m.b].n++;A[m.b].sp.push(s.name)}}
 return Object.values(A).sort((a,c)=>(c.n-a.n)||(c.be-a.be)||(c.w-a.w)||(c.p-a.p)||a.b.localeCompare(c.b))}
function tvGross(){const g=tvGesamt()[0];return g&&g.n?g:null}

/* ---------------- Reiter */
function tvOpen(){V1M.top='taverne';v911Show();tvRender();tvLaden()}
{const _r=v911Render;v911Render=function(){const el=$('tablesBody');if(el&&typeof V1M!=='undefined'&&V1M.top==='taverne'){tvRender();return}return _r.apply(this,arguments)}}
{const _s=v911Show;v911Show=function(){_s.apply(this,arguments);const on=V1M.top==='taverne';if($('tabTaverne'))$('tabTaverne').setAttribute('aria-selected',String(on));
 if(on){for(const k of ['tabTables','tabSchiffskampf'])if($(k))$(k).setAttribute('aria-selected','false');const h=document.querySelector('#tablesView h2');if(h)h.textContent='Taverne'}}}
{const _h=v911Hide;v911Hide=function(){_h.apply(this,arguments);if($('tabTaverne'))$('tabTaverne').setAttribute('aria-selected','false')}}
function tvRender(){const el=$('tablesBody');if(!el||typeof V1M==='undefined'||V1M.top!=='taverne')return;let h='';try{h=tvHtml()}catch(e){console.warn('Taverne',e);h='<p class="sb-err">Anzeige nicht möglich: '+esc(String(e.message||e))+'</p>'}el.innerHTML=h;tvBilderSetzen(el)}
function tvHtml(){const subs=[['spiele','Spiele'],['beste','Bestenliste'],['saal','Spielsaal'],['meine','Meine Partien']];
 let h='<div class="tv">'+(atlas.player||V1136.frei?'':'<p class="v911-note">Taverne – für Spieler noch nicht sichtbar (Freigabe mit Etappe 10).</p>');
 if(V1136.err)h+='<p class="sb-err">'+esc(V1136.err)+'</p>';
 h+='<div class="tv-sub">'+subs.map(([k,l])=>'<button type="button" data-tv="sub" data-k="'+k+'" class="'+(V1136.sub===k?'on':'')+'">'+l+'</button>').join('')+'<button type="button" data-tv="neu" title="Neu laden">↻</button></div>';
 if(!V1136.D)return h+'<p class="sum-note">'+(V1136.lade?'Lade …':'Keine Daten.')+'</p></div>';
 const g=tvGross();if(g)h+='<div class="tv-gm"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M4 18 L4 9 L8 12 L12 6 L16 12 L20 9 L20 18 Z"/><path d="M4 20.5 L20 20.5"/></svg><div><b>Großmeister der Tavernen: '+esc(tvName(g.b))+'</b><small>'+g.n+' Meistertitel · '+esc(g.sp.join(', '))+'</small></div></div>';
 if(V1136.sub==='spiele')h+=tvSpieleHtml();else if(V1136.sub==='beste')h+=tvBesteHtml();else if(V1136.sub==='saal')h+=tvSaalHtml();else h+=tvMeineHtml();
 return h+'</div>'}
function tvSpieleHtml(){let h='<div class="tv-grid">';
 for(const s of tvSpiele()){const m=tvMeister(s.id);
  h+='<div class="tv-spiel"><h4>'+esc(s.name)+'</h4><div class="tv-tags"><span>'+(s.min===s.max?s.min:s.min+'–'+s.max)+' Spieler</span>'+(s.tags||[]).map(t=>'<span>'+esc(t)+'</span>').join('')+'</div><p>'+esc(s.kurz||'')+'</p>'
   +'<div class="tv-m">Meister: '+(m?'<b>'+esc(tvName(m.b))+'</b> · '+Math.round(m.wr*100)+' % ('+m.p+' Partien)':'– <small>(noch niemand mit '+tvMin()+' Partien)</small>')+'</div>'
   +'<div class="tv-k"><button type="button" data-tv="regeln" data-id="'+esc(s.id)+'">Regeln</button></div></div>'}
 h+='</div><h4 class="tv-h">Tische <small>(je Partie zufällig einer)</small></h4><div class="tv-tische">'+((V1136.D.tische)||[]).map(p=>'<div class="tv-tisch" data-tvbild="'+esc(p)+'"></div>').join('')+'</div>';
 return h}
function tvBesteHtml(){const L=tvSpiele();if(!L.length)return '';if(!tvSp(V1136.sel))V1136.sel=L[0].id;const s=tvSp(V1136.sel),R=tvRang(s.id),min=tvMin();
 const mx=k=>Math.max(0,...R.map(r=>r[k]));const mw=Math.max(-1,...R.map(r=>r.wr==null?-1:r.wr));
 let h='<div class="tv-sub tv-sub2">'+L.map(x=>'<button type="button" data-tv="sel" data-id="'+esc(x.id)+'" class="'+(x.id===s.id?'on':'')+'">'+esc(x.name)+'</button>').join('')+'</div><div class="tv-zwei"><div>';
 h+='<table class="tv-t"><thead><tr><th>'+esc(s.name)+'</th><th>Winrate</th><th>längste Serie</th><th>Partien</th></tr></thead><tbody>';
 h+=R.length?R.map((r,i)=>'<tr><td>'+(i===0&&r.wr!=null?'<span class="tv-gold">Meister</span> ':'')+esc(tvName(r.b))+'</td><td'+(r.wr!=null&&r.wr===mw?' class="tv-max"':'')+'>'+(r.wr==null?'– <small>('+r.w+'/'+r.p+', unter '+min+' Partien)</small>':Math.round(r.wr*100)+' % <small>('+r.w+'/'+r.p+')</small>')+'</td><td'+(r.be&&r.be===mx('be')?' class="tv-max"':'')+'>'+r.be+'</td><td'+(r.p&&r.p===mx('p')?' class="tv-max"':'')+'>'+r.p+'</td></tr>').join('')
  :'<tr><td colspan="4"><small>Noch keine Partien.</small></td></tr>';
 h+='</tbody></table></div><div><table class="tv-t"><thead><tr><th>Bestenliste gesamt</th><th>Meistertitel</th><th>Siege</th><th>Partien</th></tr></thead><tbody>';
 const G=tvGesamt();h+=G.length?G.map((g,i)=>'<tr><td>'+(i===0&&g.n?'<span class="tv-gold">Großmeister</span> ':'')+esc(tvName(g.b))+'</td><td>'+g.n+'</td><td>'+g.w+'</td><td>'+g.p+'</td></tr>').join(''):'<tr><td colspan="4"><small>Noch keine Partien.</small></td></tr>';
 return h+'</tbody></table><p class="tv-note">Winrate zählt ab '+min+' Partien. Meister je Spiel: höchste Winrate; bei Gleichstand längste Siegesserie, dann Partien. Großmeister: meiste Meistertitel. Remis zählt als Partie und beendet die Serie; Abbruch wird nicht gewertet.</p></div></div>'}
function tvSaalHtml(){return '<p class="sum-note">Spiel eröffnen, Herausforderungen annehmen oder ablehnen und laufende Partien folgen mit Etappe 2.</p>'}
function tvMeineHtml(){const ich=tvIch(),L=V1136.offen||[];let h='<h4 class="tv-h">Laufende Partien</h4>';
 h+=L.length?'':'<p class="sum-note">Keine laufenden oder offenen Partien.</p>';
 const H=((V1136.hi&&V1136.hi.h)||[]).slice().reverse();
 h+='<h4 class="tv-h">Historie <small>(letzte '+((V1136.D&&V1136.D.historie)||50)+' Partien)</small></h4>';
 if(!H.length)return h+'<p class="sum-note">Noch keine beendeten Partien.</p>';
 h+='<table class="tv-t"><thead><tr><th>Datum</th><th>Spiel</th><th>Gegner</th><th>Einsatz</th><th>Ergebnis</th><th>Gold</th></tr></thead><tbody>'
  +H.map(x=>{const s=tvSp(x.sp);return '<tr><td>'+tvDat(x.t)+'</td><td>'+esc(s?s.name:x.sp)+'</td><td>'+esc((x.g||[]).map(tvName).join(', '))+'</td><td>'+(x.e?x.e+' Gold':'Ehre')+'</td><td class="tv-r'+x.r+'">'+esc(TV_ERG[x.r]||x.r)+'</td><td>'+(x.gd?(x.gd>0?'+':'')+x.gd:'–')+'</td></tr>'}).join('')+'</tbody></table>';
 return h}
async function tvBild(p){if(V1136.img[p])return V1136.img[p];try{const r=await swApi(V1136.T,p,{raw:true});if(r.ok){V1136.img[p]=URL.createObjectURL(await r.blob());return V1136.img[p]}}catch(e){}return null}
function tvBilderSetzen(el){el.querySelectorAll('[data-tvbild]').forEach(async d=>{const u=await tvBild(d.dataset.tvbild);if(u)d.style.backgroundImage='url("'+u+'")'})}

/* ---------------- Regeln */
function tvRegelText(t){const Z=String(t||'').split('\n');let h='',tab=[],li=[];
 const fl=()=>{if(tab.length){h+='<table class="tv-t tv-rt">'+tab.map(r=>'<tr>'+r.map(c=>'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</table>';tab=[]}if(li.length){h+='<ul>'+li.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>';li=[]}};
 for(let z of Z){const r=z.replace(/\s+$/,'');if(!r.trim()){fl();continue}
  if(r.includes('\t')){if(li.length)fl();tab.push(r.split('\t').map(x=>x.trim()));continue}
  if(/^\s*[*•\-–]\s+/.test(r)&&!/^\s*–\s*$/.test(r)){if(tab.length)fl();li.push(r.replace(/^\s*[*•\-–]\s+/,''));continue}
  fl();if(/^⸻+$/.test(r.trim()))h+='<hr>';else if(/^\d+(\.\d+)*\.?\s+\S/.test(r.trim())&&r.length<80)h+='<h5>'+esc(r.trim())+'</h5>';else h+='<p>'+esc(r.trim())+'</p>'}
 fl();return h}
function tvRegeln(id){const s=tvSp(id);if(!s)return;const d=document.createElement('div');d.className='tv-dlg';
 d.innerHTML='<div class="tv-dlgi"><header><b>'+esc(s.name)+'</b><small>'+esc(s.sub||'')+'</small><button type="button" data-tvx>×</button></header><div class="tv-dlgb">'
  +'<p class="tv-lore">'+esc(s.lore||'')+'</p>'+(s.klar&&s.klar.length?'<h5>Tischregeln (Klarstellungen)</h5><ul>'+s.klar.map(k=>'<li>'+esc(k)+'</li>').join('')+'</ul>':'')
  +'<h5>Regeln</h5>'+(s.regeln?'<div class="tv-regeln">'+tvRegelText(s.regeln)+'</div>':'<p class="sum-note">Regeltext folgt.</p>')+'</div></div>';
 d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-tvx]'))d.remove()});document.body.appendChild(d)}
function tvAktion(d){if(d.tv==='sub'){V1136.sub=d.k;tvRender();return}if(d.tv==='sel'){V1136.sel=d.id;tvRender();return}if(d.tv==='neu'){tvLaden(true);return}if(d.tv==='regeln')tvRegeln(d.id)}

/* ---------------- Spiele-Knopf */
function tvAmZug(){return (V1136.offen||[]).filter(p=>p.amZug||p.frage).length}
function tvKnopf(){if(!tvSicht()||!tvOnline())return;const d=document.getElementById('swTisch');if(!d){setTimeout(tvKnopf,1500);return}if(document.getElementById('swBtnT'))return;
 const b=document.createElement('button');b.type='button';b.id='swBtnT';b.title='Spiele';b.innerHTML=TV_ICON+'<span class="swbadge" hidden></span>';d.appendChild(b);b.onclick=()=>tvPanel();tvKnopfUi()}
function tvKnopfUi(){const b=document.querySelector('#swBtnT .swbadge');if(!b)return;const n=tvAmZug();b.hidden=!n;b.textContent=String(n)}
function tvPanelZu(){const p=document.getElementById('tvPanel');if(p)p.remove()}
function tvPanel(){if(document.getElementById('tvPanel')){tvPanelZu();return}swOpen(null);const el=document.createElement('div');el.className='swpanel';el.id='tvPanel';el.setAttribute('data-sw','tisch');document.body.appendChild(el);
 el.addEventListener('click',e=>{const x=e.target.closest('[data-tvp]');if(!x)return;const k=x.dataset.tvp;if(k==='x')tvPanelZu();else if(k==='taverne'){tvPanelZu();tvOpen()}});tvPanelUi();tvLaden()}
function tvPanelUi(){const el=document.getElementById('tvPanel');if(!el)return;const L=V1136.offen||[];
 el.innerHTML='<header><b>Spiele</b><button type="button" data-tvp="x">×</button></header><div class="swbody">'
  +(L.length?L.map(p=>'<div class="swsp'+(p.amZug||p.frage?' tv-zug':'')+'" data-tvp="tisch" data-id="'+swE(p.id)+'"><div><b>'+swE(p.name||'')+'</b><div class="swmeta" style="font-size:12px;color:#a8977a">'+swE(p.info||'')+'</div></div></div>').join('')
   :'<div class="swmeta" style="color:#a8977a">Keine offenen Partien.</div>')
  +'</div><div class="swsend"><button type="button" class="swgo" data-tvp="taverne">Zur Taverne</button></div>'}

/* ---------------- Start */
function tvCss(){if(document.getElementById('tvCss'))return;const c=document.createElement('style');c.id='tvCss';c.textContent=
 '.tv-sub{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 12px}.tv-sub button{background:#e7d6b0;border:1px solid #c5b081;border-radius:14px;padding:5px 13px;font:500 13px system-ui;color:#2b1e16;cursor:pointer}.tv-sub button.on{background:#4b2d55;color:#fff;border-color:#4b2d55}'
 +'.tv-sub2 button{border-radius:6px;padding:4px 10px;font-size:12.5px}.tv-gm{display:flex;align-items:center;gap:12px;background:linear-gradient(90deg,#3a2a1e,#5a3d22);color:#f6e3ae;border-radius:8px;padding:9px 14px;margin-bottom:12px}.tv-gm b{display:block;font:400 18px Georgia,serif}.tv-gm small{font-size:12px}'
 +'.tv-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px}.tv-spiel{background:#f6ecd4;border:1px solid #d9c59a;border-radius:8px;padding:10px;color:#2b1e16;display:flex;flex-direction:column}.tv-spiel h4{margin:0 0 4px;font:400 16px Georgia,serif}.tv-spiel p{margin:4px 0;font-size:12.5px;color:#5a4a3a;flex:1}'
 +'.tv-tags span{display:inline-block;font-size:10.5px;background:#e2cfa4;border-radius:3px;padding:1px 5px;margin:0 3px 2px 0}.tv-m{font-size:12px;color:#6b4a2b}.tv-m b{color:#9a6a10}.tv-k{margin-top:6px}.tv-k button{background:#3a2a1e;color:#f6e3ae;border:0;border-radius:6px;padding:5px 11px;font:600 12.5px system-ui;cursor:pointer}'
 +'.tv-h{margin:14px 0 6px;font:400 16px Georgia,serif}.tv-h small{font:12px system-ui;color:#6b5a45}.tv-tische{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}.tv-tisch{aspect-ratio:16/9;border-radius:6px;background:#2b1e16 center/cover no-repeat;box-shadow:0 1px 4px rgba(0,0,0,.4)}'
 +'.tv-zwei{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px}.tv-t{width:100%;border-collapse:collapse;font-size:13px}.tv-t th{text-align:left;background:#e2cfa4;padding:5px 7px;font-weight:600}.tv-t td{padding:5px 7px;border-top:1px solid #d9c59a}.tv-t small{color:#6b5a45}.tv-max{font-weight:700}.tv-gold{color:#9a6a10;font-weight:700}.tv-note{font-size:12px;color:#6b5a45}'
 +'.tv-rs{color:#2f6b4f;font-weight:600}.tv-rn,.tv-rf{color:#8a2d23}.tv-ra{color:#6b5a45}'
 +'.tv-dlg{position:fixed;inset:0;z-index:9700;background:rgba(10,8,6,.6);display:flex;align-items:center;justify-content:center;padding:16px}.tv-dlgi{background:#f3e9d2;color:#2b1e16;border-radius:10px;max-width:760px;width:100%;max-height:calc(100vh - 32px);display:flex;flex-direction:column;box-shadow:0 10px 30px rgba(0,0,0,.6)}'
 +'.tv-dlgi header{display:flex;align-items:baseline;gap:10px;padding:10px 14px;border-bottom:1px solid #d9c59a}.tv-dlgi header b{font:400 20px Georgia,serif}.tv-dlgi header small{flex:1;color:#6b5a45}.tv-dlgi header button{border:1px solid #c5b081;background:#e7d6b0;border-radius:6px;padding:2px 9px;cursor:pointer}'
 +'.tv-dlgb{overflow:auto;padding:10px 16px 16px;font-size:13.5px;line-height:1.45}.tv-dlgb h5{font:600 14px system-ui;margin:12px 0 4px}.tv-dlgb p{margin:4px 0}.tv-dlgb ul{margin:4px 0 4px 18px;padding:0}.tv-lore{font-style:italic;color:#4a3a2a}.tv-rt td{font-size:12.5px}'
 +'#tvPanel .tv-zug{outline:2px solid #c9a24a}';document.head.appendChild(c)}
function tvInit(){try{if(!document.getElementById('tvCssC')){const c=document.createElement('style');c.id='tvCssC';c.textContent='#swPanel .swsp .n{align-self:center}';document.head.appendChild(c)}
 if(!tvSicht()||$('tabTaverne'))return;const t=$('tabSchiffskampf')||$('tabSchlachten')||$('tabSheets')||$('tabTables');if(!t)return;tvCss();
 const b=document.createElement('button');b.setAttribute('role','tab');b.id='tabTaverne';b.setAttribute('aria-selected','false');b.title='Taverne: Spiele, Bestenliste, Partien';b.textContent='Taverne';t.after(b);b.onclick=()=>tvOpen();
 const root=$('tablesView');if(root)root.addEventListener('click',e=>{if(typeof V1M==='undefined'||V1M.top!=='taverne')return;const x=e.target.closest&&e.target.closest('[data-tv]');if(!x)return;e.preventDefault();tvAktion(x.dataset,x)});
 tvKnopf()}catch(e){console.warn('Taverne',e)}}
setTimeout(tvInit,2600);
