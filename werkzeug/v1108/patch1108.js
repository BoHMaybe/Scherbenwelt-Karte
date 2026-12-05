
/* ================================================================ V11.08 · Ansehen der Gruppe bei Fraktionen (Tabellen › Ansehen)
   Daten live im SL-Repo: online/ansehen.json (nur SL: Werte −100…+100, Merkmale, Freischaltungen, zusätzliche Beziehungen, Protokoll)
   und online/ansehen-spieler.json (nur freigeschaltete Organisationen mit Stufe, Beziehungen zwischen Scherben für das Kompendium).
   Schlüssel: Machtgruppen 'mg:<Scherbe>|<Kennung>' (Kennungen kommen in mehreren Scherben vor), Religionen/Söldner 'ka:<Artikel-ID>'.
   Änderungsarten: einzeln (geheim) · mit Beziehungen (Partner anteilig, Partner der Partner: Anteil × Faktor zweite Stufe, Vorzeichen des ersten
   Glieds, höchstens so stark wie beim Partner) · global nach Merkmal. Beziehungen gelten auch bei einseitiger Nennung.
   Keine Wirkung auf Machtgruppen-, Adels- oder Wirtschaftsdaten des Atlas. */
const V1108={d:null,sp:null,t:0,err:'',sub:'liste',f:{sh:'',art:'',q:'',frei:''},ev:{m:'einzeln',ziel:'',dw:'',g:'',gf:'typ',gv:'',fak:null,k2:null},pv:null,busy:false,adj:null,adjK:'',fq:{},ft:0,bf:{q:''}};
const V1108_ART={mg:'Machtgruppe',rel:'Religion',sold:'Söldner'},V1108_GF=[['sh','Scherbe'],['art','Art'],['typ','Typ'],['loy','Haltung zum Imperium'],['kat','Kategorie'],['rel','Religion']];
const V1108_FT=['alliance','pact','league','vassal','lehn','glaube','dependency','vertrag','trade','contact','rivalry','competition'];
function v1108St(w){w=Math.round(+w||0);if(w>=-9&&w<=9)return 0;const s=Math.min(5,1+Math.floor((Math.abs(w)-10)/18));return w>0?s:-s}
function v1108SN(s,D){const L=(D||V1108.d||V1108.sp||{}).stufen||[];return L[s+5]||String(s)}
function v1108Farbe(s){return ['#7a1010','#9b2c1f','#b5532a','#c27a3a','#b39a5e','#8c8577','#7f9a5a','#5f8f3e','#3f7f3a','#2f6f4f','#1f5f5f'][s+5]}
function v1108Chip(s,D){return '<span class="v1108chip" style="background:'+v1108Farbe(s)+'">'+esc(v1108SN(s,D))+'</span>'}
function v1108Sl(){return typeof v1097Sl==='function'&&v1097Sl()}
function v1108Online(){return typeof V1095!=='undefined'&&(V1095.mode==='sl'||V1095.mode==='spieler')}
function v1108Clamp(w){return Math.max(-100,Math.min(100,Math.round(w)))}
async function v1108Laden(force){if(V1108.busy&&!force)return;if(!force&&Date.now()-V1108.t<60000&&(V1108.d||V1108.sp))return;if(!v1108Online()){V1108.err='Das Ansehen gibt es nur im Web-Atlas mit Anmeldung.';return}
 V1108.busy=true;try{if(v1108Sl()){const g=await v1097Get(V1097_SL,'online/ansehen.json',v1097TokSL());V1108.d=g.obj;V1108.err=g.obj?'':'Noch keine Ansehensdaten vorhanden.'}
  else{const g=await v1097Get(V1097_SL,'online/ansehen-spieler.json',v1097TokSL());V1108.sp=g.obj;V1108.err=''}V1108.t=Date.now();V1108.adj=null}catch(e){V1108.err='Laden nicht möglich: '+e.message}finally{V1108.busy=false}}
function v1108SpDatei(o){const sp={v:1,stand:new Date().toISOString(),stufen:o.stufen,tn:o.tn,o:{},x:[],m:{}};
 for(const k in o.o)if(o.frei&&o.frei[k]){const x=o.o[k];sp.o[k]={n:x.n,sh:x.sh,a:x.a,art:x.art,s:v1108St(x.w)}}
 for(const b of o.b||[]){const A=o.o[b.a],B=o.o[b.b];if(!A||!B||A.art!=='mg'||B.art!=='mg'||A.sh===B.sh)continue;sp.x.push({a:b.a,b:b.b,t:b.t,g:b.g||''});for(const k of [b.a,b.b])sp.m[k]={n:o.o[k].n,sh:o.o[k].sh,a:o.o[k].a}}
 return sp}
