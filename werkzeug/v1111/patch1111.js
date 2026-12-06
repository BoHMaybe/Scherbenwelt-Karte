
/* ================================================================ V11.11 · Ansehen: Skala −150…+150 mit 13 Stufen, Ansehen-Events, Info-Knopf, Quests/Probleme/Geheimnisse
   Skala: Neutral −12…+12, sonst je 23 Punkte; keine Kappung (Werte darüber bleiben in der Endstufe).
   Events: Definitionen in online/ansehen.json (ev, evach; nur SL) und ohne Vorzeichen in online/ansehen-spieler.json (ev: Typen, kritisch, Stärke, Daten).
   Wirkung lokal: je Fraktion jeder betroffene eigene Typ einmal × Grundwert, kritisch ×2, absolut kritisch ×1,5; Lichtgeborene nie kritisch.
   Quests/Probleme/Geheimnisse: Werte und Status in online/ansehen.json (qs, nur SL); Statuswechsel wirkt sofort lokal und steht im Protokoll.
   Erklärung des Info-Knopfs: hilfe (SL) / hilfeSp (Spieler) aus den Ansehensdaten. Keine Wirkung auf Atlas- oder Wirtschaftsdaten. */
const V1111={on:false,e:{id:'',g:null,sh:null,ab:{},gr:null},pv:null,sub:'liste',spe:'',qc:{}};
const V1111_LI='Lichtgeborene';
/* ---------------- Skala */
v1108St=function(w){w=Math.round(+w||0);if(Math.abs(w)<=12)return 0;const s=Math.min(6,1+Math.floor((Math.abs(w)-13)/23));return w>0?s:-s};
v1108SN=function(s,D){const L=(D||V1108.d||V1108.sp||{}).stufen||[],m=(L.length-1)/2;return L[s+m]||String(s)};
v1108Farbe=function(s){return ['#5c0a0a','#7a1010','#9b2c1f','#b5532a','#c27a3a','#b39a5e','#8c8577','#7f9a5a','#6a9448','#5f8f3e','#3f7f3a','#2f6f4f','#1f5f5f'][s+6]||'#8c8577'};
v1108Clamp=function(w){return Math.round(+w||0)};
{const _m=v1110Modal;v1110Modal=function(h,c){return _m.call(this,String(h).replace(/min="-100" max="100"/g,'min="-999" max="999"'),c)}}
/* ---------------- Events: Hilfsfunktionen */
function v1111Ev(){const D=V1108.d||V1108.sp;return (D&&D.ev)||[]}
function v1111Ord(D){const L=[];for(const [,V] of ((D||V1108.d||V1108.sp||{}).evach||[]))L.push(...V);return L}
function v1111Sort(L,D){const O=v1111Ord(D);return [...new Set(L)].sort((a,b)=>(O.indexOf(a)<0?999:O.indexOf(a))-(O.indexOf(b)<0?999:O.indexOf(b)))}
function v1111Glaube(D){const M={};for(const k in D.o){const o=D.o[k];if(o.art==='rel'&&o.m)M[o.n]=o.m.kat}return M}
function v1111Lab(o,G){const S=new Set(),k=o.k||{};for(const a in k){for(const v of k[a]||[]){if(a==='hrel'){if(G[v])S.add(G[v])}else S.add(v)}}return S}
function v1111Sh(){const D=V1108.d,S=new Set();for(const k in D.o){const o=D.o[k];if(o.art==='mg'&&o.k)S.add(o.sh||'')}return v1108ShL(D).filter(s=>S.has(s))}
function v1111Aus(id){const D=V1108.d;if(D)return (D.log||[]).filter(e=>e.m==='event'&&e.eid===id&&!e.zurueck).map(e=>e.t);const x=v1111Ev().find(e=>e.id===id);return (x&&x.a)||[]}
function v1111StChip(st){const i=['gering','mittel','stark','sehr stark'].indexOf(st);return '<span class="v1111st v1111st'+i+'">'+esc(st||'')+'</span>'}
function v1111Opt(L,cur,sl){const G=new Map();for(const e of L){if(!G.has(e.g||''))G.set(e.g||'',[]);G.get(e.g||'').push(e)}
 return [...G].map(([g,E])=>'<optgroup label="'+esc(g||'Events')+'">'+E.map(e=>{const n=v1111Aus(e.id).length;return '<option value="'+esc(e.id)+'"'+(e.id===cur?' selected':'')+'>'+esc(e.t)+(sl?' · '+esc(e.st):'')+(n?' · '+(sl?n+'× ':'')+'ausgelöst':'')+'</option>'}).join('')+'</optgroup>').join('')}
