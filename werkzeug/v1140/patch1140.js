
/* ================================================================
   V11.40 · Taverne: Tische ausgeblendet, Gesten mit wechselnden Texten, Würfelwurf auf dem Tisch; Etappe 4 Lügenpoker
   Gesten: Texte aus taverne/spiele.json (gesten), je Geste zufällig einer. Würfelwurf: eigene Würfel fliegen vom Platz über
   den Tisch, rollen aus und zeigen das Ergebnis; danach die gewohnte Anzeige.
   Lügenpoker: Würfel verdeckt (nur eigene sichtbar), Startspieler ausgelost, Gebot Anzahl × Augenzahl muss steigen,
   „Lüge!“ deckt auf; falsches Gebot: Bieter verliert einen Würfel, richtiges: Zweifler. Wer verliert, beginnt die nächste Runde
   (scheidet er aus: der nächste im Uhrzeigersinn). Einsen sind keine Joker. Letzter mit Würfeln gewinnt.
   Zughilfe: nur gültige Gebote wählbar, passende eigene Würfel markiert. Seitenleiste: Gebote der Runde, letzte Auflösung. */
const V1140={wt:{},todo:null,lp:{},sicher:null};
/* ---------------- Tische nur bei der Auswahl */
{const _s=tvSpieleHtml;tvSpieleHtml=function(){const h=_s(),i=h.indexOf('<h4 class="tv-h">Tische');return i>0?h.slice(0,i):h}}
/* ---------------- Gesten */
{const _c=tvTischChat;tvTischChat=function(txt,g){if(g){const L=((V1136.D||{}).gesten||{})[g],P=tvP(V1137.tisch);if(L&&L.length){const zuletzt=new Set(((P&&P.chat)||[]).slice(-12).map(m=>m.x)),frei=L.filter(x=>!zuletzt.has(x)),A=frei.length?frei:L;TV_GESTE[g]=A[tvZufall(A.length)-1]}}return _c(txt,g)}}
/* ---------------- Würfelwurf auf dem Tisch */
function tvWurfAnim(finals,render,seiten){const feld=document.querySelector('#tvTisch .tv-feld');let ruhig=false;try{ruhig=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
 if(!feld||ruhig||!finals||!finals.length)return;const R=feld.getBoundingClientRect();if(R.width<50||R.height<50)return;
 const old=document.querySelector('.tv-wurfbox');if(old)old.remove();document.body.classList.add('tv-wirft');
 const box=document.createElement('div');box.className='tv-wurfbox';box.setAttribute('data-sw','tisch');box.style.cssText='left:'+R.left+'px;top:'+R.top+'px;width:'+R.width+'px;height:'+R.height+'px';document.body.appendChild(box);
 const n=finals.length,sx=R.width*.5,sy=R.height*.92,cols=Math.min(n,4),rows=Math.ceil(n/cols),gr=Math.min(52,R.width/9),D=[];let maxDur=0;
 for(let i=0;i<n;i++){const d=document.createElement('div');d.className='tv-wurf';d.style.width=d.style.height=gr+'px';d.style.left=d.style.top=(-gr/2)+'px';box.appendChild(d);
  const c=i%cols,r=Math.floor(i/cols),inRow=r===rows-1?n-cols*(rows-1):cols,c2=c+(cols-inRow)/2;
  const tx=R.width*(.25+.5*(c2+.5)/cols)+(Math.random()-.5)*gr*.8,ty=R.height*(.3+.32*(r+.5)/rows)+(Math.random()-.5)*gr*.6;
  const rot=(Math.random()<.5?-1:1)*360*(2+tvZufall(2)),dur=950+Math.random()*400,mx=sx+(tx-sx)*.5+(Math.random()-.5)*gr,my=Math.min(ty,sy)-R.height*.14;
  d.animate([{transform:'translate('+sx+'px,'+sy+'px) rotate(0deg) scale(.5)',opacity:.3},{offset:.42,transform:'translate('+mx+'px,'+my+'px) rotate('+rot*.55+'deg) scale(1.35)',opacity:1},
   {offset:.7,transform:'translate('+tx+'px,'+ty+'px) rotate('+rot*.88+'deg) scale(1)'},{offset:.84,transform:'translate('+(tx+(tx-sx)*.05)+'px,'+(ty-gr*.25)+'px) rotate('+rot*.96+'deg) scale(1.08)'},
   {transform:'translate('+tx+'px,'+ty+'px) rotate('+rot+'deg) scale(1)',opacity:1}],{duration:dur,easing:'cubic-bezier(.25,.7,.3,1)',fill:'forwards'});
  D.push({d,i,ende:dur*.72});maxDur=Math.max(maxDur,dur)}
 const t0=performance.now(),iv=setInterval(()=>{const t=performance.now()-t0;let alle=true;for(const x of D){if(t<x.ende){alle=false;x.d.innerHTML=render(x.i,tvZufall(seiten[x.i]))}else if(!x.fertig){x.fertig=1;x.d.innerHTML=render(x.i,finals[x.i]);x.d.classList.add('liegt')}}if(alle)clearInterval(iv)},75);
 D.forEach(x=>x.d.innerHTML=render(x.i,tvZufall(seiten[x.i])));
 setTimeout(()=>{clearInterval(iv);box.style.transition='opacity .35s';box.style.opacity='0';document.body.classList.remove('tv-wirft');setTimeout(()=>box.remove(),400)},maxDur+900)}
{const _u=tvTischUi;tvTischUi=function(neu){const r=_u(neu);const T=V1140.todo;V1140.todo=null;if(T&&document.getElementById('tvTisch'))setTimeout(()=>tvWurfAnim(T.v,T.render,T.seiten),30);return r}}
/* Siebenwurf: neuer eigener Wurf -> Wurf über den Tisch */
{const M=TV_MOD.kniffel,_h=M.html;M.html=function(P,ich,hilfe,ende){const R=P.s&&P.s.r&&P.s.r[ich],C=swfCfg();
 if(!ende&&R&&R.w&&C){const k=P.id+'|'+ich;if(V1140.wt[k]!==R.w.t){V1140.wt[k]=R.w.t;if(R.w.t>Date.now()-15000)V1140.todo={v:R.w.v,seiten:C.wuerfel,render:(i,v)=>swfDie(i,v,C,'').replace(/<small>.*?<\/small>/,'')}}}
 return _h.apply(M,arguments)}}
/* ---------------- Lügenpoker */
function lpCfg(){const s=tvSp('luegenpoker');return (s&&s.cfg)||{wuerfel:5,seiten:6}}
function lpDie(v,kl){const p={1:[[20,20]],2:[[12,12],[28,28]],3:[[11,11],[20,20],[29,29]],4:[[12,12],[28,12],[12,28],[28,28]],5:[[11,11],[29,11],[20,20],[11,29],[29,29]],6:[[12,10],[28,10],[12,20],[28,20],[12,30],[28,30]]}[v]||[];
 return '<svg class="lp-d'+(kl?' '+kl:'')+'" viewBox="0 0 40 40"><rect x="3" y="3" width="34" height="34" rx="7"/>'+p.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="3.6"/>').join('')+'</svg>'}
function lpBecher(){return '<svg class="lp-becher" viewBox="0 0 24 24"><path d="M5 4 L19 4 L17 20 L7 20 Z"/><path d="M5.6 8 L18.4 8" fill="none"/></svg>'}
function lpImSpiel(P){return tvPAktiv(P).filter(b=>(P.s.n[b]||0)>0)}
function lpNach(P,b){const L=tvPAktiv(P),i=L.indexOf(b);for(let k=1;k<=L.length;k++){const c=L[(i+k)%L.length];if((P.s.n[c]||0)>0)return c}return b}
function lpGesamt(P){return lpImSpiel(P).reduce((a,b)=>a+P.s.n[b],0)}
function lpGueltig(P,z,f){const g=P.s.gebot,S=lpCfg().seiten;if(!(z>=1&&z<=lpGesamt(P)&&f>=1&&f<=S))return false;return !g||z>g.z||(z===g.z&&f>g.f)}
function lpMin(P){const g=P.s.gebot,S=lpCfg().seiten;return !g?{z:1,f:1}:g.f<S?{z:g.z,f:g.f+1}:{z:g.z+1,f:1}}
function lpWerfen(P,now){const C=lpCfg();P.s.w={};for(const b of lpImSpiel(P))P.s.w[b]=Array.from({length:P.s.n[b]},()=>tvZufall(C.seiten));P.s.wt=now}
function lpAufl(L){if(!L)return '';const g=L.gebot;
 return '<div class="lp-aufl"><b>Auflösung Runde '+L.runde+'</b><div>'+esc(tvName(g.b))+' bot '+g.z+' × '+lpDie(g.f,'k')+', '+esc(tvName(L.zw))+' rief „Lüge!“. Es lagen <b>'+L.anz+' × </b>'+lpDie(g.f,'k')+' – '
  +esc(tvName(L.verl))+(L.aus?' verliert den letzten Würfel und scheidet aus.':' verliert einen Würfel.')+'</div>'
  +Object.keys(L.w).map(b=>'<div class="lp-zr"><span>'+esc(tvName(b))+'</span>'+L.w[b].map(v=>lpDie(v,v===g.f?'hl k':'k')).join('')+'</div>').join('')+'</div>'}
TV_MOD.luegenpoker={
 start(P,now){const C=lpCfg(),A=tvPAktiv(P);P.s={n:{},w:{},runde:1,gebot:null,hist:[],letzte:null,aus:[]};A.forEach(b=>P.s.n[b]=C.wuerfel);lpWerfen(P,now);P.s.start=A[tvZufall(A.length)-1];P.zug=[P.s.start]},
 aktion(P,ich,x,now){const S=P.s;if(!S||!S.n||(P.zug||[])[0]!==ich)return false;
  if(x.a==='bieten'){const z=+x.z,f=+x.f;if(!lpGueltig(P,z,f))return false;S.gebot={z,f,b:ich};S.hist.push({z,f,b:ich,t:now});P.zug=[lpNach(P,ich)];return true}
  if(x.a==='luege'){const g=S.gebot;if(!g)return false;let anz=0;for(const b in S.w)anz+=S.w[b].filter(v=>v===g.f).length;const verl=anz>=g.z?ich:g.b;
   S.n[verl]--;S.letzte={runde:S.runde,w:S.w,gebot:g,zw:ich,anz,verl,aus:S.n[verl]===0,hist:S.hist};if(S.n[verl]===0)S.aus.push(verl);
   const rest=lpImSpiel(P);if(rest.length<=1){P.erg={};tvPAktiv(P).forEach(b=>P.erg[b]=rest.includes(b)?'s':'n');S.w={};S.gebot=null;S.hist=[];tvPEnde(P,now);return true}
   const st=S.n[verl]>0?verl:lpNach(P,verl);S.runde++;S.gebot=null;S.hist=[];lpWerfen(P,now);P.zug=[st];return true}
  return false},
 klick(P,ich,d,hilfe){const S=P.s;if(!S)return null;const k=P.id,sel=V1140.lp[k]=V1140.lp[k]||lpMin(P);
  if(d.tvz==='f'){sel.f=+d.f;V1140.sicher=null;return null}
  if(d.tvz==='bieten'){V1140.sicher=null;if(!lpGueltig(P,+sel.z,+sel.f)){V1137.err='Ungültiges Gebot: Anzahl erhöhen oder bei gleicher Anzahl höhere Augenzahl.';return null}V1137.err='';const z={a:'bieten',z:+sel.z,f:+sel.f};delete V1140.lp[k];return z}
  if(d.tvz==='luege'){if(V1140.sicher!==k+'|'+S.runde+'|'+S.hist.length){V1140.sicher=k+'|'+S.runde+'|'+S.hist.length;return null}V1140.sicher=null;delete V1140.lp[k];return {a:'luege'}}
  return null},
 platz(P,b){const S=P.s;if(!S||!S.n)return '';const n=S.n[b]||0;return '<small>'+(n?lpBecher()+' '+n+' Würfel':'ausgeschieden')+'</small>'+(S.gebot&&S.gebot.b===b?'<small>bietet '+S.gebot.z+' × '+S.gebot.f+'</small>':'')},
 html(P,ich,hilfe,ende){tvCss5();const S=P.s;if(ende||!S||!S.n)return '';const g=S.gebot,ges=lpGesamt(P),zug=(P.zug||[])[0],C=lpCfg();
  if(S.w[ich]&&S.wt){const k=P.id+'|'+ich;if(V1140.wt[k]!==S.wt){V1140.wt[k]=S.wt;if(S.wt>Date.now()-15000)V1140.todo={v:S.w[ich],seiten:S.w[ich].map(()=>C.seiten),render:(i,v)=>lpDie(v,'flug')}}}
  let h='<div class="lp">';
  h+=g?'<div class="lp-gebot"><span>'+g.z+' ×</span>'+lpDie(g.f,'g')+'<small>Gebot von '+esc(tvName(g.b))+' · '+ges+' Würfel im Spiel</small></div>'
   :'<div class="lp-gebot leer">Runde '+S.runde+'<small>'+esc(tvName(zug))+' eröffnet · '+ges+' Würfel im Spiel</small></div>';
  if(S.w[ich])h+='<div class="lp-meine"><small>Deine Würfel (nur du siehst sie)'+(P.test?' – '+esc(tvName(ich)):'')+(g&&hilfe?' · davon '+S.w[ich].filter(v=>v===g.f).length+' × '+g.f:'')+'</small><div>'+S.w[ich].map(v=>lpDie(v,g&&hilfe&&v===g.f?'hl':'')).join('')+'</div></div>';
  else if((S.n[ich]||0)===0&&tvPT(P,ich))h+='<div class="lp-warte">Du bist ausgeschieden und schaust zu.</div>';
  if(P.status==='laeuft'&&zug===ich){const k=P.id;let sel=V1140.lp[k];if(!sel||(hilfe&&!lpGueltig(P,+sel.z,+sel.f)))sel=V1140.lp[k]=lpMin(P);const mz=hilfe&&g?g.z:1,S6=C.seiten;
   h+='<div class="lp-ctrl"><label>Anzahl <select data-lp="z">';for(let z=mz;z<=ges;z++)h+='<option value="'+z+'"'+(z===+sel.z?' selected':'')+'>'+z+'</option>';h+='</select></label><span class="lp-fs">';
   for(let f=1;f<=S6;f++){const ok=!hilfe||lpGueltig(P,+sel.z,f);h+='<button type="button" data-tvz="f" data-f="'+f+'" class="'+(f===+sel.f?'on':'')+'"'+(ok?'':' disabled')+'>'+lpDie(f,'k')+'</button>'}
   h+='</span><button type="button" class="lp-go" data-tvz="bieten">Bieten '+sel.z+' × '+sel.f+'</button>'
    +(g?'<button type="button" class="lp-luege'+(V1140.sicher===k+'|'+S.runde+'|'+S.hist.length?' sicher':'')+'" data-tvz="luege">'+(V1140.sicher===k+'|'+S.runde+'|'+S.hist.length?'Wirklich „Lüge!“?':'Lüge!')+'</button>':'')+'</div>'}
  else if(P.status==='laeuft')h+='<div class="lp-warte">'+esc(tvName(zug))+' ist am Zug.</div>';
  return h+'</div>'},
 seite(P,ich,hilfe,ende){const S=P.s;if(!S||!S.n)return '';let h='<div class="lp-s">';
  if(!ende){h+='<h5>Runde '+S.runde+' – Gebote</h5>'+(S.hist.length?'<ol>'+S.hist.map(x=>'<li>'+esc(tvName(x.b))+': '+x.z+' × '+lpDie(x.f,'k')+'</li>').join('')+'</ol>':'<p class="lp-leer">Noch kein Gebot.</p>')}
  h+=S.letzte?'<h5>Letzte Auflösung</h5>'+lpAufl(S.letzte):'';
  h+='<h5>Würfel</h5><ul class="lp-n">'+tvPAktiv(P).map(b=>'<li>'+esc(tvName(b))+': '+((S.n[b]||0)?S.n[b]:'ausgeschieden')+'</li>').join('')+'</ul>';
  return h+'</div>'}};
document.addEventListener('change',e=>{const x=e.target;if(!x.closest||!x.closest('#tvTisch')||x.dataset.lp!=='z')return;const P=tvP(V1137.tisch);if(!P||!P.s)return;
 const sel=V1140.lp[P.id]=V1140.lp[P.id]||lpMin(P);sel.z=+x.value;if(tvHilfe()&&!lpGueltig(P,sel.z,+sel.f)){for(let f=1;f<=lpCfg().seiten;f++)if(lpGueltig(P,sel.z,f)){sel.f=f;break}}V1140.sicher=null;tvTischUi(true)});
function tvCss5(){if(document.getElementById('tvCss5'))return;const c=document.createElement('style');c.id='tvCss5';c.textContent=
 '.tv-wurfbox{position:fixed;z-index:9300;pointer-events:none}.tv-wurf{position:absolute;filter:drop-shadow(0 6px 6px rgba(0,0,0,.55))}.tv-wurf .swf-w{width:100%}.tv-wurf .swf-w svg,.tv-wurf svg{width:100%;height:100%}'
 +'.tv-wurf.liegt{filter:drop-shadow(0 2px 3px rgba(0,0,0,.6))}body.tv-wirft .swf-m .swf-ws,body.tv-wirft .lp-meine>div{visibility:hidden}.swf-w.rollt svg{animation:none}'
 +'.lp-d{width:34px;height:34px;fill:#f3e9d2;stroke:#2b1e16;stroke-width:2}.lp-d circle{fill:#2b1e16;stroke:none}.lp-d.k{width:20px;height:20px;vertical-align:-5px}.lp-d.hl rect{fill:#bfe8cf;stroke:#2f6b4f}.lp-d.g{width:42px;height:42px}.lp-d.flug{width:100%;height:100%}'
 +'.lp{display:flex;flex-direction:column;align-items:center;gap:8px;background:rgba(16,11,8,.72);border:1px solid #6b4a2b;border-radius:8px;padding:8px 12px;max-width:100%}'
 +'.lp-gebot{display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:center;color:#f6e3ae;font:400 30px Georgia,serif}.lp-gebot small{flex-basis:100%;text-align:center;font:12px system-ui;color:#c9b88a}.lp-gebot.leer{font-size:20px;flex-direction:column;gap:2px}.lp-gebot.leer small{flex-basis:auto}'
 +'.lp-meine{text-align:center}.lp-meine small{display:block;color:#c9b88a;font-size:11.5px;margin-bottom:3px}.lp-meine div{display:flex;gap:6px;justify-content:center}.lp-warte{color:#c9b88a;font-size:13px}'
 +'.lp-ctrl{display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:center;color:#f0e8d7;font-size:12.5px}.lp-ctrl select{background:#120c08;color:#f0e8d7;border:1px solid #6b4a2b;border-radius:5px;padding:3px 6px;font-size:14px}'
 +'.lp-fs{display:flex;gap:3px}.lp-fs button{background:none;border:1px solid transparent;border-radius:6px;padding:2px;cursor:pointer}.lp-fs button.on{border-color:#d7b872;background:rgba(215,184,114,.2)}.lp-fs button:disabled{opacity:.25;cursor:default}.lp-fs .lp-d.k{width:26px;height:26px}'
 +'.lp-go{background:#d7b872;color:#1b1712;border:0;border-radius:7px;padding:7px 14px;font:700 13px system-ui;cursor:pointer}.lp-luege{background:#8a2d23;color:#fff;border:0;border-radius:7px;padding:7px 14px;font:700 13px system-ui;cursor:pointer}.lp-luege.sicher{background:#c0392b;box-shadow:0 0 0 2px #f6e3ae}'
 +'.lp-s{padding:8px 10px;color:#f0e8d7;font-size:12.5px;overflow:auto}.lp-s h5{margin:8px 0 4px;color:#f6e3ae;font:600 13px system-ui}.lp-s ol,.lp-s ul{margin:0;padding-left:18px}.lp-s li{margin:2px 0}.lp-leer{color:#9e8f74;margin:0}'
 +'.lp-aufl{background:rgba(215,184,114,.08);border:1px solid #4a3322;border-radius:6px;padding:6px 8px;line-height:1.5}.lp-zr{display:flex;align-items:center;gap:3px;margin-top:3px}.lp-zr span{min-width:90px;color:#c9b88a}'
 +'.lp-becher{width:12px;height:12px;fill:#6b4a2b;stroke:#d7b872;stroke-width:1.4;vertical-align:-2px}'
 +'@media (max-width:760px){.lp-gebot{font-size:22px}.lp-d{width:28px;height:28px}.lp-d.g{width:32px;height:32px}.lp{padding:5px 6px;gap:5px}.lp-fs .lp-d.k{width:22px;height:22px}}';document.head.appendChild(c)}
setTimeout(()=>{try{tvCss5()}catch(e){}},3500);
tvTestIch=function(P){const z=P.zug||[];if(z.length===1&&tvPT(P,z[0]))return z[0];const a=V1138.als[P.id];return a&&tvPT(P,a)?a:(z[0]||'test1')};
