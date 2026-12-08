
/* ================================================================ V11.30 · Schiffskampf, Etappe 3: Aufstellung
   SL startet die Aufstellung (Schlachtfeld wird für Spieler sichtbar). Schiffe stehen mit ihrer ganzen Länge (1/2/3 Felder) auf freien Feldern
   in einer Startzone ihrer Seite (SL überall); Blickrichtung frei, Vorgabe zur gegnerischen Startzone, Drehen um den Drehpunkt der Größe (Knopf oder R).
   „Automatisch aufstellen“ nach Waffenreichweite: kurze Reichweite vorn, Artillerie (Mindestreichweite) hinten. Spieler sehen nur ihre Seite,
   stellen eigene und ihnen zugewiesene Schiffe auf und melden fertig; die SL-App übernimmt die Positionen geprüft.
   Online: Spieler schreiben schlachten/<benutzer>.json Feld se[<Gefecht>].au; Spielersicht in schlachten/schiffe/sl.json. */
const V1130={mein:{},schreibT:{}};
const SE_DIR={o:[1,0,0],s:[0,1,90],w:[-1,0,180],n:[0,-1,-90]},SE_DREH={o:'s',s:'w',w:'n',n:'o'},SE_RN={o:'Osten',s:'Süden',w:'Westen',n:'Norden'};
function seLen(t){return (+t.gr||0)+1}
function seZellen(p,len){const [c,r,d]=p,[dx,dy]=SE_DIR[d]||SE_DIR.o,o=[];for(let i=0;i<len;i++)o.push([c-dx*i,r-dy*i]);return o}
/* ---------------- Meldungen: Zeitstempel für Schiffe (te) und Aufstellung (au.t) getrennt */
seMelden=async function(P){const ich=v1095Ich();if(!ich)return;const box=document.querySelectorAll('[data-ses="eig"][data-id="'+P.id+'"]'),ids=[...box].filter(x=>x.checked).map(x=>x.dataset.sid),L=((V1086&&V1086.list)||[]).filter(s=>ids.includes(s.id)).slice(0,10).map(s=>{const c=seKopie(s);delete c.lauf;return c});const tt=Date.now();
 try{await v1097Mod(V1115_T,'schlachten/'+ich+'.json',sbTok(),o=>{o=o&&o.b?o:{v:1,b:{}};o.se=o.se||{};o.se[P.id]=Object.assign({},o.se[P.id]||{},{eig:L,te:tt,t:tt});o.t=tt;return o},'Schiffskampf · '+v1095Wer());
  V1128.mein[P.id]={ids,t:tt};status(L.length?L.length+' Schiff'+(L.length===1?'':'e')+' gemeldet – die Spielleitung bestätigt.':'Meldung zurückgenommen.')}catch(e){status('Speichern nicht möglich: '+(e.message||e),true)}seRender()};
{const _u=seUebernehmen;seUebernehmen=function(ben,se){const f={};for(const [bid,e] of Object.entries(se||{})){if(!e||!Array.isArray(e.eig))continue;f[bid]={eig:e.eig,t:e.te||e.t}}return _u.call(this,ben,f)}}
/* ---------------- Sicht auf die Aufstellung (SL aus dem Arbeitsstand, Spieler aus der Veröffentlichung plus eigene Änderungen) */
function seAuSicht(bid){const B=seB(bid);if(!B)return null;
 if(sbSl())return {B,tok:seTeiln(B),pos:B.pos||(B.pos={}),fertig:B.fertig||(B.fertig={}),F:fdF(B),bog:k=>seBogen(B,k)};
 const A=B.au||{tok:[],pos:{},fertig:{}},m=V1130.mein[bid],pos=Object.assign({},A.pos||{}),ich=v1095Ich();if(m)for(const [k,p] of Object.entries(m.pos))if(p)pos[k]=p;else delete pos[k];
 return {B,tok:A.tok||[],pos,fertig:Object.assign({},A.fertig||{},m&&m.fertig!=null?{[ich]:m.fertig}:{}),F:Object.assign({frei:1,q:1},B.feld||{gr:B.gr,fl:{},li:[],ob:{},zo:{}}),bog:k=>{const x=(B.schiffe||[]).find(s=>s.k===k);return x&&x.bog?seKopie(x.bog):null}}}
