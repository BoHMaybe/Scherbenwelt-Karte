
/* ===== V11.34 · Schiffskampf Etappe 7: Gefecht beenden, Endbildschirm, Buchung, Journal, Bericht, Protokoll =====
   „Gefecht beenden“ → Endbildschirm mit Ausgang (Vorschlag aus verbliebener Kampfkraft und Verlusten), Verlusten, Kampfzahlen, Ehrenliste und Gebäuden;
   Buchung je Schiff (änderbar): NSC-Schiffe wie die Schiffs-Autoschlacht (Verlustliste, Besatzung, Schiffszustand, Prisen), Spielerschiffe im eigenen Bogen,
   Journal mit Überschrift, Flüsterbericht an Beteiligte. Danach bleibt das Protokoll; Laufdaten werden entfernt; das Gefechtsfeld kann Vorlage werden. */
const V1134={ctx:null};
const SE_E7={heil:'unversehrt',schaden:'beschädigt',zerstoert:'zerstört',selbst:'selbst zerstört (Besatzung entkommt)',erobert:'erobert'};
/* ---------------- Kampfzahlen während des Gefechts */
function seStat(B,k){const L=B.lauf;if(!L||!k)return {};L.stat=L.stat||{};return L.stat[k]||(L.stat[k]={ang:0,hit:0,krit:0,dmg:{R:0,S:0,C:0},dmgIn:{R:0,S:0,C:0},enter:0,enterOk:0,erob:0,ramm:0,minen:0,minenT:0,reakt:0,abf:0,geb:0})}
{const _w=seKAngWurf;seKAngWurf=function(B,a){const r=_w.apply(this,arguments);try{const s=seStat(B,a.von);s.ang++;if(a.hit)s.hit++;if(a.krit)s.krit++;if(a.art==='ramm')s.ramm++}catch(e){}return r}}
{const _s=seKSchaden;seKSchaden=function(B,k,sys,n,q,o){const L=B.lauf,st=L&&L.s[k],erob0=st&&st.erob;const r=_s.apply(this,arguments);try{if(st&&r){const G=L.ang,it=G&&G.q[G.i];let von=V1134.ctx||(it?it.von:null);if(/^Rückschlag/.test(q||''))von=it?it.z:null;
  if(/^(Brand|Leck|Haftmine|Trümmerfeld|Leerensturm|Mine)\b/.test(q||'')&&!V1134.ctx)von=null;if(von===k)von=null;const x=Math.max(0,Math.round(+n||0));seStat(B,k).dmgIn[sys]+=x;
  if(von){const sv=seStat(B,von);sv.dmg[sys]+=x;if(q==='Enterschaden')sv.enterOk++;if(st.erob&&!erob0){sv.erob++;st.erobVon=von}}}}catch(e){}return r}}
{const _e=seKEnterAus;seKEnterAus=function(B,a,G){try{if(a.art==='enter')seStat(B,a.von).enter++}catch(e){}return _e.apply(this,arguments)}}
{const _g=seKGebSchaden;seKGebSchaden=function(B,key,n,q){try{const G=B.lauf.ang,it=G&&G.q[G.i];if(it&&it.von)seStat(B,it.von).geb+=Math.max(0,Math.round(+n||0))}catch(e){}return _g.apply(this,arguments)}}
{const _m=seKMinenPruef;seKMinenPruef=function(B,k,alt){const vor=(B.lauf.minen||[]).slice();const n=_m.apply(this,arguments);try{if(n){const nach=new Set(B.lauf.minen||[]);for(const m of vor)if(!nach.has(m)&&m.von)seStat(B,m.von).minenT++}}catch(e){}return n}}
{const _a=seKAkt;seKAkt=function(B,c,wer){const alt=V1134.ctx;if(c.a==='man'||c.a==='modul')V1134.ctx=c.k;let r;try{r=_a.apply(this,arguments)}finally{V1134.ctx=alt}
 try{if(!r){if(c.a==='mine')seStat(B,c.k).minen++;if(c.a==='man'&&(seBogen(B,c.k)||{}).typ==='minenleger')seStat(B,c.k).minen+=(c.Z||[]).length}}catch(e){}return r}}
{const _r=seKReak;seKReak=function(B,c,wer){const G=B.lauf.ang,F=G&&G.frage,a=F&&G.q[F.i];const r=_r.apply(this,arguments);try{if(!r&&F&&c.k){const k=seKKlar(B,c.k);seStat(B,k).reakt++;if(F.art==='abf'&&a&&a.abg)seStat(B,k).abf++}}catch(e){}return r}}
/* ---------------- Gefecht beenden: Ergebnis je Schiff und Vorschlag */
function seEndeZahl(x){return Math.round(+String(x||0).replace(/\./g,'').replace(',','.')||0)}
function seEndeCrew(r){if(r.o==='selbst')return {tot:0,ger:r.crew,gef:0};const c=seACrew({crew:r.crew,max:r.max},r.o,r.bs);if(r.crewT!=null&&r.crewT!==''){const t=Math.max(0,Math.min(r.crew,Math.round(+r.crewT||0)));if(r.o==='zerstoert')return {tot:t,ger:r.crew-t,gef:0};if(r.o!=='erobert')return {tot:t,ger:0,gef:0}}return c}
function seAusT(B,a){const n=i=>(B.seiten[i]||{}).n||('Seite '+(i+1));return ({sieg0:'Sieg '+n(0),sieg1:'Sieg '+n(1),rueck0:'Rückzug '+n(0),rueck1:'Rückzug '+n(1),remis:'Unentschieden'})[a]||a}
function seEndeBerechnen(B){const L=B.lauf,rows=[];for(const t of seTeiln(B)){const st=L.s[t.k];if(!st)continue;const s0=seBogen(B,t.k)||{},v=v1086Calc(s0);if(!v)continue;const z0={R:+((s0.zust||{}).R)||0,S:+((s0.zust||{}).S)||0,C:+((s0.zust||{}).C)||0};
  const sh=t.art==='nsc'?seSchiff(t.k):null,abs={R:st.bs.R,S:st.bs.S,C:st.bs.C},bs={R:Math.max(0,abs.R-z0.R),S:Math.max(0,abs.S-z0.S),C:Math.max(0,abs.C-z0.C)},aktiv=!st.weg&&!st.erob;
  const o=st.erob?'erobert':st.weg?(st.selbst?'selbst':'zerstoert'):(bs.R||bs.S||bs.C)?'schaden':'heil';const kw=z=>{try{return seKW(Object.assign(seKopie(s0),{zust:z})).kw}catch(e){return 0}};
  rows.push({k:t.k,s:t.s,n:t.n,typ:t.typ,gr:t.gr,art:t.art,own:t.own||'',fu:t.fu||'SL',fk:sh?sh.fk:'',zk:sh?sh.zk:'',crew:sh?seEndeZahl(sh.crew):seEndeZahl((v.base||{}).crew),max:{R:v.bsR,S:v.bsS,C:v.bsC},zs:v.zs,z0,abs,bs,o,erobS:st.erobS,erobVon:st.erobVon||'',
   kw0:kw(z0),kw1:aktiv?kw(abs):0,ersatz:seKMods(s0).includes('Ersatzsegel-Lager')?1:0,bog:(()=>{const b=seKopie(s0);delete b.lauf;return b})()})}
 const kw0=[0,1].map(i=>rows.filter(r=>r.s===i).reduce((a,r)=>a+r.kw0,0)),kw1=[0,1].map(i=>rows.filter(r=>r.s===i).reduce((a,r)=>a+r.kw1,0)),verl=[0,1].map(i=>kw0[i]?Math.max(0,1-kw1[i]/kw0[i]):0),akt=[0,1].map(i=>rows.filter(r=>r.s===i&&['heil','schaden'].includes(r.o)).length);
 let vor='remis';if(!akt[0]&&akt[1])vor='sieg1';else if(!akt[1]&&akt[0])vor='sieg0';else if(akt[0]&&akt[1]){const d=verl[0]-verl[1];vor=d>0.2?'sieg1':d<-0.2?'sieg0':d>0.1?'rueck0':d<-0.1?'rueck1':'remis'}
 for(const r of rows)if(r.o==='erobert')r.ziel=seEndeZielVor(B,r,rows);
 const geb=seKGebAlle(B).filter(g=>g.g.weg||g.g.lp<g.gw*10).map(g=>({n:g.n,hs:g.hs,lp:g.g.lp,max:g.gw*10,weg:g.g.weg?1:0}));
 return {t:Date.now(),d:new Date().toLocaleDateString('de-DE'),r:L.r,rows,kw0,kw1,verl,akt,vor,aus:vor,satz:'',stat:seKopie(L.stat||{}),geb,log:(L.log||[]).slice(-400)}}
