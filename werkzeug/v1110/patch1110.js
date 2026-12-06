
/* ================================================================ V11.10 · Ansehen: Filter, Wirkungssymbol, Änderung lokal/übergreifend, Änderung nach Kategorie,
   Verknüpfung mit Kompendium-Labels und Reisejournal, Kategorien im Kompendium (für Spieler geschwärzt bis zur Freigabe).
   Daten: online/ansehen.json (kord: geordnete Kategorien, kdrei: [mitgehen anteilig, fallen anteilig, fallen gleich], kant: Anteil),
   online/ansehen-spieler.json (freigeschaltete Fraktionen mit Stufe, Kategorien k und Wirkungszahlen wp/wm; kc: im Kompendium freigegebene Kategorien).
   Freigabe der Kategorien im Kompendium: atlas.sl7.copen['v1110k:<Artikel-ID>'] (Arbeitsstand). Keine Wirkung auf Atlas- oder Wirtschaftsdaten. */
const V1110={f:{ax:'',val:''},kc:{ax:'besitz',val:'',dw:'',g:'',ue:false,ant:50},pv:null,stumm:0,jq:[]};
function v1110D(){return V1108.d||V1108.sp||null}
function v1110KatL(D){return (D&&D.kat)||[]}
function v1110KatTxt(k,D){if(!k)return '';return v1110KatL(D).filter(([a])=>k[a]&&k[a].length).map(([a,l])=>l+': '+k[a].join(' / ')).join('\n')}
function v1110KatTab(k,D){const L=v1110KatL(D);if(!k||!L.length)return '';return '<table class="v1110kt">'+L.map(([a,l])=>'<tr><td>'+esc(l)+'</td><td>'+(k[a]&&k[a].length?esc(k[a].join(' / ')):'<i>–</i>')+'</td></tr>').join('')+'</table>'}
function v1110Werte(D,ax,nurFrei){const S=new Set();for(const k in D.o){if(nurFrei&&V1108.d&&!D.frei[k])continue;const o=D.o[k];for(const v of ((o.k||{})[ax]||[]))S.add(v)}
 const ord=(V1108.d&&V1108.d.kord||{})[ax];return [...S].sort((a,b)=>ord?ord.indexOf(a)-ord.indexOf(b):a.localeCompare(b))}
function v1110Passt(o){const F=V1110.f;if(!F.ax||!F.val)return true;return ((o.k||{})[F.ax]||[]).includes(F.val)}
function v1110KatFilter(D){const F=V1110.f,L=v1110KatL(D);return '<select data-v1110f="ax"><option value="">Kategorie …</option>'+L.map(([a,l])=>'<option value="'+a+'"'+(F.ax===a?' selected':'')+'>'+esc(l)+'</option>').join('')+'</select>'
 +(F.ax?'<select data-v1110f="val"><option value="">alle Werte</option>'+v1110Werte(D,F.ax).map(v=>'<option'+(F.val===v?' selected':'')+'>'+esc(v)+'</option>').join('')+'</select>':'')}
/* ---------------- Wirkung einer Verbesserung (übergreifend, Grundanteile; zählt jede Gruppe mit Anteil ≠ 0) */
function v1110Wirk(key){const D=V1108.d,A=v1108Adj(),F=D.fak||{},k2=D.k2!=null?+D.k2:0.5,d1=new Map(),d2=new Map();
 for(const [b,r] of (A.get(key)||new Map())){const f=+F[r.t]||0;if(f)d1.set(b,{f,t:r.t})}
 for(const [b,x] of d1)for(const [c,r] of (A.get(b)||new Map())){if(c===key||d1.has(c))continue;let y=Math.sign(x.f)*(+F[r.t]||0)*k2;if(Math.abs(y)>Math.abs(x.f))y=Math.sign(y)*Math.abs(x.f);const o=d2.get(c);if(y&&(!o||Math.abs(y)>Math.abs(o.f)))d2.set(c,{f:y,t:r.t,v:b})}
 return {d1,d2,p:[...d1.values(),...d2.values()].filter(x=>x.f>0).length,m:[...d1.values(),...d2.values()].filter(x=>x.f<0).length}}
/* ---------------- Spielerdatei mit Kategorien, Wirkungszahlen und im Kompendium freigegebenen Kategorien */
v1108SpDatei=function(o){const sp={v:1,stand:new Date().toISOString(),stufen:o.stufen,tn:o.tn,kat:o.kat||[],o:{},x:[],m:{},kc:{}},keep=V1108.d;V1108.d=o;V1108.adj=null;
 try{for(const k in o.o)if(o.frei&&o.frei[k]){const x=o.o[k],w=v1110Wirk(k);sp.o[k]={n:x.n,sh:x.sh,a:x.a,art:x.art,s:v1108St(x.w),wp:w.p,wm:w.m};if(x.k)sp.o[k].k=x.k}}finally{V1108.d=keep;V1108.adj=null}
 const CO=(atlas.sl7&&atlas.sl7.copen)||{};for(const k in o.o){const x=o.o[k];if(x.k&&x.a&&CO['v1110k:'+x.a])sp.kc[x.a]=x.k}
 for(const b of o.b||[]){const A=o.o[b.a],B=o.o[b.b];if(!A||!B||A.art!=='mg'||B.art!=='mg'||A.sh===B.sh)continue;sp.x.push({a:b.a,b:b.b,t:b.t,g:b.g||''});for(const k of [b.a,b.b])sp.m[k]={n:o.o[k].n,sh:o.o[k].sh,a:o.o[k].a}}
 return sp};
