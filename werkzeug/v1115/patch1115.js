
/* ================================================================ V11.15 · Schlachten
   Schlachtwerte aller Landtruppen (Heere, Söldner, Legionen, eigene Truppe), Oberreiter „Schlachten“ mit Autoschlacht und Protokollen.
   Regeln, Texte und Werte stehen in den Daten (atlas.schlacht), nicht im Programm. Spielerdatei: nur Regeldaten und die Eingaben eigener
   bzw. freigegebener Streitkräfte (schlacht.pk); Zusammensetzungen aller Heere, Autoschlachten und Verwundete bleiben in der SL-Fassung.
   Ablage online:  scherbenwelt-tisch/schlachten/sl.json        (SL schreibt: öffentliche Sicht aller Autoschlachten, Protokolle)
                   scherbenwelt-tisch/schlachten/<benutzer>.json (Spieler schreibt: Ansage und Würfel)
                   <Spieler-Repo>/boegen/schlacht.json           (Spieler schreibt: gewählte Art-Fähigkeiten seiner Heere) */
const V1115={sub:'auto',tisch:null,tT:0,sp:{},spT:0,wahl:{},wahlT:0,busy:false,err:'',timer:null,neu:null,edit:null,buch:{},pend:false,last:''};
const V1115_T='BoHMaybe/scherbenwelt-tisch';
function sbD(){return atlas.schlacht||null}
function sbR(){const d=sbD();return d&&d.r||null}
function sbSl(){return !atlas.player}
function sbMode(){try{return typeof v1095Mode==='function'?v1095Mode():'lokal'}catch(e){return 'lokal'}}
function sbOnline(){const m=sbMode();return m==='sl'||m==='spieler'}
function sbTok(){return sbMode()==='sl'?v1097TokSL():v1097TokRepo()}
async function sbGet(path){const g=await v1097Get(V1115_T,path,sbTok());return g.obj}
function sbNum(x,d){return typeof x==='number'&&isFinite(x)?x.toLocaleString('de-DE',{maximumFractionDigits:d==null?0:d}):String(x??'')}
function sbSg(x){return x>0?'+'+x:x===0?'±0':String(x).replace('-','−')}
/* ---------------- Berechnung (Spiegel: scherbenwelt-sl/werkzeug/v1115/schlacht_modell.py) */
function sbStufe(v){const R=sbR();v=+v||0;for(const [g,s] of R.stufen)if(v<g)return s;return 2}
function sbWerte(pi,ai,vals){const R=sbR(),p=R.profile[pi],a=R.arten[ai],d=a.d;
 const W={W20:p[1]+d[0],T:p[2]+d[1],Neg:p[3]+d[2],Krit:p[4]+d[3],Aufr:p[5]+d[4],Zaeh:p[6]+d[5],Verl:p[7]+d[6],RW:a.rw,Bew:a.bew,Bind:a.bind};
 if(vals)R.wmap.forEach(([k,r,voll],i)=>{const s=sbStufe(vals[i]),dd=voll?s:(s===2?1:s===-2?-1:0);W[k]+=r*dd});
 W.W20=Math.max(1,W.W20);W.T=Math.max(2,Math.min(20,W.T));W.Krit=Math.max(0,W.Krit);W.Aufr=Math.max(1,Math.min(12,W.Aufr));W.Zaeh=Math.max(2,Math.min(20,W.Zaeh));
 W.Verl=Math.max(1,W.Verl);W.Bew=Math.max(1,W.Bew);W.Bind=Math.max(0,W.Bind);return W}
function sbEp(W,na,nu){const R=sbR();let e=0;for(const [k,m,o] of R.ep)e+=m*(W[k]-o);return e+R.epArt*na+R.epUni*nu}
function sbVert(K,an){K=Math.max(0,Math.floor(+K||0));const S=an.reduce((s,x)=>s+x[1],0)||1,roh=an.map(x=>K*x[1]/S),n=roh.map(Math.floor);const rest=K-n.reduce((s,x)=>s+x,0);
 const o=an.map((x,i)=>i).sort((i,j)=>((roh[j]-n[j])-(roh[i]-n[i]))||(i-j));for(let k=0;k<rest;k++)n[o[k]]++;return n}
function sbEinh(K,an){const out=[],n=sbVert(K,an),ek=(sbR()&&sbR().ek)||100;an.forEach(([ai],i)=>{const N=n[i];if(N<=0)return;const m=Math.ceil(N/ek),b=Math.floor(N/m),r=N-b*m;for(let j=0;j<m;j++)out.push([ai,b+(j<r?1:0)])});return out}
function sbFind(key){const [k,id]=String(key).split(':');let o=null;try{o=forceIndex&&forceIndex[k]&&forceIndex[k].get(id)}catch(e){}
 if(!o)o=k==='army'?(atlas.armies||[]).find(a=>a.id===id):k==='legion'?(atlas.legionUnits||[]).find(u=>u.id===id):null;return {kind:k,o}}
function sbName(kind,o){if(!o)return '';if(kind!=='legion')return o.name||o.id;const R=typeof ROMAN!=='undefined'?ROMAN:[],kn=+((o.id.match(/-K(\d+)/)||[0,0])[1]),on=+((o.id.match(/-O(\d+)$/)||[0,0])[1]);
 if(o.level==='Kohors')return (o.formation||'')+' · Kohors '+(R[kn]||kn);if(o.level==='Ordo')return (o.formation||'')+' · Kohors '+(R[kn]||kn)+' · Ordo '+on;return o.formation||o.id}
function sbPi(kind,o){const R=sbR();if(kind==='legion'){const x=R.legprof[o.level];return x==null?10:x}
 let l=o._qk&&o._qk.l;if(!l){try{l=v10QLvl(o.vals[FORCE_COLS.army.indexOf('Qualitätsklasse')])}catch(e){l=0}}return Math.max(0,Math.min(9,(l||1)-1))}
function sbVals(kind,o){if(kind!=='army')return null;try{const v=v97ArmyVals(o);return sbR().werte.map(k=>+v[k]||0)}catch(e){return null}}
function sbHeads(kind,o){return kind==='legion'?Math.max(0,+(typeof v98Core==='function'?v98Core(o):o.core)||0):Math.max(0,+o.standing||0)}
function sbUni(kind,o){const h=(sbD()&&sbD().h)||{},x=h[kind+':'+o.id];if(x&&x.u)return x.u;if(kind==='legion'&&o.level==='Ordo'&&o.parent){const p=h['legion:'+o.parent];if(p&&p.u)return p.u}return null}
function sbIn(kind,o){/* Eingaben einer Streitkraft: Profil, Werte, Zusammensetzung, Art-Fähigkeiten, einzigartige Fähigkeit, Köpfe */
 const D=sbD();if(!D||!D.r||!o)return null;const key=kind+':'+o.id;
 if(atlas.player){const p=(D.pk||{})[key];return p?{key,pi:p.pi,v:p.v,a:p.a,f:Object.assign({},p.f,V1115.wahl[key]||{}),u:p.u,K:p.K,name:p.n||sbName(kind,o)}:null}
 const h=(D.h||{})[key];if(!h)return null;return {key,pi:sbPi(kind,o),v:sbVals(kind,o),a:h.a,f:Object.assign({},h.f,V1115.wahl[key]||{}),u:sbUni(kind,o),K:sbHeads(kind,o),name:sbName(kind,o)}}
function sbRechne(I,K){const R=sbR(),ek=R.ek||100,heads=K!=null?Math.max(0,Math.floor(+K||0)):I.K;
 const E=sbEinh(heads,I.a).map(([ai,k])=>{const W=sbWerte(I.pi,ai,I.v),f=I.f[ai]||I.f[String(ai)]||[0];return {ai,k,W,f,e:sbEp(W,1,I.u?1:0)}});
 const kw=E.reduce((s,x)=>s+x.e*x.k/ek,0),sk=E.reduce((s,x)=>s+x.k,0),bew=sk?E.reduce((s,x)=>s+x.W.Bew*x.k,0)/sk:0;
 return Object.assign({},I,{heads,E,kw,bew,arten:[...new Set(E.map(x=>x.ai))]})}