async function v1108Sichern(fn,msg){const tok=v1097TokSL();let res=null;const r=await v1097Mod(V1097_SL,'online/ansehen.json',tok,o=>{if(!o)throw new Error('Ansehensdaten fehlen');res=fn(o);o.stand=new Date().toISOString();return o},'Ansehen · '+(msg||'Änderung'));
 V1108.d=r.obj;V1108.t=Date.now();V1108.adj=null;await v1097Mod(V1097_SL,'online/ansehen-spieler.json',tok,()=>v1108SpDatei(r.obj),'Ansehen · Spieleransicht');return res}
/* ---------------- Beziehungen (einseitige Nennung gilt für beide Seiten) */
function v1108Adj(){const D=V1108.d;if(!D)return new Map();const key=D.stand+':'+(D.b||[]).length;if(V1108.adj&&V1108.adjK===key)return V1108.adj;const M=new Map(),F=D.fak||{};
 const add=(a,b,t,g)=>{if(!D.o[a]||!D.o[b]||a===b)return;for(const [x,y] of [[a,b],[b,a]]){let m=M.get(x);if(!m)M.set(x,m=new Map());const f=+F[t]||0,o=m.get(y);if(!o||Math.abs(f)>Math.abs(+F[o.t]||0))m.set(y,{t,g})}};
 for(const r of atlas.relations||[])add('mg:'+r.shard+'|'+r.a,'mg:'+r.shard+'|'+r.b,r.type,'');
 const of=(((atlas.wkl||{}).org||{}).f)||{};for(const k in of){const p=of[k]&&of[k][2];if(p){const s=k.split('|')[0];add('mg:'+k,'mg:'+s+'|'+p,'lehn','Lehnsherr')}}
 for(const b of D.b||[])add(b.a,b.b,b.t,b.g||'');V1108.adj=M;V1108.adjK=key;return M}
function v1108Fak(){const E=V1108.ev,D=V1108.d;return Object.assign({},D.fak||{},E.fak||{})}
function v1108K2(){const E=V1108.ev;return E.k2!=null?+E.k2:(V1108.d.k2!=null?+V1108.d.k2:0.5)}
function v1108Plan(){const D=V1108.d,E=V1108.ev,dw=Math.round(+E.dw||0),P=new Map();if(!D||!dw)return P;
 if(E.m==='global'){for(const k in D.o){const o=D.o[k];const v=E.gf==='sh'?(o.sh||'Scherbenübergreifend'):E.gf==='art'?V1108_ART[o.art]:((o.m||{})[E.gf]||'');if(String(v)===String(E.gv))P.set(k,{d:dw,w:'Merkmal'})}return P}
 if(!D.o[E.ziel])return P;P.set(E.ziel,{d:dw,w:'Ziel'});if(E.m!=='bez')return P;
 const A=v1108Adj(),F=v1108Fak(),k2=v1108K2(),tn=D.tn||{},d1=new Map();
 for(const [b,r] of (A.get(E.ziel)||new Map())){const f=+F[r.t]||0,x=dw*f;if(Math.round(x))d1.set(b,{d:x,w:tn[r.t]||r.t,s:Math.sign(f)})}
 const d2=new Map();for(const [b,x] of d1)for(const [c,r] of (A.get(b)||new Map())){if(c===E.ziel||d1.has(c))continue;let y=dw*x.s*(+F[r.t]||0)*k2;if(Math.abs(y)>Math.abs(x.d))y=Math.sign(y)*Math.abs(x.d);const o=d2.get(c);
  if(Math.round(y)&&(!o||Math.abs(y)>Math.abs(o.d)))d2.set(c,{d:y,w:(tn[r.t]||r.t)+' von '+D.o[b].n})}
 for(const [k,x] of d1)P.set(k,{d:Math.round(x.d),w:x.w});for(const [k,x] of d2)P.set(k,{d:Math.round(x.d),w:x.w+' (2. Stufe)'});return P}
/* ---------------- Darstellung */
function v1108ShL(D){const ord=(atlas.maps||[]).map(m=>m.name||m.id);const S=new Set();for(const k in D.o)S.add(D.o[k].sh||'');return [...S].sort((a,b)=>(a===''?1e3:ord.indexOf(a)<0?500:ord.indexOf(a))-(b===''?1e3:ord.indexOf(b)<0?500:ord.indexOf(b))||a.localeCompare(b))}
function v1108ShN(s){return s||'Scherbenübergreifend'}
function v1108Link(o,k){const a=o&&o.a&&compArticles().find(x=>x.id===o.a);return a?'<a href="#" data-v1108art="'+esc(o.a)+'">'+esc(o.n)+'</a>':esc(o?o.n:k)}
function v1108Render(el){const head=v914Tabs();if(!V1108.d&&!V1108.sp&&!V1108.err){el.innerHTML=head+'<p>Ansehen wird geladen …</p>';v1108Laden().then(()=>{if(V911.tab==='ansehen')v911Render()});return}
 if(Date.now()-V1108.t>60000&&!V1108.busy)v1108Laden().then(()=>{if(V911.tab==='ansehen'&&!v1108Fokus())v911Render()});
 if(V1108.err&&!V1108.d&&!V1108.sp){el.innerHTML=head+'<p>'+esc(V1108.err)+'</p>';return}
 el.innerHTML=head+(v1108Sl()?v1108SlHtml():v1108SpHtml())}
