
/* ===== V11.33 · Schiffskampf Etappe 6: Zeichnungen, Symbole, Ping und Angriffsanimationen =====
   Zeichnungen wie im Truppenkampf (V11.24): Freihand, Pfeil, Linie, Kreis, Feldfläche, Text, Symbole (taktisch + Schiff), Zahlen, Ping, Radierer.
   Spielerzeichnungen sieht die eigene Seite und die Spielleitung; SL-Zeichnungen wahlweise nur SL, Spielerseite oder alle. Die App der SL speichert (B.lauf.zg).
   Animationen je Waffengattung und Sonderwirkungen; die App der SL legt Ereignisse an (B.lauf.an), gemeinsamer Schalter mit dem Truppenkampf. */
const V1133={seq:0,seen:new Set()};
function seRSee(k){return ((seR()||{})[k])||{}}
/* Schiffssymbole zu den taktischen Symbolen (nur im Schiffskampf) */
{const _z=zgR;zgR=function(){const r=_z.apply(this,arguments);if(!seQ())return r;const x=seRSee('zeichen');if(!x.icons)return r;return Object.assign({},r,{icons:(r.icons||[]).concat(x.icons)})}}
function skZgFarbe(B){const sp=seSpSeite(B);return seFarbe(((B.seiten||[])[sp]||{}).c)}
/* ---------------- verbindlich in der App der SL */
function skZgBereinigen(d,wer,B){const R=zgR(),M=R.max||{},T=['frei','pfeil','linie','kreis','flaeche','text','icon'];if(!d||!T.includes(d.t))return null;
 const num=x=>Math.round((+x||0)*10)/10;const o={id:String(d.id||'').slice(0,40)||zgId(),t:d.t,von:wer,c:/^#[0-9a-f]{6}$/i.test(d.c||'')?d.c:'#2b1e16',w:[1,2,3].includes(+d.w)?+d.w:2,t0:Date.now()};
 if(d.t!=='flaeche'){o.pts=(d.pts||[]).slice(0,M.punkte||240).map(p=>[num(p[0]),num(p[1])]);if(!o.pts.length)return null;if(['pfeil','linie','kreis'].includes(d.t)&&o.pts.length<2)return null}
 else{o.hx=(d.hx||[]).slice(0,M.felder||80).map(p=>[+p[0]|0,+p[1]|0]);if(!o.hx.length)return null}
 if(d.t==='text'){o.txt=String(d.txt||'').slice(0,M.text||60).trim();if(!o.txt)return null}
 if(d.t==='icon'){const ok=(R.icons||[]).some(i=>i.k===d.ic)||/^n[1-9]$/.test(d.ic||'');if(!ok)return null;o.ic=d.ic}
 if(d.dauer==='r')o.r=B.lauf.r;o.sicht=wer==='SL'?(['sl','sp','alle'].includes(d.sicht)?d.sicht:'sl'):'sp';if(wer!=='SL')o.s=seSpSeite(B);return o}
function skZgTun(B,c,wer){const L=B.lauf;if(wer!=='SL'&&!swListe().some(p=>p.benutzer===wer))return 'Unbekannt';const M=zgR().max||{};L.zg=L.zg||[];
 if(c.a==='ping'){const p=c.p;if(!p||!fdIn(fdF(B),p[0],p[1]))return 'Feld außerhalb';L.ping=(L.ping||[]).filter(x=>Date.now()-x.t<15000);L.ping.push({id:String(c.id||zgId()).slice(0,40),p:[p[0]|0,p[1]|0],von:wer,sicht:wer==='SL'?(['sl','sp','alle'].includes(c.sicht)?c.sicht:'sl'):'sp',t:Date.now()});return ''}
 if(c.op==='neu'){const o=skZgBereinigen(c.d,wer,B);if(!o)return 'Zeichnung unvollständig';if(L.zg.some(z=>z.id===o.id))return '';if(wer!=='SL'&&L.zg.filter(z=>z.von===wer).length>=(M.proSpieler||80))return 'Zu viele Zeichnungen – bitte eigene löschen';if(L.zg.length>=(M.gesamt||400))L.zg.shift();L.zg.push(o);return ''}
 if(c.op==='weg'){const i=L.zg.findIndex(z=>z.id===c.id);if(i<0)return '';if(wer!=='SL'&&L.zg[i].von!==wer)return 'Nur eigene Zeichnungen löschen';L.zg.splice(i,1);return ''}
 if(c.op==='alleWeg'){L.zg=L.zg.filter(z=>wer==='SL'&&c.alle?false:z.von!==wer);return ''}return 'Unbekannte Zeichenaktion'}
{const _t=seTun;seTun=function(B,c,wer){if(c&&(c.a==='zg'||c.a==='ping')){if(!B.lauf||B.status!=='laeuft')return 'Kein laufendes Gefecht.';return seMit(()=>skZgTun(B,c,wer))}return _t.apply(this,arguments)}}
{const _r=seKRundenEnde;seKRundenEnde=function(B){const L=B.lauf,r=L.r;const x=_r.apply(this,arguments);if(L.zg)L.zg=L.zg.filter(z=>z.r==null||z.r>r);return x}}
/* Spieler: Zeichnen ist jederzeit erlaubt (nicht an den Zug gebunden) */
{const _c=seKCmd;seKCmd=async function(bid,c){if(c&&(c.a==='zg'||c.a==='ping')&&!sbSl()){const ich=v1095Ich();V1131.seq++;const cmd=Object.assign({n:Date.now()*10+(V1131.seq%10)},c);
  try{await v1097Mod(V1115_T,'schlachten/'+ich+'.json',sbTok(),o=>{o=o&&o.b?o:{v:1,b:{}};o.se=o.se||{};const e=o.se[bid]=Object.assign({},o.se[bid]||{});e.cmd=(e.cmd||[]).concat([cmd]).slice(-40);o.t=Date.now();return o},'Schiffskampf · '+v1095Wer())}catch(e){status('Zeichnung nicht gesendet: '+(e.message||e),true)}return}
 if(c&&(c.a==='zg'||c.a==='ping')&&sbSl()){const B=seB(bid);const f=seTun(B,c,'SL');if(f)status(f,true);else{v7Dirty++;sePubPlan()}seKNeu();return}return _c.apply(this,arguments)}}
/* ---------------- Liste, Zeichnen, Ping */
function skZgListe(A,E){let L=((A.L||{}).zg)||[];if(A.sl&&E&&E.spAns)L=L.filter(z=>z.von!=='SL'||z.sicht!=='sl');const bid=A.B.id,P=V1124.pend[bid]||[],ids=new Set(L.map(z=>z.id));V1124.pend[bid]=P.filter(z=>!ids.has(z.id)&&Date.now()-z.t0<60000);
 const weg=V1124.weg||new Set();return L.concat(V1124.pend[bid]).filter(z=>!weg.has(z.id))}
function skPingSvg(A,E){const now=Date.now(),ms=zgR().pingMs||3500,P0=((A.L||{}).ping||[]).concat(V1124.lokalPing),gs=new Set(),P=P0.filter(p=>!gs.has(p.id)&&gs.add(p.id));let x='';
 for(const p of P){if(A.sl&&E.spAns&&p.von==='SL'&&p.sicht==='sl')continue;const seen=V1124.pingSeen[p.id]||(V1124.pingSeen[p.id]=now);if(now-seen>ms)continue;const [cx,cy]=fdC(p.p[0],p.p[1]);
  x+='<g pointer-events="none"><circle cx="'+cx.toFixed(1)+'" cy="'+cy.toFixed(1)+'" r="6" fill="none" stroke="#c0201a" stroke-width="3"><animate attributeName="r" values="6;30;6" dur="1.2s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;.2;1" dur="1.2s" repeatCount="indefinite"/></circle><circle cx="'+cx.toFixed(1)+'" cy="'+cy.toFixed(1)+'" r="4" fill="#c0201a"/><text x="'+cx.toFixed(1)+'" y="'+(cy-14).toFixed(1)+'" font-size="9" text-anchor="middle" font-weight="700" fill="#c0201a" stroke="#fffaf0" stroke-width="2.5" paint-order="stroke" font-family="Inter,sans-serif">'+esc(p.von==='SL'?'SL':sbSpName(p.von))+'</text></g>'}
 V1124.lokalPing=V1124.lokalPing.filter(p=>now-(V1124.pingSeen[p.id]||now)<ms);if(x)setTimeout(()=>{try{const E2=fdE();if(E2&&E2.mode==='sk')fdNeuZeichnen()}catch(e){}},ms+100);return x}
{const _z=fdZeichneIn;fdZeichneIn=function(sv,F,opt,vb){const E=fdE();if(E&&E.mode==='sk'&&opt){const A=seKAns(E.bid,E.spAns);if(A){const L=skZgListe(A,E);const vor='<defs><filter id="zgHl"><feDropShadow dx="0" dy="0" stdDeviation="2" flood-color="#d6a72c"/></filter></defs><g class="zg-ebene">'+zgSvg(L,E.zgSel)+'</g>';
  const nach=(E.zgLauf?'<g opacity=".7">'+zgSvg([E.zgLauf])+'</g>':'')+skPingSvg(A,E);opt=Object.assign({},opt,{extra:vor+(opt.extra||'')+nach})}}return _z.call(this,sv,F,opt,vb)}}
/* ---------------- Bedienung */
function skZgSenden(bid,c){const sl=sbSl();if(c.a==='zg'&&c.op==='neu'&&!sl)(V1124.pend[bid]=V1124.pend[bid]||[]).push(Object.assign({von:v1095Ich(),sicht:'sp'},c.d));
 if(c.a==='zg'&&c.op==='weg'){V1124.weg=V1124.weg||new Set();V1124.weg.add(c.id)}if(c.a==='ping')V1124.lokalPing.push({id:c.id,p:c.p,von:sl?'SL':v1095Ich(),sicht:c.sicht,t:Date.now()});seKCmd(bid,c);fdNeuZeichnen()}
function skZgNeu(E,d){const B=seB(E.bid),o=V1124.opt;const D=Object.assign({id:zgId(),c:o.c||skZgFarbe(B),w:o.w,dauer:o.dauer,sicht:o.sicht,t0:Date.now()},d);skZgSenden(E.bid,{a:'zg',op:'neu',d:D})}
function skZgTreffer(L,x,y){let best=null,bd=14;const dSeg=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy||1;let t=((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l;t=Math.max(0,Math.min(1,t));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)};const P=[x,y];
 for(const z of L){let d=1e9;if(z.t==='flaeche'){const h=fdPix(x,y);if(z.hx.some(q=>q[0]===h[0]&&q[1]===h[1]))d=0}else if(z.t==='kreis'){const r=Math.hypot(z.pts[1][0]-z.pts[0][0],z.pts[1][1]-z.pts[0][1]);d=Math.abs(Math.hypot(x-z.pts[0][0],y-z.pts[0][1])-r)}
  else if(z.t==='text'||z.t==='icon')d=Math.hypot(x-z.pts[0][0],y-z.pts[0][1])-(z.t==='text'?6:4);else for(let i=1;i<z.pts.length;i++)d=Math.min(d,dSeg(P,z.pts[i-1],z.pts[i]));if(z.pts&&z.pts.length===1&&z.t==='frei')d=Math.hypot(x-z.pts[0][0],y-z.pts[0][1]);if(d<bd){bd=d;best=z}}return best}
function skZgDarf(A,z){return A.sl||z.von===v1095Ich()}
{const _d=fdDown;fdDown=function(ev){const E=fdE();if(!E||E.mode!=='sk'||E.tool!=='zg')return _d.apply(this,arguments);const sv=$('fdSvg');sv.setPointerCapture(ev.pointerId);E.ptr.set(ev.pointerId,[ev.clientX,ev.clientY]);
 if(E.ptr.size===2){E.zgLauf=null;E.zgDrag=null;E.pinch={d:fdPd(E),vb:E.vb.slice(),m:fdPm(E)};return}if(ev.button===1||ev.button===2){E.drag={pan:true,x:ev.clientX,y:ev.clientY,vb:E.vb.slice()};return}
 const [x,y]=fdPunkt(ev),o=V1124.opt,h=fdHex(ev),c=o.c||skZgFarbe(seB(E.bid));E.zgDrag={x0:x,y0:y,h0:h};
 if(o.t==='frei')E.zgLauf={t:'frei',pts:[[x,y]],c,w:o.w};else if(['pfeil','linie','kreis'].includes(o.t))E.zgLauf={t:o.t,pts:[[x,y],[x,y]],c,w:o.w};else if(o.t==='flaeche')E.zgLauf={t:'flaeche',hx:[h],c,w:o.w};else E.zgLauf=null;fdNeuZeichnen()}}
{const _m=fdMove;fdMove=function(ev){const E=fdE();if(!E||E.mode!=='sk'||E.tool!=='zg')return _m.apply(this,arguments);if(E.ptr.has(ev.pointerId))E.ptr.set(ev.pointerId,[ev.clientX,ev.clientY]);if(E.pinch||E.drag&&E.drag.pan)return _m.apply(this,arguments);
 const Z=E.zgLauf;if(!Z||!E.zgDrag)return;const [x,y]=fdPunkt(ev);if(Z.t==='frei'){const l=Z.pts[Z.pts.length-1];if(Math.hypot(x-l[0],y-l[1])>=3&&Z.pts.length<((zgR().max||{}).punkte||240))Z.pts.push([Math.round(x*10)/10,Math.round(y*10)/10])}
 else if(Z.t==='flaeche'){const h=fdHex(ev);if(fdIn(seKAns(E.bid,E.spAns).F,h[0],h[1])&&!Z.hx.some(q=>q[0]===h[0]&&q[1]===h[1]))Z.hx.push(h)}else Z.pts[1]=[Math.round(x*10)/10,Math.round(y*10)/10];fdNeuZeichnen()}}
{const _u=fdUp;fdUp=function(ev){const E=fdE();if(!E||E.mode!=='sk'||E.tool!=='zg')return _u.apply(this,arguments);E.ptr.delete(ev.pointerId);if(E.pinch){if(E.ptr.size<2)E.pinch=null;return}if(E.drag&&E.drag.pan){E.drag=null;return}
 const D=E.zgDrag,Z=E.zgLauf,o=V1124.opt;E.zgDrag=null;E.zgLauf=null;if(!D){fdNeuZeichnen();return}const [x,y]=fdPunkt(ev),h=fdHex(ev),A=seKAns(E.bid,E.spAns);
 if(o.t==='radier'){const z=skZgTreffer(skZgListe(A,E),x,y);if(z){if(skZgDarf(A,z))skZgSenden(E.bid,{a:'zg',op:'weg',id:z.id});else status('Nur eigene Zeichnungen löschen.',true)}fdNeuZeichnen();return}
 if(o.t==='ping'){skZgSenden(E.bid,{a:'ping',id:zgId(),p:h,sicht:o.sicht});return}
 if(o.t==='text'){const t=String(o.txt||'').trim();if(!t){status('Erst den Text im Feld rechts eingeben.',true);return}skZgNeu(E,{t:'text',pts:[[x,y]],txt:t});return}
 if(o.t==='icon'){const [cx,cy]=fdC(h[0],h[1]);skZgNeu(E,{t:'icon',pts:[[cx,cy]],ic:o.ic});return}
 if(!Z){fdNeuZeichnen();return}if(['pfeil','linie','kreis'].includes(Z.t)&&Math.hypot(Z.pts[1][0]-Z.pts[0][0],Z.pts[1][1]-Z.pts[0][1])<6){fdNeuZeichnen();return}if(Z.t==='frei'&&Z.pts.length<2){fdNeuZeichnen();return}
 skZgNeu(E,Z.t==='flaeche'?{t:'flaeche',hx:Z.hx}:{t:Z.t,pts:Z.pts})}}
function skZgSeiteHtml(A,E){const o=V1124.opt,R=zgR(),sf=skZgFarbe(A.B),ich=A.sl?'SL':v1095Ich();const W=[['frei','Freihand'],['pfeil','Pfeil'],['linie','Linie'],['kreis','Kreis'],['flaeche','Fläche'],['text','Text'],['icon','Symbol'],['ping','Ping'],['radier','Radierer']];
 const eig=skZgListe(A,E).filter(z=>z.von===ich).length;let h='<div class="zg-box"><div class="fd-h">Zeichnen</div><div class="zg-wz">'+W.map(([k,n])=>'<button data-skz="t" data-v="'+k+'" class="'+(o.t===k?'on':'')+'">'+n+'</button>').join('')+'</div>';
 h+='<div class="zg-farben"><button data-skz="c" data-v="" class="'+(!o.c?'on':'')+'" title="Seitenfarbe" style="background:'+sf+'"></button>'+(R.farben||[]).map(f=>'<button data-skz="c" data-v="'+f[1]+'" class="'+(o.c===f[1]?'on':'')+'" title="'+esc(f[0])+'" style="background:'+f[1]+'"></button>').join('')+'</div>';
 h+='<div class="fd-row kw-klein">Stärke '+[1,2,3].map(w=>'<button data-skz="w" data-v="'+w+'" class="'+(o.w===w?'on':'')+'">'+['dünn','mittel','dick'][w-1]+'</button>').join('')+' · <label><input type="checkbox" data-zgx="dauer"'+(o.dauer==='r'?' checked':'')+'> nur diese Runde</label></div>';
 h+=A.sl?'<div class="fd-row kw-klein">Sichtbar für '+[['sl','nur SL'],['sp','Spielerseite'],['alle','alle']].map(([k,n])=>'<button data-skz="sicht" data-v="'+k+'" class="'+(o.sicht===k?'on':'')+'">'+n+'</button>').join('')+'</div>':'<div class="fd-n">Sichtbar für deine Seite und die Spielleitung.</div>';
 if(o.t==='text')h+='<div class="fd-row"><input data-zgx="txt" maxlength="'+((R.max||{}).text||60)+'" value="'+esc(o.txt||'')+'" placeholder="Text, dann auf die Karte tippen" style="width:100%"></div>';
 if(o.t==='icon')h+='<div class="zg-icons">'+(R.icons||[]).map(i=>'<button data-skz="ic" data-v="'+i.k+'" class="'+(o.ic===i.k?'on':'')+'" title="'+esc(i.n)+'"><svg viewBox="0 0 24 24" width="22" height="22" style="color:'+(o.c||sf)+'">'+i.svg+'</svg></button>').join('')+[1,2,3,4,5,6,7,8,9].map(n=>'<button data-skz="ic" data-v="n'+n+'" class="'+(o.ic==='n'+n?'on':'')+'"><b>'+n+'</b></button>').join('')+'</div>';
 h+='<div class="fd-n">'+({frei:'Ziehen zum Zeichnen.',pfeil:'Vom Start zum Ziel ziehen.',linie:'Vom Start zum Ende ziehen.',kreis:'Von der Mitte nach außen ziehen.',flaeche:'Über die Felder ziehen.',text:'Text eingeben, dann auf die Stelle tippen.',icon:'Symbol wählen, dann auf ein Feld tippen.',ping:'Auf ein Feld tippen – kurzes Signal für '+(A.sl?'die gewählte Sichtbarkeit':'deine Seite')+'.',radier:'Auf eine Zeichnung tippen. '+(A.sl?'Du kannst alle löschen.':'Nur eigene.')})[o.t]+' Zwei Finger verschieben und zoomen. Zum Steuern der Schiffe „Wählen“.</div>';
 h+='<div class="fd-row kw-klein"><button data-skz="undo"'+(eig?'':' disabled')+'>Letzte eigene zurück</button><button data-skz="alleEig"'+(eig?'':' disabled')+'>Alle eigenen löschen ('+eig+')</button>'+(A.sl?'<button data-skz="alle">Alle löschen</button>':'')+'</div></div>';return h}
{const _s=seKSeite;seKSeite=function(){_s.apply(this,arguments);const E=fdE(),el=$('fdSide');if(!E||!el||E.mode!=='sk')return;const b=document.querySelector('#fdEd [data-an]');if(b)b.classList.toggle('on',!!V1126.an);
 document.querySelectorAll('#fdEd .fd-top [data-fdt]').forEach(x=>x.classList.toggle('on',x.dataset.fdt===E.tool));if(E.tool!=='zg')return;const A=seKAns(E.bid,E.spAns);if(A)el.insertAdjacentHTML('afterbegin',skZgSeiteHtml(A,E))}}
document.addEventListener('click',e=>{const ov=$('fdEd');if(!ov||!ov.contains(e.target))return;const E=fdE();if(!E||E.mode!=='sk')return;const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.fdt){setTimeout(()=>seKSeite(),0);return}if(!d.skz)return;e.stopPropagation();const o=V1124.opt,A=seKAns(E.bid,E.spAns),ich=A.sl?'SL':v1095Ich();
 if(d.skz==='t')o.t=d.v;else if(d.skz==='c')o.c=d.v;else if(d.skz==='w')o.w=+d.v;else if(d.skz==='sicht')o.sicht=d.v;else if(d.skz==='ic')o.ic=d.v;
 else if(d.skz==='undo'){const L=skZgListe(A,E).filter(z=>z.von===ich);const z=L[L.length-1];if(z)skZgSenden(E.bid,{a:'zg',op:'weg',id:z.id})}
 else if(d.skz==='alleEig'){V1124.weg=V1124.weg||new Set();for(const z of skZgListe(A,E))if(z.von===ich)V1124.weg.add(z.id);skZgSenden(E.bid,{a:'zg',op:'alleWeg'})}
 else if(d.skz==='alle'){if(!A.sl)return;V1124.weg=V1124.weg||new Set();for(const z of skZgListe(A,E))V1124.weg.add(z.id);skZgSenden(E.bid,{a:'zg',op:'alleWeg',alle:1})}
 seKNeu()},true);
