
/* ================================================================ V11.06 · Hausregeln aus den Tabellenbildern: eigene Listen je Job, Schnellwahl, AP-Käufe mit Klasse und Stufe
   Weiterhin keine Regelinhalte im Programm: Tabellen mit „eigen“ (Spaltenköpfe, Titel tn, Stufenspalte) werden je Charakter frei geführt,
   Schnellwahl (schnell), Würfel auf Bogenfelder (wuerfel „f:Feld“), AP-Prüfungen (ap.pruef: stufe | klasseStufe | eigenFremd) kommen aus V1103_REG.
   Je Charakter neu: neben.jobs[].eig = {<eigen>: [[Zelle,…],…]} (frei, ohne Freigabe); neben.ap.kaeufe[].kl/.st (Klasse, Charakterstufe; prüfpflichtig);
   neben.ap.haupt (Hauptklasse für Regelhinweise; frei). Käufe ohne kl/st behalten ihren bisherigen Fingerabdruck. Keine Wirkung auf Atlasdaten oder Wirtschaft. */
const V1106={};
function v1106Regeln(L){return '<ul class="v1106r">'+(L||[]).map(r=>{const m=/^(\d+\.(?:–\d+\.)?)\s*/.exec(r);if(m)return '<li><b>'+esc(m[1])+'</b> '+esc(r.slice(m[0].length))+'</li>';const s=/^-\s*/.exec(r);if(s)return '<li class="u">– '+esc(r.slice(s[0].length))+'</li>';return '<li>'+esc(r)+'</li>'}).join('')+'</ul>'}
/* ---------------- Jobkarte: Würfel auf Bogenfelder, Schnellwahl, eigene Listen, Regeln mit Originalnummern, Fußnoten */
{const _w=v1103Wbtn;v1103Wbtn=function(c,J){const f0=((c.d||{}).f||{});return _w.call(this,c,Object.assign({},J,{wuerfel:(J.wuerfel||[]).map(([f,l])=>/^f:/.test(f)?[f0[f.slice(2)]?(v1102W20(f0[f.slice(2)])||''):'',l]:[f,l])}))}}
{const _t=v1103Tab;v1103Tab=function(t){if(t.eigen)return '<div class="v1103tt">'+esc(t.t)+'</div><p class="v1102klein">Eigene Einträge: „'+esc(t.tn||t.t)+'“ auf dieser Jobkarte.</p>';let h=_t.apply(this,arguments);if(t.fuss)h+='<div class="v1102klein v1106fuss">'+esc(t.fuss)+'</div>';return h}}
function v1106Spalten(t){return (t.stufe?[t.stufe]:[]).concat(t.kopf)}
function v1106Eig(c,j,J){return (J.tabellen||[]).filter(t=>t.eigen).map(t=>{const R=(j.eig&&Array.isArray(j.eig[t.eigen]))?j.eig[t.eigen]:[],K=v1106Spalten(t),id=esc(j.k)+'|'+esc(t.eigen);
 return '<div class="v1106eig"><div class="v1103tt">'+esc(t.tn||t.t)+'</div><div class="v1103ts"><table class="v1097t v1102tab v1106et"><tr>'+K.map(k=>'<th>'+esc(k)+'</th>').join('')+'<th></th></tr>'
  +(R.length?R.map((z,i)=>'<tr>'+K.map((k,q)=>'<td><input type="text" data-v1106e="'+id+'|'+i+'|'+q+'" value="'+esc(z[q]==null?'':String(z[q]))+'"'+(q===0&&t.stufe?' class="v1106s"':'')+'></td>').join('')+'<td><button type="button" class="v1103del" data-v1106a="ezweg" data-k="'+esc(j.k)+'" data-e="'+esc(t.eigen)+'" data-i="'+i+'" title="Zeile löschen">×</button></td></tr>').join('')
   :'<tr><td colspan="'+(K.length+1)+'"><i>Noch keine Einträge.</i></td></tr>')+'</table></div><div class="v1106bar"><button type="button" data-v1106a="ezneu" data-k="'+esc(j.k)+'" data-e="'+esc(t.eigen)+'">Zeile hinzufügen</button><span class="v1102klein">frei, ohne Freigabe</span></div></div>'}).join('')}
{const _k=v1103Karte;v1103Karte=function(c,x){let h=_k.apply(this,arguments);try{const J=x.J,j=x.j;
 h=h.replace(/<ol class="v1103r">[\s\S]*?<\/ol>/,()=>v1106Regeln(J.regeln));
 const sn=(J.schnell||[]).map(([l,p])=>'<button type="button" class="v1106sn" data-v1106a="schnell" data-k="'+esc(j.k)+'" data-p="'+esc(String(p))+'" data-x="'+esc(l)+'">'+esc(l)+' <b>'+(p>0?'+':'')+esc(String(p))+'</b></button>').join('');
 if(sn)h=h.replace('<div class="v1102klein">Punkte durch:',()=>'<div class="v1106snl">'+sn+'</div><div class="v1102klein">Punkte durch:');
 const eg=v1106Eig(c,j,J);if(eg)h=h.replace('<details class="v1097det"><summary>Regeln und Listen</summary>',m=>eg+m)}catch(e){console.warn(e)}return h}}