function v1108Fokus(){const a=document.activeElement;return a&&(a.tagName==='INPUT'||a.tagName==='TEXTAREA'||a.tagName==='SELECT')&&a.closest&&a.closest('.v1108')}
function v1108SpHtml(){const D=V1108.sp;if(!D)return '<p>Keine Daten.</p>';const keys=Object.keys(D.o||{});
 let h='<div class="v1108"><h3>Ansehen der Gruppe</h3><p class="v911-note">Wie die Fraktionen eurer Gruppe gegenüberstehen. Die Spielleitung schaltet Fraktionen frei, sobald ihr sie kennt.</p>';
 if(!keys.length)return h+'<p>Noch keine Fraktionen freigeschaltet.</p></div>';
 for(const s of v1108ShL(D)){const L=keys.filter(k=>(D.o[k].sh||'')===s).sort((a,b)=>D.o[a].n.localeCompare(D.o[b].n));if(!L.length)continue;
  h+='<h4>'+esc(v1108ShN(s))+'</h4><table class="v1097t v1108t"><tr><th>Fraktion</th><th>Art</th><th>Ansehen</th></tr>'+L.map(k=>{const o=D.o[k];return '<tr><td>'+v1108Link(o,k)+'</td><td>'+esc(V1108_ART[o.art]||'')+'</td><td>'+v1108Chip(o.s,D)+'</td></tr>'}).join('')+'</table>'}
 return h+'</div>'}
function v1108SlHtml(){const D=V1108.d;if(!D)return '<p>'+esc(V1108.err||'Keine Daten.')+'</p>';const s=V1108.sub;
 let h='<div class="v1108"><h3>Ansehen der Gruppe <small>nur Spielleitung · Spieler sehen nur freigeschaltete Fraktionen und die Stufe</small></h3><div class="v911-modes">'
  +[['liste','Fraktionen'],['ereignis','Ereignis'],['bez','Beziehungen zwischen Scherben'],['log','Protokoll']].map(([k,l])=>'<button data-v1108sub="'+k+'" class="'+(s===k?'on':'')+'">'+l+'</button>').join('')+'</div>';
 h+=s==='ereignis'?v1108EvHtml():s==='bez'?v1108BezHtml():s==='log'?v1108LogHtml():v1108ListeHtml();return h+'</div>'}
function v1108Filter(){const D=V1108.d,F=V1108.f,q=F.q.trim().toLowerCase();return Object.keys(D.o).filter(k=>{const o=D.o[k];if(F.sh!==''&&(o.sh||'_')!==F.sh)return false;if(F.art&&o.art!==F.art)return false;if(F.frei==='1'&&!D.frei[k])return false;if(F.frei==='0'&&D.frei[k])return false;
 if(q&&!(o.n.toLowerCase().includes(q)||((o.m||{}).kat||'').toLowerCase().includes(q)))return false;return true})}