function sbCalc(kind,o,K){const I=sbIn(kind,o);return I?sbRechne(I,K):null}
/* Gruppen gleicher Truppenart (gleiche Werte) für Anzeige und Protokoll: [ai, Einheiten, Köpfe, W, f] */
function sbGrp(E){const m=new Map();for(const x of E){const g=m.get(x.ai)||{ai:x.ai,n:0,k:0,W:x.W,f:x.f};g.n++;g.k+=x.k;m.set(x.ai,g)}return [...m.values()]}
function sbGrpC(E){return sbGrp(E).map(g=>[g.ai,g.n,g.k,g.W.W20,g.W.T,g.W.Neg,g.W.Krit,g.W.Aufr,g.W.Zaeh,g.W.Verl,g.W.RW,g.W.Bew,g.W.Bind,g.f[0]])}
/* ---------------- Fernschlacht-Auswertung (Spiegel: fernschlacht.py · aufloesen) */
function sbBonus(a,b){const P=sbR().P;let x;if(Math.min(a,b)<=0)x=Math.max(a,b)>0?P.BONUSMAX:0;else x=Math.floor(P.BONUSF*Math.log2(Math.max(a,b)/Math.min(a,b))*2+0.5)/2;x=Math.min(x,P.BONUSMAX);return a>=b?[x,0]:[0,x]}
function sbWzahl(arten){const P=sbR().P;return Math.min(P.N,P.NMIN+arten)}
function sbRzBonus(e,g){const [q,mx]=sbR().rz;let d=(e-g)/q;d=d>=0?Math.floor(d):-Math.floor(-d);return Math.max(-mx,Math.min(mx,d))}
function sbAuf(kwa,kwb,ra,rb,WA,WB,rza,rzb){const P=sbR().P,[ba,bb]=sbBonus(kwa,kwb),W={A:WA.slice().sort((x,y)=>y-x),B:WB.slice().sort((x,y)=>y-x)};
 const sieg={A:0,B:0},verl={A:0,B:0},zust={A:'kampf',B:'kampf'},rz={A:0,B:0},R=[],R_={A:ra,B:rb},B_={A:ba,B:bb},RZB={A:rza||0,B:rzb||0};let ende=null;
 const ziehe=(s,m,r)=>{const L=W[s];if(!L.length)return 1;if(m==='hoch')return L.shift();return r%2===1?L.shift():L.pop()};
 for(let r=1;r<=P.MAXR;r++){
  for(const s of 'AB')if(zust[s]==='kampf'&&R_[s]!=null&&r>R_[s]&&r>P.MIN)zust[s]='rueckzug';
  const za=zust.A,zb=zust.B,wa=ziehe('A',za==='rueckzug'?'hoch':'wechsel',r),wb=ziehe('B',zb==='rueckzug'?'hoch':'wechsel',r);
  const ga=wa+ba+(za==='rueckzug'?RZB.A:0),gb=wb+bb+(zb==='rueckzug'?RZB.B:0),gew=ga>gb?'A':gb>ga?'B':null;
  for(const s of 'AB')verl[s]+=zust[s]==='kampf'?P.ABN*r*(r>P.AUSBLUT?2:1):0;
  const z={r,a:[wa,ga,za],b:[wb,gb,zb],g:gew,x:''};
  if(za==='rueckzug'||zb==='rueckzug'){
   for(const [s,o] of [['A','B'],['B','A']])if(zust[s]==='rueckzug'){if(gew===o){rz[s]+=1;verl[s]+=P.RZ_VERL}else{ende=ende||['rueckzug',s];break}}
   if(ende){z.x='rueckzug:'+ende[1];R.push(z);break}
   for(const s of 'AB')if(zust[s]==='rueckzug'&&rz[s]>=P.RZ_MAX){verl[s]+=P.ZERSCHLAGEN;ende=['zerschlagen',s]}
   if(ende){z.x='zerschlagen:'+ende[1];R.push(z);break}
   R.push(z)}
  else{if(gew){sieg[gew]+=1;verl[gew==='A'?'B':'A']+=P.RUNDE_VERL}
   const d=sieg.A-sieg.B,vneed=P.SPAET_AB&&r>=P.SPAET_AB?P.SPAET_V:P.VORSPRUNG;
   if(r>=P.MIN&&(Math.abs(d)>=vneed||Math.max(sieg.A,sieg.B)>=P.ZIEL||(P.CUT&&r===P.MAXR&&d!==0))){
    const win=d>0?'A':'B',los=win==='A'?'B':'A';zust[los]='rueckzug';z.x='sieg:'+win;R.push(z);
    for(let r2=r+1;r2<=r+P.RZ_MAX;r2++){const w1=ziehe(los,'hoch',r2),w2=ziehe(win,'wechsel',r2),g1=w1+B_[los]+RZB[los],g2=w2+B_[win];
     const y={r:r2,g:g1>=g2?los:win,x:''};if(los==='A'){y.a=[w1,g1,'rueckzug'];y.b=[w2,g2,'kampf']}else{y.a=[w2,g2,'kampf'];y.b=[w1,g1,'rueckzug']}
     if(g1>=g2){y.x='gelingt';R.push(y);ende=['sieg',win];break}
     rz[los]+=1;verl[los]+=P.RZ_VERL;y.x='verfolgt';R.push(y)}
    if(!ende){verl[los]+=P.ZERSCHLAGEN;ende=['sieg_zerschlagen',win];R[R.length-1].x='zerschlagen'}
    break}
   R.push(z)}}
 return {ende:ende||['patt',null],verl,sieg,runden:R,bonus:[ba,bb]}}
function sbKoepfe(K,anteil,rolle){const n=Math.min(K,Math.floor(K*anteil+0.5)),tot=Math.floor(n*sbR().verl.tot+0.5),vw=n-tot,gef=rolle==='verlierer'?Math.floor(vw/2):0;return [tot,vw-gef,gef]}
function sbRollen(ende){const e=ende[0],w=ende[1];if(e==='sieg'||e==='sieg_zerschlagen')return {A:w==='A'?'sieger':'verlierer',B:w==='B'?'sieger':'verlierer'};
 if(e==='zerschlagen')return {A:w==='A'?'verlierer':'sieger',B:w==='B'?'verlierer':'sieger'};return {A:'sieger',B:'sieger'}}
function sbEndeText(ende,nA,nB){const n=s=>s==='A'?nA:nB,e=ende[0],w=ende[1];
 return e==='sieg'?'Sieg '+n(w)+'; der Rückzug der Gegenseite gelingt':e==='sieg_zerschlagen'?'Sieg '+n(w)+'; die Gegenseite wird beim Rückzug zerschlagen':e==='rueckzug'?'Rückzug '+n(w)+' gelingt, kein Sieger':e==='zerschlagen'?n(w)+' beim Rückzug zerschlagen':'Ohne Sieger nach 12 Runden'}
/* ---------------- Heerfenster: Schlachtwerte */
function sbArtName(ai){const a=sbR().arten[ai];return a?a.n:'?'}
function sbFaeh(ai,fi){const a=sbR().arten[ai];return a&&a.f[fi]||['?','P','']}
function sbTab(G,showF){const h=['<table class="wkl-table sb-t"><thead><tr><th>Truppenart</th><th>Einh.</th><th>Köpfe</th><th>W20</th><th>Treffer</th><th>Neg.</th><th>Krit</th><th>Aufr.</th><th>Zäh.</th><th>Verl.</th><th>RW</th><th>Bew.</th><th>Bind.</th>'+(showF?'<th>Art-Fähigkeit</th>':'')+'</tr></thead><tbody>'];
 for(const g of G){const [ai,n,k,W20,T,Neg,Krit,Aufr,Zaeh,Verl,RW,Bew,Bind,fi]=g,f=sbFaeh(ai,fi),a=sbR().arten[ai];
  h.push('<tr><td title="'+esc(a.r+(a.ge?' · '+a.ge:'')+(a.nz?' · Nahkampfzeile: '+a.nz:''))+'"><b>'+esc(a.n)+'</b></td><td>'+n+'</td><td>'+fmt(k)+'</td><td>'+W20+'</td><td>'+T+'+</td><td>'+sbSg(Neg)+'</td><td>'+Krit+'</td><td>'+Aufr+'−</td><td>'+Zaeh+'+</td><td>'+Verl+'</td><td>'+(RW||'–')+'</td><td>'+Bew+'</td><td>'+Bind+'</td>'
   +(showF?'<td title="'+esc(f[2])+'">'+esc(f[0])+' <small class="sb-'+f[1]+'">'+(f[1]==='A'?'aktiv':'passiv')+'</small></td>':'')+'</tr>')}
 h.push('</tbody></table>');return h.join('')}
function sbKompakt(G){return G.map(g=>{const [ai,n,k,W20,T,Neg,Krit,Aufr,Zaeh,Verl,RW,Bew,Bind,fi]=g,f=sbFaeh(ai,fi),a=sbR().arten[ai];
 return '<div class="sb-k"><div><b>'+esc(a.n)+'</b> · '+n+' Einh. · '+fmt(k)+' Köpfe</div><div class="sb-kw">W20 '+W20+' · Treffer '+T+'+ · Neg. '+sbSg(Neg)+' · Krit '+Krit+' · Aufr. '+Aufr+'− · Zäh. '+Zaeh+'+ · Verl. '+Verl+(RW?' · RW '+RW:'')+' · Bew. '+Bew+' · Bind. '+Bind+'</div>'
  +(a.nz?'<div class="sb-kw">Nahkampfzeile: '+esc(a.nz)+'</div>':'')+'<div class="sb-kw" title="'+esc(f[2])+'">Art-Fähigkeit: '+esc(f[0])+' <small class="sb-'+f[1]+'">'+(f[1]==='A'?'aktiv':'passiv')+'</small> – '+esc(f[2])+'</div></div>'}).join('')}
function sbUniHtml(u){return u?'<div class="sb-uni"><b>'+esc(u[0])+'</b> <small class="sb-'+u[1]+'">'+(u[1]==='A'?'aktiv':'passiv')+'</small> · '+esc(u[2])+'</div>':''}
function sbBox(kind,o){const C=sbCalc(kind,o);if(!C)return '';const key=C.key,sl=sbSl(),ed=sl&&V1115.edit===key;
 let h='<div class="v7sub">Schlachtwerte · '+fmt(C.heads)+' Köpfe in '+C.E.length+' Einheit'+(C.E.length===1?'':'en')+' (je höchstens '+(sbR().ek||100)+')</div>';
 if(!C.E.length)h+='<p class="sum-note">Keine Köpfe – keine Einheiten.</p>';else h+=sbKompakt(sbGrpC(C.E));
 h+=sbUniHtml(C.u)||(kind==='legion'?'':'<p class="sum-note">Keine einzigartige Fähigkeit.</p>');
 if(sl){h+='<div class="sb-sl">Kampfwert (Einheitenpunkte, nur SL): <b>'+fmt(Math.round(C.kw))+'</b> · Ø Bewegung '+sbNum(C.bew,1)+(((sbD().h||{})[key]||{}).man?' · von der SL geändert':'')+' <button class="minor" data-sb="edit" data-key="'+esc(key)+'">'+(ed?'Schließen':'Bearbeiten')+'</button></div>';
  if(ed)h+=sbEditHtml(key,kind,o)}
 return '<div class="sb-box">'+h+'</div>'}