/* ---------------- Pläne */
function v1110PlanOrg(key,dw,ue){if(!ue)return new Map([[key,{d:dw,w:'Ziel'}]]);const E=V1108.ev,keep=Object.assign({},E);Object.assign(E,{m:'bez',ziel:key,dw:String(dw),fak:null,k2:null});try{return v1108Plan()}finally{Object.assign(E,keep)}}
function v1110Spek(n,i,j,a){const d=Math.abs(j-i),ex=x=>x===0||x===n-1;if(d===1)return a;if(ex(j)&&(ex(i)||(n===5&&d===3)))return -1;if(n===5&&i===2)return -a;if(n===5&&ex(i)&&d===2)return 0;return -a}
function v1110RelF(val,v,a){const D=V1108.d,R=n=>{for(const k in D.o){const o=D.o[k];if(o.art==='rel'&&o.n===n)return o}return null},S='Sonnenbund der Lichtgeborenen',A=R(val),B=R(v);if(!B)return 0;
 if(val===S)return B.m.kat==='Die alten Götter'?-1:/^Glauben der /.test(B.m.kat||'')?-a:0;if(v===S)return -1;if(A&&B.m.kat===A.m.kat)return a;if(A&&A.sh&&B.sh===A.sh)return -a;return 0}
function v1110F(ax,val,v,a){if(v===val)return 1;const D=V1108.d,ord=(D.kord||{})[ax];if(ord){const i=ord.indexOf(val),j=ord.indexOf(v);return i<0||j<0?0:v1110Spek(ord.length,i,j,a)}
 if(ax==='hrel')return v1110RelF(val,v,a);const t=((D.kdrei||{})[ax]||{})[val];if(!t)return 0;return v===t[0]?a:v===t[1]?-a:v===t[2]?-1:0}
function v1110PlanKat(ax,val,dw,ue,a){const D=V1108.d,P=new Map(),L=(v1110KatL(D).find(x=>x[0]===ax)||[0,ax])[1];
 for(const k in D.o){const V=((D.o[k].k||{})[ax])||[];if(!V.length)continue;if(V.includes(val)){P.set(k,{d:dw,w:L+' = '+val});continue}if(!ue)continue;let best=0,bv='';for(const v of V){const f=v1110F(ax,val,v,a);if(Math.abs(f)>Math.abs(best)){best=f;bv=v}}
  const d=Math.round(dw*best);if(d)P.set(k,{d,w:L+' = '+bv+' ('+(best>0?'mitgehend':best===-1?'fällt gleich':'fällt anteilig')+')'})}return P}
function v1110PvHtml(P){const D=V1108.d;if(!P)return '';const R=[...P].sort((a,b)=>Math.abs(b[1].d)-Math.abs(a[1].d)),nw=R.filter(([k,x])=>v1108St(D.o[k].w)!==v1108St(v1108Clamp(D.o[k].w+x.d))).length;
 return '<h4>Vorschau · '+R.length+' Fraktionen · '+nw+' Stufenwechsel</h4>'+(R.length?'<div class="v1110pvw"><table class="v1097t v1108t"><tr><th>Fraktion</th><th>Scherbe</th><th>Weg</th><th>Vorher</th><th>Änderung</th><th>Nachher</th></tr>'+R.map(([k,x])=>{const o=D.o[k],n=v1108Clamp(o.w+x.d);
  return '<tr><td>'+esc(o.n)+'</td><td>'+esc(v1108ShN(o.sh))+'</td><td>'+esc(x.w)+'</td><td class="v1108w">'+(o.w>0?'+':'')+o.w+' '+v1108Chip(v1108St(o.w))+'</td><td class="v1108w">'+(x.d>0?'+':'')+x.d+'</td><td class="v1108w">'+(n>0?'+':'')+n+' '+v1108Chip(v1108St(n))+'</td></tr>'}).join('')+'</table></div>':'<p>Keine Fraktion betroffen.</p>')}
async function v1110Anwenden(P,m,zt,dw,g){if(!P||!P.size)return;if(!String(g||'').trim()){status('Bitte einen Grund eintragen.',true);return false}const id='ev'+Date.now().toString(36);g=g.trim();
 await v1108Sichern(o=>{const ch=[];for(const [k,x] of P){const z=o.o[k];if(!z)continue;const v=z.w,n=v1108Clamp(v+x.d);if(n!==v){z.w=n;ch.push([k,v,n])}}o.log=(o.log||[]).concat([{id,t:new Date().toISOString(),m,zt,dw,g,ch}]).slice(-500);return ch.length},'Ereignis: '+g);status('Ansehen geändert ('+P.size+' Fraktionen).');return true}
