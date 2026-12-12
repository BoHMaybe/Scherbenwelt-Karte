
/* ================================================================
   V11.37 · Taverne Etappe 2: Spielsaal und Spieltisch
   Spiel eröffnen (1–5 Gegner, Einsatz Ehre oder Gold je Spieler, Tisch zufällig), Herausforderungen annehmen/ablehnen (Verfall nach 7 Tagen),
   eine offene Partie je Spielart und Spieler (Eröffnung bis Ende), Start sobald alle angenommen haben, Frist 7 Tage für die ganze Partie,
   Abbruch nur gemeinsam (nicht gewertet), Spieltisch als Fenster über der Karte mit Plätzen, Tischchat und Gesten.
   Ablage: scherbenwelt-tisch/taverne/partien/<id>_<teilnehmer>.json; Buchung in Bestenliste und Historie beim Ende.
   Abfrage: am offenen Tisch alle 4 s, bei eigener offener Partie oder offener Taverne alle 60 s, sonst im Takt des Flüsterns; nur bei sichtbarer App.
   Spielmodule (ab Etappe 3) melden sich in TV_MOD[spiel] an: start(P,now), html(P,ich,hilfe), klick(P,ich,dataset)->zug, aktion(P,ich,zug,now). */
const V1137={auto:{},A:{},sha:{},busy:0,last:0,tick:null,tisch:null,klein:false,form:{sp:'',geg:[],geld:false,ein:10},alt:{},gebucht:null,err:'',senden:0};
const TV_TAG=86400000,TV_FRIST=7*TV_TAG,TV_HALT=14*TV_TAG,TV_ETAPPE={kniffel:3,luegenpoker:4,zwergenhaemmer:5,knochenwurf:6,fantasypoker:7,tarot:8,spiegelschach:9};
const TV_GESTE={prost:'hebt den Krug – Prost!',klopfen:'klopft auf den Tisch.',lachen:'lacht laut.'};
const TV_MOD={};
function tvP(id){return V1137.A[id]}
function tvPT(P,b){return (P.teil||[]).find(t=>t.b===b)}
function tvPAktiv(P){return (P.teil||[]).filter(t=>t.st==='ja').map(t=>t.b)}
function tvPOffen(P){return P&&(P.status==='einladung'||P.status==='laeuft')}
function tvPMein(P){const t=tvPT(P,tvIch());return !!t&&t.st!=='nein'}
function tvMeine(){return Object.values(V1137.A).filter(tvPMein).sort((a,b)=>b.t0-a.t0)}
function tvBelegt(b,sp){return Object.values(V1137.A).some(P=>P.sp===sp&&tvPOffen(P)&&(t=>t&&t.st!=='nein')(tvPT(P,b)))}
function tvSpName(P){const s=tvSp(P.sp);return s?s.name:P.sp}
function tvEin(P){return P.ein>0?P.ein+' Gold je Spieler':'um die Ehre'}
function tvTage(ms){const d=Math.max(0,Math.ceil(ms/TV_TAG));return d===1?'1 Tag':d+' Tage'}
/* ---------------- Regeln der Partie (rein, auf frischen Daten) */
function tvPRegel(P,now){const sp=tvSp(P.sp)||{min:2,max:6};
 if(P.status==='einladung'){if(now>P.t0+TV_FRIST)P.teil.forEach(t=>{if(t.st==='offen')t.st='nein'});
  const ja=P.teil.filter(t=>t.st==='ja').length,mog=P.teil.filter(t=>t.st!=='nein').length;
  if(mog<sp.min){P.status='verfallen';P.tEnde=now}
  else if(!P.teil.some(t=>t.st==='offen')&&ja>=sp.min){P.status='laeuft';P.tStart=now;P.frist=now+TV_FRIST;P.zug=[];P.s={};P.abbruch={};const M=TV_MOD[P.sp];if(M&&M.start)M.start(P,now)}}
 else if(P.status==='laeuft'&&now>P.frist){const akt=tvPAktiv(P),inakt=(P.zug||[]).filter(b=>akt.includes(b));P.erg={};
  for(const b of akt)P.erg[b]=inakt.length?(inakt.includes(b)?'f':'s'):'u';P.grund='frist';tvPEnde(P,now)}
 return P}
function tvPEnde(P,now){P.status='beendet';P.tEnde=now;P.zug=[];P.abbruch={};const akt=tvPAktiv(P);P.gold={};
 if(P.ein>0){const W=akt.filter(b=>P.erg[b]==='s');if(W.length&&W.length<akt.length){const anteil=Math.floor(P.ein*akt.length/W.length);for(const b of akt)P.gold[b]=(W.includes(b)?anteil:0)-P.ein}}}
