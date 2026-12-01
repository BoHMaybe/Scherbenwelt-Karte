
/* ================================================================ V11.03 · Stufe 7b: Nebenjobs und Alternativpunkte (Hausregeln), Bogen als Datei, Charakter ohne Bogen
   Alle Regelinhalte (Jobs, Stufen, Boni, Tageslimits, Schulen, Großmeister-Grenze, AP-Kosten, Texte, Listen) stehen ausschließlich in V1103_REG;
   sie werden beim Einbau aus dem privaten SL-Repo eingesetzt (scherbenwelt-sl/regeln/hausregeln.json) und liegen nicht im Werkzeug.
   Je Charakter: neben = {jobs:[{k,aus,log:[{t,p,x}]}], ap:{gesamt,kaeufe:[{id,k,ap,x,t}]}}. D&D-Beyond-Import und „Charakter aktualisieren“
   berühren neben nie. Prüfpflichtig (Stempel): gewählte Jobs, AP gesamt, AP-Käufe; frei: Punkteeinträge. Keine Wirkung auf Atlasdaten oder Wirtschaft. */
const V1103_REG=/*@@REGELN@@*/null;
const V1103={sel:null,form:{}};
function v1103Kurz(k){const K=(((V1103_REG||{}).ap||{}).kosten||[]).find(x=>x.k===k);return (K&&(K.kurz||K.x))||k}
function v1103Jobs(){return (V1103_REG&&V1103_REG.jobs)||[]}
function v1103Job(k){return v1103Jobs().find(j=>j.k===k)||null}
function v1103N(c){let N=c.neben;if(!N||Array.isArray(N)){const alt=Array.isArray(N)&&N.length?N:null;N=c.neben={jobs:[],ap:{gesamt:(V1103_REG&&V1103_REG.ap&&V1103_REG.ap.start)||3,kaeufe:[]}};if(alt)N.alt=alt}
 N.jobs=Array.isArray(N.jobs)?N.jobs:[];N.ap=N.ap||{gesamt:3,kaeufe:[]};N.ap.kaeufe=Array.isArray(N.ap.kaeufe)?N.ap.kaeufe:[];if(N.ap.gesamt==null)N.ap.gesamt=3;for(const j of N.jobs)j.log=Array.isArray(j.log)?j.log:[];return N}