function sbEditHtml(key,kind,o){const h=(sbD().h||{})[key],A=sbR().arten,opt=(sel)=>A.map((a,i)=>'<option value="'+i+'"'+(i===sel?' selected':'')+'>'+esc(a.n)+'</option>').join('');
 let x='<div class="sb-ed" data-key="'+esc(key)+'"><div class="v7sub">Zusammensetzung (Anteile in %, bis 5 Truppenarten)</div>';
 for(let i=0;i<5;i++){const r=h.a[i],ai=r?r[0]:-1,f=r?((h.f[ai]||h.f[String(ai)]||[0])[0]):0;
  x+='<div class="sb-row"><select data-sbe="art" data-i="'+i+'"><option value="-1">–</option>'+opt(ai)+'</select><input type="number" min="0" max="100" step="5" data-sbe="ant" data-i="'+i+'" value="'+(r?r[1]:0)+'"> % · Art-Fähigkeit <select data-sbe="f" data-i="'+i+'">'+(ai>=0?A[ai].f.map((q,j)=>'<option value="'+j+'"'+(j===f?' selected':'')+'>'+esc(q[0])+' ('+(q[1]==='A'?'aktiv':'passiv')+')</option>').join(''):'<option value="0">–</option>')+'</select></div>'}
 if(!(kind==='legion'&&o.level==='Ordo')){const u=h.u||['','P',''];x+='<div class="v7sub">Einzigartige Fähigkeit</div><div class="sb-row"><input type="text" data-sbe="un" value="'+esc(u[0])+'" placeholder="Name" style="min-width:200px"><select data-sbe="ua"><option value="P"'+(u[1]==='P'?' selected':'')+'>passiv</option><option value="A"'+(u[1]==='A'?' selected':'')+'>aktiv</option></select></div><textarea data-sbe="ut" rows="2" style="width:100%">'+esc(u[2])+'</textarea>'}
 else x+='<p class="sum-note">Ordines erben die einzigartige Fähigkeit ihrer Kohorte.</p>';
 return x+'<div class="sb-row"><button data-sb="save" data-key="'+esc(key)+'">Übernehmen</button><span class="sum-note">Einzigartig: Name und Wirkung dürfen kein zweites Mal vorkommen.</span></div></div>'}
function sbEditSave(key){const box=document.querySelector('.sb-ed[data-key="'+CSS.escape(key)+'"]');if(!box)return;const q=(s,i)=>box.querySelector('[data-sbe="'+s+'"]'+(i!=null?'[data-i="'+i+'"]':''));
 const a=[],f={};for(let i=0;i<5;i++){const ai=+q('art',i).value,an=Math.max(0,Math.round(+q('ant',i).value||0));if(ai>=0&&an>0&&!a.some(x=>x[0]===ai)){a.push([ai,an]);const fi=+q('f',i).value;f[String(ai)]=[sbR().arten[ai].f[fi]?fi:0]}}
 if(!a.length){status('Mindestens eine Truppenart mit Anteil angeben.',true);return}const S=a.reduce((s,x)=>s+x[1],0);if(S!==100){status('Die Anteile ergeben '+S+' % – bitte auf 100 % bringen.',true);return}
 const D=sbD(),h=D.h[key],o={a:a.sort((x,y)=>y[1]-x[1]||x[0]-y[0]),f,man:1};
 if(q('un')){const u=[q('un').value.trim(),q('ua').value,q('ut').value.trim()];if(!u[0]||!u[2]){status('Name und Wirkung der einzigartigen Fähigkeit angeben.',true);return}
  for(const [k,v] of Object.entries(D.h))if(k!==key&&v.u&&(v.u[0]===u[0]||v.u[2]===u[2])){status('Nicht einzigartig: „'+(v.u[0]===u[0]?u[0]:u[2].slice(0,40)+'…')+'“ gibt es schon bei '+k+'.',true);return}o.u=u}
 D.h[key]=o;V1115.edit=null;v7Dirty++;status('Schlachtwerte übernommen – Arbeitsstand speichern.');try{v99Reshow()}catch(e){}}
{const _b=v97Box;v97Box=function(kind,o){let h=_b.apply(this,arguments);try{if((kind==='army'||kind==='legion')&&sbD())h+=sbBox(kind,o)}catch(e){console.warn('Schlachtwerte',e)}return h}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-sb]');if(!b)return;const a=b.dataset.sb,key=b.dataset.key;
 if(a==='edit'){e.preventDefault();V1115.edit=V1115.edit===key?null:key;try{v99Reshow()}catch(x){}return}
 if(a==='save'){e.preventDefault();sbEditSave(key);return}});
document.addEventListener('change',e=>{const t=e.target;if(!t.dataset||t.dataset.sbe!=='art')return;const box=t.closest('.sb-ed');if(!box)return;const i=t.dataset.i,ai=+t.value,sel=box.querySelector('[data-sbe="f"][data-i="'+i+'"]');
 if(sel)sel.innerHTML=ai>=0?sbR().arten[ai].f.map((q,j)=>'<option value="'+j+'">'+esc(q[0])+' ('+(q[1]==='A'?'aktiv':'passiv')+')</option>').join(''):'<option value="0">–</option>'});
/* ---------------- Spielerdatei: Regeldaten und Eingaben eigener bzw. freigegebener Streitkräfte */
function sbPlayer(r,input){const D=(input||atlas).schlacht;if(!D){delete r.schlacht;return}const pk={},O=((input||atlas).sl7||{}).owner||{};
 const nimm=(kind,o)=>{const I=sbIn(kind,o);if(I)pk[kind+':'+o.id]={pi:I.pi,v:I.v,a:I.a,f:I.f,u:I.u,K:I.K,n:I.name}};
 for(const a of atlas.armies||[]){if(a.type&&a.type.startsWith('Adliges'))continue;if(O[a.id]||(typeof v96Why==='function'&&v96Why('army',a)))nimm('army',a)}
 for(const u of atlas.legionUnits||[])if(typeof v96Why==='function'&&v96Why('legion',u))nimm('legion',u);
 r.schlacht={v:D.v,r:D.r,pk}}
{const _pp=playerPayload;playerPayload=function(input){const r=_pp.apply(this,arguments);try{sbPlayer(r,input)}catch(e){console.warn('Schlachten Spielerdatei',e);delete r.schlacht}return r}}
/* ---------------- Online-Ablage */
async function sbTischLaden(force){if(!sbOnline())return;if(!force&&Date.now()-V1115.tT<8000)return;try{const o=await sbGet('schlachten/sl.json');V1115.tisch=o||{v:1,b:[]};V1115.tT=Date.now();V1115.err=''}catch(e){V1115.err='Laden nicht möglich: '+(e.message||e)}}
async function sbSpLaden(bens){const out={};await Promise.all(bens.map(async b=>{try{out[b]=await sbGet('schlachten/'+b+'.json')}catch(e){out[b]=V1115.sp[b]||null}}));Object.assign(V1115.sp,out);V1115.spT=Date.now();return out}
async function sbWahlLaden(){/* gewählte Art-Fähigkeiten: Spieler eigene, SL alle */const m=sbMode();if(m==='spieler'){try{const g=await v1097Get(swOwnRepo(),'boegen/schlacht.json',sbTok());V1115.wahl=(g.obj&&g.obj.wahl)||{}}catch(e){}V1115.wahlT=Date.now();return}
 if(m!=='sl')return;const W={};for(const p of swListe()){try{const g=await v1097Get(p.repo,'boegen/schlacht.json',v1097TokSL());if(g.obj&&g.obj.wahl)Object.assign(W,g.obj.wahl)}catch(e){}}V1115.wahl=W;V1115.wahlT=Date.now()}
function sbPub(b){/* öffentliche Sicht einer Autoschlacht für alle Spieler */
 const side=s=>({n:b.n[s],f:b.seiten[s].map(x=>({key:x.key,name:x.name,K:x.K,own:x.own||'',e:x.vis?x.e:null,u:x.vis?x.u:null}))});
 const o={id:b.id,name:b.name,ort:b.ortN,lage:b.lageN,bef:b.bef,vert:b.vert,t:b.t,status:b.status,wuerfler:b.wuerfler,verteil:b.verteil,ansager:b.ansager,ansageW:b.ansageWsl!=null?b.ansageWsl:undefined,W:side('W'),G:side('G')};
 if(b.erg)o.erg=b.erg;return o}
async function sbTischSchreiben(){if(sbMode()!=='sl')return;const L=(sbD().k||[]).filter(b=>b.status!=='entwurf').map(sbPub);
 try{await v1097Mod(V1115_T,'schlachten/sl.json',sbTok(),()=>({v:1,t:Date.now(),b:L}),'Autoschlacht · Spielleitung');V1115.tisch={v:1,t:Date.now(),b:L};V1115.tT=Date.now();V1115.err=''}catch(e){V1115.err='Speichern nicht möglich: '+(e.message||e)}}
async function sbIchSchreiben(fn){const ich=v1095Ich();await v1097Mod(V1115_T,'schlachten/'+ich+'.json',sbTok(),o=>{o=o&&o.b?o:{v:1,b:{}};fn(o);o.t=Date.now();return o},'Autoschlacht · '+v1095Wer());V1115.sp[ich]=null;await sbSpLaden([ich])}
/* ---------------- Ansetzen (SL) */
function sbKandidaten(){const L=[];for(const a of atlas.armies||[]){if(a.type&&a.type.startsWith('Adliges'))continue;if((sbD().h||{})['army:'+a.id])L.push(['army:'+a.id,a.name+' · '+a.shard+(a.loyalty?' · '+a.loyalty:'')])}
 for(const u of atlas.legionUnits||[])if((sbD().h||{})['legion:'+u.id])L.push(['legion:'+u.id,sbName('legion',u)+' · '+(u.level||'')]);return L}