/* ---------------- Dialoge */
function v1110Modal(html,cls){const d=document.createElement('div');d.className='swdlg v1102dlg v1110dlg'+(cls?' '+cls:'');d.innerHTML='<div class="v1110mb">'+html+'</div>';document.body.appendChild(d);d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-v1110x]'))d.remove()});return d}
function v1110Info(key){const D=v1110D(),o=D&&D.o[key];if(!o)return;let h='<h4>'+esc(o.n)+' <small>'+esc(v1108ShN(o.sh))+'</small></h4>';
 if(V1108.d){const w=v1110Wirk(key),nm=k=>esc(V1108.d.o[k].n)+' <small>'+esc(v1108ShN(V1108.d.o[k].sh))+'</small>',tn=V1108.d.tn||{};
  const L=[...[...w.d1].map(([k,x])=>[k,x,1]),...[...w.d2].map(([k,x])=>[k,x,2])];const pos=L.filter(x=>x[1].f>0),neg=L.filter(x=>x[1].f<0);
  h+='<p>Eine Verbesserung des Ansehens verbessert zusätzlich <b>'+pos.length+'</b> weitere Gruppen und verschlechtert <b>'+neg.length+'</b> weitere Gruppen.</p>'
   +(pos.length?'<details open><summary>Verbessert ('+pos.length+')</summary><ul class="v1110ul">'+pos.map(([k,x,s])=>'<li>'+nm(k)+' · '+esc(tn[x.t]||x.t)+(s===2?' (2. Stufe über '+esc(V1108.d.o[x.v].n)+')':'')+' · '+Math.round(x.f*100)+' %</li>').join('')+'</ul></details>':'')
   +(neg.length?'<details open><summary>Verschlechtert ('+neg.length+')</summary><ul class="v1110ul">'+neg.map(([k,x,s])=>'<li>'+nm(k)+' · '+esc(tn[x.t]||x.t)+(s===2?' (2. Stufe über '+esc(V1108.d.o[x.v].n)+')':'')+' · '+Math.round(x.f*100)+' %</li>').join('')+'</ul></details>':'')}
 else h+='<p>Eine Verbesserung des Ansehens verbessert zusätzlich <b>'+(+o.wp||0)+'</b> weitere Gruppen und verschlechtert <b>'+(+o.wm||0)+'</b> weitere Gruppen.</p>';
 if(o.k)h+='<h5>Kategorien</h5>'+v1110KatTab(o.k,D);v1110Modal(h+'<div class="v1086bar"><button type="button" class="swgo" data-v1110x>Schließen</button></div>')}
function v1110OrgDlg(key){const D=V1108.d,o=D&&D.o[key];if(!o)return;const st={dw:'',g:'',ue:false,P:null};
 const d=v1110Modal('<h4>Ansehen ändern · '+esc(o.n)+' <small>'+esc(v1108ShN(o.sh))+'</small></h4><p>aktuell '+(o.w>0?'+':'')+o.w+' '+v1108Chip(v1108St(o.w))+'</p>'
  +'<div class="v1108bar"><label>Änderung <input type="number" min="-100" max="100" step="1" data-v1110o="dw" style="width:80px"></label><label><input type="radio" name="v1110ou" value="0" checked data-v1110o="ue"> Lokal</label><label><input type="radio" name="v1110ou" value="1" data-v1110o="ue"> Übergreifend</label></div>'
  +'<div class="v1108bar"><label style="flex:1">Grund <input type="text" maxlength="200" data-v1110o="g" placeholder="Pflicht" style="width:100%"></label></div>'
  +'<div class="v1108bar"><button type="button" data-v1110oa="pv">Vorschau</button><button type="button" class="v1108go" data-v1110oa="ok" disabled>Anwenden</button><button type="button" data-v1110x>Abbrechen</button></div><div class="v1110opv"></div>','v1110weit');
 const q=s=>d.querySelector(s),reset=()=>{st.P=null;q('.v1110opv').innerHTML='';q('[data-v1110oa=ok]').disabled=true};
 d.addEventListener('input',e=>{const t=e.target;if(t.dataset.v1110o==='dw')st.dw=t.value;if(t.dataset.v1110o==='g')st.g=t.value;if(t.dataset.v1110o==='ue')st.ue=t.value==='1';reset()});
 d.addEventListener('change',e=>{const t=e.target;if(t.dataset.v1110o==='ue'){st.ue=t.value==='1';reset()}});
 d.addEventListener('click',async e=>{const b=e.target.closest('[data-v1110oa]');if(!b)return;const dw=Math.round(+st.dw||0);
  if(b.dataset.v1110oa==='pv'){if(!dw){status('Bitte eine Änderung ungleich 0 eintragen.',true);return}st.P=v1110PlanOrg(key,dw,st.ue);q('.v1110opv').innerHTML=v1110PvHtml(st.P);q('[data-v1110oa=ok]').disabled=!st.P.size;return}
  if(b.dataset.v1110oa==='ok'){if(!st.g.trim()){status('Bitte einen Grund eintragen.',true);return}b.disabled=true;try{if(await v1110Anwenden(st.P,st.ue?'bez':'einzeln',o.n+(st.ue?' (übergreifend)':' (lokal)'),dw,st.g)!==false){d.remove();v911Render()}}catch(err){status('Nicht ausgeführt: '+err.message,true);b.disabled=false}}})}
