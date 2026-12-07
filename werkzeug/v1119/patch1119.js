
/* ================================================================ V11.19 · Live-Schlachten, Etappe 1: Schlachtfeld anlegen
   SL: Rechtsklick auf die Karte (Touch: langes Drücken) → „Schlachtfeld spielen“ oder „Schlachtfeld Auto“ mit allen Landstreitkräften im Radius.
   Vorbereitung im Reiter Schlachten › Live-Schlacht: bis zu 3 verfeindete Seiten, verborgene Einheiten, Führung, Scaling und Iconzahl je Truppenart.
   Daten: atlas.schlacht.lv (nur SL-Fassung), Regeldaten atlas.schlacht.r.live. Online (scherbenwelt-tisch):
     schlachten/live.json        SL schreibt die Spielersicht (ohne verborgene Einheiten, Werte nur der Spielerseite)
     schlachten/<benutzer>.json  Spieler schreibt im Feld lv Ausrüstungswünsche; die SL-App übernimmt sie sofort und markiert sie. */
const V1119={sel:null,pub:null,shas:{},timer:null,layer:null,ring:null,pubT:null,gesendet:{},del:null,offen:{},lp:0};
function lvR(){const R=sbR();return R&&R.live||null}
function lvL(){const D=sbD();if(!D)return [];if(sbSl())return D.lv||(D.lv=[]);return (V1119.pub&&V1119.pub.b)||[]}
function lvB(id){return lvL().find(b=>b.id===id)||null}
function lvKm(sh){try{return v1mKm(sh)}catch(e){return 1}}
function lvNear(sh,xy){try{const n=v1mNear(sh,xy);return n?n.c:null}catch(e){return null}}
function lvFarbe(i){const F=(lvR()||{}).farben||[['#2f6b4f','']];return (F[i]||F[0])[0]}
function lvSeite(o){const l=String((o&&o.loyalty)||'');return /Widerstand/.test(l)?0:/Imperiumstreu|Loyal/.test(l)?1:-1}
function lvOwner(key){const [k,id]=key.split(':');return k==='army'&&((atlas.sl7||{}).owner||{})[id]||''}
/* ---------------- Streitkräfte im Radius (Landtruppen mit Schlachtwerten; Untereinheiten einer gefundenen Legion entfallen) */
function lvFind(sh,xy,rad){const out=[],km=lvKm(sh),H=(sbD()&&sbD().h)||{};
 for(const kind of ['army','legion']){const M=typeof forceIndex!=='undefined'&&forceIndex[kind];if(!M)continue;
  for(const o of M.values()){if(kind==='army'&&o.type&&o.type.startsWith('Adlig'))continue;if(!H[kind+':'+o.id])continue;
   let s2=o.shard;try{s2=v8Shard(o)}catch(e){}if(s2!==sh)continue;let p=null;try{p=forcePos(o)}catch(e){}if(!p)continue;
   const d=Math.hypot(p[0]-xy[0],p[1]-xy[1])*km;if(d<=rad)out.push({key:kind+':'+o.id,d})}}
 const keys=new Set(out.map(x=>x.key));
 return out.filter(x=>{if(!x.key.startsWith('legion:'))return true;const o=sbFind(x.key).o;return !sbAhnen(o).some(p=>keys.has('legion:'+p))}).sort((a,b)=>a.d-b.d)}
function lvDoppelt(B,key){/* schon dabei, auch über über- oder untergeordnete Legionseinheit */const keys=new Set(B.teil.map(t=>t.key));if(keys.has(key))return true;if(!key.startsWith('legion:'))return false;
 const o=sbFind(key).o;if(sbAhnen(o).some(p=>keys.has('legion:'+p)))return true;return B.teil.some(t=>t.key.startsWith('legion:')&&sbAhnen(sbFind(t.key).o).includes(o.id))}
function lvNeu(sh,xy,rad,art){const D=sbD(),R=lvR(),F=lvFind(sh,xy,rad),c=lvNear(sh,xy),ortN=c?c.name:sh;
 if(art==='auto'){const N=V1115.neu={name:'Schlacht bei '+ortN,ort:c?c.name+' · '+c.shard:'',lage:'open',vert:'',bef:'',fW:1,fG:1,W:[],G:[],wuerfler:null,ansager:'',rad:F.map(x=>x.key),radT:ortN+' · '+rad+' km'};
  for(const x of F){const Fx=sbFind(x.key),s=lvOwner(x.key)?0:lvSeite(Fx.o),e={key:x.key,K:sbHeads(Fx.kind,Fx.o)};if(s===0)N.W.push(e);else if(s===1)N.G.push(e)}
  V1115.sub='auto';sbOpen();status('Autoschlacht vorbereitet: '+F.length+' Streitkräfte im Radius – Seiten prüfen und starten.');return null}
 D.lvSeq=(D.lvSeq||0)+1;const B={id:'LS'+D.lvSeq,name:'Schlacht bei '+ortN,art:'spielen',status:'vorbereitung',shard:sh,xy:[Math.round(xy[0]*10)/10,Math.round(xy[1]*10)/10],rad,ortN,t:Date.now(),
  sc:1,gr:R.gr.slice(),seiten:[{n:'Widerstand',c:0,sp:1},{n:'Gegenseite',c:1,sp:0}],teil:[],xa:{}};
 for(const x of F){const own=lvOwner(x.key),s=own?0:lvSeite(sbFind(x.key).o);B.teil.push({key:x.key,s,hid:0,fu:own||'SL',ic:{}})}
 (D.lv=D.lv||[]).push(B);v7Dirty++;V1119.sel=B.id;V1115.sub='live';lvPubPlan();sbOpen();lvMapDraw();status('Schlachtfeld „'+B.name+'“ angelegt: '+F.length+' Streitkräfte im Radius – Arbeitsstand speichern.');return B}