function sbLagen(){try{return (v97Mod().sit||[]).map(x=>[x[0],x[1]])}catch(e){return [['open','Offene Feldschlacht']]}}
function sbLf(kind,o,lage){try{const C=v97Calc(kind,o);if(!C||!C.F)return 1;const s=(C.sit||[]).find(x=>x[0]===lage);return s&&s[2]?Math.round(s[2]/C.F*1000)/1000:1}catch(e){return 1}}
function sbAhnen(u){const out=[];let p=u&&u.parent;while(p){out.push(p);const x=(atlas.legionUnits||[]).find(y=>y.id===p);p=x&&x.parent}return out}
function sbBefOrt(cid){const H=FORCE_COLS.army,i=H.indexOf('Befestigung');const a=(atlas.armies||[]).find(x=>x.homeId===cid&&x.vals&&x.vals[i]);return a?String(a.vals[i]):'Keine'}
function sbNeuForm(){const N=V1115.neu||(V1115.neu={name:'',ort:'',lage:'open',vert:'G',bef:'',fW:1,fG:1,W:[],G:[],wuerfler:null,ansager:''});const K=sbKandidaten(),Lg=sbLagen(),bef=sbR().lage.bef,Sp=swListe();
 const fl=s=>N[s].map((x,i)=>{const F=sbFind(x.key);return '<div class="sb-row">'+esc(F.o?sbName(F.kind,F.o):x.key)+' · Köpfe <input type="number" min="0" data-sbn="K" data-s="'+s+'" data-i="'+i+'" value="'+x.K+'" style="width:90px"> <button class="minor" data-sbn="weg" data-s="'+s+'" data-i="'+i+'">Entfernen</button></div>'}).join('');
 const fac=s=>'<select data-sbn="fak" data-s="'+s+'">'+[0.9,0.95,1,1.05,1.1].map(v=>'<option value="'+v+'"'+(+N['f'+s]===v?' selected':'')+'>×'+String(v).replace('.',',')+'</option>').join('')+'</select>';
 const own=sbOwnerSet(N.W);if(!N.wuerfler)N.wuerfler=own.length?own:Sp.map(p=>p.benutzer);if(!N.ansager||!N.wuerfler.includes(N.ansager))N.ansager=N.wuerfler[0]||'';
 return '<details class="sb-neu" open><summary>Neue Autoschlacht ansetzen</summary><div class="sb-grid">'
  +'<label>Name <input type="text" data-sbn="name" value="'+esc(N.name)+'" placeholder="z. B. Schlacht am Nebelfurt"></label>'
  +'<label>Ort <input list="sbOrte" data-sbn="ort" value="'+esc(N.ort)+'" placeholder="Ort suchen"></label><datalist id="sbOrte">'+(atlas.cities||[]).map(c=>'<option value="'+esc(c.name+' · '+c.shard)+'">').join('')+'</datalist>'
  +'<label>Lage <select data-sbn="lage">'+Lg.map(([k,l])=>'<option value="'+k+'"'+(k===N.lage?' selected':'')+'>'+esc(l)+'</option>').join('')+'</select></label>'
  +'<label>Verteidiger <select data-sbn="vert">'+[['','keiner'],['W','Widerstand'],['G','Gegenseite']].map(([k,l])=>'<option value="'+k+'"'+(k===N.vert?' selected':'')+'>'+l+'</option>').join('')+'</select></label>'
  +'<label>Befestigung <select data-sbn="bef"><option value="">vom Ort</option>'+bef.map(([n,f])=>'<option value="'+esc(n)+'"'+(n===N.bef?' selected':'')+'>'+esc(n)+' ×'+String(f).replace('.',',')+'</option>').join('')+'</select></label>'
  +'<label>Lage nach SL · Widerstand '+fac('W')+'</label><label>Lage nach SL · Gegenseite '+fac('G')+'</label></div>'
  +'<datalist id="sbKand">'+K.map(([k,l])=>'<option value="'+esc(l)+'" data-k="'+esc(k)+'">').join('')+'</datalist>'
  +['W','G'].map(s=>'<div class="v7sub">'+(s==='W'?'Seite Widerstand':'Gegenseite')+'</div>'+fl(s)+'<div class="sb-row"><input list="sbKand" data-sbn="such" data-s="'+s+'" placeholder="Streitkraft suchen (Name, Scherbe)" style="min-width:300px"><button class="minor" data-sbn="add" data-s="'+s+'">Hinzufügen</button></div>').join('')
  +'<div class="v7sub">Würfler des Widerstands (gleichmäßig verteilt, Rest per Zufall)</div><div class="sb-row">'+Sp.map(p=>'<label class="check"><input type="checkbox" data-sbn="wf" value="'+esc(p.benutzer)+'"'+(N.wuerfler.includes(p.benutzer)?' checked':'')+'> '+esc(p.name)+'</label>').join(' ')+'</div>'
  +'<div class="sb-row">Ansage legt fest: <select data-sbn="ans">'+N.wuerfler.map(b=>'<option value="'+esc(b)+'"'+(b===N.ansager?' selected':'')+'>'+esc((Sp.find(p=>p.benutzer===b)||{}).name||b)+'</option>').join('')+'</select></div>'
  +'<div class="sb-row"><button data-sbn="start">Autoschlacht starten</button><span class="sum-note">Die Werte werden beim Start festgehalten; Art-Fähigkeiten der beteiligten Heere sind bis zum Ende gesperrt.</span></div></details>'}
function sbOwnerSet(L){const O=(atlas.sl7||{}).owner||{},S=new Set();for(const x of L){const [k,id]=x.key.split(':');if(k==='army'&&O[id])S.add(O[id])}return [...S]}
function sbOrtFind(v){v=String(v||'').trim();const [n,sh]=v.split(' · ');return (atlas.cities||[]).find(c=>c.name===n&&(!sh||c.shard===sh))||null}
function sbKandFind(v){v=String(v||'').trim();const K=sbKandidaten();const x=K.find(([k,l])=>l===v||k===v);return x?x[0]:null}
async function sbStart(){const N=V1115.neu,D=sbD();if(!N)return;const c=sbOrtFind(N.ort);
 if(!N.name.trim()){status('Name der Schlacht angeben.',true);return}if(!c){status('Ort aus der Liste wählen.',true);return}if(!N.W.length||!N.G.length){status('Jede Seite braucht mindestens eine Streitkraft.',true);return}
 const keys=[...N.W,...N.G].map(x=>x.key);if(new Set(keys).size!==keys.length){status('Eine Streitkraft steht doppelt in der Schlacht.',true);return}
 for(const k of keys){const F=sbFind(k);if(F.kind==='legion'){const an=sbAhnen(F.o);if(an.some(p=>keys.includes('legion:'+p))){status(sbName('legion',F.o)+' ist schon über ihre übergeordnete Einheit dabei.',true);return}}}
 for(const k of keys)if((D.k||[]).some(b=>b.status==='offen'&&[...b.seiten.W,...b.seiten.G].some(x=>x.key===k))){status(k+' kämpft bereits in einer offenen Autoschlacht.',true);return}
 if(sbMode()==='sl'){await sbWahlLaden()}
 const bef=N.bef||sbBefOrt(c.id),befF=(sbR().lage.bef.find(x=>x[0]===bef)||['Keine',1])[1],O=(atlas.sl7||{}).owner||{};
 const snap=(x)=>{const F=sbFind(x.key),C=sbCalc(F.kind,F.o,x.K);if(!C)return null;const lf=sbLf(F.kind,F.o,N.lage),[,id]=x.key.split(':');
  return {key:x.key,name:sbName(F.kind,F.o),K:C.heads,kw:C.kw,lf,bew:C.bew,arten:C.arten,e:sbGrpC(C.E),u:C.u,own:F.kind==='army'?(O[id]||''):'',vis:!!(F.kind==='army'&&O[id])||!!(typeof v96Why==='function'&&v96Why(F.kind,F.o)),side:v1nSide(F.o)}};
 const S={W:N.W.map(snap).filter(Boolean),G:N.G.map(snap).filter(Boolean)};if(S.W.length!==N.W.length||S.G.length!==N.G.length){status('Für eine Streitkraft fehlen Schlachtwerte.',true);return}
 const n={W:sbWzahl(new Set(S.W.flatMap(x=>x.arten)).size),G:sbWzahl(new Set(S.G.flatMap(x=>x.arten)).size)};
 const onl=sbMode()==='sl',wf=onl?N.wuerfler.slice():[],verteil={};if(wf.length){const b=Math.floor(n.W/wf.length);wf.forEach(x=>verteil[x]=b);let r=n.W-b*wf.length;const pool=wf.slice();while(r>0&&pool.length){const i=swRnd(pool.length)-1;verteil[pool.splice(i,1)[0]]++;r--}}
 D.seq=(D.seq||0)+1;const lg=sbLagen().find(x=>x[0]===N.lage);
 const B={id:'AS'+D.seq,name:N.name.trim(),ort:c.id,ortN:c.name+' · '+c.shard,shard:c.shard,lage:N.lage,lageN:lg?lg[1]:N.lage,bef,befF,vert:N.vert,fak:{W:+N.fW||1,G:+N.fG||1},
  seiten:S,n,wuerfler:wf,verteil,ansager:wf.length?N.ansager:'',status:'offen',t:Date.now(),d:new Date().toLocaleDateString('de-DE'),ansageG:null,ansageWsl:null,wG:[],wWsl:[]};
 (D.k=D.k||[]).push(B);V1115.neu=null;v7Dirty++;status('Autoschlacht „'+B.name+'“ angesetzt – Arbeitsstand speichern.');await sbTischSchreiben();sbRender()}
