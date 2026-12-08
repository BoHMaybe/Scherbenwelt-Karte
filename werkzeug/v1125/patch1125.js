
/* ================================================================ V11.25 · Live-Schlachten, Etappe 7: Ende, Protokoll, Journal, Verlustbuchung
   „Schlacht beenden“: Vorschlag aus verbliebenem Kampfwert und Verlusten, Ausgang durch die SL (Sieg, Rückzug, Unentschieden) und ein Satz.
   Endbildschirm mit Verlusten je Seite und Streitkraft, Kampfzahlen und Ehrenliste. Verluste anteilig in Köpfe (wie Autoschlacht: 40 % tot,
   60 % verwundet, Verlierer: Hälfte der Verwundeten gefangen/versprengt), vor dem Buchen änderbar; Buchung, Rückkehr der Verwundeten nach
   30 Spieltagen, Reisejournal (Kopfeintrag und je Streitkraft, Video aus), Schlachtbericht als Flüsternachricht an Spieler mit eigenen Truppen.
   Protokoll dauerhaft (Spieler: eigene Seite genau, Gegner als Summe); Schlachtfeld als Vorlage speicherbar; Laufdaten werden entfernt. */
const V1125={dlg:{},vorl:''};
/* ---------------- Zähler während der Schlacht */
function lsStat(L){L.stat=L.stat||{a:{},t:{},k:{},vz:{},ve:{},plus:{},zaub:{},u:{}};return L.stat}
{const _a=kwAbschluss;kwAbschluss=function(B,V,W){const L=B.lauf,S=lsStat(L),at=W.a&&V.tok.find(z=>z.id===W.a);const ps=at&&L.pool[at.s],vor=ps?ps.n:0;_a.apply(this,arguments);try{const e=W.erg||{};
 if(at){const s=at.s;if(W.art!=='zpak'&&W.art!=='kont'){S.a[s]=(S.a[s]||0)+1;S.t[s]=(S.t[s]||0)+(W.hits||0);S.k[s]=(S.k[s]||0)+(W.krits||0)}S.vz[s]=(S.vz[s]||0)+(e.vz||0);S.ve[s]=(S.ve[s]||0)+(e.va||0);S.u[at.id]=(S.u[at.id]||0)+(e.vz||0);
  if(ps&&ps.n>vor)S.plus[s]=(S.plus[s]||0)+(ps.n-vor)}}catch(x){}}}
{const _p=kaPoolPlus;kaPoolPlus=function(B,s,n,txt){if(B.lauf&&+n>0){const S=lsStat(B.lauf);S.plus[s]=(S.plus[s]||0)+(+n)}return _p.apply(this,arguments)}}
{const _h=kwHeldAktion;kwHeldAktion=function(B,V,a,wer){const r=_h.apply(this,arguments);try{if(r==='ok'&&['zaub','ztr','kl'].includes(a.art)){const h=(B.held||[]).find(x=>x.id===a.h),t=h&&V.tok.find(z=>z.id===h.an);if(t){const S=lsStat(B.lauf);S.zaub[t.s]=(S.zaub[t.s]||0)+1}}}catch(e){}return r}}
/* ---------------- Stärke, Vorschlag, Auswertung */
function lsKopfVerl(V,t){const u=kaU(V,t.id),W=t.W||{};const K=t.K||0;if(u.tot)return K;return Math.min(K,Math.round(K*Math.min(1,(u.v||0)/Math.max(1,W.Verl||1))))}
function lsKrafte(B){const V=kaV(B.id),out=[];for(const t of B.teil){if(!(t.s>=0&&t.s<B.seiten.length))continue;const T=V.tok.filter(z=>z.key===t.key);if(!T.length)continue;const F=sbFind(t.key);const C=F.o?sbCalc(F.kind,F.o):null;
  const K0=T.reduce((a,z)=>a+(z.K||0),0),n=T.reduce((a,z)=>a+lsKopfVerl(V,z),0),zer=T.filter(z=>kaU(V,z.id).tot).length;
  out.push({key:t.key,name:F.o?sbName(F.kind,F.o):t.key,kind:F.kind,s:t.s,hid:!!t.hid,own:lvOwner(t.key),K:K0,n,zer,ic:T.length,kw:C?C.kw:0})}return out}