/* ---------------- Werte je Icon (Scaling): f = Grundeinheiten ÷ Icons */
function lvSkal(W,f){const o=Object.assign({},W);if(Math.abs(f-1)>1e-9)for(const k of ((lvR()||{}).skal||['Frei','W20','Krit','Verl','Bind']))if(o[k]>0)o[k]=Math.max(1,Math.floor(o[k]*f+0.5+1e-9));if(o.Frei!=null)o.Frei=Math.min(o.Frei,o.W20);return o}
function lvArten(t,B){const F=sbFind(t.key);if(!F.o)return [];const C=sbCalc(F.kind,F.o);if(!C)return [];const m=new Map();
 for(const x of C.E){const g=m.get(x.ai)||{ai:x.ai,K:0,n:0,W:x.W};g.K+=x.k;g.n++;m.set(x.ai,g)}const sc=Math.max(1,+B.sc||1);
 return [...m.values()].map(g=>{const def=Math.max(1,Math.ceil(g.K/(100*sc))),w=+((t.ic||{})[g.ai]),ic=Math.max(1,Math.round(w>0?w:def)),f=g.n/ic;return Object.assign(g,{def,ic,f,Ws:lvSkal(g.W,f)})})}
function lvZeileW(W){return '<td>'+(W.Frei??1)+' / '+W.W20+'</td><td>'+W.T+'+</td><td>'+sbSg(W.Neg)+'</td><td>'+W.Krit+'</td><td>'+W.Aufr+'−</td><td>'+W.Zaeh+'+</td><td>'+W.Verl+'</td><td>'+(W.RW||'–')+'</td><td>'+W.Bew+'</td><td>'+W.Bind+'</td><td>'+(W.Sicht??'–')+'</td>'}
const LV_KOPF='<th title="W20 frei / W20 Max">W20</th><th>Treffer</th><th>Neg.</th><th>Krit</th><th>Aufr.</th><th>Zäh.</th><th>Verl.</th><th>RW</th><th>Bew.</th><th>Bind.</th><th>Sicht</th>';
/* ---------------- Karte: Kontextmenü (Rechtsklick, Touch: langes Drücken) und Kreise der Schlachtfelder */
function lvMenuXY(tg){if(!tg)return null;if(tg.xy)return tg.xy;try{if(tg.kind==='city'){const c=atlas.cities.find(c=>c.id===tg.ref);return c&&c.xy}if(tg.kind==='army'||tg.kind==='legion'){const o=forceIndex[tg.kind].get(tg.ref);return o&&forcePos(o)}}catch(e){}return null}
if(typeof v9bMenu==='function'){const _m=v9bMenu;v9bMenu=function(ev,tg){_m.apply(this,arguments);try{const m=$('v9bMenu'),R=lvR();if(!m||!sbSl()||!R||typeof activeShard==='undefined'||activeShard==='Welt'||!(atlas.scale||{})[activeShard])return;
 const xy=lvMenuXY(tg);if(!xy)return;const n=lvFind(activeShard,xy,R.rad).length,c=lvNear(activeShard,xy);
 const hd=m.querySelector('.v9b-mh');(hd||m).insertAdjacentHTML(hd?'afterend':'beforeend','<div class="lv-menu" data-x="'+xy[0]+'" data-y="'+xy[1]+'"><div class="v9b-ms">Schlachtfeld'+(c?' bei '+esc(c.name):'')+'</div><label class="lv-rad">Radius <input type="number" min="1" max="'+R.radMax+'" step="1" value="'+R.rad+'" data-lvm="rad"> km · <span data-lvm="n">'+n+'</span> Streitkr.</label><button data-lvm="spielen">Schlachtfeld spielen</button><button data-lvm="auto">Schlachtfeld Auto</button></div>');
 const r=m.getBoundingClientRect();if(r.bottom>innerHeight-8)m.style.top=Math.max(8,innerHeight-r.height-8)+'px';lvRing(xy,R.rad)}catch(e){console.warn('Schlachtfeld-Menü',e)}}}
if(typeof v9bMenuClose==='function'){const _c=v9bMenuClose;v9bMenuClose=function(){_c.apply(this,arguments);lvRing(null)}}
function lvRing(xy,rad){try{if(V1119.ring){map.removeLayer(V1119.ring);V1119.ring=null}if(!xy)return;V1119.ring=L.circle(ll(xy),{radius:rad/lvKm(activeShard),color:'#9b2d20',weight:2,dashArray:'4 4',fillOpacity:.05,interactive:false}).addTo(map)}catch(e){}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-lvm]');if(!b||b.tagName!=='BUTTON')return;e.preventDefault();e.stopPropagation();
 const box=b.closest('.lv-menu');if(!box)return;const xy=[+box.dataset.x,+box.dataset.y],rad=Math.max(1,Math.min((lvR()||{}).radMax||200,+box.querySelector('[data-lvm="rad"]').value||10)),sh=activeShard;
 try{v9bMenuClose()}catch(x){}lvNeu(sh,xy,rad,b.dataset.lvm==='auto'?'auto':'spielen')},true);