function v1103Aktiv(c){return v1103N(c).jobs.filter(j=>!j.aus&&v1103Job(j.k))}
function v1103Ohne(c){return !!c.ohne&&Object.keys((c.d&&c.d.f)||{}).filter(k=>k!=='CharacterName').length===0&&!((c.d&&c.d.z)||[]).length}
function v1103Heute(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function v1103Art(c,J){return !!(J&&J.limitArtKl)&&String(((c.d||{}).f||{})['CLASS LEVEL']||'').toLowerCase().includes(String(J.limitArtKl).toLowerCase())}
function v1103Lv(job,p){let l=1;job.stufen.forEach((s,i)=>{if(s!=null&&p>=s)l=Math.max(l,i+1)});return l}
/* Stand aller aktiven Jobs inkl. Großmeister-Grenze (Reihenfolge nach Datum, an dem Stufe 5 erreicht wurde) */
function v1103Stand(c){const out=[];
 for(const j of v1103Aktiv(c)){const J=v1103Job(j.k),L=j.log.slice().sort((a,b)=>String(a.t).localeCompare(String(b.t)));let s=0,t5=null;const s5=J.stufen[4];
  for(const e of L){s+=+e.p||0;if(t5==null&&s5!=null&&s>=s5)t5=e.t||''}if(s5==null||s<s5)t5=null;
  const lim=J.limitArt&&v1103Art(c,J)?J.limitArt:J.limit,heute=j.log.filter(e=>e.t===v1103Heute()).reduce((a,e)=>a+(+e.p||0),0);
  const roh=v1103Lv(J,s);out.push({j,J,pts:s,roh,lv:roh,t5,lim,heute,gm:''})}
 const f5=out.filter(x=>x.roh===5).sort((a,b)=>String(a.t5).localeCompare(String(b.t5)));let slot=null,n=0;
 for(const x of f5){if(!slot){slot=x;n=1;continue}const G=(V1103_REG&&V1103_REG.gm)||{schulmax:1};if(slot.J.schule&&x.J.schule===slot.J.schule&&n<(+G.schulmax||1)){n++;continue}x.lv=4;x.gm='Stufe 5 erreicht, Großmeister-Slot belegt ('+slot.J.n+')'}
 return {liste:out,slot:slot?f5.filter(x=>x.lv===5).map(x=>x.J.n):[]}}
function v1103ApSum(c){return v1103N(c).ap.kaeufe.reduce((a,x)=>a+(+x.ap||0),0)}
function v1103Stufe(c){const t=((c.d||{}).f||{})['CLASS LEVEL']||'';return (t.match(/\d+/g)||[]).reduce((a,x)=>a+(+x),0)}
/* ---------------- Fingerabdruck (prüfpflichtig): importierte Daten + gewählte Jobs + AP; ohne Jobs/AP wie V11.02 */
function v1103PfN(c){const N=v1103N(c);return {jobs:N.jobs.filter(j=>!j.aus).map(j=>j.k).sort(),ap:{g:+N.ap.gesamt,k:N.ap.kaeufe.map(x=>[x.k,+x.ap,x.x||''])}}}
V1097_PF.charaktere=c=>{const n=v1103PfN(c);if(!n.jobs.length&&!n.ap.k.length&&n.ap.g===3)return c.d||{};return {d:c.d||{},n}};
function v1103DiffN(a,b){a=a||{jobs:[],ap:{g:3,k:[]}};const o=[],nm=k=>(v1103Job(k)||{n:k}).n,A=new Set(a.jobs),B=new Set(b.jobs);
 const rm=a.jobs.filter(k=>!B.has(k)).map(nm),ad=b.jobs.filter(k=>!A.has(k)).map(nm);if(rm.length||ad.length)o.push({t:'Nebenjobs',txt:1,a:rm,n:ad});
 if(+a.ap.g!==+b.ap.g)o.push({t:'Alternativpunkte gesamt',a:String(a.ap.g),n:String(b.ap.g)});
 const g=x=>x[1]+' AP · '+v1103Kurz(x[0])+': '+(x[2]||'');
 const ka=a.ap.k.map(g),kb=b.ap.k.map(g),ra=ka.filter(x=>!kb.includes(x)),rb=kb.filter(x=>!ka.includes(x));if(ra.length||rb.length)o.push({t:'AP-Käufe',txt:1,a:ra,n:rb});return o}
v1102Stempel=async function(c){const box=$('v1102stamp'),dbox=$('v1102seit');const z=V1102.ziel;if(!box||z==='lokal'||V1095.mode==='lokal'){V1102.ok[c.id]=false;return}
 await v1097Stamp(box,'charaktere',z,c);let st=null;try{st=await v1097StampState('charaktere',z,c)}catch(e){}V1102.ok[c.id]=!!(st&&st.ok);
 if(!dbox||!st||st.ok)return;const e=v1102FreiEcht(c,st);
 dbox.innerHTML=e?'<details class="v1097det" open><summary>Änderungen seit der letzten Freigabe ('+esc(v1097Dt(e.zeit))+')</summary>'+v1102DiffHtml(v1102Diff(e.d,c.d).concat(v1103DiffN(e.n,v1103PfN(c))))+'</details>'
  +(v1097Sl()?'<div class="v1086bar"><button type="button" data-v1102a="zurueck">Auf freigegebenen Stand zurücksetzen</button></div>':'')
  :'<p class="v911-note">Noch nie freigegeben: die Spielleitung prüft den ganzen Bogen.</p>'};
{const _f=v1097FreiSetzen;v1097FreiSetzen=async function(kind,ben,id,hinweis,frei){if(kind!=='charaktere')return _f.apply(this,arguments);
 const c=V1102.list.find(x=>x.id===id);if(!c)return;if(V1102.dirty)await v1102Save();const fp=await v1097Fp(V1097_PF.charaktere(c));
 await v1097FrSet(o=>{const B=o.boegen[ben]=o.boegen[ben]||{},k='charaktere:'+id,old=B[k]||null;if(frei||(old&&old.fp===fp))B[k]={fp,zeit:new Date().toISOString(),hinweis:hinweis||''};else B[k]={fp:old?old.fp:null,zeit:old?old.zeit:null,hinweis:hinweis||''}});
 if(frei){const sp=v1097Sp(ben),zeit=new Date().toISOString(),N=v1103N(c);const r=await v1097Mod(sp.repo,V1102_FREI,v1097TokRepo(),o=>{o=o||{format:'scherbenwelt-spielerboegen',v:1,frei:{}};o.frei=o.frei||{};
   for(const k of Object.keys(o.frei))if(!V1102.list.some(x=>x.id===k))delete o.frei[k];
   o.frei[id]={fp,zeit,d:JSON.parse(JSON.stringify(c.d)),q:c.quelle||null,n:v1103PfN(c),nv:{jobs:N.jobs.filter(j=>!j.aus).map(j=>j.k),ap:JSON.parse(JSON.stringify(N.ap))}};return o},'Freigabe Charakter · '+v1102Name(c));V1102.frei=r.obj.frei;V1102.freiSha=r.sha}
 status(frei?'Freigegeben: '+v1102Name(c):'Hinweis gespeichert.');V1097.offenT=0;v911Render()}}
/* ---------------- Darstellung: Nebenjobs */
function v1103Tab(t){return '<div class="v1103tt">'+esc(t.t)+'</div><div class="v1103ts"><table class="v1097t v1102tab"><tr>'+t.kopf.map(k=>'<th>'+esc(k)+'</th>').join('')+'</tr>'+(t.zeilen.length?t.zeilen.map(z=>'<tr>'+t.kopf.map((_,i)=>'<td>'+v1102Text(z[i]||'')+'</td>').join('')+'</tr>').join(''):'<tr><td colspan="'+t.kopf.length+'"><i>In der Vorlage ohne Einträge.</i></td></tr>')+'</table></div>'}
function v1103Wbtn(c,J){return (J.wuerfel||[]).map(([f,l])=>{let b='';if(f==='nature'){const m=((c.d||{}).f||{}).Nature;b=m?v1102Btn(c,v1102W20(m),l):''}else b=v1102Btn(c,f,l);return b?'<span class="v1103wl">'+esc(l)+b+'</span>':''}).join('')}
function v1103Karte(c,x){const J=x.J,j=x.j,nx=J.stufen.slice(x.lv).find(s=>s!=null),pr=x.gm?100:nx!=null?Math.max(0,Math.min(100,Math.round(100*(x.pts-(J.stufen[x.lv-1]||0))/(nx-(J.stufen[x.lv-1]||0))))):100;
 const f=V1103.form[j.k]||{};let h='<div class="v1102box v1103job"><div class="v1103hd"><div class="v1103lv"><span>Stufe</span><b>'+x.lv+'</b></div><div class="v1103hk"><h5>'+esc(J.n)+(J.schule?' <small>'+esc(J.schuleN||J.schule)+'</small>':'')+'</h5>'
  +'<div class="v1103bar"><i style="width:'+pr+'%"></i></div><div class="v1102klein">'+x.pts+' Punkte'+(x.gm?' · Stufe 5 gesperrt':nx!=null?' · nächste Stufe ab '+nx:' · höchste Stufe')+(x.lim?' · heute '+x.heute+' / '+x.lim+(x.heute>x.lim?' <b class="v1097no">Tageslimit überschritten</b>':''):'')+'</div>'
  +(x.gm?'<div class="v1102klein v1097no">'+esc(x.gm)+'</div>':'')+'</div><div class="v1103w">'+v1103Wbtn(c,J)+'</div></div>'
  +'<table class="v1097t v1103st">'+J.stufen.map((s,i)=>'<tr class="'+(i+1<=x.lv?'on':'')+'"><td>'+(i+1)+'</td><td>'+(s==null?'–':s)+'</td><td>'+esc(J.boni[i]||(s==null?'(in der Vorlage nicht angegeben)':'–'))+'</td></tr>').join('')+'</table>'
  +'<div class="v1103add"><input type="number" step="1" data-v1103p="'+esc(j.k)+'" placeholder="Punkte" value="'+esc(f.p||'')+'"><input type="text" data-v1103x="'+esc(j.k)+'" placeholder="Anlass (z. B. Langschwert geschmiedet)" value="'+esc(f.x||'')+'"><input type="date" data-v1103t="'+esc(j.k)+'" value="'+esc(f.t||v1103Heute())+'"><button type="button" data-v1103a="plus" data-k="'+esc(j.k)+'">Eintragen</button></div>'
  +'<div class="v1102klein">Punkte durch: '+esc(J.quelle||'–')+'</div>';
 const L=j.log.map((e,i)=>[e,i]).sort((a,b)=>String(b[0].t).localeCompare(String(a[0].t))||b[1]-a[1]);
 if(L.length)h+='<details class="v1097det"><summary>Protokoll ('+L.length+')</summary><table class="v1097t v1102tab"><tr><th>Datum</th><th>Punkte</th><th>Anlass</th><th></th></tr>'+L.map(([e,i])=>'<tr><td>'+esc(e.t||'')+'</td><td>'+esc(String(e.p))+'</td><td>'+esc(e.x||'')+'</td><td><button type="button" class="v1103del" data-v1103a="weg" data-k="'+esc(j.k)+'" data-i="'+i+'" title="Eintrag löschen">×</button></td></tr>').join('')+'</table></details>';
 h+='<details class="v1097det"><summary>Regeln und Listen</summary>'+(J.fehler?'<p class="v1102klein v1097no">'+esc(J.hinweis||'Text aus fehlerhafter Vorlage.')+'</p>':'')+'<ol class="v1103r">'+J.regeln.map(r=>'<li>'+esc(r.replace(/^\d+\.\s*/,''))+'</li>').join('')+'</ol>'+J.tabellen.map(v1103Tab).join('')+'</details>';
 return h+'</div>'}
function v1103Neben(c){if(!V1103_REG)return '<div class="v1102box"><h5>Nebenjobs</h5><p class="v911-note">Hausregeln nicht eingebaut.</p></div>';const S=v1103Stand(c);
 let h='<div class="v1102box v1103kopf"><h5>Nebenjobs</h5><div class="v1102kl"><div class="v1102k"><span>Großmeister-Slot</span><b class="v1102kt">'+(S.slot.length?esc(S.slot.join(' + ')):'frei')+'</b></div>'
  +'<div class="v1102k"><span>Gewählte Jobs</span><b>'+S.liste.length+'</b></div><div class="v1102k"><span>Alternativpunkte frei</span><b>'+(+v1103N(c).ap.gesamt-v1103ApSum(c))+'</b></div></div>'
  +'<div class="v1086bar"><button type="button" data-v1103a="jobs">Jobs auswählen</button><span class="v1102klein">'+esc(V1103_REG.grossmeister)+' Punkte trägst du frei ein; die Auswahl der Jobs prüft die Spielleitung.</span></div></div>';
 if(!S.liste.length)return h+'<p class="v911-note">Noch kein Nebenjob gewählt.</p>';
 return h+'<div class="v1103grid">'+S.liste.map(x=>v1103Karte(c,x)).join('')+'</div>'}
function v1103Ap(c){if(!V1103_REG)return '';const A=V1103_REG.ap,N=v1103N(c),sum=v1103ApSum(c),frei=+N.ap.gesamt-sum,sl=V1095.mode!=='spieler',lv=v1103Stufe(c),js=A.kosten.filter(k=>k.jeStufe).map(k=>[k,N.ap.kaeufe.filter(x=>x.k===k.k).length]).filter(([k,n])=>lv&&n>lv),k0=A.kosten.find(k=>k.k===(V1103.form.apk||A.kosten[0].k))||A.kosten[0];
 return '<div class="v1102box"><h5>Alternativpunkte</h5><div class="v1102kl"><div class="v1102k"><span>Gesamt</span>'+(sl?'<input type="number" min="0" data-v1103g value="'+esc(String(N.ap.gesamt))+'" style="width:70px;text-align:center;font:700 18px Georgia,serif">':'<b>'+esc(String(N.ap.gesamt))+'</b>')+'</div><div class="v1102k"><span>Verbraucht</span><b>'+sum+'</b></div><div class="v1102k"><span>Frei</span><b class="'+(frei<0?'v1097no':'')+'">'+frei+'</b></div></div>'
  +(frei<0?'<p class="v1097no">Mehr Alternativpunkte verbraucht als vorhanden.</p>':'')+js.map(([k,n])=>'<p class="v1097no">'+esc(k.jeStufe)+' ('+n+' gekauft, Stufe '+lv+').</p>').join('')
  +'<div class="v1103ts"><table class="v1097t v1102tab"><tr><th>Kauf</th><th>AP</th><th>Beschreibung</th><th>Datum</th><th></th></tr>'+(N.ap.kaeufe.length?N.ap.kaeufe.map((x,i)=>{const K=A.kosten.find(k=>k.k===x.k);return '<tr><td title="'+esc(K?K.x:x.k)+'">'+esc(v1103Kurz(x.k))+'</td><td><b>'+esc(String(x.ap))+'</b></td><td>'+esc(x.x||'')+'</td><td>'+esc(x.t||'')+'</td><td><button type="button" class="v1103del" data-v1103a="apweg" data-i="'+i+'" title="Kauf löschen">×</button></td></tr>'}).join(''):'<tr><td colspan="5">Noch nichts gekauft.</td></tr>')+'</table></div>'
  +'<div class="v1103add v1103apf"><select data-v1103apk>'+A.kosten.map(k=>'<option value="'+esc(k.k)+'"'+(k===k0?' selected':'')+'>'+esc((k.min===k.max?k.min:k.min+'–'+k.max)+' AP · '+v1103Kurz(k.k))+'</option>').join('')+'</select>'
  +'<input type="number" data-v1103apn min="'+k0.min+'" max="'+k0.max+'" value="'+esc(String(V1103.form.apn||k0.min))+'"><input type="text" data-v1103apx placeholder="Was genau (z. B. Feat War Caster, Zauber Shield)" value="'+esc(V1103.form.apx||'')+'"><button type="button" data-v1103a="apneu">Kaufen</button></div><div class="v1102klein">'+esc(k0.x)+'</div>'
  +'<p class="v1102klein">Käufe und „Gesamt“ prüft die Spielleitung (Stempel).</p></div>'
  +'<div class="v1102box"><h5>Regeln</h5>'+(A.fehler?'<p class="v1102klein v1097no">'+esc(A.hinweis||'')+'</p>':'')+'<ol class="v1103r">'+A.regeln.map(r=>'<li>'+esc(r.replace(/^\d+\.\s*/,''))+'</li>').join('')+'</ol><table class="v1097t v1102tab"><tr><th>Kosten</th><th>Effekt</th></tr>'+A.kosten.map(k=>'<tr><td style="white-space:nowrap">'+(k.min===k.max?k.min:k.min+'–'+k.max)+' AP</td><td><b>'+esc(v1103Kurz(k.k))+'</b><br>'+esc(k.x)+'</td></tr>').join('')+'</table></div>'}
v1102Seite6=function(c){return V1102.seite==='ap'?v1103Ap(c):v1103Neben(c)};
if(!V1102_SEITEN.some(x=>x[0]==='ap'))V1102_SEITEN.push(['ap','Alternativpunkte']);
{const _s=v1102Seite1;v1102Seite1=function(c,U){let h=_s.apply(this,arguments);try{if(!V1103_REG)return h;const S=v1103Stand(c),N=v1103N(c);
 h+='<div class="v1102box v1103mini"><h5>Nebenjobs und Alternativpunkte</h5><div class="v1102kl">'+(S.liste.length?S.liste.map(x=>'<div class="v1102k"><span>'+esc(x.J.n)+'</span><b>'+x.lv+'</b></div>').join(''):'<div class="v1102klein">Kein Nebenjob gewählt.</div>')
  +'<div class="v1102k"><span>AP frei</span><b>'+(+N.ap.gesamt-v1103ApSum(c))+' / '+esc(String(N.ap.gesamt))+'</b></div></div></div>'}catch(e){}return h}}
{const _b=v1102Bogen;v1102Bogen=function(c){v1103N(c);if(!v1103Ohne(c)){if(!V1102_SEITEN.some(x=>x[0]===V1102.seite))V1102.seite='bogen';
  return _b.apply(this,arguments).replace('<button type="button" class="v1102upd" data-v1102a="upd">Charakter aktualisieren</button>','<span class="v1103knopf"><button type="button" class="v1102upd" data-v1103a="datei">Als Datei sichern</button><button type="button" class="v1102upd" data-v1102a="upd">Charakter aktualisieren</button></span>')}
 if(V1102.seite!=='ap')V1102.seite='neben';
 return '<div class="v1086sheet v1097rel v1102sheet"><div class="v1102top"><div class="v1102kopf"><div class="v1102nm">'+esc(v1102Name(c))+'</div><div class="v1102klein">Charakter ohne Bogen – nur Nebenjobs und Alternativpunkte. Mit „D&D-Beyond-PDF einlesen“ wird daraus ein vollständiger Bogen; Nebenjobs bleiben erhalten.</div></div>'
  +'<div class="v1102rechts"><span class="v1103knopf"><button type="button" class="v1102upd" data-v1103a="datei">Als Datei sichern</button><button type="button" class="v1102upd" data-v1102a="upd">D&D-Beyond-PDF einlesen</button></span><div class="v1097stampbox" id="v1102stamp"></div></div></div>'
  +'<div id="v1102seit"></div><div class="v911-modes v914sub v1102nav">'+[['neben','Nebenjobs'],['ap','Alternativpunkte']].map(([k,l])=>'<button type="button" data-v1102s="'+k+'" class="'+(V1102.seite===k?'on':'')+'">'+l+'</button>').join('')+'</div>'
  +v1102Seite6(c)+'</div>'}}
{const _r=v1102Render;v1102Render=function(el){_r.apply(this,arguments);try{const b=el.querySelector('[data-v1102a="neu"]');if(b&&!el.querySelector('[data-v1103a="ohne"]'))el.querySelectorAll('#v1102sel option').forEach(o=>{o.textContent=o.textContent.replace(/ · $/,'')});b.insertAdjacentHTML('afterend','<button type="button" data-v1103a="ohne">Neuer Charakter ohne Bogen (nur Nebenjobs)</button><button type="button" data-v1103a="einlesen">Bogen aus Datei einlesen</button><input type="file" id="v1103file" accept=".json,application/json" style="display:none">');
 const n=el.querySelector('.v911-note');if(n&&V1095.mode!=='sl'&&!n.dataset.v1103){n.dataset.v1103=1;n.insertAdjacentHTML('beforeend',' Nebenjobs und Alternativpunkte stehen auf eigenen Seiten des Bogens und werden vom Import nie verändert. „Als Datei sichern“ speichert den ganzen Bogen für die Nutzung ohne Anmeldung; „Bogen aus Datei einlesen“ holt ihn zurück.')}}catch(e){}}}
/* ---------------- Jobauswahl (beim Anlegen und später) */
function v1103JobWahl(akt){return '<div class="v1103wahl"><div class="v1103tt">Nebenjobs (später änderbar)</div>'+v1103Jobs().map(J=>'<label><input type="checkbox" data-v1103job="'+esc(J.k)+'"'+(akt.includes(J.k)?' checked':'')+'> '+esc(J.n)+(J.schule?' <small>'+esc(J.schuleN||J.schule)+'</small>':'')+'</label>').join('')+'</div>'}
function v1103JobsSetzen(c,ks){const N=v1103N(c);for(const j of N.jobs)j.aus=!ks.includes(j.k);for(const k of ks)if(!N.jobs.some(j=>j.k===k))N.jobs.push({k,aus:false,log:[]})}
{const _d=v1102Dlg;v1102Dlg=function(html,ok,okText){if(okText==='Anlegen'&&V1103_REG){V1103.sel=[];html+=v1103JobWahl([]);const _ok=ok;ok=function(){const n0=V1102.list.length;_ok();const c=V1102.list[V1102.list.length-1];if(c&&V1102.list.length>n0){v1103N(c);v1103JobsSetzen(c,V1103.sel||[]);v1102Changed();v911Render()}}}
 return _d.call(this,html,ok,okText)}}
/* ---------------- Bogen als Datei */
function v1103Sichern(c){const o={format:'scherbenwelt-charakter',v:1,gesichert:new Date().toISOString(),von:v1095Wer(),charakter:JSON.parse(JSON.stringify(c))};
 const b=new Blob([JSON.stringify(o,null,1)],{type:'application/json'}),a=document.createElement('a'),u=URL.createObjectURL(b);a.href=u;a.download='Charakter_'+v1102Name(c).replace(/[^\wÄÖÜäöüß-]+/g,'_')+'_'+v1103Heute()+'.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(u);a.remove()},2000);status('Bogen als Datei gesichert.')}
async function v1103Einlesen(file){if(!file)return;let o;try{o=JSON.parse(await file.text())}catch(e){status('Datei nicht lesbar.',true);return}
 if(!o||o.format!=='scherbenwelt-charakter'||!o.charakter||!o.charakter.d||!o.charakter.id){v1102Dlg('<h4>Nicht eingelesen</h4><p>Keine Charakterdatei des Atlas (mit „Als Datei sichern“ erstellt). D&D-Beyond-PDFs bitte über „Neuer Charakter“ bzw. „Charakter aktualisieren“ einlesen.</p>',()=>{},'OK');return}
 const n=o.charakter;v1103N(n);const C=V1102,alt=C.list.find(x=>x.id===n.id);
 if(alt){v1103N(alt);const D=v1102Diff(alt.d,n.d).concat(v1103DiffN(v1103PfN(alt),v1103PfN(n)));
  v1102Dlg('<h4>Bogen ersetzen · '+esc(v1102Name(alt))+'</h4><p class="v911-note">Die Datei vom '+esc(v1097Dt(o.gesichert))+' ersetzt den ganzen Bogen einschließlich laufender Werte, Nebenjobs und Alternativpunkte.</p>'+v1102DiffHtml(D),()=>{const i=C.list.indexOf(alt);C.list[i]=n;C.cur=n.id;v1102Changed();status('Bogen aus Datei übernommen: '+v1102Name(n));v911Render()},'Ersetzen');return}
 v1102Dlg('<h4>Bogen aus Datei</h4><table class="v1097t"><tr><th>Name</th><td>'+esc(v1102Name(n))+'</td></tr><tr><th>Klasse und Stufe</th><td>'+esc((n.d.f||{})['CLASS LEVEL']||'–')+'</td></tr><tr><th>Gesichert</th><td>'+esc(v1097Dt(o.gesichert))+(o.von?' von '+esc(o.von):'')+'</td></tr><tr><th>Nebenjobs</th><td>'+esc(v1103Aktiv(n).map(j=>v1103Job(j.k).n).join(', ')||'–')+'</td></tr></table>',
  ()=>{C.list.push(n);C.cur=n.id;v1102Changed();status('Bogen aus Datei eingelesen: '+v1102Name(n));v911Render()},'Übernehmen')}
/* ---------------- Ereignisse */
function v1103Init(){if(V1103._init)return;V1103._init=1;const ok=()=>typeof V1M!=='undefined'&&V1M.top==='boegen'&&V1095.sub==='charaktere',cur=()=>V1102.list.find(x=>x.id===V1102.cur);
 document.addEventListener('click',e=>{const t=e.target;if(!t.closest||!ok())return;
  const z=t.closest('[data-v1102a="zurueck"]');if(z){e.stopPropagation();e.preventDefault();(async()=>{const c=cur();if(!c)return;const st=await v1097StampState('charaktere',V1102.ziel,c),fe=v1102FreiEcht(c,st);if(!fe){status('Kein gültiger freigegebener Stand vorhanden.',true);return}
   if(!confirm('Bogen „'+v1102Name(c)+'“ auf den freigegebenen Stand vom '+v1097Dt(fe.zeit)+' zurücksetzen?'))return;c.d=JSON.parse(JSON.stringify(fe.d));if(fe.q)c.quelle=fe.q;
   if(fe.nv){const N=v1103N(c);v1103JobsSetzen(c,fe.nv.jobs||[]);N.ap=JSON.parse(JSON.stringify(fe.nv.ap||{gesamt:3,kaeufe:[]}))}v1102Changed();status('Auf freigegebenen Stand zurückgesetzt.');v911Render()})();return}
  const b=t.closest('[data-v1103a]');if(!b)return;const a=b.dataset.v1103a,c=cur();
  if(a==='einlesen'){const f=$('v1103file');if(f){f.value='';f.click()}return}
  if(a==='ohne'){V1103.sel=[];v1102Dlg('<h4>Neuer Charakter ohne Bogen</h4><p class="v911-note">Nur Nebenjobs und Alternativpunkte. Ein D&D-Beyond-PDF kann später eingelesen werden.</p><label class="v1097wide">Name<input type="text" id="v1103name" placeholder="Name des Charakters"></label>'+v1103JobWahl([]),()=>{},'Charakter anlegen');
   setTimeout(()=>{const i=$('v1103name');if(i)i.focus()},50);return}
  if(!c)return;const N=v1103N(c);
  if(a==='datei'){v1103Sichern(c);return}
  if(a==='jobs'){V1103.sel=v1103Aktiv(c).map(j=>j.k);v1102Dlg('<h4>Nebenjobs auswählen · '+esc(v1102Name(c))+'</h4><p class="v911-note">Abgewählte Jobs behalten ihr Protokoll und kommen bei erneuter Wahl zurück. Die Auswahl prüft die Spielleitung.</p>'+v1103JobWahl(V1103.sel),()=>{v1103JobsSetzen(c,V1103.sel||[]);v1102Changed();v911Render()},'Übernehmen');return}
  if(a==='plus'){const k=b.dataset.k,j=N.jobs.find(x=>x.k===k),F=V1103.form[k]||{},p=Math.round(+F.p||0);if(!j)return;if(!p){status('Punkte eintragen (ganze Zahl, auch negativ zur Korrektur).',true);return}
   const J=v1103Job(k),t1=F.t||v1103Heute(),vor=v1103Stand(c).liste.find(x=>x.j===j);j.log.push({t:t1,p,x:(F.x||'').trim()});V1103.form[k]={};
   const S=v1103Stand(c).liste.find(x=>x.j===j),lim=J.limitArt&&v1103Art(c,J)?J.limitArt:J.limit,tag=j.log.filter(e=>e.t===t1).reduce((s,e)=>s+(+e.p||0),0);
   v1102Changed();status(J.n+': +'+p+' Punkte'+(S&&vor&&S.lv>vor.lv?' – Stufe '+S.lv+' erreicht':'')+(lim&&tag>lim?' – Hinweis: Tageslimit '+lim+' überschritten ('+tag+')':''),!!(lim&&tag>lim));v911Render();return}
  if(a==='weg'){const j=N.jobs.find(x=>x.k===b.dataset.k),i=+b.dataset.i;if(!j||!j.log[i]||!confirm('Eintrag löschen?'))return;j.log.splice(i,1);v1102Changed();v911Render();return}
  if(a==='apneu'){const A=V1103_REG.ap,K=A.kosten.find(k=>k.k===(V1103.form.apk||A.kosten[0].k))||A.kosten[0],n=Math.round(+(V1103.form.apn||K.min));
   if(!(n>=K.min&&n<=K.max)){status('AP für diesen Kauf: '+(K.min===K.max?K.min:K.min+' bis '+K.max)+'.',true);return}if(!(V1103.form.apx||'').trim()){status('Bitte beschreiben, was gekauft wird.',true);return}
   N.ap.kaeufe.push({id:'ap'+Date.now().toString(36),k:K.k,ap:n,x:V1103.form.apx.trim(),t:v1103Heute()});V1103.form.apx='';V1103.form.apn='';v1102Changed();v911Render();return}
  if(a==='apweg'){const i=+b.dataset.i;if(!N.ap.kaeufe[i]||!confirm('Kauf löschen?'))return;N.ap.kaeufe.splice(i,1);v1102Changed();v911Render();return}},true);
 document.addEventListener('input',e=>{const t=e.target;if(!t.dataset)return;
  for(const [a,f] of [['v1103p','p'],['v1103x','x'],['v1103t','t']])if(t.dataset[a]){const k=t.dataset[a];(V1103.form[k]=V1103.form[k]||{})[f]=t.value;return}
  if(t.dataset.v1103apn!==undefined){V1103.form.apn=t.value;return}if(t.dataset.v1103apx!==undefined){V1103.form.apx=t.value;return}},true);
 document.addEventListener('change',e=>{const t=e.target;if(!t.dataset)return;
  if(t.dataset.v1103job){const s=V1103.sel=V1103.sel||[],k=t.dataset.v1103job;if(t.checked){if(!s.includes(k))s.push(k)}else V1103.sel=s.filter(x=>x!==k);return}
  if(t.id==='v1103file'&&ok()){v1103Einlesen(t.files&&t.files[0]);return}
  if(!ok())return;const c=V1102.list.find(x=>x.id===V1102.cur);
  if(t.dataset.v1103t){(V1103.form[t.dataset.v1103t]=V1103.form[t.dataset.v1103t]||{}).t=t.value;return}
  if(t.dataset.v1103apk!==undefined){V1103.form.apk=t.value;V1103.form.apn='';v911Render();return}
  if(t.dataset.v1103g!==undefined&&c){const v=Math.max(0,Math.round(+t.value||0));v1103N(c).ap.gesamt=v;v1102Changed();v911Render();return}},true);
 /* Anlegen ohne Bogen: Name aus dem Dialog (vor dem Schließen gelesen) */
 document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.v1102dlg [data-ok]');if(!b)return;const i=$('v1103name');if(!i)return;const nm=i.value.trim();
  if(!nm){e.stopPropagation();e.preventDefault();i.focus();status('Bitte einen Namen eingeben.',true);return}
  const c={id:'ch'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),name:nm,ohne:1,layout:'ddb',quelle:{zeit:new Date().toISOString(),von:v1095Wer(),ohne:1},d:{f:{CharacterName:nm},z:[],zs:[],zk:[]},lokal:{w:{},vorb:{},slots:{}},neben:null};
  v1103N(c);v1103JobsSetzen(c,V1103.sel||[]);V1102.list.push(c);V1102.cur=c.id;V1102.seite='neben';v1102Changed();status('Charakter ohne Bogen angelegt: '+nm);setTimeout(v911Render,0)},true);
 try{document.head.insertAdjacentHTML('beforeend','<style id="v1103css">'
  +'.v1103grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:10px}.v1103hd{display:flex;gap:10px;align-items:flex-start}.v1103hk{flex:1}.v1103hk h5{margin:2px 0 4px}'
  +'.v1103lv{border:1px solid #8a6a22;border-radius:10px;text-align:center;padding:3px 8px;background:#fffaf0;min-width:54px}.v1103lv span{display:block;font-size:10px;text-transform:uppercase;letter-spacing:.04em;color:#6b5a3a}.v1103lv b{font:700 24px Georgia,serif}'
  +'.v1103bar{height:8px;border:1px solid #c9b48a;border-radius:6px;background:#fff;overflow:hidden}.v1103bar i{display:block;height:100%;background:linear-gradient(90deg,#c9a24a,#8a6a22)}.v1103w{display:flex;flex-direction:column;gap:3px;align-items:flex-end}.v1103wl{font-size:11px;color:#6b5a3a;white-space:nowrap}.v1102sheet input::placeholder{color:#b3a383!important;opacity:1}'
  +'.v1103st td{font-size:12px;color:#9a8a6a;padding:1px 8px 1px 0;vertical-align:top}.v1103st tr.on td{color:#3a2a14}.v1103st tr.on td:first-child{font-weight:700;color:#7a1f1f}'
  +'.v1103add{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0 2px}.v1103add input,.v1103add select{font-size:13px;padding:3px 5px;border:1px solid #c9b48a;border-radius:6px;background:#fffdf7;color:#3a2a14;color-scheme:light}.v1103add input[type=number]{width:76px}.v1103add input[type=text]{flex:1;min-width:150px}.v1103add select{max-width:100%;flex:1 1 100%}'
  +'.v1103add button{border:1px solid #8a6a22;background:#f3e2b8;border-radius:6px;padding:3px 10px;color:#3a2a14;cursor:pointer}.v1103del{border:0;background:none;color:#a33;font-size:16px;cursor:pointer}'
  +'.v1103r{margin:4px 0 6px 18px;padding:0}.v1103r li{font-size:12px;margin:2px 0}.v1103tt{font:600 11px system-ui,sans-serif;text-transform:uppercase;letter-spacing:.05em;color:#8a6a22;margin:8px 0 2px}.v1103ts{overflow-x:auto}.v1103ts td{font-size:12px}'
  +'.v1103knopf{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}.v1103wahl{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:4px 12px;margin:8px 0}.v1103wahl label{font-size:14px;color:inherit}.v1103wahl small{opacity:.7}'
  +'.v1102dlg #v1103name{font-size:15px;padding:5px;margin-top:3px}.v1103mini{margin-top:10px}@media(max-width:640px){.v1103grid{grid-template-columns:1fr}.v1103knopf{justify-content:flex-start}}'
  +'</style>')}catch(e){}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',v1103Init);else v1103Init();