function lsStaerke(B){const Kr=lsKrafte(B),S=B.seiten.map((x,i)=>({s:i,n:x.n,K0:0,Kv:0,kw0:0,kw:0,zer:0,ic:0}));for(const f of Kr){const z=S[f.s];z.K0+=f.K;z.Kv+=f.n;z.kw0+=f.kw;z.kw+=f.kw*(f.K?(f.K-f.n)/f.K:0);z.zer+=f.zer;z.ic+=f.ic}return S}
function lsVorschlag(B){const S=lsStaerke(B).filter(x=>x.K0>0).sort((a,b)=>b.kw-a.kw);if(S.length<2)return {aus:'unentschieden',S};const [a,b]=S;const q=b.kw>0?a.kw/b.kw:9;
 return {aus:q<1.1?'unentschieden':'sieg:'+a.s,S,q}}
function lsRollen(B,aus){const n=B.seiten.length,R={};const [k,s]=String(aus).split(':');for(let i=0;i<n;i++)R[i]='unentschieden';
 if(k==='sieg'){for(let i=0;i<n;i++)R[i]=i===+s?'sieger':'verlierer'}else if(k==='rueckzug'){R[+s]='verlierer';if(n===2)R[1-+s]='sieger'}return R}
function lsAusText(B,aus){const [k,s]=String(aus).split(':');const nm=x=>kaSeiteName(B,+x);return k==='sieg'?'Sieg '+nm(s):k==='rueckzug'?'Rückzug '+nm(s):'Unentschieden'}
function lsAuswerten(B,aus,satz){const L=B.lauf,R=lsRollen(B,aus),Q=(sbR().verl||{}).tot??0.4,V=kaV(B.id);const S=lsStat(L);
 const f=lsKrafte(B).map(x=>{const tot=Math.floor(x.n*Q+0.5),vw=x.n-tot,gef=R[x.s]==='verlierer'?Math.floor(vw/2):0;return Object.assign(x,{tot,vw:vw-gef,gef,rolle:R[x.s]})});
 const seiten=B.seiten.map((x,i)=>{const F=f.filter(y=>y.s===i),p=L.pool[i]||{};const fae=Object.keys(L.fae||{}).filter(k=>(B.teil.find(z=>k.startsWith(z.key+'|'))||{}).s===i).length;
  return {n:x.n,c:x.c,sp:!!x.sp,rolle:R[i],K:F.reduce((a,y)=>a+y.K,0),tot:F.reduce((a,y)=>a+y.tot,0),vw:F.reduce((a,y)=>a+y.vw,0),gef:F.reduce((a,y)=>a+y.gef,0),zer:F.reduce((a,y)=>a+y.zer,0),ic:F.reduce((a,y)=>a+y.ic,0),
   angriffe:S.a[i]||0,treffer:S.t[i]||0,krits:S.k[i]||0,zugefuegt:S.vz[i]||0,eigenAufr:S.ve[i]||0,poolStart:p.start||0,poolPlus:S.plus[i]||0,poolRest:p.n||0,poolVerbr:Math.max(0,(p.start||0)+(S.plus[i]||0)-(p.n||0)),faehig:fae,zauber:S.zaub[i]||0}});
 const ehre=B.seiten.map((x,i)=>{let best=null,bv=0;for(const [id,n] of Object.entries(S.u||{})){const t=V.tok.find(z=>z.id===id);if(t&&t.s===i&&n>bv){bv=n;best=t}}return best?{n:auTokName(best)+' ('+lsKurz(best,B)+')',v:bv,hid:!!(B.teil.find(z=>z.key===best.key)||{}).hid}:null});
 const helden=(B.held||[]).map(h=>{const t=V.tok.find(z=>z.id===h.an);return {n:h.n,kl:h.kl,st:h.st,tw:h.tw||0,s:t?t.s:auSpSeite(B),b:h.b}});
 B.ende={aus,ausT:lsAusText(B,aus),satz:String(satz||'').slice(0,300),rollen:R,f,seiten,ehre,helden,r:L.r||1,t:Date.now(),d:new Date().toLocaleDateString('de-DE')};B.status='ende';kaLog(B,'Schlacht beendet: '+B.ende.ausT+(B.ende.satz?' – '+B.ende.satz:''));return B.ende}
