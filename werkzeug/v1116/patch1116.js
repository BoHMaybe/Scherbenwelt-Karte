
/* ================================================================ V11.16 · Ausrüstung und Unterstützung (Heere, ohne Legionen)
   Slots je Truppenart aus den Qualitätswerten; Ausrüstung, designierte Unterstützungstruppen und Truppenarten des eigenen Heeres als Unterstützung.
   Regeln, Listen und Werte stehen in den Daten (atlas.schlacht.r: aus, unt, artunt, slots, ausEp); Belegung je Heer in atlas.schlacht.h[…].x.
   SL belegt im Heerfenster; Spieler beantragen im Spielerbogen (Antrag, wirksam nach Genehmigung). */
const V1116={ctx:null,maps:null};
function sxMaps(){const R=sbR();if(!R||!R.aus)return null;if(V1116.maps&&V1116.maps.R===R)return V1116.maps;const m={R,A:{},U:{},AU:{}};for(const x of R.aus)m.A[x.k]=x;for(const x of R.unt)m.U[x.k]=x;for(const x of R.artunt)m.AU[x.ai]=x;V1116.maps=m;return m}
function sxSlots(v){const R=sbR();if(!v||!R||!R.slots)return [0,0];const s=i=>{const m=((+v[i[0]]||0)+(+v[i[1]]||0))/2;for(const [g,n] of R.slots.gr)if(m<g)return n;return R.slots.max};return [s(R.slots.aus),s(R.slots.unt)]}
function sxListe(xe){const M=sxMaps();if(!M||!xe)return [];const L=(xe.aus||[]).map(k=>M.A[k]).filter(Boolean);for(const k of xe.unt||[]){if(String(k).startsWith('art:')){const b=+String(k).slice(4);if(M.AU[b])L.push(M.AU[b])}else if(M.U[k])L.push(M.U[k])}return L}
function sxMods(ai,xe){const R=sbR(),d={};let pts=0;for(const it of sxListe(xe)){for(const [k,v] of Object.entries(it.d||{}))d[k]=(d[k]||0)+v;pts+=(it.x?R.ausEp.s:0)-(it.neg?R.ausEp.n:0)}return [d,pts]}
function sxWerte(pi,ai,vals,extra){const R=sbR(),p=R.profile[pi],a=R.arten[ai],d=a.d;
 const W={W20:p[1]+d[0],T:p[2]+d[1],Neg:p[3]+d[2],Krit:p[4]+d[3],Aufr:p[5]+d[4],Zaeh:p[6]+d[5],Verl:p[7]+d[6],RW:a.rw,Bew:a.bew,Bind:a.bind};
 if(vals)R.wmap.forEach(([k,r,voll],i)=>{const s=sbStufe(vals[i]),dd=voll?s:(s===2?1:s===-2?-1:0);W[k]+=r*dd});
 for(const [k,v] of Object.entries(extra||{}))W[k]+=v;
 W.W20=Math.max(1,W.W20);W.T=Math.max(2,Math.min(20,W.T));W.Krit=Math.max(0,W.Krit);W.Aufr=Math.max(1,Math.min(12,W.Aufr));W.Zaeh=Math.max(2,Math.min(20,W.Zaeh));
 W.Verl=Math.max(1,W.Verl);W.Bew=Math.max(1,W.Bew);W.Bind=Math.max(0,W.Bind);return W}
{const _i=sbIn;sbIn=function(kind,o){const I=_i.apply(this,arguments);if(!I)return I;const D=sbD();
 if(atlas.player){const p=(D.pk||{})[I.key];I.x=(p&&p.x)||null}else I.x=kind==='army'?(((D.h||{})[I.key]||{}).x||null):null;return I}}