/* ---------------- Darstellung SL */
v1108SlHtml=function(){const D=V1108.d;if(!D)return '<p>'+esc(V1108.err||'Keine Daten.')+'</p>';if(V1108.sub==='ereignis')V1108.sub='liste';const s=V1108.sub;
 let h='<div class="v1108"><h3>Ansehen der Gruppe <small>nur Spielleitung · Spieler sehen nur freigeschaltete Fraktionen und die Stufe</small></h3><div class="v911-modes">'
  +[['liste','Fraktionen'],['bez','Beziehungen zwischen Scherben'],['log','Protokoll']].map(([k,l])=>'<button data-v1108sub="'+k+'" class="'+(s===k?'on':'')+'">'+l+'</button>').join('')+'</div>';
 h+=s==='bez'?v1108BezHtml():s==='log'?v1108LogHtml():v1108ListeHtml();return h+'</div>'};
{const _f=v1108Filter;v1108Filter=function(){const D=V1108.d;return _f.apply(this,arguments).filter(k=>v1110Passt(D.o[k]))}}
function v1110KcHtml(){const D=V1108.d,K=V1110.kc,L=v1110KatL(D);if(!L.length)return '';
 return '<div class="v1108ev v1110kc"><div class="v1108bar"><b>Änderung nach Kategorie</b><select data-v1110k="ax">'+L.map(([a,l])=>'<option value="'+a+'"'+(K.ax===a?' selected':'')+'>'+esc(l)+'</option>').join('')+'</select>'
  +'<select data-v1110k="val"><option value="">– Wert –</option>'+v1110Werte(D,K.ax).map(v=>'<option'+(K.val===v?' selected':'')+'>'+esc(v)+'</option>').join('')+'</select>'
  +'<label>Änderung <input type="number" min="-100" max="100" step="1" data-v1110k="dw" value="'+esc(String(K.dw))+'" style="width:76px"></label>'
  +'<label><input type="radio" name="v1110ku" value="0" data-v1110k="ue"'+(K.ue?'':' checked')+'> Lokal</label><label><input type="radio" name="v1110ku" value="1" data-v1110k="ue"'+(K.ue?' checked':'')+'> Übergreifend</label>'
  +(K.ue?'<label title="mitgehen +Anteil · anteilig fallen −Anteil · gleich fallen −100 %">Anteil <input type="number" min="0" max="100" step="5" data-v1110k="ant" value="'+esc(String(K.ant))+'" style="width:60px"> %</label>':'')
  +'<button type="button" class="v1110ev" disabled title="Folgt im nächsten Schritt">Ansehen-Event</button></div>'
  +'<div class="v1108bar"><label style="flex:1">Grund <input type="text" maxlength="200" data-v1110k="g" value="'+esc(K.g)+'" placeholder="z. B. Bürgerrat ersetzt die Monarchie (Pflicht)" style="width:100%"></label><button data-v1110ka="pv">Vorschau</button>'+(V1110.pv&&V1110.pv.size?'<button class="v1108go" data-v1110ka="ok">Anwenden ('+V1110.pv.size+')</button>':'')+'</div>'
  +(V1110.pv?v1110PvHtml(V1110.pv):'')+'</div>'}