function lsKurz(t,B){const T=B.teil.find(z=>z.key===t.key);const F=sbFind(t.key);return F.o?sbName(F.kind,F.o):t.key}
/* Spielerfassung des Protokolls: eigene Seite genau, Gegner als Summe, verdeckte Einheiten verborgen */
function lsSpFassung(B,E){const sp=auSpSeite(B);return {id:B.id,name:B.name,ortN:B.ortN,shard:B.shard,d:E.d,tag:E.tag,r:E.r,ausT:E.ausT,satz:E.satz,gebucht:B.status==='beendet',
 f:E.f.filter(x=>x.s===sp&&!x.hid).map(x=>({name:x.name,K:x.K,tot:x.tot,vw:x.vw,gef:x.gef,zer:x.zer,ic:x.ic,own:x.own})),
 seiten:E.seiten.map((x,i)=>{const F=E.f.filter(y=>y.s===i&&!y.hid);const o={n:x.n,c:x.c,eigen:i===sp,rolle:x.rolle,K:F.reduce((a,y)=>a+y.K,0),tot:F.reduce((a,y)=>a+y.tot,0),vw:F.reduce((a,y)=>a+y.vw,0),gef:F.reduce((a,y)=>a+y.gef,0),zer:F.reduce((a,y)=>a+y.zer,0)};
  if(i===sp)Object.assign(o,{angriffe:x.angriffe,treffer:x.treffer,krits:x.krits,zugefuegt:x.zugefuegt,poolStart:x.poolStart,poolVerbr:x.poolVerbr,faehig:x.faehig,zauber:x.zauber});return o}),
 ehre:E.ehre[sp]&&!E.ehre[sp].hid?E.ehre[sp]:null,helden:E.helden.filter(h=>h.s===sp)}}
/* ---------------- Buchen */
function lsBuchen(B,jpt){const E=B.ende,D=sbD(),S=v7S(),J=v1mJ(),{t,ts}=v7Stamp(),tag=sbTag(),rt=(sbR().verl||{}).rueck_tage||30;jpt=jpt||J.cur;const box=document.querySelector('.ls-buch[data-id="'+B.id+'"]');
 const val=(k,i)=>{const el=box&&box.querySelector('[data-lsb="'+k+'"][data-i="'+i+'"]');return el?Math.max(0,Math.round(+el.value||0)):null};const txt='Live-Schlacht '+B.name;let nJ=0;
 const ins=e=>{J.e.pop();e.pt=jpt;let k=-1;J.e.forEach((x,j)=>{if(x.pt===jpt)k=j});J.e.splice(k+1,0,e);nJ++};
 ins(v1mAdd('mil','Schlacht bei '+(B.ortN||B.name)+': '+E.ausT+(E.satz?' – '+E.satz:''),true,{man:1,vid:false}));
 E.f.forEach((f,i)=>{f.tot=val('tot',i)??f.tot;f.vw=val('vw',i)??f.vw;f.gef=val('gef',i)??f.gef;const F=sbFind(f.key),o=F.o;if(!o)return;const ges=f.tot+f.vw+f.gef;if(ges<=0)return;
  if(F.kind==='army'){const d=v7Loss(o,-ges,txt,'d');const L=S.loss[o.id]||[],z=L[L.length-1];if(z&&d){z.as=1;z.ls=B.id}f.gebucht=-d}else{(S.lloss[o.id]=S.lloss[o.id]||[]).push({c:ges,s:0,n:txt,t,ts,as:1,ls:B.id});f.gebucht=ges}
  if(f.vw>0)(D.lvVerw=D.lvVerw||[]).push({ls:B.id,name:B.name,key:f.key,n:Math.min(f.vw,f.gebucht||f.vw),tag:tag+rt,done:false});
  const end=f.tot+f.gef;if(end>0)ins(v1mAdd('mil',sbName(F.kind,o)+': '+fmt(end)+' Verluste · '+txt,true,{n:end,side:v1nSide(o),man:1,vid:false}))});
 E.tag=tag;E.jpt=jpt;E.gebucht=Date.now();B.status='beendet';
 /* Flüsternachricht an Spieler mit eigenen Truppen */const by={};for(const f of E.f)if(f.own)(by[f.own]=by[f.own]||[]).push(f);
 for(const [ben,F] of Object.entries(by)){const x='Schlachtbericht – '+B.name+' ('+(B.ortN||'')+'): '+E.ausT+(E.satz?'. '+E.satz.replace(/[.!?]+$/,''):'')+'. Eure Verluste: '+F.map(f=>f.name+' – '+fmt(f.tot)+' tot, '+fmt(f.vw)+' verwundet'+(f.gef?', '+fmt(f.gef)+' gefangen/versprengt':'')).join('; ')+(F.some(f=>f.vw>0)?'. Die Verwundeten kehren nach '+rt+' Spieltagen zurück.':'.');try{v1107Fl(ben,x)}catch(e){}}
 /* Protokoll sichern, Laufdaten entfernen */B.prot={sl:JSON.parse(JSON.stringify(E)),sp:lsSpFassung(B,E)};delete B.lauf;delete B.pos;delete B.tok;delete B.fertig;if(B.feld)delete B.feld.wetter;
 v7Dirty++;try{v99Refresh('Live-Schlacht „'+B.name+'“ gebucht ('+nJ+' Journaleinträge, Video aus)')}catch(e){}try{v1mRefresh()}catch(e){}lvPubPlan()}