sbRechne=function(I,K){const R=sbR(),ek=R.ek||100,heads=K!=null?Math.max(0,Math.floor(+K||0)):I.K;
 const E=sbEinh(heads,I.a).map(([ai,k])=>{const [dx,pts]=sxMods(ai,(I.x||{})[String(ai)]),W=sxWerte(I.pi,ai,I.v,dx),f=I.f[ai]||I.f[String(ai)]||[0];return {ai,k,W,f,e:sbEp(W,1,I.u?1:0)+pts}});
 const kw=E.reduce((s,x)=>s+x.e*x.k/ek,0),sk=E.reduce((s,x)=>s+x.k,0),bew=sk?E.reduce((s,x)=>s+x.W.Bew*x.k,0)/sk:0;
 return Object.assign({},I,{heads,E,kw,bew,arten:[...new Set(E.map(x=>x.ai))]})};
{const _c=sbCalc;sbCalc=function(){const C=_c.apply(this,arguments);V1116.ctx=C;return C}}
/* ---------------- Anzeige je Truppenart */
function sxErf(v,vor){if(!vor)return true;const R=sbR(),i=R.werte.indexOf(vor[0]);return !!v&&i>=0&&(+v[i]||0)>=vor[1]}
function sxName(k,arten){const M=sxMaps();if(String(k).startsWith('art:')){const b=+String(k).slice(4),x=M.AU[b];return x?x.n+' ('+sbArtName(b)+')':k}return (M.A[k]||M.U[k]||{n:k}).n}
function sxTip(it){return [it.d&&Object.keys(it.d).length?Object.entries(it.d).map(([k,v])=>({W20:'W20 Max',T:'Trefferwert',Neg:'Negierung',Krit:'Krit Max',Aufr:'Aufreibung',Zaeh:'Zähigkeit',Verl:'Verluste Max',RW:'Reichweite',Bew:'Bewegung',Bind:'Bindung'}[k]+' '+(v>0?'+':'−')+Math.abs(v))).join(', '):'',it.x||'',it.neg?'Nachteil: '+it.neg:''].filter(Boolean).join(' · ')}
function sxZeile(ai,I){const M=sxMaps();if(!M||!I||I.kind==='legion')return '';const xe=(I.x||{})[String(ai)]||{},[na,nu]=sxSlots(I.v),A=(xe.aus||[]),U=(xe.unt||[]);if(!na&&!nu&&!A.length&&!U.length)return '<div class="sb-kw">Ausrüstung 0 · Unterstützung 0 Slots</div>';
 const it=k=>{const x=String(k).startsWith('art:')?M.AU[+String(k).slice(4)]:(M.A[k]||M.U[k]);return '<span title="'+esc(x?sxTip(x):'')+'">'+esc(sxName(k))+'</span>'};
 const ueb=(n,m)=>n>m?' <b class="sx-over">über den Slots</b>':'';
 return '<div class="sb-kw">Ausrüstung ('+A.length+'/'+na+'): '+(A.map(it).join(', ')||'–')+ueb(A.length,na)+'</div><div class="sb-kw">Unterstützung ('+U.length+'/'+nu+'): '+(U.map(it).join(', ')||'–')+ueb(U.length,nu)+'</div>'}
{const _k=sbKompakt;sbKompakt=function(G){let h=_k.apply(this,arguments);const I=V1116.ctx;if(!I||I.kind==='legion'||!sxMaps())return h;
 const parts=h.split('<div class="sb-k">');return parts[0]+parts.slice(1).map((p,i)=>{const ai=G[i]&&G[i][0];const j=p.lastIndexOf('</div>');return '<div class="sb-k">'+p.slice(0,j)+sxZeile(ai,I)+p.slice(j)}).join('')}}
{const _c=sbCalc;sbCalc=function(kind){const C=_c.apply(this,arguments);if(C)C.kind=kind;return C}}
/* ---------------- Auswahl (SL-Bearbeitung und Antrag) */
function sxOptAus(ai,v,sel,nr){const M=sxMaps(),L=M.R.aus.filter(x=>x.g.includes(ai));let kat='',h='<option value="">–</option>';
 for(const x of L){if(x.kat!==kat){if(kat)h+='</optgroup>';kat=x.kat;h+='<optgroup label="'+esc(kat)+'">'}h+='<option value="'+esc(x.k)+'"'+(x.k===sel?' selected':'')+'>'+esc(x.n+' · '+M.R.aStufen[x.st]+(sxErf(v,x.vor)?'':' · Voraussetzung '+x.vor[0]+' ≥ '+x.vor[1]+' fehlt'))+'</option>'}return h+(kat?'</optgroup>':'')}