/* ---------------- Würfel und Auswertung */
function sbParse(t,n){const a=String(t||'').split(/[^0-9]+/).filter(Boolean).map(Number);if(a.length!==n||a.some(x=>!(x>=1&&x<=20)||!Number.isInteger(x)))return null;return a}
function sbWuerfelW(b){/* gesammelte Würfel des Widerstands: [{v,q,b}] */const out=[];if(!b.wuerfler.length)return (b.wWsl||[]).map(v=>({v:v.v,q:v.q,b:'sl'}));
 for(const ben of b.wuerfler){const o=V1115.sp[ben],x=o&&o.b&&o.b[b.id];if(!x||!Array.isArray(x.w))continue;for(const w of x.w.slice(0,b.verteil[ben]||0))out.push({v:+w.v,q:w.q==='tisch'?'tisch':'app',b:ben})}return out}
function sbAnsageW(b){if(b.ansageWsl!=null)return b.ansageWsl;if(!b.ansager)return null;const o=V1115.sp[b.ansager],x=o&&o.b&&o.b[b.id];return x&&x.ansage!=null?x.ansage:null}
function sbKomplett(b){if(b.status!=='offen')return false;const W=sbWuerfelW(b),aw=sbAnsageW(b);return aw!=null&&b.ansageG!=null&&W.length===b.n.W&&(b.wG||[]).length===b.n.G}
function sbRund(x){return Math.round(x*100)/100}
function sbAuswerten(b){const P=sbR().P,kw={},rzb={};
 for(const s of ['W','G']){let k=b.seiten[s].reduce((t,x)=>t+x.kw*x.lf,0);if(b.vert===s)k*=b.befF||1;k*=b.fak[s]||1;kw[s]=Math.round(k)}
 const bw=s=>{const L=b.seiten[s],K=L.reduce((t,x)=>t+x.K,0);return K?L.reduce((t,x)=>t+x.bew*x.K,0)/K:0};rzb.W=sbRzBonus(bw('W'),bw('G'));rzb.G=sbRzBonus(bw('G'),bw('W'));
 const ra=v=>v==='ende'?null:+v,WW=sbWuerfelW(b),WG=b.wG.map(x=>({v:+x.v,q:x.q,b:'sl'})),aW=sbAnsageW(b);
 const x=sbAuf(kw.W,kw.G,ra(aW),ra(b.ansageG),WW.map(y=>y.v),WG.map(y=>y.v),rzb.W,rzb.G),rol=sbRollen(x.ende);
 const fl=(s,S)=>b.seiten[s].map(f=>{const [tot,vw,gef]=sbKoepfe(f.K,x.verl[S],rol[S]);return {key:f.key,name:f.name,K:f.K,kw:Math.round(f.kw),lf:f.lf,tot,vw,gef,side:f.side}});
 b.erg={kw,bonus:{W:x.bonus[0],G:x.bonus[1]},rzb,ansage:{W:aW,G:b.ansageG},wuerfel:{W:WW,G:WG},runden:x.runden,ende:x.ende,endeT:sbEndeText(x.ende,'Widerstand','Gegenseite'),sieg:{W:x.sieg.A,G:x.sieg.B},
  verl:{W:sbRund(x.verl.A),G:sbRund(x.verl.B)},rolle:{W:rol.A,G:rol.B},f:{W:fl('W','A'),G:fl('G','B')},t:Date.now(),d:new Date().toLocaleDateString('de-DE')};
 b.status='aufgeloest';v7Dirty++}
/* ---------------- Buchen (SL) */
function sbTag(){try{return v1mDayOf(v1mTimes(v1mJ()).tot)}catch(e){return 1}}
function sbJPunkte(){try{const J=v1mJ(),{st}=v1mTimes(J);return J.pts.map(p=>{const e=J.e.find(x=>x.pt===p.id&&x.t==='pt');return [p.id,(e?e.x:p.id)+(e?' · Tag '+v1mDayOf(st.get(e.id)):'')]}).reverse()}catch(e){return []}}
function sbBuchen(b){const D=sbD(),S=v7S(),J=v1mJ(),jpt=(V1115.buch[b.id]||{}).jpt||J.cur,{t,ts}=v7Stamp(),tag=sbTag(),rt=(sbR().verl||{}).rueck_tage||30,box=document.querySelector('.sb-buch[data-id="'+b.id+'"]');
 const val=(k,i,s)=>{const el=box&&box.querySelector('[data-sbb="'+k+'"][data-i="'+i+'"][data-s="'+s+'"]');return el?Math.max(0,Math.round(+el.value||0)):null};
 let n=0;for(const s of ['W','G'])b.erg.f[s].forEach((f,i)=>{const tot=val('tot',i,s)??f.tot,vw=val('vw',i,s)??f.vw,gef=val('gef',i,s)??f.gef;f.tot=tot;f.vw=vw;f.gef=gef;
  const F=sbFind(f.key),o=F.o;if(!o)return;const ges=tot+vw+gef,txt='Autoschlacht '+b.name;if(ges<=0)return;
  if(F.kind==='army'){const d=v7Loss(o,-ges,txt,'d');const L=S.loss[o.id]||[],z=L[L.length-1];if(z&&d){z.as=1;z.sb=b.id}f.gebucht=-d}
  else{(S.lloss[o.id]=S.lloss[o.id]||[]).push({c:ges,s:0,n:txt,t,ts,as:1,sb:b.id});f.gebucht=ges}
  if(f.vw>0)(D.verw=D.verw||[]).push({sb:b.id,key:f.key,n:Math.min(f.vw,f.gebucht||f.vw),tag:tag+rt,done:false});
  const end=tot+gef;if(end>0){const e=v1mAdd('mil',sbName(F.kind,o)+': '+fmt(end)+' Verluste · '+txt,true,{n:end,side:f.side||v1nSide(o),man:1,vid:false});J.e.pop();e.pt=jpt;let k=-1;J.e.forEach((x,j)=>{if(x.pt===jpt)k=j});J.e.splice(k+1,0,e);n++}});
 b.status='gebucht';b.jpt=jpt;b.tagB=tag;v7Dirty++;try{v99Refresh('Autoschlacht „'+b.name+'“ gebucht ('+n+' Journaleinträge, Video aus)')}catch(e){}try{v1mRefresh()}catch(e){}}
function sbRueckkehr(){/* Verwundete kehren nach 30 Spieltagen zurück (nur SL-Fassung) */const D=sbD();if(!D||atlas.player||!(D.verw||[]).length)return 0;const tag=sbTag(),S=v7S(),{t,ts}=v7Stamp();let n=0;
 for(const v of D.verw){if(v.done||v.tag>tag)continue;const F=sbFind(v.key),o=F.o;v.done=true;if(!o||!(v.n>0))continue;const b=(D.k||[]).find(x=>x.id===v.sb),txt='Rückkehr Verwundete · Autoschlacht '+(b?b.name:v.sb);
  if(F.kind==='army'){v7Loss(o,v.n,txt,'d');const L=S.loss[o.id]||[],z=L[L.length-1];if(z){z.as=1;z.sb=v.sb}}else (S.lloss[o.id]=S.lloss[o.id]||[]).push({c:-v.n,s:0,n:txt,t,ts,as:1,sb:v.sb});n+=v.n}
 if(n){v7Dirty++;try{v99Refresh(fmt(n)+' Verwundete aus Autoschlachten zurück')}catch(e){}}return n}
/* ---------------- Darstellung */
function sbSpName(b){return ((swListe().find(p=>p.benutzer===b))||{}).name||b}
function sbSeiteHtml(S,label,showAll){return '<div class="sb-side"><div class="v7sub">'+label+' · '+S.f.length+' Streitkr. · '+S.n+' W20</div>'+S.f.map(f=>'<div class="sb-f"><b>'+esc(f.name)+'</b> · '+fmt(f.K)+' Köpfe'+(f.own?' · '+esc(sbSpName(f.own)):'')
  +((showAll||f.e)&&f.e?'<div class="sb-wrap">'+sbTab(f.e,true)+'</div>'+sbUniHtml(f.u):'<div class="sum-note">Werte nicht freigegeben.</div>')+'</div>').join('')+'</div>'}
function sbRundenHtml(E){const zn={kampf:'Kampf',rueckzug:'Rückzug'},gx=g=>g==='A'?'Widerstand':g==='B'?'Gegenseite':'Gleichstand',xn=x=>x.startsWith('sieg:')?'Sieg '+gx(x.slice(5))+', Gegner muss sich zurückziehen':x.startsWith('rueckzug:')?'Rückzug '+gx(x.slice(9))+' gelingt':x.startsWith('zerschlagen:')?gx(x.slice(12))+' zerschlagen':x==='gelingt'?'Rückzug gelingt':x==='verfolgt'?'verfolgt':x==='zerschlagen'?'verfolgt, zerschlagen':'';
 return '<table class="wkl-table sb-t"><thead><tr><th>Runde</th><th>Widerstand</th><th>Gegenseite</th><th>Gewinner</th><th></th></tr></thead><tbody>'+E.runden.map(z=>'<tr><td>'+z.r+'</td><td>'+z.a[0]+' + '+sbNum(z.a[1]-z.a[0],1)+' = <b>'+sbNum(z.a[1],1)+'</b> <small>'+zn[z.a[2]]+'</small></td><td>'+z.b[0]+' + '+sbNum(z.b[1]-z.b[0],1)+' = <b>'+sbNum(z.b[1],1)+'</b> <small>'+zn[z.b[2]]+'</small></td><td>'+gx(z.g)+'</td><td>'+esc(xn(z.x))+'</td></tr>').join('')+'</tbody></table>'}