function v1111Grp(L,K,D){const A=(D.evach||[]),R=[];for(const [ax,V] of A){const x=V.filter(v=>L.includes(v));if(x.length)R.push([ax,x])}const rest=L.filter(v=>!A.some(([,V])=>V.includes(v)));if(rest.length)R.push(['Weitere',rest]);
 return '<table class="v1111gt">'+R.map(([ax,x])=>'<tr><td>'+esc(ax)+'</td><td>'+x.map(v=>'<span class="v1111c'+(K.includes(v)?' kr':'')+'">'+esc(v)+(K.includes(v)?' <b>kritisch</b>':'')+'</span>').join('')+'</td></tr>').join('')+'</table>'}
/* ---------------- Events: Plan und Auslösen (nur SL) */
function v1111G(ev){const E=V1111.e;return E.g!=null?Math.max(ev.r[0],Math.min(ev.r[1],+E.g)):Math.round((ev.r[0]+ev.r[1])/2)}
function v1111Plan(ev,G0,sh,ab){const D=V1108.d,P=new Map(),Gm=v1111Glaube(D),pos=new Set(ev.p),neg=new Set(ev.n),kr=new Set([...ev.kp,...ev.kn].filter(l=>l!==V1111_LI));
 for(const k in D.o){const o=D.o[k];if(o.art!=='mg'||!o.k||!sh.has(o.sh||''))continue;let d=0;const W=[];
  for(const l of v1111Lab(o,Gm)){const s=pos.has(l)?1:neg.has(l)?-1:0;if(!s)continue;let f=kr.has(l)?2:1;if(ab[l]&&l!==V1111_LI)f*=1.5;d+=s*G0*f;W.push(l+(s>0?' +':' −')+(f!==1?' ×'+String(f).replace('.',','):''))}
  d=Math.round(d);if(d)P.set(k,{d,w:W.length+' Typen: '+W.join(', ')})}
 return P}
function v1111EvHtml(){const D=V1108.d,L=v1111Ev(),E=V1111.e,ev=L.find(x=>x.id===E.id);
 let h='<div class="v1108ev v1110kc v1111ev"><div class="v1108bar"><b>Ansehen-Event</b><select data-v1111e="id"><option value="">– Event wählen –</option>'+v1111Opt(L,E.id,true)+'</select><button type="button" data-v1111a="aus">Zurück zur Änderung nach Kategorie</button></div>';
 if(!L.length)return h+'<p>Keine Events in den Ansehensdaten.</p></div>';
 if(!ev)return h+'<p class="v911-note">Events wirken lokal: Jede Fraktion erhält für jeden ihrer betroffenen Typen einmal den Grundwert, kritische Typen doppelt, absolut kritische zusätzlich +50 %. Details über „Info“.</p></div>';
 const G0=v1111G(ev),aus=v1111Aus(ev.id),SH=v1111Sh(),sel=E.sh||new Set(SH);
 h+='<p class="v1111b">'+esc(ev.b)+'</p><div class="v1108bar"><span>Bereich: '+esc(ev.g||'')+'</span><span>Stärke: '+v1111StChip(ev.st)+'</span><span>Range '+ev.r[0]+'–'+ev.r[1]+'</span><span>'+(ev.p.length+ev.n.length)+' Typen</span>'+(aus.length?'<span class="v1111aus">bereits ausgelöst am '+aus.map(v1097Dt).map(esc).join(', ')+'</span>':'')+'</div>';
 h+='<div class="v1108bar"><label>Grundwert <input type="range" min="'+ev.r[0]+'" max="'+ev.r[1]+'" step="1" data-v1111e="g" value="'+G0+'"> <b class="v1111gv">'+G0+'</b></label></div>';
 h+='<div class="v1108bar v1111sh"><span>Scherben</span>'+SH.map(s=>'<label><input type="checkbox" data-v1111sh="'+esc(s)+'"'+(sel.has(s)?' checked':'')+'> '+esc(v1108ShN(s))+'</label>').join('')+'<button type="button" data-v1111a="shAlle">alle</button><button type="button" data-v1111a="shKeine">keine</button></div>';
 h+='<div class="v1111lab">'+[['p','Positiv betroffen','kp'],['n','Negativ betroffen','kn']].map(([s,t,ks])=>'<div class="v1111lab'+s+'"><h5>'+t+' ('+ev[s].length+')</h5>'+v1111Sort(ev[s],D).map(l=>{const kr=ev[ks].includes(l)&&l!==V1111_LI,li=l===V1111_LI;
  return '<label class="v1111l'+(kr?' kr':'')+'"><input type="checkbox" data-v1111ab="'+esc(l)+'"'+(E.ab[l]&&!li?' checked':'')+(li?' disabled title="Lichtgeborene sind nie kritisch"':' title="Absolut kritisch (+50 %)"')+'> '+esc(l)+(kr?' <b>kritisch</b>':'')+'</label>'}).join('')+'</div>').join('')+'</div>'
  +'<p class="v911-note">Häkchen = absolut kritisch (+50 %; zusammen mit „kritisch“ ×3). Lichtgeborene sind nie kritisch.</p>';
 h+='<div class="v1108bar"><label style="flex:1">Grund <input type="text" maxlength="200" data-v1111e="gr" value="'+esc(E.gr!=null?E.gr:'Event: '+ev.t)+'" style="width:100%"></label><button type="button" data-v1111a="pv">Vorschau</button>'+(V1111.pv&&V1111.pv.size?'<button type="button" class="v1108go" data-v1111a="ok">Event auslösen ('+V1111.pv.size+')</button>':'')+'</div>'+(V1111.pv?v1110PvHtml(V1111.pv):'');
 return h+'</div>'}