function sxOptUnt(ai,arten,v,sel){const M=sxMaps();let h='<option value="">–</option><optgroup label="Truppenart des Heeres">';
 for(const b of arten){if(b===ai)continue;const x=M.AU[b];if(x)h+='<option value="art:'+b+'"'+(('art:'+b)===sel?' selected':'')+'>'+esc(x.n+' ('+sbArtName(b)+')')+'</option>'}h+='</optgroup>';let bb='';
 for(const x of M.R.unt.filter(y=>y.g.includes(ai))){if(x.b!==bb){h+=(bb?'</optgroup>':'')+'<optgroup label="'+esc(x.b)+'">';bb=x.b}h+='<option value="'+esc(x.k)+'"'+(x.k===sel?' selected':'')+'>'+esc(x.n+' · '+x.ant+' %'+(sxErf(v,x.vor)?'':' · Voraussetzung '+x.vor[0]+' ≥ '+x.vor[1]+' fehlt'))+'</option>'}return h+(bb?'</optgroup>':'')}
function sxForm(I,pre){/* Auswahlfelder je Truppenart; pre: Präfix der data-Attribute */const M=sxMaps();if(!M||!I)return '';const [na,nu]=sxSlots(I.v),arten=I.a.map(x=>x[0]);
 let h='<div class="v7sub">Ausrüstung und Unterstützung · Slots je Truppenart: Ausrüstung '+na+', Unterstützung '+nu+'</div>';
 for(const [ai] of I.a){const xe=(I.x||{})[String(ai)]||{},A=xe.aus||[],U=xe.unt||[],nA=Math.max(na,A.length),nU=Math.max(nu,U.length);
  h+='<div class="sx-ai"><b>'+esc(sbArtName(ai))+'</b>';for(let i=0;i<nA;i++)h+='<div class="sb-row">Ausrüstung '+(i+1)+(i>=na?' (über den Slots)':'')+' <select data-'+pre+'="aus" data-ai="'+ai+'" data-i="'+i+'">'+sxOptAus(ai,I.v,A[i])+'</select></div>';
  for(let i=0;i<nU;i++)h+='<div class="sb-row">Unterstützung '+(i+1)+(i>=nu?' (über den Slots)':'')+' <select data-'+pre+'="unt" data-ai="'+ai+'" data-i="'+i+'">'+sxOptUnt(ai,arten,I.v,U[i])+'</select></div>';
  if(!nA&&!nU)h+=' <small class="sum-note">keine Slots</small>';h+='</div>'}
 return h+'<div class="sb-row sx-kosten" data-sxk="'+pre+'"></div>'}
function sxLesen(box,pre,arten){/* {ai:{aus,unt}} aus den Auswahlfeldern; Prüfung */const out={},M=sxMaps();let fehler='';const beg={};
 for(const el of box.querySelectorAll('[data-'+pre+']')){const ai=String(el.dataset.ai),k=el.value;if(!k)continue;const o=out[ai]=out[ai]||{aus:[],unt:[]};o[el.dataset[pre]].push(k)}
 for(const [ai,o] of Object.entries(out)){const kat=new Set();for(const k of o.aus){const x=M.A[k];if(x&&kat.has(x.kat))fehler=sbArtName(+ai)+': höchstens ein Stück je Kategorie ('+x.kat+').';if(x)kat.add(x.kat)}
  if(new Set(o.aus).size!==o.aus.length||new Set(o.unt).size!==o.unt.length)fehler=sbArtName(+ai)+': doppelte Auswahl.';
  for(const k of o.unt)if(k.startsWith('art:')){const b=+k.slice(4);if(!arten.includes(b))fehler=sbArtName(b)+' gehört nicht zu diesem Heer.';beg[b]=(beg[b]||0)+1;if(beg[b]>(sbR().untAnteil.max||2))fehler=sbArtName(b)+' kann höchstens '+(sbR().untAnteil.max||2)+' andere Truppenarten begleiten.'}}
 for(const ai of Object.keys(out))if(!arten.includes(+ai))delete out[ai];return {x:out,fehler}}
