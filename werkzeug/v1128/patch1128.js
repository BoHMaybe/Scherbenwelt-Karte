
/* ================================================================ V11.28 · Schiffskampf, Etappe 1 und 2
   Eigener Oberreiter „Schiffskampf“. Anlegen: Rechtsklick auf die Karte (Touch: lange drücken) → „Schiffskampf spielen“ mit Flotten und Armadas im Radius.
   Vorbereitung (SL): zwei verfeindete Seiten, Unterreiter Flotte (je Schiff Seite, Steuerung, verborgen; Sammelschalter je Flotte und Geschwader),
   Spielerschiffe aus den Spielerbögen (Meldung durch Spieler, Bestätigung durch SL), Ersatzschiffe nach Typ und Größe, Ausrüstung aller Schiffe vor Beginn.
   NSC-Bögen entstehen aus den Flottendaten (Bewaffnung V11.27, Module) und werden nicht gespeichert; geänderte Ausrüstung liegt nur am Gefecht.
   Editor (Etappe 2): Quadratraster, Gelände des Schiffskampfs, Scherbenland im Stil der Scherbe, Gebäude nur auf Land (Häfen am Rand), Geschützgebäude
   mit Waffen, Wetter (Miral-/Leerensturm, Nacht, Dämmerung, Sternstaub, Asche, Funken), Vorlagen. Regeln, Texte und Kataloge: atlas.schlacht.r.see.
   Online (scherbenwelt-tisch): schlachten/schiffe/sl.json (SL: Spielersicht), schlachten/<benutzer>.json Feld se (Spieler: gemeldete Schiffe). */
const V1128={sel:null,sub:'gef',pub:null,pubT:null,shas:{},timer:null,layer:null,ring:null,del:null,qZ:0,mod:null,spAns:'',mein:{},cache:{},vorlN:'',vorl:'',busy:false,err:''};
const SE_PUB='schlachten/schiffe/sl.json',SE_Q=40,SE_O=4,SE_GR=['I – Klein','II – Mittel','III – Groß'];
function seR(){const R=sbR();return R&&R.see||null}
function seL(){const D=sbD();if(!D)return [];if(sbSl())return D.se||(D.se=[]);return (V1128.pub&&V1128.pub.b)||[]}
function seB(id){return seL().find(b=>b.id===id)||null}
function seQ(){const E=typeof V1120!=='undefined'&&V1120.E;return V1128.qZ>0||!!(E&&/^SK/.test(String(E.bid)))}
function seMit(fn){V1128.qZ++;try{return fn()}finally{V1128.qZ--}}
function seFarbe(i){const F=(seR()||{}).farben||[['#2f6b4f','']];return (F[i]||F[0])[0]}
function seGrI(x){const s=String(x||'');return s.startsWith('III')?2:s.startsWith('II')?1:0}
function seTypId(n){const S=v1086Sys();if(!S)return null;if(!V1128.typ){V1128.typ={};for(const t of S.ships)V1128.typ[t.n]=t.id}return V1128.typ[n]||null}
function seTypN(id){const t=v1086Ship(id);return t?t.n:id}
/* ---------------- Flotten und Armadas */
function seFind(sh,xy,rad){const out=[],km=lvKm(sh);
 for(const kind of ['fleet','armada']){const M=typeof forceIndex!=='undefined'&&forceIndex[kind];if(!M)continue;
  for(const o of M.values()){let s2=o.shard;try{s2=v8Shard(o)}catch(e){}if(s2!==sh)continue;let p=null;try{p=forcePos(o)}catch(e){}if(!p)continue;
   const d=Math.hypot(p[0]-xy[0],p[1]-xy[1])*km;if(d<=rad)out.push({key:kind+':'+o.id,d})}}return out.sort((a,b)=>a.d-b.d)}
function seForce(key){const i=key.indexOf(':'),k=key.slice(0,i),id=key.slice(i+1);const o=typeof forceIndex!=='undefined'&&forceIndex[k]&&forceIndex[k].get(id);return {kind:k,id,o:o||null}}
function seForceN(key){const F=seForce(key);return F.o?F.o.name:key}
function seModNamen(txt,sep){return String(txt||'').split(sep).map(x=>x.trim()).filter(Boolean)}
function seSchiffe(key){if(V1128.cache[key])return V1128.cache[key];const F=seForce(key),o=F.o,out=[];if(!o)return out;
 if(F.kind==='fleet')(o.ships||[]).forEach((r,i)=>out.push({k:key+':'+i,n:r[0],typ:seTypId(r[1]),typN:r[1],gr:seGrI(r[2]),kap:r[3]||'',wl:(o.wl||[])[i]||{},mod:seModNamen(r[12],/[,;]/),sq:null}));
 else (o.squads||[]).forEach((q,qi)=>(q.ships||[]).forEach((r,i)=>out.push({k:key+':'+qi+':'+i,n:r[2],typ:seTypId(r[4]),typN:r[4],gr:seGrI(r[5]),kap:r[8]||'',wl:(q.wl||[])[i]||{},mod:seModNamen(r[20],/;/),sq:qi,sqN:(q.id||('Geschwader '+(qi+1)))+(q.cmdr?' · '+q.cmdr:'')})));
 return V1128.cache[key]=out.filter(x=>x.typ)}
function seSchiff(k){const p=k.split(':');const key=p[0]+':'+p[1];return seSchiffe(key).find(x=>x.k===k)||null}
function seSeite(o){return lvSeite(o)}
/* ---------------- Bögen: NSC aus den Daten (nicht gespeichert), Spielerschiffe, Ersatzschiffe */
function seWaffen(typ,gr,wl){const t=v1086Ship(typ);if(!t)return {};const sz=t.sizes[gr]||t.sizes[0],slots=v1086Slots(sz),W=v1086Sys().weapons,out={};
 const setz=(p,L)=>{const used=new Set();for(const wi of L||[]){const w=W[wi];if(!w)continue;const sl=slots.find(x=>x.p===p&&x.k===w.p&&!used.has(x.key));if(sl){used.add(sl.key);out[sl.key]=w.n}}};
 setz('B',wl.B);setz('BM',wl.BM);setz('BB',wl.S);setz('SB',wl.S);setz('H',wl.H);return out}
function seModule(typ,gr,namen){const t=v1086Ship(typ);if(!t)return {};const sz=t.sizes[gr]||t.sizes[0],cap=sz.slots||{},out={},used={},MM=(seR()||{}).modMap||{};
 for(const n0 of namen||[]){const n=MM[n0]||n0,m=v1086M(n);if(!m)continue;const c=m.k;if((used[c]||0)+m.pl>(cap[c]||0))continue;if((out[c]||[]).includes(n))continue;used[c]=(used[c]||0)+m.pl;(out[c]=out[c]||[]).push(n)}return out}
function seBogenNsc(sh){const s=v1086New(sh.typ);s.id='nsc-'+sh.k;s.name=sh.n;s.kap=sh.kap||'';s.gr=sh.gr;s.waffen=seWaffen(sh.typ,sh.gr,sh.wl);s.module=seModule(sh.typ,sh.gr,sh.mod);s.notiz='';return s}
function seKopie(x){return JSON.parse(JSON.stringify(x))}
function seBogen(B,k){if(k.startsWith('eig:')){const e=(B.eig||[]).find(x=>'eig:'+x.b+':'+x.s.id===k);if(!e)return null;const s=seKopie(e.s);if(e.eq){s.waffen=seKopie(e.eq.waffen||{});s.module=seKopie(e.eq.module||{})}return s}
 if(k.startsWith('ers:')){const e=(B.ers||[]).find(x=>'ers:'+x.id===k);return e?seKopie(e.s):null}
 const sh=seSchiff(k);if(!sh)return null;const s=seBogenNsc(sh),x=(B.sch||{})[k];if(x&&x.eq){s.waffen=seKopie(x.eq.waffen||{});s.module=seKopie(x.eq.module||{})}return s}
function seSig(s){return JSON.stringify([s.typ,s.gr,s.waffen||{},s.module||{}])}
function seSpSeite(B){return (B.seiten||[]).findIndex(s=>s.sp)}
/* Teilnehmer: ausgewählte NSC-Schiffe, bestätigte Spielerschiffe, Ersatzschiffe (beide auf der Spielerseite) */
function seTeiln(B){const out=[],sp=seSpSeite(B);
 for(const [k,x] of Object.entries(B.sch||{})){if(!(x.s>=0&&x.s<B.seiten.length))continue;const sh=seSchiff(k);if(!sh)continue;out.push({k,s:x.s,fu:x.fu||'SL',hid:x.s!==sp&&x.hid?1:0,art:'nsc',n:sh.n,typ:sh.typ,gr:sh.gr,eq:x.eq?1:0})}
 for(const e of B.eig||[])if(e.ok&&sp>=0)out.push({k:'eig:'+e.b+':'+e.s.id,s:sp,fu:e.b,own:e.b,hid:0,art:'eig',n:e.s.name,typ:e.s.typ,gr:e.s.gr,eq:e.eq?1:0});
 for(const e of B.ers||[])if(sp>=0)out.push({k:'ers:'+e.id,s:sp,fu:e.b,own:e.b,hid:0,art:'ers',n:e.s.name,typ:e.s.typ,gr:e.s.gr,eq:0});return out}
/* ---------------- Anlegen */
function seNeu(sh,xy,rad){const D=sbD(),R=seR(),F=seFind(sh,xy,rad),c=lvNear(sh,xy),ortN=c?c.name:sh;D.seSeq=(D.seSeq||0)+1;
 const B={id:'SK'+D.seSeq,see:1,name:'Schiffskampf bei '+ortN,art:'spielen',status:'vorbereitung',shard:sh,xy:[Math.round(xy[0]*10)/10,Math.round(xy[1]*10)/10],rad,ortN,t:Date.now(),
  gr:R.gr.slice(),seiten:[{n:'Widerstand',c:0,sp:1},{n:'Gegenseite',c:1,sp:0}],teil:[],sch:{},eig:[],ers:[],xa:{}};
 for(const x of F){const s=seSeite(seForce(x.key).o);B.teil.push({key:x.key,s});if(s>=0)for(const q of seSchiffe(x.key))B.sch[q.k]={s,fu:'SL',hid:0}}
 (D.se=D.se||[]).push(B);v7Dirty++;V1128.sel=B.id;V1128.sub='gef';sePubPlan();seOpen();seMapDraw();
 status('Schiffskampf „'+B.name+'“ angelegt: '+F.length+' Flotten/Armadas im Radius, '+Object.keys(B.sch).length+' Schiffe einer Seite zugeordnet – Arbeitsstand speichern.');return B}
/* ---------------- Karte: Kontextmenü und Kreise */
if(typeof v9bMenu==='function'){const _m=v9bMenu;v9bMenu=function(ev,tg){_m.apply(this,arguments);try{const m=$('v9bMenu'),R=seR();if(!m||!sbSl()||!R||typeof activeShard==='undefined'||activeShard==='Welt'||!(atlas.scale||{})[activeShard])return;
 const xy=lvMenuXY(tg);if(!xy)return;const F=seFind(activeShard,xy,R.rad),n=F.reduce((s,x)=>s+seSchiffe(x.key).length,0),c=lvNear(activeShard,xy);
 const ziel=m.querySelector('.lv-menu')||m.querySelector('.v9b-mh');const html='<div class="lv-menu se-menu" data-x="'+xy[0]+'" data-y="'+xy[1]+'"><div class="v9b-ms">Schiffskampf'+(c?' bei '+esc(c.name):'')+'</div><label class="lv-rad">Radius <input type="number" min="1" max="'+R.radMax+'" step="1" value="'+R.rad+'" data-sem="rad"> km · <span data-sem="n">'+F.length+' Flotten/Armadas · '+n+' Schiffe</span></label><button data-sem="spielen">Schiffskampf spielen</button></div>';
 if(ziel)ziel.insertAdjacentHTML('afterend',html);else m.insertAdjacentHTML('beforeend',html);const r=m.getBoundingClientRect();if(r.bottom>innerHeight-8)m.style.top=Math.max(8,innerHeight-r.height-8)+'px'}catch(e){console.warn('Schiffskampf-Menü',e)}}}