/* Veröffentlichung: Zeichnungen und Ping für die Spielerseite */
{const _p=sePubB;sePubB=function(B){const o=_p.apply(this,arguments);if(B.status!=='laeuft'||!B.lauf||!o.lauf)return o;const L=B.lauf;
 o.lauf.zg=(L.zg||[]).filter(z=>z.von!=='SL'||z.sicht!=='sl');o.lauf.ping=(L.ping||[]).filter(x=>Date.now()-x.t<12000&&(x.von!=='SL'||x.sicht!=='sl'));return o}}
/* Merker gelöschter eigener Zeichnungen bereinigen, sobald die Veröffentlichung sie nicht mehr enthält */
{const _l=seSpLaden;seSpLaden=async function(){const r=await _l.apply(this,arguments);try{if(V1124.weg){const E=fdE(),P=E&&E.mode==='sk'?seB(E.bid):null;if(P&&P.lauf){const ids=new Set((P.lauf.zg||[]).map(z=>z.id));for(const id of [...V1124.weg])if(!ids.has(id))V1124.weg.delete(id)}}}catch(e){}return r}}
/* Werkzeugknöpfe in der Kopfzeile: Zeichnen und Animationen */
{const _o=seKOffen;seKOffen=function(bid){const A0=seKAns(bid);if(A0)for(const e of ((A0.L||{}).an||[]))V1133.seen.add(e.id);_o.apply(this,arguments);const E=fdE();if(E)E.anSeed=bid;const h=document.querySelector('#fdEd [data-fdt="hand"]');
 if(h)h.insertAdjacentHTML('afterend','<button data-fdt="zg" title="Zeichnen, Symbole, Ping">✎ Zeichnen</button><button data-an="1" class="'+(V1126.an?'on':'')+'" title="Angriffsanimationen an/aus (je Gerät, gemeinsam mit dem Truppenkampf)">Anim.</button>');seKSeite()}}

