
/* ================================================================ V11.12 · Auswirkungen je Ansehensstufe (nur Spielleitung)
   Daten: online/ansehen.json → stw (13 Stufen mit D&D-5e- und Welt-Auswirkung, Preise gesamt, Beitrittschance bp / ausgeschlossen bx); nie in der Spielerdatei.
   Stufen wirken additiv (alle Stufen zwischen Neutral und der aktuellen). Anzeige: Knopf „Stufen“ (Gesamtübersicht), Mauszeiger/Antippen auf eine Stufe
   (aktueller Gesamtstatus), im Kompendium neben der Beitrittschance „mit Ansehen“. Originalwerte im Kompendium bleiben unverändert. */
const V1112={pop:null};
function v1112Sl(){return !atlas.player&&v1108Sl()&&V1108.d&&Array.isArray(V1108.d.stw)&&V1108.d.stw.length}
function v1112E(st){return (V1108.d.stw||[]).find(x=>x.st===st)}
function v1112Kum(st){const L=[];if(st>0)for(let i=1;i<=st;i++)L.push(v1112E(i));else if(st<0)for(let i=-1;i>=st;i--)L.push(v1112E(i));return L.filter(Boolean)}
function v1112Btxt(e){return e?(e.bx?'ausgeschlossen':e.bp?'+'+e.bp+' Prozentpunkte':'unverändert'):''}
function v1112Status(st){const e=v1112E(st),L=v1112Kum(st);if(!e)return '';
 let h='<div class="v1112h"><b>'+esc(v1108SN(st))+'</b> <small>Auswirkungen gesamt (additiv)</small></div>';
 if(!L.length)return h+'<p>Keine Auswirkung.</p>';
 h+='<table class="v1112t"><tr><th>Stufe</th><th>D&amp;D 5e</th><th>Welt</th></tr>'+L.map(x=>'<tr><td>'+esc(v1108SN(x.st))+'</td><td>'+esc(x.d)+'</td><td>'+esc(x.w)+'</td></tr>').join('')+'</table>'
  +'<p class="v1112s">Preise gesamt: <b>'+esc(e.p)+'</b> · Beitrittschance Widerstand: <b>'+esc(v1112Btxt(e))+'</b><br><small>Gilt gegenüber Mitgliedern der Fraktion und in ihrem Gebiet; bei Religionen entfallen die Händler-Effekte.</small></p>';return h}
function v1112Uebersicht(){const S=(V1108.d.stw||[]).slice().sort((a,b)=>b.st-a.st);
 const h='<h4>Auswirkungen je Ansehensstufe <small>nur Spielleitung</small></h4><p class="v911-note">Stufen wirken additiv: Jede Stufe enthält alle Auswirkungen der Stufen zwischen Neutral und ihr. Gilt gegenüber Mitgliedern der Fraktion und in ihrem Gebiet; bei Religionen entfallen die Händler-Effekte. Fährst du in der Liste mit der Maus über eine Stufe (Handy: antippen), siehst du den Gesamtstatus.</p>'
  +'<div class="v1112w"><table class="v1112t v1112g"><tr><th>Stufe</th><th>Wert</th><th>D&amp;D 5e (neu)</th><th>Welt (neu)</th><th>Preise gesamt</th><th>Beitritt gesamt</th></tr>'
  +S.map(x=>{const lo=x.st===0?-12:13+(Math.abs(x.st)-1)*23,hi=x.st===0?12:Math.abs(x.st)===6?null:lo+22,w=x.st===0?'−12 bis +12':x.st>0?(hi==null?'ab +'+lo:'+'+lo+' bis +'+hi):(hi==null?'bis −'+lo:'−'+lo+' bis −'+hi);
   return '<tr class="'+(Math.abs(x.st)===6?'v1112x':'')+'"><td>'+v1108Chip(x.st)+'</td><td class="v1108w">'+w+'</td><td>'+esc(x.d)+'</td><td>'+esc(x.w)+'</td><td>'+esc(x.p)+'</td><td>'+esc(v1112Btxt(x))+'</td></tr>'}).join('')+'</table></div>';
 v1110Modal(h+'<div class="v1086bar"><button type="button" class="swgo" data-v1110x>Schließen</button></div>','v1110weit v1112dlg')}
/* Stufen-Chips der SL tragen die Stufe für den Gesamtstatus */
{const _c=v1108Chip;v1108Chip=function(s,D){const h=_c.apply(this,arguments);return (!D||D===V1108.d)&&v1112Sl()?h.replace('<span class="v1108chip"','<span class="v1108chip v1112c" data-v1112s="'+(+s||0)+'"'):h}}
{const _l=v1108ListeHtml;v1108ListeHtml=function(){const h=_l.apply(this,arguments);return v1112Sl()?h.replace('<button type="button" class="v1111info"','<button type="button" class="v1112btn" data-v1112st="1" title="Auswirkungen je Stufe (nur SL)">Stufen</button><button type="button" class="v1111info"'):h}}
function v1112Zeig(el){const st=+el.dataset.v1112s;v1112Weg();const p=document.createElement('div');p.className='v1112pop';p.innerHTML=v1112Status(st);document.body.appendChild(p);V1112.pop=p;
 const r=el.getBoundingClientRect(),W=Math.min(560,window.innerWidth-16);p.style.width=W+'px';let x=Math.min(Math.max(8,r.left),window.innerWidth-W-8),y=r.bottom+6;
 const H=p.offsetHeight;if(y+H>window.innerHeight-8)y=Math.max(8,r.top-H-6);p.style.left=x+'px';p.style.top=y+'px'}