function sbWHtml(L){const by=new Map();for(const w of L){const k=w.b+'|'+w.q;by.set(k,(by.get(k)||[]).concat(w.v))}return [...by.entries()].map(([k,v])=>{const [b,q]=k.split('|');return '<span class="sb-w">'+esc(b==='sl'?'Spielleitung':sbSpName(b))+' ('+(q==='tisch'?'am Tisch':'App')+'): '+v.join(', ')+'</span>'}).join(' ')}
function sbProtokoll(b,sl){const E=b.erg;if(!E)return '';const ans=v=>v==null?'–':v==='ende'?'bis zum Schluss':'Rückzug nach Runde '+v;
 let h='<div class="sb-prot"><div class="sb-kopf"><b>'+esc(b.name)+'</b> · '+esc(b.ortN||b.ort||'')+' · '+esc(b.lageN||b.lage||'')+(b.bef&&b.bef!=='Keine'?' · Befestigung '+esc(b.bef)+(b.vert?' ('+(b.vert==='W'?'Widerstand':'Gegenseite')+' verteidigt)':''):'')+' · ausgewertet '+esc(E.d||'')+'</div>';
 h+='<div class="sb-erg">'+esc(E.endeT)+' · Rundensiege Widerstand '+E.sieg.W+', Gegenseite '+E.sieg.G+'</div>';
 h+='<table class="wkl-table sb-t"><thead><tr><th></th><th>Widerstand</th><th>Gegenseite</th></tr></thead><tbody><tr><td>Kampfwert</td><td>'+fmt(E.kw.W)+'</td><td>'+fmt(E.kw.G)+'</td></tr><tr><td>Kampfbonus</td><td>+'+sbNum(E.bonus.W,1)+'</td><td>+'+sbNum(E.bonus.G,1)+'</td></tr><tr><td>Rückzugsbonus</td><td>'+sbSg(E.rzb.W)+'</td><td>'+sbSg(E.rzb.G)+'</td></tr><tr><td>Ansage</td><td>'+ans(E.ansage.W)+'</td><td>'+ans(E.ansage.G)+'</td></tr><tr><td>Verluste (Anteil Kampfwert)</td><td>'+sbNum(E.verl.W*100,0)+' %</td><td>'+sbNum(E.verl.G*100,0)+' %</td></tr></tbody></table>';
 h+='<div class="v7sub">Würfel</div><div class="sb-wl"><b>Widerstand:</b> '+sbWHtml(E.wuerfel.W)+'</div><div class="sb-wl"><b>Gegenseite:</b> '+sbWHtml(E.wuerfel.G)+'</div>';
 h+='<div class="v7sub">Runden</div>'+sbRundenHtml(E);
 h+='<div class="v7sub">Verluste je Streitkraft</div><table class="wkl-table sb-t"><thead><tr><th>Streitkraft</th><th>Köpfe</th><th>Lagefaktor</th><th>Tot</th><th>Verwundet (zurück nach 30 Tagen)</th><th>Gefangen / versprengt</th></tr></thead><tbody>'
  +['W','G'].map(s=>E.f[s].map(f=>'<tr><td>'+esc(f.name)+' <small>'+(s==='W'?'Widerstand':'Gegenseite')+'</small></td><td>'+fmt(f.K)+'</td><td>×'+sbNum(f.lf,2)+'</td><td>'+fmt(f.tot)+'</td><td>'+fmt(f.vw)+'</td><td>'+fmt(f.gef)+'</td></tr>').join('')).join('')+'</tbody></table>';
 if(b.status==='gebucht')h+='<p class="sum-note">Gebucht am Spieltag '+(b.tagB||'')+'; endgültige Verluste stehen im Reisejournal (ohne Video).</p>';
 return h+'</div>'}
function sbTop(){const t=V1115.sub;return '<div class="v911-modes v914sub"><button data-sbt="auto" class="'+(t==='auto'?'on':'')+'">Autoschlacht</button><button data-sbt="prot" class="'+(t==='prot'?'on':'')+'">Protokolle</button></div>'}
function sbListe(){/* Autoschlachten: SL aus dem Arbeitsstand, Spieler vom Tisch */if(sbSl())return (sbD().k||[]).slice().reverse();return ((V1115.tisch&&V1115.tisch.b)||[]).slice().reverse()}
function sbSlKarte(b){const S=b.seiten,aw=sbAnsageW(b),W=sbWuerfelW(b),ans=v=>v==null?'offen':v==='ende'?'bis zum Schluss':'Rückzug nach Runde '+v,opts=sel=>['3','4','5','6','7','8','9','10','11','12','ende'].map(v=>'<option value="'+v+'"'+(String(sel)===v?' selected':'')+'>'+(v==='ende'?'bis zum Schluss':'nach Runde '+v)+'</option>').join('');
 let h='<div class="sb-card"><div class="sb-kopf"><b>'+esc(b.name)+'</b> · '+esc(b.ortN)+' · '+esc(b.lageN)+' · Befestigung '+esc(b.bef)+(b.vert?' ('+(b.vert==='W'?'Widerstand':'Gegenseite')+' verteidigt)':'')+' · angesetzt '+esc(b.d)+'</div>';
 h+='<div class="sb-sides">'+sbSeiteHtml({f:S.W.map(f=>Object.assign({},f,{e:f.e})),n:b.n.W},'Widerstand',true)+sbSeiteHtml({f:S.G,n:b.n.G},'Gegenseite',true)+'</div>';
 const kw=s=>Math.round(S[s].reduce((t,x)=>t+x.kw*x.lf,0)*(b.vert===s?b.befF:1)*(b.fak[s]||1));h+='<div class="sb-sl">Kampfwert (nur SL): Widerstand '+fmt(kw('W'))+' · Gegenseite '+fmt(kw('G'))+' · Bonus +'+sbNum(Math.max(...sbBonus(kw('W'),kw('G'))),1)+' für '+(kw('W')>=kw('G')?'Widerstand':'Gegenseite')+'</div>';
 h+='<div class="v7sub">Widerstand</div>';
 if(b.wuerfler.length){h+='<div class="sb-row">Ansage ('+esc(sbSpName(b.ansager))+'): <b>'+ans(aw)+'</b>'+(b.ansageWsl!=null?' (von der SL gesetzt)':'')+' · SL setzt selbst: <select data-sbs="ansW" data-id="'+b.id+'"><option value="">–</option>'+opts(b.ansageWsl)+'</select></div>';
  h+='<div class="sb-row">'+b.wuerfler.map(x=>{const o=V1115.sp[x],y=o&&o.b&&o.b[b.id],n=y&&y.w?Math.min(y.w.length,b.verteil[x]):0;return esc(sbSpName(x))+': '+n+'/'+(b.verteil[x]||0)}).join(' · ')+' · gesamt '+W.length+'/'+b.n.W+'</div>'}
 else h+='<div class="sb-row">Ohne Online-Würfler: Ansage <select data-sbs="ansW" data-id="'+b.id+'"><option value="">–</option>'+opts(b.ansageWsl)+'</select> · Würfel ('+b.n.W+') <input type="text" data-sbs="wW" data-id="'+b.id+'" value="'+(b.wWsl||[]).map(x=>x.v).join(', ')+'" style="min-width:260px"> <button class="minor" data-sbs="wWapp" data-id="'+b.id+'">Würfeln</button></div>';
 h+='<div class="v7sub">Gegenseite (verdeckt)</div><div class="sb-row">Ansage <select data-sbs="ansG" data-id="'+b.id+'"><option value="">–</option>'+opts(b.ansageG)+'</select> · Würfel ('+b.n.G+') <input type="text" data-sbs="wG" data-id="'+b.id+'" value="'+(b.wG||[]).map(x=>x.v).join(', ')+'" placeholder="Werte mit Komma (am Tisch)" style="min-width:260px"> <button class="minor" data-sbs="wGapp" data-id="'+b.id+'">In der App würfeln</button></div>';
 h+='<div class="sb-row"><button data-sbs="ausw" data-id="'+b.id+'"'+(sbKomplett(b)?'':' disabled')+'>Auswerten</button> <button class="minor" data-sbs="abbr" data-id="'+b.id+'">Abbrechen</button><span class="sum-note">Ausgewertet wird automatisch, sobald Ansagen und alle Würfel vorliegen.</span></div>';
 return h+'</div>'}
function sbBuchHtml(b){const J=sbJPunkte(),cur=(V1115.buch[b.id]||{}).jpt||(v1mJ().cur||'');
 return '<div class="sb-buch" data-id="'+b.id+'"><div class="v7sub">Verluste freigeben und buchen</div><table class="wkl-table sb-t"><thead><tr><th>Streitkraft</th><th>Tot</th><th>Verwundet</th><th>Gefangen / versprengt</th></tr></thead><tbody>'
  +['W','G'].map(s=>b.erg.f[s].map((f,i)=>'<tr><td>'+esc(f.name)+'</td>'+['tot','vw','gef'].map(k=>'<td><input type="number" min="0" data-sbb="'+k+'" data-i="'+i+'" data-s="'+s+'" value="'+f[k]+'" style="width:90px"></td>').join('')+'</tr>').join('')).join('')+'</tbody></table>'
  +'<div class="sb-row">Journalpunkt <select data-sbs="jpt" data-id="'+b.id+'">'+J.map(([id,l])=>'<option value="'+esc(id)+'"'+(id===cur?' selected':'')+'>'+esc(l)+'</option>').join('')+'</select> <button data-sbs="buch" data-id="'+b.id+'">Verluste buchen</button><span class="sum-note">Tote und Verwundete werden abgebucht; Verwundete kehren nach 30 Spieltagen zurück. Endgültige Verluste kommen ins Reisejournal (Video aus).</span></div></div>'}