if(typeof v9bMenuClose==='function'){const _c=v9bMenuClose;v9bMenuClose=function(){_c.apply(this,arguments);seRing(null)}}
function seRing(xy,rad){try{if(V1128.ring){map.removeLayer(V1128.ring);V1128.ring=null}if(!xy)return;V1128.ring=L.circle(ll(xy),{radius:rad/lvKm(activeShard),color:'#24426b',weight:2,dashArray:'4 4',fillOpacity:.05,interactive:false}).addTo(map)}catch(e){}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-sem]');if(!b||b.tagName!=='BUTTON')return;e.preventDefault();e.stopPropagation();
 const box=b.closest('.se-menu');if(!box)return;const xy=[+box.dataset.x,+box.dataset.y],R=seR(),rad=Math.max(1,Math.min(R.radMax||200,+box.querySelector('[data-sem="rad"]').value||R.rad)),sh=activeShard;
 try{v9bMenuClose()}catch(x){}seNeu(sh,xy,rad)},true);
document.addEventListener('input',e=>{const t=e.target;if(!t.dataset||t.dataset.sem!=='rad')return;const box=t.closest('.se-menu');if(!box)return;const xy=[+box.dataset.x,+box.dataset.y],rad=Math.max(1,+t.value||1),F=seFind(activeShard,xy,rad);
 const n=box.querySelector('[data-sem="n"]');if(n)n.textContent=F.length+' Flotten/Armadas · '+F.reduce((s,x)=>s+seSchiffe(x.key).length,0)+' Schiffe';seRing(xy,rad)});
document.addEventListener('focusin',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.sem==='rad'){const box=t.closest('.se-menu');if(box)seRing([+box.dataset.x,+box.dataset.y],+t.value||1)}});
function seMapDraw(){try{if(typeof map==='undefined')return;if(!V1128.layer)V1128.layer=L.layerGroup().addTo(map);V1128.layer.clearLayers();
 for(const b of seL()){if(b.shard!==activeShard||b.status==='beendet'||!b.xy)continue;const km=lvKm(b.shard);
  L.circle(ll(b.xy),{radius:b.rad/km,color:'#24426b',weight:2,dashArray:'7 5',fillOpacity:.05}).bindTooltip('Schiffskampf: '+esc(b.name)+(b.status==='vorbereitung'?' (Vorbereitung)':''),{sticky:true})
   .on('click',()=>{V1128.sel=b.id;V1128.sub='gef';seOpen()}).addTo(V1128.layer)}}catch(e){console.warn('Schiffskämpfe Karte',e)}}
if(typeof renderForces==='function'){const _r=renderForces;renderForces=function(){const x=_r.apply(this,arguments);seMapDraw();return x}}
/* ---------------- Oberreiter */
function seOpen(){V1M.top='schiffskampf';v911Show();seRender();seTimer(true);if(sbOnline())seTick()}
{const _r=v911Render;v911Render=function(){const el=$('tablesBody');if(el&&typeof V1M!=='undefined'&&V1M.top==='schiffskampf'){seRender();return}return _r.apply(this,arguments)}}
{const _s=v911Show;v911Show=function(){_s.apply(this,arguments);const on=V1M.top==='schiffskampf';if($('tabSchiffskampf'))$('tabSchiffskampf').setAttribute('aria-selected',String(on));if(on){if($('tabTables'))$('tabTables').setAttribute('aria-selected','false');const h=document.querySelector('#tablesView h2');if(h)h.textContent='Schiffskampf'}seTimer(on)}}
{const _h=v911Hide;v911Hide=function(){_h.apply(this,arguments);if($('tabSchiffskampf'))$('tabSchiffskampf').setAttribute('aria-selected','false');seTimer(false)}}
function seTimer(on){clearInterval(V1128.timer);V1128.timer=null;if(on&&sbOnline())V1128.timer=setInterval(()=>{if(V1M.top==='schiffskampf'&&!document.hidden&&document.body.classList.contains('tables-mode'))seTick()},(seR()||{}).poll||5000)}
function seStatusT(s){return {vorbereitung:'Vorbereitung',aufstellung:'Aufstellung',laeuft:'Gefecht läuft',beendet:'Beendet'}[s]||s}
function seRender(){const el=$('tablesBody');if(!el||typeof V1M==='undefined'||V1M.top!=='schiffskampf')return;const a=document.activeElement;if(a&&el.contains(a)&&['INPUT','TEXTAREA','SELECT'].includes(a.tagName)&&V1128.pend)return;
 let h='';try{h=seHtml()}catch(e){console.warn('Schiffskampf',e);h='<p class="sb-err">Anzeige nicht möglich: '+esc(String(e.message||e))+'</p>'}el.innerHTML=h}
function seHtml(){const R=seR();if(!R||!v1086Sys())return '<p>Keine Daten für den Schiffskampf.</p>';let h=V1128.err?'<p class="sb-err">'+esc(V1128.err)+'</p>':'';
 if(sbSl()){const L=seL().filter(b=>b.status!=='beendet');h+='<p class="v911-note">'+esc(R.texte.sl)+(sbMode()==='sl'?'':' Ohne SL-Schlüssel nur lokal – Spieler sehen nichts.')+'</p>';
  if(!L.length)return h+'<p class="sum-note">Kein Schiffskampf in Vorbereitung.</p>';if(!seB(V1128.sel)||seB(V1128.sel).status==='beendet')V1128.sel=L[L.length-1].id;const B=seB(V1128.sel);
  h+='<div class="lv-liste">'+L.map(b=>'<button class="'+(b.id===V1128.sel?'on':'')+'" data-se="sel" data-id="'+b.id+'">'+esc(b.name)+' <small>'+seStatusT(b.status)+'</small></button>').join('')+'</div>';
  h+='<div class="v911-modes se-sub">'+[['gef','Gefecht'],['flotte','Flotte'],['spans','Spieleransicht']].map(([k,n])=>'<button data-se="sub" data-v="'+k+'" class="'+(V1128.sub===k?'on':'')+'">'+n+'</button>').join('')+'</div>';
  return h+(V1128.sub==='flotte'?seFlotteHtml(B):V1128.sub==='spans'?seSpAnsHtml(B):seSlForm(B))}
 if(!sbOnline())return h+'<p class="v911-note">Schiffskämpfe erscheinen im Web-Atlas nach der Anmeldung.</p>';
 const L=seL().filter(b=>b.status!=='beendet');h+='<p class="v911-note">'+esc(R.texte.sp)+'</p>';const ich=v1095Ich();
 return h+(L.length?L.map(P=>seSpKarte(P,ich,(V1086&&V1086.list)||[],false)).join(''):'<p class="sum-note">Zurzeit kein Schiffskampf.</p>')}
function seSel(d,cur,opts,extra){return '<select data-se="'+d+'"'+(extra||'')+'>'+opts.map(([v,l])=>'<option value="'+esc(String(v))+'"'+(String(v)===String(cur)?' selected':'')+'>'+esc(l)+'</option>').join('')+'</select>'}
function seZaehl(B){const n=[0,0];for(const t of seTeiln(B))if(t.s===0||t.s===1)n[t.s]++;return n}
function seSchiffZeile(t,farbe){return seIcon(t.typ,t.gr,farbe)+' '+esc(t.n)+' <small>'+esc(seTypN(t.typ))+' · '+SE_GR[t.gr]+'</small>'}
/* ---------------- SL: Gefecht */
function seSlForm(B){if(!B)return '';const R=seR(),S=B.seiten,Sp=swListe(),n=seZaehl(B),sp=seSpSeite(B);
 let h='<div class="sb-card lv-card se-card" data-id="'+B.id+'"><div class="sb-grid">'
  +'<label>Name <input type="text" data-se="name" value="'+esc(B.name)+'"></label><label>Ort <span>'+esc(B.ortN)+' · '+esc(B.shard)+'</span></label>'
  +'<label>Radius <input type="number" min="1" max="'+R.radMax+'" data-se="rad" value="'+B.rad+'" style="width:70px"> km <button class="minor" data-se="suchen">Neu suchen</button></label>'
  +'<label>Raster <input type="number" min="10" max="'+R.grMax[0]+'" data-se="grc" value="'+B.gr[0]+'" style="width:60px"> × <input type="number" min="8" max="'+R.grMax[1]+'" data-se="grr" value="'+B.gr[1]+'" style="width:60px"> Felder · Quadratraster</label>'
  +'<label>Status <b>'+seStatusT(B.status)+'</b></label></div>';
 h+='<div class="v7sub">Seiten (zwei, verfeindet)</div>';
 S.forEach((s,i)=>{h+='<div class="sb-row lv-seite"><span class="lv-sw" style="background:'+seFarbe(s.c)+'"></span><input type="text" data-se="sn" data-s="'+i+'" value="'+esc(s.n)+'" style="width:170px"> '
  +seSel('sf',s.c,R.farben.map((f,j)=>[j,f[1]]),' data-s="'+i+'"')+' <label class="check"><input type="radio" name="sesp_'+B.id+'" data-se="sp" data-s="'+i+'"'+(s.sp?' checked':'')+'> Spielerseite</label> · <b>'+n[i]+'</b> Schiffe</div>'});
 if(n[0]+n[1]>=R.warn)h+='<p class="se-warn">'+(n[0]+n[1])+' Schiffe im Gefecht – ab '+R.warn+' Schiffen wird das Spielfeld unübersichtlich und langsamer.</p>';
 h+='<div class="v7sub">Flotten und Armadas · Auswahl je Schiff im Unterreiter Flotte</div>';
 const seOpt=[[-1,'– keine Seite –']].concat(S.map((s,i)=>[i,s.n]));
 for(const t of B.teil){const L=seSchiffe(t.key),F=seForce(t.key),dab=L.filter(q=>(B.sch[q.k]||{}).s>=0).length;
  h+='<div class="sb-row se-teil"><b>'+esc(seForceN(t.key))+'</b> <small>'+(F.kind==='armada'?'Armada':'Flotte')+' · '+L.length+' Schiffe · '+esc((F.o&&F.o.loyalty)||'')+'</small> · Vorgabe-Seite '+seSel('ts',t.s,seOpt,' data-k="'+esc(t.key)+'"')
   +' · '+dab+' dabei <button class="minor" data-se="alle" data-k="'+esc(t.key)+'">Alle → Vorgabe-Seite</button> <button class="minor" data-se="weg" data-k="'+esc(t.key)+'">Entfernen</button></div>'}
 if(!B.teil.length)h+='<p class="sum-note">Keine Flotte im Radius.</p>';
 h+='<datalist id="seKand">'+seKandidaten().map(([k,l])=>'<option value="'+esc(l)+'">').join('')+'</datalist><div class="sb-row"><input list="seKand" data-se="such" placeholder="Weitere Flotte oder Armada (Name, Scherbe)" style="min-width:300px"> <button class="minor" data-se="add">Hinzufügen</button></div>';
 /* Spielerschiffe */
 const offen=(B.eig||[]).filter(e=>!e.ok).length;h+='<div class="v7sub">Spielerschiffe aus den Spielerbögen'+(offen?' · <span class="se-offen">'+offen+' zur Bestätigung</span>':'')+'</div>';
 h+=(B.eig||[]).length?(B.eig||[]).map(e=>{const k='eig:'+e.b+':'+e.s.id;return '<div class="sb-row se-z"><b>'+esc(sbSpName(e.b))+'</b>: '+seSchiffZeile({n:e.s.name,typ:e.s.typ,gr:e.s.gr})+' · '+(e.ok?'<span class="se-ok">bestätigt</span>':'<span class="se-offen">wartet</span>')+(e.eq?' · <span class="se-eq">Ausrüstung für das Gefecht geändert</span>':'')
  +' <button class="minor" data-se="bogen" data-k="'+esc(k)+'">Bogen</button> <button class="minor" data-se="aus" data-k="'+esc(k)+'">Ausrüstung</button> '+(e.ok?'<button class="minor" data-se="eigNein" data-k="'+esc(k)+'">Zurücknehmen</button>':'<button data-se="eigOk" data-k="'+esc(k)+'">Bestätigen</button>')+' <button class="minor" data-se="eigWeg" data-k="'+esc(k)+'">Ablehnen</button></div>'}).join(''):'<p class="sum-note">Noch keine Meldung. Spieler melden eigene Schiffe in ihrer Ansicht dieses Gefechts.</p>';
 /* Ersatzschiffe */
 h+='<div class="v7sub">Ersatzschiffe (für Spieler ohne eigenes Schiff; nur für dieses Gefecht)</div>';
 h+=(B.ers||[]).map(e=>'<div class="sb-row se-z"><b>'+esc(sbSpName(e.b))+'</b>: '+seSchiffZeile({n:e.s.name,typ:e.s.typ,gr:e.s.gr})+' <button class="minor" data-se="bogen" data-k="ers:'+e.id+'">Bogen</button> <button class="minor" data-se="aus" data-k="ers:'+e.id+'">Ausrüstung</button> <button class="minor" data-se="ersWeg" data-k="ers:'+e.id+'">Entfernen</button></div>').join('');
 const typOpt=['Zivile Schiffe','Handelsschiffe','Kriegsschiffe'].map(g=>'<optgroup label="'+g+'">'+v1086Sys().ships.filter(x=>x.g===g).map(x=>'<option value="'+x.id+'">'+esc(x.n)+'</option>').join('')+'</optgroup>').join('');
 h+='<div class="sb-row se-ers">'+seSel('ersB',Sp[0]&&Sp[0].benutzer,Sp.map(p=>[p.benutzer,p.name]))+' <select data-se="ersT">'+typOpt+'</select> '+seSel('ersG',1,SE_GR.map((g,i)=>[i,g]))+' <input type="text" data-se="ersN" placeholder="Name (frei)" style="width:150px"> <button class="minor" data-se="ersNeu">Ersatzschiff anlegen</button> <span class="sum-note">mit typischer Bewaffnung des Typs</span></div>';
 if(sp<0)h+='<p class="se-warn">Keine Spielerseite gewählt – Spielerschiffe und Ersatzschiffe gelten erst mit Spielerseite.</p>';
 /* Schlachtfeld */
 const F=B.feld,K=(R.kueste||{})[(F&&F.kueste)||((lvR()||{}).stilScherbe||{})[B.shard]]||{};
 h+='<div class="v7sub">Schlachtfeld · '+B.gr[0]+' × '+B.gr[1]+' Felder · Küste '+esc(K.n||'')+'</div><div class="sb-row"><span class="sum-note">'+(F?fdKurz(F):'noch leer')+(F&&F.frei?' · für Spieler sichtbar':' · für Spieler noch nicht sichtbar')+'</span> <button data-se="ed">Editor öffnen</button>'
  +(F?' <button class="minor" data-se="frei">'+(F.frei?'Für Spieler verbergen':'Für Spieler zeigen')+'</button>':'')+'</div>'+(F?'<div class="fd-mini">'+seMit(()=>fdMini(F,{sl:true,sides:B.seiten}))+'</div>':'');
 const VL=seVorlagen();h+='<div class="sb-row">'+(VL.length?'Vorlage '+seSel('vorl',V1128.vorl,VL.map(v=>[v.id,v.n+' ('+v.gr[0]+'×'+v.gr[1]+')']))+' <button class="minor" data-se="vorlLaden">Übernehmen</button> <button class="minor" data-se="vorlWeg">Löschen</button> · ':'')
  +(F?'<input type="text" data-se="vorlN" placeholder="Name der Vorlage" value="'+esc(V1128.vorlN)+'" style="width:170px"> <button class="minor" data-se="vorlSp">Als Schiffsvorlage speichern</button>':'')+'</div>';
 h+='<div class="sb-row lv-fuss"><button disabled title="Folgt mit Etappe 3">Aufstellung starten</button> <span class="sum-note">Aufstellung folgt mit Etappe 3, Autoschlacht als eigener Schritt.</span> '
  +(V1128.del===B.id?'<button class="minor lv-del" data-se="del2">Wirklich löschen</button> <button class="minor" data-se="del0">Abbrechen</button>':'<button class="minor" data-se="del">Schiffskampf löschen</button>')+'</div>';
 return h+'</div>'}