document.addEventListener('input',e=>{const t=e.target;if(!t.dataset||t.dataset.lvm!=='rad')return;const box=t.closest('.lv-menu');if(!box)return;const xy=[+box.dataset.x,+box.dataset.y],rad=Math.max(1,+t.value||1);
 const n=box.querySelector('[data-lvm="n"]');if(n)n.textContent=lvFind(activeShard,xy,rad).length;lvRing(xy,rad)});
(function(){/* langes Drücken öffnet auf Touch-Geräten dasselbe Menü (nur SL) */try{const el=map.getContainer();let t=null,p0=null;
 el.addEventListener('touchstart',e=>{clearTimeout(t);if(e.touches.length!==1||!sbSl())return;const q=e.touches[0];p0=[q.clientX,q.clientY];
  t=setTimeout(()=>{const r=el.getBoundingClientRect(),latlng=map.containerPointToLatLng([p0[0]-r.left,p0[1]-r.top]);V1119.lp=Date.now();
   v9bMenu({latlng,originalEvent:{clientX:p0[0],clientY:p0[1],preventDefault(){}}},{kind:'point',xy:v9bXY(latlng),shard:activeShard})},650)},{passive:true});
 el.addEventListener('touchmove',e=>{if(p0&&e.touches[0]&&Math.hypot(e.touches[0].clientX-p0[0],e.touches[0].clientY-p0[1])>10)clearTimeout(t)},{passive:true});
 for(const n of ['touchend','touchcancel'])el.addEventListener(n,()=>clearTimeout(t),{passive:true});
 el.addEventListener('contextmenu',e=>{if(Date.now()-V1119.lp<1200){e.preventDefault();e.stopPropagation()}},true)}catch(e){}})();
function lvMapDraw(){try{if(typeof map==='undefined')return;if(!V1119.layer)V1119.layer=L.layerGroup().addTo(map);V1119.layer.clearLayers();
 for(const b of lvL()){if(b.shard!==activeShard||b.status==='beendet')continue;const km=lvKm(b.shard);
  L.circle(ll(b.xy),{radius:b.rad/km,color:'#9b2d20',weight:2,dashArray:'7 5',fillOpacity:.05}).bindTooltip('Schlachtfeld: '+esc(b.name)+(b.status==='vorbereitung'?' (Vorbereitung)':''),{sticky:true})
   .on('click',()=>{V1115.sub='live';V1119.sel=b.id;sbOpen()}).addTo(V1119.layer)}}catch(e){console.warn('Schlachtfelder Karte',e)}}
if(typeof renderForces==='function'){const _r=renderForces;renderForces=function(){const x=_r.apply(this,arguments);lvMapDraw();return x}}
/* ---------------- Autoschlacht aus dem Radius: gefundene, noch nicht zugeordnete Streitkräfte */
{const _f=sbNeuForm;sbNeuForm=function(){let h=_f.apply(this,arguments);const N=V1115.neu;if(!N||!N.rad||!N.rad.length)return h;const drin=new Set([...N.W,...N.G].map(x=>x.key)),rest=N.rad.filter(k=>!drin.has(k));
 const box='<div class="v7sub">Im Radius gefunden ('+esc(N.radT||'')+'), noch keiner Seite zugeordnet</div>'+(rest.length?rest.map(k=>{const F=sbFind(k);return '<div class="sb-row">'+esc(F.o?sbName(F.kind,F.o):k)+(F.o&&F.o.loyalty?' · '+esc(F.o.loyalty):'')+' <button class="minor" data-lvr="W" data-k="'+esc(k)+'">→ Widerstand</button><button class="minor" data-lvr="G" data-k="'+esc(k)+'">→ Gegenseite</button></div>'}).join(''):'<p class="sum-note">Alle zugeordnet.</p>');
 const k=h.indexOf('<div class="v7sub">Würfler');return k>0?h.slice(0,k)+box+h.slice(k):h+box}}
/* ---------------- Reiter Schlachten › Live-Schlacht */
{const _t=sbTop;sbTop=function(){const h=_t.apply(this,arguments);return h.replace('<button data-sbt="prot"','<button data-sbt="live" class="'+(V1115.sub==='live'?'on':'')+'">Live-Schlacht</button><button data-sbt="prot"')}}
{const _r=sbRender;sbRender=function(){if(V1115.sub!=='live')return _r.apply(this,arguments);const el=$('tablesBody');if(!el||typeof V1M==='undefined'||V1M.top!=='schlachten')return;
 const a=document.activeElement;if(a&&el.contains(a)&&['INPUT','TEXTAREA','SELECT'].includes(a.tagName)&&V1115.pend)return;let h=sbTop();if(V1115.err)h+='<p class="sb-err">'+esc(V1115.err)+'</p>';el.innerHTML=h+lvHtml()}}