/* ================= Angriffsanimationen: Ereignisse (App der SL) ================= */
function seAnZelle(B,k){if(seKIstGeb(k))return seKGebZelle(k);const Z=seKZellenK(B,k);return Z.length?Z[Math.floor(Z.length/2)]:null}
function seAnNeu(B,e){const L=B.lauf;if(!L)return;L.anSeq=(L.anSeq||0)+1;L.an=(L.an||[]).filter(x=>Date.now()-x.t<60000).slice(-40);L.an.push(Object.assign({id:B.id+'-s'+L.anSeq,t:Date.now()},e))}
{const _w=seKAngWurf;seKAngWurf=function(B,a){const r=_w.apply(this,arguments);try{const w=a.wn?v1086W(a.wn):null;seAnNeu(B,{art:'atk',a:a.von,z:a.z,pa:seAnZelle(B,a.von),pz:seAnZelle(B,a.z),kl:a.art==='w'?(w?w.k:'Ballistik'):a.art,n:a.art==='w'?Math.min(3,seKAnz(w)):1,hit:a.hit?1:0,krit:a.krit?1:0})}catch(e){}return r}}
{const _r=seKReak;seKReak=function(B,c,wer){const G=B.lauf.ang,F=G&&G.frage,a=F&&G.q[F.i];const r=_r.apply(this,arguments);try{if(!r&&F&&a){const k=c.k?seKKlar(B,c.k):'';
  if(F.art==='abf'&&k){const w=a.wn?v1086W(a.wn):null;seAnNeu(B,{art:'abf',a:a.von,z:a.z,i:k,pa:seAnZelle(B,a.von),pz:seAnZelle(B,a.z),pi:seAnZelle(B,k),kl:w?w.k:'Wurf',ok:a.abg?1:0})}
  if(F.art==='spiegel'&&k)seAnNeu(B,{art:'spiegel',z:a.z,pz:seAnZelle(B,a.z),ok:a.hit?0:1});if(F.art==='reaktiv'&&k)seAnNeu(B,{art:'reaktiv',z:a.z,pz:seAnZelle(B,a.z)})}}catch(e){}return r}}
{const _s=seKSchaden;seKSchaden=function(B,k,sys,n,q,o){const st=B.lauf.s[k];const bs0=st?(st.bs.R+st.bs.S+st.bs.C):0,pz=seAnZelle(B,k),Z=seKZellenK(B,k);const r=_s.apply(this,arguments);try{if(st&&r){const bs1=st.bs.R+st.bs.S+st.bs.C;
  seAnNeu(B,{art:'treffer',z:k,pz,n:Math.round(+n||0),bs:bs1>bs0?1:0});if(st.weg&&!st.selbst)seAnNeu(B,{art:'wrack',z:k,pz,Z});if(st.erob&&o&&o.enter!=null)seAnNeu(B,{art:'erob',z:k,pz})}}catch(e){}return r}}
{const _e=seKEnterAus;seKEnterAus=function(B,a,G){try{seAnNeu(B,{art:a.art==='haken'?'haken':'enter',a:a.von,z:a.z,pa:seAnZelle(B,a.von),pz:seAnZelle(B,a.z)})}catch(e){}return _e.apply(this,arguments)}}
{const _m=seKMinenPruef;seKMinenPruef=function(B,k,alt){const vor=(B.lauf.minen||[]).slice();const n=_m.apply(this,arguments);try{if(n){const nach=new Set(B.lauf.minen||[]);for(const m of vor)if(!nach.has(m))seAnNeu(B,{art:'mine',z:k,pz:[m.c,m.r],c:m.c,r:m.r})}}catch(e){}return n}}
{const _g=seKGebSchaden;seKGebSchaden=function(B,key,n,q){const r=_g.apply(this,arguments);try{const g=seKGebSt(B,key);seAnNeu(B,{art:'bau',zf:key,pz:seKGebZelle(key),einsturz:g&&g.weg?1:0,n:Math.round(+n||0)})}catch(e){}return r}}
{const _f=seKFlaeche;seKFlaeche=function(B,a){try{if(seKTeile(v1086W(a.wn)).some(x=>/^(Fläche|Springt)/.test(x)))seAnNeu(B,{art:'flaeche',z:a.z,pz:seAnZelle(B,a.z),rad:/^Springt/m.test(seKTeile(v1086W(a.wn)).join('\n'))?2:1})}catch(e){}return _f.apply(this,arguments)}}
{const _a=seKAkt;seKAkt=function(B,c,wer){const k=c.k,pa=seAnZelle(B,k),typ=(seBogen(B,k)||{}).typ,Z=seKZellenK(B,k);let kegel=null;if(c.a==='modul'&&c.n==='Sturmspule'){try{kegel=[...seKKegel(seKAns(B.id),k,'B',3,0).keys()].map(x=>x.split(',').map(Number))}catch(e){}}
 const r=_a.apply(this,arguments);try{if(!r){if(c.a==='man'&&typ==='sturmschiff')seAnNeu(B,{art:'sturm',a:k,pa,rad:2});if(kegel)seAnNeu(B,{art:'kegel',a:k,pa,felder:kegel.slice(0,40)});
  if((c.a==='man'&&typ==='brander')||(c.a==='modul'&&c.n==='Zündkammer'))seAnNeu(B,{art:'explo',a:k,pa,Z});if(c.a==='mine'||(c.a==='man'&&typ==='minenleger'))seAnNeu(B,{art:'legen',a:k,pa,s:(seKTokB(B,k)||{}).s})}}catch(e){}return r}}