async function v1111Ausloesen(){const E=V1111.e,ev=v1111Ev().find(x=>x.id===E.id),P=V1111.pv;if(!ev||!P||!P.size)return false;const g=String(E.gr!=null?E.gr:'Event: '+ev.t).trim();if(!g){status('Bitte einen Grund eintragen.',true);return false}
 const G0=v1111G(ev),id='ev'+Date.now().toString(36),ab=Object.keys(E.ab).filter(l=>E.ab[l]&&l!==V1111_LI),sh=[...(E.sh||new Set(v1111Sh()))];
 await v1108Sichern(o=>{const ch=[];for(const [k,x] of P){const z=o.o[k];if(!z)continue;const v=z.w,n=v1108Clamp(v+x.d);if(n!==v){z.w=n;ch.push([k,v,n])}}
  o.log=(o.log||[]).concat([{id,t:new Date().toISOString(),m:'event',zt:ev.t,dw:G0,g,ch,eid:ev.id,ab,sh}]).slice(-500);return ch.length},'Event: '+ev.t);
 status('Event ausgelöst ('+P.size+' Fraktionen).');return true}
{const _k=v1110KcHtml;v1110KcHtml=function(){if(V1111.on&&V1108.d)return v1111EvHtml();
 return _k.apply(this,arguments).replace(/<button type="button" class="v1110ev"[^>]*>Ansehen-Event<\/button>/,'<button type="button" class="v1111evb" data-v1111a="ein">Ansehen-Event</button>').replace(/min="-100" max="100"/g,'min="-999" max="999"')}}
/* ---------------- Spielerdatei: Events ohne Vorzeichen, Erklärung */
{const _sp=v1108SpDatei;v1108SpDatei=function(o){const sp=_sp.apply(this,arguments);sp.v=o.v||1;sp.evach=o.evach||[];sp.hilfe=o.hilfeSp||'';const A={};
 for(const e of o.log||[])if(e.m==='event'&&e.eid&&!e.zurueck)(A[e.eid]=A[e.eid]||[]).push(e.t);
 sp.ev=(o.ev||[]).map(e=>({id:e.id,t:e.t,b:e.b,g:e.g,st:e.st,l:v1111Sort([...e.p,...e.n],o),k:v1111Sort([...e.kp,...e.kn].filter(l=>l!==V1111_LI),o),a:A[e.id]||[]}));return sp}}