function seAuDarf(B,t,ich){if(sbSl())return true;return !!t&&t.s===seSpSeite(B)&&!t.hid&&(t.own===ich||t.fu===ich)}
function seBelegt(S,ohne){const m=new Map();for(const t of S.tok){if(t.k===ohne)continue;const p=S.pos[t.k];if(!p)continue;for(const z of seZellen(p,seLen(t)))m.set(z[0]+','+z[1],t.k)}return m}
function seAuFehler(S,t,p,sl,bel){bel=bel||seBelegt(S,t.k);for(const [c,r] of seZellen(p,seLen(t))){if(!fdIn(S.F,c,r))return 'Das Schiff ragt über den Rand.';const k=fdKey(c,r),fl=(S.F.fl||{})[k];
  if(fl==='land'||fl==='felsen')return 'Land und Felsen sind für Schiffe unpassierbar.';if(bel.has(k))return 'Feld besetzt.';if(!sl&&(S.F.zo||{})[k]!==t.s)return 'Das ganze Schiff muss in der Startzone deiner Seite stehen.'}return ''}
function seRichtung(S,side){const Z=Object.entries(S.F.zo||{}),mit=L=>L.length?[L.reduce((a,p)=>a+p[0],0)/L.length,L.reduce((a,p)=>a+p[1],0)/L.length]:null;
 const o=mit(Z.filter(([k,s])=>s===side).map(([k])=>fdPar(k))),e=mit(Z.filter(([k,s])=>s!==side).map(([k])=>fdPar(k)));if(!o||!e)return side===1?'w':'o';
 const dx=e[0]-o[0],dy=e[1]-o[1];return Math.abs(dx)>=Math.abs(dy)?(dx>=0?'o':'w'):(dy>=0?'s':'n')}
function seMein(bid){const ich=v1095Ich(),S=seAuSicht(bid);if(!V1130.mein[bid]){const pos={};for(const t of S.tok)if(seAuDarf(S.B,t,ich))pos[t.k]=S.pos[t.k]||null;V1130.mein[bid]={pos,fertig:(S.fertig||{})[ich]?1:0}}return V1130.mein[bid]}
function seAuSchreiben(bid){if(sbSl())return;clearTimeout(V1130.schreibT[bid]);V1130.schreibT[bid]=setTimeout(async()=>{const m=V1130.mein[bid],ich=v1095Ich();if(!m||!ich)return;const tt=Date.now();
 try{await v1097Mod(V1115_T,'schlachten/'+ich+'.json',sbTok(),o=>{o=o&&o.b?o:{v:1,b:{}};o.se=o.se||{};o.se[bid]=Object.assign({},o.se[bid]||{},{au:{pos:m.pos,fertig:m.fertig,t:tt}});o.t=tt;return o},'Schiffsaufstellung · '+v1095Wer());m.t=tt}catch(e){status('Aufstellung nicht gespeichert: '+(e.message||e),true)}},700)}
function sePlatz(bid,k,p){const S=seAuSicht(bid),t=S.tok.find(z=>z.k===k),sl=sbSl(),ich=v1095Ich();if(!t||!seAuDarf(S.B,t,ich))return false;
 if(p){const f=seAuFehler(S,t,p,sl);if(f){status(f,true);return false}}
 if(sl){if(p)S.B.pos[k]=p;else delete S.B.pos[k];v7Dirty++;sePubPlan()}else{const m=seMein(bid);m.pos[k]=p||null;seAuSchreiben(bid)}return true}
function seDrehen(bid,k,quiet){const S=seAuSicht(bid),t=S.tok.find(z=>z.k===k),p=S.pos[k];if(!t||!p)return false;const len=seLen(t),[dx,dy]=SE_DIR[p[2]],a=len>1?1:0,pv=[p[0]-dx*a,p[1]-dy*a];let d=p[2];
 for(let i=0;i<3;i++){d=SE_DREH[d];const [nx,ny]=SE_DIR[d],np=[pv[0]+nx*a,pv[1]+ny*a,d];if(!seAuFehler(S,t,np,sbSl()))return sePlatz(bid,k,np)}if(!quiet)status('Drehen nicht möglich: Felder besetzt, Land oder außerhalb der Startzone.',true);return false}