function seEndeZiele(B,r,rows){const S=r.erobS!=null?r.erobS:1-r.s,fk=[...new Set((rows||[]).filter(x=>x.s===S&&x.art==='nsc'&&x.fk).map(x=>x.fk))];return fk.map(k=>[k,(seForce(k).kind==='armada'?'Armada ':'Flotte ')+seForceN(k)]).concat(swListe().map(p=>['sp:'+p.benutzer,'Spielerbogen: '+p.name]))}
function seEndeZielVor(B,r,rows){const v=r.erobVon,x=(rows||[]).find(y=>y.k===v);if(x){if(x.art==='nsc'&&x.fk)return x.fk;if(x.own)return 'sp:'+x.own}return (seEndeZiele(B,r,rows)[0]||[])[0]||''}
/* ---------------- Ansicht des Ergebnisses (SL vollständig; Spieler: eigene Seite im Detail, Gegner als Summen) */
function seEndeSicht(B,voll){const E=B.ende,sp=seSpSeite(B),own=k=>{const r=E.rows.find(x=>x.k===k);return r&&r.s===sp};const nm=r=>voll||r.s===sp?r.n:seTypN(r.typ);
 const sum=L=>{const o={zer:0,erob:0,besch:0,heil:0,tot:0,gef:0,ger:0,n:L.length};for(const r of L){const c=seEndeCrew(r);if(r.o==='zerstoert'||r.o==='selbst')o.zer++;else if(r.o==='erobert')o.erob++;else if(r.o==='schaden')o.besch++;else o.heil++;o.tot+=c.tot;o.gef+=c.gef;o.ger+=c.ger}return o};
 const grN=r=>r.art==='nsc'&&r.fk?(seForce(r.fk).kind==='armada'?'Armada ':'Flotte ')+seForceN(r.fk):r.art==='eig'?'Spielerschiffe':'Ersatzschiffe';
 const leer=()=>({ang:0,hit:0,krit:0,dmg:{R:0,S:0,C:0},dmgIn:{R:0,S:0,C:0},enter:0,enterOk:0,erob:0,ramm:0,minen:0,minenT:0,reakt:0,abf:0,geb:0});
 const plus=(a,b)=>{for(const [k,v] of Object.entries(b||{}))if(typeof v==='number')a[k]=(a[k]||0)+v;else if(v&&typeof v==='object')for(const s of ['R','S','C'])a[k][s]+=(v[s]||0);return a};
 const seiten=B.seiten.map((S,i)=>{const L=E.rows.filter(r=>r.s===i),det=voll||i===sp,G={};for(const r of L)(G[grN(r)]=G[grN(r)]||[]).push(r);
  const st=L.reduce((a,r)=>plus(a,E.stat[r.k]),leer());const geb=seKGebAlle(B).filter(g=>g.hs===i).reduce((a,g)=>plus(a,E.stat[g.k]),leer());plus(st,geb);
  const dmgS=r=>{const x=E.stat[r.k]||{};return ((x.dmg||{}).R||0)+((x.dmg||{}).S||0)+((x.dmg||{}).C||0)+(x.geb||0)};const best=(f)=>{let b=null;for(const r of L){const v=f(r);if(v>0&&(!b||v>b.v))b={n:nm(r),typ:seTypN(r.typ),v}}return b};
  return {n:S.n,c:S.c,sp:S.sp?1:0,det,sum:sum(L),gruppen:det?Object.entries(G).map(([g,R])=>({n:g,sum:sum(R),schiffe:R.map(r=>({n:nm(r),typ:r.typ,gr:r.gr,o:r.o,bs:r.bs,crew:seEndeCrew(r),own:r.own,st:E.stat[r.k]||null}))})):null,stat:st,
   ehre:{dmg:best(dmgS),enter:best(r=>{const x=E.stat[r.k]||{};return (x.erob||0)*100+(x.enterOk||0)})}}});
 return {aus:E.aus,ausT:seAusT(B,E.aus),vorT:seAusT(B,E.vor),satz:E.satz||'',r:E.r,d:E.d,seiten,geb:(E.geb||[]).map(g=>Object.assign({sn:(B.seiten[g.hs]||{}).n||''},g)),gebucht:E.gebucht?1:0,voll:voll?1:0}}