function lvStatusT(s){return {vorbereitung:'Vorbereitung',aufstellung:'Aufstellung',laeuft:'Schlacht läuft',beendet:'Beendet'}[s]||s}
function lvHtml(){const R=lvR();if(!R)return '<p>Keine Daten für Live-Schlachten.</p>';const L=lvL().filter(b=>b.status!=='beendet');
 if(sbSl()){let h='<p class="v911-note">Schlachtfelder für ausgespielte Schlachten. Anlegen: Rechtsklick auf die Karte (Tablet und Handy: lange drücken) → „Schlachtfeld spielen“. Alle Landstreitkräfte im Radius werden gelistet und nach Loyalität vorbelegt; Spieler sehen Teilnehmer aller Seiten, Werte nur der eigenen Seite, verborgene Einheiten gar nicht.'+(sbMode()==='sl'?'':' Ohne SL-Schlüssel nur lokal – Spieler sehen nichts.')+'</p>';
  if(!L.length)return h+'<p class="sum-note">Kein Schlachtfeld in Vorbereitung.</p>';if(!lvB(V1119.sel)||lvB(V1119.sel).status==='beendet')V1119.sel=L[L.length-1].id;
  h+='<div class="lv-liste">'+L.map(b=>'<button class="'+(b.id===V1119.sel?'on':'')+'" data-lv="sel" data-id="'+b.id+'">'+esc(b.name)+' <small>'+lvStatusT(b.status)+'</small></button>').join('')+'</div>';return h+lvSlForm(lvB(V1119.sel))}
 if(!sbOnline())return '<p class="v911-note">Live-Schlachten erscheinen im Web-Atlas nach der Anmeldung.</p>';
 let h='<p class="v911-note">Schlachtfelder in Vorbereitung. Ihr seht alle Seiten; Werte nur eurer eigenen. Ausrüstung und Unterstützung eurer Heere könnt ihr hier für die Schlacht anpassen – die Änderung gilt sofort und bleibt am Heer.</p>';
 return h+(L.length?L.map(lvSpKarte).join(''):'<p class="sum-note">Zurzeit kein Schlachtfeld.</p>')}
function lvSlForm(B){if(!B)return '';const R=lvR(),Sp=swListe(),S=B.seiten,ed=B.status==='vorbereitung';
 const sel=(d,cur,opts,extra)=>'<select data-lv="'+d+'"'+(extra||'')+'>'+opts.map(([v,l])=>'<option value="'+esc(String(v))+'"'+(String(v)===String(cur)?' selected':'')+'>'+esc(l)+'</option>').join('')+'</select>';
 let h='<div class="sb-card lv-card" data-id="'+B.id+'"><div class="sb-grid">'
  +'<label>Name <input type="text" data-lv="name" value="'+esc(B.name)+'"></label>'
  +'<label>Ort <span>'+esc(B.ortN)+' · '+esc(B.shard)+'</span></label>'
  +'<label>Radius <input type="number" min="1" max="'+R.radMax+'" data-lv="rad" value="'+B.rad+'" style="width:70px"> km <button class="minor" data-lv="suchen">Neu suchen</button></label>'
  +'<label>Scaling <input type="number" min="'+R.sc[0]+'" max="'+R.sc[1]+'" data-lv="sc" value="'+B.sc+'" style="width:60px"> → 1 Icon = '+fmt(B.sc*100)+' Köpfe</label>'
  +'<label>Raster <input type="number" min="8" max="'+R.grMax[0]+'" data-lv="grc" value="'+B.gr[0]+'" style="width:60px"> × <input type="number" min="6" max="'+R.grMax[1]+'" data-lv="grr" value="'+B.gr[1]+'" style="width:60px"> Felder · 1 Feld = 50 ft</label>'
  +'<label>Status <b>'+lvStatusT(B.status)+'</b></label></div>';
 h+='<div class="v7sub">Seiten (höchstens '+R.seitenMax+', alle verfeindet)</div>';
 S.forEach((s,i)=>{h+='<div class="sb-row lv-seite"><span class="lv-sw" style="background:'+lvFarbe(s.c)+'"></span><input type="text" data-lv="sn" data-s="'+i+'" value="'+esc(s.n)+'" style="width:170px"> '
  +sel('sf',s.c,R.farben.map((f,j)=>[j,f[1]]),' data-s="'+i+'"')+' <label class="check"><input type="radio" name="lvsp_'+B.id+'" data-lv="sp" data-s="'+i+'"'+(s.sp?' checked':'')+'> Spielerseite</label>'
  +(S.length>2?' <button class="minor" data-lv="sweg" data-s="'+i+'">Seite entfernen</button>':'')+'</div>'});
 if(S.length<R.seitenMax)h+='<div class="sb-row"><button class="minor" data-lv="sneu">+ Seite</button></div>';
 const fuOpt=[['SL','Spielleitung']].concat(Sp.map(p=>[p.benutzer,p.name])),seOpt=[[-1,'– keiner Seite –']].concat(S.map((s,i)=>[i,s.n]));
 const teilHtml=t=>{const F=sbFind(t.key),A=lvArten(t,B),own=lvOwner(t.key),hh=(sbD().h||{})[t.key]||{},K=A.reduce((s,g)=>s+g.K,0),sp=S[t.s]&&S[t.s].sp;
  let x='<div class="lv-teil'+(t.hid?' lv-hid':'')+'"><div class="sb-row"><b>'+esc(F.o?sbName(F.kind,F.o):t.key)+'</b> · '+fmt(K)+' Köpfe'+(own?' · gehört '+esc(sbSpName(own)):'')+(F.o&&F.o.loyalty?' · '+esc(F.o.loyalty):'')
   +' · Seite '+sel('ts',t.s,seOpt,' data-k="'+esc(t.key)+'"')+' · Führung '+sel('fu',t.fu||'SL',fuOpt,' data-k="'+esc(t.key)+'"')
   +(sp?'':' <label class="check"><input type="checkbox" data-lv="hid" data-k="'+esc(t.key)+'"'+(t.hid?' checked':'')+'> verborgen</label>')+' <button class="minor" data-lv="weg" data-k="'+esc(t.key)+'">Entfernen</button></div>';
  if(hh.xsp)x+='<div class="sb-row lv-xsp">Ausrüstung/Unterstützung geändert von '+esc(sbSpName(hh.xsp.b))+' ('+new Date(hh.xsp.t).toLocaleString('de-DE')+') <button class="minor" data-lv="xreset" data-k="'+esc(t.key)+'">Zurücksetzen</button></div>';
  x+='<div class="sb-wrap"><table class="wkl-table sb-t lv-t"><thead><tr><th>Truppenart</th><th>Köpfe</th><th title="Einheiten zu höchstens 100 Köpfen">Grundeinh.</th><th>Icons</th><th>Köpfe/Icon</th><th>f</th>'+LV_KOPF+'</tr></thead><tbody>'
   +A.map(g=>'<tr><td>'+esc(sbArtName(g.ai))+'</td><td>'+fmt(g.K)+'</td><td>'+g.n+'</td><td><input type="number" min="1" max="999" data-lv="ic" data-k="'+esc(t.key)+'" data-ai="'+g.ai+'" value="'+g.ic+'" style="width:56px"'+(g.ic!==g.def?' class="lv-man" title="Vorgabe '+g.def+'"':'')+'></td><td>'+fmt(Math.round(g.K/g.ic))+'</td><td>'+sbNum(g.f,2)+'</td>'+lvZeileW(g.Ws)+'</tr>').join('')+'</tbody></table></div></div>';return x};
 S.forEach((s,i)=>{const T=B.teil.filter(t=>t.s===i);h+='<div class="lv-side" style="--c:'+lvFarbe(s.c)+'"><div class="v7sub">'+esc(s.n)+(s.sp?' · Spielerseite':'')+' · '+T.length+' Streitkräfte</div>'+(T.length?T.map(teilHtml).join(''):'<p class="sum-note">Noch keine Streitkraft.</p>')+'</div>'});
 const U=B.teil.filter(t=>!(t.s>=0&&t.s<S.length));h+='<div class="lv-side" style="--c:#8a7a5a"><div class="v7sub">Im Radius, keiner Seite zugeordnet · '+U.length+'</div>'+(U.length?U.map(teilHtml).join(''):'<p class="sum-note">Keine.</p>')+'</div>';
 h+='<datalist id="lvKand">'+sbKandidaten().map(([k,l])=>'<option value="'+esc(l)+'">').join('')+'</datalist><div class="sb-row"><input list="lvKand" data-lv="such" placeholder="Weitere Streitkraft hinzufügen (Name, Scherbe)" style="min-width:300px"> <button class="minor" data-lv="add">Hinzufügen</button></div>';
 h+='<div class="sb-row lv-fuss"><button disabled title="Folgt mit Etappe 3">Aufstellung starten</button> <span class="sum-note">Schlachtfeld-Editor (Terrain, Startzonen) folgt mit Etappe 2, Aufstellung mit Etappe 3.</span> '
  +(V1119.del===B.id?'<button class="minor lv-del" data-lv="del2">Wirklich löschen</button> <button class="minor" data-lv="del0">Abbrechen</button>':'<button class="minor" data-lv="del">Schlachtfeld löschen</button>')+'</div>';
 return h+'</div>'}