function seKandidaten(){const out=[];for(const kind of ['fleet','armada']){const M=typeof forceIndex!=='undefined'&&forceIndex[kind];if(!M)continue;for(const o of M.values())out.push([kind+':'+o.id,o.name+' · '+(kind==='armada'?'Armada':'Flotte')+' · '+(o.shard||'')])}return out}
function seKandFind(v){v=String(v||'').trim();if(!v)return null;const x=seKandidaten().find(([k,l])=>l===v||k===v);return x?x[0]:null}
/* ---------------- SL: Unterreiter Flotte */
function seFlotteHtml(B){if(!B)return '';const R=seR(),S=B.seiten,n=seZaehl(B),sp=seSpSeite(B),Sp=swListe();
 let h='<div class="sb-card lv-card se-card"><div class="sb-row"><b>'+esc(B.name)+'</b> · '+S.map((s,i)=>'<span class="lv-sw" style="background:'+seFarbe(s.c)+'"></span>'+esc(s.n)+': <b>'+n[i]+'</b>').join(' · ')+'</div>';
 if(n[0]+n[1]>=R.warn)h+='<p class="se-warn">'+(n[0]+n[1])+' Schiffe ausgewählt – ab '+R.warn+' Schiffen wird das Spielfeld unübersichtlich und langsamer.</p>';
 const fuOpt=[['SL','Spielleitung']].concat(Sp.map(p=>[p.benutzer,p.name]));
 const knopf=(k,q)=>'<span class="se-sam">'+S.map((s,i)=>'<button class="minor" data-se="sam" data-k="'+esc(k)+'"'+(q!=null?' data-q="'+q+'"':'')+' data-s="'+i+'">Alle → '+esc(s.n)+'</button>').join('')+'<button class="minor" data-se="sam" data-k="'+esc(k)+'"'+(q!=null?' data-q="'+q+'"':'')+' data-s="-1">Keine</button></span>';
 const zeile=q=>{const x=B.sch[q.k]||{s:-1},a=x.s>=0;return '<tr class="'+(a?'se-an':'')+'"><td>'+S.map((s,i)=>'<input type="checkbox" data-se="ss" data-k="'+esc(q.k)+'" data-s="'+i+'"'+(x.s===i?' checked':'')+' title="'+esc(s.n)+'">').join('</td><td>')+'</td><td>'+esc(q.n)+'</td><td>'+seIcon(q.typ,q.gr,x.s>=0?seFarbe(B.seiten[x.s].c):'#6b5a45')+' '+esc(q.typN)+'</td><td>'+SE_GR[q.gr]+'</td><td>'+esc(q.kap)+'</td>'
  +'<td>'+(a&&x.s===sp?seSel('fu',x.fu||'SL',fuOpt,' data-k="'+esc(q.k)+'"'):a?'Spielleitung':'')+'</td><td>'+(a&&x.s!==sp?'<input type="checkbox" data-se="hid" data-k="'+esc(q.k)+'"'+(x.hid?' checked':'')+'>':'')+'</td>'
  +'<td>'+(a?'<button class="minor" data-se="bogen" data-k="'+esc(q.k)+'">Bogen</button> <button class="minor'+(x.eq?' se-eqb':'')+'" data-se="aus" data-k="'+esc(q.k)+'">Ausrüstung'+(x.eq?' *':'')+'</button>':'')+'</td></tr>'};
 const kopf='<thead><tr>'+S.map(s=>'<th title="'+esc(s.n)+'"><span class="lv-sw" style="background:'+seFarbe(s.c)+'"></span></th>').join('')+'<th>Schiff</th><th>Typ</th><th>Größe</th><th>Kapitän</th><th>Steuerung</th><th>verborgen</th><th></th></tr></thead>';
 for(const t of B.teil){const L=seSchiffe(t.key),F=seForce(t.key),dab=L.filter(q=>(B.sch[q.k]||{}).s>=0).length,offen=V1128['f_'+t.key]!=null?V1128['f_'+t.key]:L.length<=40;
  h+='<details class="se-fl" data-k="'+esc(t.key)+'"'+(offen?' open':'')+'><summary><b>'+esc(seForceN(t.key))+'</b> <small>'+(F.kind==='armada'?'Armada':'Flotte')+' · '+L.length+' Schiffe · '+dab+' dabei</small></summary><div class="sb-row">'+knopf(t.key)+'</div>';
  if(F.kind==='armada'){const qs=[...new Set(L.map(q=>q.sq))];for(const qi of qs){const Q=L.filter(q=>q.sq===qi);h+='<div class="se-sq"><div class="sb-row"><b>'+esc(Q[0].sqN)+'</b> <small>'+Q.length+' Schiffe</small> '+knopf(t.key,qi)+'</div><div class="sb-wrap"><table class="wkl-table sb-t se-t">'+kopf+'<tbody>'+Q.map(zeile).join('')+'</tbody></table></div></div>'}}
  else h+='<div class="sb-wrap"><table class="wkl-table sb-t se-t">'+kopf+'<tbody>'+L.map(zeile).join('')+'</tbody></table></div>';h+='</details>'}
 if(!B.teil.length)h+='<p class="sum-note">Keine Flotte im Gefecht – im Unterreiter Gefecht hinzufügen.</p>';
 return h+'<p class="sum-note">Steuerung: Spieler können Schiffe der Spielerseite führen. Verborgene Schiffe sehen Spieler nicht. „Ausrüstung“ ändert Waffen und Module nur für dieses Gefecht; die Flottendaten bleiben unverändert.</p></div>'}
/* ---------------- Spielersicht (Veröffentlichung) */
function sePubB(B){const S=B.seiten,sp=seSpSeite(B),T=seTeiln(B).filter(t=>!t.hid);
 const o={id:B.id,name:B.name,status:B.status,shard:B.shard,xy:B.xy,rad:B.rad,ortN:B.ortN,gr:B.gr,t:B.t,seiten:S.map(s=>({n:s.n,c:s.c,sp:s.sp?1:0})),
  schiffe:T.map(t=>t.s===sp?{k:t.k,s:t.s,n:t.n,typ:t.typ,gr:t.gr,fu:t.fu,own:t.own||'',art:t.art,bog:(()=>{const b=seBogen(B,t.k);if(b){delete b.lauf;delete b.notiz}return b})()}:{k:'g'+seHash(t.k),s:t.s,typ:t.typ,gr:t.gr,art:'nsc'}),
  eig:(B.eig||[]).map(e=>({b:e.b,id:e.s.id,n:e.s.name,typ:e.s.typ,gr:e.s.gr,ok:e.ok?1:0}))};
 const f=fdPub(B.feld);if(f){o.feld=Object.assign(f,{q:1,kueste:B.feld.kueste,wetter:B.feld.wetter||null,gridO:B.feld.gridO});const ob={};for(const [k,x] of Object.entries(o.feld.ob||{})){const y=Object.assign({},x);delete y.wf;delete y.hs;ob[k]=y}o.feld.ob=ob}return o}
function seHash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(36)}
function sePubPlan(){clearTimeout(V1128.pubT);V1128.pubT=setTimeout(sePubWrite,1200)}
async function sePubWrite(){if(sbMode()!=='sl')return;const D=sbD();const L=(D.se||[]).filter(b=>b.status!=='beendet').map(sePubB);
 try{await v1097Mod(V1115_T,SE_PUB,sbTok(),()=>({v:1,t:Date.now(),b:L}),'Schiffskampf · Spielleitung');V1128.err=''}catch(e){V1128.err='Schiffskampf nicht veröffentlicht: '+(e.message||e)}}