function sxNeu(alt,neu){const o={};for(const [ai,v] of Object.entries(neu||{})){const a=(alt||{})[ai]||{};o[ai]={aus:(v.aus||[]).filter(k=>!(a.aus||[]).includes(k)),unt:(v.unt||[]).filter(k=>!(a.unt||[]).includes(k))}}return o}
function sxKosten(I,x){const M=sxMaps();if(!I||!M)return 0;let g=0;const E=sbEinh(I.K,I.a),K={};for(const [ai,k] of E)K[ai]=(K[ai]||0)+k;
 for(const [ai,o] of Object.entries(x||{})){for(const k of o.aus||[]){const it=M.A[k];if(it)g+=it.c*(K[ai]||0)/100}for(const k of o.unt||[]){const it=M.U[k];if(it)g+=it.c}}return Math.round(g)}
/* SL: Heerfenster-Bearbeitung um Ausrüstung und Unterstützung ergänzen */
{const _e=sbEditHtml;sbEditHtml=function(key,kind,o){let h=_e.apply(this,arguments);if(kind!=='army'||!sxMaps())return h;const I=sbIn(kind,o);if(!I)return h;
 const k=h.lastIndexOf('<div class="sb-row"><button data-sb="save"');return h.slice(0,k)+'<div class="sx-box">'+sxForm(I,'sxe')+'</div>'+h.slice(k)}}
{const _s=sbEditSave;sbEditSave=function(key){const box=document.querySelector('.sb-ed[data-key="'+CSS.escape(key)+'"]'),D=sbD(),alt=D.h[key];let X=null;
 if(box&&key.startsWith('army:')&&sxMaps()&&box.querySelector('[data-sxe]')){const arten=[...box.querySelectorAll('[data-sbe="art"]')].map(s=>+s.value).filter(x=>x>=0);const r=sxLesen(box,'sxe',arten);if(r.fehler){status(r.fehler,true);return}X=r.x}
 _s.apply(this,arguments);if(X&&D.h[key]&&D.h[key]!==alt){D.h[key].x=X;try{v99Reshow()}catch(e){}}}}