function seEndeHtml(V){const S=V.seiten;let h='<div class="sb-erg">'+esc(V.ausT)+(V.satz?' – '+esc(V.satz):'')+' · '+V.r+' Runde'+(V.r===1?'':'n')+(V.voll&&V.vorT!==V.ausT?' · <small>Vorschlag: '+esc(V.vorT)+'</small>':'')+'</div>';
 const sw=s=>'<span class="lv-sw" style="background:'+seFarbe(s.c)+'"></span>';const z=(o,k)=>fmt(o[k]||0);
 h+='<div class="v7sub">Verluste</div><table class="wkl-table sb-t se-t"><thead><tr><th></th><th>Schiffe</th><th>zerstört</th><th>erobert</th><th>beschädigt</th><th>Seeleute tot</th><th>gefangen</th><th>gerettet</th></tr></thead><tbody>';
 for(const s of S){h+='<tr><td><b>'+sw(s)+esc(s.n)+'</b></td><td>'+s.sum.n+'</td><td>'+s.sum.zer+'</td><td>'+s.sum.erob+'</td><td>'+s.sum.besch+'</td><td>'+z(s.sum,'tot')+'</td><td>'+z(s.sum,'gef')+'</td><td>'+z(s.sum,'ger')+'</td></tr>';
  if(s.gruppen)for(const g of s.gruppen)h+='<tr class="se-e-g"><td>'+esc(g.n)+'</td><td>'+g.sum.n+'</td><td>'+g.sum.zer+'</td><td>'+g.sum.erob+'</td><td>'+g.sum.besch+'</td><td>'+z(g.sum,'tot')+'</td><td>'+z(g.sum,'gef')+'</td><td>'+z(g.sum,'ger')+'</td></tr>'}
 h+='</tbody></table>';
 for(const s of S){if(!s.gruppen)continue;const L=s.gruppen.flatMap(g=>g.schiffe).filter(x=>x.o!=='heil');if(!L.length)continue;h+='<div class="sb-wl">'+sw(s)+'<b>'+esc(s.n)+':</b> '+L.map(x=>esc(x.n)+' '+SE_E7[x.o]+(x.o==='schaden'?' ('+['R','S','C'].filter(k=>x.bs[k]).map(k=>SE_SN[k]+' +'+x.bs[k]).join(', ')+')':'')).join(' · ')+'</div>'}
 const SZ=[['Angriffe','ang'],['Treffer','hit'],['Krits','krit'],['Rumpfschaden verursacht',['dmg','R']],['Segelschaden verursacht',['dmg','S']],['Crewschaden verursacht',['dmg','C']],['Gebäudeschaden','geb'],['Enterangriffe (Treffer)',x=>x.enter+' ('+x.enterOk+')'],['Eroberungen','erob'],['Rammstöße','ramm'],['Minen gelegt / gezündet',x=>x.minen+' / '+x.minenT],['Reaktionen (abgefangen)',x=>x.reakt+' ('+x.abf+')']];
 const wert=(x,f)=>typeof f==='function'?f(x):Array.isArray(f)?fmt(x[f[0]][f[1]]||0):fmt(x[f]||0);
 h+='<div class="v7sub">Kampfzahlen</div><table class="wkl-table sb-t se-t"><thead><tr><th></th>'+S.map(s=>'<th>'+sw(s)+esc(s.n)+'</th>').join('')+'</tr></thead><tbody>'+SZ.map(([l,f])=>'<tr><td>'+l+'</td>'+S.map(s=>'<td>'+wert(s.stat,f)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
 for(const s of S){if(!s.gruppen)continue;const L=s.gruppen.flatMap(g=>g.schiffe).filter(x=>x.st&&(x.st.ang||x.st.enter||x.st.minen||x.st.reakt));if(!L.length)continue;
  h+='<details class="se-e-det"><summary>'+sw(s)+esc(s.n)+' · je Schiff</summary><table class="wkl-table sb-t se-t"><thead><tr><th>Schiff</th><th>Angriffe</th><th>Treffer</th><th>Krits</th><th>Schaden R/S/C</th><th>Entern</th><th>Eroberungen</th><th>Minen</th><th>Reaktionen</th></tr></thead><tbody>'
   +L.map(x=>{const t=x.st;return '<tr><td>'+esc(x.n)+'</td><td>'+t.ang+'</td><td>'+t.hit+'</td><td>'+t.krit+'</td><td>'+t.dmg.R+' / '+t.dmg.S+' / '+t.dmg.C+'</td><td>'+t.enter+' ('+t.enterOk+')</td><td>'+t.erob+'</td><td>'+t.minen+'</td><td>'+t.reakt+'</td></tr>'}).join('')+'</tbody></table></details>'}
 h+='<div class="v7sub">Ehrenliste</div>'+S.map(s=>'<div class="sb-wl">'+sw(s)+'<b>'+esc(s.n)+':</b> '+(s.ehre.dmg?'meister Schaden: '+esc(s.ehre.dmg.n)+' ('+fmt(s.ehre.dmg.v)+')':'kein Schaden verursacht')+(s.ehre.enter?' · erfolgreichster Enterer: '+esc(s.ehre.enter.n):'')+'</div>').join('');
 if((V.geb||[]).length)h+='<div class="v7sub">Geschützgebäude</div>'+V.geb.map(g=>'<div class="sb-wl">'+esc(g.n)+' ('+esc(g.sn)+'): '+(g.weg?'zerstört':'beschädigt, '+g.lp+' / '+g.max+' LP')+'</div>').join('');
 return h}
/* ---------------- Buchung */
async function seEndeSpBogen(ben,fn){const sp=(typeof v1097Sp==='function'?v1097Sp(ben):null)||{repo:'BoHMaybe/scherbenwelt-'+ben};const g=await v1095Get(sp.repo);const r=fn(g.liste);await v1095Put(sp.repo,g.liste,g.sha,'Spielleitung');return r}
async function seEndeBuchen(B){const E=B.ende,S=v7S(),J=v1mJ(),{t,ts}=v7Stamp(),tag=sbTag(),jpt=E.jpt||J.cur,txt=B.name,fehler=[];let nJ=0;
 const ins=e=>{J.e.pop();e.pt=jpt;let k=-1;J.e.forEach((x,j)=>{if(x.pt===jpt)k=j});J.e.splice(k+1,0,e);nJ++};
 ins(v1mAdd('mil','Schiffsgefecht bei '+(B.ortN||B.name)+': '+seAusT(B,E.aus)+(E.satz?' – '+E.satz:''),true,{man:1,vid:false}));
 const absZ=r=>{const a={R:r.z0.R+r.bs.R,S:r.z0.S+r.bs.S,C:r.z0.C+r.bs.C};if(r.ersatz&&a.S>0)a.S--;return a};
 const by={};for(const r of E.rows)if(r.art==='nsc'&&r.fk)(by[r.fk]=by[r.fk]||[]).push(r);
 for(const [fk,L] of Object.entries(by)){const F=seForce(fk),o=F.o;if(!o)continue;let ger=0,tot=0,totS=0;
  for(const r of L){const sh=seSchiff(r.k),c=seEndeCrew(r);r.crewB=c;
   if(['zerstoert','selbst','erobert'].includes(r.o)){const art=r.o==='erobert'?'erobert':'zerstört';if(F.kind==='fleet'){if(sh)(S.flost[o.id]=S.flost[o.id]||[]).push({i:sh.bi,name:sh.n,n:txt+' · '+art,t,ts,sk:B.id})}else if(sh)(S.alost[o.id]=S.alost[o.id]||[]).push({sid:sh.sid,name:sh.n,crew:r.crew,n:txt+' · '+art,t,ts,sk:B.id});ger+=c.ger;tot+=c.tot;delete seZ()[r.zk]}
   else{const a=absZ(r);if(a.R||a.S||a.C)seZ()[r.zk]={n:r.n,fk,R:a.R,S:a.S,C:a.C,tag,sk:B.id};else delete seZ()[r.zk];tot+=c.tot;totS+=c.tot}}
  if(F.kind==='fleet'){const d=ger-totS;if(d)(S.fcrew[o.id]=S.fcrew[o.id]||[]).push({d,n:txt+' · Besatzung ('+fmt(tot)+' tot'+(ger?', '+fmt(ger)+' gerettet':'')+')',t,ts,sk:B.id})}else{const d=totS-ger;if(d)(S.aloss[o.id]=S.aloss[o.id]||[]).push({d,n:txt+' · Besatzung',t,ts,sk:B.id})}
  const nz=L.filter(r=>r.o==='zerstoert'||r.o==='selbst').length,ne=L.filter(r=>r.o==='erobert').length,nb=L.filter(r=>r.o==='schaden').length;
  if(nz||ne||nb||tot)ins(v1mAdd('mil',(F.kind==='armada'?'Armada ':'Flotte ')+o.name+': '+[nz?nz+' zerstört':'',ne?ne+' erobert':'',nb?nb+' beschädigt':''].filter(Boolean).join(', ')+(tot?' · '+fmt(tot)+' Seeleute tot':'')+' · '+txt,true,{n:nz+ne,side:v1nSide(o),man:1,vid:false}))}
 /* Spielerschiffe: Zustand bzw. Vermerk im eigenen Bogen */
 const eig=E.rows.filter(r=>r.art==='eig'),proSp={};for(const r of eig)(proSp[r.own]=proSp[r.own]||[]).push(r);
 for(const [ben,L] of Object.entries(proSp)){try{await seEndeSpBogen(ben,liste=>{for(const r of L){const id=r.k.split(':').slice(2).join(':'),s=liste.find(x=>x.id===id);if(!s)continue;const a=absZ(r);s.lauf=s.lauf||v1086Fresh();for(const k of ['R','S','C']){s.lauf[k]=s.lauf[k]||{};s.lauf[k].bs=a[k];s.lauf[k].lp=null}
   if(['zerstoert','selbst','erobert'].includes(r.o)){const art=r.o==='erobert'?'Erobert':'Zerstört';s.verlust={art:r.o,sk:B.id,gefecht:B.name,d:E.d};s.notiz=((s.notiz||'')+'\n'+art+' im '+txt+' am '+E.d+'.').trim()}}})}catch(e){fehler.push('Bogen von '+sbSpName(ben)+' nicht aktualisiert: '+(e.message||e))}}
 const spL=E.rows.filter(r=>r.art!=='nsc'&&r.o!=='heil');if(spL.length)ins(v1mAdd('mil','Spielerschiffe: '+spL.map(r=>r.n+' ('+sbSpName(r.own)+') '+SE_E7[r.o]).join('; ')+' · '+txt,true,{man:1,vid:false}));
 /* Prisen */
 for(const r of E.rows.filter(x=>x.o==='erobert')){const ziel=r.ziel||seEndeZielVor(B,r,E.rows);r.ziel=ziel;const s={k:r.k,n:r.n,typ:r.typ,gr:r.gr,fk:r.fk||'keine:keine',bog:Object.assign(seKopie(r.bog),{zust:absZ(r)})};
  if(!ziel){r.zielFehl=1;continue}if(ziel.startsWith('sp:')){const ben=ziel.slice(3);try{await seEndeSpBogen(ben,liste=>{const b=seLaufAus(seKopie(s.bog));b.id='sb'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);delete b.zust;delete b.verlust;b.notiz='Erobert im '+txt+' am '+E.d+'.';liste.push(b)});r.zielOk=1}catch(e){r.zielFehl=1;fehler.push('Prise für '+sbSpName(ben)+' nicht angelegt: '+(e.message||e))}}
  else if(!seAnfuegen(s,ziel))r.zielFehl=1;else{r.zielOk=1;const a=absZ(r);if(a.R||a.S||a.C){const T=seForce(ziel);if(T.kind==='fleet')seZ()['fleet:'+T.id+'#'+r.n]={n:r.n,fk:ziel,R:a.R,S:a.S,C:a.C,tag,sk:B.id}}}}
 /* Bericht an Beteiligte */
 const sp=seSpSeite(B),V=seEndeSicht(B,false),eigS=V.seiten[sp];const bet=new Set();for(const r of E.rows){if(r.s!==sp)continue;if(r.own)bet.add(r.own);if(r.fu&&r.fu!=='SL')bet.add(r.fu)}
 for(const ben of bet){const mine=E.rows.filter(r=>r.s===sp&&(r.own===ben||r.fu===ben));const txtB='Schiffsbericht – '+B.name+' ('+(B.ortN||'')+'): '+seAusT(B,E.aus)+(E.satz?' – '+E.satz:'')+'. '+(mine.length?'Deine Schiffe: '+mine.map(r=>r.n+' '+SE_E7[r.o]+(r.o==='schaden'?' ('+['R','S','C'].filter(k=>r.bs[k]).map(k=>SE_SN[k]+' +'+r.bs[k]).join(', ')+')':'')).join('; ')+'. ':'')+(eigS?'Eure Seite: '+eigS.sum.zer+' zerstört, '+eigS.sum.erob+' erobert, '+eigS.sum.besch+' beschädigt.':'');try{v1107Fl(ben,txtB)}catch(e){}}
 E.tag=tag;E.jpt=jpt;E.gebucht=Date.now();E.fehler=fehler;E.nJ=nJ;B.status='beendet';delete B.lauf;delete B.pos;delete B.xa;
 v7Dirty++;seCacheWeg();try{v99Refresh('Schiffsgefecht „'+B.name+'“ gebucht ('+nJ+' Journaleinträge)')}catch(e){}try{v1mRefresh()}catch(e){}seCacheWeg();sePubPlan();V1128.sub='prot';V1134.prot=B.id;seRender();seMapDraw();if(fehler.length)status(fehler.join(' · '),true)}
/* ---------------- SL: Karte im Unterreiter Gefecht (Status „ende“) und Protokolle */
function seEndeSlKarte(B){const E=B.ende,V=seEndeSicht(B,true),J=sbJPunkte(),cur=E.jpt||(J[0]||[])[0];let h='<div class="sb-card lv-card se-card" data-id="'+B.id+'"><div class="sb-kopf"><b>'+esc(B.name)+'</b> · '+esc(B.ortN||'')+' · Gefecht beendet – Ergebnis prüfen und buchen</div>';
 h+='<div class="sb-row">Ausgang <select data-sk7="aus" data-id="'+B.id+'">'+['sieg0','sieg1','rueck0','rueck1','remis'].map(a=>'<option value="'+a+'"'+(E.aus===a?' selected':'')+'>'+esc(seAusT(B,a))+(E.vor===a?' (Vorschlag)':'')+'</option>').join('')+'</select> <input type="text" data-sk7="satz" data-id="'+B.id+'" maxlength="160" placeholder="Satz zum Ausgang (optional)" value="'+esc(E.satz||'')+'" style="min-width:260px"></div>';
 h+='<p class="sum-note">Vorschlag aus verbliebener Kampfkraft: '+B.seiten.map((s,i)=>esc(s.n)+' '+fmt(E.kw1[i])+' / '+fmt(E.kw0[i])+' ('+Math.round(E.verl[i]*100)+' % Verlust, '+E.akt[i]+' Schiffe kampffähig)').join(' · ')+'</p>';
 h+=seEndeHtml(V);
 h+='<div class="v7sub">Buchung je Schiff (vor dem Buchen änderbar)</div><div class="sb-wrap"><table class="wkl-table sb-t se-t"><thead><tr><th>Seite</th><th>Schiff</th><th>Typ</th><th>Ergebnis</th><th>neue Stufen R</th><th>S</th><th>C</th><th>Besatzung</th><th>tot (änderbar)</th><th>Prise an</th></tr></thead><tbody>'
  +E.rows.slice().sort((x,y)=>(x.o==='heil')-(y.o==='heil')||x.s-y.s).map(r=>{const c=seEndeCrew(r),i=E.rows.indexOf(r);return '<tr><td><span class="lv-sw" style="background:'+seFarbe((B.seiten[r.s]||{}).c)+'"></span></td><td>'+esc(r.n)+(r.own?' <small>('+esc(sbSpName(r.own))+(r.art==='ers'?', Ersatz':'')+')</small>':'')+'</td><td>'+seIcon(r.typ,r.gr)+' '+esc(seTypN(r.typ))+' · '+SE_GR[r.gr]+'</td>'
   +'<td><select data-sk7="o" data-i="'+i+'" data-id="'+B.id+'">'+Object.entries(SE_E7).map(([k,l])=>'<option value="'+k+'"'+(r.o===k?' selected':'')+'>'+l+'</option>').join('')+'</select></td>'
   +['R','S','C'].map(k=>'<td><input type="number" min="0" max="'+Math.max(0,r.max[k]-r.z0[k])+'" data-sk7="bs'+k+'" data-i="'+i+'" data-id="'+B.id+'" value="'+(r.bs[k]||0)+'" style="width:46px">'+(r.z0[k]?' <small>+'+r.z0[k]+' alt</small>':'')+'</td>').join('')
   +'<td><small>'+fmt(r.crew)+(c.tot?' · '+fmt(c.tot)+' tot':'')+(c.ger?' · '+fmt(c.ger)+' gerettet':'')+(c.gef?' · gefangen':'')+'</small></td><td>'+(['zerstoert','schaden'].includes(r.o)?'<input type="number" min="0" max="'+r.crew+'" data-sk7="crewT" data-i="'+i+'" data-id="'+B.id+'" value="'+(r.crewT??'')+'" placeholder="'+c.tot+'" style="width:64px">':'')+'</td>'
   +'<td>'+(r.o==='erobert'?'<select data-sk7="ziel" data-i="'+i+'" data-id="'+B.id+'">'+seEndeZiele(B,r,E.rows).map(([k,l])=>'<option value="'+esc(k)+'"'+(r.ziel===k?' selected':'')+'>'+esc(l)+'</option>').join('')+'</select>':'')+'</td></tr>'}).join('')+'</tbody></table></div>';
 h+='<div class="sb-row">Journalpunkt <select data-sk7="jpt" data-id="'+B.id+'">'+J.map(([id,l])=>'<option value="'+esc(id)+'"'+(id===cur?' selected':'')+'>'+esc(l)+'</option>').join('')+'</select> <button data-sk7="buchen" data-id="'+B.id+'">Buchen</button> <button class="minor" data-sk7="zurueck" data-id="'+B.id+'">Zurück ins Gefecht</button>'
  +' <span class="sum-note">NSC-Schiffe: Verlustliste, Besatzung, Schiffszustand (Instandsetzung nach Spieltagen), Prisen. Spielerschiffe: Zustand bzw. Vermerk im eigenen Bogen. Journal, Bericht an Beteiligte; danach bleibt das Protokoll.</span></div>';
 return h+'</div>'}
function seProtKarte(B){const V=seEndeSicht(B,true),E=B.ende;let h='<div class="sb-card lv-card se-card" data-id="'+B.id+'"><div class="sb-kopf"><b>'+esc(B.name)+'</b> · '+esc(B.ortN||'')+' · gebucht '+esc(new Date(E.gebucht).toLocaleDateString('de-DE'))+' · '+E.nJ+' Journaleinträge</div>';
 if((E.fehler||[]).length)h+='<p class="sb-err">'+esc(E.fehler.join(' · '))+'</p>';h+=seEndeHtml(V);
 const pr=E.rows.filter(r=>r.o==='erobert');if(pr.length)h+='<div class="v7sub">Prisen</div>'+pr.map(r=>'<div class="sb-wl">'+esc(r.n)+' → '+esc(r.ziel?(r.ziel.startsWith('sp:')?'Bogen '+sbSpName(r.ziel.slice(3)):seForceN(r.ziel)):'–')+(r.zielFehl?' (nicht angelegt)':'')+'</div>').join('');
 h+='<details class="se-e-det"><summary>Gefechtsverlauf ('+(E.log||[]).length+' Einträge)</summary><div class="se-log" style="max-height:340px">'+(E.log||[]).map(e=>'<div><b>R'+e.r+'</b> '+esc(e.x)+(e.xs?'<div class="se-xs">'+esc(e.xs)+'</div>':'')+'</div>').join('')+'</div></details>';
 h+='<div class="sb-row">'+(B.feld?'<input type="text" data-sk7="vorlN" data-id="'+B.id+'" placeholder="Name der Vorlage" style="width:200px"> <button class="minor" data-sk7="vorl" data-id="'+B.id+'">Gefechtsfeld als Schiffsvorlage speichern</button> ':'')
  +(V1134.del===B.id?'<button class="minor lv-del" data-sk7="del2" data-id="'+B.id+'">Protokoll wirklich löschen</button> <button class="minor" data-sk7="del0" data-id="'+B.id+'">Abbrechen</button>':'<button class="minor" data-sk7="del" data-id="'+B.id+'">Protokoll löschen</button>')+'</div>';return h+'</div>'}
function seProtListe(){const L=seL().filter(b=>b.status==='beendet'&&b.ende).sort((a,b)=>(b.ende.gebucht||0)-(a.ende.gebucht||0));if(!L.length)return '<p class="sum-note">Noch kein gebuchtes Schiffsgefecht.</p>';
 return L.map(B=>'<details class="sb-card"'+(V1134.prot===B.id?' open':'')+'><summary>'+esc(B.name)+' · '+esc(seAusT(B,B.ende.aus))+' · '+esc(B.ende.d)+'</summary>'+seProtKarte(B)+'</details>').join('')}
{const _f=seSlForm;seSlForm=function(B){if(B&&B.status==='ende'&&B.ende)return seEndeSlKarte(B);if(B&&B.status==='beendet'&&B.ende)return seProtKarte(B);let h=_f.apply(this,arguments);
 if(B&&B.status==='laeuft')h=h.replace('<button class="minor" data-sks="abbruch"','<button data-sk7="ende" data-id="'+B.id+'">Gefecht beenden</button> <button class="minor" data-sks="abbruch"');return h}}
{const _t=seStatusT;seStatusT=function(s){return s==='ende'?'beendet – Buchung offen':_t.apply(this,arguments)}}
{const _h=seHtml;seHtml=function(){let h=_h.apply(this,arguments);if(!sbSl()){try{const P=seL().filter(b=>b.status==='beendet'&&b.ende);if(P.length)h+='<div class="v7sub">Abgeschlossene Schiffsgefechte</div>'+P.slice().reverse().map(seSpEndeKarte).join('')}catch(e){}return h}
 const i=h.indexOf('<div class="v911-modes se-sub">');if(i<0)return h;const j=h.indexOf('</div>',i);const n=seL().filter(b=>b.status==='beendet'&&b.ende).length;
 h=h.slice(0,j)+'<button data-se="sub" data-v="prot" class="'+(V1128.sub==='prot'?'on':'')+'">Protokolle'+(n?' ('+n+')':'')+'</button>'+h.slice(j);if(V1128.sub!=='prot')return h;const k=h.indexOf('</div>',i)+6;return h.slice(0,k)+seProtListe()}}
/* Spieler */
function seSpEndeKarte(P){const V=P.ende;if(!V)return '';return '<div class="sb-card lv-card se-card"><div class="sb-kopf"><b>'+esc(P.name)+'</b> · '+esc(P.ortN||'')+' · '+(P.status==='beendet'?'abgeschlossen':'Gefecht beendet – Ergebnis vorläufig')+'</div>'+seEndeHtml(V)+'</div>'}
{const _k=seSpKarte;seSpKarte=function(P){if(P&&P.status==='ende'&&P.ende)return seSpEndeKarte(P);return _k.apply(this,arguments)}}
/* ---------------- Veröffentlichung */
{const _p=sePubB;sePubB=function(B){if(B.status==='beendet')return {id:B.id,name:B.name,ortN:B.ortN,shard:B.shard,xy:B.xy,rad:B.rad,status:B.status,t:B.t,seiten:B.seiten.map(s=>({n:s.n,c:s.c,sp:s.sp?1:0})),ende:B.ende?seMit(()=>seEndeSicht(B,false)):null};
 const o=_p.apply(this,arguments);if(B.status==='ende'&&B.ende)o.ende=seMit(()=>seEndeSicht(B,false));return o}}
sePubWrite=async function(){if(sbMode()!=='sl')return;const D=sbD();const L=(D.se||[]).filter(b=>b.status!=='auto'&&(b.status!=='beendet'||(b.ende&&Date.now()-(b.ende.gebucht||0)<14*864e5))).map(sePubB),AL=(D.seA||[]).filter(a=>a.status!=='gebucht'||Date.now()-((a.erg||{}).gebucht||0)<14*864e5).map(seAPub);
 try{await v1097Mod(V1115_T,SE_PUB,sbTok(),()=>({v:1,t:Date.now(),b:L,a:AL}),'Schiffskampf · Spielleitung');V1128.err=''}catch(e){V1128.err='Schiffskampf nicht veröffentlicht: '+(e.message||e)}};
/* ---------------- Bedienung */
function seEndeStart(B){const L=B.lauf;if(!L||B.status!=='laeuft')return;if(L.ang||L.gf){status('Ein Angriff wird noch abgehandelt – erst abschließen.',true);return}B.ende=seMit(()=>seEndeBerechnen(B));B.status='ende';try{if(fdE()&&fdE().bid===B.id)fdZu()}catch(e){}v7Dirty++;sePubPlan();seRender();seMapDraw();status('Gefecht beendet – Ergebnis prüfen und buchen.')}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button[data-sk7]');if(!b||!sbSl())return;e.preventDefault();e.stopPropagation();const d=b.dataset,B=seB(d.id);if(!B)return;
 if(d.sk7==='ende')return seEndeStart(B);
 if(d.sk7==='zurueck'){if(B.status!=='ende')return;B.status='laeuft';delete B.ende;v7Dirty++;sePubPlan();seRender();status('Zurück im Gefecht.');return}
 if(d.sk7==='buchen'){if(B.status!=='ende'||V1134.lauf)return;V1134.lauf=1;b.disabled=true;status('Buche Schiffsgefecht …');seEndeBuchen(B).catch(x=>status('Buchung fehlgeschlagen: '+(x.message||x),true)).finally(()=>{V1134.lauf=0});return}
 if(d.sk7==='vorl'){if(!B.feld)return;const inp=b.parentNode.querySelector('[data-sk7="vorlN"]'),n=((inp&&inp.value)||'').trim()||(B.name+' – Gefechtsfeld');const c=seKopie(B.feld);delete c.wetter;seVorlagen().push({id:'SV'+Date.now().toString(36),n:n.slice(0,80),gr:(c.gr||B.gr).slice(),feld:c,t:Date.now()});v7Dirty++;status('Schiffsvorlage „'+n+'“ gespeichert.');return seRender()}
 if(d.sk7==='del'){V1134.del=B.id;return seRender()}if(d.sk7==='del0'){V1134.del=null;return seRender()}
 if(d.sk7==='del2'){const D=sbD();D.se=(D.se||[]).filter(x=>x.id!==B.id);V1134.del=null;v7Dirty++;sePubPlan();seRender();status('Protokoll gelöscht.');return}},true);