/* Rückkehr der Verwundeten nach 30 Spieltagen */
function lsRueckkehr(){const D=sbD();if(!D||atlas.player||!(D.lvVerw||[]).length)return 0;const tag=sbTag(),S=v7S(),{t,ts}=v7Stamp();let n=0;
 for(const v of D.lvVerw){if(v.done||v.tag>tag)continue;const F=sbFind(v.key),o=F.o;v.done=true;if(!o||!(v.n>0))continue;const txt='Rückkehr Verwundete · Live-Schlacht '+(v.name||v.ls);
  if(F.kind==='army'){v7Loss(o,v.n,txt,'d');const L=S.loss[o.id]||[],z=L[L.length-1];if(z){z.as=1;z.ls=v.ls}}else (S.lloss[o.id]=S.lloss[o.id]||[]).push({c:-v.n,s:0,n:txt,t,ts,as:1,ls:v.ls});n+=v.n}
 if(n){v7Dirty++;try{v99Refresh(fmt(n)+' Verwundete aus Live-Schlachten zurück')}catch(e){}}return n}
{const _r=sbRueckkehr;sbRueckkehr=function(){return (_r.apply(this,arguments)||0)+lsRueckkehr()}}
/* ---------------- Schlachtfeld-Vorlagen */
function lsVorlagen(){const D=sbD();return D.lvVorl||(D.lvVorl=[])}
function lsVorlSpeichern(B){const F=B.feld;if(!F)return status('Kein Schlachtfeld vorhanden.',true);const n=(prompt('Name der Vorlage',B.name+' – Schlachtfeld')||'').trim();if(!n)return;const c=JSON.parse(JSON.stringify(F));delete c.wetter;
 lsVorlagen().push({id:'LV'+Date.now().toString(36),n:n.slice(0,80),gr:c.gr||B.gr,feld:c,t:Date.now()});v7Dirty++;status('Vorlage „'+n+'“ gespeichert.');sbRender()}
function lsVorlLaden(B,id){const v=lsVorlagen().find(x=>x.id===id);if(!v||B.status!=='vorbereitung')return;if(B.feld&&((B.feld.li||[]).length||Object.keys(B.feld.ob||{}).length||Object.keys(B.feld.fl||{}).length)&&!confirm('Vorhandenes Schlachtfeld ersetzen?'))return;
 B.feld=JSON.parse(JSON.stringify(v.feld));B.gr=(v.gr||B.feld.gr||B.gr).slice();B.feld.gr=B.gr.slice();v7Dirty++;lvPubPlan();status('Vorlage „'+v.n+'“ übernommen.');sbRender()}