/* Veröffentlichung: nur Ereignisse, deren Schiffe die Spielerseite sieht; gelegte Minen nur für die eigene Seite */
{const _p=sePubB;sePubB=function(B){const o=_p.apply(this,arguments);if(B.status!=='laeuft'||!B.lauf||!o.lauf)return o;const sp=seSpSeite(B),gk=k=>'g'+seHash(k),own=new Set(seTeiln(B).filter(t=>t.s===sp&&!t.hid).map(t=>t.k));
 const sicht=k=>!k||seKIstGeb(k)||own.has(k)||!!o.lauf.s[gk(k)];const pk=k=>!k||seKIstGeb(k)||own.has(k)?k:gk(k);
 o.lauf.an=(B.lauf.an||[]).filter(e=>Date.now()-e.t<30000&&sicht(e.a)&&sicht(e.z)&&(!e.i||sicht(e.i))&&(e.art!=='legen'||e.s===sp)).map(e=>Object.assign({},e,{a:pk(e.a),z:pk(e.z),i:e.i?pk(e.i):undefined}));return o}}

/* ================= Angriffsanimationen: Abspielen ================= */
function seAnP(c){return c?fdC(c[0],c[1]):null}
function seAnFlug(g,a,b,o){const n=o.n||1;let fertig=0;for(let i=0;i<n;i++){const j=o.streu||6,jx=(Math.random()-.5)*j,jy=(Math.random()-.5)*j,A=[a[0]+jx*.3,a[1]+jy*.3],Z=[b[0]+jx,b[1]+jy],d=Math.hypot(Z[0]-A[0],Z[1]-A[1]),h=d*(o.b||0),stop=o.stop||1;let el,seil=null;
  if(o.f==='bolzen')el=anEl(g,'path',{d:'M-7 0 L5 0 M5 0 L1 -2 M5 0 L1 2',stroke:o.c,'stroke-width':1.8,fill:'none','stroke-linecap':'round'});
  else if(o.f==='harpune'){el=anEl(g,'path',{d:'M-8 0 L6 0 M6 0 L2 -3 M6 0 L2 3 M-2 0 L-5 -3 M-2 0 L-5 3',stroke:o.c,'stroke-width':1.8,fill:'none','stroke-linecap':'round'});seil=anEl(g,'path',{d:'',stroke:'#7a5a33','stroke-width':1.2,fill:'none','stroke-dasharray':'3 2'})}
  else if(o.f==='kette'){el=anEl(g,'g',{});anEl(el,'circle',{cx:-5,cy:0,r:3,fill:o.c});anEl(el,'circle',{cx:5,cy:0,r:3,fill:o.c});anEl(el,'path',{d:'M-5 0 L5 0',stroke:o.c,'stroke-width':1.4,'stroke-dasharray':'2 1.5'})}
  else if(o.f==='flasche'){el=anEl(g,'g',{});anEl(el,'path',{d:'M-3 -1 L-3 4 L3 4 L3 -1 L1 -3 L1 -5 L-1 -5 L-1 -3 Z',fill:o.c,stroke:'#1a1208','stroke-width':.8})}
  else el=anEl(g,'circle',{r:o.r||4,fill:o.c,stroke:o.f==='stein'?'#1a1208':'#fffaf0','stroke-width':o.f==='stein'?1:1.2});
  setTimeout(()=>anLauf(o.ms||600,t=>{const tt=t*stop,x=A[0]+(Z[0]-A[0])*tt,y=A[1]+(Z[1]-A[1])*tt-h*4*tt*(1-tt),ang=Math.atan2((Z[1]-A[1])-h*4*(1-2*tt),Z[0]-A[0])*180/Math.PI;
   if(el.tagName==='circle'){el.setAttribute('cx',x.toFixed(1));el.setAttribute('cy',y.toFixed(1));if(o.spur&&Math.random()<.6){const s=anEl(g,'circle',{cx:x.toFixed(1),cy:y.toFixed(1),r:2,fill:o.spur,opacity:.8});anLauf(350,u=>{s.setAttribute('opacity',(.8*(1-u)).toFixed(2));s.setAttribute('r',(2+3*u).toFixed(1))},()=>s.remove())}}
   else el.setAttribute('transform','translate('+x.toFixed(1)+' '+y.toFixed(1)+') rotate('+(o.f==='kette'?t*720:o.f==='flasche'?t*540:ang).toFixed(0)+')');if(seil)seil.setAttribute('d','M'+A[0].toFixed(1)+' '+A[1].toFixed(1)+' L'+x.toFixed(1)+' '+y.toFixed(1))},
   ()=>{el.remove();if(seil)anLauf(500,u=>seil.setAttribute('opacity',(1-u).toFixed(2)),()=>seil.remove());if(++fertig===n&&o.ende)o.ende([A[0]+(Z[0]-A[0])*stop,A[1]+(Z[1]-A[1])*stop-h*4*stop*(1-stop)])}),i*(o.versatz||80))}}