/* ---------------- Info-Knopf und Spieler-Untertab Events */
function v1111InfoBtn(){return '<button type="button" class="v1111info" data-v1111info="1" title="So funktioniert das Ansehen">Info</button>'}
function v1111Info(){const D=V1108.d||V1108.sp,h=D&&(V1108.d?D.hilfe:D.hilfe);v1110Modal('<div class="v1111hilfe">'+(h||'<p>Keine Erklärung vorhanden.</p>')+'</div><div class="v1086bar"><button type="button" class="swgo" data-v1110x>Schließen</button></div>','v1110weit')}
{const _l=v1108ListeHtml;v1108ListeHtml=function(){return _l.apply(this,arguments).replace('<input type="search" data-v1108f="q"',v1111InfoBtn()+'<input type="search" data-v1108f="q"')}}
function v1111SpEvHtml(){const D=V1108.sp,L=D.ev||[],cur=L.find(x=>x.id===V1111.spe);
 let h='<p class="v911-note">Große Ereignisse, die aus euren Taten folgen können. Ihr seht, welche Typen von Fraktionen betroffen sind, welche davon kritisch sind und wie stark das Event im Vergleich ist – nicht aber, ob ein Typ gewinnt oder verliert.</p>'
  +'<div class="v1108bar">'+v1111InfoBtn()+'<select data-v1111spe="1"><option value="">– Event wählen –</option>'+v1111Opt(L,V1111.spe,false)+'</select><span class="v1108n">'+L.length+' Events</span></div>';
 if(!L.length)return h+'<p>Noch keine Events.</p>';if(!cur)return h;
 return h+'<div class="v1108ev v1111spev"><h4>'+esc(cur.t)+'</h4><p>'+esc(cur.b)+'</p><div class="v1108bar"><span>Bereich: '+esc(cur.g||'')+'</span><span>Stärke: '+v1111StChip(cur.st)+'</span>'
  +((cur.a||[]).length?'<span class="v1111aus">ausgelöst am '+cur.a.map(v1097Dt).map(esc).join(', ')+'</span>':'<span class="v1108n">noch nicht ausgelöst</span>')+'</div><h5>Betroffene Typen ('+cur.l.length+')</h5>'+v1111Grp(cur.l,cur.k||[],D)+'</div>'}
{const _s=v1108SpHtml;v1108SpHtml=function(){const D=V1108.sp;if(!D)return _s.apply(this,arguments);
 const tabs='<div class="v911-modes">'+[['liste','Fraktionen'],['events','Events']].map(([k,l])=>'<button data-v1111sub="'+k+'" class="'+(V1111.sub===k?'on':'')+'">'+l+'</button>').join('')+'</div>';
 if(V1111.sub==='events')return '<div class="v1108"><h3>Ansehen der Gruppe</h3>'+tabs+v1111SpEvHtml()+'</div>';
 let h=_s.apply(this,arguments).replace('<h3>Ansehen der Gruppe</h3>','<h3>Ansehen der Gruppe</h3>'+tabs);
 return h.includes('data-v1108f="q"')?h.replace('<input type="search" data-v1108f="q"',v1111InfoBtn()+'<input type="search" data-v1108f="q"'):h.replace(tabs,tabs+'<div class="v1108bar">'+v1111InfoBtn()+'</div>')}}
/* ---------------- Protokoll: Arten benennen; Rückgängig stellt bei Quests den Status zurück */
{const _g=v1108LogHtml;v1108LogHtml=function(){return _g.apply(this,arguments).replace(/<td>event<\/td>/g,'<td>Event</td>').replace(/<td>quest<\/td>/g,'<td>Quest · Problem · Geheimnis</td>')}}
v1108Undo=async function(id){const D=V1108.d,e=(D.log||[]).find(x=>x.id===id);if(!e||!confirm('Ereignis „'+(e.g||'')+'“ rückgängig machen?'))return;let hin='';
 await v1108Sichern(o=>{const ev=(o.log||[]).find(x=>x.id===id);if(!ev||ev.zurueck)return 0;const ch=[];for(const [k,v,n] of ev.ch){const z=o.o[k];if(!z)continue;const a=z.w,b=v1108Clamp(a-(n-v));if(a!==b){z.w=b;ch.push([k,a,b])}}
  if(ev.m==='quest'&&ev.qa&&ev.qk&&ev.qv){const A=(o.qs=o.qs||{})[ev.qa]=(o.qs[ev.qa]||{}),q=A[ev.qk];if(!q||(q.s===ev.qn.s&&q.e===ev.qn.e))A[ev.qk]=Object.assign({},ev.qv);else hin=' Der Status wurde seither erneut geändert und bleibt stehen.'}
  ev.zurueck=true;o.log.push({id:'ev'+Date.now().toString(36),t:new Date().toISOString(),m:'zurueck',zt:ev.zt,dw:-ev.dw,g:'Rückgängig: '+(ev.g||''),ch});o.log=o.log.slice(-500);return ch.length},'Rückgängig');
 status('Ereignis zurückgenommen.'+hin);v911Render()};