/* ---------------- Abfrage */
async function tvPPoll(){if(!tvOnline()||!tvSicht()||V1137.busy)return;V1137.busy=1;V1137.last=Date.now();
 try{if(!V1136.D)await tvLaden();const F=await swDir(V1136.T,'taverne/partien'),seen=new Set();
  for(const f of F){const m=f.name.match(/^([^_]+)_(.+)\.json$/);if(!m)continue;seen.add(m[1]);if(V1137.sha[m[1]]===f.sha&&V1137.A[m[1]])continue;
   const o=await swRaw(V1136.T,'taverne/partien/'+f.name);V1137.sha[m[1]]=f.sha;if(o&&o.id){o.pfad='taverne/partien/'+f.name;V1137.A[o.id]=o}}
  for(const id of Object.keys(V1137.A))if(!seen.has(id))delete V1137.A[id];V1137.err=''}
 catch(e){V1137.err='Partien nicht geladen: '+(e.message||e)}finally{V1137.busy=0}
 tvPNach()}
function tvPNach(){const ich=tvIch(),now=Date.now();
 if(V1137.gebucht===null)V1137.gebucht=tvLS('gebucht')||[];
 for(const P of tvMeine()){
  // fällige Übergänge (Verfall, Frist) schreibt der erste, der sie bemerkt
  if(tvPOffen(P)){const c=tvPRegel(JSON.parse(JSON.stringify(P)),now);if((c.status!==P.status||JSON.stringify(c.teil)!==JSON.stringify(P.teil))&&now-(V1137.auto[P.id]||0)>30000){V1137.auto[P.id]=now;tvPAkt(P.id,'auto')}}
  // Buchung (Bestenliste, Historie) – mehrfach unschädlich
  if((P.status==='beendet'||P.status==='abgebrochen')&&!V1137.gebucht.includes(P.id)){tvBuchen({id:P.id,sp:P.sp,t:P.tEnde,teil:tvPAktiv(P),ein:P.ein||0,erg:P.erg||{},gold:P.gold||{}});V1137.gebucht.push(P.id);V1137.gebucht=V1137.gebucht.slice(-300);tvLS('gebucht',V1137.gebucht)}
  // alte beendete Partien entfernt der Eröffner
  if(!tvPOffen(P)&&P.von===ich&&P.tEnde&&now-P.tEnde>TV_HALT&&V1137.sha[P.id])tvPWeg(P);
  // Hinweise
  const a=V1137.alt[P.id],t=tvPT(P,ich),zug=(P.zug||[]).includes(ich);
  if(a){if(a.status==='einladung'&&P.status==='laeuft')tvHinweis(tvSpName(P)+': Die Partie beginnt.');
   if(a.status!==P.status&&P.status==='beendet')tvHinweis(tvSpName(P)+': Partie beendet – '+(TV_ERG[(P.erg||{})[ich]]||'')+'.');
   if(a.status!==P.status&&(P.status==='verfallen'||P.status==='zurueckgezogen'))tvHinweis(tvSpName(P)+': Herausforderung '+(P.status==='verfallen'?'verfallen':'zurückgezogen')+'.');
   if(!a.zug&&zug&&P.status==='laeuft')tvHinweis(tvSpName(P)+': Du bist am Zug.');
   if(P.status==='laeuft'&&Object.keys(P.abbruch||{}).length&&!a.ab&&!(P.abbruch||{})[ich])tvHinweis(tvSpName(P)+': Abbruch vorgeschlagen.');
   const nc=(P.chat||[]).filter(m=>m.t>a.chatT&&m.von!==ich);if(nc.length&&V1137.tisch!==P.id)tvHinweis('Tischchat '+tvSpName(P)+' · '+tvName(nc[nc.length-1].von)+': '+String(nc[nc.length-1].x).slice(0,60))}
  if(P.status==='einladung'&&t&&t.st==='offen'&&!(tvLS('gefragt')||[]).includes(P.id))tvFrage(P);
  V1137.alt[P.id]={status:P.status,zug,ab:Object.keys(P.abbruch||{}).length>0,chatT:Math.max(0,...(P.chat||[]).map(m=>m.t))}}
 V1136.offen=tvMeine().filter(tvPOffen).map(P=>{const t=tvPT(P,ich),frage=P.status==='einladung'&&t&&t.st==='offen',amZug=P.status==='laeuft'&&(P.zug||[]).includes(ich),ab=P.status==='laeuft'&&Object.keys(P.abbruch||{}).length&&!(P.abbruch||{})[ich];
  return {id:P.id,name:tvSpName(P),amZug:amZug||ab,frage,info:(frage?'Herausforderung von '+tvName(P.von):P.status==='einladung'?'wartet auf Annahme':amZug?'Du bist am Zug':ab?'Abbruch vorgeschlagen':'läuft')+' · '+tvEin(P)}});
 const el=$('tablesBody'),f=document.activeElement;if(!(el&&f&&el.contains(f)&&['INPUT','SELECT','TEXTAREA'].includes(f.tagName)))tvRender();
 tvPanelUi();tvKnopfUi();tvTischUi()}