/* ---------------- Alternativpunkte: Klasse und Stufe je Kauf, Hauptklasse, Regelhinweise */
function v1106KlL(c){try{return typeof v1105Klassen==='function'?v1105Klassen(c):[]}catch(e){return []}}
function v1106Nk(s){const x=String(s||'').trim();if(!x)return '';try{if(typeof V1105_KL!=='undefined'){const k=v1105Key(x)||Object.keys(V1105_KL).find(k=>V1105_KL[k].n.toLowerCase()===x.toLowerCase());if(k)return k}}catch(e){}return x.toLowerCase()}
function v1106Haupt(c){const N=v1103N(c);if(N.ap.haupt)return {n:N.ap.haupt,auto:false};let b=null;for(const x of v1106KlL(c))if(!b||x.lv>b.lv)b=x;return {n:b?b.n:'',auto:true}}
function v1106Pruef(c){const A=V1103_REG.ap,N=v1103N(c),K=N.ap.kaeufe,out=K.map(()=>[]),H=v1106Nk(v1106Haupt(c).n),eig=new Set(v1106KlL(c).map(x=>v1106Nk(x.n)));if(H)eig.add(H);
 for(const P of A.pruef||[]){
  if(P.art==='stufe'||P.art==='klasseStufe'){const G={};K.forEach((x,i)=>{if(!(P.k||[]).includes(x.k)||!(+x.st))return;const kl=v1106Nk(x.kl);if(P.art==='klasseStufe'&&(!kl||kl===H))return;const g=(+x.st)+'|'+(P.art==='klasseStufe'?kl:'');(G[g]=G[g]||[]).push(i)});
   for(const g in G)if(G[g].length>1)G[g].forEach(i=>out[i].push(P.x))}
  if(P.art==='eigenFremd'&&eig.size)K.forEach((x,i)=>{const Q=A.kosten.find(k=>k.k===x.k);if(!Q||Q.eigen==null||!x.kl)return;const e=eig.has(v1106Nk(x.kl)),soll=e?Q.eigen:Q.fremd;if(+x.ap!==+soll)out[i].push(P.x+' Erwartet: '+soll+' AP ('+(e?'eigene':'andere')+' Klasse).')})}
 K.forEach((x,i)=>{const Q=A.kosten.find(k=>k.k===x.k);if(Q&&!(+x.ap>=Q.min&&+x.ap<=Q.max))out[i].push('AP außerhalb '+(Q.min===Q.max?Q.min:Q.min+'–'+Q.max)+'.')});return out}