function lvSpKarte(P){const ich=v1095Ich(),S=P.seiten||[];let h='<div class="sb-card lv-card"><div class="sb-kopf"><b>'+esc(P.name)+'</b> · '+esc(P.ortN)+' · '+esc(P.shard)+' · Radius '+P.rad+' km · '+lvStatusT(P.status)+' · Scaling '+P.sc+' (1 Icon = '+fmt(P.sc*100)+' Köpfe)</div>';
 S.forEach((s,i)=>{const T=(P.teil||[]).filter(t=>t.s===i);h+='<div class="lv-side" style="--c:'+lvFarbe(s.c)+'"><div class="v7sub">'+esc(s.n)+(s.sp?' · eure Seite':'')+' · '+T.length+' Streitkräfte</div>';
  for(const t of T){const mein=t.own===ich||t.fu===ich;h+='<div class="lv-teil"><div class="sb-row"><b>'+esc(t.name)+'</b> · '+fmt(t.K)+' Köpfe'+(t.own?' · '+esc(sbSpName(t.own)):'')+(t.fu&&t.fu!=='SL'&&t.fu!==t.own?' · geführt von '+esc(sbSpName(t.fu)):'')+'</div>';
   if(s.sp&&t.w)h+='<div class="sb-wrap"><table class="wkl-table sb-t lv-t"><thead><tr><th>Truppenart</th><th>Icons</th><th>Köpfe/Icon</th><th>f</th>'+LV_KOPF+'</tr></thead><tbody>'+t.w.map(([ai,n,f,W],j)=>{const a=(t.arten||[])[j]||[ai,0,1];return '<tr><td>'+esc(sbArtName(ai))+'</td><td>'+a[2]+'</td><td>'+fmt(Math.round(a[1]/a[2]))+'</td><td>'+sbNum(f,2)+'</td>'+lvZeileW(W)+'</tr>'}).join('')+'</tbody></table></div>';
   else h+='<div class="sum-note">'+(t.arten||[]).map(([ai,K,ic])=>esc(sbArtName(ai))+' '+ic+' Icon'+(ic===1?'':'s')).join(' · ')+'</div>';
   if(s.sp&&mein&&t.v&&P.status==='vorbereitung'){const g=V1119.gesendet[P.id+'|'+t.key],wart=g&&!(t.xsp&&t.xsp.t>=g);const auf=V1119.offen[P.id+'|'+t.key];
    h+='<div class="sb-row"><button class="minor" data-lvs="aus" data-id="'+P.id+'" data-k="'+esc(t.key)+'">'+(auf?'Ausrüstung schließen':'Ausrüstung und Unterstützung anpassen')+'</button>'+(wart?' <span class="sum-note">Gesendet – wird übernommen, sobald die Spielleitung online ist.</span>':t.xsp&&t.xsp.b===ich?' <span class="sum-note">Deine Änderung gilt.</span>':'')+'</div>';
    if(auf){const I={key:t.key,kind:'army',pi:t.pi,v:t.v,a:t.a,x:t.x||{},K:t.K0||t.K};h+='<div class="lv-aus sx-box" data-id="'+P.id+'" data-k="'+esc(t.key)+'">'+sxForm(I,'sxl')+'<div class="sb-row"><button data-lvs="senden" data-id="'+P.id+'" data-k="'+esc(t.key)+'">Übernehmen</button></div></div>'}}
   h+='</div>'}
  h+='</div>'});return h+'</div>'}