v1108ListeHtml=function(){const D=V1108.d,F=V1108.f,L=v1108Filter(),SH=v1108ShL(D),nf=Object.keys(D.frei||{}).filter(k=>D.frei[k]).length;
 let h=v1110KcHtml()+'<div class="v1108bar"><input type="search" data-v1108f="q" placeholder="Name der Gruppe" value="'+esc(F.q)+'">'+v1110KatFilter(D)
  +'<select data-v1108f="sh"><option value="">Alle Scherben</option>'+SH.map(x=>'<option value="'+esc(x||'_')+'"'+((x||'_')===F.sh?' selected':'')+'>'+esc(v1108ShN(x))+'</option>').join('')+'</select>'
  +'<select data-v1108f="art"><option value="">Alle Arten</option>'+Object.keys(V1108_ART).map(a=>'<option value="'+a+'"'+(F.art===a?' selected':'')+'>'+V1108_ART[a]+'</option>').join('')+'</select>'
  +'<select data-v1108f="frei"><option value="">Freigeschaltet und gesperrt</option><option value="1"'+(F.frei==='1'?' selected':'')+'>nur freigeschaltet</option><option value="0"'+(F.frei==='0'?' selected':'')+'>nur gesperrt</option></select>'
  +'<span class="v1108n">'+L.length+' angezeigt · '+nf+' freigeschaltet</span><button data-v1108a="alleFrei">Angezeigte freischalten</button><button data-v1108a="alleSperr">Angezeigte sperren</button></div>';
 const G=new Map();for(const k of L){const sh=D.o[k].sh||'';if(!G.has(sh))G.set(sh,[]);G.get(sh).push(k)}
 for(const sh of SH){const K=G.get(sh);if(!K)continue;K.sort((a,b)=>D.o[a].n.localeCompare(D.o[b].n));
  h+='<h4>'+esc(v1108ShN(sh))+' <small>('+K.length+')</small></h4><table class="v1097t v1108t"><tr><th title="Für Spieler freigeschaltet">Frei</th><th>Fraktion</th><th>Art · Kategorie</th><th>Haltung</th><th>Wert</th><th>Stufe</th><th>Kategorien</th><th></th><th></th></tr>'
   +K.map(k=>{const o=D.o[k],st=v1108St(o.w),kt=v1110KatTxt(o.k,D);return '<tr><td><input type="checkbox" data-v1108frei="'+esc(k)+'"'+(D.frei[k]?' checked':'')+'></td><td'+(kt?' title="'+esc(kt)+'"':'')+'>'+v1108Link(o,k)+'</td><td>'+esc(V1108_ART[o.art])+(o.m&&o.m.kat?' · '+esc(o.m.kat):'')+'</td><td>'+esc((o.m||{}).loy||'')+'</td><td class="v1108w">'+(o.w>0?'+':'')+o.w+'</td><td>'+v1108Chip(st)+'</td>'
    +'<td class="v1109kz">'+esc(o.k?v1110KatL(D).map(([a])=>(o.k[a]||[]).join(' / ')).filter(Boolean).join(' · '):'')+'</td><td><button class="v1110i" data-v1110i="'+esc(k)+'" title="Wirkung einer Verbesserung" aria-label="Wirkung">i</button></td><td><button data-v1110o="'+esc(k)+'">Ändern</button></td></tr>'}).join('')+'</table>'}
 return h};
/* ---------------- Darstellung Spieler */
v1108SpHtml=function(){const D=V1108.sp;if(!D)return '<p>Keine Daten.</p>';const q=(V1108.f.q||'').trim().toLowerCase(),fs=V1108.f.sh;
 const keys=Object.keys(D.o||{}).filter(k=>{const o=D.o[k];return (!q||o.n.toLowerCase().includes(q))&&(!fs||(o.sh||'_')===fs)&&v1110Passt(o)});const SH=v1108ShL(D);
 let h='<div class="v1108"><h3>Ansehen der Gruppe</h3><p class="v911-note">Wie die Fraktionen eurer Gruppe gegenüberstehen. Die Spielleitung schaltet Fraktionen frei, sobald ihr sie kennt. Das Symbol „i“ zeigt, wie viele weitere Gruppen eine Verbesserung des Ansehens mitbewegt.</p>';
 if(!Object.keys(D.o||{}).length)return h+'<p>Noch keine Fraktionen freigeschaltet.</p></div>';
 h+='<div class="v1108bar"><input type="search" data-v1108f="q" placeholder="Name der Gruppe" value="'+esc(V1108.f.q)+'">'+v1110KatFilter(D)+'<select data-v1108f="sh"><option value="">Alle Scherben</option>'+SH.map(x=>'<option value="'+esc(x||'_')+'"'+((x||'_')===fs?' selected':'')+'>'+esc(v1108ShN(x))+'</option>').join('')+'</select><span class="v1108n">'+keys.length+' angezeigt</span></div>';
 for(const s of SH){const L=keys.filter(k=>(D.o[k].sh||'')===s).sort((a,b)=>D.o[a].n.localeCompare(D.o[b].n));if(!L.length)continue;
  h+='<h4>'+esc(v1108ShN(s))+'</h4><table class="v1097t v1108t"><tr><th>Fraktion</th><th>Art</th><th>Ansehen</th><th></th></tr>'+L.map(k=>{const o=D.o[k],kt=v1110KatTxt(o.k,D);return '<tr><td'+(kt?' title="'+esc(kt)+'"':'')+'>'+v1108Link(o,k)+'</td><td>'+esc(V1108_ART[o.art]||'')+'</td><td>'+v1108Chip(o.s,D)+'</td><td><button class="v1110i" data-v1110i="'+esc(k)+'" title="Wirkung und Kategorien" aria-label="Wirkung">i</button></td></tr>'}).join('')+'</table>'}
 return h+'</div>'};