/* ---------------- Quests, Probleme, Geheimnisse im Kompendium (nur SL) */
const V1111_QT={q:{n:'Quest',S:[['offen','Offen',0],['abg','Abgeschlossen',1],['ges','Gescheitert',-0.5]]},p:{n:'Problem',S:[['offen','Offen',0],['gel','Gelöst',1],['ver','Verschlimmert',-0.5]]},
 g:{n:'Geheimnis',S:[['verb','Verborgen',0],['ent','Entdeckt',0],['gew','Gewahrt / Geschützt',0.5],['verr','Verraten',-1]]}};
function v1111QTyp(l){if(/^Quest [123]$/.test(l)||/^(Auftrag|Auftrag \/ Ziel|Spielerziel|Abenteueraufhänger)$/.test(l))return 'q';
 if(/^(Aktuelle Probleme|Politische Probleme|Gegenwärtiges Problem|Probleme und Rivalitäten|Aktuelles Problem|Wirtschaftliche Schwachstelle|Größtes aktuelles Problem|Probleme|Aktuelle Krise)$/.test(l))return 'p';
 if(/^Geheimnis|^Geheimnisse|^Verborgenes Geheimnis$|^Verborgene Information$|^Konflikt \/ Geheimnis$/.test(l))return 'g';return ''}
function v1111Plain(x){return String(x||'').replace(/\[\[([^|\]]+)\|[^\]]*\]\]/g,'$1').replace(/⟦[^⟧]*⟧/g,'').replace(/\s+/g,' ').trim()}
function v1111QWert(ty,l,x,lv,rows){let w=ty==='g'?25:20;const m=/^Quest ([123])$/.exec(l),lvs=String(lv||'').trim(),st=m?+m[1]:(ty==='q'&&/^[123]$/.test(lvs)?+lvs:0);if(st)w=[0,15,25,35][st];if(l==='Abenteueraufhänger')w=15;
 const s=x.toLowerCase();if(/mord|attentat|verrat|krieg|aufstand|rebellion|putsch|hinricht|entführ|geisel|blut|massaker|vernicht/.test(s))w+=10;if(/erpress|schuld|fälsch|betrug|schmuggel|bestech/.test(s))w+=5;
 const sch=(rows.find(r=>r[0]==='Schwierigkeit')||[])[1]||'';if(ty==='q'&&/sehr schwer/i.test(sch))w+=5;if(/^Größtes/.test(l))w+=5;return Math.max(10,Math.min(50,Math.round(w/5)*5))}
function v1111QListe(a){const R=[],seen=new Set(),cnt={};for(const p of a.pages||[])for(const b of p.blocks||[]){if(b.t!=='tbl'||!b.rows)continue;const rows=b.rows.slice(1).filter(r=>r&&r.length>=2);const lv=(rows.find(r=>r[0]==='Quest'||r[0]==='Queststufe')||[])[1];
 for(const r of rows){const ty=v1111QTyp(r[0]);if(!ty)continue;const x=v1111Plain(r[1]);if(!x||seen.has(ty+'|'+x))continue;seen.add(ty+'|'+x);cnt[r[0]]=(cnt[r[0]]||0)+1;R.push({key:r[0]+'#'+cnt[r[0]],ty,l:r[0],x,w0:v1111QWert(ty,r[0],x,lv,rows)})}}
 const O={q:0,p:1,g:2};R.sort((x,y)=>O[x.ty]-O[y.ty]);V1111.qc[a.id]=R;return R}
