
/* ================================================================
   V11.38 · Taverne Etappe 3: Siebenwurf und Testpartie der Spielleitung
   Testpartie (nur SL): im Spielsaal „Testpartie starten“ – 2 Testspieler, die SL steuert beide abwechselnd („Steuern als“).
   Es gibt immer höchstens eine Testpartie; eine neue ersetzt die vorige. Keine Buchung, sperrt keine Spielart.
   Siebenwurf: 7 Würfel, 13 Runden, jeder spielt im eigenen Tempo, ein Wurf je Runde, danach genau ein freies Feld wählen
   (passt es nicht: 0 Punkte, gestrichen). Wertung aus den Spieldaten (taverne/spiele.json, cfg). Zughilfe: Punkte je Feld,
   passende Felder hervorgehoben, beteiligte Würfel beim Zeigen markiert. Ende, wenn alle 13 Felder gefüllt haben; höchste Summe gewinnt. */
const V1138={als:{},wt:{},sicher:null,zeig:null};
function tvZufall(n){try{const a=new Uint32Array(1);crypto.getRandomValues(a);return 1+Math.floor(a[0]/4294967296*n)}catch(e){return 1+Math.floor(Math.random()*n)}}
/* ---------------- Testpartie */
{const _n=tvName;tvName=function(b){const m=/^test(\d)$/.exec(b);return m?'Testspieler '+m[1]:_n(b)}}
tvPMein=function(P){if(P.test)return P.von===tvIch();const t=tvPT(P,tvIch());return !!t&&t.st!=='nein'};
tvBelegt=function(b,sp){return Object.values(V1137.A).some(P=>!P.test&&P.sp===sp&&tvPOffen(P)&&(t=>t&&t.st!=='nein')(tvPT(P,b)))};
tvBelegtAusser=function(b,P0){return Object.values(V1137.A).some(P=>!P.test&&P.id!==P0.id&&P.sp===P0.sp&&tvPOffen(P)&&(t=>t&&t.st!=='nein')(tvPT(P,b)))};
{const _b=tvBuchen;tvBuchen=function(E){const P=tvP(E.id);if(P&&P.test)return;return _b(E)}}
function tvTestIch(P){const a=V1138.als[P.id];return a&&tvPT(P,a)?a:((P.zug||[])[0]||'test1')}
function tvMitIch(P,f){if(!P||!P.test)return f();const o=tvIch;tvIch=()=>tvTestIch(P);try{return f()}finally{tvIch=o}}
{const _a=tvPAkt;tvPAkt=function(id,a,x){const P=tvP(id);return tvMitIch(P,()=>_a(id,a,x))}}
async function tvTestWeg(P){try{let sha=V1137.sha[P.id];if(!sha){const r=await swApi(V1136.T,P.pfad);if(r.ok)sha=(await r.json()).sha}
 if(sha){const r=await swApi(V1136.T,P.pfad,{method:'DELETE',body:JSON.stringify({message:'Taverne · Testpartie entfernt',sha})});if(!r.ok&&r.status!==404)throw new Error('HTTP '+r.status)}
 delete V1137.A[P.id];delete V1137.sha[P.id];if(V1137.tisch===P.id)tvTischZu()}catch(e){V1137.err='Testpartie nicht entfernt: '+(e.message||e)}}