/* ---------------- Freischalten ⇄ Kompendium-Labels */
function v1110SpLab(){const C=v1zziLab(),N=new Set((typeof V1095!=='undefined'&&(V1095.liste||[])||[]).map(x=>x.name));let L=C.L.filter(l=>N.has(l));if(!L.length)L=C.L.filter(l=>l!=='Allgemeinwissen');return L}
function v1110Labels(arts,on){if(atlas.player||!arts.length)return 0;const C=v1zziLab(),PL=v1110SpLab();let n=0;for(const id of arts){const x=(C.a[id]||[]).filter(l=>!PL.includes(l));if(on)x.push(...PL);if(x.length)C.a[id]=x;else delete C.a[id];n++}
 v7Dirty++;status('Labels im Kompendium '+(on?'vergeben':'entfernt')+': '+n+' Artikel.');return n}
{const _fp=v1108FreiPlan;v1108FreiPlan=function(L,v){_fp.apply(this,arguments);if(V1110.stumm||!v1108Sl())return;const D=V1108.d,arts=L.map(k=>D.o[k]).filter(o=>o&&o.art==='mg'&&o.a).map(o=>o.a);if(!arts.length)return;
 const C=v1zziLab(),PL=v1110SpLab(),need=arts.filter(id=>v?PL.some(l=>!(C.a[id]||[]).includes(l)):PL.some(l=>(C.a[id]||[]).includes(l)));if(!need.length)return;
 setTimeout(()=>{if(confirm(v?'Labels im Kompendium vergeben (alle Spieler) für '+need.length+' Machtgruppe(n)?':'Labels im Kompendium entfernen für '+need.length+' Machtgruppe(n)?'))v1110Labels(need,v)},50)}}
{const _s=v1zziSet;v1zziSet=function(id,l,on){const r=_s.apply(this,arguments);if(atlas.player||!on||!v1108Sl())return r;
 (async()=>{try{if(!V1108.d)await v1108Laden(true);const D=V1108.d;if(!D)return;const k=Object.keys(D.o).find(x=>D.o[x].art==='mg'&&D.o[x].a===id);if(!k||D.frei[k])return;
  if(confirm('„'+D.o[k].n+'“ für das Ansehen freischalten?')){V1110.stumm++;try{v1108FreiPlan([k],true)}finally{V1110.stumm--}}}catch(e){}})();return r}}
/* ---------------- Reisejournal: Machtgruppen am Zielpunkt */
{const _u=v1uScout;v1uScout=function(prev,pt,et){const r=_u.apply(this,arguments);try{if(!atlas.player&&pt&&v1108Sl())v1110Journal(pt)}catch(e){}return r}}
async function v1110Journal(pt){if(!V1108.d)await v1108Laden(true);const D=V1108.d;if(!D)return;const sh=pt.shard,r=pt.r||v1uR(sh),M=new Map(),sec=new Set((v7SecretF()||[]).map(f=>f.shard+'|'+f.id));
 const add=(id,ort,d)=>{const k='mg:'+sh+'|'+id;if(!D.o[k]||D.frei[k])return;const o=M.get(k);if(!o||d<o.d)M.set(k,{k,ort,d})};
 for(const c of atlas.cities||[]){if(c.shard!==sh||!c.xy)continue;const d=v1mD(sh,c.xy,pt.xy);if(d>r)continue;if(c.mgId)add(c.mgId,c.name,d);for(const f of atlas.factions||[])if(f.shard===sh&&(f.seats||[]).includes(c.name))add(f.id,c.name,d)}
 for(const f of v7SecretF()||[]){if(f.shard!==sh)continue;try{const s=factionSeat(f);if(s&&s.xy){const d=v1mD(sh,s.xy,pt.xy);if(d<=r)add(f.id,s.name||'',d)}}catch(e){}}
 if(!M.size)return;V1110.jq.push({L:[...M.values()].sort((a,b)=>a.d-b.d),sec,r});v1110JNext()}