function v1106Soll(c,Q,kl){if(!Q||Q.eigen==null||!String(kl||'').trim())return null;const H=v1106Nk(v1106Haupt(c).n),eig=new Set(v1106KlL(c).map(x=>v1106Nk(x.n)));if(H)eig.add(H);if(!eig.size)return null;return eig.has(v1106Nk(kl))?Q.eigen:Q.fremd}
function v1106Ap(c){if(!V1103_REG)return '';const A=V1103_REG.ap,N=v1103N(c),F=V1103.form,sum=v1103ApSum(c),frei=+N.ap.gesamt-sum,sl=V1095.mode!=='spieler',lv=v1103Stufe(c),k0=A.kosten.find(k=>k.k===(F.apk||A.kosten[0].k))||A.kosten[0],H=v1106Haupt(c),P=v1106Pruef(c),np=P.filter(x=>x.length).length;
 const kls=[...new Set(v1106KlL(c).map(x=>x.n).concat(typeof V1105_KL!=='undefined'?Object.values(V1105_KL).map(x=>x.n):[]))];
 const rng=k=>k.min===k.max?String(k.min):k.min+'–'+k.max;
 return '<datalist id="v1106kll">'+kls.map(n=>'<option value="'+esc(n)+'">').join('')+'</datalist>'
  +'<div class="v1102box"><h5>Alternativpunkte</h5><div class="v1102kl"><div class="v1102k"><span>Gesamt</span>'+(sl?'<input type="number" min="0" data-v1103g value="'+esc(String(N.ap.gesamt))+'" style="width:70px;text-align:center;font:700 18px Georgia,serif">':'<b>'+esc(String(N.ap.gesamt))+'</b>')+'</div><div class="v1102k"><span>Verbraucht</span><b>'+sum+'</b></div><div class="v1102k"><span>Frei</span><b class="'+(frei<0?'v1097no':'')+'">'+frei+'</b></div>'
  +'<div class="v1102k v1106hk"><span>Hauptklasse</span><input type="text" list="v1106kll" data-v1106haupt value="'+esc(H.auto?'':H.n)+'" placeholder="'+esc(H.n?'automatisch: '+H.n:'eintragen')+'"></div></div>'
  +(frei<0?'<p class="v1097no">Mehr Alternativpunkte verbraucht als vorhanden.</p>':'')+(np?'<p class="v1097no">Regelhinweis bei '+np+' '+(np>1?'Käufen':'Kauf')+' (siehe Tabelle).</p>':'')
  +'<div class="v1103ts"><table class="v1097t v1102tab v1106ap"><tr><th>Kauf</th><th>AP</th><th>Klasse</th><th>Stufe</th><th>Beschreibung</th><th>Datum</th><th></th></tr>'
  +(N.ap.kaeufe.length?N.ap.kaeufe.map((x,i)=>{const K=A.kosten.find(k=>k.k===x.k);return '<tr'+(P[i].length?' class="v1106warn"':'')+'><td title="'+esc(K?K.x:x.k)+'">'+esc(v1103Kurz(x.k))+'</td><td><b>'+esc(String(x.ap))+'</b></td>'
   +'<td><input type="text" list="v1106kll" data-v1106kl="'+i+'" value="'+esc(x.kl||'')+'" placeholder="Klasse"></td><td><input type="number" min="1" max="30" data-v1106st="'+i+'" value="'+esc(x.st?String(x.st):'')+'" placeholder="–"></td>'
   +'<td>'+esc(x.x||'')+(P[i].length?'<div class="v1102klein v1097no">'+P[i].map(esc).join('<br>')+'</div>':'')+'</td><td>'+esc(x.t||'')+'</td><td><button type="button" class="v1103del" data-v1103a="apweg" data-i="'+i+'" title="Kauf löschen">×</button></td></tr>'}).join('')
   :'<tr><td colspan="7">Noch nichts gekauft.</td></tr>')+'</table></div>'
  +'<div class="v1103add v1103apf"><select data-v1103apk>'+A.kosten.map(k=>'<option value="'+esc(k.k)+'"'+(k===k0?' selected':'')+'>'+esc(rng(k)+' AP · '+v1103Kurz(k.k))+'</option>').join('')+'</select>'
  +'<input type="number" data-v1103apn min="'+k0.min+'" max="'+k0.max+'" value="'+esc(String(F.apn||k0.min))+'" title="AP" placeholder="AP"><input type="text" list="v1106kll" data-v1106fkl value="'+esc(F.apkl||'')+'" placeholder="Klasse" class="v1106fk"><input type="number" min="1" max="30" data-v1106fst value="'+esc(String(F.apst!=null&&F.apst!==''?F.apst:(lv||'')))+'" placeholder="Stufe" title="Charakterstufe, auf der gekauft wird">'
  +'<input type="text" data-v1103apx placeholder="Was genau (z. B. Feat War Caster, Zauber Shield)" value="'+esc(F.apx||'')+'"><button type="button" data-v1106a="apneu">Kaufen</button></div>'
  +'<div class="v1102klein">'+esc(k0.x)+(k0.eigen!=null?' · eigene Klasse '+esc(String(k0.eigen))+' AP, andere Klasse '+esc(String(k0.fremd))+' AP':'')+'</div>'
  +'<p class="v1102klein">Klasse und Stufe je Kauf dienen den Regelhinweisen. Käufe (mit Klasse und Stufe) und „Gesamt“ prüft die Spielleitung (Stempel); die Hauptklasse ist frei.</p></div>'
  +'<div class="v1102box"><h5>Regeln</h5>'+(A.fehler?'<p class="v1102klein v1097no">'+esc(A.hinweis||'')+'</p>':'')+v1106Regeln(A.regeln)+'<table class="v1097t v1102tab"><tr><th>Kosten</th><th>Effekt</th></tr>'+A.kosten.map(k=>'<tr><td style="white-space:nowrap">'+rng(k)+' AP</td><td><b>'+esc(v1103Kurz(k.k))+'</b><br>'+esc(k.x)+'</td></tr>').join('')+'</table></div>'}