function tvHinweis(x){try{swToast({l:'Taverne',x})}catch(e){}}
async function tvPWeg(P){try{const r=await swApi(V1136.T,P.pfad,{method:'DELETE',body:JSON.stringify({message:'Taverne · alte Partie entfernt',sha:V1137.sha[P.id]})});if(r.ok){delete V1137.A[P.id];delete V1137.sha[P.id]}}catch(e){}}
/* ---------------- Aktionen */
async function tvPAkt(id,a,x){const P0=tvP(id);if(!P0)return false;const ich=tvIch(),now=Date.now();let ok=false;
 try{const r=await v1097Mod(V1136.T,P0.pfad,swTok(),o=>{if(!o||!o.id)return o;const P=o;tvPRegel(P,now);const t=tvPT(P,ich);ok=true;
   if(a==='ja'&&P.status==='einladung'&&t&&t.st==='offen'){if(tvBelegtAusser(ich,P)){ok=false;return P}t.st='ja'}
   else if(a==='nein'&&P.status==='einladung'&&t&&t.st==='offen')t.st='nein';
   else if(a==='zurueck'&&P.status==='einladung'&&P.von===ich){P.status='zurueckgezogen';P.tEnde=now}
   else if(a==='abbruch'&&P.status==='laeuft'&&t&&t.st==='ja'){P.abbruch=P.abbruch||{};P.abbruch[ich]=now;const akt=tvPAktiv(P);
    if(akt.every(b=>P.abbruch[b])){P.status='abgebrochen';P.tEnde=now;P.zug=[];P.erg={};akt.forEach(b=>P.erg[b]='a');P.gold={}}}
   else if(a==='abbruchNein'&&P.status==='laeuft')P.abbruch={};
   else if(a==='chat'&&t){P.chat=P.chat||[];if(!P.chat.some(m=>m.id===x.id))P.chat.push(x);if(P.chat.length>200)P.chat=P.chat.slice(-200)}
   else if(a==='zug'&&P.status==='laeuft'&&t&&t.st==='ja'){const M=TV_MOD[P.sp];ok=!!(M&&M.aktion&&M.aktion(P,ich,x,now)!==false)}
   else if(a!=='auto')ok=false;
   tvPRegel(P,now);P.seq=(P.seq||0)+1;return P},'Taverne · '+tvSpName(P0));
  if(r&&r.obj){r.obj.pfad=P0.pfad;V1137.A[id]=r.obj;V1137.sha[id]=null}V1137.err=ok||a==='auto'?'':'Aktion nicht möglich.'}
 catch(e){V1137.err='Nicht gespeichert: '+(e.message||e)}
 tvPNach();return ok}
function tvBelegtAusser(b,P0){return Object.values(V1137.A).some(P=>P.id!==P0.id&&P.sp===P0.sp&&tvPOffen(P)&&(t=>t&&t.st!=='nein')(tvPT(P,b)))}
async function tvPNeu(){const F=V1137.form,sp=tvSp(F.sp),ich=tvIch();V1137.err='';
 if(!sp){V1137.err='Bitte ein Spiel wählen.';tvRender();return}if(tvBelegt(ich,sp.id)){V1137.err='Du hast bereits eine offene Partie '+sp.name+'.';tvRender();return}
 const geg=F.geg.filter(b=>b!==ich);if(geg.length<sp.min-1||geg.length>sp.max-1){V1137.err=sp.name+': '+(sp.min-1===sp.max-1?sp.min-1:(sp.min-1)+' bis '+(sp.max-1))+' Gegner wählen.';tvRender();return}
 const bel=geg.filter(b=>tvBelegt(b,sp.id));if(bel.length){V1137.err=bel.map(tvName).join(', ')+' hat bereits eine offene Partie '+sp.name+'.';tvRender();return}
 const ein=F.geld?Math.round(+F.ein||0):0;if(F.geld&&ein<1){V1137.err='Bitte einen Goldbetrag angeben.';tvRender();return}
 const id=sp.id+'-'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),teil=[{b:ich,st:'ja'}].concat(geg.map(b=>({b,st:'offen'}))),nT=((V1136.D&&V1136.D.tische)||[]).length||6;
 const P={v:1,id,sp:sp.id,von:ich,t0:Date.now(),teil,ein,tisch:1+Math.floor(Math.random()*nT),status:'einladung',chat:[],seq:0,abbruch:{}},pfad='taverne/partien/'+id+'_'+teil.map(t=>t.b).join('.')+'.json';
 V1137.senden=1;tvRender();
 try{const r=await v1097Mod(V1136.T,pfad,swTok(),o=>o&&o.id?o:P,'Taverne · Herausforderung '+sp.name);const o=(r&&r.obj)||P;o.pfad=pfad;V1137.A[id]=o;V1137.form.geg=[];tvHinweis('Herausforderung gesendet: '+sp.name+' an '+geg.map(tvName).join(', ')+'.')}
 catch(e){V1137.err='Nicht gesendet: '+(e.message||e)}finally{V1137.senden=0}tvPNach()}