/* Spieler- bzw. Vorschaukarte */
function seSpKarte(P,ich,eigene,vorschau){const S=P.seiten||[],sp=S.findIndex(s=>s.sp);let h='<div class="sb-card lv-card se-card"><div class="sb-kopf"><b>'+esc(P.name)+'</b> · '+esc(P.ortN)+' · '+esc(P.shard)+' · '+seStatusT(P.status)+' · Raster '+P.gr[0]+' × '+P.gr[1]+'</div>';
 S.forEach((s,i)=>{const T=(P.schiffe||[]).filter(t=>t.s===i);h+='<div class="lv-side" style="--c:'+seFarbe(s.c)+'"><div class="v7sub">'+esc(s.n)+(s.sp?' · eure Seite':'')+' · '+T.length+' Schiffe</div>';
  if(i===sp)h+=T.length?T.map(t=>'<div class="sb-row se-z">'+seSchiffZeile(t)+(t.art==='eig'?' · Schiff von '+esc(sbSpName(t.own)):t.art==='ers'?' · Ersatzschiff für '+esc(sbSpName(t.own)):'')+(t.fu&&t.fu!=='SL'?' · geführt von '+esc(t.fu===ich?'dir':sbSpName(t.fu)):' · Spielleitung')+' <button class="minor" data-ses="bogen" data-id="'+P.id+'" data-k="'+esc(t.k)+'">Bogen</button></div>').join(''):'<p class="sum-note">Noch keine Schiffe.</p>';
  else{const c={};for(const t of T){const k=seTypN(t.typ)+' · '+SE_GR[t.gr];c[k]=(c[k]||0)+1}h+='<div class="sum-note">'+(Object.keys(c).length?Object.entries(c).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).map(([k,n])=>n+' × '+esc(k)).join(' · '):'keine bekannt')+'</div>'}
  h+='</div>'});
 if(sp>=0&&P.status==='vorbereitung'){const meine=(P.eig||[]).filter(e=>e.b===ich),m=V1128.mein[P.id];const gew=new Set(m?m.ids:meine.map(e=>e.id));
  h+='<div class="v7sub">Eigene Schiffe für dieses Gefecht melden'+(vorschau?' (Vorschau – Bögen von '+esc(sbSpName(ich))+')':'')+'</div>';
  if(!eigene.length)h+='<p class="sum-note">Keine eigenen Schiffsbögen. Die Spielleitung kann dir ein Schiff zuweisen.</p>';
  else{h+=eigene.map(s=>{const e=meine.find(x=>x.id===s.id);return '<label class="sb-row se-z"><input type="checkbox" data-ses="eig" data-id="'+P.id+'" data-sid="'+esc(s.id)+'"'+(gew.has(s.id)?' checked':'')+(vorschau?' disabled':'')+'> '+seSchiffZeile({n:s.name,typ:s.typ,gr:s.gr})+(e?(e.ok?' · <span class="se-ok">bestätigt</span>':' · <span class="se-offen">wartet auf die Spielleitung</span>'):'')+'</label>'}).join('');
   if(!vorschau)h+='<div class="sb-row"><button data-ses="melden" data-id="'+P.id+'">Meldung senden</button>'+(m&&m.t&&!(meine.length===m.ids.length&&meine.every(e=>m.ids.includes(e.id)))?' <span class="sum-note">Gesendet – wird übernommen, sobald die Spielleitung online ist.</span>':'')+'</div>'}}
 if(P.feld)h+='<div class="v7sub">Schlachtfeld (ohne Schiffe)</div><div class="fd-mini">'+seMit(()=>fdMini(Object.assign({frei:1,tun:0},P.feld),{sl:false,sides:P.seiten}))+'</div><div class="sb-row"><button class="minor" data-ses="sicht" data-id="'+P.id+'"'+(vorschau?' disabled':'')+'>Vollbild</button></div>';
 return h+'</div>'}
function seSpAnsHtml(B){const Sp=swListe();if(!V1128.spAns)V1128.spAns=(Sp[0]||{}).benutzer||'';const P=sePubB(B),ich=V1128.spAns,on=((atlas.online||{}).schiffe||{})[ich];
 return '<div class="sb-row">Ansicht von '+seSel('spAns',ich,Sp.map(p=>[p.benutzer,p.name]))+' <span class="sum-note">So sieht dieser Spieler das Gefecht (verborgene Schiffe fehlen, Gegner nur Typ und Größe). Eigene Bögen aus dem zuletzt übernommenen Online-Stand.</span></div>'+seSpKarte(P,ich,(on&&on.liste)||[],true)}
/* ---------------- Online: Spieler laden / melden, SL übernehmen */
async function seSpLaden(){const alt=V1128.pub&&V1128.pub.t;try{const o=await sbGet(SE_PUB);if(o)V1128.pub=o}catch(e){}seMapDraw();return (V1128.pub&&V1128.pub.t)!==alt}
async function seMelden(P){const ich=v1095Ich();if(!ich)return;const box=document.querySelectorAll('[data-ses="eig"][data-id="'+P.id+'"]'),ids=[...box].filter(x=>x.checked).map(x=>x.dataset.sid),L=((V1086&&V1086.list)||[]).filter(s=>ids.includes(s.id)).slice(0,10).map(s=>{const c=seKopie(s);delete c.lauf;return c});const tt=Date.now();
 try{await v1097Mod(V1115_T,'schlachten/'+ich+'.json',sbTok(),o=>{o=o&&o.b?o:{v:1,b:{}};o.se=o.se||{};o.se[P.id]={eig:L,t:tt};o.t=tt;return o},'Schiffskampf · '+v1095Wer());
  V1128.mein[P.id]={ids,t:tt};status(L.length?L.length+' Schiff'+(L.length===1?'':'e')+' gemeldet – die Spielleitung bestätigt.':'Meldung zurückgenommen.')}catch(e){status('Speichern nicht möglich: '+(e.message||e),true)}seRender()}
function seUebernehmen(ben,se){const D=sbD();let n=0;for(const [bid,e] of Object.entries(se||{})){const B=(D.se||[]).find(b=>b.id===bid);if(!B||B.status!=='vorbereitung'||!e)continue;const tt=+(e.t||0);B.xa=B.xa||{};if((B.xa['eig|'+ben]||0)>=tt)continue;B.xa['eig|'+ben]=tt;
 const neu=(Array.isArray(e.eig)?e.eig:[]).filter(s=>v1086Valid(s)&&v1086Ship(s.typ)).slice(0,10).map(s=>{const alt=(B.eig||[]).find(x=>x.b===ben&&x.s.id===s.id),gleich=alt&&seSig(alt.s)===seSig(s);return {b:ben,s:Object.assign(seKopie(s),{gr:Math.max(0,Math.min(2,+s.gr||0))}),ok:gleich?alt.ok:0,eq:gleich?alt.eq:undefined,t:tt}});
 const vor=JSON.stringify((B.eig||[]).filter(x=>x.b===ben).map(x=>[x.s.id,x.ok,seSig(x.s)]));B.eig=(B.eig||[]).filter(x=>x.b!==ben).concat(neu);if(vor!==JSON.stringify(neu.map(x=>[x.s.id,x.ok,seSig(x.s)])))n++}return n}
async function seSlTick(){const D=sbD();if(sbMode()!=='sl'||!(D.se||[]).some(b=>b.status==='vorbereitung'))return false;let L;try{L=await swDir(V1115_T,'schlachten')}catch(e){return false}let n=0;
 for(const f of L){const m=/^(.+)\.json$/.exec(f.name||'');if(!m||m[1]==='sl'||m[1]==='live'||f.type==='dir')continue;if(V1128.shas[f.name]===f.sha)continue;try{const o=await sbGet('schlachten/'+f.name);V1128.shas[f.name]=f.sha;if(o&&o.se)n+=seUebernehmen(m[1],o.se)}catch(e){}}
 if(n){v7Dirty++;await sePubWrite();status('Schiffsmeldungen der Spieler übernommen ('+n+') – bitte bestätigen und Arbeitsstand speichern.')}return n>0}
async function seTick(){if(!sbOnline()||V1128.busy)return;V1128.busy=true;let neu=false;try{neu=sbMode()==='sl'?await seSlTick():await seSpLaden()}catch(e){V1128.err=String(e.message||e)}finally{V1128.busy=false}
 if(neu&&V1M.top==='schiffskampf'&&!$('fdEd')&&!$('seMod'))seRender()}
/* ---------------- Bedienung SL */
function seAendern(B,fn,pub){fn(B);v7Dirty++;if(pub!==false)sePubPlan();seRender();seMapDraw()}
function seSam(B,key,qi,s){for(const q of seSchiffe(key)){if(qi!=null&&q.sq!==+qi)continue;if(s<0)delete B.sch[q.k];else{const x=B.sch[q.k]||{fu:'SL',hid:0};x.s=s;if(s!==seSpSeite(B))x.fu='SL';B.sch[q.k]=x}}}
function seAktion(d,el){if(d.se==='sel'){V1128.sel=d.id;V1128.del=null;seRender();return}if(d.se==='sub'){V1128.sub=d.v;seRender();return}if(d.se==='spAns'){V1128.spAns=el.value;seRender();return}
 if(d.se==='vorl'){V1128.vorl=el.value;return}if(d.se==='vorlN'){V1128.vorlN=el.value;return}
 const B=seB(V1128.sel);if(!B)return;const R=seR();const k=d.k;
 switch(d.se){
  case 'name':return seAendern(B,b=>{b.name=el.value.trim()||b.name});
  case 'rad':return seAendern(B,b=>{b.rad=Math.max(1,Math.min(R.radMax,Math.round(+el.value||b.rad)))},false);
  case 'suchen':{let n=0;for(const x of seFind(B.shard,B.xy,B.rad)){if(B.teil.some(t=>t.key===x.key))continue;const s=seSeite(seForce(x.key).o);B.teil.push({key:x.key,s});if(s>=0)seSam(B,x.key,null,s);n++}return seAendern(B,()=>status(n?n+' weitere Flotten/Armadas aufgenommen.':'Keine weiteren Flotten im Radius.'))}
  case 'grc':case 'grr':{const i=d.se==='grc'?0:1,v=Math.max(i?8:10,Math.min(R.grMax[i],Math.round(+el.value||B.gr[i])));return seAendern(B,b=>{b.gr[i]=v;if(b.feld)b.feld.gr=b.gr.slice()})}
  case 'sn':return seAendern(B,b=>{b.seiten[+d.s].n=el.value.trim()||b.seiten[+d.s].n});
  case 'sf':return seAendern(B,b=>{b.seiten[+d.s].c=+el.value});
  case 'sp':return seAendern(B,b=>{b.seiten.forEach((s,i)=>s.sp=i===+d.s?1:0);for(const x of Object.values(b.sch))if(x.s===+d.s)x.hid=0;else x.fu='SL'});
  case 'ts':return seAendern(B,b=>{const t=b.teil.find(z=>z.key===k);if(t)t.s=+el.value});
  case 'alle':{const t=B.teil.find(z=>z.key===k);if(!t)return;return seAendern(B,b=>seSam(b,k,null,t.s))}
  case 'sam':return seAendern(B,b=>seSam(b,k,d.q!=null?d.q:null,+d.s));
  case 'ss':return seAendern(B,b=>{if(el.checked){const x=b.sch[k]||{fu:'SL',hid:0};x.s=+d.s;if(x.s!==seSpSeite(b))x.fu='SL';b.sch[k]=x}else if(b.sch[k]&&b.sch[k].s===+d.s)delete b.sch[k]});
  case 'fu':return seAendern(B,b=>{if(b.sch[k])b.sch[k].fu=el.value});
  case 'hid':return seAendern(B,b=>{if(b.sch[k])b.sch[k].hid=el.checked?1:0});
  case 'weg':return seAendern(B,b=>{b.teil=b.teil.filter(z=>z.key!==k);for(const q of seSchiffe(k))delete b.sch[q.k]});
  case 'add':{const inp=el.closest('.se-card').querySelector('[data-se="such"]'),kk=seKandFind(inp&&inp.value);if(!kk){status('Flotte oder Armada aus der Liste wählen.',true);return}if(B.teil.some(t=>t.key===kk)){status('Schon dabei.',true);return}
   const s=seSeite(seForce(kk).o);return seAendern(B,b=>{b.teil.push({key:kk,s});if(s>=0)seSam(b,kk,null,s)})}
  case 'bogen':{const s=seBogen(B,k);if(s)seBogenZeigen(s);return}
  case 'aus':return seAusOffen(B,k);
  case 'eigOk':case 'eigNein':return seAendern(B,b=>{const e=(b.eig||[]).find(x=>'eig:'+x.b+':'+x.s.id===k);if(e)e.ok=d.se==='eigOk'?1:0});
  case 'eigWeg':return seAendern(B,b=>{b.eig=(b.eig||[]).filter(x=>'eig:'+x.b+':'+x.s.id!==k)});
  case 'ersWeg':return seAendern(B,b=>{b.ers=(b.ers||[]).filter(x=>'ers:'+x.id!==k)});
  case 'ersNeu':{const box=el.closest('.se-ers'),ben=box.querySelector('[data-se="ersB"]').value,typ=box.querySelector('[data-se="ersT"]').value,gr=+box.querySelector('[data-se="ersG"]').value,nm=box.querySelector('[data-se="ersN"]').value.trim();
   const s=v1086New(typ);s.gr=gr;s.name=nm||(seTypN(typ)+' für '+sbSpName(ben));s.waffen=seWaffen(typ,gr,((R.typW||{})[typ]||[])[gr]||{});s.module={};delete s.lauf;
   return seAendern(B,b=>{b.ersSeq=(b.ersSeq||0)+1;(b.ers=b.ers||[]).push({id:'E'+b.ersSeq,b:ben,s});status('Ersatzschiff „'+s.name+'“ für '+sbSpName(ben)+' angelegt.')})}
  case 'ed':return seEditor(B.id);
  case 'frei':if(!B.feld)return;return seAendern(B,b=>{b.feld.frei=b.feld.frei?0:1;status(b.feld.frei?'Schlachtfeld für Spieler sichtbar.':'Schlachtfeld für Spieler verborgen.')});
  case 'vorlSp':{if(!B.feld)return;const inp=el.closest('.se-card').querySelector('[data-se="vorlN"]'),n=((inp&&inp.value)||'').trim()||(B.name+' – Schlachtfeld');const c=seKopie(B.feld);delete c.wetter;
   seVorlagen().push({id:'SV'+Date.now().toString(36),n:n.slice(0,80),gr:(c.gr||B.gr).slice(),feld:c,t:Date.now()});V1128.vorlN='';v7Dirty++;status('Schiffsvorlage „'+n+'“ gespeichert.');return seRender()}
  case 'vorlLaden':{const v=seVorlagen().find(x=>x.id===(V1128.vorl||(seVorlagen()[0]||{}).id));if(!v)return;return seAendern(B,b=>{b.feld=seKopie(v.feld);b.gr=v.gr.slice();b.feld.gr=b.gr.slice();b.feld.q=1;status('Vorlage „'+v.n+'“ übernommen.')})}
  case 'vorlWeg':{const L=seVorlagen(),id=V1128.vorl||(L[0]||{}).id,i=L.findIndex(v=>v.id===id);if(i>=0){L.splice(i,1);V1128.vorl='';v7Dirty++;status('Vorlage gelöscht.');seRender()}return}
  case 'del':V1128.del=B.id;return seRender();case 'del0':V1128.del=null;return seRender();
  case 'del2':{const D=sbD();D.se=(D.se||[]).filter(b=>b.id!==B.id);V1128.del=null;V1128.sel=null;v7Dirty++;sePubPlan();seRender();seMapDraw();status('Schiffskampf gelöscht.');return}}}