function v1108ListeHtml(){const D=V1108.d,F=V1108.f,L=v1108Filter(),SH=v1108ShL(D),nf=Object.keys(D.frei||{}).filter(k=>D.frei[k]).length;
 let h='<div class="v1108bar"><select data-v1108f="sh"><option value="">Alle Scherben</option>'+SH.map(x=>'<option value="'+esc(x||'_')+'"'+((x||'_')===F.sh?' selected':'')+'>'+esc(v1108ShN(x))+'</option>').join('')+'</select>'
  +'<select data-v1108f="art"><option value="">Alle Arten</option>'+Object.keys(V1108_ART).map(a=>'<option value="'+a+'"'+(F.art===a?' selected':'')+'>'+V1108_ART[a]+'</option>').join('')+'</select>'
  +'<select data-v1108f="frei"><option value="">Freigeschaltet und gesperrt</option><option value="1"'+(F.frei==='1'?' selected':'')+'>nur freigeschaltet</option><option value="0"'+(F.frei==='0'?' selected':'')+'>nur gesperrt</option></select>'
  +'<input type="search" data-v1108f="q" placeholder="Name oder Kategorie" value="'+esc(F.q)+'"><span class="v1108n">'+L.length+' angezeigt · '+nf+' freigeschaltet</span>'
  +'<button data-v1108a="alleFrei">Angezeigte freischalten</button><button data-v1108a="alleSperr">Angezeigte sperren</button></div>';
 const G=new Map();for(const k of L){const sh=D.o[k].sh||'';if(!G.has(sh))G.set(sh,[]);G.get(sh).push(k)}
 for(const sh of SH){const K=G.get(sh);if(!K)continue;K.sort((a,b)=>D.o[a].n.localeCompare(D.o[b].n));
  h+='<h4>'+esc(v1108ShN(sh))+' <small>('+K.length+')</small></h4><table class="v1097t v1108t"><tr><th title="Für Spieler freigeschaltet">Frei</th><th>Fraktion</th><th>Art · Kategorie</th><th>Haltung</th><th>Wert</th><th>Stufe</th><th></th></tr>'
   +K.map(k=>{const o=D.o[k],st=v1108St(o.w);return '<tr><td><input type="checkbox" data-v1108frei="'+esc(k)+'"'+(D.frei[k]?' checked':'')+'></td><td>'+v1108Link(o,k)+'</td><td>'+esc(V1108_ART[o.art])+(o.m&&o.m.kat?' · '+esc(o.m.kat):'')+'</td><td>'+esc((o.m||{}).loy||'')+'</td><td class="v1108w">'+(o.w>0?'+':'')+o.w+'</td><td>'+v1108Chip(st)+'</td><td><button data-v1108ziel="'+esc(k)+'" title="Ereignis für diese Fraktion">Ereignis</button></td></tr>'}).join('')+'</table>'}
 return h}