function v1111QStN(ty,s){return (V1111_QT[ty].S.find(x=>x[0]===s)||[0,s||'–'])[1]}
function v1111QZust(aid,ent){const q=((V1108.d.qs||{})[aid]||{})[ent.key];return q?{w:q.w,s:q.s,e:q.e||0}:{w:ent.w0,s:V1111_QT[ent.ty].S[0][0],e:0}}
function v1111Komp(){try{if(atlas.player||!v1108Sl()||!V1108.d)return;const a=typeof comp!=='undefined'&&comp.art;if(!a||!/^mg-/.test(a.id))return;const host=$('compArticle');if(!host||host.querySelector('.v1111q'))return;
 const D=V1108.d,key=Object.keys(D.o).find(x=>D.o[x].art==='mg'&&D.o[x].a===a.id);if(!key)return;const L=v1111QListe(a),o=D.o[key];
 const d=document.createElement('div');d.className='v1111q';d.dataset.a=a.id;
 d.innerHTML='<h5 class="comp-h5">Ansehen · Quests, Probleme, Geheimnisse <small>nur Spielleitung · Spieler sehen nichts davon · aktuell '+(o.w>0?'+':'')+o.w+' '+esc(v1108SN(v1108St(o.w)))+'</small></h5>'
  +(L.length?'<div class="comp-tblw"><table class="comp-tbl v1111qt"><tr><th>Art</th><th>Feld</th><th>Inhalt</th><th>Wert</th><th>Status</th><th>Wirkung</th></tr>'+L.map(t=>{const z=v1111QZust(a.id,t);
   return '<tr><td>'+V1111_QT[t.ty].n+'</td><td>'+esc(t.l)+'</td><td title="'+esc(t.x)+'">'+esc(t.x.length>140?t.x.slice(0,137)+'…':t.x)+'</td><td><input type="number" min="10" max="50" step="5" data-v1111qw="'+esc(t.key)+'" value="'+z.w+'"></td>'
    +'<td><select data-v1111qs="'+esc(t.key)+'">'+V1111_QT[t.ty].S.map(([k,l,f])=>'<option value="'+k+'"'+(z.s===k?' selected':'')+'>'+esc(l)+(f?' ('+(f>0?'+':'−')+(Math.abs(f)===1?'':'½ ')+'Wert)':'')+'</option>').join('')+'</select></td><td class="v1108w">'+(z.e?(z.e>0?'+':'')+z.e:'–')+'</td></tr>'}).join('')+'</table></div>'
   +'<p class="v911-note">Ein Statuswechsel ändert das Ansehen sofort; vorher wird gefragt, ob lokal oder übergreifend. Er steht im Protokoll. Werte sind nach Schwere vorbelegt und änderbar.</p>':'<p class="v911-note">Keine Quests, Probleme oder Geheimnisse im Artikel.</p>');
 const kat=host.querySelector('.v1109kat'),h2=[...host.querySelectorAll('h2.comp-sec')].find(x=>/^Spielleitung/.test(x.textContent.trim()));
 if(kat&&h2&&kat.previousElementSibling===h2)kat.parentNode.insertBefore(d,kat.nextSibling);else if(h2)h2.parentNode.insertBefore(d,h2.nextSibling);else (host.querySelector('.comp-page')||host).appendChild(d)}catch(e){console.warn('Quests/Kompendium',e)}}
{const _c=compRender;compRender=function(){const r=_c.apply(this,arguments);v1111Komp();return r}}
function v1111QWeg(o,d,T,ent,z){const P=v1110PlanOrg(o,d,true),n=Math.max(0,P.size-1);return new Promise(res=>{let r=null;
 const m=v1110Modal('<h4>'+esc(T.n)+' · Ansehen eintragen</h4><p>'+esc(ent.l)+': Änderung <b>'+(d>0?'+':'')+d+'</b> bei '+esc(z.n)+'.</p><p>Lokal ändert nur diese Fraktion. Übergreifend ändern sich zusätzlich <b>'+n+'</b> Partner und Partner der Partner anteilig (wie „Übergreifend“ im Ereignis-Formular).</p>'
  +'<div class="v1086bar"><button type="button" class="swgo" data-v1111w="lokal">Lokal</button><button type="button" class="swgo" data-v1111w="ue">Übergreifend ('+n+')</button><button type="button" data-v1111w="nein">Abbrechen</button></div>');
 const done=v=>{if(r)return;r=v;m.remove();res(v==='ue'?P:v==='lokal'?new Map([[o,{d,w:'Ziel'}]]):null)};
 m.addEventListener('click',e=>{const b=e.target.closest('[data-v1111w]');if(b){e.stopPropagation();done(b.dataset.v1111w)}else if(e.target===m)done('nein')},true)})}