function seVorlagen(){const D=sbD();return D.seVorl||(D.seVorl=[])}
async function seSpAktion(d,el){const P=seB(d.id);if(!P)return;
 if(d.ses==='bogen'){const t=(P.schiffe||[]).find(x=>x.k===d.k);if(t&&t.bog)seBogenZeigen(seKopie(t.bog));return}
 if(d.ses==='melden')return seMelden(P);if(d.ses==='sicht')return seSicht(P.id);
 if(d.ses==='eig'){const ids=[...document.querySelectorAll('[data-ses="eig"][data-id="'+P.id+'"]')].filter(x=>x.checked).map(x=>x.dataset.sid);V1128.mein[P.id]=Object.assign({},V1128.mein[P.id]||{},{ids})}}
/* ---------------- Bogen (nur ansehen) und Ausrüstung (SL, vor Beginn) */
function seModal(titel,inhalt){let el=$('seMod');if(!el){el=document.createElement('div');el.id='seMod';el.className='se-mod';document.body.appendChild(el)}
 el.innerHTML='<div class="se-mod-box"><div class="se-mod-k"><b>'+esc(titel)+'</b><span class="fd-sp"></span><button data-sea="zu">Schließen</button></div><div class="se-mod-in">'+inhalt+'</div></div>'}
function seModZu(){const el=$('seMod');if(el)el.remove();V1128.mod=null}
function seBogenZeigen(s){try{seModal('Schiffsbogen · '+(s.name||''),'<style>'+v1086CSS()+'</style>'+v1086Html(s,true))}catch(e){seModal('Schiffsbogen','<p>Bogen nicht darstellbar: '+esc(String(e.message||e))+'</p>')}}
function seAusOffen(B,k){const s=seBogen(B,k);if(!s)return;V1128.mod={bid:B.id,k,s,kop:1};seAusZeichnen()}
function seAusZeichnen(){const M=V1128.mod;if(!M)return;const s=M.s,t=v1086Ship(s.typ),sz=t.sizes[s.gr]||t.sizes[0],slots=v1086Slots(sz),W=v1086Sys().weapons,Y=v1086Sys();
 const PN={B:'Bug',BM:'Bugmitte (drehbar)',BB:'Backbord',SB:'Steuerbord',H:'Heck'};let h='<p class="sum-note">'+esc(seTypN(s.typ))+' · '+SE_GR[s.gr]+' · gilt nur für dieses Gefecht.</p><div class="se-aus">';
 for(const p of ['B','BM','BB','SB','H']){const L=slots.filter(x=>x.p===p);if(!L.length)continue;h+='<div class="se-aus-p"><div class="fd-h">'+PN[p]+'</div>'+L.map(sl=>'<label class="se-aus-s"><small>'+sl.k+'</small><select data-sea="w" data-key="'+sl.key+'"><option value="">– leer –</option>'
  +W.filter(w=>w.p===sl.k&&v1086PosOk(w,p)).map(w=>'<option value="'+esc(w.n)+'"'+((s.waffen||{})[sl.key]===w.n?' selected':'')+'>'+esc(w.n)+' ('+esc(w.k)+', RW '+esc(v1086RW(w,s))+')</option>').join('')+'</select></label>').join('')+'</div>'}
 h+='</div><label class="fd-c"><input type="checkbox" data-sea="kop"'+(M.kop?' checked':'')+'> Backbord und Steuerbord gleich halten</label><div class="fd-h">Module</div><div class="se-aus">';
 for(const c of Y.cats){const cap=(sz.slots||{})[c]||0;if(!cap)continue;const L=(s.module||{})[c]||[],used=L.reduce((a,n)=>a+((v1086M(n)||{}).pl||1),0);
  h+='<div class="se-aus-p"><div class="fd-g">'+esc(c)+' · '+used+'/'+cap+' Plätze</div>'+L.map((n,i)=>'<div class="se-chip">'+esc(n)+' <button data-sea="mx" data-c="'+esc(c)+'" data-i="'+i+'">×</button></div>').join('')
   +(used<cap?'<select data-sea="madd" data-c="'+esc(c)+'"><option value="">+ Modul</option>'+Y.modules.filter(m=>m.k===c&&m.pl<=cap-used&&!L.includes(m.n)).map(m=>'<option value="'+esc(m.n)+'">'+esc(m.n)+' ('+m.pl+')</option>').join('')+'</select>':'')+'</div>'}
 h+='</div><div class="sb-row"><button data-sea="ok">Übernehmen</button> <button class="minor" data-sea="std">Auf Ausgangsstand</button> <button class="minor" data-sea="zu">Abbrechen</button></div>';
 seModal('Ausrüstung · '+(s.name||''),h)}
function seAusAktion(d,el){const M=V1128.mod;if(d.sea==='zu')return seModZu();if(!M)return;const s=M.s;
 if(d.sea==='kop'){M.kop=el.checked?1:0;return}
 if(d.sea==='w'){const v=el.value;s.waffen=s.waffen||{};if(v)s.waffen[d.key]=v;else delete s.waffen[d.key];if(M.kop&&/^(BB|SB)/.test(d.key)){const o=(d.key.startsWith('BB')?'SB':'BB')+d.key.slice(2);if(v)s.waffen[o]=v;else delete s.waffen[o]}return seAusZeichnen()}
 if(d.sea==='madd'){if(!el.value)return;(s.module[d.c]=s.module[d.c]||[]).push(el.value);return seAusZeichnen()}
 if(d.sea==='mx'){(s.module[d.c]||[]).splice(+d.i,1);return seAusZeichnen()}
 const B=seB(M.bid);if(!B)return seModZu();
 if(d.sea==='std'){const k=M.k;if(k.startsWith('ers:')){const e=B.ers.find(x=>'ers:'+x.id===k);if(e){const R=seR();e.s.waffen=seWaffen(e.s.typ,e.s.gr,((R.typW||{})[e.s.typ]||[])[e.s.gr]||{});e.s.module={}}}
  else if(k.startsWith('eig:')){const e=B.eig.find(x=>'eig:'+x.b+':'+x.s.id===k);if(e)delete e.eq}else if(B.sch[k])delete B.sch[k].eq;v7Dirty++;sePubPlan();seModZu();seRender();status('Ausrüstung auf Ausgangsstand.');return}
 if(d.sea==='ok'){const k=M.k,eq={waffen:seKopie(s.waffen||{}),module:seKopie(s.module||{})};
  if(k.startsWith('ers:')){const e=B.ers.find(x=>'ers:'+x.id===k);if(e){e.s.waffen=eq.waffen;e.s.module=eq.module}}
  else if(k.startsWith('eig:')){const e=B.eig.find(x=>'eig:'+x.b+':'+x.s.id===k);if(e)e.eq=eq}
  else{const base=seSchiff(k)?seBogenNsc(seSchiff(k)):null;if(B.sch[k]){if(base&&JSON.stringify(base.waffen)===JSON.stringify(eq.waffen)&&JSON.stringify(base.module)===JSON.stringify(eq.module))delete B.sch[k].eq;else B.sch[k].eq=eq}}
  v7Dirty++;sePubPlan();seModZu();seRender();status('Ausrüstung für dieses Gefecht übernommen.')}}