function sbSpKarte(b){const ich=v1095Ich(),meinN=(b.verteil||{})[ich]||0,o=V1115.sp[ich],my=o&&o.b&&o.b[b.id],aw=b.ansageW!=null?b.ansageW:(V1115.sp[b.ansager]&&V1115.sp[b.ansager].b&&V1115.sp[b.ansager].b[b.id]||{}).ansage,ans=v=>v==null?'noch offen':v==='ende'?'bis zum Schluss':'Rückzug nach Runde '+v;
 let h='<div class="sb-card"><div class="sb-kopf"><b>'+esc(b.name)+'</b> · '+esc(b.ort)+' · '+esc(b.lage)+(b.bef&&b.bef!=='Keine'?' · Befestigung '+esc(b.bef):'')+'</div><div class="sb-sides">'+sbSeiteHtml(b.W,'Widerstand',false)+sbSeiteHtml(b.G,'Gegenseite',false)+'</div>';
 h+='<div class="v7sub">Ansage des Widerstands ('+esc(sbSpName(b.ansager))+'): '+ans(aw)+'</div>';
 if(b.ansager===ich&&aw==null)h+='<div class="sb-row">Bis wann kämpft der Widerstand? <select id="sbAns_'+b.id+'">'+['3','4','5','6','7','8','9','10','11','12','ende'].map(v=>'<option value="'+v+'">'+(v==='ende'?'bis zum Schluss':'Rückzug nach Runde '+v)+'</option>').join('')+'</select> <button data-sbp="ans" data-id="'+b.id+'">Endgültig festlegen</button><span class="sum-note">Erst danach wird gewürfelt; die Gegenseite sieht die Ansage nicht.</span></div>';
 const st=(b.wuerfler||[]).map(x=>{const y=V1115.sp[x]&&V1115.sp[x].b&&V1115.sp[x].b[b.id];return esc(sbSpName(x))+' '+(y&&y.w?Math.min(y.w.length,b.verteil[x]||0):0)+'/'+(b.verteil[x]||0)}).join(' · ');
 h+='<div class="sb-row">Würfel: '+st+'</div>';
 if(meinN){if(my&&my.w&&my.w.length)h+='<div class="sb-row">Deine Würfel: <b>'+my.w.map(w=>w.v).join(', ')+'</b> ('+(my.w[0].q==='tisch'?'am Tisch':'App')+')</div>';
  else if(aw==null)h+='<div class="sb-row">Deine '+meinN+' W20 kannst du würfeln, sobald die Ansage feststeht.</div>';
  else h+='<div class="sb-row">Deine '+meinN+' W20: <button data-sbp="app" data-id="'+b.id+'">In der App würfeln</button> oder am Tisch gewürfelt eintragen <input type="text" id="sbTw_'+b.id+'" placeholder="'+meinN+' Werte mit Komma" style="min-width:200px"> <button data-sbp="tisch" data-id="'+b.id+'">Eintragen</button></div>'}
 return h+'</div>'}
function sbRender(){const el=$('tablesBody');if(!el||typeof V1M==='undefined'||V1M.top!=='schlachten')return;const D=sbD();
 if(!D||!D.r){el.innerHTML=sbTop()+'<p>Keine Schlachtdaten vorhanden.</p>';return}
 const sl=sbSl(),m=sbMode(),a=document.activeElement;if(a&&el.contains(a)&&(a.tagName==='INPUT'||a.tagName==='TEXTAREA'||a.tagName==='SELECT')&&V1115.pend){return}
 let h=sbTop();if(V1115.err)h+='<p class="sb-err">'+esc(V1115.err)+'</p>';
 if(V1115.sub==='auto'){
  if(sl){h+='<p class="v911-note">Autoschlachten entscheiden Schlachten mit Beteiligung des Widerstands, während die Spielergruppe anderswo ist. Alle Spieler sehen sie; Werte der Gegenseite nur, wenn freigegeben. Regeln: Compendium › Kriegsführung › Fernschlacht.'+(m==='sl'?'':' Ohne SL-Schlüssel nur lokal (alle Würfel durch die SL).')+'</p>'+sbNeuForm();
   const L=sbListe().filter(b=>b.status==='offen'||b.status==='aufgeloest');h+=L.length?L.map(b=>b.status==='offen'?sbSlKarte(b):'<div class="sb-card">'+sbProtokoll(b,true)+sbBuchHtml(b)+'</div>').join(''):'<p class="sum-note">Keine offene Autoschlacht.</p>'}
  else{if(!sbOnline()){h+='<p class="v911-note">Autoschlachten erscheinen im Web-Atlas nach der Anmeldung.</p>'}
   else{const L=sbListe().filter(b=>b.status==='offen');h+='<p class="v911-note">Autoschlachten des Widerstands, während ihr anderswo seid. Ein Spieler legt verdeckt fest, bis zu welcher Runde gekämpft wird; danach würfelt jeder seine W20 – in der App oder am Tisch. Regeln: Compendium › Kriegsführung › Fernschlacht.</p>'+(L.length?L.map(sbSpKarte).join(''):'<p class="sum-note">Zurzeit keine laufende Autoschlacht.</p>')}}}
 else{const L=sbListe().filter(b=>b.erg&&(b.status==='aufgeloest'||b.status==='gebucht'));h+=L.length?L.map(b=>'<details class="sb-card"'+(V1115.last===b.id?' open':'')+'><summary>'+esc(b.name)+' · '+esc(b.erg.endeT)+' · '+esc(b.erg.d||'')+'</summary>'+sbProtokoll(b,sl)+'</details>').join(''):'<p class="sum-note">Noch keine Protokolle.</p>'}
 el.innerHTML=h}
async function sbTick(){if(typeof V1M==='undefined'||V1M.top!=='schlachten'||!document.body.classList.contains('tables-mode'))return;const m=sbMode();
 try{if(m==='sl'){const D=sbD(),offen=(D.k||[]).filter(b=>b.status==='offen');if(offen.length){await sbSpLaden([...new Set(offen.flatMap(b=>b.wuerfler))]);let neu=false;for(const b of offen)if(sbKomplett(b)){sbAuswerten(b);V1115.last=b.id;neu=true}if(neu){status('Autoschlacht ausgewertet – Arbeitsstand speichern.');await sbTischSchreiben()}}}
  else if(m==='spieler'){await sbTischLaden(true);const L=(V1115.tisch&&V1115.tisch.b||[]).filter(b=>b.status==='offen');if(L.length)await sbSpLaden([...new Set(L.flatMap(b=>(b.wuerfler||[]).concat(b.ansager?[b.ansager]:[])))])}}
 catch(e){V1115.err=String(e.message||e)}sbRender()}
function sbTimer(on){clearInterval(V1115.timer);V1115.timer=null;if(on&&sbOnline())V1115.timer=setInterval(sbTick,15000)}
async function sbOpen(){V1M.top='schlachten';v911Show();if(sbSl())sbRueckkehr();sbRender();sbTimer(true);if(sbOnline()){if(!sbSl())await sbTischLaden(true);await sbTick()}}
async function sbSlAktion(a,id,el){const D=sbD(),b=(D.k||[]).find(x=>x.id===id);if(!b)return;
 if(a==='ansW'){b.ansageWsl=el.value===''?null:el.value;v7Dirty++;await sbTischSchreiben()}
 else if(a==='ansG'){b.ansageG=el.value===''?null:el.value;v7Dirty++}
 else if(a==='wG'||a==='wW'){const n=a==='wG'?b.n.G:b.n.W,v=sbParse(el.value,n);if(!v){status('Genau '+n+' Werte von 1 bis 20 eintragen.',true);return}const L=v.map(x=>({v:x,q:'tisch'}));if(a==='wG')b.wG=L;else b.wWsl=L;v7Dirty++}
 else if(a==='wGapp'||a==='wWapp'){const n=a==='wGapp'?b.n.G:b.n.W,L=Array.from({length:n},()=>({v:swRnd(20),q:'app'}));if(a==='wGapp')b.wG=L;else b.wWsl=L;v7Dirty++}
 else if(a==='ausw'){if(!sbKomplett(b)){status('Ansagen oder Würfel fehlen noch.',true);return}sbAuswerten(b);V1115.last=b.id;await sbTischSchreiben()}
 else if(a==='abbr'){b.status='abgebrochen';v7Dirty++;await sbTischSchreiben()}
 else if(a==='jpt'){(V1115.buch[id]=V1115.buch[id]||{}).jpt=el.value;return}
 else if(a==='buch'){sbBuchen(b);V1115.last=b.id;await sbTischSchreiben()}
 if(sbKomplett(b)&&b.status==='offen'){sbAuswerten(b);V1115.last=b.id;await sbTischSchreiben()}
 sbRender()}
async function sbSpAktion(a,id){const b=((V1115.tisch&&V1115.tisch.b)||[]).find(x=>x.id===id),ich=v1095Ich();if(!b||b.status!=='offen')return;
 try{if(a==='ans'){const el=$('sbAns_'+id);if(!el)return;const v=el.value;await sbIchSchreiben(o=>{const x=o.b[id]=o.b[id]||{};if(x.ansage==null)x.ansage=v});status('Ansage festgelegt.')}
  else{const n=(b.verteil||{})[ich]||0;if(!n)return;let L;if(a==='app')L=Array.from({length:n},()=>({v:swRnd(20),q:'app',t:Date.now()}));else{const v=sbParse(($('sbTw_'+id)||{}).value,n);if(!v){status('Genau '+n+' Werte von 1 bis 20 eintragen.',true);return}L=v.map(x=>({v:x,q:'tisch',t:Date.now()}))}
   await sbIchSchreiben(o=>{const x=o.b[id]=o.b[id]||{};if(!x.w||!x.w.length)x.w=L});status('Würfel eingetragen: '+L.map(x=>x.v).join(', '))}}
 catch(e){status('Speichern nicht möglich: '+(e.message||e),true)}sbRender()}