async function v1111QSetze(aid,key,neu){const D=V1108.d,k=Object.keys(D.o).find(x=>D.o[x].art==='mg'&&D.o[x].a===aid);if(!k){status('Keine Ansehensfraktion zu diesem Artikel.',true);return}
 const ent=(V1111.qc[aid]||[]).find(x=>x.key===key);if(!ent)return;const T=V1111_QT[ent.ty],neuB=()=>{const el=document.querySelector('.v1111q');if(el)el.remove();v1111Komp()};
 const z0=v1111QZust(aid,ent),w1=neu.w!=null?Math.max(10,Math.min(50,Math.round(+neu.w||0))):z0.w,s1=neu.s||z0.s,f1=(T.S.find(x=>x[0]===s1)||[0,0,0])[2],d0=Math.round(w1*f1)-z0.e;
 let P=null;if(d0){P=await v1111QWeg(k,d0,T,ent,D.o[k]);if(!P){status('Nicht eingetragen.');neuB();return}}const ue=!!(P&&P.size>1);let d=0;
 await v1108Sichern(o=>{const A=(o.qs=o.qs||{})[aid]=(o.qs[aid]||{}),q=A[key]?Object.assign({},A[key]):{w:ent.w0,s:T.S[0][0],e:0},vor={w:q.w,s:q.s,e:q.e||0};
  if(neu.w!=null)q.w=w1;if(neu.s)q.s=neu.s;const f=(T.S.find(x=>x[0]===q.s)||[0,0,0])[2],e=Math.round(q.w*f);d=e-vor.e;q.e=e;A[key]=q;
  const z=o.o[k],ch=[],M=d?(d===d0&&P?P:new Map([[k,{d,w:'Ziel'}]])):new Map();for(const [kk,x] of M){const y=o.o[kk];if(!y)continue;const v=y.w,n=v1108Clamp(v+x.d);if(n!==v){y.w=n;ch.push([kk,v,n])}}
  if(d||vor.s!==q.s)o.log=(o.log||[]).concat([{id:'ev'+Date.now().toString(36),t:new Date().toISOString(),m:'quest',zt:(z?z.n:'')+(d?(ue?' (übergreifend)':' (lokal)'):''),dw:d,g:T.n+' · '+ent.l+': '+v1111QStN(ent.ty,vor.s)+' → '+v1111QStN(ent.ty,q.s)+(vor.w!==q.w?' (Wert '+vor.w+' → '+q.w+')':''),ch,qa:aid,qk:key,qv:vor,qn:{w:q.w,s:q.s,e:q.e}}]).slice(-500);return d},T.n+' · '+ent.l);
 status(T.n+' gespeichert'+(d?' · Ansehen '+(d>0?'+':'')+d+(ue?' übergreifend ('+P.size+' Fraktionen)':' lokal'):'')+'.');neuB()}