document.addEventListener('change',e=>{const t=e.target,d=t.dataset||{};if(!d.sk7||!sbSl())return;const B=seB(d.id);if(!B||!B.ende||B.status!=='ende')return;const E=B.ende;
 if(d.sk7==='aus')E.aus=t.value;else if(d.sk7==='satz')E.satz=String(t.value||'').slice(0,160);else if(d.sk7==='jpt')E.jpt=t.value;
 else{const r=E.rows[+d.i];if(!r)return;if(d.sk7==='o'){r.o=t.value;if(r.o==='erobert'&&!r.ziel)r.ziel=seEndeZielVor(B,r,E.rows)}else if(d.sk7==='ziel')r.ziel=t.value;else if(d.sk7==='crewT')r.crewT=t.value===''?null:t.value;
  else if(/^bs[RSC]$/.test(d.sk7)){const k=d.sk7.slice(2);r.bs[k]=Math.max(0,Math.min(r.max[k]-r.z0[k],Math.round(+t.value||0)));if(r.o==='heil'&&(r.bs.R||r.bs.S||r.bs.C))r.o='schaden';if(r.o==='schaden'&&!(r.bs.R||r.bs.S||r.bs.C))r.o='heil'}}
 v7Dirty++;sePubPlan();if(d.sk7!=='satz')seRender()},true);
{const css=document.createElement('style');css.textContent='.se-e-g td{font-size:11.5px;color:#5a4a3a;padding-left:14px!important}.se-e-det{margin:6px 0}.se-e-det summary{cursor:pointer;font-weight:600}';document.head.appendChild(css)}