function seAnStrahl(g,a,b,c,ms,ende){const l=anEl(g,'path',{d:'M'+a[0]+' '+a[1]+' L'+a[0]+' '+a[1],stroke:c,'stroke-width':4,'stroke-linecap':'round',opacity:.95}),k=anEl(g,'path',{d:'',stroke:'#fffaf0','stroke-width':1.5,'stroke-linecap':'round'});
 anLauf(ms||380,t=>{const e=Math.min(1,t*2.2),x=a[0]+(b[0]-a[0])*e,y=a[1]+(b[1]-a[1])*e;const d='M'+a[0].toFixed(1)+' '+a[1].toFixed(1)+' L'+x.toFixed(1)+' '+y.toFixed(1);l.setAttribute('d',d);k.setAttribute('d',d);if(t>.6){const op=(1-(t-.6)/.4).toFixed(2);l.setAttribute('opacity',op);k.setAttribute('opacity',op)}},()=>{l.remove();k.remove()});setTimeout(()=>ende&&ende(b),(ms||380)*.45)}
function seAnBlitz(g,a,b,c,ende){const n=7,P=[a];for(let i=1;i<n;i++){const t=i/n,dx=b[1]-a[1],dy=a[0]-b[0],dl=Math.hypot(dx,dy)||1,o=(Math.random()-.5)*16;P.push([a[0]+(b[0]-a[0])*t+dx/dl*o,a[1]+(b[1]-a[1])*t+dy/dl*o])}P.push(b);const d='M'+P.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' L');
 const l=anEl(g,'path',{d,stroke:c,'stroke-width':3,fill:'none','stroke-linejoin':'round',opacity:1}),k=anEl(g,'path',{d,stroke:'#fffaf0','stroke-width':1,fill:'none'});anLauf(360,t=>{const op=(t<.3?1:t<.45?.2:t<.6?1:1-(t-.6)/.4).toFixed(2);l.setAttribute('opacity',op);k.setAttribute('opacity',op)},()=>{l.remove();k.remove()});setTimeout(()=>ende&&ende(b),120)}