/* ---------------- Ereignisse */
function v1111Init(){if(V1111._init)return;V1111._init=1;const ok=()=>V911.tab==='ansehen'&&(typeof V1M==='undefined'||V1M.top==='eco');
 const reset=()=>{V1111.pv=null;const x=document.querySelector('[data-v1111a=ok]');if(x)x.remove()};
 document.addEventListener('click',async e=>{const t=e.target;if(!t.closest)return;
  if(!ok()||!t.closest('.v1108'))return;const b=t.closest('button');if(!b)return;
  if(b.dataset.v1111info){e.preventDefault();e.stopPropagation();v1111Info();return}
  if(b.dataset.v1111sub){e.preventDefault();e.stopPropagation();V1111.sub=b.dataset.v1111sub;v911Render();return}
  const a=b.dataset.v1111a;if(!a)return;e.preventDefault();e.stopPropagation();const E=V1111.e;
  try{if(a==='ein'){V1111.on=true;V1111.pv=null;v911Render();return}if(a==='aus'){V1111.on=false;V1111.pv=null;v911Render();return}
   if(a==='shAlle'||a==='shKeine'){E.sh=new Set(a==='shAlle'?v1111Sh():[]);V1111.pv=null;v911Render();return}
   const ev=v1111Ev().find(x=>x.id===E.id);if(!ev)return;
   if(a==='pv'){const sh=E.sh||new Set(v1111Sh());if(!sh.size){status('Bitte mindestens eine Scherbe wählen.',true);return}V1111.pv=v1111Plan(ev,v1111G(ev),sh,E.ab);v911Render();return}
   if(a==='ok'){b.disabled=true;if(await v1111Ausloesen()!==false){V1111.pv=null;E.ab={};E.gr=null}v911Render();return}}
  catch(err){status('Nicht ausgeführt: '+err.message,true);v911Render()}},true);
 document.addEventListener('input',e=>{const t=e.target;if(!ok()||!t.closest||!t.closest('.v1108'))return;const E=V1111.e;
  if(t.dataset.v1111e==='g'){E.g=+t.value;const v=document.querySelector('.v1111gv');if(v)v.textContent=t.value;reset();return}
  if(t.dataset.v1111e==='gr'){E.gr=t.value;return}},true);
 document.addEventListener('change',async e=>{const t=e.target;if(!t.closest)return;
  if(t.dataset.v1111qw!=null||t.dataset.v1111qs!=null){const box=t.closest('.v1111q');if(!box||!v1108Sl())return;e.stopPropagation();t.disabled=true;
   try{await v1111QSetze(box.dataset.a,t.dataset.v1111qw!=null?t.dataset.v1111qw:t.dataset.v1111qs,t.dataset.v1111qw!=null?{w:t.value}:{s:t.value})}catch(err){status('Nicht gespeichert: '+err.message,true);t.disabled=false}return}
  if(!ok()||!t.closest('.v1108'))return;const E=V1111.e;
  if(t.dataset.v1111e==='id'){E.id=t.value;E.g=null;E.ab={};E.gr=null;V1111.pv=null;v911Render();return}
  if(t.dataset.v1111sh!=null){const s=E.sh||new Set(v1111Sh());if(t.checked)s.add(t.dataset.v1111sh);else s.delete(t.dataset.v1111sh);E.sh=s;reset();return}
  if(t.dataset.v1111ab!=null){E.ab[t.dataset.v1111ab]=t.checked;reset();return}
  if(t.dataset.v1111spe){V1111.spe=t.value;v911Render();return}},true);
 try{document.head.insertAdjacentHTML('beforeend','<style id="v1111css">.v1111evb{background:#7a3a8a!important;color:#fff!important;border-color:#5a2a6a!important}.v1111info{font-weight:700}.v1111ev .v1111b,.v1111spev p{margin:4px 0;max-width:900px}'
  +'.v1111st{display:inline-block;padding:1px 8px;border-radius:10px;font:600 12px system-ui;border:1px solid #8a6a22;color:#3a2a14;background:#fffdf7}.v1111st2{background:#e8c878}.v1111st3{background:#3a2a14;color:#f3e6c8}.v1111aus{color:#7a3a8a;font-weight:600}'
  +'.v1111sh label{white-space:nowrap}.v1111lab{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:6px 0}.v1111lab h5{margin:2px 0 4px}.v1111labp h5{color:#2f6b3a}.v1111labn h5{color:#8a2d23}'
  +'.v1111l{display:inline-flex;gap:4px;align-items:center;margin:0 6px 4px 0;padding:2px 6px;border-radius:4px;font-size:12.5px;background:#fffdf7;border:1px solid #e0d2b0}.v1111labp .v1111l{background:#e3efe0}.v1111labn .v1111l{background:#f4e0dc}.v1111l.kr{outline:2px solid #b07a10}.v1111l b,.v1111c b{color:#b07a10;font-size:10.5px}'
  +'.v1111gt{border-collapse:collapse;width:100%;font-size:13px}.v1111gt td{padding:4px 6px;border-bottom:1px solid #e0d2b0;vertical-align:top}.v1111gt td:first-child{white-space:nowrap;color:#6a5a3a;width:1%}'
  +'.v1111c{display:inline-block;margin:0 4px 4px 0;padding:2px 7px;border-radius:4px;background:#efe4c8;font-size:12.5px}.v1111c.kr{outline:2px solid #b07a10;font-weight:600}'
  +'.v1111hilfe h5{margin:12px 0 4px;color:#e8c878}.v1111hilfe p,.v1111hilfe li{font-size:13px;line-height:1.45}.v1111hilfe details{margin:4px 0}.v1111hilfe summary{cursor:pointer;color:#e8c878}.v1111hw{overflow-x:auto}'
  +'.v1111ht{border-collapse:collapse;font-size:12.5px;margin:4px 0 8px}.v1111ht th,.v1111ht td{padding:3px 7px;border-bottom:1px solid rgba(201,180,138,.25);text-align:left;vertical-align:top}.v1111ht th{color:#c9b48a;font-weight:600}'
  +'.v1108 .v911-modes button.on{background:#5a2a6a!important;color:#fff!important;border-color:#3a1a4a!important}.v1111qt input{width:58px}.v1111qt select{max-width:200px}@media(max-width:640px){.v1111lab{grid-template-columns:1fr}}</style>')}catch(e){}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',v1111Init);else v1111Init();