v1103Ap=v1106Ap;
/* ---------------- Fingerabdruck: Klasse/Stufe nur bei Käufen, die sie tragen (bestehende Freigaben bleiben gültig) */
v1103PfN=function(c){const N=v1103N(c);return {jobs:N.jobs.filter(j=>!j.aus).map(j=>j.k).sort(),ap:{g:+N.ap.gesamt,k:N.ap.kaeufe.map(x=>(x.kl||x.st)?[x.k,+x.ap,x.x||'',x.kl||'',+x.st||0]:[x.k,+x.ap,x.x||''])}}};
v1103DiffN=function(a,b){a=a||{jobs:[],ap:{g:3,k:[]}};const o=[],nm=k=>(v1103Job(k)||{n:k}).n,A=new Set(a.jobs),B=new Set(b.jobs);
 const rm=a.jobs.filter(k=>!B.has(k)).map(nm),ad=b.jobs.filter(k=>!A.has(k)).map(nm);if(rm.length||ad.length)o.push({t:'Nebenjobs',txt:1,a:rm,n:ad});
 if(+a.ap.g!==+b.ap.g)o.push({t:'Alternativpunkte gesamt',a:String(a.ap.g),n:String(b.ap.g)});
 const g=x=>x[1]+' AP · '+v1103Kurz(x[0])+': '+(x[2]||'')+((x[3]||x[4])?' ('+[x[3]||'',x[4]?'Stufe '+x[4]:''].filter(Boolean).join(', ')+')':'');
 const ka=a.ap.k.map(g),kb=b.ap.k.map(g),ra=ka.filter(x=>!kb.includes(x)),rb=kb.filter(x=>!ka.includes(x));if(ra.length||rb.length)o.push({t:'AP-Käufe',txt:1,a:ra,n:rb});return o};