/* ---------------- Darstellung */
function lsRolleT(r){return {sieger:'Sieger',verlierer:'Verlierer',unentschieden:'unentschieden'}[r]||r}
function lsEndeHtml(E,sl,B){if(!E)return '';const S=E.seiten;let h='<div class="ls-ende"><div class="ls-aus"><b>'+esc(E.ausT)+'</b>'+(E.satz?' – '+esc(E.satz):'')+'<div class="sum-note">'+esc(E.d||'')+' · '+E.r+(E.r===1?' Runde':' Runden')+(E.tag?' · gebucht am Spieltag '+E.tag:'')+'</div></div>';
 h+='<div class="sb-wrap"><table class="wkl-table sb-t"><thead><tr><th>Seite</th><th>Ergebnis</th><th>Köpfe</th><th>Tot</th><th>Verwundet</th><th>Gefangen / versprengt</th><th>Einheiten ausgelöscht</th></tr></thead><tbody>'
  +S.map(s=>'<tr><td><span class="ls-pkt" style="background:'+lvFarbe(s.c)+'"></span>'+esc(s.n)+(s.eigen?' <small>(eure Seite)</small>':'')+'</td><td>'+lsRolleT(s.rolle)+'</td><td>'+fmt(s.K)+'</td><td>'+fmt(s.tot)+'</td><td>'+fmt(s.vw)+'</td><td>'+fmt(s.gef)+'</td><td>'+s.zer+(s.ic?'/'+s.ic:'')+'</td></tr>').join('')+'</tbody></table></div>';
 const KS=S.filter(s=>sl||s.eigen);if(KS.length)h+='<div class="v7sub">Kampfzahlen</div><div class="sb-wrap"><table class="wkl-table sb-t"><thead><tr><th>Seite</th><th>Angriffe</th><th>Treffer</th><th>Krits</th><th>zugefügte Verluste</th><th>Pool Start</th><th>Pool verbraucht</th><th>Fähigkeiten</th><th>Zauber und Klassenaktionen</th></tr></thead><tbody>'
  +KS.map(s=>'<tr><td>'+esc(s.n)+'</td><td>'+(s.angriffe||0)+'</td><td>'+(s.treffer||0)+'</td><td>'+(s.krits||0)+'</td><td>'+(s.zugefuegt||0)+'</td><td>'+(s.poolStart||0)+'</td><td>'+(s.poolVerbr||0)+'</td><td>'+(s.faehig||0)+'</td><td>'+(s.zauber||0)+'</td></tr>').join('')+'</tbody></table></div>';
 const ehre=sl?(E.ehre||[]).map((e,i)=>e?esc(S[i].n)+': <b>'+esc(e.n)+'</b> – '+e.v+' zugefügte Verluste':'').filter(Boolean):(E.ehre?['<b>'+esc(E.ehre.n)+'</b> – '+E.ehre.v+' zugefügte Verluste']:[]);
 const hl=(E.helden||[]).filter(x=>x.tw>0||sl);if(ehre.length||hl.length)h+='<div class="v7sub">Ehrenliste</div><ul class="ls-ehre">'+ehre.map(x=>'<li>'+x+'</li>').join('')+hl.map(x=>'<li>Held '+esc(x.n)+' ('+esc(x.kl)+' '+x.st+'): '+x.tw+' Trefferwürfel Schaden</li>').join('')+'</ul>';
 const F=(E.f||[]);if(F.length)h+='<div class="v7sub">Verluste je Streitkraft'+(sl?'':' (eure Seite)')+'</div><div class="sb-wrap"><table class="wkl-table sb-t"><thead><tr><th>Streitkraft</th>'+(sl?'<th>Seite</th>':'')+'<th>Köpfe</th><th>Tot</th><th>Verwundet</th><th>Gefangen / versprengt</th><th>Ausgelöscht</th></tr></thead><tbody>'
  +F.map(f=>'<tr><td>'+esc(f.name)+(sl&&f.hid?' <small>(verdeckt)</small>':'')+'</td>'+(sl?'<td>'+esc((S[f.s]||{}).n||'')+'</td>':'')+'<td>'+fmt(f.K)+'</td><td>'+fmt(f.tot)+'</td><td>'+fmt(f.vw)+'</td><td>'+fmt(f.gef)+'</td><td>'+f.zer+'/'+f.ic+'</td></tr>').join('')+'</tbody></table></div>';
 return h+'</div>'}