/* ---------------- Herausforderung als Hinweisfenster */
function tvFrage(P){const g=tvLS('gefragt')||[];g.push(P.id);tvLS('gefragt',g.slice(-200));if(document.getElementById('tvFrage'))return;
 const d=document.createElement('div');d.id='tvFrage';d.className='tv-frage';d.setAttribute('data-sw','tisch');
 d.innerHTML='<b>Herausforderung!</b><div>'+swE(tvName(P.von))+' fordert dich zu <b>'+swE(tvSpName(P))+'</b> heraus – '+swE(tvEin(P))+'.</div>'
  +(P.teil.length>2?'<small>Mitspieler: '+swE(P.teil.filter(t=>t.b!==P.von&&t.b!==tvIch()).map(t=>tvName(t.b)).join(', '))+'</small>':'')
  +'<div class="tv-fk"><button type="button" data-tvq="ja">Annehmen</button><button type="button" data-tvq="nein">Ablehnen</button><button type="button" data-tvq="spaeter">Später</button></div>';
 d.addEventListener('click',e=>{const b=e.target.closest('[data-tvq]');if(!b)return;const q=b.dataset.tvq;d.remove();if(q==='ja'||q==='nein')tvPAkt(P.id,q)});document.body.appendChild(d)}
/* ---------------- Spielsaal und Meine Partien */
function tvZeileP(P){const ich=tvIch(),t=tvPT(P,ich),akt=P.teil.map(x=>tvName(x.b)+(P.status==='einladung'?' <small>('+({ja:'angenommen',nein:'abgelehnt',offen:'offen'}[x.st])+')</small>':'')).join(', ');
 let st='',k='';
 if(P.status==='einladung'){st=t&&t.st==='offen'?'<b>Herausforderung an dich</b>':'wartet auf Annahme';st+=' · verfällt in '+tvTage(P.t0+TV_FRIST-Date.now());
  if(t&&t.st==='offen')k=(tvBelegtAusser(ich,P)?'<small>Du hast bereits eine offene Partie dieser Spielart.</small> ':'<button type="button" data-tv="p" data-a="ja" data-id="'+P.id+'">Annehmen</button>')+'<button type="button" class="tv-b2" data-tv="p" data-a="nein" data-id="'+P.id+'">Ablehnen</button>';
  if(P.von===ich)k+='<button type="button" class="tv-b2" data-tv="p" data-a="zurueck" data-id="'+P.id+'">Zurückziehen</button>'}
 else if(P.status==='laeuft'){const zug=(P.zug||[]).includes(ich),ab=Object.keys(P.abbruch||{}).length;st=(zug?'<b>Du bist am Zug</b>':(P.zug||[]).length?esc((P.zug||[]).map(tvName).join(', '))+' am Zug':'läuft')+(ab?' · Abbruch vorgeschlagen':'')+' · Frist '+tvTage(P.frist-Date.now());
  k='<button type="button" data-tv="tisch" data-id="'+P.id+'">Zum Tisch</button>'}
 return '<tr'+(P.status==='einladung'&&t&&t.st==='offen'||(P.zug||[]).includes(ich)?' class="tv-hl"':'')+'><td><b>'+esc(tvSpName(P))+'</b><br><small>von '+esc(tvName(P.von))+'</small></td><td>'+akt+'</td><td>'+esc(tvEin(P))+'</td><td>'+st+'</td><td class="tv-tk">'+k+'</td></tr>'}
function tvTabP(L,leer){return L.length?'<table class="tv-t tv-pt"><thead><tr><th>Partie</th><th>Spieler</th><th>Einsatz</th><th>Stand</th><th></th></tr></thead><tbody>'+L.map(tvZeileP).join('')+'</tbody></table>':'<p class="sum-note">'+leer+'</p>'}
function tvSaalHtml(){if(!tvOnline())return '<p class="sum-note">Der Spielsaal ist nur angemeldet verfügbar.</p>';const ich=tvIch(),F=V1137.form,L=tvMeine().filter(tvPOffen);
 if(!tvSp(F.sp))F.sp=(tvSpiele().find(s=>!tvBelegt(ich,s.id))||tvSpiele()[0]||{}).id||'';const sp=tvSp(F.sp)||{min:2,max:6};
 const geg=[{benutzer:'sl',name:'Spielleitung'}].concat(swListe()).filter(s=>s.benutzer!==ich);F.geg=F.geg.filter(b=>geg.some(s=>s.benutzer===b));
 let h=V1137.err?'<p class="sb-err">'+esc(V1137.err)+'</p>':'';
 h+='<h4 class="tv-h">Herausforderungen und laufende Partien</h4>'+tvTabP(L,'Keine offenen Herausforderungen oder laufenden Partien.');
 h+='<h4 class="tv-h">Spiel eröffnen</h4><div class="tv-form"><label>Spiel <select data-tvf="sp">'+tvSpiele().map(s=>'<option value="'+esc(s.id)+'"'+(s.id===F.sp?' selected':'')+(tvBelegt(ich,s.id)?' disabled':'')+'>'+esc(s.name)+(tvBelegt(ich,s.id)?' (offen)':'')+'</option>').join('')+'</select></label>'
  +'<div class="tv-geg"><span>Herausfordern ('+(sp.min-1===sp.max-1?sp.min-1:(sp.min-1)+'–'+(sp.max-1))+')</span>'+geg.map(s=>{const bel=tvBelegt(s.benutzer,F.sp);return '<label class="'+(bel?'tv-aus':'')+'" title="'+(bel?'hat bereits eine offene Partie dieser Spielart':'')+'"><input type="checkbox" data-tvf="geg" value="'+esc(s.benutzer)+'"'+(F.geg.includes(s.benutzer)?' checked':'')+(bel?' disabled':'')+'> '+esc(s.name)+'</label>'}).join('')+'</div>'
  +'<div class="tv-ein"><span>Einsatz</span><label><input type="radio" name="tvEin" data-tvf="geld" value="0"'+(F.geld?'':' checked')+'> um die Ehre</label><label><input type="radio" name="tvEin" data-tvf="geld" value="1"'+(F.geld?' checked':'')+'> um die Geld</label>'
  +(F.geld?'<label><input type="number" min="1" step="1" data-tvf="ein" value="'+esc(String(F.ein))+'"> Gold je Spieler</label>':'')+'</div>'
  +'<p><button type="button" data-tv="neuP"'+(V1137.senden?' disabled':'')+'>'+(V1137.senden?'Sende …':'Herausforderung senden')+'</button> <small>Der Tisch wird zufällig gewählt.</small></p></div>';
 const A=(V1136.D&&V1136.D.allg)||[];if(A.length)h+='<details class="tv-allg"><summary>Regeln des Spielsaals</summary><ul>'+A.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></details>';
 return h}