/* SL übernimmt Aufstellungen der Spieler (Zone, Land und Belegung geprüft) */
function seAuUebernehmen(ben,se){const D=sbD();let n=0;for(const [bid,e] of Object.entries(se||{})){const B=(D.se||[]).find(b=>b.id===bid);if(!B||B.status!=='aufstellung'||!e||!e.au)continue;const a=e.au,tt=+(a.t||0);B.xa=B.xa||{};if((B.xa['au|'+ben]||0)>=tt)continue;B.xa['au|'+ben]=tt;
 const S=seAuSicht(bid),sp=seSpSeite(B),meine=S.tok.filter(t=>t.s===sp&&!t.hid&&(t.own===ben||t.fu===ben));
 for(const t of meine){const p=(a.pos||{})[t.k];if(!p){if(B.pos[t.k]){delete B.pos[t.k];n++}continue}if(!Array.isArray(p)||!SE_DIR[p[2]])continue;const q=[+p[0],+p[1],p[2]];if(seAuFehler(S,t,q,false))continue;const alt=B.pos[t.k];if(!alt||alt.join()!==q.join()){B.pos[t.k]=q;n++}}
 const f=a.fertig?1:0;B.fertig=B.fertig||{};if((B.fertig[ben]?1:0)!==f){if(f)B.fertig[ben]=1;else delete B.fertig[ben];n++}}return n}
seSlTick=async function(){const D=sbD();if(sbMode()!=='sl')return false;const prep=(D.se||[]).some(b=>b.status==='vorbereitung'),aufst=(D.se||[]).some(b=>b.status==='aufstellung'),auf=(D.seA||[]).some(a=>a.status==='offen');if(!prep&&!auf&&!aufst)return false;let L;try{L=await swDir(V1115_T,'schlachten')}catch(e){return false}let n=0,w=0,au=0;
 for(const f of L){const m=/^(.+)\.json$/.exec(f.name||'');if(!m||m[1]==='sl'||m[1]==='live'||f.type==='dir')continue;if(V1128.shas[f.name]===f.sha)continue;try{const o=await sbGet('schlachten/'+f.name);V1128.shas[f.name]=f.sha;
  if(o&&o.se&&prep)n+=seUebernehmen(m[1],o.se);if(o&&o.se&&aufst)au+=seAuUebernehmen(m[1],o.se);if(o&&o.sa){V1129.sa[m[1]]=o.sa;w++}}catch(e){}}
 let fertig=0;for(const A of D.seA||[])if(seAKomplett(A)){seAAuswerten(A);fertig++}
 if(n||fertig||au){v7Dirty++;await sePubWrite();status(fertig?'Schiffs-Autoschlacht ausgewertet – Ergebnis prüfen und buchen.':au?'Aufstellung der Spieler übernommen ('+au+') – Arbeitsstand speichern.':'Schiffsmeldungen der Spieler übernommen ('+n+') – bitte bestätigen und Arbeitsstand speichern.');try{const E=fdE();if(E&&E.mode==='sa'){fdNeuZeichnen();seAuSeite()}}catch(e){}}return n>0||w>0||fertig>0||au>0};
/* Veröffentlichung: in der Aufstellung nur Schiffe der Spielerseite (ohne verborgene) mit Positionen; Schlachtfeld immer sichtbar */
{const _p=sePubB;sePubB=function(B){const o=_p.apply(this,arguments);if(B.status==='aufstellung'||B.status==='laeuft'){const sp=seSpSeite(B),T=seTeiln(B).filter(t=>t.s===sp&&!t.hid),pos={};
 for(const t of T)if((B.pos||{})[t.k])pos[t.k]=B.pos[t.k];o.au={tok:T.map(t=>({k:t.k,s:t.s,n:t.n,typ:t.typ,gr:t.gr,own:t.own||'',fu:t.fu||'SL',art:t.art})),pos,fertig:B.fertig||{}}}return o}}