function lsBuchHtml(B){const E=B.ende,J=sbJPunkte(),cur=V1125.jpt||(v1mJ().cur||'');
 return '<div class="ls-buch" data-id="'+B.id+'"><div class="v7sub">Verluste prüfen und buchen</div><div class="sb-wrap"><table class="wkl-table sb-t"><thead><tr><th>Streitkraft</th><th>Seite</th><th>Köpfe</th><th>Tot</th><th>Verwundet</th><th>Gefangen / versprengt</th></tr></thead><tbody>'
  +E.f.map((f,i)=>'<tr><td>'+esc(f.name)+'</td><td>'+esc(kaSeiteName(B,f.s))+' <small>'+lsRolleT(f.rolle)+'</small></td><td>'+fmt(f.K)+'</td>'+['tot','vw','gef'].map(k=>'<td><input type="number" min="0" data-lsb="'+k+'" data-i="'+i+'" value="'+f[k]+'" style="width:84px"></td>').join('')+'</tr>').join('')+'</tbody></table></div>'
  +'<div class="sb-row">Journalpunkt <select data-lss="jpt">'+J.map(([id,l])=>'<option value="'+esc(id)+'"'+(id===cur?' selected':'')+'>'+esc(l)+'</option>').join('')+'</select> <button data-lsk="buch" data-id="'+B.id+'">Verluste buchen</button> <button class="minor" data-lsk="weiter" data-id="'+B.id+'">Zurück in die Schlacht</button> <button class="minor" data-lsk="vorl" data-id="'+B.id+'">Schlachtfeld als Vorlage speichern</button>'
  +'<span class="sum-note">Tote und Gefangene sind endgültig; Verwundete werden abgebucht und kehren nach 30 Spieltagen zurück. Ins Reisejournal kommen ein Kopfeintrag und die endgültigen Verluste je Streitkraft (Video aus). Spieler mit eigenen Truppen erhalten einen Schlachtbericht als Flüsternachricht.</span></div></div>'}