async function tvTestNeu(){if(tvIch()!=='sl')return;const sp=tvSp(V1137.form.sp);if(!sp)return;V1137.err='';
 for(const P of Object.values(V1137.A).filter(P=>P.test))await tvTestWeg(P);
 const now=Date.now(),id=sp.id+'-'+now.toString(36)+Math.random().toString(36).slice(2,5),teil=[{b:'test1',st:'ja'},{b:'test2',st:'ja'}],nT=((V1136.D&&V1136.D.tische)||[]).length||6;
 const P={v:1,id,sp:sp.id,von:'sl',test:true,t0:now,teil,ein:0,tisch:1+Math.floor(Math.random()*nT),status:'laeuft',tStart:now,frist:now+TV_FRIST,zug:[],s:{},chat:[],seq:0,abbruch:{}},pfad='taverne/partien/'+id+'_test1.test2.json';
 const M=TV_MOD[sp.id];if(M&&M.start)M.start(P,now);
 try{const r=await v1097Mod(V1136.T,pfad,swTok(),o=>o&&o.id?o:P,'Taverne · Testpartie '+sp.name);const o=(r&&r.obj)||P;o.pfad=pfad;V1137.A[id]=o;V1138.als[id]='test1';tvPNach();tvTischAuf(id)}
 catch(e){V1137.err='Testpartie nicht gestartet: '+(e.message||e);tvRender()}}
{const _s=tvSaalHtml;tvSaalHtml=function(){let h=_s();if(tvIch()!=='sl'||!tvOnline())return h;const sp=tvSp(V1137.form.sp),M=sp&&TV_MOD[sp.id],alt=Object.values(V1137.A).find(P=>P.test);
 return h+'<div class="tv-form tv-test"><b>Testpartie (nur Spielleitung)</b><span>2 Testspieler, du steuerst beide abwechselnd. Keine Wertung; eine neue Testpartie ersetzt die vorige'+(alt?' ('+esc(tvSpName(alt))+')':'')+'.</span>'
  +'<p><button type="button" data-tv="testP"'+(M?'':' disabled')+'>Testpartie '+esc(sp?sp.name:'')+' starten</button>'+(M?'':' <small>Spielablauf noch nicht eingebaut.</small>')+(alt?' <button type="button" data-tv="tisch" data-id="'+alt.id+'">Testpartie öffnen</button>':'')+'</p></div>'}}
{const _a=tvAktion;tvAktion=function(d,x){if(d.tv==='testP'){tvTestNeu();return}return _a(d,x)}}
/* Tisch: Steuern als, vollflächige Spiele, Endstand des Spiels */
{const _t=tvTischHtml;tvTischHtml=function(P){const M=TV_MOD[P.sp];let h=tvMitIch(P,()=>_t(P));if(V1137.klein)return h;
 if(M&&M.voll)h=h.replace('<div class="tv-feld" data-tvbild=','<div class="tv-feld voll" data-tvbild=').replace('<div class="tv-mitte">','<div class="tv-mitte voll">');
 if(M&&M.html&&P.s&&(P.status==='beendet'||P.status==='abgebrochen')){const i=h.indexOf('</div></div><div class="tv-chat">');if(i>0)h=h.slice(0,i)+tvMitIch(P,()=>M.html(P,tvIch(),false,true))+h.slice(i)}
 if(P.test){const ich=tvTestIch(P);h=h.slice(0,-6)+'<span class="tv-testl">Testpartie · Steuern als</span>'+P.teil.map(t=>'<button type="button" data-tvt="als" data-b="'+t.b+'" class="'+(t.b===ich?'on':'')+'">'+esc(tvName(t.b))+((P.zug||[]).includes(t.b)?' ●':'')+'</button>').join('')
  +'<button type="button" data-tvt="testWeg">Testpartie löschen</button></div>'}
 return h}}
{const _u=tvTischUi;tvTischUi=function(neu){const P=tvP(V1137.tisch);if(P&&P.test){const w=document.getElementById('tvTisch');if(w&&w.dataset.als!==tvTestIch(P)){w.dataset.als=tvTestIch(P);neu=true}}return _u(neu)}}
{const _k=tvTischKlick;tvTischKlick=function(e){const b=e.target.closest('[data-tvt]'),P=tvP(V1137.tisch);if(b&&P&&P.test){if(b.dataset.tvt==='als'){V1138.als[P.id]=b.dataset.b;V1138.sicher=null;tvTischUi(true);return}
  if(b.dataset.tvt==='testWeg'){tvTestWeg(P).then(()=>{tvPNach()});return}}
 if(P&&P.test&&e.target.closest('[data-tvz]')){return tvMitIch(P,()=>_k(e))}return _k(e)}}
