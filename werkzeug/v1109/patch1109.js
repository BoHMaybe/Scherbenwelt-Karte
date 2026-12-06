
/* ================================================================ V11.09 · Überkategorien der Machtgruppen anzeigen (nur Spielleitung)
   Die Zuordnung liegt je Machtgruppe in online/ansehen.json (o[k].k, Reihenfolge und Namen in kat). Anzeige:
   Kompendium – Absatz „Kategorien“ am Anfang des Abschnitts „Spielleitung“ des Machtgruppen-Artikels (nur SL, Inhalte des Kompendiums unverändert);
   Tabellen › Ansehen › Fraktionen – Spalte „Kategorien“. Spieler erhalten keine Kategorien. */
function v1109Kat(o){const D=V1108.d;if(!D||!o||!o.k)return [];return (D.kat||[]).map(([a,l])=>[l,(o.k[a]||[]).join(' / ')])}
function v1109Komp(){try{if(!v1108Sl()||!V1108.d)return;const a=typeof comp!=='undefined'&&comp.art;if(!a||!/^mg-/.test(a.id))return;const host=$('compArticle');if(!host||host.querySelector('.v1109kat'))return;
 const D=V1108.d,key=Object.keys(D.o).find(k=>D.o[k].a===a.id);if(!key||!D.o[key].k)return;const R=v1109Kat(D.o[key]);
 const d=document.createElement('div');d.className='v1109kat';d.innerHTML='<h5 class="comp-h5">Kategorien <small>nur Spielleitung</small></h5><div class="comp-tblw"><table class="comp-tbl"><tr><th>Kategorie</th><th>Zuordnung</th></tr>'
  +R.map(([l,v])=>'<tr><td>'+esc(l)+'</td><td>'+(v?esc(v):'<i>nicht zugeordnet</i>')+'</td></tr>').join('')+'</table></div>';
 const sl=[...host.querySelectorAll('h2.comp-sec')].find(x=>/^Spielleitung/.test(x.textContent.trim()));
 if(sl)sl.parentNode.insertBefore(d,sl.nextSibling);else{d.insertAdjacentHTML('afterbegin','<h2 class="comp-sec">Spielleitung</h2>');(host.querySelector('.comp-page')||host).appendChild(d)}}catch(e){console.warn('Kategorien/Kompendium',e)}}
{const _c=compRender;compRender=function(){const r=_c.apply(this,arguments);v1109Komp();return r}}
{const _l=v1108ListeHtml;v1108ListeHtml=function(){const D=V1108.d;let h=_l.apply(this,arguments);if(!D||!D.kat)return h;
 h=h.replace(/<th>Stufe<\/th><th><\/th><\/tr>/g,'<th>Stufe</th><th>Kategorien</th><th></th></tr>');
 return h.replace(/<td><button data-v1108ziel="([^"]+)"/g,(m,k)=>{const o=D.o[k.replace(/&amp;/g,'&')],R=v1109Kat(o).filter(x=>x[1]);
  return '<td class="v1109kz"'+(R.length?' title="'+esc(R.map(x=>x[0]+': '+x[1]).join('\n'))+'"':'')+'>'+esc(R.map(x=>x[1]).join(' · '))+'</td>'+m})}}
try{document.head.insertAdjacentHTML('beforeend','<style id="v1109css">.v1109kz{font-size:11px;color:#6a5a3a;line-height:1.3;min-width:220px;max-width:420px}.v1108bar select{width:auto;max-width:100%}.v1109kat h5 small{font-weight:400;color:#9a7a3a;margin-left:6px;font-size:11px}</style>')}catch(e){}