function v1112Weg(){if(V1112.pop){V1112.pop.remove();V1112.pop=null}}
/* Kompendium: Beitrittschance mit Ansehen (nur SL, Anzeige; Originalwert bleibt) */
const V1112_BF=/^(Beitritt %|Beitritt \(%\)|Basis-Chance %|Ausgangschance %|Widerstand %)$/;
function v1112Komp(){try{if(!v1112Sl())return;const a=typeof comp!=='undefined'&&comp.art;if(!a||!/^mg-/.test(a.id))return;const host=$('compArticle');if(!host||host.querySelector('.v1112bk'))return;
 const D=V1108.d,key=Object.keys(D.o).find(x=>D.o[x].art==='mg'&&D.o[x].a===a.id);if(!key)return;const st=v1108St(D.o[key].w),e=v1112E(st);if(!e)return;
 for(const tr of host.querySelectorAll('table.comp-tbl tr')){const c=tr.cells;if(!c||c.length<2||!V1112_BF.test(c[0].textContent.trim()))continue;const v=parseFloat(String(c[1].textContent).replace(',','.'));if(!isFinite(v))continue;
  const n=e.bx?null:Math.max(0,Math.min(100,v+(e.bp||0)));const s=document.createElement('span');s.className='v1112bk';
  s.innerHTML=' · mit Ansehen (<span class="v1112c" data-v1112s="'+st+'">'+esc(v1108SN(st))+'</span>): <b>'+(n==null?'ausgeschlossen':String(Math.round(n*10)/10).replace('.',',')+' %')+'</b>';c[1].appendChild(s)}}catch(err){console.warn('Beitritt/Ansehen',err)}}
{const _r=compRender;compRender=function(){const r=_r.apply(this,arguments);v1112Komp();return r}}
function v1112Init(){if(V1112._init)return;V1112._init=1;
 document.addEventListener('click',e=>{const t=e.target;if(!t.closest)return;const b=t.closest('[data-v1112st]');if(b&&v1112Sl()){e.preventDefault();e.stopPropagation();v1112Uebersicht();return}
  const c=t.closest('[data-v1112s]');if(c&&v1112Sl()&&!c.closest('.v1112pop')){if(V1112.pop&&V1112.pop._el===c){v1112Weg();return}v1112Zeig(c);V1112.pop._el=c;return}if(!t.closest('.v1112pop'))v1112Weg()},true);
 document.addEventListener('mouseover',e=>{const t=e.target;if(!t.closest||!v1112Sl())return;const c=t.closest('[data-v1112s]');if(c&&!c.closest('.v1112pop')&&!(V1112.pop&&V1112.pop._el===c)){v1112Zeig(c);V1112.pop._el=c}},true);
 document.addEventListener('mouseout',e=>{const t=e.target;if(!t.closest||!V1112.pop)return;const c=t.closest('[data-v1112s]');if(c&&!(e.relatedTarget&&(c.contains(e.relatedTarget))))v1112Weg()},true);
 window.addEventListener('scroll',v1112Weg,true);
 try{document.head.insertAdjacentHTML('beforeend','<style id="v1112css">.v1112btn{font-weight:700;background:#5a2a6a!important;color:#fff!important;border-color:#3a1a4a!important}.v1112c{cursor:help}'
  +'.v1112pop{position:fixed;z-index:100000;background:#1d1812;color:#f3e6c8;border:1px solid #8a6a22;border-radius:8px;padding:8px 10px;box-shadow:0 6px 24px rgba(0,0,0,.45);font-size:12.5px;max-height:70vh;overflow:auto;pointer-events:auto}'
  +'.v1112h small{color:#a8977a;margin-left:6px}.v1112t{border-collapse:collapse;width:100%;margin:6px 0}.v1112t th,.v1112t td{padding:3px 6px;border-bottom:1px solid rgba(201,180,138,.25);text-align:left;vertical-align:top}.v1112t th{color:#c9b48a;font-weight:600}'
  +'.v1112s{margin:4px 0 0}.v1112s small{color:#a8977a}.v1112w{overflow-x:auto}.v1112g{font-size:12.5px;min-width:760px}.v1112x td{font-weight:600}.v1112bk{color:#7a3a8a;font-size:12px}.v1112bk .v1112c{text-decoration:underline dotted}</style>')}catch(e){}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',v1112Init);else v1112Init();