function seAnRing(g,p,c,r0,r1,ms){const k=anEl(g,'circle',{cx:p[0],cy:p[1],r:r0,fill:'none',stroke:c,'stroke-width':3,opacity:.9});anLauf(ms||560,t=>{k.setAttribute('r',(r0+(r1-r0)*t).toFixed(1));k.setAttribute('opacity',(.9*(1-t)).toFixed(2))},()=>k.remove())}
function seAnWolke(g,p,c,n,gr){for(let i=0;i<(n||6);i++){const a=Math.random()*Math.PI*2,r=(gr||12)*(.3+Math.random()*.7);const k=anEl(g,'circle',{cx:p[0],cy:p[1],r:4,fill:c,opacity:.55});anLauf(900,t=>{k.setAttribute('cx',(p[0]+Math.cos(a)*r*t).toFixed(1));k.setAttribute('cy',(p[1]+Math.sin(a)*r*t).toFixed(1));k.setAttribute('r',(4+7*t).toFixed(1));k.setAttribute('opacity',(.55*(1-t)).toFixed(2))},()=>k.remove())}}
function seAnFlamme(g,p){for(let i=0;i<5;i++){const x=p[0]+(Math.random()-.5)*16,y=p[1]+(Math.random()-.5)*8,k=anEl(g,'path',{d:'M0 0 C-4 -2 -3 -8 0 -12 C3 -8 4 -2 0 0 Z',fill:i%2?'#f0a43a':'#d6602c',opacity:.9});
 anLauf(650,t=>{k.setAttribute('transform','translate('+x.toFixed(1)+' '+(y-10*t).toFixed(1)+') scale('+(0.6+0.7*Math.sin(t*Math.PI)).toFixed(2)+')');k.setAttribute('opacity',(.9*(1-t)).toFixed(2))},()=>k.remove())}}