function tvMeineHtml(){const L=tvMeine().filter(tvPOffen);let h='<h4 class="tv-h">Laufende und offene Partien</h4>'+tvTabP(L,'Keine laufenden oder offenen Partien.');
 const H=((V1136.hi&&V1136.hi.h)||[]).slice().reverse();h+='<h4 class="tv-h">Historie <small>(letzte '+((V1136.D&&V1136.D.historie)||50)+' Partien)</small></h4>';
 if(!H.length)return h+'<p class="sum-note">Noch keine beendeten Partien.</p>';
 return h+'<table class="tv-t"><thead><tr><th>Datum</th><th>Spiel</th><th>Gegner</th><th>Einsatz</th><th>Ergebnis</th><th>Gold</th></tr></thead><tbody>'
  +H.map(x=>{const s=tvSp(x.sp);return '<tr><td>'+tvDat(x.t)+'</td><td>'+esc(s?s.name:x.sp)+'</td><td>'+esc((x.g||[]).map(tvName).join(', '))+'</td><td>'+(x.e?x.e+' Gold':'Ehre')+'</td><td class="tv-r'+x.r+'">'+esc(TV_ERG[x.r]||x.r)+'</td><td>'+(x.gd?(x.gd>0?'+':'')+x.gd:'–')+'</td></tr>'}).join('')+'</tbody></table>'}
{const _a=tvAktion;tvAktion=function(d,x){if(d.tv==='p'){tvPAkt(d.id,d.a);return}if(d.tv==='neuP'){tvPNeu();return}if(d.tv==='tisch'){tvTischAuf(d.id);return}
 if(d.tv==='neu'){tvLaden(true);return}return _a(d,x)}}
{const _l=tvLaden;tvLaden=async function(n){await _l(n);if(!V1137.busy)await tvPPoll()}}
function tvForm(e){const x=e.target,k=x.dataset&&x.dataset.tvf;if(!k||typeof V1M==='undefined'||V1M.top!=='taverne')return;const F=V1137.form;
 if(k==='sp'){F.sp=x.value;F.geg=F.geg.filter(b=>!tvBelegt(b,F.sp))}else if(k==='geg'){F.geg=F.geg.filter(b=>b!==x.value);if(x.checked)F.geg.push(x.value)}
 else if(k==='geld')F.geld=x.value==='1';else if(k==='ein'){F.ein=x.value;return}
 V1137.err='';tvRender()}
/* ---------------- Spieltisch */
function tvHilfe(){const v=tvLS('hilfe');return v===null?true:!!v}
function tvTischAuf(id){V1137.tisch=id;V1137.klein=false;tvPanelZu();tvTischUi(true);tvPAkt0(id)}
function tvPAkt0(id){const P=tvP(id);if(P)V1137.alt[id]=Object.assign(V1137.alt[id]||{},{chatT:Math.max(0,...(P.chat||[]).map(m=>m.t))})}
function tvTischZu(){V1137.tisch=null;const w=document.getElementById('tvTisch');if(w)w.remove()}
function tvSitze(P){const ich=tvIch(),L=tvPAktiv(P).length?tvPAktiv(P):P.teil.map(t=>t.b),n=L.length,i0=Math.max(0,L.indexOf(ich));
 return L.map((b,k)=>{const w=Math.PI/2+2*Math.PI*((k-i0+n)%n)/n;return {b,x:50+40*Math.cos(w),y:50+36*Math.sin(w)}})}