/* ---------------- Ansicht */
function seAuOffen(bid){const S=seAuSicht(bid);if(!S)return;if(!sbSl())seMein(bid);let el=$('fdEd');if(el)el.remove();const [BW,BH]=seMit(()=>fdBW(S.F));
 V1120.E={bid,mode:'sa',tool:'sa',vb:[0,0,BW,BH],ptr:new Map(),undo:[],redo:[],v:{},sel:null,selTok:null,dir:null,namen:0,spAns:0};el=document.createElement('div');el.id='fdEd';el.className='fd-ov';
 el.innerHTML='<div class="fd-top"><b>Aufstellung · '+esc(S.B.name)+'</b><span class="fd-sp"></span><button data-fdt="sa" title="Aufstellen">➤ Aufstellen</button><button data-fdt="hand" title="Verschieben">✥</button><button data-sau="dreh" title="Gewähltes Schiff drehen (R)">⟳ Drehen</button><button data-sau="namen">Namen</button><button data-fd="zoomp">+</button><button data-fd="zoomm">−</button><button data-fd="fit">Ganz</button><button data-fd="zu">Schließen</button></div>'
  +'<div class="fd-main"><div class="fd-board"><svg id="fdSvg" xmlns="http://www.w3.org/2000/svg"></svg><div class="fd-info" id="fdInfo"></div></div><div class="fd-side" id="fdSide"></div></div>';
 document.body.appendChild(el);const sv=$('fdSvg');sv.addEventListener('pointerdown',fdDown);sv.addEventListener('pointermove',fdMove);sv.addEventListener('pointerup',fdUp);sv.addEventListener('pointercancel',fdUp);sv.addEventListener('wheel',fdWheel,{passive:false});sv.addEventListener('contextmenu',e=>e.preventDefault());
 fdNeuZeichnen();seAuSeite()}
function seSchiffAuf(t,p,o){const P=((seR()||{}).icons||{})[t.typ];if(!P||typeof seSchiffSvg!=='function')return '';const len=seLen(t),[dx,dy,ang]=SE_DIR[p[2]],st=[p[0]-dx*(len-1),p[1]-dy*(len-1)],[cx,cy]=fdC(st[0],st[1]),ox=cx-dx*SE_Q/2,oy=cy-dy*SE_Q/2,sd=o.sides[t.s],col=seFarbe(sd?sd.c:t.s);
 let h='';if(o.sel)for(const [c,r] of seZellen(p,len)){const [x,y]=fdC(c,r);h+='<rect x="'+(x-SE_Q/2+1)+'" y="'+(y-SE_Q/2+1)+'" width="'+(SE_Q-2)+'" height="'+(SE_Q-2)+'" fill="none" stroke="#d6a72c" stroke-width="3"/>'}
 h+='<g transform="translate('+ox.toFixed(1)+' '+oy.toFixed(1)+') rotate('+ang+')"'+(t.hid&&o.sl?' opacity=".55"':'')+'>'+seSchiffSvg(P,len,{F:SE_Q,farbe:col,sel:o.sel})+'</g>';
 if(o.namen){const [x,y]=fdC(p[0],p[1]);h+='<text x="'+x.toFixed(1)+'" y="'+(y-SE_Q*0.52).toFixed(1)+'" font-size="9" font-family="Inter,sans-serif" font-weight="600" fill="#2b1e16" text-anchor="middle" paint-order="stroke" stroke="#f4e8c8" stroke-width="3">'+esc(t.n)+'</text>'}
 if(t.hid&&o.sl){const [x,y]=fdC(p[0],p[1]);h+='<circle cx="'+x+'" cy="'+y+'" r="'+(SE_Q*0.55)+'" fill="none" stroke="#5b3f86" stroke-width="1.4" stroke-dasharray="3 3"/>'}return h}
function seAuZeichnen(E,sv){const S=seAuSicht(E.bid);if(!S)return;const sl=sbSl()&&!E.spAns,sp=seSpSeite(S.B);let x='';const sicht=t=>sl?true:(t.s===sp&&!t.hid);
 if(E.selTok){const t=S.tok.find(z=>z.k===E.selTok);if(t&&!S.pos[t.k]){const d=E.dir||seRichtung(S,t.s),bel=seBelegt(S,t.k);let g='';for(const [k,s] of Object.entries(S.F.zo||{})){if(s!==t.s)continue;const [c,r]=fdPar(k);if(!seAuFehler(S,t,[c,r,d],sbSl(),bel))g+='<polygon points="'+fdPts(c,r)+'"/>'}if(g)x+='<g fill="rgba(214,167,44,.25)" stroke="#d6a72c" stroke-width="1">'+g+'</g>'}}
 for(const t of S.tok){const p=S.pos[t.k];if(!p||!sicht(t))continue;x+=seSchiffAuf(t,p,{sides:S.B.seiten,sel:E.selTok===t.k,namen:E.namen,sl})}
 fdZeichneIn(sv,S.F,{sl,sides:S.B.seiten,extra:x},E.vb);fdWetterSync()}