function seAnSog(g,p){const k=anEl(g,'circle',{cx:p[0],cy:p[1],r:22,fill:'none',stroke:'#6b3a8a','stroke-width':3,opacity:.9});anLauf(600,t=>{k.setAttribute('r',(22*(1-t)+2).toFixed(1));k.setAttribute('opacity',(.9*(1-t*.6)).toFixed(2))},()=>{k.remove();seAnRing(g,p,'#1a1020',2,14,300)})}
function seAnEnde(g,art,p){if(!p)return;switch(art){case 'flamme':return seAnFlamme(g,p);case 'ring':return seAnRing(g,p,'#9cc4ee',6,20,500);case 'welle':return anWelle(g,p,'#8a3ccf');case 'wolke':return seAnWolke(g,p,'#bdbab2',7,16);case 'sog':return seAnSog(g,p);
 case 'spritzer':return seAnWolke(g,p,'#6aa84f',8,14);case 'explosion':seAnRing(g,p,'#d6602c',4,26,600);return anStaub(g,p,true,'#4a3a2a');case 'staubGross':return anStaub(g,p,true);default:return anStaub(g,p,false)}}
function seAnSeil(g,a,b,c,ms){const l=anEl(g,'path',{d:'',stroke:c||'#7a5a33','stroke-width':1.6,fill:'none','stroke-dasharray':'3 2'});anLauf(ms||900,t=>{const e=Math.min(1,t*2.5),x=a[0]+(b[0]-a[0])*e,y=a[1]+(b[1]-a[1])*e;l.setAttribute('d','M'+a[0].toFixed(1)+' '+a[1].toFixed(1)+' L'+x.toFixed(1)+' '+y.toFixed(1));if(t>.75)l.setAttribute('opacity',((1-t)/.25).toFixed(2))},()=>l.remove())}
function seAnEntern(g,a,b){seAnSeil(g,a,b,'#6b4a2b',1100);for(let i=0;i<6;i++)setTimeout(()=>{const o=(Math.random()-.5)*8,k=anEl(g,'circle',{r:2.2,fill:'#2b1e16'});anLauf(520,t=>{k.setAttribute('cx',(a[0]+(b[0]-a[0])*t+o).toFixed(1));k.setAttribute('cy',(a[1]+(b[1]-a[1])*t+o-6*Math.sin(t*Math.PI)).toFixed(1))},()=>k.remove())},200+i*70);setTimeout(()=>anHieb(g,b),700)}
function seAnSpiegel(g,p){for(let i=0;i<3;i++){const k=anEl(g,'rect',{x:p[0]-14,y:p[1]-9,width:28,height:18,rx:7,fill:'#d6e6f2','fill-opacity':.35,stroke:'#9cc4ee','stroke-width':1.2});const dx=(i-1)*9;anLauf(800,t=>{k.setAttribute('transform','translate('+(dx*Math.sin(t*Math.PI)).toFixed(1)+' 0)');k.setAttribute('opacity',(Math.abs(Math.sin(t*Math.PI*4))*(1-t)).toFixed(2))},()=>k.remove())}}
function seAnGlyphen(g,p){const k=anEl(g,'circle',{cx:p[0],cy:p[1],r:16,fill:'none',stroke:'#3b7fc4','stroke-width':2,'stroke-dasharray':'4 3',opacity:.9});anLauf(700,t=>{k.setAttribute('transform','rotate('+(t*120).toFixed(0)+' '+p[0]+' '+p[1]+')');k.setAttribute('opacity',(.9*(1-t)).toFixed(2))},()=>k.remove())}
function seAnWrack(g,p,Z){const P=(Z&&Z.length?Z:[null]).map(c=>c?fdC(c[0],c[1]):p);for(const q of P){anStaub(g,q,true,'#3b2f25');for(let i=0;i<4;i++){const a=Math.random()*Math.PI*2,k=anEl(g,'path',{d:'M-4 -1 L4 -2 L3 2 L-3 1 Z',fill:'#6b5a45'});anLauf(1000,t=>{k.setAttribute('transform','translate('+(q[0]+Math.cos(a)*16*t).toFixed(1)+' '+(q[1]+Math.sin(a)*16*t).toFixed(1)+') rotate('+(t*300).toFixed(0)+')');k.setAttribute('opacity',(1-t).toFixed(2))},()=>k.remove())}}}
function seAnAbspielen(e,d){const g=anLayer();if(!g)return 0;const a=seAnP(e.pa),z=seAnP(e.pz),AN=seRSee('anim'),K=AN.kl||{};
 if(e.art==='atk'){if(!a||!z)return 0;if(e.kl==='ramm'){anVorstoss(g,a,z,{n:3,ms:360,len:.6,w:2.2});setTimeout(()=>{anStaub(g,z,true,'#7a5a33');seAnRing(g,z,'#2b1e16',6,22,400)},330);return 400}
  if(e.kl==='netz'){seAnFlug(g,a,z,{f:'kette',c:'#7a5a33',b:.2,ms:600,ende:p=>e.hit&&seAnWolke(g,p,'#a08a62',5,10)});return 600}
  const o=K[e.kl]||K.Ballistik||{f:'bolzen',c:'#2b1e16',ms:420};const end=p=>{if(e.hit)seAnEnde(g,o.end,p);else seAnRing(g,p,'#8a8a8a',3,10,300)};const zz=e.hit?z:[z[0]+(Math.random()-.5)*26,z[1]+(Math.random()-.5)*26];
  if(o.f==='strahl'){seAnStrahl(g,a,zz,o.c,o.ms,end);return o.ms}if(o.f==='blitz'){seAnBlitz(g,a,zz,o.c,end);return 300}
  seAnFlug(g,a,zz,Object.assign({},o,{n:Math.max(o.n||1,e.n||1),ende:end}));return (o.ms||600)+((Math.max(o.n||1,e.n||1)-1)*80)}
 if(e.art==='abf'){const i=seAnP(e.pi);if(!a||!z)return 0;const o=K[e.kl]||K.Wurf||{f:'stein',c:'#3a2c20',ms:800};
  if(e.ok){seAnFlug(g,a,z,Object.assign({},o,{n:1,stop:.6,ende:p=>{seAnRing(g,p,'#d6a72c',3,14,350);anStaub(g,p,false,'#8a7356')}}));if(i)setTimeout(()=>seAnFlug(g,i,[a[0]+(z[0]-a[0])*.6,a[1]+(z[1]-a[1])*.6],{f:'bolzen',c:'#4a4a4a',ms:(o.ms||600)*.45}),(o.ms||600)*.45)}
  else if(i)seAnFlug(g,i,[a[0]+(z[0]-a[0])*.5+12,a[1]+(z[1]-a[1])*.5],{f:'bolzen',c:'#4a4a4a',ms:320});return o.ms||600}
 if(e.art==='treffer'){if(!z)return 0;if(e.n>0||e.krit)anBlitz(g,z,e.krit?'#d6a72c':'#c0201a',e.n>0?'−'+e.n:'Krit');if(e.bs)setTimeout(()=>seAnWolke(g,[z[0]-4,z[1]-10],'#6b625a',5,10),200);return 200}
 if(e.art==='spiegel'){if(z)seAnSpiegel(g,z);return 500}if(e.art==='reaktiv'){if(z)seAnGlyphen(g,z);return 400}
 if(e.art==='wrack'){if(z)seAnWrack(g,z,e.Z);return 600}if(e.art==='erob'){if(z)seAnRing(g,z,'#d6a72c',8,26,700);return 400}
 if(e.art==='haken'){if(a&&z)seAnFlug(g,a,z,{f:'harpune',c:'#6b4a2b',b:.2,ms:520});return 520}if(e.art==='enter'){if(a&&z)seAnEntern(g,a,z);return 900}
 if(e.art==='mine'){const p=fdC(e.c,e.r);seAnRing(g,p,'#d6602c',4,30,650);anStaub(g,p,true,'#3b3b3b');return 500}
 if(e.art==='legen'){if(a)seAnRing(g,a,'#24426b',4,12,400);return 200}
 if(e.art==='bau'){if(!z)return 0;anStaub(g,z,true,'#6b5a45');if(e.einsturz)for(let i=0;i<3;i++)setTimeout(()=>anStaub(g,[z[0]+(Math.random()-.5)*16,z[1]+(Math.random()-.5)*16],true,'#4a3a2a'),120*i);return 400}
 if(e.art==='flaeche'){if(z){seAnRing(g,z,e.rad>1?'#6aa8e9':'#c8541f',8,SE_Q*(e.rad+.5),650)}return 300}
 if(e.art==='sturm'){if(a){for(let i=0;i<3;i++)setTimeout(()=>seAnRing(g,a,'#6aa8e9',6,SE_Q*2.6,700),i*160);for(let i=0;i<5;i++){const w=Math.random()*Math.PI*2;seAnBlitz(g,a,[a[0]+Math.cos(w)*SE_Q*2.2,a[1]+Math.sin(w)*SE_Q*2.2],'#6aa8e9')}}return 700}
 if(e.art==='kegel'){for(const f of e.felder||[])setTimeout(()=>{const p=fdC(f[0],f[1]);seAnRing(g,p,'#6aa8e9',2,12,400)},Math.random()*250);if(a)setTimeout(()=>seAnRing(g,a,'#d6a72c',6,18,500),300);return 500}
 if(e.art==='explo'){const P=(e.Z&&e.Z.length?e.Z.map(c=>fdC(c[0],c[1])):[a]).filter(Boolean);for(const p of P){seAnRing(g,p,'#d6602c',6,SE_Q*1.6,800);seAnFlamme(g,p);anStaub(g,p,true,'#3b2f25')}return 800}
 return 0}
