/* ================================================================ V11.01 · Spielerbögen › Heere: Kampfkraft und Faktoren je Lage
   Besitzer sehen im Heerbogen die Faktoren je Lage (offene Feldschlacht, Belagerung usw.) wie die Spielleitung im Heerfenster:
   Faktor, Kampfkraft (Modellpunkte) und „kämpfen wie“ (Soldaten und Miliz, mit Hunger, Sold und Goldampel). Werte aus v97Calc/v1zxEff
   beim Export (Spielerdatei: besitz) bzw. live in der SL-Fassung; Handwerte der Spielleitung (msit) sind enthalten. Nur Anzeige. */
function v1101Kk(a){try{if(typeof v97Calc!=='function')return null;const R=v97Calc('army',a);if(!R||!R.sit)return null;let x=null;try{x=typeof v1zxEff==='function'?v1zxEff(a):null}catch(e){}
 const ok=x&&x.sit&&x.sit.length===R.sit.length;
 return {F:R.F,kk:R.kk,rows:(R.rows||[]).map(r=>[r[0],r[1],r[2],r[3]]),sit:R.sit.map(([k,l,f,kk],i)=>[k,l,f,kk,ok?x.sit[i][2]:null,ok?x.sit[i][3]:null]),st:x?x.st:null,mil:x?x.mil:null}}catch(e){return null}}
{const _d=v1097HeerDaten;v1097HeerDaten=function(a){const h=_d.apply(this,arguments);try{const k=v1101Kk(a);if(k)h.kk=k}catch(e){}return h}}
function v1101Dz(x){return typeof v97dz==='function'?v97dz(x):v1097Fmt(x,2)}
function v1101Html(K){if(!K||!K.sit||!K.sit.length)return '';const kw=K.sit.some(r=>r[4]!=null);
 let h='<div class="v1097sub">Kampfkraft (Köpfe × Faktor)</div><table class="v1097t">'+(K.rows||[]).map(r=>'<tr><th>'+esc(r[0])+'</th><td>'+(r[1]===''||r[1]==null?'':v1097Fmt(r[1],0)+' × '+v1101Dz(r[2])+' = ')+v1097Fmt(Math.round(r[3]),0)+'</td></tr>').join('')
  +'<tr><th>Gesamtfaktor (offene Feldschlacht)</th><td>'+v1101Dz(K.F)+'</td></tr><tr><th>Kampfkraft gesamt</th><td>'+v1097Fmt(Math.round(K.kk),0)+' Modellpunkte'+(kw&&K.sit[0][4]!=null?' · kämpfen wie '+v1097Fmt(Math.round(K.sit[0][4]),0):'')+'</td></tr></table>'
  +'<div class="v1097sub">Faktoren je Lage</div><table class="v1097t v1101sit"><tr><th>Lage</th><th>Faktor</th><th>Kampfkraft</th>'+(kw?'<th>Kämpfen wie</th>':'')+'</tr>'
  +K.sit.map(([k,l,f,kk,c,g])=>'<tr><td>'+esc(l)+'</td><td>'+v1101Dz(f)+'</td><td>'+v1097Fmt(Math.round(kk),0)+'</td>'+(kw?'<td><b>'+(c==null?'–':v1097Fmt(Math.round(c),0))+'</b>'+(c!=null&&g!=null&&Math.round(g)!==Math.round(c)?'<br><small>regulär '+v1097Fmt(Math.round(g),0)+'</small>':'')+'</td>':'')+'</tr>').join('')+'</table>'
  +(kw?'<p class="v911-note">Kämpfen wie: '+v1097Fmt(Math.round((K.st||0)+(K.mil||0)),0)+' Mann'+(K.mil?' (Miliz mit halbem Faktor)':'')+', Maßstab 100 Lichtgeborene = 100, mit Abzügen aus Hunger, Sold und Goldampel. Je Lage im Verhältnis des Faktors zur offenen Feldschlacht.</p>':'');
 return h}
{const _c=v1097HeerCard;v1097HeerCard=function(h,ben,offen){let x=_c.apply(this,arguments);try{const t=v1101Html(h&&h.kk),m='<div class="v1097sub">Lage am Heimatort</div>';if(t&&x.indexOf(m)>=0)x=x.replace(m,t+m)}catch(e){console.warn('Faktoren je Lage',e)}return x}}