function tvTischHtml(P){const ich=tvIch(),M=TV_MOD[P.sp],ab=P.abbruch||{},abN=Object.keys(ab).length,t=tvPT(P,ich),aktiv=t&&t.st==='ja';
 let h='<div class="tv-kopf"><b>'+esc(tvSpName(P))+'</b><small>'+esc(tvEin(P))+(P.ein>0?' · Topf '+P.ein*tvPAktiv(P).length+' Gold':'')+(P.status==='laeuft'?' · Frist '+tvTage(P.frist-Date.now()):'')+'</small>'
  +'<label class="tv-hilfe"><input type="checkbox" data-tvt="hilfe"'+(tvHilfe()?' checked':'')+'> Zughilfe</label><button type="button" data-tvt="klein" title="Verkleinern">'+(V1137.klein?'▢':'–')+'</button><button type="button" data-tvt="zu" title="Schließen (Partie läuft weiter)">×</button></div>';
 if(V1137.klein)return h;
 h+='<div class="tv-tb"><div class="tv-feld" data-tvbild="'+esc(((V1136.D&&V1136.D.tische)||[])[(P.tisch||1)-1]||'')+'">';
 for(const s of tvSitze(P)){const zug=(P.zug||[]).includes(s.b),tt=tvPT(P,s.b);h+='<div class="tv-sitz'+(zug?' am':'')+(s.b===ich?' ich':'')+'" style="left:'+s.x.toFixed(1)+'%;top:'+s.y.toFixed(1)+'%"><b>'+esc(tvName(s.b))+'</b>'
  +(P.status==='einladung'?'<small>'+({ja:'angenommen',nein:'abgelehnt',offen:'offen'}[tt.st])+'</small>':'')+(ab[s.b]?'<small>Abbruch: ja</small>':'')+(M&&M.platz?M.platz(P,s.b,ich):'')+'</div>'}
 h+='<div class="tv-mitte">';
 if(P.status==='einladung')h+='<div class="tv-info">Wartet auf Annahme aller Eingeladenen.<br><small>Verfällt in '+tvTage(P.t0+TV_FRIST-Date.now())+'.</small></div>';
 else if(P.status==='laeuft')h+=M&&M.html?M.html(P,ich,tvHilfe()):'<div class="tv-info">Spielablauf folgt mit Etappe '+(TV_ETAPPE[P.sp]||'')+'.<br><small>Tischchat und Abbruch sind bereits nutzbar.</small></div>';
 else h+='<div class="tv-info">'+esc({beendet:'Partie beendet',abgebrochen:'Partie abgebrochen (nicht gewertet)',verfallen:'Herausforderung verfallen',zurueckgezogen:'Herausforderung zurückgezogen'}[P.status]||P.status)+'</div>'
  +(P.erg?'<table class="tv-t tv-erg">'+tvPAktiv(P).map(b=>'<tr><td>'+esc(tvName(b))+'</td><td class="tv-r'+P.erg[b]+'">'+esc(TV_ERG[P.erg[b]]||'')+'</td><td>'+((P.gold||{})[b]?((P.gold[b]>0?'+':'')+P.gold[b]+' Gold'):'')+'</td></tr>').join('')+'</table>':'');
 h+='</div></div><div class="tv-chat"><div class="tv-cl">'+((P.chat||[]).map(m=>'<div class="tv-cm'+(m.g?' tv-cg':'')+'"><b>'+esc(tvName(m.von))+(m.g?'</b> '+esc(m.x):':</b> '+esc(m.x))+'</div>').join('')||'<small>Noch nichts gesagt.</small>')+'</div>'
  +'<div class="tv-cg2">'+Object.keys(TV_GESTE).map(k=>'<button type="button" data-tvt="geste" data-g="'+k+'">'+{prost:'Prost',klopfen:'Klopfen',lachen:'Lachen'}[k]+'</button>').join('')+'</div>'
  +'<div class="tv-ci"><textarea data-tvt="msg" maxlength="500" placeholder="Nachricht an den Tisch …"></textarea><button type="button" data-tvt="send">Senden</button></div></div></div>';
 h+='<div class="tv-leiste">'+(V1137.err?'<span class="sb-err">'+esc(V1137.err)+'</span>':'');
 if(P.status==='laeuft'&&aktiv)h+=ab[ich]?'<span>Abbruch vorgeschlagen – wartet auf alle.</span><button type="button" data-tvt="abNein">Abbruch zurücknehmen</button>'
  :abN?'<span>'+esc(Object.keys(ab).map(tvName).join(', '))+' schlägt Abbruch vor.</span><button type="button" data-tvt="ab">Zustimmen</button><button type="button" data-tvt="abNein">Ablehnen</button>':'<button type="button" data-tvt="ab">Abbruch vorschlagen</button>';
 if(P.status==='einladung'&&t&&t.st==='offen')h+='<button type="button" data-tvt="ja">Annehmen</button><button type="button" data-tvt="nein">Ablehnen</button>';
 if(P.status==='einladung'&&P.von===ich)h+='<button type="button" data-tvt="zurueck">Zurückziehen</button>';
 return h+'</div>'}