function v1110JNext(){if(document.getElementById('v1uAsk')||document.getElementById('v1110Ask')){setTimeout(v1110JNext,600);return}const q=V1110.jq.shift();if(!q)return;const D=V1108.d;
 const d=v1110Modal('<h4>Machtgruppen am Zielpunkt</h4><p>Im Sichtradius ('+v1mF1(q.r)+' km) am Ziel der Reise sind diese Machtgruppen ansässig. Für das Ansehen freischalten? Freigeschaltete erhalten die Labels aller Spieler; geheime Gruppen werden zusätzlich im Kompendium freigegeben. Kein Journaleintrag.</p>'
  +'<div class="v1u-tools"><button class="minor" data-v1110ja="all">alle</button><button class="minor" data-v1110ja="none">keine</button></div><div class="v1110jl">'
  +q.L.map((c,i)=>{const o=D.o[c.k],g=q.sec.has(c.k.slice(3));return '<label class="v1110jr'+(g?' v1110geh':'')+'"><input type="checkbox" data-v1110ji="'+i+'"'+(g?'':' checked')+'><b>'+esc(o.n)+'</b>'+(g?' <span class="v1110gh">GEHEIM – für Spieler verborgen</span>':'')+'<small>'+esc(c.ort||'')+' · '+v1mF1(c.d)+' km · '+esc((o.m||{}).kat||'')+'</small></label>'}).join('')+'</div>'
  +'<div class="v1086bar"><button type="button" class="swgo" data-v1110ja="ok">Freischalten</button><button type="button" data-v1110ja="no">Keine freischalten</button></div>');
 d.id='v1110Ask';d.addEventListener('click',e=>{const b=e.target.closest('[data-v1110ja]');if(!b)return;const a=b.dataset.v1110ja;if(a==='all'||a==='none'){d.querySelectorAll('[data-v1110ji]').forEach(x=>x.checked=a==='all');return}
  const sel=a==='ok'?[...d.querySelectorAll('[data-v1110ji]:checked')].map(x=>q.L[+x.dataset.v1110ji]):[];d.remove();
  if(sel.length){const keys=sel.map(c=>c.k);V1110.stumm++;try{v1108FreiPlan(keys,true)}finally{V1110.stumm--}v1110Labels(keys.map(k=>D.o[k].a).filter(Boolean),true);
   let ng=0;for(const k of keys){const fk=k.slice(3);if(q.sec.has(fk)&&!v7FOpen(fk)){v7SetF(fk,true);ng++}}status(keys.length+' Machtgruppe(n) für das Ansehen freigeschaltet'+(ng?', '+ng+' geheime im Kompendium freigegeben':'')+'.')}
  setTimeout(v1110JNext,0)})}
/* ---------------- Kompendium: Kategorien (SL mit Freigabe-Knopf; Spieler geschwärzt bis zur Freigabe) */
function v1110KompKey(a){return 'v1110k:'+a.id}
v1109Komp=function(){try{const a=typeof comp!=='undefined'&&comp.art;if(!a||!/^mg-/.test(a.id))return;const host=$('compArticle');if(!host||host.querySelector('.v1109kat'))return;
 const sl=!atlas.player&&v1108Sl()&&V1108.d,D=v1110D();let k=null;
 if(sl){const key=Object.keys(V1108.d.o).find(x=>V1108.d.o[x].a===a.id);k=key&&V1108.d.o[key].k;if(!k)return}
 else{if(typeof v9cProt==='function'&&v9cProt(a)&&!(typeof v9cFull==='function'&&v9cFull(a)))return;if(!V1108.sp)return;k=(V1108.sp.kc||{})[a.id]||null}
 const L=v1110KatL(D);if(!L.length)return;const open=!!(atlas.sl7&&atlas.sl7.copen&&atlas.sl7.copen[v1110KompKey(a)]);
 const d=document.createElement('div');d.className='v1109kat';
 d.innerHTML='<h5 class="comp-h5">Kategorien'+(sl?' <small>'+(open?'für Spieler freigegeben':'für Spieler geschwärzt')+'</small> <button type="button" class="v1110kb" data-v1110kom="'+esc(a.id)+'">'+(open?'Für Spieler sperren':'Für Spieler freigeben')+'</button>':'')+'</h5>'
  +'<div class="comp-tblw"><table class="comp-tbl"><tr><th>Kategorie</th><th>Zuordnung</th></tr>'+L.map(([ax,l])=>'<tr><td>'+esc(l)+'</td><td>'+(k?(k[ax]&&k[ax].length?esc(k[ax].join(' / ')):'<i>nicht zugeordnet</i>'):'<span class="comp-redx" title="Geschwärzt – Freigabe durch die Spielleitung">'+v95Bar(10+(l.length%7)*2)+'</span>')+'</td></tr>').join('')+'</table></div>';
 if(sl){const h2=[...host.querySelectorAll('h2.comp-sec')].find(x=>/^Spielleitung/.test(x.textContent.trim()));if(h2){h2.parentNode.insertBefore(d,h2.nextSibling);return}}
 const anc=host.querySelector('.v1108komp')||(()=>{const h5=[...host.querySelectorAll('h5')].find(x=>/^Beziehungen \(\d+\)/.test(x.textContent.trim()));return h5&&h5.nextElementSibling&&h5.nextElementSibling.classList.contains('comp-tblw')?h5.nextElementSibling:h5})();
 if(anc)anc.parentNode.insertBefore(d,anc.nextSibling);else (host.querySelector('.comp-page')||host).appendChild(d)}catch(e){console.warn('Kategorien/Kompendium',e)}};