/* ---------------- Spielerbögen › Heere: Art-Fähigkeit wählen */
function sbGesperrt(key){const L=sbSl()?(sbD().k||[]).filter(b=>b.status==='offen').map(b=>[...b.seiten.W,...b.seiten.G].map(x=>x.key)).flat():((V1115.tisch&&V1115.tisch.b)||[]).filter(b=>b.status==='offen').map(b=>b.W.f.map(x=>x.key||'')).flat();return L.includes(key)}
function sbHeerBlock(hh){const a=hh&&hh.army;if(!a||!sbD())return '';const o=sbFind('army:'+a.id).o||a,C=sbCalc('army',o);if(!C||!C.E.length)return '';const key='army:'+a.id,sp=sbMode()==='spieler',lock=sbGesperrt(key);
 let h='<div class="sb-box"><div class="v7sub">Schlachtwerte · '+fmt(C.heads)+' Köpfe in '+C.E.length+' Einheiten</div>'+sbKompakt(sbGrpC(C.E))+sbUniHtml(C.u);
 if(sp){h+='<div class="v7sub">Art-Fähigkeit je Truppenart'+(lock?' · gesperrt (laufende Autoschlacht)':' · frei wählbar außerhalb der Schlacht')+'</div>'+sbGrp(C.E).map(g=>{const A=sbR().arten[g.ai];return '<div class="sb-row">'+esc(A.n)+': <select data-sbw="'+esc(key)+'" data-ai="'+g.ai+'"'+(lock?' disabled':'')+'>'+A.f.map((q,j)=>'<option value="'+j+'"'+(j===g.f[0]?' selected':'')+' title="'+esc(q[2])+'">'+esc(q[0])+' ('+(q[1]==='A'?'aktiv':'passiv')+')</option>').join('')+'</select> <small class="sum-note">'+esc(A.f[g.f[0]][2])+'</small></div>'}).join('')}
 return h+'</div>'}
async function sbWahlSetzen(key,ai,fi){const ich=v1095Ich();if(!ich)return;try{const r=await v1097Mod(swOwnRepo(),'boegen/schlacht.json',sbTok(),o=>{o=o&&o.wahl?o:{v:1,wahl:{}};(o.wahl[key]=o.wahl[key]||{})[String(ai)]=[fi];o.t=Date.now();return o},'Art-Fähigkeit · '+v1095Wer());
 V1115.wahl=(r.obj&&r.obj.wahl)||V1115.wahl;status('Art-Fähigkeit gespeichert.')}catch(e){status('Speichern nicht möglich: '+(e.message||e),true)}try{v911Render()}catch(e){}}
if(typeof v1097HeerCard==='function'){const _c=v1097HeerCard;v1097HeerCard=function(h){let x=_c.apply(this,arguments);try{x+=sbHeerBlock(h)}catch(e){console.warn('Schlachtwerte Bogen',e)}return x}}
/* ---------------- Oberreiter, Ereignisse, Stil */
{const _r=v911Render;v911Render=function(){const el=$('tablesBody');if(el&&typeof V1M!=='undefined'&&V1M.top==='schlachten'){sbRender();return}return _r.apply(this,arguments)}}
{const _s=v911Show;v911Show=function(){_s.apply(this,arguments);const on=V1M.top==='schlachten';if($('tabSchlachten'))$('tabSchlachten').setAttribute('aria-selected',String(on));const h=document.querySelector('#tablesView h2');if(h&&on)h.textContent='Schlachten';sbTimer(on)}}
{const _h=v911Hide;v911Hide=function(){_h.apply(this,arguments);if($('tabSchlachten'))$('tabSchlachten').setAttribute('aria-selected','false');sbTimer(false)}}
function sbInit(){if(!atlas.schlacht||$('tabSchlachten'))return;const t=$('tabSheets')||$('tabTables');if(!t)return;const b=document.createElement('button');b.setAttribute('role','tab');b.id='tabSchlachten';b.setAttribute('aria-selected','false');
 b.title='Schlachten: Autoschlacht und Protokolle';b.textContent='Schlachten';t.after(b);b.onclick=()=>{sbOpen()};
 const css=document.createElement('style');css.textContent='.sb-box{margin-top:8px}.sb-wrap{overflow-x:auto}.sb-t{font-size:12px}.sb-t td,.sb-t th{padding:3px 6px;white-space:nowrap}.sb-t td:last-child{white-space:normal}.sb-A{color:#7a3a8a;font-weight:600}.sb-P{color:#2f6b3a;font-weight:600}.sb-uni{margin:6px 0;font-size:12.5px}.sb-k{margin:5px 0;padding:4px 0;border-top:1px solid rgba(120,100,60,.25);font-size:12.5px}.sb-kw{font-size:12px;color:#4a3f2e}.sb-sl{margin:6px 0;font-size:12px;color:#6b4a12}.sb-ed{border:1px solid #b9a77f;border-radius:6px;padding:6px 8px;margin:6px 0}.sb-row{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:4px 0}.sb-row input[type=number]{width:70px}.sb-card{border:1px solid #b9a77f;border-radius:8px;padding:8px 10px;margin:10px 0;background:rgba(80,60,20,.06)}.sb-card>summary{cursor:pointer}.sb-kopf{font-size:14px;margin-bottom:6px}.sb-sides{display:grid;grid-template-columns:1fr 1fr;gap:10px}@media(max-width:900px){.sb-sides{grid-template-columns:1fr}}.sb-f{margin:4px 0 8px}.sb-erg{font-weight:600;margin:6px 0}.sb-wl{font-size:12.5px;margin:3px 0}.sb-w{margin-right:10px}.sb-err{color:#8a2d23;font-weight:600}.sb-neu{border:1px solid #b9a77f;border-radius:8px;padding:6px 10px;margin:8px 0}.sb-neu summary{cursor:pointer;font-weight:600}.sb-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:6px 12px;margin:6px 0}.sb-grid label{display:flex;flex-direction:column;gap:2px;font-size:12.5px}#tablesView .sb-neu input,#tablesView .sb-card input,#tablesView .sb-neu select,#tablesView .sb-card select,.sb-ed input,.sb-ed select,.sb-ed textarea,.sb-box select{background:#fffdf6;color:#2b2418;border:1px solid #b9a77f;border-radius:4px;padding:3px 6px;font:inherit;font-size:12.5px}#tablesView .sb-neu button,#tablesView .sb-card button,.sb-ed button,.sb-sl button{background:#3a2a1a;color:#f6e7c4;border:1px solid #6b5a3c;border-radius:5px;padding:4px 10px;font-size:12.5px;cursor:pointer}#tablesView .sb-card button:disabled{opacity:.45;cursor:default}';document.head.appendChild(css);
 const root=$('tablesView');if(!root)return;
 root.addEventListener('click',e=>{if(typeof V1M==='undefined'||V1M.top!=='schlachten')return;const x=e.target.closest&&e.target.closest('[data-sbt],[data-sbn],[data-sbs],[data-sbp]');if(!x)return;const d=x.dataset;
  if(d.sbt){e.preventDefault();V1115.sub=d.sbt;sbRender();return}
  if(d.sbp&&x.tagName==='BUTTON'){e.preventDefault();sbSpAktion(d.sbp,d.id);return}
  if(d.sbs&&x.tagName==='BUTTON'){e.preventDefault();sbSlAktion(d.sbs,d.id,x);return}
  if(d.sbn&&x.tagName==='BUTTON'){e.preventDefault();const N=V1115.neu;if(!N)return;
   if(d.sbn==='add'){const inp=root.querySelector('[data-sbn="such"][data-s="'+d.s+'"]'),k=sbKandFind(inp&&inp.value);if(!k){status('Streitkraft aus der Liste wählen.',true);return}const F=sbFind(k);N[d.s].push({key:k,K:sbHeads(F.kind,F.o)});if(d.s==='W')N.wuerfler=null;sbRender();return}
   if(d.sbn==='weg'){N[d.s].splice(+d.i,1);if(d.s==='W')N.wuerfler=null;sbRender();return}
   if(d.sbn==='start'){sbStart();return}}});
 root.addEventListener('change',e=>{if(typeof V1M==='undefined'||V1M.top!=='schlachten')return;const x=e.target,d=x.dataset||{};
  if(d.sbn&&V1115.neu){const N=V1115.neu;if(['name','ort','lage','vert','bef'].includes(d.sbn))N[d.sbn]=x.value;else if(d.sbn==='fak')N['f'+d.s]=+x.value;else if(d.sbn==='K')N[d.s][+d.i].K=Math.max(0,Math.round(+x.value||0));
   else if(d.sbn==='wf'){const s=new Set(N.wuerfler||[]);x.checked?s.add(x.value):s.delete(x.value);N.wuerfler=[...s]}else if(d.sbn==='ans')N.ansager=x.value;
   if(['wf','lage','vert','bef'].includes(d.sbn))sbRender();return}
  if(d.sbs&&(x.tagName==='SELECT'||x.tagName==='INPUT')){sbSlAktion(d.sbs,d.id,x);return}
  if(d.sbw){sbWahlSetzen(d.sbw,+d.ai,+x.value)}});
 root.addEventListener('focusin',()=>{V1115.pend=true});root.addEventListener('focusout',()=>{V1115.pend=false});
 if(typeof V10ICO!=='undefined'&&!V10ICO['Kriegsführung'])V10ICO['Kriegsführung']='<path d="M5 4l9 9M4 5l1-1M14 13l-2 2 3 3 2-2zM19 4l-9 9M20 5l-1-1M10 13l2 2-3 3-2-2z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>';
 if(sbSl())setTimeout(()=>{try{sbRueckkehr()}catch(e){}},4000);
 if(sbMode()==='spieler'){sbWahlLaden().then(()=>{try{if(V1M.top==='boegen')v911Render()}catch(e){}});sbTischLaden(true)}}
setTimeout(sbInit,1500);