function seAuSeite(){const E=fdE(),el=$('fdSide');if(!E||!el||E.mode!=='sa')return;const S=seAuSicht(E.bid);if(!S)return;const B=S.B,sl=sbSl(),ich=v1095Ich(),sp=seSpSeite(B);let h='';
 const meine=S.tok.filter(t=>sl?true:seAuDarf(B,t,ich)),offen=meine.filter(t=>!S.pos[t.k]);
 h+='<div class="fd-h">'+(sl?'Alle Schiffe':'Deine Schiffe')+' · '+(meine.length-offen.length)+' von '+meine.length+' aufgestellt</div>';
 h+='<div class="fd-row"><button data-sau="auto">Automatisch aufstellen</button>'+(sl?' <button data-sau="autonsc">Nur Gegenseite automatisch</button>':'')+'</div><p class="fd-n">Automatisch: kurze Waffenreichweite vorn, Artillerie mit Mindestreichweite hinten, Bug zum Gegner.</p>';
 if(!sl){const f=(S.fertig||{})[ich];h+='<div class="fd-row"><button data-sau="fertig">'+(f?'Fertig zurücknehmen':'Fertig melden')+'</button>'+(f?' <span class="fd-n">Du hast fertig gemeldet.</span>':'')+'</div>'}
 else{const Sp=swListe();h+='<div class="fd-n">Fertig: '+(Sp.map(p=>esc(p.name)+' '+((B.fertig||{})[p.benutzer]?'✓':'–')).join(' · ')||'–')+'</div><label class="fd-c"><input type="checkbox" data-saux="spAns"'+(E.spAns?' checked':'')+'> so anzeigen, wie Spieler es sehen</label>'}
 if(E.selTok){const t=S.tok.find(z=>z.k===E.selTok);if(t){const p=S.pos[t.k],d=p?p[2]:(E.dir||seRichtung(S,t.s));
  h+='<div class="fd-h">'+seIcon(t.typ,t.gr)+' '+esc(t.n)+'</div><p class="fd-n">'+esc(seTypN(t.typ))+' · '+SE_GR[t.gr]+' · '+seLen(t)+' Feld'+(seLen(t)>1?'er':'')+' · Blick nach '+SE_RN[d]+(p?' · Bug auf Feld '+(p[0]+1)+'/'+(p[1]+1):' · in Reserve')+'</p>'
   +'<div class="fd-row"><button data-sau="dreh">Drehen (R)</button>'+(p?' <button data-sau="reserve">Zurück in Reserve</button>':'')+' <button data-sau="bogen">Bogen</button></div>'+(p?'':'<p class="fd-n">Feld für den Bug antippen; markiert sind passende Bugfelder in der Startzone.</p>')}}
 const grp=new Map();for(const t of offen){const k=t.art==='nsc'?t.k.split(':').slice(0,2).join(':'):t.art+':'+(t.own||'');if(!grp.has(k))grp.set(k,[]);grp.get(k).push(t)}
 h+='<div class="fd-h">Reserve</div>'+(offen.length?'':'<p class="fd-n">Alle aufgestellt.</p>');
 for(const [k,L] of grp){const sd=B.seiten[L[0].s],tit=L[0].art==='nsc'?(sbSl()?seForceN(k):'Flotte'):L[0].art==='eig'?'Schiffe von '+sbSpName(L[0].own):'Ersatzschiffe';
  h+='<div class="fd-g" style="border-left:4px solid '+seFarbe(sd?sd.c:0)+';padding-left:5px">'+esc(tit)+(sl&&sd?' · '+esc(sd.n):'')+'</div><div class="se-res">'+L.map(t=>'<button class="'+(E.selTok===t.k?'on':'')+'" data-saut="'+esc(t.k)+'" title="'+esc(t.n+' · '+seTypN(t.typ)+' · '+SE_GR[t.gr])+'">'+seIcon(t.typ,t.gr,seFarbe(sd?sd.c:0),16)+'<span>'+esc(t.n)+'</span></button>').join('')+'</div>'}
 if(sl)h+=fdWetterHtml(S.F);el.innerHTML=h}
