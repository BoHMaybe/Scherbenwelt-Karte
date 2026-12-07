
/* ================================================================ V11.18 · Sichtweite als Wert, Wertekorrektur der SL je Truppenart
   Sicht geht als Wert in die Berechnung ein (Basis atlas.schlacht.r.sicht, Änderungen durch Ausrüstung, Unterstützung und Korrektur).
   Die SL kann im Heerfenster jeden Wert je Truppenart um einen festen Betrag ändern (atlas.schlacht.h[…].kor = {ai:{Wert:Betrag}}). */
const V1118={si:null,K:[['FreiX','W20 frei'],['W20','W20 Max'],['T','Trefferwert'],['Neg','Negierung'],['Krit','Krit Max'],['Aufr','Aufreibung'],['Zaeh','Zähigkeit'],['Verl','Verluste Max'],['RW','Reichweite'],['Bew','Bewegung'],['Bind','Bindung'],['Sicht','Sicht']]};
s7Werte=function(pi,ai,vals,extra){const R=sbR(),p=R.profile[pi],a=R.arten[ai],d=a.d;
 const W={W20:p[1]+d[0],T:p[2]+d[1],Neg:p[3]+d[2],Krit:p[4]+d[3],Aufr:p[5]+d[4],Zaeh:p[6]+d[5],Verl:p[7]+d[6],RW:a.rw,Bew:a.bew,Bind:a.bind,Sicht:R.sicht?R.sicht[ai]:1};
 if(vals)R.wmap.forEach(([k,r,voll],i)=>{const s=sbStufe(vals[i]),dd=voll?s:(s===2?1:s===-2?-1:0);W[k]+=r*dd});
 for(const [k,v] of Object.entries(extra||{}))W[k]=(W[k]||0)+v;
 W.Frei=(R.frei?R.frei[pi]:1)+(W.FreiX||0);delete W.FreiX;
 W.W20=Math.max(1,W.W20);W.Frei=Math.min(W.Frei,W.W20);W.T=Math.max(2,Math.min(20,W.T));W.Krit=Math.max(0,W.Krit);W.Aufr=Math.max(1,Math.min(pi>=10?2:12,W.Aufr));W.Zaeh=Math.max(2,Math.min(20,W.Zaeh));
 W.Verl=Math.max(1,W.Verl);W.Bew=Math.max(1,W.Bew);W.Bind=Math.max(0,W.Bind);W.Sicht=Math.max(1,W.Sicht);return W};
sxWerte=s7Werte;
function s8Kor(I,ai){return ((I&&I.kor)||{})[String(ai)]||null}
{const _i=sbIn;sbIn=function(kind,o){const I=_i.apply(this,arguments);if(!I)return I;const D=sbD();
 I.kor=atlas.player?((((D.pk||{})[I.key])||{}).kor||null):((((D.h||{})[I.key])||{}).kor||null);return I}}
sbRechne=function(I,K){const R=sbR(),ek=R.ek||100,heads=K!=null?Math.max(0,Math.floor(+K||0)):I.K;
 const E=sbEinh(heads,I.a).map(([ai,k])=>{const [dx,pts]=sxMods(ai,(I.x||{})[String(ai)]);for(const [kk,v] of Object.entries(s8Kor(I,ai)||{}))dx[kk]=(dx[kk]||0)+v;
  const W=s7Werte(I.pi,ai,I.v,dx),f=I.f[ai]||I.f[String(ai)]||[0];return {ai,k,W,f,e:sbEp(W,1,I.u?1:0)+pts}});
 const kw=E.reduce((s,x)=>s+x.e*x.k/ek,0),sk=E.reduce((s,x)=>s+x.k,0),bew=sk?E.reduce((s,x)=>s+x.W.Bew*x.k,0)/sk:0;
 return Object.assign({},I,{heads,E,kw,bew,arten:[...new Set(E.map(x=>x.ai))]})};
/* Anzeige: Sicht aus den berechneten Werten */
sbGrpC=function(E){return sbGrp(E).map(g=>[g.ai,g.n,g.k,g.W.W20,g.W.T,g.W.Neg,g.W.Krit,g.W.Aufr,g.W.Zaeh,g.W.Verl,g.W.RW,g.W.Bew,g.W.Bind,g.f[0],g.W.Frei,g.W.Sicht])};
{const _s=s7Sicht;s7Sicht=function(ai){if(V1118.si&&V1118.si.has(ai)&&V1118.si.get(ai)!=null)return V1118.si.get(ai);return _s(ai)}}
{const _t=sbTab;sbTab=function(G){V1118.si=new Map((G||[]).map(g=>[g[0],g[15]]));try{return _t.apply(this,arguments)}finally{V1118.si=null}}}
{const _k=sbKompakt;sbKompakt=function(G){V1118.si=new Map((G||[]).map(g=>[g[0],g[15]]));try{return _k.apply(this,arguments)}finally{V1118.si=null}}}
{const _k=sbKompakt;sbKompakt=function(G){let h=_k.apply(this,arguments);const I=V1116.ctx;if(!I||atlas.player||!sbSl()||!I.kor)return h;
 const parts=h.split('<div class="sb-k">');return parts[0]+parts.slice(1).map((p,i)=>{const ai=G[i]&&G[i][0],k=s8Kor(I,ai);if(!k||!Object.keys(k).length)return '<div class="sb-k">'+p;const j=p.lastIndexOf('</div>');
  return '<div class="sb-k">'+p.slice(0,j)+'<div class="sb-kw s8-sl">SL-Korrektur: '+esc(s8KorText(k))+'</div>'+p.slice(j)}).join('')}}