document.addEventListener('click',e=>{const m=$('seMod');if(!m||!m.contains(e.target))return;const b=e.target.closest('button[data-sea]');if(!b)return;e.preventDefault();seAusAktion(b.dataset,b)});
document.addEventListener('change',e=>{const m=$('seMod');if(!m||!m.contains(e.target))return;const t=e.target;if(t.dataset&&t.dataset.sea)seAusAktion(t.dataset,t)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('seMod')&&!$('fdEd'))seModZu()});
/* ================================================================ Editor im Schiffsmodus (Quadratraster) – nutzt den Schlachtfeld-Editor */
{const _b=lvB;lvB=function(id){return /^SK/.test(String(id))?seB(id):_b.apply(this,arguments)}}
{const _r=lvR;lvR=function(){const R=_r.apply(this,arguments);if(!R||!seQ())return R;const S=seR();if(!S)return R;if(V1128.rq&&V1128.rq.R===R)return V1128.rq.m;
 const m=Object.assign({},R,{ter:S.ter,grMax:S.grMax,wetter:S.wetter});V1128.rq={R,m};return m}}
{const _p=lvPubPlan;lvPubPlan=function(){if(seQ())return sePubPlan();return _p.apply(this,arguments)}}
{const _n=fdNeu;fdNeu=function(B){const F=_n.apply(this,arguments);if(B&&B.see){F.q=1;F.kueste=((lvR()||{}).stilScherbe||{})[B.shard]||'stadt';F.fl={};F.gridO=0.45}return F}}
{const _f=fdF;fdF=function(B){const F=_f.apply(this,arguments);if(B&&B.see&&F&&!F.q)F.q=1;return F}}
{const _c=fdC;fdC=function(c,r){return seQ()?[c*SE_Q+SE_Q/2+SE_O,r*SE_Q+SE_Q/2+SE_O]:_c.apply(this,arguments)}}
{const _p=fdPts;fdPts=function(c,r,k){if(!seQ())return _p.apply(this,arguments);const [x,y]=fdC(c,r),h=SE_Q/2*(k||1);return (x-h).toFixed(1)+','+(y-h).toFixed(1)+' '+(x+h).toFixed(1)+','+(y-h).toFixed(1)+' '+(x+h).toFixed(1)+','+(y+h).toFixed(1)+' '+(x-h).toFixed(1)+','+(y+h).toFixed(1)}}
{const _d=fdDist;fdDist=function(a,b){return seQ()?Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1])):_d.apply(this,arguments)}}
{const _x=fdPix;fdPix=function(x,y){return seQ()?[Math.floor((x-SE_O)/SE_Q),Math.floor((y-SE_O)/SE_Q)]:_x.apply(this,arguments)}}
{const _g=fdRing;fdRing=function(c,r,R){if(!seQ())return _g.apply(this,arguments);if(R<=0)return [[c,r]];const o=[];for(let x=c-R;x<c+R;x++)o.push([x,r-R]);for(let y=r-R;y<r+R;y++)o.push([c+R,y]);for(let x=c+R;x>c-R;x--)o.push([x,r+R]);for(let y=r+R;y>r-R;y--)o.push([c-R,y]);return o}}
{const _l=fdLinie;fdLinie=function(a,b){if(!seQ())return _l.apply(this,arguments);const n=fdDist(a,b),o=[];for(let i=0;i<=n;i++){const t=n?i/n:0;o.push([Math.round(a[0]+(b[0]-a[0])*t),Math.round(a[1]+(b[1]-a[1])*t)])}return o}}
{const _w=fdBW;fdBW=function(F){return seQ()||(F&&F.q)?[F.gr[0]*SE_Q+2*SE_O,F.gr[1]*SE_Q+2*SE_O]:_w.apply(this,arguments)}}
function seTT(){return fdT()}
function seLand(F,k){return (F.fl||{})[k]==='land'}
function seRand(F,c,r){if(seLand(F,fdKey(c,r))||(F.fl||{})[fdKey(c,r)]==='felsen')return false;for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)if((dx||dy)&&seLand(F,fdKey(c+dx,r+dy)))return true;return false}
function seKueste(F){const R=seR();return (R.kueste||{})[F.kueste]||(R.kueste||{}).stadt||{f:'#c9b48c',m:'steine',mf:'#cdbf9f',n:''}}
function seMuster(tk,c,r,F){const [x,y]=fdC(c,r),Rn=fdRnd(c,r,11),I=FD_INK,o=[];const p=(d,fi,w,ex)=>o.push('<path d="'+d+'" fill="'+(fi||'none')+'" stroke="'+(ex||I)+'" stroke-width="'+(w||1.1)+'" stroke-linecap="round" stroke-linejoin="round"/>');
 if(tk==='land'){const K=seKueste(F);if(Rn()<0.4)o.push(fdMuster(K.m,c,r,K.mf));else if(Rn()<0.7){const cx=x+(Rn()-0.5)*20,cy=y+(Rn()-0.5)*20,s=4+Rn()*4;p('M'+cx.toFixed(1)+' '+(cy-s).toFixed(1)+' L'+(cx+s*0.5).toFixed(1)+' '+cy.toFixed(1)+' L'+cx.toFixed(1)+' '+(cy+s*0.7).toFixed(1)+' L'+(cx-s*0.6).toFixed(1)+' '+(cy-s*0.1).toFixed(1)+' Z','#a99069',0.8)}}
 else if(/^stroemung-/.test(tk)){const ri=tk.slice(-1),a={o:0,s:90,w:180,n:-90}[ri];o.push('<g transform="translate('+x.toFixed(1)+' '+y.toFixed(1)+') rotate('+a+')"><path d="M-14 -7 q4 -3 8 0 t8 0 t8 0 M-14 7 q4 -3 8 0 t8 0 t8 0" fill="none" stroke="#5e7f8a" stroke-width=".9"/><path d="M-9 0 H9 M4 -4 L10 0 L4 4" fill="none" stroke="'+I+'" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></g>')}
 else if(/^wirbel-/.test(tk)){const l=tk.endsWith('l');o.push('<g transform="translate('+x.toFixed(1)+' '+y.toFixed(1)+')'+(l?' scale(-1 1)':'')+'"><path d="M0 0 m-2 0 a2 2 0 1 1 4 0 a5 5 0 1 1 -10 0 a8 8 0 1 1 16 0 a11 11 0 0 1 -11 11" fill="none" stroke="#5b3f86" stroke-width="1.3" stroke-linecap="round"/></g>')}
 else if(tk==='nebelbank'){for(let i=0;i<2;i++)o.push('<ellipse cx="'+(x+(Rn()-0.5)*14).toFixed(1)+'" cy="'+(y+(Rn()-0.5)*14).toFixed(1)+'" rx="'+(9+Rn()*5).toFixed(1)+'" ry="'+(5+Rn()*2).toFixed(1)+'" fill="#eeece6" opacity=".85"/>')}
 else if(tk==='truemmerfeld'){for(let i=0;i<4;i++){const cx=x+(Rn()-0.5)*26,cy=y+(Rn()-0.5)*26,s=2.5+Rn()*3;p('M'+cx.toFixed(1)+' '+(cy-s).toFixed(1)+' l'+s.toFixed(1)+' '+(s*1.5).toFixed(1)+' l-'+(s*1.8).toFixed(1)+' -'+(s*0.4).toFixed(1)+' z','#8a7a62',0.7)}}
 else if(tk==='felsen')o.push(fdMuster('fels',c,r));
 else if(tk==='wolken'){for(let i=0;i<2;i++){const cx=x+(Rn()-0.5)*12,cy=y+(Rn()-0.5)*12;o.push('<path d="M'+(cx-10).toFixed(1)+' '+(cy+4).toFixed(1)+' q0 -6 6 -5 q2 -6 8 -3 q6 -2 7 4 q4 1 2 4 z" fill="#fff" stroke="#9a9488" stroke-width=".7" opacity=".9"/>')}}
 else if(tk==='sternstaub'){for(let i=0;i<5;i++){const cx=x+(Rn()-0.5)*30,cy=y+(Rn()-0.5)*30,s=1+Rn()*2;p('M'+cx.toFixed(1)+' '+(cy-s).toFixed(1)+' v'+(2*s).toFixed(1)+' M'+(cx-s).toFixed(1)+' '+cy.toFixed(1)+' h'+(2*s).toFixed(1),null,0.7,'#7a6a4a')}}
 return o.join('')}
function seBgSvg(F){const [BW,BH]=fdBW(F),o=[];o.push('<rect x="0" y="0" width="'+BW+'" height="'+BH+'" fill="#ece3c8"/><rect x="0" y="0" width="'+BW+'" height="'+BH+'" fill="#ece3c8" filter="url(#fdPaper)"/>');
 const Rn=fdRnd(F.gr[0],F.gr[1],5),n=Math.min(900,Math.round(F.gr[0]*F.gr[1]/5));let d='';for(let i=0;i<n;i++){const x=Rn()*BW,y=Rn()*BH,s=0.4+Rn()*0.9;d+='M'+x.toFixed(1)+' '+y.toFixed(1)+' h'+s.toFixed(1)+' '}o.push('<path d="'+d+'" stroke="#8d7c5c" stroke-width="1.4" stroke-linecap="round" opacity=".45"/>');
 if(F.bg&&F.bg.p){const u=fdBild(F.bg.p);if(u)o.push('<image href="'+u+'" x="'+(+F.bg.x||0)+'" y="'+(+F.bg.y||0)+'" width="'+(BW*(+F.bg.s||1)).toFixed(0)+'" height="'+(BH*(+F.bg.s||1)).toFixed(0)+'" preserveAspectRatio="xMidYMid slice" opacity="'+(F.bg.o??0.9)+'"/>')}return o.join('')}
{const _b=fdBgSvg;fdBgSvg=function(F){return F&&F.q?seMit(()=>seBgSvg(F)):_b.apply(this,arguments)}}
function seFeldSvg(F,opt){opt=opt||{};const T=fdT(),[BW,BH]=fdBW(F),o=[],I=FD_INK,K=seKueste(F),Q=SE_Q;
 if(!opt.ohneBg)o.push('<defs><filter id="fdPaper"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" seed="7"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .35  0 0 0 0 .18  0 0 0 .16 0"/><feComposite in2="SourceGraphic" operator="in"/></filter></defs>'+seBgSvg(F));
 const fl=Object.entries(F.fl||{});for(const [k,tk] of fl){const t=T[tk];if(!t)continue;const [c,r]=fdPar(k);o.push('<rect x="'+(c*Q+SE_O)+'" y="'+(r*Q+SE_O)+'" width="'+Q+'" height="'+Q+'" fill="'+(tk==='land'?K.f:(t.f||'#e6dcc0'))+'"'+(t.opt&&tk!=='land'?' opacity=".75"':'')+'/>')}
 for(const [k,tk] of fl){if(!T[tk])continue;const [c,r]=fdPar(k);o.push(seMuster(tk,c,r,F))}
 let ed='';for(const [k,tk] of fl){if(tk!=='land'&&tk!=='felsen')continue;const [c,r]=fdPar(k),x=c*Q+SE_O,y=r*Q+SE_O;const fest=kk=>{const z=(F.fl||{})[kk];return z==='land'||z==='felsen'};
  if(r>0&&!fest(fdKey(c,r-1)))ed+='M'+x+' '+y+' h'+Q+' ';if(r<F.gr[1]-1&&!fest(fdKey(c,r+1)))ed+='M'+x+' '+(y+Q)+' h'+Q+' ';if(c>0&&!fest(fdKey(c-1,r)))ed+='M'+x+' '+y+' v'+Q+' ';if(c<F.gr[0]-1&&!fest(fdKey(c+1,r)))ed+='M'+(x+Q)+' '+y+' v'+Q+' '}
 if(ed)o.push('<path d="'+ed+'" fill="none" stroke="'+I+'" stroke-width="2.2" stroke-linecap="round"/>');
 let g='';for(let x=0;x<=F.gr[0];x++)g+='M'+(x*Q+SE_O)+' '+SE_O+' V'+(F.gr[1]*Q+SE_O)+' ';for(let y=0;y<=F.gr[1];y++)g+='M'+SE_O+' '+(y*Q+SE_O)+' H'+(F.gr[0]*Q+SE_O)+' ';
 o.push('<path d="'+g+'" fill="none" stroke="#6b5434" stroke-width=".6" opacity="'+(F.gridO!=null?+F.gridO:0.45)+'"/>');
 for(const [k,s] of Object.entries(F.zo||{})){const [c,r]=fdPar(k),sd=(opt.sides||[])[s];o.push('<rect x="'+(c*Q+SE_O)+'" y="'+(r*Q+SE_O)+'" width="'+Q+'" height="'+Q+'" fill="'+seFarbe(sd?sd.c:s)+'" opacity=".2"/>')}
 for(const l of F.li||[]){if(l.sl&&!opt.sl)continue;o.push(fdLinieSvg(l,T,F.stil));if(l.sl&&opt.sl)o.push('<path d="'+fdPfad(l.p,l.zu)+'" fill="none" stroke="#5b3f86" stroke-width="1.4" stroke-dasharray="3 3"/>')}
 const Fx=Object.assign({},F,{sides:opt.sides});for(const [k,ob] of Object.entries(F.ob||{})){if(ob.sl&&!opt.sl)continue;o.push(fdObjSvg(k,ob,T,F.stil,opt.sl,Fx));const t=T[ob.t];
  if(t&&t.gesch&&opt.sl&&ob.wf){const [x,y]=fdC(...fdPar(k)),sd=(opt.sides||[])[ob.hs];o.push('<circle cx="'+x+'" cy="'+y+'" r="19" fill="none" stroke="'+seFarbe(sd?sd.c:(ob.hs||0))+'" stroke-width="2"/><rect x="'+(x-17)+'" y="'+(y+9)+'" width="13" height="10" rx="2" fill="#24323a"/><text x="'+(x-10.5)+'" y="'+(y+17)+'" font-size="8" font-weight="700" fill="#fff" text-anchor="middle" font-family="Inter,sans-serif">'+ob.wf.length+'</text>')}}
 if(opt.vorschau&&opt.vorschau.length)o.push('<g fill="rgba(214,167,44,.35)" stroke="#d6a72c" stroke-width="1.6">'+opt.vorschau.map(([c,r])=>'<polygon points="'+fdPts(c,r)+'"/>').join('')+'</g>');
 if(opt.sel)o.push('<polygon points="'+fdPts(opt.sel[0],opt.sel[1],1.05)+'" fill="none" stroke="#d6a72c" stroke-width="3"/>');
 if(opt.mini&&F.wetter){const W=F.wetter,z=W.zeit;if(z==='nacht'||z==='daemmerung')o.push('<rect x="0" y="0" width="'+BW+'" height="'+BH+'" fill="'+(z==='nacht'?'rgba(8,16,40,.38)':'rgba(120,60,90,.15)')+'"/>');
  if(+W.miral)o.push('<rect x="0" y="0" width="'+BW+'" height="'+BH+'" fill="rgba(138,79,192,'+(0.06*W.miral).toFixed(2)+')"/>');if(+W.leere)o.push('<rect x="0" y="0" width="'+BW+'" height="'+BH+'" fill="rgba(10,8,14,'+(0.1*W.leere).toFixed(2)+')"/>')}
 return o.join('')}
{const _s=fdSvg;fdSvg=function(F,opt){if(F&&F.q)return seMit(()=>seFeldSvg(F,opt));return _s.apply(this,arguments)}}
{const _m=fdMini;fdMini=function(F,opt){if(F&&F.q)return seMit(()=>_m.apply(this,arguments));return _m.apply(this,arguments)}}
{const _l=fdLinieSvg;fdLinieSvg=function(l,T,stil){const t=T[l.t];if(t&&t.d==='miral'){const d=fdPfad(l.p,l.zu);return '<path d="'+d+'" fill="none" stroke="#b89ad0" stroke-width="'+(SE_Q*0.92)+'" stroke-linecap="square" stroke-linejoin="round" opacity=".45"/><path d="'+d+'" fill="none" stroke="#7a5a9a" stroke-width="1.1" stroke-dasharray="6 6" opacity=".8"/>'}return _l.apply(this,arguments)}}
{const _o=fdOffen;fdOffen=function(bid){const B=lvB(bid);if(!B||!B.see)return _o.apply(this,arguments);seMit(()=>_o.apply(this,arguments));const E=fdE();if(E){E.ter='land';E.v.halter=1;const [BW,BH]=seMit(()=>fdBW(fdF(B)));E.vb=[0,0,BW,BH];fdNeuZeichnen();fdSeite()}}}
{const _s=fdSicht;fdSicht=function(bid){if(/^SK/.test(String(bid)))return seMit(()=>_s.apply(this,arguments));return _s.apply(this,arguments)}}
function seEditor(bid){const B=seB(bid);if(!B)return;fdOffen(bid)}
function seSicht(bid){fdSicht(bid)}
{const _f=fdInfo;fdInfo=function(F,c,r){if(!seQ())return _f.apply(this,arguments);const T=fdT(),k=fdKey(c,r),L=[];if(F.fl[k])L.push(T[F.fl[k]]);for(const l of F.li)if(l.p.some(p=>p[0]===c&&p[1]===r))L.push(T[l.t]);const o=F.ob[k];if(o)L.push(T[o.t]);
 const X=L.filter(Boolean),bew=[...new Set(X.map(t=>t.bew).filter(b=>b&&b!=='frei'&&b!=='Übergang'))].join(', ')||'frei';
 return {bew,deck:X.some(t=>['Deckung','verschanzt','leicht'].includes(t.deck))?'Deckung':'–',sicht:X.some(t=>t.sicht==='blockiert')?'blockiert':X.some(t=>t.sicht==='Nebel')?'Nebel':'frei',gw:o?(o.gw??(T[o.t]||{}).gw??null):null,n:X.map(t=>t.n)}}}