function seAuTap(E,s,e){const S=seAuSicht(E.bid);if(!S)return;const ich=v1095Ich(),bel=seBelegt(S,null),sp=seSpSeite(S.B),sl=sbSl(),sicht=t=>sl||(t.s===sp&&!t.hid);
 const an=(c,r)=>{const k=bel.get(c+','+r);return k?S.tok.find(t=>t.k===k):null};
 if(s[0]!==e[0]||s[1]!==e[1]){const t=an(s[0],s[1]);if(t&&seAuDarf(S.B,t,ich)&&sicht(t)){const p=S.pos[t.k],[dx,dy]=SE_DIR[p[2]],bug=[p[0]+(e[0]-s[0]),p[1]+(e[1]-s[1]),p[2]];if(sePlatz(E.bid,t.k,bug))E.selTok=t.k}fdNeuZeichnen();seAuSeite();return}
 const t=an(e[0],e[1]);if(t&&sicht(t)){E.selTok=t.k;E.dir=null;fdNeuZeichnen();seAuSeite();return}
 if(E.selTok){const T=S.tok.find(z=>z.k===E.selTok);if(T){const p=S.pos[T.k],d=p?p[2]:(E.dir||seRichtung(S,T.s));if(sePlatz(E.bid,T.k,[e[0],e[1],d])&&!p){const S2=seAuSicht(E.bid),nx=S2.tok.find(z=>!S2.pos[z.k]&&z.s===T.s&&seAuDarf(S2.B,z,ich)&&(sl||!z.hid));E.selTok=nx?nx.k:T.k;E.dir=null}}}
 fdNeuZeichnen();seAuSeite()}
function seRW(s){let mx=0,art=0;for(const n of Object.values((s&&s.waffen)||{})){const w=v1086W(n);if(!w)continue;mx=Math.max(mx,+w.rw||0);if(+w.min>0)art=1}return {mx,art}}
function seAuAuto(bid,nurNsc){const S=seAuSicht(bid),B=S.B,sl=sbSl(),ich=v1095Ich(),sp=seSpSeite(B);let n=0;const ohne=[];
 const seiten=nurNsc?[0,1].filter(i=>i!==sp):[...new Set(S.tok.filter(t=>seAuDarf(B,t,ich)).map(t=>t.s))];
 for(const side of seiten){const T=S.tok.filter(t=>t.s===side&&!S.pos[t.k]&&seAuDarf(B,t,ich)&&(sl||!t.hid)&&(!nurNsc||t.art==='nsc'));if(!T.length)continue;
  const Z=Object.entries(S.F.zo||{}).filter(([k,s])=>s===side).map(([k])=>fdPar(k));if(!Z.length){ohne.push(B.seiten[side].n+' (keine Startzone)');continue}
  const d=seRichtung(S,side),[dx,dy]=SE_DIR[d],mitte=Z.reduce((a,z)=>a+(z[0]*-dy+z[1]*dx),0)/Z.length;
  const W=new Map(T.map(t=>[t.k,seRW(S.bog(t.k))]));T.sort((a,b)=>(W.get(a.k).art-W.get(b.k).art)||(W.get(a.k).mx-W.get(b.k).mx)||(b.gr-a.gr));let rest=0;
  for(const t of T){const S2=seAuSicht(bid),bel=seBelegt(S2,t.k);let best=null,bs=null;for(const [c,r] of Z){const p=[c,r,d];if(seAuFehler(S2,t,p,false,bel))continue;const sc=[-(c*dx+r*dy),Math.abs((c*-dy+r*dx)-mitte)];if(!bs||sc[0]<bs[0]||(sc[0]===bs[0]&&sc[1]<bs[1])){best=p;bs=sc}}
   if(best&&sePlatz(bid,t.k,best))n++;else rest++}if(rest)ohne.push(B.seiten[side].n+' ('+rest+' ohne Platz)')}
 status(n+' Schiffe aufgestellt'+(ohne.length?' · '+ohne.join(', '):'')+'.',!!ohne.length);fdNeuZeichnen();seAuSeite()}
