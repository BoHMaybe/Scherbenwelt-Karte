
/* ================================================================ V11.14 · Neue Beziehungsart „Fehde“ und ergänzte Beziehungen
   Visu › Politisch: eigene Linie „Fehde“ (dunkelrot gepunktet), „Rivalität“ ohne Zusatz. Excel-Import: Beziehungen mit gen (ergänzt ab V11.14) bleiben erhalten,
   sofern beide Machtgruppen noch existieren und zwischen ihnen keine andere Beziehung steht. Ansehen: „Fehde“ auch beim Anlegen von Beziehungen wählbar.
   Keine Wirkung auf Wirtschaftsdaten (das Modell rechnet nicht mit Beziehungen). */
try{const rv=REL_TYPES.find(t=>t.id==='rivalry');if(rv)rv.label='Rivalität';
 if(!REL_TYPES.some(t=>t.id==='feud')){const t={id:'feud',label:'Fehde',color:'#b01e1e',dash:'1 5',css:'dot',rx:/^Fehde$/};REL_TYPES.push(t);REL_BY_ID.feud=t}}catch(e){console.warn('Fehde/Visu',e)}
try{if(Array.isArray(V1108_FT)&&!V1108_FT.includes('feud'))V1108_FT.push('feud')}catch(e){}
{const _p=parseFactionSheets;parseFactionSheets=function(workbook,previous){const r=_p.apply(this,arguments);try{const d=r&&r.data;if(!d)return r;
 const F=new Set((d.factions||[]).map(f=>f.shard+'|'+f.id)),P=new Set((d.relations||[]).map(x=>x.shard+'|'+[x.a,x.b].sort().join('|')));let n=0;
 for(const x of (previous&&previous.relations)||[]){if(!x.gen)continue;const k=x.shard+'|'+[x.a,x.b].sort().join('|');if(P.has(k)||!F.has(x.shard+'|'+x.a)||!F.has(x.shard+'|'+x.b))continue;d.relations.push(x);P.add(k);n++}
 if(n&&Array.isArray(r.warnings))r.warnings.push('Beziehungen: '+n+' ergänzte Beziehungen (ab V11.14) übernommen')}catch(e){console.warn('Excel-Import/Beziehungen',e)}return r}}