function s8KorText(k){const N=Object.fromEntries(V1118.K);return Object.entries(k||{}).map(([kk,v])=>(N[kk]||kk)+' '+(v>0?'+':'−')+Math.abs(v)).join(', ')}
sxTip=function(it){const N=Object.fromEntries(V1118.K);return [it.d&&Object.keys(it.d).length?Object.entries(it.d).map(([k,v])=>(N[k]||k)+' '+(v>0?'+':'−')+Math.abs(v)).join(', '):'',it.x||'',it.neg?'Nachteil: '+it.neg:''].filter(Boolean).join(' · ')};
/* SL: Wertekorrektur je Truppenart im Heerfenster */
{const _e=sbEditHtml;sbEditHtml=function(key,kind,o){let h=_e.apply(this,arguments);const H=(sbD().h||{})[key];if(!H)return h;const kor=H.kor||{};
 let b='<div class="v7sub">Wertekorrektur je Truppenart (nur SL; Betrag wird auf den berechneten Wert addiert, 0 = keine Änderung)</div><div class="s8-kor">';
 for(const [ai] of H.a){const k=kor[String(ai)]||{};b+='<div class="sx-ai"><b>'+esc(sbArtName(ai))+'</b><div class="s8-grid">'+V1118.K.map(([kk,n])=>'<label>'+esc(n)+'<input type="number" step="1" min="-20" max="20" data-s8k="'+kk+'" data-ai="'+ai+'" value="'+(+k[kk]||0)+'"></label>').join('')+'</div></div>'}
 b+='<p class="sum-note">Gilt für die bei „Übernehmen“ eingetragenen Truppenarten; eine neu gewählte Truppenart erhält ihre Korrektur nach dem nächsten Öffnen.</p></div>';
 const k=h.lastIndexOf('<div class="sb-row"><button data-sb="save"');return k>0?h.slice(0,k)+b+h.slice(k):h}}
{const _s=sbEditSave;sbEditSave=function(key){const box=document.querySelector('.sb-ed[data-key="'+CSS.escape(key)+'"]'),D=sbD(),alt=D.h[key];let kor=null;
 if(box&&box.querySelector('[data-s8k]')){kor={};for(const el of box.querySelectorAll('[data-s8k]')){const v=Math.round(+el.value||0);if(!v)continue;if(Math.abs(v)>20){status('Korrektur höchstens ±20.',true);return}(kor[el.dataset.ai]=kor[el.dataset.ai]||{})[el.dataset.s8k]=v}}
 const altKor=alt&&alt.kor;_s.apply(this,arguments);const n=D.h[key];if(!n||n===alt)return;
 const arten=new Set(n.a.map(x=>String(x[0])));const src=kor!==null?kor:(altKor||{}),out={};for(const [ai,v] of Object.entries(src))if(arten.has(ai)&&Object.keys(v).length)out[ai]=v;
 if(Object.keys(out).length)n.kor=out;else delete n.kor;try{v99Reshow()}catch(e){}}}
/* Spielerdatei: Korrekturen eigener und freigegebener Streitkräfte (Werte stehen dort ohnehin, Korrekturen werden nicht gesondert ausgewiesen) */
{const _p=sbPlayer;sbPlayer=function(r,input){_p.apply(this,arguments);const D=(input||atlas).schlacht;if(!r.schlacht||!D)return;for(const k of Object.keys(r.schlacht.pk||{})){const c=((D.h||{})[k]||{}).kor;if(c)r.schlacht.pk[k].kor=c;else delete r.schlacht.pk[k].kor}}}
{const css=document.createElement('style');css.textContent='.s8-grid{display:flex;flex-wrap:wrap;gap:4px 6px;margin:4px 0}.s8-grid label{display:flex;flex-direction:column;font-size:11px;width:62px;line-height:1.15}.s8-grid input{width:58px;padding:2px 4px}.s8-sl{color:#6b4e16}';document.head.appendChild(css)}