/* Zeiger, Tasten, Knöpfe im Aufstellungsfenster */
{const _d=fdDown;fdDown=function(ev){const E=fdE();if(!E||E.mode!=='sa'||E.tool!=='sa')return _d.apply(this,arguments);const sv=$('fdSvg');sv.setPointerCapture(ev.pointerId);E.ptr.set(ev.pointerId,[ev.clientX,ev.clientY]);
 if(E.ptr.size===2){E.drag=null;E.pinch={d:fdPd(E),vb:E.vb.slice(),m:fdPm(E)};return}if(ev.button===1||ev.button===2){E.drag={pan:true,x:ev.clientX,y:ev.clientY,vb:E.vb.slice()};return}const [c,r]=fdHex(ev);E.drag={c,r,start:[c,r],sa:true}}}
{const _m=fdMove;fdMove=function(ev){const E=fdE();if(!E||E.mode!=='sa'||!E.drag||!E.drag.sa)return _m.apply(this,arguments);if(E.ptr.has(ev.pointerId))E.ptr.set(ev.pointerId,[ev.clientX,ev.clientY]);const [c,r]=fdHex(ev);E.drag.c=c;E.drag.r=r}}
{const _u=fdUp;fdUp=function(ev){const E=fdE();if(!E||E.mode!=='sa')return _u.apply(this,arguments);E.ptr.delete(ev.pointerId);if(E.pinch){if(E.ptr.size<2)E.pinch=null;return}const D=E.drag;E.drag=null;if(!D||D.pan)return;if(D.sa)seAuTap(E,D.start,[D.c,D.r])}}
{const _n=fdNeuZeichnen;fdNeuZeichnen=function(){const E=fdE();if(E&&E.mode==='sa'){cancelAnimationFrame(V1120.raf);V1120.raf=requestAnimationFrame(()=>{const sv=$('fdSvg');if(sv)seAuZeichnen(E,sv)});return}return _n.apply(this,arguments)}}
{const _s=fdSeite;fdSeite=function(){const E=fdE();if(E&&E.mode==='sa'){seAuSeite();return}return _s.apply(this,arguments)}}
function seAuDreh(E){const S=seAuSicht(E.bid),t=E.selTok&&S.tok.find(z=>z.k===E.selTok);if(!t)return;if(S.pos[t.k]){if(!seAuDarf(S.B,t,v1095Ich()))return;seDrehen(E.bid,t.k)}else E.dir=SE_DREH[E.dir||seRichtung(S,t.s)];fdNeuZeichnen();seAuSeite()}
document.addEventListener('keydown',e=>{const E=fdE();if(!E||E.mode!=='sa'||['INPUT','SELECT','TEXTAREA'].includes((document.activeElement||{}).tagName))return;if(e.key==='r'||e.key==='R'){e.preventDefault();seAuDreh(E)}});
document.addEventListener('click',e=>{const ov=$('fdEd');if(!ov||!ov.contains(e.target))return;const E=fdE();if(!E||E.mode!=='sa')return;const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.fdt){E.tool=d.fdt;return}if(d.saut){E.selTok=E.selTok===d.saut?null:d.saut;E.dir=null;fdNeuZeichnen();seAuSeite();return}if(!d.sau)return;e.stopPropagation();const S=seAuSicht(E.bid);
 if(d.sau==='namen'){E.namen=E.namen?0:1;fdNeuZeichnen();return}if(d.sau==='auto')return seAuAuto(E.bid,false);if(d.sau==='autonsc')return seAuAuto(E.bid,true);if(d.sau==='dreh')return seAuDreh(E);
 if(d.sau==='reserve'&&E.selTok){sePlatz(E.bid,E.selTok,null);fdNeuZeichnen();seAuSeite();return}
 if(d.sau==='bogen'&&E.selTok){const s=S.bog(E.selTok);if(s)seBogenZeigen(s);return}
 if(d.sau==='fertig'){const m=seMein(E.bid);m.fertig=m.fertig?0:1;seAuSchreiben(E.bid);seAuSeite()}},true);