/* ---------------- Siebenwurf */
function swfCfg(){const s=tvSp('kniffel');return s&&s.cfg}
function swfWert(W,f,C){const mx=C.wuerfel,sum=I=>I.reduce((a,i)=>a+W[i],0),alle=W.map((v,i)=>i);let I=[],ok=false;
 if(f.art==='ziffer'){I=alle.filter(i=>String(W[i]).includes(String(f.d)));ok=I.length>0}
 else if(f.art==='max'){I=alle.filter(i=>W[i]===mx[i]);ok=I.length>=f.min}
 else if(f.art==='dopp'){let best=null;for(const v0 of new Set(W)){const c=[];let v=v0;const frei=alle.slice();
   while(true){const k=frei.findIndex(i=>W[i]===v);if(k<0)break;c.push(frei[k]);frei.splice(k,1);v*=2}
   for(let s=0;s+f.len<=c.length;s++){const J=c.slice(s,s+f.len);if(!best||sum(J)>sum(best))best=J}}
  if(best){I=best;ok=true}}
 else if(f.art==='auf'){ok=W.every((v,i)=>!i||v>W[i-1]);I=ok?alle:[]}
 else if(f.art==='ab'){ok=W.every((v,i)=>!i||v<W[i-1]);I=ok?alle:[]}
 else if(f.art==='gleich'){const G={};W.forEach((v,i)=>(G[v]=G[v]||[]).push(i));let best=null;for(const v in G)if(G[v].length>=(f.min||3)&&(!best||sum(G[v])>sum(best)))best=G[v];if(best){I=best;ok=true}}
 else if(f.art==='chaos'){ok=new Set(W).size===W.length;I=ok?alle:[]}
 return {ok,I:ok?I:[],p:ok?sum(I)+(f.bonus||0):0}}
function swfSumme(R){return Object.values(R.f||{}).reduce((a,b)=>a+(+b||0),0)}
function swfDie(i,v,C,kl){const m=C.wuerfel[i],n=C.namen[i],P={4:'20,4 37,35 3,35',8:'20,3 37,20 20,37 3,20',10:'20,3 36,16 20,37 4,16',100:'20,3 36,16 20,37 4,16',12:'20,3 36,14 30,35 10,35 4,14',20:'20,2 36,11 36,29 20,38 4,29 4,11'}[m];
 const form=m===6?'<rect x="5" y="5" width="30" height="30" rx="5"/>':'<polygon points="'+P+'"/>',inner=m===20?'<path d="M20 2 L10 26 L30 26 Z M10 26 L4 29 M30 26 L36 29 M20 2 L20 2" fill="none" opacity=".45"/>':'';
 return '<div class="swf-w'+(kl||'')+(v===m?' max':'')+'" data-i="'+i+'"><svg viewBox="0 0 40 40">'+form+inner+'<text x="20" y="'+(m===4?27:23)+'" text-anchor="middle" font-size="'+(v>=100?10.5:v>=10?12.5:14)+'">'+(v==null?'?':v)+'</text></svg><small>'+n+'</small></div>'}