function lsBeendenHtml(B){const Vs=lsVorschlag(B),S=Vs.S,aus=V1125.dlg[B.id]&&V1125.dlg[B.id].aus||Vs.aus;const opt=[];B.seiten.forEach((s,i)=>{opt.push(['sieg:'+i,'Sieg '+s.n]);opt.push(['rueckzug:'+i,'Rückzug '+s.n])});opt.push(['unentschieden','Unentschieden']);
 return '<div class="ls-dlg"><div class="v7sub">Schlacht beenden</div><div class="sb-wrap"><table class="wkl-table sb-t"><thead><tr><th>Seite</th><th>Köpfe</th><th>Verluste (Köpfe)</th><th>Einheiten ausgelöscht</th><th>Kampfwert verbleibend</th></tr></thead><tbody>'
  +lsStaerke(B).map(s=>'<tr><td>'+esc(s.n)+'</td><td>'+fmt(s.K0)+'</td><td>'+fmt(s.Kv)+' ('+(s.K0?Math.round(100*s.Kv/s.K0):0)+' %)</td><td>'+s.zer+'/'+s.ic+'</td><td>'+fmt(Math.round(s.kw))+' von '+fmt(Math.round(s.kw0))+'</td></tr>').join('')+'</tbody></table></div>'
  +'<div class="sb-row">Vorschlag: <b>'+esc(lsAusText(B,Vs.aus))+'</b>'+(Vs.q?' <small>(Kampfwert-Verhältnis '+sbNum(Vs.q,2)+'; unter 1,1 Unentschieden)</small>':'')+'</div>'
  +'<div class="sb-row">Ausgang <select data-lss="aus" data-id="'+B.id+'">'+opt.map(([k,n])=>'<option value="'+k+'"'+(k===aus?' selected':'')+'>'+esc(n)+'</option>').join('')+'</select> <input data-lss="satz" data-id="'+B.id+'" maxlength="300" placeholder="Satz zum Ausgang (optional)" value="'+esc((V1125.dlg[B.id]||{}).satz||'')+'" style="min-width:300px"></div>'
  +'<div class="sb-row"><button data-lsk="beenden" data-id="'+B.id+'">Schlacht beenden</button> <button class="minor" data-lsk="abbr" data-id="'+B.id+'">Abbrechen</button><span class="sum-note">Danach Endbildschirm mit Verlusten; gebucht wird erst mit „Verluste buchen“.</span></div></div>'}
{const _f=lvSlForm;lvSlForm=function(B){let h=_f.apply(this,arguments);if(!B)return h;const fuss=x=>{const k=h.indexOf('<div class="sb-row lv-fuss">');h=k>0?h.slice(0,k)+x+h.slice(k):h+x};
 if(B.status==='laeuft'){h=h.replace(' · Abschluss und Verlustbuchung folgen mit Etappe 7.','');h=h.replace('<button class="minor" data-lvk="zurueck" data-id="'+B.id+'">Zurück zur Aufstellung</button>','<button class="minor" data-lvk="zurueck" data-id="'+B.id+'">Zurück zur Aufstellung</button> <button data-lsk="dlg" data-id="'+B.id+'">Schlacht beenden …</button>');
  if(V1125.dlg[B.id]&&V1125.dlg[B.id].offen)h=lsBeendenHtml(B)+h}
 if(B.status==='ende'&&B.ende)h='<div class="ls-kasten"><div class="v7sub">Endbildschirm · '+esc(B.name)+'</div>'+lsEndeHtml(B.ende,true,B)+lsBuchHtml(B)+'</div>'+h;
 if(B.status==='vorbereitung'&&lsVorlagen().length)fuss('<div class="sb-row">Schlachtfeld-Vorlage <select data-lss="vorl">'+lsVorlagen().map(v=>'<option value="'+v.id+'"'+(V1125.vorl===v.id?' selected':'')+'>'+esc(v.n)+' ('+v.gr[0]+'×'+v.gr[1]+')</option>').join('')+'</select> <button class="minor" data-lsk="vorlLaden" data-id="'+B.id+'">Übernehmen</button> <button class="minor" data-lsk="vorlWeg">Vorlage löschen</button></div>');
 return h}}
{const _s=lvStatusT;lvStatusT=function(s){return s==='ende'?'Auswertung':_s.apply(this,arguments)}}
/* Spieler: Endbildschirm (vorläufig) in der Karte, Protokolle im Tab */
{const _k=lvSpKarte;lvSpKarte=function(P){let h=_k.apply(this,arguments);if(P.status!=='ende'||!P.ende)return h;return h.replace(/<\/div>$/,'<div class="v7sub">Schlacht beendet – Auswertung durch die Spielleitung (vorläufig)</div>'+lsEndeHtml(P.ende,false)+'</div>')}}
{const _p=lvPubB;lvPubB=function(B){const o=_p.apply(this,arguments);if(B.status==='ende'&&B.ende)o.ende=lsSpFassung(B,B.ende);return o}}
lvPubWrite=async function(){if(sbMode()!=='sl')return;const D=sbD();const L=(D.lv||[]).filter(b=>b.status!=='beendet').map(lvPubB);const P=(D.lv||[]).filter(b=>b.status==='beendet'&&b.prot).map(b=>b.prot.sp).slice(-60);
 try{await v1097Mod(V1115_T,'schlachten/live.json',sbTok(),()=>({v:1,t:Date.now(),b:L,prot:P}),'Live-Schlacht · Spielleitung');V1115.err=''}catch(e){V1115.err='Live-Schlacht nicht veröffentlicht: '+(e.message||e)}};
{const _r=sbRender;sbRender=function(){_r.apply(this,arguments);try{if(V1115.sub!=='prot')return;const el=$('tablesBody');if(!el)return;const sl=sbSl();
 const L=sl?(sbD().lv||[]).filter(b=>b.status==='beendet'&&b.prot).map(b=>({id:b.id,name:b.name,ortN:b.ortN,E:b.prot.sl,B:b})):((V1119.pub&&V1119.pub.prot)||[]).map(p=>({id:p.id,name:p.name,ortN:p.ortN,E:p}));if(!L.length)return;
 const h='<div class="v7sub">Live-Schlachten</div>'+L.slice().reverse().map(x=>'<details class="sb-card"><summary>'+esc(x.name)+' · '+esc(x.E.ausT)+' · '+esc(x.E.d||'')+'</summary>'+lsEndeHtml(x.E,sl,x.B)+(sl&&x.B&&x.B.feld?'<div class="sb-row"><button class="minor" data-lsk="vorl" data-id="'+x.id+'">Schlachtfeld als Vorlage speichern</button></div>':'')+'</details>').join('');
 el.insertAdjacentHTML('beforeend',h);const p=el.querySelector('.sum-note');if(p&&/Noch keine Protokolle/.test(p.textContent))p.textContent='Noch keine Protokolle von Autoschlachten.'}catch(e){console.warn('Protokolle Live',e)}}}