function seIcon(typ,gr,farbe,f){const P=((seR()||{}).icons||{})[typ];if(!P||typeof seSchiffSvg!=='function')return '';f=f||14;const len=(+gr||0)+1;return '<svg class="se-ic" width="'+(len*f+2)+'" height="'+(f+2)+'" viewBox="-1 '+(-f/2-1)+' '+(len*f+2)+' '+(f+2)+'">'+seSchiffSvg(P,len,{F:f,farbe:farbe||'#2b1e16'})+'</svg>'}
/* Feldinfo, Seitenleiste (Küstenstil, Regelwirkung, Geschützgebäude), Wetter */
{const _i=fdInfoZeigen;fdInfoZeigen=function(F,c,r){if(!seQ())return _i.apply(this,arguments);const el=$('fdInfo');if(!el)return;const T=fdT(),k=fdKey(c,r),L=[];if(F.fl[k])L.push(T[F.fl[k]]);for(const l of F.li)if(l.p.some(p=>p[0]===c&&p[1]===r))L.push(T[l.t]);if(F.ob[k])L.push(T[F.ob[k].t]);
 const X=L.filter(Boolean);el.textContent='Feld '+(c+1)+'/'+(r+1)+(X.length?' · '+X.map(t=>t.n+(t.regel&&!t.opt?': '+t.regel:'')).join(' · '):' · Leere')}}
function seGeschVorschlag(typ,F){const R=seR(),g=(R.gv||{})[typ]||{};return (g[F.kueste]||g.stadt||[]).slice()}
function seGeschHtml(B,F,k,o){const R=seR(),t=fdT()[o.t]||{},gw=o.gw??t.gw??0,W=v1086Sys().weapons.filter(w=>!(R.verboten||[]).includes(w.k));
 return '<div class="fd-h">Geschützgebäude</div><p class="fd-n">Gebäudewert '+gw+' · Feuerleit +'+Math.ceil(gw/2)+' · RK '+(10+gw)+' · LP '+(gw*10)+' · Feuerwinkel rundum · feuert am Rundenende.</p>'
  +'<div class="fd-row">Gehalten von <select data-sex="ghs">'+B.seiten.map((s,i)=>'<option value="'+i+'"'+(i===+(o.hs??0)?' selected':'')+'>'+esc(s.n)+'</option>').join('')+'</select></div>'
  +(o.wf||[]).map((n,i)=>'<div class="fd-row"><select data-sex="gw" data-i="'+i+'">'+W.map(w=>'<option value="'+esc(w.n)+'"'+(w.n===n?' selected':'')+'>'+w.p+' · '+esc(w.n)+' (RW '+w.rw+')</option>').join('')+'</select> <button data-sex="gwx" data-i="'+i+'">×</button></div>').join('')
  +((o.wf||[]).length<8?'<div class="fd-row"><select data-sex="gwadd"><option value="">+ Waffe</option>'+['S','M','L'].map(p=>'<optgroup label="'+p+'">'+W.filter(w=>w.p===p).map(w=>'<option value="'+esc(w.n)+'">'+esc(w.n)+' ('+esc(w.k)+', RW '+w.rw+')</option>').join('')+'</optgroup>').join('')+'</select></div>':'')
  +'<div class="fd-row"><button data-sex="gwvor">Vorschlag ('+esc(seKueste(F).n||'')+')</button></div><p class="fd-n">'+esc(R.gwFeuer||'')+'</p>'}
{const _s=fdSeite;fdSeite=function(){_s.apply(this,arguments);const E=fdE(),el=$('fdSide');if(!E||!el||E.nur||E.mode||!seQ())return;const B=lvB(E.bid);if(!B)return;const F=fdF(B),R=seR(),T=fdT();let h='';
 const kue='<div class="fd-h">Küstenstil (Scherbenland)</div><select data-sex="kueste">'+Object.entries(R.kueste).map(([k,v])=>'<option value="'+k+'"'+(k===F.kueste?' selected':'')+'>'+esc(v.n)+'</option>').join('')+'</select>';
 el.insertAdjacentHTML('afterbegin',kue);
 if(['fl','li','ob'].includes(E.tool)&&T[E.ter]&&T[E.ter].regel)h+='<p class="fd-n se-regel"><b>'+esc(T[E.ter].n)+':</b> '+esc(T[E.ter].regel)+'</p>';
 if(E.tool==='ob'&&T[E.ter]&&T[E.ter].geb)h+='<p class="fd-n">Gebäude nur auf Scherbenland'+(T[E.ter].hafen?'; dieses auch am Rand zur Leere':'')+'.</p>';
 if(E.sel){const k=fdKey(...E.sel),o=F.ob[k];if(o&&T[o.t]&&T[o.t].gesch)h+=seGeschHtml(B,F,k,o)}
 const pals=el.querySelectorAll('.fd-pal'),pal=pals[pals.length-1];if(pal&&h){const box=document.createElement('div');box.innerHTML=h;pal.parentNode.insertBefore(box,pal.nextSibling)}else if(h)el.insertAdjacentHTML('beforeend',h)}}
{const _w=fdWetterHtml;fdWetterHtml=function(F){if(!seQ())return _w.apply(this,arguments);const R=seR(),Wd=R.wetter,W=Object.assign({zeit:'tag'},F.wetter||{});
 return '<div class="fd-h">Wetter (live für alle)</div><div class="fd-row">Tageszeit <select data-fdw="zeit">'+Wd.zeit.map(([k,n])=>'<option value="'+k+'"'+(W.zeit===k?' selected':'')+'>'+n+'</option>').join('')+'</select></div>'
  +Wd.fx.map(([k,n])=>'<div class="fd-row">'+n+' <select data-fdw="'+k+'">'+Wd.stufen.map((s,i)=>'<option value="'+i+'"'+(+(W[k]||0)===i?' selected':'')+'>'+s+'</option>').join('')+'</select></div>').join('')+'<p class="fd-n">'+esc(Wd.text)+'</p>'}}
document.addEventListener('change',e=>{const ov=$('fdEd');if(!ov||!ov.contains(e.target))return;const t=e.target,d=t.dataset||{};if(!d.sex)return;const E=fdE();if(!E||!seQ())return;const B=lvB(E.bid);if(!B)return;
 if(d.sex==='kueste'){fdAendern(B,F=>{F.kueste=t.value});fdSeite();return}const k=E.sel?fdKey(...E.sel):null;if(!k)return;
 if(d.sex==='ghs')return fdAendern(B,F=>{if(F.ob[k])F.ob[k].hs=+t.value});
 if(d.sex==='gw')return fdAendern(B,F=>{const o=F.ob[k];if(o&&o.wf)o.wf[+d.i]=t.value}),fdSeite();
 if(d.sex==='gwadd'&&t.value)return fdAendern(B,F=>{const o=F.ob[k];if(o){o.wf=o.wf||[];o.wf.push(t.value)}}),fdSeite()},true);
document.addEventListener('click',e=>{const ov=$('fdEd');if(!ov||!ov.contains(e.target))return;const b=e.target.closest('button[data-sex]');if(!b)return;const E=fdE();if(!E||!seQ())return;const B=lvB(E.bid),k=E.sel?fdKey(...E.sel):null;if(!B||!k)return;const d=b.dataset;
 if(d.sex==='gwx'){fdAendern(B,F=>{const o=F.ob[k];if(o&&o.wf)o.wf.splice(+d.i,1)});fdSeite()}
 if(d.sex==='gwvor'){fdAendern(B,F=>{const o=F.ob[k];if(o)o.wf=seGeschVorschlag(o.t,F)});fdSeite()}},true);
