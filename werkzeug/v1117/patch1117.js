
/* ================================================================ V11.17 · Regelwerk des SL eingearbeitet
   W20 frei je Qualität (atlas.schlacht.r.frei), Aufreibung der Legionen höchstens 2, Sichtweite je Truppenart (r.sicht), Dunkelsicht (r.dunkel),
   Armee-Pool für ausgespielte Schlachten (r.pool: Kampfwert ÷ div, min, max). Werte und Regeln stehen in den Daten. */
function s7Werte(pi,ai,vals,extra){const R=sbR(),p=R.profile[pi],a=R.arten[ai],d=a.d;
 const W={W20:p[1]+d[0],T:p[2]+d[1],Neg:p[3]+d[2],Krit:p[4]+d[3],Aufr:p[5]+d[4],Zaeh:p[6]+d[5],Verl:p[7]+d[6],RW:a.rw,Bew:a.bew,Bind:a.bind};
 if(vals)R.wmap.forEach(([k,r,voll],i)=>{const s=sbStufe(vals[i]),dd=voll?s:(s===2?1:s===-2?-1:0);W[k]+=r*dd});
 for(const [k,v] of Object.entries(extra||{}))W[k]=(W[k]||0)+v;
 W.Frei=(R.frei?R.frei[pi]:1)+(W.FreiX||0);delete W.FreiX;
 W.W20=Math.max(1,W.W20);W.Frei=Math.min(W.Frei,W.W20);W.T=Math.max(2,Math.min(20,W.T));W.Krit=Math.max(0,W.Krit);W.Aufr=Math.max(1,Math.min(pi>=10?2:12,W.Aufr));W.Zaeh=Math.max(2,Math.min(20,W.Zaeh));
 W.Verl=Math.max(1,W.Verl);W.Bew=Math.max(1,W.Bew);W.Bind=Math.max(0,W.Bind);return W}
sbWerte=function(pi,ai,vals){return s7Werte(pi,ai,vals,null)};
sxWerte=s7Werte;
function s7Pool(kw){const P=(sbR()||{}).pool;if(!P)return null;return Math.max(P.min,Math.min(P.max,Math.round(kw/P.div)))}
function s7Sicht(ai){const R=sbR();return R&&R.sicht?R.sicht[ai]:null}
function s7Dunkel(kind,o){const R=sbR();if(!R||!R.dunkel||!o)return false;if(kind==='legion')return false;try{const v=String(o.vals[FORCE_COLS.army.indexOf('Kultur / Völker')]||'');return R.dunkel.includes(v)}catch(e){return false}}
{const _c=sbCalc;sbCalc=function(kind,o){const C=_c.apply(this,arguments);if(C){C.o=o;C.kind=kind}return C}}
sbGrpC=function(E){return sbGrp(E).map(g=>[g.ai,g.n,g.k,g.W.W20,g.W.T,g.W.Neg,g.W.Krit,g.W.Aufr,g.W.Zaeh,g.W.Verl,g.W.RW,g.W.Bew,g.W.Bind,g.f[0],g.W.Frei])};
sbTab=function(G,showF){const h=['<table class="wkl-table sb-t"><thead><tr><th>Truppenart</th><th>Einh.</th><th>Köpfe</th><th title="W20 frei / W20 Max">W20</th><th>Treffer</th><th>Neg.</th><th>Krit</th><th>Aufr.</th><th>Zäh.</th><th>Verl.</th><th>RW</th><th>Bew.</th><th>Bind.</th><th>Sicht</th>'+(showF?'<th>Art-Fähigkeit</th>':'')+'</tr></thead><tbody>'];
 for(const g of G){const [ai,n,k,W20,T,Neg,Krit,Aufr,Zaeh,Verl,RW,Bew,Bind,fi,Frei]=g,f=sbFaeh(ai,fi),a=sbR().arten[ai];
  h.push('<tr><td title="'+esc(a.r+(a.ge?' · '+a.ge:'')+(a.nz?' · Nahkampfzeile: '+a.nz:''))+'"><b>'+esc(a.n)+'</b></td><td>'+n+'</td><td>'+fmt(k)+'</td><td>'+(Frei!=null?Frei+'/':'')+W20+'</td><td>'+T+'+</td><td>'+sbSg(Neg)+'</td><td>'+Krit+'</td><td>'+Aufr+'−</td><td>'+Zaeh+'+</td><td>'+Verl+'</td><td>'+(RW||'–')+'</td><td>'+Bew+'</td><td>'+Bind+'</td><td>'+(s7Sicht(ai)??'–')+'</td>'
   +(showF?'<td title="'+esc(f[2])+'">'+esc(f[0])+' <small class="sb-'+f[1]+'">'+(f[1]==='A'?'aktiv':'passiv')+'</small></td>':'')+'</tr>')}
 h.push('</tbody></table>');return h.join('')};
sbKompakt=function(G){const I=V1116.ctx,dk=I&&s7Dunkel(I.kind,I.o);let h='';
 if(I&&I.kw!=null){const p=s7Pool(I.kw);if(p!=null)h+='<div class="sb-kw">Armee-Pool für eine ausgespielte Schlacht (allein): <b>'+p+' W20</b>'+(dk?' · Dunkelsicht':'')+'</div>'}
 h+=G.map(g=>{const [ai,n,k,W20,T,Neg,Krit,Aufr,Zaeh,Verl,RW,Bew,Bind,fi,Frei]=g,f=sbFaeh(ai,fi),a=sbR().arten[ai];
  return '<div class="sb-k"><div><b>'+esc(a.n)+'</b> · '+n+' Einh. · '+fmt(k)+' Köpfe</div><div class="sb-kw">W20 frei '+(Frei??1)+' / Max '+W20+' · Treffer '+T+'+ · Neg. '+sbSg(Neg)+' · Krit '+Krit+' · Aufr. '+Aufr+'− · Zäh. '+Zaeh+'+ · Verl. '+Verl+(RW?' · RW '+RW:'')+' · Bew. '+Bew+' · Bind. '+Bind+' · Sicht '+(s7Sicht(ai)??'–')+'</div>'
   +(a.nz?'<div class="sb-kw">Nahkampfzeile: '+esc(a.nz)+'</div>':'')+'<div class="sb-kw" title="'+esc(f[2])+'">Art-Fähigkeit: '+esc(f[0])+' <small class="sb-'+f[1]+'">'+(f[1]==='A'?'aktiv':'passiv')+'</small> – '+esc(f[2])+'</div>'+(I&&I.kind!=='legion'&&typeof sxZeile==='function'?sxZeile(ai,I):'')+'</div>'}).join('');
 return h};