function v1108OrgOpt(){const D=V1108.d;return '<datalist id="v1108orgs">'+Object.keys(D.o).map(k=>'<option value="'+esc(D.o[k].n+' · '+v1108ShN(D.o[k].sh))+'">').join('')+'</datalist>'}
function v1108KeyAus(txt){const D=V1108.d;txt=String(txt||'').trim();for(const k in D.o)if(D.o[k].n+' · '+v1108ShN(D.o[k].sh)===txt)return k;const L=Object.keys(D.o).filter(k=>D.o[k].n===txt);return L.length===1?L[0]:''}
function v1108EvHtml(){const D=V1108.d,E=V1108.ev,F=v1108Fak(),tn=D.tn||{},z=D.o[E.ziel];
 let h=v1108OrgOpt()+'<div class="v1108ev"><div class="v1108bar">'+[['einzeln','Einzeln (geheim)'],['bez','Mit Beziehungen (öffentlich)'],['global','Global nach Merkmal']].map(([k,l])=>'<label><input type="radio" name="v1108m" data-v1108e="m" value="'+k+'"'+(E.m===k?' checked':'')+'> '+l+'</label>').join('')+'</div>';
 if(E.m==='global'){const vals=[...new Set(Object.values(D.o).map(o=>E.gf==='sh'?(o.sh||'Scherbenübergreifend'):E.gf==='art'?V1108_ART[o.art]:((o.m||{})[E.gf]||'')).filter(Boolean))].sort();
  h+='<div class="v1108bar"><label>Merkmal <select data-v1108e="gf">'+V1108_GF.map(([k,l])=>'<option value="'+k+'"'+(E.gf===k?' selected':'')+'>'+l+'</option>').join('')+'</select></label><label>Wert <select data-v1108e="gv"><option value="">– wählen –</option>'+vals.map(v=>'<option'+(String(E.gv)===v?' selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label></div>'}
 else h+='<div class="v1108bar"><label style="flex:1">Fraktion <input type="text" list="v1108orgs" data-v1108e="zielTxt" value="'+esc(z?z.n+' · '+v1108ShN(z.sh):'')+'" placeholder="Name eingeben" style="width:100%"></label>'+(z?'<span>aktuell '+(z.w>0?'+':'')+z.w+' '+v1108Chip(v1108St(z.w))+'</span>':'')+'</div>';
 h+='<div class="v1108bar"><label>Änderung <input type="number" min="-100" max="100" step="1" data-v1108e="dw" value="'+esc(String(E.dw))+'" style="width:80px"></label><label style="flex:1">Grund <input type="text" data-v1108e="g" maxlength="200" value="'+esc(E.g)+'" placeholder="z. B. Attentat auf den Rivalen (Pflicht)" style="width:100%"></label></div>';
 if(E.m==='bez')h+='<details class="v1108fak"><summary>Anteile der Weitergabe (nur für dieses Ereignis)</summary><div class="v1108fg">'+V1108_FT.map(t=>'<label>'+esc(tn[t]||t)+' <input type="number" step="5" data-v1108fak="'+t+'" value="'+Math.round((+F[t]||0)*100)+'"> %</label>').join('')
  +'<label>Partner der Partner <input type="number" step="5" data-v1108fak="_k2" value="'+Math.round(v1108K2()*100)+'"> % des Anteils</label></div><p class="v911-note">Partner erhalten Änderung × Anteil. Partner der Partner: Änderung × Vorzeichen des ersten Glieds × Anteil × Faktor zweite Stufe, höchstens so stark wie beim Partner. Mehrere Wege: der stärkste zählt.</p></details>';
 h+='<div class="v1108bar"><button data-v1108a="vorschau">Vorschau</button>'+(V1108.pv&&V1108.pv.size?'<button class="v1108go" data-v1108a="anwenden">Anwenden ('+V1108.pv.size+')</button>':'')+'</div></div>';
 if(V1108.pv){const R=[...V1108.pv].sort((a,b)=>Math.abs(b[1].d)-Math.abs(a[1].d)),nw=R.filter(([k,x])=>v1108St(D.o[k].w)!==v1108St(v1108Clamp(D.o[k].w+x.d))).length;
  h+='<h4>Vorschau · '+R.length+' Fraktionen · '+nw+' Stufenwechsel</h4>'+(R.length?'<table class="v1097t v1108t"><tr><th>Fraktion</th><th>Scherbe</th><th>Weg</th><th>Vorher</th><th>Änderung</th><th>Nachher</th></tr>'+R.map(([k,x])=>{const o=D.o[k],n=v1108Clamp(o.w+x.d);
   return '<tr><td>'+esc(o.n)+'</td><td>'+esc(v1108ShN(o.sh))+'</td><td>'+esc(x.w)+'</td><td class="v1108w">'+(o.w>0?'+':'')+o.w+' '+v1108Chip(v1108St(o.w))+'</td><td class="v1108w">'+(x.d>0?'+':'')+x.d+'</td><td class="v1108w">'+(n>0?'+':'')+n+' '+v1108Chip(v1108St(n))+'</td></tr>'}).join('')+'</table>':'<p>Keine Fraktion betroffen.</p>')}
 return h}
function v1108BezHtml(){const D=V1108.d,tn=D.tn||{},q=V1108.bf.q.trim().toLowerCase();const L=(D.b||[]).map((b,i)=>[b,i]).filter(([b])=>{const A=D.o[b.a],B=D.o[b.b];if(!A||!B)return false;const x=(A.art==='mg'&&B.art==='mg'&&A.sh!==B.sh)||b.q==='sl';if(!x)return false;return !q||(A.n+' '+B.n+' '+A.sh+' '+B.sh+' '+(b.g||'')).toLowerCase().includes(q)});
 let h=v1108OrgOpt()+'<p class="v911-note">Beziehungen zwischen Machtgruppen verschiedener Scherben (erscheinen im Kompendium unter „Beziehungen zu anderen Scherben“) und von dir angelegte Beziehungen. Beziehungen innerhalb einer Scherbe stehen im Kompendium.</p>'
  +'<div class="v1108bar"><input type="text" list="v1108orgs" data-v1108b="a" placeholder="Fraktion A" style="flex:1"><select data-v1108b="t">'+V1108_FT.filter(t=>t!=='lehn').map(t=>'<option value="'+t+'">'+esc(tn[t]||t)+'</option>').join('')+'</select><input type="text" list="v1108orgs" data-v1108b="b" placeholder="Fraktion B" style="flex:1"><input type="text" data-v1108b="g" placeholder="Grund" maxlength="120" style="flex:1"><button data-v1108a="bezNeu">Anlegen</button></div>'
  +'<div class="v1108bar"><input type="search" data-v1108bf="q" placeholder="Suchen" value="'+esc(V1108.bf.q)+'"><span class="v1108n">'+L.length+' Beziehungen</span></div>';
 return h+'<table class="v1097t v1108t"><tr><th>Fraktion A</th><th>Beziehung</th><th>Fraktion B</th><th>Grund</th><th></th></tr>'+L.map(([b,i])=>{const A=D.o[b.a],B=D.o[b.b];return '<tr><td>'+esc(A.n)+' <small>'+esc(v1108ShN(A.sh))+'</small></td><td>'+esc(tn[b.t]||b.t)+'</td><td>'+esc(B.n)+' <small>'+esc(v1108ShN(B.sh))+'</small></td><td>'+esc(b.g||'')+(b.q==='sl'?' <small>(SL)</small>':'')+'</td><td><button class="v1103del" data-v1108bweg="'+i+'" title="Beziehung löschen">×</button></td></tr>'}).join('')+'</table>'}
function v1108LogHtml(){const D=V1108.d,L=(D.log||[]).slice().reverse(),M={einzeln:'Einzeln',bez:'Mit Beziehungen',global:'Global',zurueck:'Rückgängig'};
 if(!L.length)return '<p>Noch keine Ereignisse.</p>';
 return '<table class="v1097t v1108t"><tr><th>Datum</th><th>Art</th><th>Ziel</th><th>Änderung</th><th>Grund</th><th>Betroffen</th><th></th></tr>'+L.map(e=>'<tr'+(e.zurueck?' class="v1108zr"':'')+'><td>'+esc(v1097Dt(e.t))+'</td><td>'+esc(M[e.m]||e.m)+'</td><td>'+esc(e.zt||'')+'</td><td>'+(e.dw>0?'+':'')+esc(String(e.dw||''))+'</td><td>'+esc(e.g||'')+'</td>'
  +'<td><details><summary>'+e.ch.length+'</summary>'+e.ch.slice(0,200).map(c=>esc((D.o[c[0]]||{n:c[0]}).n)+': '+c[1]+' → '+c[2]).join('<br>')+(e.ch.length>200?'<br>…':'')+'</details></td><td>'+(e.m!=='zurueck'&&!e.zurueck?'<button data-v1108undo="'+esc(e.id)+'">Rückgängig</button>':e.zurueck?'<small>zurückgenommen</small>':'')+'</td></tr>').join('')+'</table>'}
/* ---------------- Aktionen */
async function v1108Anwenden(){const D=V1108.d,E=V1108.ev,P=V1108.pv;if(!P||!P.size)return;if(!E.g.trim()){status('Bitte einen Grund eintragen.',true);return}
 const id='ev'+Date.now().toString(36),zt=E.m==='global'?(V1108_GF.find(x=>x[0]===E.gf)||[0,''])[1]+' = '+E.gv:(D.o[E.ziel]||{}).n||'',dw=Math.round(+E.dw||0),g=E.g.trim(),m=E.m;
 await v1108Sichern(o=>{const ch=[];for(const [k,x] of P){const z=o.o[k];if(!z)continue;const v=z.w,n=v1108Clamp(v+x.d);if(n!==v){z.w=n;ch.push([k,v,n])}}
  o.log=(o.log||[]).concat([{id,t:new Date().toISOString(),m,zt,dw,g,ch}]).slice(-500);return ch.length},'Ereignis: '+g);
 V1108.pv=null;E.dw='';E.g='';status('Ereignis angewendet.');v911Render()}
async function v1108Undo(id){const D=V1108.d,e=(D.log||[]).find(x=>x.id===id);if(!e||!confirm('Ereignis „'+(e.g||'')+'“ rückgängig machen?'))return;
 await v1108Sichern(o=>{const ev=(o.log||[]).find(x=>x.id===id);if(!ev||ev.zurueck)return 0;const ch=[];for(const [k,v,n] of ev.ch){const z=o.o[k];if(!z)continue;const a=z.w,b=v1108Clamp(a-(n-v));if(a!==b){z.w=b;ch.push([k,a,b])}}
  ev.zurueck=true;o.log.push({id:'ev'+Date.now().toString(36),t:new Date().toISOString(),m:'zurueck',zt:ev.zt,dw:-ev.dw,g:'Rückgängig: '+(ev.g||''),ch});o.log=o.log.slice(-500);return ch.length},'Rückgängig');status('Ereignis zurückgenommen.');v911Render()}
function v1108FreiPlan(L,v){for(const k of L)V1108.fq[k]=v;for(const k of L){if(v)V1108.d.frei[k]=1;else delete V1108.d.frei[k]}clearTimeout(V1108.ft);V1108.ft=setTimeout(v1108FreiSichern,900)}
async function v1108FreiSichern(){const Q=V1108.fq;V1108.fq={};const n=Object.keys(Q).length;if(!n)return;try{await v1108Sichern(o=>{o.frei=o.frei||{};for(const k in Q){if(Q[k])o.frei[k]=1;else delete o.frei[k]}},'Freischaltung ('+n+')');status('Freischaltung gespeichert ('+n+').')}catch(e){status('Nicht gespeichert: '+e.message,true)}if(!v1108Fokus())v911Render()}
/* ---------------- Kompendium: Beziehungen zu anderen Scherben */
function v1108KompX(){if(V1108.d){const D=V1108.d,X=[],M={};for(const b of D.b||[]){const A=D.o[b.a],B=D.o[b.b];if(!A||!B||A.art!=='mg'||B.art!=='mg'||A.sh===B.sh)continue;X.push(b);M[b.a]=A;M[b.b]=B}return {X,M,tn:D.tn||{}}}
 if(V1108.sp)return {X:V1108.sp.x||[],M:V1108.sp.m||{},tn:V1108.sp.tn||{}};return null}
function v1108Komp(){try{const a=typeof comp!=='undefined'&&comp.art;if(!a||!/^mg-/.test(a.id))return;const K=v1108KompX();if(!K)return;const host=$('compArticle');if(!host||host.querySelector('.v1108komp'))return;
 const key=Object.keys(K.M).find(k=>K.M[k].a===a.id);if(!key)return;const L=K.X.filter(b=>b.a===key||b.b===key);if(!L.length)return;
 const h5=[...host.querySelectorAll('h5')].find(x=>/^Beziehungen \(\d+\)/.test(x.textContent.trim()));if(!h5)return;let after=h5.nextElementSibling&&h5.nextElementSibling.classList.contains('comp-tblw')?h5.nextElementSibling:h5;
 const d=document.createElement('div');d.className='v1108komp';d.innerHTML='<h5 class="comp-h5">Beziehungen zu anderen Scherben ('+L.length+')</h5><div class="comp-tblw"><table class="comp-tbl"><tr><th>Beziehung</th><th>Machtgruppe</th><th>Scherbe</th><th>Grund</th></tr>'
  +L.map(b=>{const o=K.M[b.a===key?b.b:b.a];return '<tr><td>'+esc(K.tn[b.t]||b.t)+'</td><td>'+(o.a&&compArticles().some(x=>x.id===o.a)?'<a href="#" class="comp-xref" data-v1108art="'+esc(o.a)+'">'+esc(o.n)+'</a>':esc(o.n))+'</td><td>'+esc(o.sh)+'</td><td>'+esc(b.g||'')+'</td></tr>'}).join('')+'</table></div>';
 after.parentNode.insertBefore(d,after.nextSibling)}catch(e){console.warn('Ansehen/Kompendium',e)}}
{const _c=compRender;compRender=function(){const r=_c.apply(this,arguments);v1108Komp();return r}}
/* ---------------- Reiter und Ereignisse */
{const _t=v914Tabs;v914Tabs=function(){let h=_t.apply(this,arguments);const on=V911.tab==='ansehen';if(on)h=h.replace(/(data-v914tab="[a-z]+" class=")on(")/g,'$1$2');
 return h.replace(/<\/div>$/,'<button data-v914tab="ansehen" class="'+(on?'on':'')+'">Ansehen'+(atlas.player?'':' · auch Spieler')+'</button></div>')}}
{const _r=v911Render;v911Render=function(){const el=$('tablesBody');if(el&&V911.tab==='ansehen'&&(typeof V1M==='undefined'||V1M.top==='eco')){v1108Render(el);return}return _r.apply(this,arguments)}}
function v1108Init(){if(V1108._init)return;V1108._init=1;const ok=()=>V911.tab==='ansehen'&&(typeof V1M==='undefined'||V1M.top==='eco');
 document.addEventListener('click',async e=>{const t=e.target;if(!t.closest)return;const ar=t.closest('[data-v1108art]');if(ar){e.preventDefault();e.stopPropagation();compOpenArticle(ar.dataset.v1108art);return}
  if(!ok()||!t.closest('.v1108'))return;const b=t.closest('button,[data-v1108frei]');if(!b)return;const D=V1108.d,E=V1108.ev;
  try{if(b.dataset.v1108sub){V1108.sub=b.dataset.v1108sub;v911Render();return}
   if(b.dataset.v1108ziel){E.ziel=b.dataset.v1108ziel;if(E.m==='global')E.m='einzeln';V1108.pv=null;V1108.sub='ereignis';v911Render();return}
   if(b.dataset.v1108frei!=null){v1108FreiPlan([b.dataset.v1108frei],b.checked);return}
   const a=b.dataset.v1108a;if(a==='alleFrei'||a==='alleSperr'){const L=v1108Filter();if(!confirm((a==='alleFrei'?'Freischalten':'Sperren')+': '+L.length+' Fraktionen?'))return;v1108FreiPlan(L,a==='alleFrei');v911Render();return}
   if(a==='vorschau'){if(E.m!=='global'&&!D.o[E.ziel]){status('Bitte eine Fraktion wählen.',true);return}if(E.m==='global'&&!E.gv){status('Bitte Merkmal und Wert wählen.',true);return}if(!Math.round(+E.dw||0)){status('Bitte eine Änderung ungleich 0 eintragen.',true);return}V1108.pv=v1108Plan();v911Render();return}
   if(a==='anwenden'){b.disabled=true;await v1108Anwenden();return}
   if(a==='bezNeu'){const f=k=>(document.querySelector('[data-v1108b="'+k+'"]')||{}).value||'',A=v1108KeyAus(f('a')),B=v1108KeyAus(f('b')),ty=f('t'),g=f('g').trim();if(!A||!B||A===B){status('Bitte zwei verschiedene Fraktionen aus der Liste wählen.',true);return}
    await v1108Sichern(o=>{o.b=o.b||[];o.b.push({a:A,b:B,t:ty,g,q:'sl'})},'Beziehung angelegt');status('Beziehung angelegt.');v911Render();return}
   if(b.dataset.v1108bweg!=null){const i=+b.dataset.v1108bweg,x=D.b[i];if(!x||!confirm('Beziehung „'+D.o[x.a].n+' – '+D.o[x.b].n+'“ löschen?'))return;const sig=JSON.stringify(x);
    await v1108Sichern(o=>{const j=o.b.findIndex(y=>JSON.stringify(y)===sig);if(j>=0)o.b.splice(j,1)},'Beziehung gelöscht');status('Beziehung gelöscht.');v911Render();return}
   if(b.dataset.v1108undo){await v1108Undo(b.dataset.v1108undo);return}}
  catch(err){status('Nicht ausgeführt: '+err.message,true);v911Render()}},true);
 document.addEventListener('input',e=>{const t=e.target;if(!ok()||!t.closest||!t.closest('.v1108'))return;const E=V1108.ev;
  if(t.dataset.v1108f==='q'){V1108.f.q=t.value;clearTimeout(V1108._qt);V1108._qt=setTimeout(()=>{v911Render();const i=document.querySelector('[data-v1108f="q"]');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}},350);return}
  if(t.dataset.v1108bf==='q'){V1108.bf.q=t.value;clearTimeout(V1108._qt);V1108._qt=setTimeout(()=>{v911Render();const i=document.querySelector('[data-v1108bf="q"]');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}},350);return}
  if(t.dataset.v1108e==='dw'||t.dataset.v1108e==='g'){E[t.dataset.v1108e]=t.value;V1108.pv=null;const go=document.querySelector('[data-v1108a="anwenden"]');if(go)go.remove();return}
  if(t.dataset.v1108fak){E.fak=E.fak||{};const v=(+t.value||0)/100;if(t.dataset.v1108fak==='_k2')E.k2=v;else E.fak[t.dataset.v1108fak]=v;V1108.pv=null;const go=document.querySelector('[data-v1108a="anwenden"]');if(go)go.remove();return}},true);
 document.addEventListener('change',e=>{const t=e.target;if(!ok()||!t.closest||!t.closest('.v1108'))return;const E=V1108.ev;
  if(t.dataset.v1108f&&t.dataset.v1108f!=='q'){V1108.f[t.dataset.v1108f]=t.value;v911Render();return}
  if(t.dataset.v1108e==='m'){E.m=t.value;V1108.pv=null;v911Render();return}
  if(t.dataset.v1108e==='gf'){E.gf=t.value;E.gv='';V1108.pv=null;v911Render();return}
  if(t.dataset.v1108e==='gv'){E.gv=t.value;V1108.pv=null;v911Render();return}
  if(t.dataset.v1108e==='zielTxt'){const k=v1108KeyAus(t.value);E.ziel=k;V1108.pv=null;if(!k&&t.value.trim())status('Fraktion nicht eindeutig – bitte aus der Liste wählen.',true);v911Render();return}},true);
 try{document.head.insertAdjacentHTML('beforeend','<style id="v1108css">.v1108 h3 small{font-size:12px;color:#7a6a4a;font-weight:400;margin-left:6px}.v1108 h4{margin:14px 0 4px}.v1108 h4 small{color:#7a6a4a;font-weight:400}'
  +'.v1108bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:6px 0}.v1108bar select,.v1108bar input[type=search],.v1108bar input[type=text],.v1108bar input[type=number]{padding:4px 6px;border:1px solid #c9b48a;border-radius:6px;background:#fffdf7;color:#3a2a14;color-scheme:light}'
  +'.v1108bar button,.v1108t button,.v1108 .v911-modes button{border:1px solid #8a6a22;background:#f3e2b8;border-radius:6px;padding:3px 9px;color:#3a2a14;cursor:pointer}.v1108bar .v1108go{background:#5f8f3e;color:#fff;border-color:#3f6f2e}.v1108n{color:#7a6a4a;font-size:12px}'
  +'.v1108chip{display:inline-block;padding:1px 8px;border-radius:10px;color:#fff;font:600 12px system-ui;white-space:nowrap}.v1108t td{vertical-align:middle}.v1108w{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}.v1108zr td{opacity:.55}'
  +'.v1108fak{margin:6px 0}.v1108fg{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:4px 12px;margin-top:6px}.v1108fg input{width:64px;padding:2px 4px;border:1px solid #c9b48a;border-radius:5px;background:#fffdf7;color:#3a2a14;color-scheme:light}'
  +'.v1108ev{background:#f7efda;border:1px solid #d8c8a4;border-radius:8px;padding:8px 10px}.v1108t{max-width:100%}@media(max-width:640px){.v1108t{display:block;overflow-x:auto}}'
  +'</style>')}catch(e){}
 setTimeout(()=>{if(v1108Online())v1108Laden().then(()=>{try{if(document.body.classList.contains('comp-mode'))compRender()}catch(e){}})},7000)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',v1108Init);else v1108Init();