function tvTischUi(neu){const id=V1137.tisch;if(!id)return;const P=tvP(id);let w=document.getElementById('tvTisch');if(!P){if(w)w.remove();V1137.tisch=null;return}
 if(!w){w=document.createElement('div');w.id='tvTisch';w.className='tv-tw';w.setAttribute('data-sw','tisch');document.body.appendChild(w);
  w.addEventListener('click',tvTischKlick);w.addEventListener('change',e=>{if(e.target.dataset.tvt==='hilfe'){tvLS('hilfe',e.target.checked?1:0);tvTischUi()}});
  w.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&e.target.dataset.tvt==='msg'){e.preventDefault();tvTischChat(e.target.value)}})}
 const ta=w.querySelector('[data-tvt=msg]'),txt=ta?ta.value:'',fok=ta&&document.activeElement===ta,cl=w.querySelector('.tv-cl'),unten=!cl||cl.scrollTop+cl.clientHeight>=cl.scrollHeight-20;
 const key=P.id+'|'+P.seq+'|'+V1137.klein+'|'+tvHilfe()+'|'+V1137.err+'|'+Math.floor(Date.now()/3600000);if(!neu&&w.dataset.k===key)return;w.dataset.k=key;
 w.classList.toggle('klein',V1137.klein);w.innerHTML=tvTischHtml(P);tvBilderSetzen(w);
 const ta2=w.querySelector('[data-tvt=msg]');if(ta2){ta2.value=txt;if(fok)ta2.focus()}const cl2=w.querySelector('.tv-cl');if(cl2&&unten)cl2.scrollTop=cl2.scrollHeight;tvPAkt0(P.id)}
function tvTischChat(txt,g){txt=String(txt||'').trim();const id=V1137.tisch;if(!id||(!txt&&!g))return;const ich=tvIch();
 const m={id:ich+'-'+Date.now().toString(36)+Math.random().toString(36).slice(2,4),t:Date.now(),von:ich,x:g?TV_GESTE[g]:txt.slice(0,500)};if(g)m.g=g;
 const ta=document.querySelector('#tvTisch [data-tvt=msg]');if(ta&&!g)ta.value='';tvPAkt(id,'chat',m)}
function tvTischKlick(e){const b=e.target.closest('[data-tvt],[data-tvz]');if(!b)return;const id=V1137.tisch,P=tvP(id);if(!P)return;
 if(b.dataset.tvz!==undefined){const M=TV_MOD[P.sp];if(M&&M.klick){const z=M.klick(P,tvIch(),b.dataset,tvHilfe());if(z)tvPAkt(id,'zug',z);else tvTischUi(true)}return}
 const k=b.dataset.tvt;if(k==='zu'){tvTischZu();return}if(k==='klein'){V1137.klein=!V1137.klein;tvTischUi(true);return}
 if(k==='send'){tvTischChat((document.querySelector('#tvTisch [data-tvt=msg]')||{}).value);return}if(k==='geste'){tvTischChat('',b.dataset.g);return}
 if(k==='ab')tvPAkt(id,'abbruch');else if(k==='abNein')tvPAkt(id,'abbruchNein');else if(k==='ja'||k==='nein'||k==='zurueck')tvPAkt(id,k)}