/* ---------------- Ereignisse */
function v1106Init(){if(V1106._init)return;V1106._init=1;const ok=()=>typeof V1M!=='undefined'&&V1M.top==='boegen'&&V1095.sub==='charaktere',cur=()=>V1102.list.find(x=>x.id===V1102.cur);
 document.addEventListener('click',e=>{const t=e.target;if(!t.closest||!ok())return;const b=t.closest('[data-v1106a]');if(!b)return;const a=b.dataset.v1106a,c=cur();if(!c)return;const N=v1103N(c);e.stopPropagation();e.preventDefault();
  if(a==='schnell'){const k=b.dataset.k,f=V1103.form[k]=V1103.form[k]||{};f.p=b.dataset.p;f.x=b.dataset.x;v911Render();return}
  if(a==='ezneu'||a==='ezweg'){const j=N.jobs.find(x=>x.k===b.dataset.k),J=v1103Job(b.dataset.k),T=J&&(J.tabellen||[]).find(x=>x.eigen===b.dataset.e);if(!j||!T)return;j.eig=j.eig&&typeof j.eig==='object'?j.eig:{};const R=j.eig[T.eigen]=Array.isArray(j.eig[T.eigen])?j.eig[T.eigen]:[];
   if(a==='ezneu'){const z=v1106Spalten(T).map(()=>'');if(T.stufe){const s=v1103Stand(c).liste.find(x=>x.j===j);z[0]=String(s?s.lv:1)}R.push(z)}else{const i=+b.dataset.i;if(!R[i]||(R[i].some(x=>String(x).trim())&&!confirm('Zeile löschen?')))return;R.splice(i,1)}
   v1102Changed();v911Render();return}
  if(a==='apneu'){const A=V1103_REG.ap,F=V1103.form,K=A.kosten.find(k=>k.k===(F.apk||A.kosten[0].k))||A.kosten[0],n=Math.round(+(F.apn||K.min)),kl=String(F.apkl||'').trim(),lv=v1103Stufe(c),st=Math.round(+(F.apst!=null&&F.apst!==''?F.apst:lv)||0);
   if(!(n>=K.min&&n<=K.max)){status('AP für diesen Kauf: '+(K.min===K.max?K.min:K.min+' bis '+K.max)+'.',true);return}
   if(!kl){status('Bitte die Klasse angeben, aus der gekauft wird.',true);return}if(!(st>=1)){status('Bitte die Charakterstufe angeben, auf der gekauft wird.',true);return}
   if(!(F.apx||'').trim()){status('Bitte beschreiben, was gekauft wird.',true);return}
   N.ap.kaeufe.push({id:'ap'+Date.now().toString(36),k:K.k,ap:n,x:F.apx.trim(),kl,st,t:v1103Heute()});F.apx='';F.apn='';F.apkl='';v1102Changed();
   const P=v1106Pruef(c)[N.ap.kaeufe.length-1];status('Gekauft: '+v1103Kurz(K.k)+' ('+n+' AP)'+(P.length?' – Hinweis: '+P[0]:''),!!P.length);v911Render();return}},true);
 document.addEventListener('input',e=>{const t=e.target;if(!t.dataset||!ok())return;
  if(t.dataset.v1106e){const [k,eg,i,q]=t.dataset.v1106e.split('|'),c=cur();if(!c)return;const j=v1103N(c).jobs.find(x=>x.k===k);if(!j||!j.eig||!Array.isArray(j.eig[eg])||!j.eig[eg][+i])return;j.eig[eg][+i][+q]=t.value;v1102Changed();return}
  if(t.dataset.v1106fkl!==undefined){V1103.form.apkl=t.value;return}if(t.dataset.v1106fst!==undefined){V1103.form.apst=t.value;return}},true);
 document.addEventListener('change',e=>{const t=e.target;if(!t.dataset||!ok())return;const c=cur();if(!c)return;const N=v1103N(c);
  if(t.dataset.v1106fkl!==undefined){const A=V1103_REG.ap,K=A.kosten.find(k=>k.k===(V1103.form.apk||A.kosten[0].k))||A.kosten[0],s=v1106Soll(c,K,t.value);V1103.form.apkl=t.value;if(s!=null){V1103.form.apn=String(s);v911Render()}return}
  if(t.dataset.v1106haupt!==undefined){const v=t.value.trim();if(v)N.ap.haupt=v;else delete N.ap.haupt;v1102Changed();v911Render();return}
  if(t.dataset.v1106kl!==undefined||t.dataset.v1106st!==undefined){const i=+(t.dataset.v1106kl!==undefined?t.dataset.v1106kl:t.dataset.v1106st),x=N.ap.kaeufe[i];if(!x)return;
   if(t.dataset.v1106kl!==undefined){const v=t.value.trim();if(v)x.kl=v;else delete x.kl}else{const v=Math.round(+t.value||0);if(v>=1)x.st=v;else delete x.st}v1102Changed();v911Render();return}},true);
 try{document.head.insertAdjacentHTML('beforeend','<style id="v1106css">'
  +'.v1106r{list-style:none;margin:4px 0 6px;padding:0}.v1106r li{font-size:12px;margin:2px 0;padding-left:30px;text-indent:-30px}.v1106r li b{display:inline-block;min-width:28px;text-indent:0;color:#7a1f1f}.v1106r li.u{padding-left:44px;text-indent:-12px}'
  +'.v1106snl{display:flex;flex-wrap:wrap;gap:4px;margin:2px 0 4px}.v1106sn{border:1px solid #c9b48a;background:#fffaf0;border-radius:12px;padding:1px 9px;font-size:12px;color:#3a2a14;cursor:pointer}.v1106sn b{color:#7a1f1f}'
  +'.v1106eig{margin-top:6px}.v1106et td{padding:1px 2px}.v1106et input,.v1106ap input{width:100%;min-width:70px;box-sizing:border-box;font-size:12px;padding:2px 4px;border:1px solid #d8c8a4;border-radius:4px;background:#fffdf7;color:#3a2a14;color-scheme:light}.v1106et input.v1106s{min-width:40px;width:46px;text-align:center}'
  +'.v1106ap input[type=number]{min-width:46px;width:52px;text-align:center}.v1106ap tr.v1106warn td{background:#fbeeee}.v1106bar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:3px 0 2px}.v1106bar button{border:1px solid #8a6a22;background:#f3e2b8;border-radius:6px;padding:2px 9px;color:#3a2a14;cursor:pointer;font-size:12px}'
  +'.v1106hk input{width:100%;max-width:180px;box-sizing:border-box;font:600 13px system-ui,sans-serif;padding:3px 5px;border:1px solid #c9b48a;border-radius:6px;background:#fffdf7;color:#3a2a14;color-scheme:light;text-align:center}.v1106hk input::placeholder{font-weight:400}'
  +'.v1103apf input.v1106fk{flex:0 1 130px;min-width:110px}.v1106fuss{margin-top:2px;font-style:italic}'
  +'</style>')}catch(e){}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',v1106Init);else v1106Init();