/* ---------------- Spielersicht veröffentlichen (SL) */
function lvPubB(B){const S=B.seiten,D=sbD();return {id:B.id,name:B.name,status:B.status,shard:B.shard,xy:B.xy,rad:B.rad,ortN:B.ortN,sc:B.sc,gr:B.gr,t:B.t,seiten:S.map(s=>({n:s.n,c:s.c,sp:s.sp?1:0})),
 teil:B.teil.filter(t=>t.s>=0&&t.s<S.length&&!t.hid).map(t=>{const F=sbFind(t.key),sp=S[t.s].sp,A=lvArten(t,B),o={key:t.key,name:F.o?sbName(F.kind,F.o):t.key,s:t.s,fu:t.fu||'SL',own:lvOwner(t.key),K:A.reduce((s,g)=>s+g.K,0),arten:A.map(g=>[g.ai,g.K,g.ic])};
  if(sp){o.w=A.map(g=>[g.ai,g.n,Math.round(g.f*1000)/1000,g.Ws]);if(F.kind==='army'){const I=sbIn(F.kind,F.o);if(I){o.v=I.v;o.a=I.a;o.x=I.x||{};o.pi=I.pi;o.K0=I.K}}const h=(D.h||{})[t.key];if(h&&h.xsp)o.xsp={b:h.xsp.b,t:h.xsp.t}}return o})}}
function lvPubPlan(){clearTimeout(V1119.pubT);V1119.pubT=setTimeout(lvPubWrite,1200)}
async function lvPubWrite(){if(sbMode()!=='sl')return;const D=sbD();const L=(D.lv||[]).filter(b=>b.status!=='beendet').map(lvPubB);
 try{await v1097Mod(V1115_T,'schlachten/live.json',sbTok(),()=>({v:1,t:Date.now(),b:L}),'Live-Schlacht · Spielleitung');V1115.err=''}catch(e){V1115.err='Live-Schlacht nicht veröffentlicht: '+(e.message||e)}}
/* ---------------- Ausrüstungswünsche der Spieler übernehmen (SL) */
function lvXPruef(key,x){const D=sbD(),h=D.h[key],M=sxMaps();if(!h||!M||!x||typeof x!=='object')return null;const F=sbFind(key),I=sbIn('army',F.o);if(!I)return null;const [na,nu]=sxSlots(I.v),arten=h.a.map(z=>z[0]),out={};
 for(const [ai,o] of Object.entries(x)){if(!arten.includes(+ai)||!o)continue;const kat=new Set(),aus=[],unt=[];
  for(const k of (o.aus||[]).slice(0,na)){const it=M.A[k];if(it&&it.g.includes(+ai)&&!kat.has(it.kat)&&!aus.includes(k)){aus.push(k);kat.add(it.kat)}}
  for(const k of (o.unt||[]).slice(0,nu)){if(String(k).startsWith('art:')){const b=+String(k).slice(4);if(arten.includes(b)&&b!==+ai&&M.AU[b]&&!unt.includes(k))unt.push(k)}else{const it=M.U[k];if(it&&it.g.includes(+ai)&&!unt.includes(k))unt.push(k)}}
  out[ai]={aus,unt}}return out}
function lvUebernehmen(ben,lv){const D=sbD();let n=0;for(const [bid,e] of Object.entries(lv||{})){const B=(D.lv||[]).find(b=>b.id===bid);if(!B||B.status!=='vorbereitung'||!e||!e.x)continue;B.xa=B.xa||{};
 for(const [key,w] of Object.entries(e.x)){const t=B.teil.find(z=>z.key===key),tt=+((w&&w.t)||0);if(!t||!key.startsWith('army:')||!w||!w.x)continue;const S=B.seiten[t.s];if(!S||!S.sp||t.hid)continue;
  if(lvOwner(key)!==ben&&t.fu!==ben)continue;if((B.xa[key]||0)>=tt)continue;const h=D.h[key],x=lvXPruef(key,w.x);B.xa[key]=tt;if(!h||!x)continue;
  h.xsp={b:ben,t:tt,alt:h.xsp?h.xsp.alt:JSON.parse(JSON.stringify(h.x||{}))};h.x=x;h.man=1;n++}}return n}