/* Spieler: Antrag im Spielerbogen */
if(typeof v1097AntragForm==='function'){
 const _f=v1097AntragForm;v1097AntragForm=function(h){let x=_f.apply(this,arguments);try{const F=sbFind('army:'+h.army.id),I=sbIn('army',F.o||h.army);if(I&&sxMaps()){const k=x.indexOf('<div class="v1097sub">Verlegen</div>');
   const blk='<div class="v1097sub">Ausrüstung und Unterstützung</div><p class="v911-note">Gewünschte Belegung je Truppenart. Fehlt eine Voraussetzung, entscheidet die Spielleitung bei der Genehmigung. Kosten werden nur angezeigt.</p>'+sxForm(I,'sxa');if(k>0)x=x.slice(0,k)+blk+x.slice(k)}}catch(e){console.warn('Ausrüstung Antrag',e)}return x};
 const _l=v1097AntragLesen;v1097AntragLesen=function(form,h){const r=_l.apply(this,arguments);try{if(form.querySelector('[data-sxa]')){const F=sbFind('army:'+h.army.id),I=sbIn('army',F.o||h.army),arten=I.a.map(x=>x[0]),q=sxLesen(form,'sxa',arten);
   if(q.fehler){r.n=0;r.text='';setTimeout(()=>status(q.fehler,true),0);return r}
   const norm=X=>JSON.stringify(arten.map(ai=>{const o=(X||{})[String(ai)]||{};return [(o.aus||[]).slice().sort(),(o.unt||[]).slice().sort()]}));
   if(norm(q.x)!==norm(I.x)){r.neu.sbx={key:I.key,x:q.x,kosten:sxKosten(I,sxNeu(I.x,q.x))};r.alt.sbx={x:I.x||{}};r.n++}}}catch(e){console.warn('Ausrüstung Antrag',e)}return r};
 const _z=v1097AntragZeile;v1097AntragZeile=function(x){if(!x||!x.neu||!x.neu.sbx)return _z.apply(this,arguments);const y=Object.assign({},x,{neu:Object.assign({},x.neu),alt:Object.assign({},x.alt||{})});delete y.neu.sbx;delete y.alt.sbx;
  const a=[...arguments];a[0]=y;let h=_z.apply(this,a);const S=x.neu.sbx,t=Object.entries(S.x||{}).map(([ai,o])=>'<tr><th>'+esc(sbArtName(+ai))+'</th><td colspan="3">Ausrüstung: '+esc((o.aus||[]).map(k=>sxName(k)).join(', ')||'–')+' · Unterstützung: '+esc((o.unt||[]).map(k=>sxName(k)).join(', ')||'–')+'</td></tr>').join('');
  const blk='<table class="v1097t"><tr><th colspan="4">Ausrüstung und Unterstützung'+(S.kosten?' · Kosten neu '+fmt(S.kosten)+' GP (nur Anzeige)':'')+'</th></tr>'+(t||'<tr><td colspan="4">alles entfernen</td></tr>')+'</table>';
  const m=h.search(/<div class="v1097slbox">|<div class="v1086bar"><button type="button" data-v1097a="zurueck"/);return m>0?h.slice(0,m)+blk+h.slice(m):h.replace(/<\/div>$/,blk+'</div>')};
 const _a=v1097Anwenden;v1097Anwenden=function(x){let n=_a.apply(this,arguments);try{const S=x&&x.neu&&x.neu.sbx,D=sbD();if(S&&D&&D.h&&D.h[S.key]){D.h[S.key].x=JSON.parse(JSON.stringify(S.x||{}));D.h[S.key].man=1;v7Dirty++;n++}}catch(e){console.warn('Ausrüstung Anwenden',e)}return n}}
/* Kostenanzeige in den Formularen */
document.addEventListener('change',e=>{const t=e.target;if(!t.dataset||!(t.dataset.sxa||t.dataset.sxe))return;const pre=t.dataset.sxa?'sxa':'sxe',root=t.closest('form,.sb-ed');if(!root)return;const out=root.querySelector('[data-sxk="'+pre+'"]');if(!out)return;
 let key=null;if(pre==='sxe')key=(root.dataset||{}).key;else{const f=root.dataset&&root.dataset.v1097form;key=f?'army:'+f:null}if(!key)return;const F=sbFind(key),I=sbIn('army',F.o);if(!I)return;
 const arten=I.a.map(x=>x[0]),q=sxLesen(root,pre,arten);out.innerHTML=q.fehler?'<span class="sb-err">'+esc(q.fehler)+'</span>':'Kosten neu hinzukommender Stücke und Unterstützung (nur Anzeige): <b>'+fmt(sxKosten(I,sxNeu(I.x,q.x)))+' GP</b>'});
/* Spielerdatei: Belegung eigener und freigegebener Heere */
{const _p=sbPlayer;sbPlayer=function(r,input){_p.apply(this,arguments);const D=(input||atlas).schlacht;if(!r.schlacht||!D)return;for(const k of Object.keys(r.schlacht.pk||{}))r.schlacht.pk[k].x=((D.h||{})[k]||{}).x||null}}
{const css=document.createElement('style');css.textContent='.sx-over{color:#8a2d23}.sx-ai{border-top:1px solid rgba(120,100,60,.25);padding:4px 0;margin:4px 0}.sx-ai select{max-width:100%}.sx-kosten{font-size:12.5px}';document.head.appendChild(css)}