TV_MOD.kniffel={voll:true,
 start(P){const C=swfCfg();P.s={r:{}};for(const b of tvPAktiv(P))P.s.r[b]={n:0,w:null,f:{}};P.zug=tvPAktiv(P).slice();P.s.runden=(C&&C.runden)||13},
 aktion(P,ich,x,now){const C=swfCfg();if(!C||!P.s||!P.s.r)return false;const R=P.s.r[ich],N=P.s.runden||C.runden;if(!R)return false;
  if(x.a==='wurf'){if(R.w||R.n>=N)return false;R.w={v:C.wuerfel.map(m=>tvZufall(m)),t:now}}
  else if(x.a==='feld'){const f=C.felder.find(f=>f.k===x.k);if(!R.w||!f||R.f[f.k]!==undefined)return false;R.f[f.k]=swfWert(R.w.v,f,C).p;R.l={v:R.w.v,k:f.k};R.w=null;R.n++}
  else return false;
  const akt=tvPAktiv(P);P.zug=akt.filter(b=>P.s.r[b].n<N);
  if(!P.zug.length){const S={};akt.forEach(b=>S[b]=swfSumme(P.s.r[b]));P.s.sum=S;const mx=Math.max(...akt.map(b=>S[b])),top=akt.filter(b=>S[b]===mx);P.erg={};
   akt.forEach(b=>P.erg[b]=top.length===akt.length?'u':top.includes(b)?'s':'n');tvPEnde(P,now)}
  return true},
 klick(P,ich,d){const C=swfCfg(),R=P.s&&P.s.r&&P.s.r[ich];if(!C||!R)return null;if(d.tvz==='wurf'){V1138.sicher=null;return {a:'wurf'}}
  if(d.tvz==='feld'&&R.w){const f=C.felder.find(f=>f.k===d.k);if(!f)return null;const w=swfWert(R.w.v,f,C);
   const passt=C.felder.some(g=>R.f[g.k]===undefined&&swfWert(R.w.v,g,C).ok);
   if(!w.ok&&passt&&V1138.sicher!==P.id+'|'+f.k){V1138.sicher=P.id+'|'+f.k;return null}V1138.sicher=null;return {a:'feld',k:f.k}}
  return null},
 platz(P,b){const R=P.s&&P.s.r&&P.s.r[b];return R?'<small>Runde '+Math.min(R.n+(R.w?1:0),P.s.runden||13)+'/'+(P.s.runden||13)+' · '+swfSumme(R)+' P.</small>':''},
 html(P,ich,hilfe,ende){tvCss3();const C=swfCfg();if(!C||!P.s||!P.s.r)return '<div class="tv-info">Spieldaten fehlen (neu laden).</div>';const N=P.s.runden||C.runden,akt=tvPAktiv(P),R=P.s.r[ich];
  let h='<div class="swf">';
  if(!ende&&R){const k=P.id+'|'+ich,neu=R.w&&V1138.wt[k]!==R.w.t;if(R.w)V1138.wt[k]=R.w.t;
   const W=R.w?R.w.v:(R.l?R.l.v:null),zeigI=R.w&&V1138.zeig?swfWert(R.w.v,C.felder.find(f=>f.k===V1138.zeig)||C.felder[0],C).I:[];
   h+='<div class="swf-kopf"><b>'+(R.n>=N?'Fertig – warte auf die anderen':'Runde '+(R.n+1)+' von '+N)+'</b>'+(P.test?' <small>('+esc(tvName(ich))+')</small>':'')+'<div class="swf-ws">'
    +C.wuerfel.map((m,i)=>swfDie(i,W?W[i]:null,C,(neu?' rollt':'')+(!R.w&&W?' alt':'')+(zeigI.includes(i)?' zeig':''))).join('')+'</div>';
   if(R.n<N&&!R.w&&P.status==='laeuft')h+='<button type="button" class="swf-go" data-tvz="wurf">Würfeln</button>';
   else if(R.w)h+='<span class="swf-hin">Feld wählen'+(hilfe?' – grün passt, Zahl = Punkte':'')+'</span>';
   h+='</div>'}
  h+='<div class="swf-tab"><table><thead><tr><th>Feld</th>'+akt.map(b=>{const r=P.s.r[b];return '<th class="'+(b===ich?'ich':'')+((P.zug||[]).includes(b)&&P.status==='laeuft'?' am':'')+'">'+esc(tvName(b))+'<small>'+Math.min(r.n,N)+'/'+N+'</small></th>'}).join('')+'</tr></thead><tbody>';
  for(const f of C.felder){h+='<tr><td title="'+esc(f.bed||'')+'">'+esc(f.n)+'<small>'+esc(f.bed||'')+'</small></td>';
   for(const b of akt){const r=P.s.r[b],v=r.f[f.k];
    if(v!==undefined)h+='<td class="'+(b===ich?'ich ':'')+(v===0?'null':'')+'">'+(v===0?'–':v)+'</td>';
    else if(b===ich&&r.w&&!ende){const w=swfWert(r.w.v,f,C),s=V1138.sicher===P.id+'|'+f.k;
     h+='<td class="ich"><button type="button" data-tvz="feld" data-k="'+f.k+'" class="'+(hilfe?(w.ok?'fit':'leer'):'')+(s?' sicher':'')+'" data-zeig="'+f.k+'">'+(s?'0 – streichen?':hilfe?(w.ok?w.p:'0'):'wählen')+'</button></td>'}
    else h+='<td class="'+(b===ich?'ich':'')+'"></td>'}
   h+='</tr>'}
  h+='</tbody><tfoot><tr><td>Summe</td>'+akt.map(b=>'<td class="'+(b===ich?'ich':'')+'">'+swfSumme(P.s.r[b])+'</td>').join('')+'</tr></tfoot></table></div></div>';
  return h}};
document.addEventListener('pointerover',e=>{const b=e.target.closest&&e.target.closest('#tvTisch [data-zeig]');const k=b?b.dataset.zeig:null;if(k===V1138.zeig)return;V1138.zeig=k;
 const P=tvP(V1137.tisch);if(!P||P.sp!=='kniffel')return;const C=swfCfg(),ich=P.test?tvTestIch(P):tvIch(),R=P.s&&P.s.r&&P.s.r[ich];if(!C||!R||!R.w||!tvHilfe())return;
 const I=k?swfWert(R.w.v,C.felder.find(f=>f.k===k),C).I:[];document.querySelectorAll('#tvTisch .swf-w').forEach(d=>d.classList.toggle('zeig',I.includes(+d.dataset.i)))});