async function lvSlTick(){const D=sbD();if(sbMode()!=='sl'||!(D.lv||[]).some(b=>b.status==='vorbereitung'))return false;let L;try{L=await swDir(V1115_T,'schlachten')}catch(e){return false}let n=0;
 for(const f of L){const m=/^(.+)\.json$/.exec(f.name||'');if(!m||m[1]==='sl'||m[1]==='live')continue;if(V1119.shas[f.name]===f.sha)continue;try{const o=await sbGet('schlachten/'+f.name);V1119.shas[f.name]=f.sha;if(o&&o.lv)n+=lvUebernehmen(m[1],o.lv)}catch(e){}}
 if(n){v7Dirty++;await lvPubWrite();status(n+' Ausrüstungsänderung'+(n===1?'':'en')+' der Spieler übernommen – Arbeitsstand speichern.')}return n>0}
async function lvSpLaden(){const alt=V1119.pub&&V1119.pub.t;try{const o=await sbGet('schlachten/live.json');if(o)V1119.pub=o}catch(e){}lvMapDraw();return (V1119.pub&&V1119.pub.t)!==alt}
async function lvTick(){if(!sbOnline())return;let neu=false;try{neu=sbMode()==='sl'?await lvSlTick():await lvSpLaden()}catch(e){V1115.err=String(e.message||e)}
 if(neu&&V1115.sub==='live'&&!Object.values(V1119.offen).some(Boolean))sbRender()}
{const _t=sbTimer;sbTimer=function(on){_t.apply(this,arguments);clearInterval(V1119.timer);V1119.timer=null;if(on&&sbOnline())V1119.timer=setInterval(()=>{if(V1115.sub==='live'&&!document.hidden)lvTick()},3000)}}
/* ---------------- Bedienung */
function lvAendern(B,fn,pub){fn(B);v7Dirty++;if(pub!==false)lvPubPlan();sbRender();lvMapDraw()}
async function lvAktion(d,el){const B=lvB(d.id||V1119.sel);if(d.lv==='sel'){V1119.sel=d.id;V1119.del=null;sbRender();return}if(!B)return;const R=lvR();
 switch(d.lv){
  case 'name':return lvAendern(B,b=>{b.name=el.value.trim()||b.name});
  case 'rad':return lvAendern(B,b=>{b.rad=Math.max(1,Math.min(R.radMax,Math.round(+el.value||b.rad)))},false);
  case 'suchen':{const F=lvFind(B.shard,B.xy,B.rad);let n=0;for(const x of F){if(lvDoppelt(B,x.key))continue;const own=lvOwner(x.key);B.teil.push({key:x.key,s:own?0:lvSeite(sbFind(x.key).o),hid:0,fu:own||'SL',ic:{}});n++}
   return lvAendern(B,()=>{status(n?n+' weitere Streitkräfte im Radius aufgenommen.':'Keine weiteren Streitkräfte im Radius.')})}
  case 'sc':return lvAendern(B,b=>{b.sc=Math.max(R.sc[0],Math.min(R.sc[1],Math.round(+el.value||1)));for(const t of b.teil)t.ic={}})
  case 'grc':return lvAendern(B,b=>{b.gr[0]=Math.max(8,Math.min(R.grMax[0],Math.round(+el.value||b.gr[0])))});
  case 'grr':return lvAendern(B,b=>{b.gr[1]=Math.max(6,Math.min(R.grMax[1],Math.round(+el.value||b.gr[1])))});
  case 'sn':return lvAendern(B,b=>{b.seiten[+d.s].n=el.value.trim()||b.seiten[+d.s].n});
  case 'sf':return lvAendern(B,b=>{b.seiten[+d.s].c=+el.value});
  case 'sp':return lvAendern(B,b=>{b.seiten.forEach((s,i)=>s.sp=i===+d.s?1:0);for(const t of b.teil)if(t.s===+d.s)t.hid=0});
  case 'sneu':return lvAendern(B,b=>{if(b.seiten.length<R.seitenMax){const used=new Set(b.seiten.map(s=>s.c));b.seiten.push({n:'Seite '+(b.seiten.length+1),c:R.farben.findIndex((f,i)=>!used.has(i)),sp:0})}});
  case 'sweg':return lvAendern(B,b=>{const i=+d.s;if(b.seiten.length<=2)return;const war=b.seiten[i].sp;b.seiten.splice(i,1);for(const t of b.teil){if(t.s===i)t.s=-1;else if(t.s>i)t.s--}if(war)b.seiten[0].sp=1});
  case 'ts':return lvAendern(B,b=>{const t=b.teil.find(z=>z.key===d.k);if(t){t.s=+el.value;if(t.s>=0&&b.seiten[t.s].sp)t.hid=0}});
  case 'fu':return lvAendern(B,b=>{const t=b.teil.find(z=>z.key===d.k);if(t)t.fu=el.value});
  case 'hid':return lvAendern(B,b=>{const t=b.teil.find(z=>z.key===d.k);if(t)t.hid=el.checked&&!(b.seiten[t.s]&&b.seiten[t.s].sp)?1:0});
  case 'ic':return lvAendern(B,b=>{const t=b.teil.find(z=>z.key===d.k);if(t){const v=Math.max(1,Math.min(999,Math.round(+el.value||1)));t.ic=t.ic||{};t.ic[d.ai]=v}});
  case 'weg':return lvAendern(B,b=>{b.teil=b.teil.filter(z=>z.key!==d.k)});
  case 'add':{const inp=el.closest('.lv-card').querySelector('[data-lv="such"]'),k=sbKandFind(inp&&inp.value);if(!k){status('Streitkraft aus der Liste wählen.',true);return}
   if(lvDoppelt(B,k)){status('Diese Streitkraft ist schon dabei (auch über ihre über- oder untergeordnete Einheit).',true);return}const own=lvOwner(k);return lvAendern(B,b=>{b.teil.push({key:k,s:own?0:lvSeite(sbFind(k).o),hid:0,fu:own||'SL',ic:{}})})}
  case 'xreset':{const h=(sbD().h||{})[d.k];if(!h||!h.xsp)return;return lvAendern(B,()=>{h.x=h.xsp.alt||{};delete h.xsp;status('Ausrüstung und Unterstützung zurückgesetzt.')})}
  case 'del':V1119.del=B.id;sbRender();return;case 'del0':V1119.del=null;sbRender();return;
  case 'del2':{const D=sbD();D.lv=(D.lv||[]).filter(b=>b.id!==B.id);V1119.del=null;V1119.sel=null;v7Dirty++;lvPubPlan();sbRender();lvMapDraw();status('Schlachtfeld gelöscht.');return}}}