/* ---------------- Ereignisse */
function v1110Init(){if(V1110._init)return;V1110._init=1;const ok=()=>V911.tab==='ansehen'&&(typeof V1M==='undefined'||V1M.top==='eco');
 document.addEventListener('click',async e=>{const t=e.target;if(!t.closest)return;
  const kb=t.closest('[data-v1110kom]');if(kb){e.preventDefault();e.stopPropagation();const id=kb.dataset.v1110kom,on=!(atlas.sl7&&atlas.sl7.copen&&atlas.sl7.copen['v1110k:'+id]);v95Set(['v1110k:'+id],on);
   try{await v1108Sichern(()=>0,'Kategorien im Kompendium '+(on?'freigegeben':'gesperrt'))}catch(err){status('Spielerdatei nicht aktualisiert: '+err.message,true)}return}
  if(!ok()||!t.closest('.v1108'))return;const b=t.closest('button');if(!b)return;
  if(b.dataset.v1110i){e.preventDefault();e.stopPropagation();v1110Info(b.dataset.v1110i);return}
  if(b.dataset.v1110o){e.preventDefault();e.stopPropagation();v1110OrgDlg(b.dataset.v1110o);return}
  if(b.dataset.v1110ka){e.preventDefault();e.stopPropagation();const K=V1110.kc,dw=Math.round(+K.dw||0);
   if(b.dataset.v1110ka==='pv'){if(!K.val){status('Bitte einen Wert wählen.',true);return}if(!dw){status('Bitte eine Änderung ungleich 0 eintragen.',true);return}V1110.pv=v1110PlanKat(K.ax,K.val,dw,K.ue,Math.max(0,Math.min(100,+K.ant||0))/100);v911Render();return}
   if(b.dataset.v1110ka==='ok'){b.disabled=true;const L=(v1110KatL(V1108.d).find(x=>x[0]===K.ax)||[0,K.ax])[1];try{if(await v1110Anwenden(V1110.pv,'global',L+' = '+K.val+(K.ue?' (übergreifend)':' (lokal)'),dw,K.g)!==false){V1110.pv=null;K.dw='';K.g=''}}catch(err){status('Nicht ausgeführt: '+err.message,true)}v911Render();return}}},true);
 document.addEventListener('input',e=>{const t=e.target;if(!ok()||!t.closest||!t.closest('.v1108'))return;const K=V1110.kc;
  if(t.dataset.v1110k==='dw'||t.dataset.v1110k==='g'||t.dataset.v1110k==='ant'){K[t.dataset.v1110k]=t.value;if(t.dataset.v1110k!=='g'&&V1110.pv){V1110.pv=null;const x=document.querySelector('[data-v1110ka=ok]');if(x)x.remove()}}},true);
 document.addEventListener('change',e=>{const t=e.target;if(!ok()||!t.closest||!t.closest('.v1108'))return;
  if(t.dataset.v1110f){V1110.f[t.dataset.v1110f]=t.value;if(t.dataset.v1110f==='ax')V1110.f.val='';v911Render();return}
  if(t.dataset.v1110k==='ax'){V1110.kc.ax=t.value;V1110.kc.val='';V1110.pv=null;v911Render();return}
  if(t.dataset.v1110k==='val'){V1110.kc.val=t.value;V1110.pv=null;v911Render();return}
  if(t.dataset.v1110k==='ue'){V1110.kc.ue=t.value==='1';V1110.pv=null;v911Render();return}},true);
 try{document.head.insertAdjacentHTML('beforeend','<style id="v1110css">.v1110i{width:24px;height:24px;border-radius:50%;padding:0!important;font:italic 700 13px Georgia,serif}.v1110ev{opacity:.55;cursor:not-allowed!important}.v1110kc{margin-bottom:8px}.v1110pvw{max-height:340px;overflow:auto}'
  +'.v1110dlg .v1110mb{width:min(560px,calc(100vw - 32px));max-height:calc(100vh - 60px);overflow:auto}.v1110dlg.v1110weit .v1110mb{width:min(860px,calc(100vw - 32px))}.v1110dlg input[type=text],.v1110dlg input[type=number]{background:#120f0b;color:#f3e6c8;border:1px solid #5a4a30;border-radius:6px;padding:4px 6px}'
  +'.v1110dlg h4 small{color:#a8977a;font-weight:400}.v1110dlg .v1108t{color:#3a2a14;background:#f7efda}.v1110kt{border-collapse:collapse;width:100%;font-size:13px}.v1110kt td{padding:3px 8px;border-bottom:1px solid rgba(201,180,138,.25);vertical-align:top}.v1110kt td:first-child{color:#c9b48a;white-space:nowrap}'
  +'.v1110ul{margin:4px 0 8px;padding-left:18px;font-size:13px;max-height:220px;overflow:auto}.v1110ul small{color:#a8977a}.v1110jl{max-height:50vh;overflow:auto;margin:6px 0}.v1110jr{display:flex;flex-wrap:wrap;gap:6px;align-items:baseline;padding:4px 2px;border-bottom:1px solid rgba(201,180,138,.2)}.v1110jr small{color:#a8977a;width:100%;padding-left:22px}'
  +'.v1110gh{color:#ff3b30;font-weight:900;font-size:15px;letter-spacing:.5px}.v1110geh b{color:#ff6b5e}.v1110kb{margin-left:8px;font-size:11px;padding:1px 8px;border:1px solid #8a6a22;background:#f3e2b8;border-radius:6px;color:#3a2a14;cursor:pointer}'
  +'</style>')}catch(e){}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',v1110Init);else v1110Init();