/* Spieler laden die Protokolle auch im Protokoll-Tab */
{const _o=sbOpen;sbOpen=async function(){const r=await _o.apply(this,arguments);try{if(!sbSl()&&sbOnline()&&V1115.sub==='prot'){await lvSpLaden();sbRender()}}catch(e){}return r}}
/* Bedienung */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-lsk]');if(!b)return;e.preventDefault();const d=b.dataset,B=d.id?(sbD().lv||[]).find(x=>x.id===d.id):null;if(!sbSl())return;
 switch(d.lsk){
 case 'dlg':V1125.dlg[d.id]=Object.assign(V1125.dlg[d.id]||{},{offen:1});sbRender();return;case 'abbr':V1125.dlg[d.id]={};sbRender();return;
 case 'beenden':{if(!B||!B.lauf)return;if(B.lauf.wurf){status('Erst den laufenden Würfelvorgang abschließen.',true);return}const D=V1125.dlg[d.id]||{};const sel=document.querySelector('[data-lss="aus"][data-id="'+d.id+'"]'),sz=document.querySelector('[data-lss="satz"][data-id="'+d.id+'"]');
  lsAuswerten(B,sel?sel.value:lsVorschlag(B).aus,sz?sz.value:D.satz);V1125.dlg[d.id]={};try{fdZu()}catch(x){}v7Dirty++;lvPubPlan();sbRender();status('Schlacht beendet. Verluste prüfen und buchen.');return}
 case 'weiter':if(!B)return;B.status='laeuft';delete B.ende;kaLog(B,'Schlacht fortgesetzt');v7Dirty++;lvPubPlan();sbRender();return;
 case 'buch':{if(!B||!B.ende)return;if(!confirm('Verluste jetzt buchen? Das schreibt Abgänge, Reisejournal und Schlachtberichte.'))return;const j=document.querySelector('[data-lss="jpt"]');lsBuchen(B,j?j.value:null);sbRender();return}
 case 'vorl':if(B)lsVorlSpeichern(B);return;
 case 'vorlLaden':{const s=document.querySelector('[data-lss="vorl"]');if(B&&s)lsVorlLaden(B,s.value);return}
 case 'vorlWeg':{const s=document.querySelector('[data-lss="vorl"]');if(!s)return;const L=lsVorlagen(),i=L.findIndex(v=>v.id===s.value);if(i>=0&&confirm('Vorlage „'+L[i].n+'“ löschen?')){L.splice(i,1);v7Dirty++;sbRender()}return}}});
document.addEventListener('change',e=>{const d=e.target.dataset||{};if(!d.lss)return;if(d.lss==='jpt')V1125.jpt=e.target.value;if(d.lss==='vorl')V1125.vorl=e.target.value;if(d.lss==='aus'&&d.id){V1125.dlg[d.id]=Object.assign(V1125.dlg[d.id]||{},{aus:e.target.value})}if(d.lss==='satz'&&d.id){V1125.dlg[d.id]=Object.assign(V1125.dlg[d.id]||{},{satz:e.target.value})}});
/* Schlachtfenster: Knopf für die SL */
{const _o=kaOffen;kaOffen=function(bid){_o.apply(this,arguments);if(!sbSl())return;const z=document.querySelector('#fdEd [data-fd="zu"]');if(z)z.insertAdjacentHTML('beforebegin','<button data-lsk2="ende">Schlacht beenden …</button>')}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-lsk2]');if(!b)return;const E=fdE();if(!E)return;const id=E.bid;try{fdZu()}catch(x){}V1125.dlg[id]={offen:1};V1115.sub='live';V1119.sel=id;sbOpen();setTimeout(()=>{const x=document.querySelector('.ls-dlg');if(x)x.scrollIntoView({block:'center'})},400)});
{const css=document.createElement('style');css.textContent='.ls-dlg,.ls-buch{background:#fff3d6;border:2px solid #9b2d20;border-radius:6px;padding:8px 10px;margin:8px 0}.ls-ende{margin:6px 0}.ls-aus{font-size:15px;margin:4px 0 8px}.ls-pkt{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:5px;vertical-align:middle}.ls-ehre{margin:4px 0 8px 18px}.ls-kasten{background:#fffdf6;border:2px solid #24426b;border-radius:8px;padding:8px 12px;margin:0 0 12px}';document.head.appendChild(css)}
