
/* ================================================================ V11.24 · Live-Schlachten, Etappe 6: Zeichnungen, Icons und Ping
   Werkzeuge im Schlachtfenster: Freihand, Pfeil, Linie, Kreis, Hex-Fläche, Text-Notiz, taktische Icons und Zahlen 1–9, Ping, Radierer.
   Spielerzeichnungen sieht die eigene Seite und die Spielleitung; Zeichnungen der SL wahlweise nur SL, Spielerseite oder alle.
   Je Zeichnung dauerhaft oder bis Rundenende. Ebene über dem Gelände, unter den Einheiten. Die App der SL speichert verbindlich (B.lauf.zg). */
const V1124={pend:{},pingSeen:{},lokalPing:[],seq:0,opt:{t:'frei',c:'',w:2,dauer:'',sicht:'sl',ic:'ziel',txt:''}};
function zgR(){return (lvR()||{}).zeichen||{icons:[],farben:[],max:{}}}
function zgSeitenFarbe(B){const sp=auSpSeite(B);return lvFarbe(((B.seiten||[])[sp]||{}).c)}
function zgId(){return (sbSl()?'SL':v1095Ich())+'-'+Date.now().toString(36)+(++V1124.seq)}
/* ---------------- verbindlich in der App der SL */
function zgBereinigen(d,wer,B){const R=zgR(),M=R.max||{},T=['frei','pfeil','linie','kreis','flaeche','text','icon'];if(!d||!T.includes(d.t))return null;
 const num=x=>Math.round((+x||0)*10)/10;const o={id:String(d.id||'').slice(0,40)||zgId(),t:d.t,von:wer,c:/^#[0-9a-f]{6}$/i.test(d.c||'')?d.c:'#2b1e16',w:[1,2,3].includes(+d.w)?+d.w:2,t0:Date.now()};
 if(['frei','pfeil','linie','kreis','text','icon'].includes(d.t)){o.pts=(d.pts||[]).slice(0,M.punkte||240).map(p=>[num(p[0]),num(p[1])]);if(!o.pts.length)return null;if(['pfeil','linie','kreis'].includes(d.t)&&o.pts.length<2)return null}
 if(d.t==='flaeche'){o.hx=(d.hx||[]).slice(0,M.felder||80).map(p=>[+p[0]|0,+p[1]|0]);if(!o.hx.length)return null}
 if(d.t==='text'){o.txt=String(d.txt||'').slice(0,M.text||60).trim();if(!o.txt)return null}
 if(d.t==='icon'){const ok=(R.icons||[]).some(i=>i.k===d.ic)||/^n[1-9]$/.test(d.ic||'');if(!ok)return null;o.ic=d.ic}
 if(d.dauer==='r')o.r=B.lauf.r;o.sicht=wer==='SL'?(['sl','sp','alle'].includes(d.sicht)?d.sicht:'sl'):'sp';if(wer!=='SL')o.s=auSpSeite(B);return o}
{const _t=kaTun;kaTun=function(B,a,wer){if(!a||(a.typ!=='zg'&&a.typ!=='ping'))return _t.apply(this,arguments);const L=B.lauf;if(!L||B.status!=='laeuft')return 'Schlacht läuft nicht';
 if(wer!=='SL'&&!swListe().some(p=>p.benutzer===wer))return 'Unbekannt';const R=zgR(),M=R.max||{};L.zg=L.zg||[];
 if(a.typ==='ping'){const p=a.p;if(!p||!fdIn(fdF(B),p[0],p[1]))return 'Feld außerhalb';L.ping=(L.ping||[]).filter(x=>Date.now()-x.t<15000);L.ping.push({id:String(a.id||zgId()).slice(0,40),p:[p[0]|0,p[1]|0],von:wer,sicht:wer==='SL'?(['sl','sp','alle'].includes(a.sicht)?a.sicht:'sl'):'sp',t:Date.now()});return 'ok'}
 if(a.op==='neu'){const o=zgBereinigen(a.d,wer,B);if(!o)return 'Zeichnung unvollständig';if(L.zg.some(z=>z.id===o.id))return 'ok';if(wer!=='SL'&&L.zg.filter(z=>z.von===wer).length>=(M.proSpieler||80))return 'Zu viele Zeichnungen – bitte eigene löschen';
  if(L.zg.length>=(M.gesamt||400))L.zg.shift();L.zg.push(o);return 'ok'}
 if(a.op==='weg'){const i=L.zg.findIndex(z=>z.id===a.id);if(i<0)return 'ok';if(wer!=='SL'&&L.zg[i].von!==wer)return 'Nur eigene Zeichnungen löschen';L.zg.splice(i,1);return 'ok'}
 if(a.op==='alleWeg'){L.zg=L.zg.filter(z=>wer==='SL'&&a.alle?false:z.von!==wer);return 'ok'}
 return 'Unbekannte Zeichenaktion'}}
/* Rundenende: Zeichnungen „nur diese Runde“ entfernen */
{const _r=kaRundeEnde;kaRundeEnde=function(B,V){const L=B.lauf,r=L.r;_r.apply(this,arguments);if(L.zg)L.zg=L.zg.filter(z=>z.r==null||z.r>r)}}
/* Veröffentlichung: nur was die Spielerseite sehen darf */
{const _p=lvPubB;lvPubB=function(B){const o=_p.apply(this,arguments);if(B.status!=='laeuft'||!B.lauf||!o.ka)return o;const L=B.lauf;
 o.ka.zg=(L.zg||[]).filter(z=>z.von!=='SL'||z.sicht!=='sl');o.ka.ping=(L.ping||[]).filter(x=>Date.now()-x.t<12000&&(x.von!=='SL'||x.sicht!=='sl'));return o}}
/* ---------------- Sicht und Zeichnung */
function zgListe(V){const E=fdE();let L=V.sl?((V.L||{}).zg||[]):(((V.L||{}).zg)||[]);if(V.sl&&V1122.anz.spAns)L=L.filter(z=>z.von!=='SL'||z.sicht!=='sl');
 const P=V1124.pend[V.B.id]||[];const ids=new Set(L.map(z=>z.id));V1124.pend[V.B.id]=P.filter(z=>!ids.has(z.id)&&Date.now()-z.t0<60000);const weg=V1124.weg||new Set();
 return L.concat(V1124.pend[V.B.id]).filter(z=>!weg.has(z.id))}
function zgPfeilKopf(x1,y1,x2,y2,w){const a=Math.atan2(y2-y1,x2-x1),l=7+w*2.5,b=0.45;return (x2).toFixed(1)+','+(y2).toFixed(1)+' '+(x2-l*Math.cos(a-b)).toFixed(1)+','+(y2-l*Math.sin(a-b)).toFixed(1)+' '+(x2-l*Math.cos(a+b)).toFixed(1)+','+(y2-l*Math.sin(a+b)).toFixed(1)}
function zgIconSvg(ic,x,y,c,gr){gr=gr||22;if(/^n[1-9]$/.test(ic))return '<g opacity=".92"><circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(gr/2.2).toFixed(1)+'" fill="#fffaf0" stroke="'+c+'" stroke-width="2"/><text x="'+x.toFixed(1)+'" y="'+(y+gr/5.5).toFixed(1)+'" font-size="'+(gr/1.8).toFixed(1)+'" text-anchor="middle" font-weight="700" fill="'+c+'" font-family="Cinzel,Georgia,serif">'+ic.slice(1)+'</text></g>';
 const I=(zgR().icons||[]).find(i=>i.k===ic);if(!I)return '';return '<g opacity=".9" color="'+c+'"><circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(gr/1.9).toFixed(1)+'" fill="#fffaf0" fill-opacity=".85" stroke="'+c+'" stroke-width="1"/><g transform="translate('+(x-gr/2*0.8).toFixed(1)+' '+(y-gr/2*0.8).toFixed(1)+') scale('+(gr*0.8/24).toFixed(3)+')">'+I.svg+'</g></g>'}
function zgSvg(L,sel){let x='';for(const z of L){const c=z.c,w=z.w||2,sw=(1+w*1.1).toFixed(1),dim=z.r!=null?' stroke-dasharray="1 0"':'';const hl=sel===z.id?' filter="url(#zgHl)"':'';
 if(z.t==='frei'&&z.pts.length)x+='<path d="M'+z.pts.map(p=>p[0]+' '+p[1]).join(' L')+'" fill="none" stroke="'+c+'" stroke-width="'+sw+'" stroke-linecap="round" stroke-linejoin="round" opacity=".85"'+hl+'/>';
 else if(z.t==='linie'||z.t==='pfeil'){const [a,b]=[z.pts[0],z.pts[z.pts.length-1]];x+='<path d="M'+a[0]+' '+a[1]+' L'+b[0]+' '+b[1]+'" stroke="'+c+'" stroke-width="'+sw+'" stroke-linecap="round" opacity=".85"'+hl+'/>';if(z.t==='pfeil')x+='<polygon points="'+zgPfeilKopf(a[0],a[1],b[0],b[1],w)+'" fill="'+c+'" opacity=".9"/>'}
 else if(z.t==='kreis'){const [a,b]=[z.pts[0],z.pts[1]];const r=Math.hypot(b[0]-a[0],b[1]-a[1]);x+='<circle cx="'+a[0]+'" cy="'+a[1]+'" r="'+r.toFixed(1)+'" fill="'+c+'" fill-opacity=".08" stroke="'+c+'" stroke-width="'+sw+'" opacity=".9"'+hl+'/>'}
 else if(z.t==='flaeche')x+='<g'+hl+'>'+z.hx.map(p=>'<polygon points="'+fdPts(p[0],p[1],0.94)+'" fill="'+c+'" fill-opacity=".2" stroke="'+c+'" stroke-width="1.2" stroke-opacity=".7"/>').join('')+'</g>';
 else if(z.t==='text'){const p=z.pts[0];x+='<text x="'+p[0]+'" y="'+p[1]+'" font-size="'+(9+w*2)+'" font-weight="700" fill="'+c+'" stroke="#fffaf0" stroke-width="3" paint-order="stroke" opacity=".9" font-family="Inter,sans-serif"'+hl+'>'+esc(z.txt)+'</text>'}
 else if(z.t==='icon'){const p=z.pts[0];x+=zgIconSvg(z.ic,p[0],p[1],c,20+w*5)}
 if(z.r!=null&&z.t!=='flaeche'){const p=(z.pts||[])[0];if(p)x+='<text x="'+(p[0]+8).toFixed(1)+'" y="'+(p[1]-8).toFixed(1)+'" font-size="7" fill="'+c+'" opacity=".8" font-family="Inter,sans-serif">R'+z.r+'</text>'}}
 return x}
function zgPingSvg(V){const now=Date.now(),ms=zgR().pingMs||3500,P0=((V.L||{}).ping||[]).concat(V1124.lokalPing),gs=new Set(),P=P0.filter(p=>!gs.has(p.id)&&gs.add(p.id));let x='';
 for(const p of P){if(V.sl&&V1122.anz.spAns&&p.von==='SL'&&p.sicht==='sl')continue;const seen=V1124.pingSeen[p.id]||(V1124.pingSeen[p.id]=now);if(now-seen>ms)continue;const [cx,cy]=fdC(p.p[0],p.p[1]);
  x+='<g pointer-events="none"><circle cx="'+cx.toFixed(1)+'" cy="'+cy.toFixed(1)+'" r="6" fill="none" stroke="#c0201a" stroke-width="3"><animate attributeName="r" values="6;30;6" dur="1.2s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;.2;1" dur="1.2s" repeatCount="indefinite"/></circle><circle cx="'+cx.toFixed(1)+'" cy="'+cy.toFixed(1)+'" r="4" fill="#c0201a"/><text x="'+cx.toFixed(1)+'" y="'+(cy-14).toFixed(1)+'" font-size="9" text-anchor="middle" font-weight="700" fill="#c0201a" stroke="#fffaf0" stroke-width="2.5" paint-order="stroke" font-family="Inter,sans-serif">'+esc(p.von==='SL'?'SL':sbSpName(p.von))+'</text></g>'}
 V1124.lokalPing=V1124.lokalPing.filter(p=>now-(V1124.pingSeen[p.id]||now)<ms);if(x)setTimeout(()=>{try{const E=fdE();if(E&&E.mode==='ka')fdNeuZeichnen()}catch(e){}},ms+100);return x}
/* Ebene unter den Einheiten: vor den Inhalt des Schlachtbilds setzen; Ping und laufende Zeichnung obenauf */
{const _z=fdZeichneIn;fdZeichneIn=function(sv,F,opt,vb){const E=fdE();if(E&&E.mode==='ka'&&opt){const V=kaAnsicht(E);if(V){const L=zgListe(V);const vor='<defs><filter id="zgHl"><feDropShadow dx="0" dy="0" stdDeviation="2" flood-color="#d6a72c"/></filter></defs><g class="zg-ebene">'+zgSvg(L,E.zgSel)+'</g>';
  const nach=(E.zgLauf?'<g opacity=".7">'+zgSvg([E.zgLauf])+'</g>':'')+zgPingSvg(V);opt=Object.assign({},opt,{extra:vor+(opt.extra||'')+nach})}}return _z.call(this,sv,F,opt,vb)}}
/* ---------------- Bedienung */
function zgSenden(bid,a){if(a.typ==='zg'&&a.op==='neu'&&!sbSl()){(V1124.pend[bid]=V1124.pend[bid]||[]).push(Object.assign({von:v1095Ich(),sicht:'sp'},a.d))}
 if(a.typ==='zg'&&a.op==='weg'){const V=kaV(bid),z=V&&zgListe(V).find(x=>x.id===a.id);if(z&&!zgDarf(V,z)){status('Nur eigene Zeichnungen löschen.',true);return}V1124.weg=V1124.weg||new Set();V1124.weg.add(a.id)}if(a.typ==='ping'){const p={id:a.id,p:a.p,von:sbSl()?'SL':v1095Ich(),sicht:a.sicht,t:Date.now()};V1124.lokalPing.push(p)}kaAusfuehren(bid,a)}
function zgNeu(E,d){const B=lvB(E.bid),o=V1124.opt;const D=Object.assign({id:zgId(),c:o.c||zgSeitenFarbe(B),w:o.w,dauer:o.dauer,sicht:o.sicht,t0:Date.now()},d);zgSenden(E.bid,{typ:'zg',op:'neu',d:D})}
function zgTreffer(V,x,y){const L=zgListe(V);let best=null,bd=14;const dSeg=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy||1;let t=((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l;t=Math.max(0,Math.min(1,t));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)};const P=[x,y];
 for(const z of L){let d=1e9;if(z.t==='flaeche'){const h=fdPix(x,y);if(z.hx.some(q=>q[0]===h[0]&&q[1]===h[1]))d=0}else if(z.t==='kreis'){const r=Math.hypot(z.pts[1][0]-z.pts[0][0],z.pts[1][1]-z.pts[0][1]);d=Math.abs(Math.hypot(x-z.pts[0][0],y-z.pts[0][1])-r)}
  else if(z.t==='text'||z.t==='icon')d=Math.hypot(x-z.pts[0][0],y-z.pts[0][1])-(z.t==='text'?6:4);else for(let i=1;i<z.pts.length;i++)d=Math.min(d,dSeg(P,z.pts[i-1],z.pts[i]));if(z.pts&&z.pts.length===1&&z.t==='frei')d=Math.hypot(x-z.pts[0][0],y-z.pts[0][1]);
  if(d<bd){bd=d;best=z}}return best}
function zgDarf(V,z){return V.sl||z.von===v1095Ich()}
{const _o=kaOffen;kaOffen=function(bid){_o.apply(this,arguments);const h=document.querySelector('#fdEd [data-fdt="hand"]');if(h)h.insertAdjacentHTML('afterend','<button data-fdt="zg" title="Zeichnen, Icons, Ping">✎<small>Zeichnen</small></button>')}}
{const _d=fdDown;fdDown=function(ev){const E=fdE();if(!E||E.mode!=='ka'||E.tool!=='zg')return _d.apply(this,arguments);const sv=$('fdSvg');sv.setPointerCapture(ev.pointerId);E.ptr.set(ev.pointerId,[ev.clientX,ev.clientY]);
 if(E.ptr.size===2){E.zgLauf=null;E.zgDrag=null;E.pinch={d:fdPd(E),vb:E.vb.slice(),m:fdPm(E)};return}if(ev.button===1||ev.button===2){E.drag={pan:true,x:ev.clientX,y:ev.clientY,vb:E.vb.slice()};return}
 const [x,y]=fdPunkt(ev),o=V1124.opt,h=fdHex(ev),B=lvB(E.bid),c=o.c||zgSeitenFarbe(B);E.zgDrag={x0:x,y0:y,h0:h};
 if(o.t==='frei')E.zgLauf={t:'frei',pts:[[x,y]],c,w:o.w};else if(o.t==='pfeil'||o.t==='linie'||o.t==='kreis')E.zgLauf={t:o.t,pts:[[x,y],[x,y]],c,w:o.w};else if(o.t==='flaeche')E.zgLauf={t:'flaeche',hx:[h],c,w:o.w};else E.zgLauf=null;fdNeuZeichnen()}}
{const _m=fdMove;fdMove=function(ev){const E=fdE();if(!E||E.mode!=='ka'||E.tool!=='zg')return _m.apply(this,arguments);if(E.ptr.has(ev.pointerId))E.ptr.set(ev.pointerId,[ev.clientX,ev.clientY]);if(E.pinch||E.drag&&E.drag.pan)return _m.apply(this,arguments);
 const Z=E.zgLauf;if(!Z||!E.zgDrag)return;const [x,y]=fdPunkt(ev);if(Z.t==='frei'){const l=Z.pts[Z.pts.length-1];if(Math.hypot(x-l[0],y-l[1])>=3&&Z.pts.length<((zgR().max||{}).punkte||240))Z.pts.push([Math.round(x*10)/10,Math.round(y*10)/10])}
 else if(Z.t==='flaeche'){const h=fdHex(ev);if(!Z.hx.some(q=>q[0]===h[0]&&q[1]===h[1]))Z.hx.push(h)}else Z.pts[1]=[Math.round(x*10)/10,Math.round(y*10)/10];fdNeuZeichnen()}}
{const _u=fdUp;fdUp=function(ev){const E=fdE();if(!E||E.mode!=='ka'||E.tool!=='zg')return _u.apply(this,arguments);E.ptr.delete(ev.pointerId);if(E.pinch){if(E.ptr.size<2)E.pinch=null;return}if(E.drag&&E.drag.pan){E.drag=null;return}
 const D=E.zgDrag,Z=E.zgLauf,o=V1124.opt;E.zgDrag=null;E.zgLauf=null;if(!D){fdNeuZeichnen();return}const [x,y]=fdPunkt(ev),h=fdHex(ev),V=kaAnsicht(E);
 if(o.t==='radier'){const z=zgTreffer(V,x,y);if(z){if(zgDarf(V,z)){zgSenden(E.bid,{typ:'zg',op:'weg',id:z.id})}else status('Nur eigene Zeichnungen löschen.',true)}fdNeuZeichnen();return}
 if(o.t==='ping'){zgSenden(E.bid,{typ:'ping',id:zgId(),p:h,sicht:o.sicht});fdNeuZeichnen();return}
 if(o.t==='text'){const t=String(o.txt||'').trim();if(!t){status('Erst den Text im Feld rechts eingeben.',true);return}zgNeu(E,{t:'text',pts:[[x,y]],txt:t});return}
 if(o.t==='icon'){const [cx,cy]=fdC(h[0],h[1]);zgNeu(E,{t:'icon',pts:[[cx,cy]],ic:o.ic});return}
 if(!Z){fdNeuZeichnen();return}if((Z.t==='pfeil'||Z.t==='linie'||Z.t==='kreis')&&Math.hypot(Z.pts[1][0]-Z.pts[0][0],Z.pts[1][1]-Z.pts[0][1])<6){fdNeuZeichnen();return}if(Z.t==='frei'&&Z.pts.length<2){fdNeuZeichnen();return}
 zgNeu(E,Z.t==='flaeche'?{t:'flaeche',hx:Z.hx}:{t:Z.t,pts:Z.pts})}}
/* Seitenleiste im Zeichenmodus */
function zgSeiteHtml(V){const o=V1124.opt,R=zgR(),B=V.B,sf=zgSeitenFarbe(B);const W=[['frei','Freihand'],['pfeil','Pfeil'],['linie','Linie'],['kreis','Kreis'],['flaeche','Fläche'],['text','Text'],['icon','Icon'],['ping','Ping'],['radier','Radierer']];
 const eig=zgListe(V).filter(z=>z.von===(V.sl?'SL':v1095Ich())).length;
 let h='<div class="zg-box"><div class="fd-h">Zeichnen</div><div class="zg-wz">'+W.map(([k,n])=>'<button data-zg="t" data-v="'+k+'" class="'+(o.t===k?'on':'')+'">'+n+'</button>').join('')+'</div>';
 h+='<div class="zg-farben"><button data-zg="c" data-v="" class="'+(!o.c?'on':'')+'" title="Seitenfarbe" style="background:'+sf+'"></button>'+(R.farben||[]).map(f=>'<button data-zg="c" data-v="'+f[1]+'" class="'+(o.c===f[1]?'on':'')+'" title="'+esc(f[0])+'" style="background:'+f[1]+'"></button>').join('')+'</div>';
 h+='<div class="fd-row kw-klein">Stärke '+[1,2,3].map(w=>'<button data-zg="w" data-v="'+w+'" class="'+(o.w===w?'on':'')+'">'+['dünn','mittel','dick'][w-1]+'</button>').join('')+' · <label><input type="checkbox" data-zgx="dauer"'+(o.dauer==='r'?' checked':'')+'> nur diese Runde</label></div>';
 if(V.sl)h+='<div class="fd-row kw-klein">Sichtbar für '+[['sl','nur SL'],['sp','Spielerseite'],['alle','alle']].map(([k,n])=>'<button data-zg="sicht" data-v="'+k+'" class="'+(o.sicht===k?'on':'')+'">'+n+'</button>').join('')+'</div>';
 else h+='<div class="fd-n">Sichtbar für deine Seite und die Spielleitung.</div>';
 if(o.t==='text')h+='<div class="fd-row"><input data-zgx="txt" maxlength="'+((R.max||{}).text||60)+'" value="'+esc(o.txt||'')+'" placeholder="Text, dann auf die Karte tippen" style="width:100%"></div>';
 if(o.t==='icon')h+='<div class="zg-icons">'+(R.icons||[]).map(i=>'<button data-zg="ic" data-v="'+i.k+'" class="'+(o.ic===i.k?'on':'')+'" title="'+esc(i.n)+'"><svg viewBox="0 0 24 24" width="22" height="22" style="color:'+(o.c||sf)+'">'+i.svg+'</svg></button>').join('')+[1,2,3,4,5,6,7,8,9].map(n=>'<button data-zg="ic" data-v="n'+n+'" class="'+(o.ic==='n'+n?'on':'')+'"><b>'+n+'</b></button>').join('')+'</div>';
 h+='<div class="fd-n">'+({frei:'Ziehen zum Zeichnen.',pfeil:'Vom Start zum Ziel ziehen.',linie:'Vom Start zum Ende ziehen.',kreis:'Von der Mitte nach außen ziehen.',flaeche:'Über die Felder ziehen.',text:'Text eingeben, dann auf die Stelle tippen.',icon:'Icon wählen, dann auf ein Feld tippen.',ping:'Auf ein Feld tippen – kurzes Signal für '+(V.sl?'die gewählte Sichtbarkeit':'deine Seite')+'.',radier:'Auf eine Zeichnung tippen. '+(V.sl?'Du kannst alle löschen.':'Nur eigene.')})[o.t]+' Zwei Finger verschieben und zoomen.</div>';
 h+='<div class="fd-row kw-klein"><button data-zg="undo"'+(eig?'':' disabled')+'>Letzte eigene zurück</button><button data-zg="alleEig"'+(eig?'':' disabled')+'>Alle eigenen löschen ('+eig+')</button>'+(V.sl?'<button data-zg="alle">Alle löschen</button>':'')+'</div></div>';return h}
{const _s=kaSeite;kaSeite=function(){_s.apply(this,arguments);const E=fdE(),el=$('fdSide');if(!E||!el||E.mode!=='ka'||E.tool!=='zg')return;const V=kaV(E.bid);if(!V)return;el.insertAdjacentHTML('afterbegin',zgSeiteHtml(V))}}
document.addEventListener('click',e=>{const ov=$('fdEd');if(!ov||!ov.contains(e.target))return;const E=fdE();if(!E||E.mode!=='ka')return;const b=e.target.closest('button');if(!b||!b.dataset.zg)return;const d=b.dataset,o=V1124.opt,V=kaV(E.bid);
 if(d.zg==='t'){o.t=d.v}else if(d.zg==='c'){o.c=d.v}else if(d.zg==='w'){o.w=+d.v}else if(d.zg==='sicht'){o.sicht=d.v}else if(d.zg==='ic'){o.ic=d.v}
 else if(d.zg==='undo'){const L=zgListe(V).filter(z=>z.von===(V.sl?'SL':v1095Ich()));const z=L[L.length-1];if(z)zgSenden(E.bid,{typ:'zg',op:'weg',id:z.id})}
 else if(d.zg==='alleEig'){for(const z of zgListe(V))if(z.von===(V.sl?'SL':v1095Ich())){V1124.weg=V1124.weg||new Set();V1124.weg.add(z.id)}zgSenden(E.bid,{typ:'zg',op:'alleWeg'})}
 else if(d.zg==='alle'){if(!V.sl)return;for(const z of zgListe(V)){V1124.weg=V1124.weg||new Set();V1124.weg.add(z.id)}zgSenden(E.bid,{typ:'zg',op:'alleWeg',alle:1})}
 kaNeu()});
document.addEventListener('change',e=>{const ov=$('fdEd');if(!ov||!ov.contains(e.target))return;const d=e.target.dataset;if(d.zgx==='dauer')V1124.opt.dauer=e.target.checked?'r':'';if(d.zgx==='txt')V1124.opt.txt=e.target.value});
document.addEventListener('input',e=>{const ov=$('fdEd');if(!ov||!ov.contains(e.target))return;if(e.target.dataset.zgx==='txt')V1124.opt.txt=e.target.value});
/* Schnelleres Neuladen bei Spielern, wenn eigene Zeichnungen noch ausstehen, und Bereinigen gelöschter Merker */
{const _l=lvSpLaden;lvSpLaden=async function(){const r=await _l.apply(this,arguments);try{if(V1124.weg){const P=lvB((fdE()||{}).bid);const ids=new Set((((P||{}).ka||{}).zg||[]).map(z=>z.id));for(const id of [...V1124.weg])if(!ids.has(id))V1124.weg.delete(id)}}catch(e){}return r}}
{const css=document.createElement('style');css.textContent='.zg-box{background:#eef3f7;border:2px solid #24426b;border-radius:6px;padding:6px 8px;margin:0 0 8px}.zg-wz,.zg-icons{display:flex;flex-wrap:wrap;gap:4px;margin:4px 0}.zg-wz button.on,.zg-icons button.on,.zg-box .fd-row button.on{background:#d6a72c!important;color:#1a1208!important}'
 +'.zg-farben{display:flex;gap:5px;margin:6px 0}.zg-farben button{width:24px;height:24px;border-radius:50%;border:2px solid #fffaf0;padding:0!important;box-shadow:0 0 0 1px #2b1e16}.zg-farben button.on{box-shadow:0 0 0 3px #d6a72c}.zg-icons button{padding:2px 4px!important;min-width:30px;background:#fffaf0!important;color:#2b1e16!important;border:1px solid #b9a77f}';document.head.appendChild(css)}