document.addEventListener('change',e=>{const ov=$('fdEd');if(!ov||!ov.contains(e.target))return;const E=fdE();if(!E||E.mode!=='sa')return;const t=e.target;if(t.dataset.saux){E[t.dataset.saux]=t.checked?1:0;fdNeuZeichnen()}});
{const _l=seSpLaden;seSpLaden=async function(){const neu=await _l.apply(this,arguments);try{const E=fdE();if(neu&&E&&E.mode==='sa'){fdNeuZeichnen();const a=document.activeElement;if(!(a&&$('fdSide')&&$('fdSide').contains(a)&&['INPUT','SELECT'].includes(a.tagName)))seAuSeite()}}catch(e){}return neu}}
/* ---------------- Steuerung in den Karten */
{const _f=seSlForm;seSlForm=function(B){let h=_f.apply(this,arguments);if(!B)return h;const T=seTeiln(B),P=B.pos||{};let knopf='';
 if(B.status==='vorbereitung')knopf='<button data-sau="start" data-id="'+B.id+'">Aufstellung starten</button>';
 else if(B.status==='aufstellung'){const Sp=swListe();knopf='<button data-sau="offen" data-id="'+B.id+'">Aufstellung öffnen</button> <button class="minor" data-sau="zurueck" data-id="'+B.id+'">Zurück zur Vorbereitung</button> <button disabled title="Folgt mit Etappe 4">Gefecht starten</button>'
  +' <span class="sum-note">Aufgestellt: '+B.seiten.map((s,i)=>esc(s.n)+' '+T.filter(t=>t.s===i&&P[t.k]).length+'/'+T.filter(t=>t.s===i).length).join(' · ')+' · fertig: '+(Sp.filter(p=>(B.fertig||{})[p.benutzer]).map(p=>esc(p.name)).join(', ')||'–')+'</span>'}
 return h.replace('<button disabled title="Folgt mit Etappe 3">Aufstellung starten</button>',knopf).replace('Aufstellung folgt mit Etappe 3, Autoschlacht als eigener Schritt.',B.status==='aufstellung'?'':'Die Gefechtsrunden folgen mit Etappe 4.')}}
{const _k=seSpKarte;seSpKarte=function(P,ich,eigene,vorschau){let h=_k.apply(this,arguments);if(P.status!=='aufstellung')return h;const A=P.au||{tok:[],pos:{}},m=V1130.mein[P.id],pos=Object.assign({},A.pos||{},m?m.pos:{});
 const meine=(A.tok||[]).filter(t=>t.own===ich||t.fu===ich),auf=meine.filter(t=>pos[t.k]).length;
 const blk='<div class="v7sub">Aufstellung</div><div class="sb-row"><button data-sau="offen" data-id="'+P.id+'"'+(vorschau?' disabled':'')+'>Aufstellung öffnen</button> <span class="sum-note">Deine Schiffe: '+auf+' von '+meine.length+' aufgestellt'+(((A.fertig||{})[ich]||(m&&m.fertig))?' · fertig gemeldet':'')+'</span></div>';
 return h.replace(/<\/div>$/,blk+'</div>')}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button[data-sau][data-id]');if(!b||($('fdEd')&&$('fdEd').contains(b)))return;e.preventDefault();e.stopPropagation();const d=b.dataset,B=seB(d.id);if(!B)return;
 if(d.sau==='offen')return seAuOffen(d.id);if(!sbSl())return;
 if(d.sau==='start'){if(!B.feld||!Object.keys(B.feld.zo||{}).length){status('Erst im Editor Startzonen anmalen.',true);return}if(!seTeiln(B).length){status('Keine Schiffe im Gefecht.',true);return}
  B.pos=B.pos||{};const ids=new Set(seTeiln(B).map(t=>t.k));for(const k of Object.keys(B.pos))if(!ids.has(k))delete B.pos[k];B.fertig={};B.status='aufstellung';B.feld.frei=1;v7Dirty++;sePubPlan();seRender();seMapDraw();
  status('Aufstellung gestartet: '+ids.size+' Schiffe. Spieler sehen jetzt das Schlachtfeld und stellen in den Startzonen ihrer Seite auf.');return}
 if(d.sau==='zurueck'){B.status='vorbereitung';v7Dirty++;sePubPlan();seRender();status('Zurück in der Vorbereitung; Positionen bleiben gespeichert.')}},true);
{const css=document.createElement('style');css.textContent='.se-res{display:flex;flex-wrap:wrap;gap:4px;margin:3px 0 6px}.se-res button{background:#fbf4df!important;color:#2b1e16!important;border:1px solid #c5b081!important;padding:3px 5px!important;display:flex;flex-direction:column;align-items:center;max-width:120px;font-size:10px!important;line-height:1.15}.se-res button.on{outline:3px solid #d6a72c}.se-res span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:110px}';document.head.appendChild(css)}