function seAnPruefen(){const E=fdE();if(!E||E.mode!=='sk')return;const A=seKAns(E.bid,E.spAns);if(!A)return;const L=((A.L||{}).an)||[];if(!L.length)return;
 const jetzt=A.sl?Date.now():((V1128.pub||{}).t||Date.now());const neu=L.filter(e=>!V1133.seen.has(e.id));for(const e of neu)V1133.seen.add(e.id);if(!V1126.an||E.anSeed!==E.bid){E.anSeed=E.bid;return}
 const salve=(seRSee('anim').salveMs)||150;let tAtk=0,nAtk=0,ende=0;const ank={};
 for(const e of neu){if(jetzt-e.t>20000)continue;if(A.sl&&E.spAns&&e.z&&!seKIstGeb(e.z)&&!A.tok.some(t=>t.k===e.z))continue;let t0;
  if(e.art==='atk'||e.art==='abf'||e.art==='haken'||e.art==='enter'){t0=nAtk*salve;nAtk++;const fl=((seRSee('anim').kl||{})[e.kl]||{}).ms||600;ank[e.z]=t0+(e.art==='enter'?900:e.art==='abf'?fl*.7:fl)+80;if(e.krit)ank['k'+e.z]=1}
  else t0=(ank[e.z]!=null?ank[e.z]:Math.max(ende,0));if(e.art==='treffer'&&ank['k'+e.z])e.krit=1;
  setTimeout(()=>{try{const E2=fdE();if(E2&&E2.mode==='sk')seAnAbspielen(e)}catch(x){}},t0);ende=Math.max(ende,t0+120)}}
{const _n=fdNeuZeichnen;fdNeuZeichnen=function(){const r=_n.apply(this,arguments);try{const E=fdE();if(E&&E.mode==='sk')requestAnimationFrame(()=>requestAnimationFrame(()=>{anLayer();seAnPruefen()}))}catch(e){}return r}}
{const css=document.createElement('style');css.textContent='#fdEd .fd-top [data-fdt="zg"].on,#fdEd .fd-top [data-an].on{background:#d6a72c;color:#1a1208}';document.head.appendChild(css)}