/* ---------------- Takt */
function tvTakt(){clearInterval(V1137.tick);V1137.tick=setInterval(()=>{if(document.hidden||!tvSicht()||!tvOnline())return;const d=Date.now()-V1137.last;
 const offen=tvMeine().some(tvPOffen),tav=typeof V1M!=='undefined'&&V1M.top==='taverne'&&document.body.classList.contains('tables-mode');
 const iv=V1137.tisch&&!V1137.klein?4000:(offen||tav||document.getElementById('tvPanel'))?60000:0;if(iv&&d>=iv)tvPPoll();else if(V1137.tisch)tvTischUi()},4000)}
{const _p=swPoll;swPoll=async function(j){await _p(j);if(tvSicht()&&Date.now()-V1137.last>3000)await tvPPoll()}}
document.addEventListener('click',e=>{const x=e.target.closest&&e.target.closest('#tvPanel [data-tvp="tisch"]');if(x){tvTischAuf(x.dataset.id)}});
function tvCss2(){if(document.getElementById('tvCss2'))return;const c=document.createElement('style');c.id='tvCss2';c.textContent=
 '.tv-pt td{vertical-align:top}.tv-pt .tv-hl td{background:#fff3d6}.tv-tk button,.tv-form button{background:#3a2a1e;color:#f6e3ae;border:0;border-radius:6px;padding:5px 11px;font:600 12.5px system-ui;cursor:pointer;margin:0 4px 4px 0}.tv-tk .tv-b2{background:#e7d6b0;color:#3a2a1e;border:1px solid #c5b081}'
 +'.tv-form{background:#f6ecd4;border:1px solid #d9c59a;border-radius:8px;padding:10px 12px;display:flex;flex-direction:column;gap:8px;font-size:13px}.tv-form select,.tv-form input[type=number]{padding:4px 6px;border:1px solid #c5b081;border-radius:5px;background:#fffaf0}.tv-form input[type=number]{width:90px}'
 +'.tv-geg,.tv-ein{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center}.tv-geg>span,.tv-ein>span{font-weight:600;min-width:150px}.tv-aus{opacity:.5}.tv-allg{margin-top:10px;font-size:13px}.tv-allg summary{cursor:pointer;font-weight:600}'
 +'.tv-frage{position:fixed;right:calc(80px + var(--swr,0px));top:80px;z-index:9650;background:#fff7e2;color:#2b1e16;border:2px solid #b08a2c;border-radius:10px;padding:10px 14px;width:min(300px,calc(100vw - 40px));font:13px system-ui;box-shadow:0 4px 14px rgba(0,0,0,.5)}.tv-frage small{display:block;color:#6b5a45;margin-top:3px}'
 +'.tv-fk{margin-top:8px;display:flex;gap:6px}.tv-fk button{background:#3a2a1e;color:#f6e3ae;border:0;border-radius:6px;padding:5px 10px;font:600 12.5px system-ui;cursor:pointer}.tv-fk button+button{background:#e7d6b0;color:#3a2a1e;border:1px solid #c5b081}'
 +'.tv-tw{position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:9200;width:min(1180px,calc(100vw - 16px));max-height:calc(100vh - 76px);display:flex;flex-direction:column;background:#140e0a;border:1px solid #6b4a2b;border-radius:10px;box-shadow:0 12px 36px rgba(0,0,0,.7);color:#f0e8d7;font:13px system-ui;overflow:hidden}'
 +'.tv-tw.klein{width:min(420px,calc(100vw - 16px));left:auto;right:calc(80px + var(--swr,0px));top:auto;bottom:var(--swb,96px);transform:none}'
 +'.tv-tw .tv-kopf{display:flex;align-items:baseline;gap:10px;padding:7px 10px;background:#231710;border-bottom:1px solid #4a3322}.tv-tw .tv-kopf b{font:400 17px Georgia,serif;color:#f6e3ae}.tv-tw .tv-kopf small{flex:1;color:#c9b88a}.tv-tw .tv-kopf button{background:none;border:1px solid #6b4a2b;color:#f0e8d7;border-radius:5px;padding:1px 8px;cursor:pointer}.tv-hilfe{font-size:12px;color:#c9b88a;display:flex;gap:4px;align-items:center}'
 +'.tv-tb{display:flex;min-height:0;flex:1}.tv-feld{position:relative;flex:1;aspect-ratio:16/9;max-height:calc(100vh - 170px);background:#2b1e16 center/cover no-repeat}.tv-sitz{position:absolute;transform:translate(-50%,-50%);background:rgba(20,14,10,.8);border:1px solid #b08a2c;border-radius:8px;padding:4px 9px;text-align:center;min-width:90px;z-index:2}'
 +'.tv-sitz b{display:block;color:#f6e3ae}.tv-sitz small{display:block;color:#c9b88a;font-size:11px}.tv-sitz.am{box-shadow:0 0 0 3px #d7b872}.tv-sitz.ich{border-color:#f6e3ae}.tv-mitte{position:absolute;left:22%;right:22%;top:24%;bottom:24%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;z-index:1}'
 +'.tv-info{background:rgba(20,14,10,.8);border:1px solid #6b4a2b;border-radius:8px;padding:10px 14px;text-align:center;color:#f0e8d7}.tv-info small{color:#c9b88a}.tv-erg{background:rgba(246,236,212,.95);color:#2b1e16;width:auto}'
 +'.tv-chat{width:250px;display:flex;flex-direction:column;border-left:1px solid #4a3322;background:#1a120c}.tv-cl{flex:1;overflow:auto;padding:8px;min-height:120px}.tv-cm{margin:3px 0;word-wrap:break-word}.tv-cm b{color:#d7b872}.tv-cg{font-style:italic;color:#c9b88a}'
 +'.tv-cg2{display:flex;gap:4px;padding:4px 8px}.tv-cg2 button,.tv-ci button,.tv-leiste button{background:#2b1e16;border:1px solid #6b4a2b;color:#f0e8d7;border-radius:5px;padding:3px 8px;cursor:pointer;font:12px system-ui}.tv-ci{display:flex;gap:4px;padding:6px 8px;border-top:1px solid #4a3322}'
 +'.tv-ci textarea{flex:1;resize:none;height:34px;background:#120c08;color:#f0e8d7;border:1px solid #6b4a2b;border-radius:5px;padding:4px;font:12.5px system-ui}.tv-leiste{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:6px 10px;border-top:1px solid #4a3322;background:#231710;min-height:20px}'
 +'@media (max-width:760px){.tv-tb{flex-direction:column}.tv-chat{width:auto;border-left:0;border-top:1px solid #4a3322;max-height:200px}.tv-feld{max-height:none}.tv-sitz{min-width:60px;padding:2px 5px}}';document.head.appendChild(c)}
function tv2Init(){try{if(!tvSicht())return;tvCss2();const root=$('tablesView');if(root)root.addEventListener('change',tvForm);if(tvOnline()){tvTakt();setTimeout(()=>tvLaden(),1500)}}catch(e){console.warn('Taverne 2',e)}}
setTimeout(tv2Init,3200);