/* Gebäude nur auf Land (Häfen am Rand); Geschützgebäude erhalten Waffenvorschlag und haltende Seite */
function sePruefLand(alt,F){const T=fdT(),fehl=[];
 for(const [k,o] of Object.entries(F.ob||{})){if(JSON.stringify((alt.ob||{})[k])===JSON.stringify(o))continue;const t=T[o.t];if(!t||!t.geb||t.frei)continue;const [c,r]=fdPar(k);if(seLand(F,k)||(t.hafen&&seRand(F,c,r)))continue;fehl.push(t.n)}
 const vor=new Set((alt.li||[]).map(l=>JSON.stringify(l)));for(const l of F.li||[]){if(vor.has(JSON.stringify(l)))continue;const t=T[l.t];if(!t||!t.geb||t.frei)continue;if(l.p.some(p=>!seLand(F,fdKey(p[0],p[1]))))fehl.push(t.n)}
 return fehl.length?[...new Set(fehl)].join(', ')+': Gebäude nur auf Scherbenland (Häfen, Leerenbatterien und Ebenen-Schotten auch am Rand zur Leere).':''}
{const _u=fdUp;fdUp=function(ev){const E=fdE();if(!E||E.mode||E.nur||!seQ()||!['ob','vorl','li'].includes(E.tool))return _u.apply(this,arguments);const B=lvB(E.bid);if(!B)return _u.apply(this,arguments);
 const vor=JSON.stringify(fdF(B)),nU=E.undo.length;const r=_u.apply(this,arguments);const F=fdF(B);if(JSON.stringify(F)===vor)return r;const alt=JSON.parse(vor),f=sePruefLand(alt,F);
 if(f){B.feld=alt;if(E.undo.length>nU)E.undo.length=nU;v7Dirty++;sePubPlan();status(f,true);fdNeuZeichnen();fdSeite();return r}
 const T=fdT();let n=0;for(const o of Object.values(F.ob||{})){const t=T[o.t];if(t&&t.gesch&&!o.wf){o.wf=seGeschVorschlag(o.t,F);if(o.hs==null)o.hs=+E.v.halter||0;n++}}if(n){fdNeuZeichnen();fdSeite()}return r}}
/* Wetter-Ebene im Schiffsmodus: Miralsturm (lila Wirbel), Leerensturm (schwarz), Sternstaub */
{const _w=fdWetterSync;fdWetterSync=function(){_w.apply(this,arguments);if(!seQ())return;const bd=document.querySelector('#fdEd .fd-board');if(!bd)return;if(!bd.querySelector('canvas.se-wetter')){const cv=document.createElement('canvas');cv.className='fd-wetter se-wetter';bd.appendChild(cv);seWetterLauf(cv)}}}
function seWetterLauf(cv){const P={miral:[],lw:[],leere:[],stern:[]};let last=performance.now();const rnd=Math.random;
 const neu=(k,w,h)=>k==='miral'||k==='lw'?{x:rnd()*w,y:rnd()*h,r:18+rnd()*46,a:rnd()*6.28,v:(0.5+rnd()*0.8)*(rnd()<0.5?-1:1),dx:8+rnd()*14,l:0,L:6+rnd()*8,o:0.18+rnd()*0.18}
  :k==='leere'?{x:rnd()*w*1.2-w*0.1,y:rnd()*h,len:40+rnd()*120,v:60+rnd()*120,w:1+rnd()*3,o:0.25+rnd()*0.4,c:rnd()*6.28,r:10+rnd()*30}:{x:rnd()*w,y:rnd()*h,p:rnd()*6.28,s:0.6+rnd()*1.4,v:6+rnd()*10};
 function frame(t){if(!cv.isConnected)return;const W=fdWetterAktuell();const dpr=Math.min(2,window.devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight;if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}
  const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);const dt=Math.min(0.05,(t-last)/1000);last=t;if(!W||!seQ()){requestAnimationFrame(frame);return}
  const need={lw:Math.round(4*(+W.leere||0)),miral:Math.round(7*(+W.miral||0)),leere:Math.round(26*(+W.leere||0)),stern:Math.round(40*(+W.sternstaub||0))};for(const k in P){while(P[k].length<need[k])P[k].push(neu(k,w,h));if(P[k].length>need[k])P[k].length=need[k]}
  if(+W.miral){g.fillStyle='rgba(138,79,192,'+(0.035*W.miral).toFixed(3)+')';g.fillRect(0,0,w,h)}
  for(const m of P.miral){m.a+=m.v*dt;m.x+=m.dx*dt;m.l+=dt;if(m.x-m.r>w||m.l>m.L)Object.assign(m,neu('miral',w,h),{x:-m.r*0.5+rnd()*w*0.3});const fade=Math.min(1,m.l/1.5,(m.L-m.l)/1.5);g.strokeStyle='rgba(138,79,192,'+(m.o*Math.max(0,fade)).toFixed(3)+')';g.lineWidth=1.6;g.beginPath();
   for(let i=0;i<46;i++){const a=m.a+i*0.28,rr=m.r*(1-i/50);const px=m.x+rr*Math.cos(a),py=m.y+rr*Math.sin(a)*0.72;i?g.lineTo(px,py):g.moveTo(px,py)}g.stroke()}
  for(const m of P.lw){m.a+=m.v*dt*1.4;m.x+=m.dx*dt*2;m.l+=dt;if(m.x-m.r>w||m.l>m.L)Object.assign(m,neu('lw',w,h),{x:-m.r*0.5+rnd()*w*0.3});const fade=Math.min(1,m.l/1.5,(m.L-m.l)/1.5);g.strokeStyle='rgba(8,6,12,'+(Math.min(0.6,m.o*1.8)*Math.max(0,fade)).toFixed(3)+')';g.lineWidth=2.2;g.beginPath();
   for(let i=0;i<46;i++){const a=m.a+i*0.28,rr=m.r*(1-i/50);const px=m.x+rr*Math.cos(a),py=m.y+rr*Math.sin(a)*0.72;i?g.lineTo(px,py):g.moveTo(px,py)}g.stroke()}
  if(+W.leere){g.fillStyle='rgba(12,10,16,'+(0.06*W.leere).toFixed(3)+')';g.fillRect(0,0,w,h)}
  for(const s of P.leere){s.x+=s.v*dt;s.c+=dt*1.6;if(s.x-s.len>w)Object.assign(s,neu('leere',w,h),{x:-rnd()*80});g.strokeStyle='rgba(6,5,9,'+s.o.toFixed(2)+')';g.lineWidth=s.w;g.lineCap='round';g.beginPath();g.moveTo(s.x-s.len,s.y);g.quadraticCurveTo(s.x-s.len/2,s.y+Math.sin(s.c)*s.r*0.4,s.x,s.y+Math.sin(s.c+1)*4);g.stroke()}
  for(const p of P.stern){p.p+=dt*2.2;p.y+=p.v*dt*0.3;p.x+=p.v*dt;if(p.x>w+4)Object.assign(p,neu('stern',w,h),{x:-4});const a=0.35+0.45*Math.abs(Math.sin(p.p));g.fillStyle='rgba(255,246,214,'+a.toFixed(2)+')';g.beginPath();g.arc(p.x,p.y,p.s,0,6.283);g.fill()}
  requestAnimationFrame(frame)}
 requestAnimationFrame(frame)}
/* ---------------- Ereignisse, Reiter, Stil */
function seInit(){if(!atlas.schlacht||!seR()||$('tabSchiffskampf'))return;const t=$('tabSchlachten')||$('tabSheets')||$('tabTables');if(!t)return;const b=document.createElement('button');b.setAttribute('role','tab');b.id='tabSchiffskampf';b.setAttribute('aria-selected','false');
 b.title='Schiffskampf: Gefechte der Leerenschiffe';b.textContent='Schiffskampf';t.after(b);b.onclick=()=>seOpen();const root=$('tablesView');if(!root)return;
 root.addEventListener('click',e=>{if(typeof V1M==='undefined'||V1M.top!=='schiffskampf')return;const x=e.target.closest&&e.target.closest('[data-se],[data-ses]');if(!x||x.tagName!=='BUTTON')return;e.preventDefault();const d=x.dataset;if(d.ses){seSpAktion(d,x);return}seAktion(d,x)});
 root.addEventListener('change',e=>{if(typeof V1M==='undefined'||V1M.top!=='schiffskampf')return;const x=e.target,d=x.dataset||{};if(d.ses){seSpAktion(d,x);return}if(!d.se||x.tagName==='BUTTON'||d.se==='such'||d.se==='ersB'||d.se==='ersT'||d.se==='ersG'||d.se==='ersN')return;V1128.pend=false;seAktion(d,x)});
 root.addEventListener('toggle',e=>{const x=e.target;if(x&&x.classList&&x.classList.contains('se-fl'))V1128['f_'+x.dataset.k]=x.open},true);
 root.addEventListener('focusin',e=>{if(V1M.top==='schiffskampf')V1128.pend=true});root.addEventListener('focusout',()=>{V1128.pend=false});
 const css=document.createElement('style');css.textContent='.se-sub{margin:6px 0}.se-warn{color:#8a2d23;font-weight:600;font-size:12.5px}.se-offen{color:#9a6a10;font-weight:600}.se-ok{color:#2f6b4f;font-weight:600}.se-eq{color:#7a4a12}.se-eqb{outline:2px solid #d6a72c}'
  +'.se-teil{border-top:1px solid rgba(120,100,60,.25);padding-top:4px}.se-z small{color:#6b5a45}.se-fl{border:1px solid rgba(120,100,60,.35);border-radius:6px;margin:6px 0;padding:4px 8px}.se-fl summary{cursor:pointer}.se-sq{margin:6px 0 6px 6px;border-left:3px solid rgba(120,100,60,.3);padding-left:6px}'
  +'.se-t td,.se-t th{padding:2px 5px;text-align:left!important;vertical-align:middle;white-space:nowrap}.se-t td button{padding:2px 7px;font-size:12px;margin:1px}.se-t tr.se-an td{background:rgba(214,167,44,.10)}.se-sam button{margin-right:4px}.se-ers select,.se-ers input{width:auto}.se-ic{vertical-align:-3px}'
  +'.se-mod{position:fixed;inset:0;z-index:4100;background:rgba(16,24,29,.6);display:flex;align-items:center;justify-content:center;padding:12px}.se-mod-box{background:#fbf4df;color:#2b1e16;border-radius:8px;max-width:980px;width:100%;max-height:92vh;display:flex;flex-direction:column;box-shadow:0 8px 40px rgba(0,0,0,.4)}'
  +'.se-mod-k{display:flex;align-items:center;gap:8px;padding:8px 12px;background:#1e2a33;color:#fff;border-radius:8px 8px 0 0;border-bottom:2px solid #d6a72c}.se-mod-in button.minor{background:#e3d3ad;color:#2b1e16;border:1px solid #b9a77f}.se-mod-k button{background:#2a3a42;color:#f1e6c8;border:1px solid #445860;border-radius:6px;padding:4px 9px}.se-mod-in{overflow:auto;padding:10px 14px}'
  +'.se-aus{display:flex;flex-wrap:wrap;gap:10px}.se-aus-p{min-width:200px;flex:1}.se-aus-s{display:flex;gap:6px;align-items:center;margin:3px 0}.se-aus-s select{max-width:260px}.se-chip{display:inline-flex;gap:4px;align-items:center;background:#efe3c0;border:1px solid #c5b081;border-radius:4px;padding:1px 6px;margin:2px}.se-chip button{padding:0 5px}'
  +'.se-regel{background:#efe3c0;border-radius:4px;padding:4px 6px}@media (max-width:820px){.se-aus-p{min-width:100%}}';document.head.appendChild(css);
 if(sbMode()==='spieler')seSpLaden();else seMapDraw()}
setTimeout(seInit,2200);