function tvCss3(){if(document.getElementById('tvCss3'))return;const c=document.createElement('style');c.id='tvCss3';c.textContent=
 '.tv-test{margin-top:12px;background:#efe6f3;border-color:#b9a3c6}.tv-test span{font-size:12px;color:#5a4a5f}.tv-testl{color:#c9b88a;font-size:12px;margin-left:auto}.tv-leiste button.on{background:#d7b872;color:#1b1712;border-color:#d7b872}'
 +'.tv-feld.voll .tv-sitz{display:none}.tv-mitte.voll>.tv-info{padding:4px 12px}.tv-mitte.voll>.tv-erg{font-size:12px}.tv-mitte.voll{left:2.5%;right:2.5%;top:3%;bottom:3%;justify-content:flex-start}'
 +'.swf{width:100%;flex:1;min-height:0;display:flex;flex-direction:column;gap:6px;background:rgba(16,11,8,.78);border:1px solid #6b4a2b;border-radius:8px;padding:8px;box-sizing:border-box;overflow:hidden}'
 +'.swf-kopf{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.swf-kopf>b{color:#f6e3ae;font:400 15px Georgia,serif;min-width:150px}.swf-kopf small{color:#c9b88a}.swf-ws{display:flex;gap:6px;flex-wrap:wrap}'
 +'.swf-w{width:46px;text-align:center}.swf-w svg{width:46px;height:46px;fill:#2b1e16;stroke:#d7b872;stroke-width:1.6;stroke-linejoin:round}.swf-w text{fill:#f6e3ae;stroke:none;font-weight:700;font-family:system-ui}.swf-w small{display:block;font-size:10px;color:#c9b88a}'
 +'.swf-w.max svg{fill:#7a5a1e}.swf-w.alt{opacity:.45}.swf-w.zeig svg{fill:#2f6b4f;stroke:#9be0b8}.swf-w.rollt svg{animation:swfRoll .55s ease-out}@keyframes swfRoll{0%{transform:rotate(-200deg) scale(.4);opacity:.2}70%{transform:rotate(15deg) scale(1.08)}100%{transform:none;opacity:1}}'
 +'.swf-go{background:#d7b872;color:#1b1712;border:0;border-radius:7px;padding:8px 18px;font:700 14px system-ui;cursor:pointer}.swf-hin{color:#c9b88a;font-size:12.5px}'
 +'.swf-tab{flex:1;overflow:auto;min-height:0}.swf-tab table{width:100%;border-collapse:collapse;font-size:12px;color:#f0e8d7}.swf-tab th,.swf-tab td{padding:2px 6px;border-bottom:1px solid rgba(215,184,114,.18);text-align:center}.swf-tab td:first-child,.swf-tab th:first-child{text-align:left}'
 +'.swf-tab td:first-child small{font-size:10px;color:#9e8f74;margin-left:8px}.swf-tab th{position:sticky;top:0;background:#231710;color:#f6e3ae;font-weight:600}.swf-tab th small{display:block;font-weight:400;color:#c9b88a;font-size:10px}.swf-tab th.am{box-shadow:inset 0 -3px 0 #d7b872}'
 +'.swf-tab .ich{background:rgba(215,184,114,.08)}.swf-tab td.null{color:#8a7a5a}.swf-tab tfoot td{font-weight:700;color:#f6e3ae;border-top:2px solid #6b4a2b}'
 +'.swf-tab button{min-width:58px;border-radius:5px;border:1px solid #6b4a2b;background:#2b1e16;color:#f0e8d7;padding:2px 6px;cursor:pointer;font:600 12px system-ui}.swf-tab button.fit{background:#2f6b4f;border-color:#5fae84;color:#fff}.swf-tab button.leer{color:#9e8f74}.swf-tab button.sicher{background:#8a2d23;color:#fff;border-color:#c0574b}'
 +'@media (max-width:760px){.swf-w{width:36px}.swf-w svg{width:36px;height:36px}.tv-mitte.voll{position:static;height:auto}.tv-feld.voll{aspect-ratio:auto;min-height:420px}}';document.head.appendChild(c)}
setTimeout(()=>{try{if(tvSicht())tvCss3()}catch(e){}},3300);