async function lvSpAktion(d){const P=lvB(d.id),key=d.k,ich=v1095Ich();if(!P||!ich)return;const k=P.id+'|'+key;
 if(d.lvs==='aus'){V1119.offen[k]=!V1119.offen[k];sbRender();return}
 if(d.lvs==='senden'){const box=document.querySelector('.lv-aus[data-id="'+P.id+'"][data-k="'+CSS.escape(key)+'"]'),t=(P.teil||[]).find(z=>z.key===key);if(!box||!t)return;const q=sxLesen(box,'sxl',(t.a||[]).map(z=>z[0]));
  if(q.fehler){status(q.fehler,true);return}const tt=Date.now();
  try{await v1097Mod(V1115_T,'schlachten/'+ich+'.json',sbTok(),o=>{o=o&&o.b?o:{v:1,b:{}};o.lv=o.lv||{};const e=o.lv[P.id]=o.lv[P.id]||{x:{}};e.x[key]={x:q.x,t:tt};o.t=tt;return o},'Live-Schlacht · '+v1095Wer());
   V1119.gesendet[k]=tt;V1119.offen[k]=false;t.x=q.x;status('Ausrüstung gesendet – gilt, sobald die App der Spielleitung sie übernimmt (wenige Sekunden).')}catch(e){status('Speichern nicht möglich: '+(e.message||e),true)}sbRender()}}
function lvInit(){const root=$('tablesView');if(!root||root._lv)return;root._lv=1;
 root.addEventListener('click',e=>{if(typeof V1M==='undefined'||V1M.top!=='schlachten')return;const x=e.target.closest&&e.target.closest('[data-lv],[data-lvs],[data-lvr]');if(!x||x.tagName!=='BUTTON')return;e.preventDefault();const d=x.dataset;
  if(d.lvr){const N=V1115.neu;if(!N)return;const F=sbFind(d.k);N[d.lvr].push({key:d.k,K:sbHeads(F.kind,F.o)});if(d.lvr==='W')N.wuerfler=null;sbRender();return}
  if(d.lvs){lvSpAktion(d);return}lvAktion(d,x)});
 root.addEventListener('change',e=>{if(typeof V1M==='undefined'||V1M.top!=='schlachten')return;const x=e.target,d=x.dataset||{};if(!d.lv||x.tagName==='BUTTON'||d.lv==='such')return;V1115.pend=false;lvAktion(d,x)});
 const css=document.createElement('style');css.textContent='.lv-liste{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.lv-liste button.on{outline:2px solid #d6a72c}.lv-liste small{opacity:.7}.lv-side{border-left:4px solid var(--c);padding:2px 0 2px 8px;margin:8px 0}'
  +'.lv-teil{margin:6px 0;padding:4px 0;border-top:1px solid rgba(120,100,60,.25)}.lv-hid{opacity:.6}.lv-t input{padding:1px 4px}.lv-man{outline:2px solid #d6a72c}.lv-sw{display:inline-block;width:14px;height:14px;border-radius:50%;border:1px solid #2b1e16;vertical-align:-2px;margin-right:4px}'
  +'.lv-xsp{color:#7a4a12;font-size:12.5px}.lv-fuss{margin-top:10px}.lv-del{color:#8a2d23}.lv-menu{border-bottom:1px solid rgba(120,100,60,.35);margin:4px 0 6px;padding-bottom:4px}.lv-menu .lv-rad{display:block;font-size:12.5px;margin:4px 6px}.lv-menu .lv-rad input{width:62px}'
  +'.lv-card .sb-grid label{display:flex;flex-direction:row;gap:6px;align-items:center;flex-wrap:wrap;justify-content:flex-start;text-align:left}.lv-card{text-align:left}.lv-card select,.lv-menu input{width:auto!important;max-width:100%;min-width:0}.lv-card .sb-row input[type=text]{width:auto}.lv-t td,.lv-t th{text-align:center}.lv-t td:first-child,.lv-t th:first-child{text-align:left}';document.head.appendChild(css);
 if(sbMode()==='spieler')lvSpLaden();else lvMapDraw()}
setTimeout(lvInit,1800);
