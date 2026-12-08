
/* ================================================================ V11.26 · Live-Schlachten: kleine Angriffsanimationen
   Je Truppentyp eine kurze Animation (9 Gruppen) beim Würfeln eines Angriffs, Treffer-Reaktion (rot bei Verlusten, gold bei Krit), Zauber und
   Flächen (Leuchten/Welle), Beschuss von Bauwerken (Staub, Trümmerwolke beim Einsturz). Sichtbar für alle, die Angreifer und Ziel sehen.
   Schalter „Anim.“ links, je Gerät gemerkt; bei „Bewegung reduzieren“ des Systems standardmäßig aus. Die App der SL legt die Ereignisse an (B.lauf.an). */
const V1126={seen:new Set(),an:null,laufend:0};
(function(){let v=null;try{v=localStorage.getItem('swLsAnim')}catch(e){}let rm=false;try{rm=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}V1126.an=v==null?!rm:v==='1'})();
const AN_GRUPPE={4:'bogen',6:'bogen',10:'bogen',5:'armbrust',14:'belagerung',15:'magie',17:'magie',3:'speer',8:'kavallerie',9:'kavallerie',11:'flieger',18:'bestie',19:'bestie',20:'bestie',21:'bestie'};
function anGruppe(ai,nah){if(nah&&[4,5,6,10,15,17].includes(ai))return 'infanterie';return AN_GRUPPE[ai]||'infanterie'}
/* ---------------- Ereignisse anlegen (SL) */
function anNeu(B,e){const L=B.lauf;if(!L)return;L.anSeq=(L.anSeq||0)+1;L.an=(L.an||[]).filter(x=>Date.now()-x.t<60000).slice(-30);L.an.push(Object.assign({id:B.id+'-'+L.anSeq,t:Date.now()},e))}
{const _s=kwStartAngriff;kwStartAngriff=function(B,V,a,z,o){const pa=(B.pos[a.id]||[]).slice(),pz=(B.pos[z.id]||[]).slice();const W=_s.apply(this,arguments);try{if(W)anNeu(B,{art:'atk',a:a.id,z:z.id,pa,pz,ai:a.ai,nah:!!W.nah,g:anGruppe(a.ai,W.nah),wid:W.id,x:o&&o.art||''})}catch(e){}return W}}
{const _b=kwStartBau;kwStartBau=function(B,V,a,k,o){const r=_b.apply(this,arguments);try{if(r==='ok')anNeu(B,{art:'atk',a:a.id,zf:k,ai:a.ai,nah:false,g:a.ai===14?'belagerung':anGruppe(a.ai,false)})}catch(e){}return r}}
{const _a=kwAbschluss;kwAbschluss=function(B,V,W){const pa=W.a&&B.pos[W.a]?B.pos[W.a].slice():null,pz=W.z&&B.pos[W.z]?B.pos[W.z].slice():null;_a.apply(this,arguments);try{const e=W.erg||{};
 if(W.zf)anNeu(B,{art:'bau',zf:W.zf,einsturz:!!W.einsturz,dmg:W.dmg||0});
 else if(W.art==='kont'){if(W.z)anNeu(B,{art:'zauber',a:W.a,z:W.z,pa,pz,ok:W.kw<W.schw})}
 else{if(W.art==='zpak'&&W.a&&/Zauber|Zaubertrick/.test(W.quelle||''))anNeu(B,{art:'zauber',a:W.a,z:W.z,pa,pz});if(W.z)anNeu(B,{art:'treffer',z:W.z,pz,vz:e.vz||0,krit:(W.kv||0)>0});if(W.a&&(e.va||0)>0)anNeu(B,{art:'treffer',z:W.a,pz:pa,vz:e.va,krit:false})}}catch(x){}}}
{const _h=kwHeldAktion;kwHeldAktion=function(B,V,a,wer){const r=_h.apply(this,arguments);try{if(r==='ok'&&a.art==='zaub'&&(a.felder||[]).length){const h=(B.held||[]).find(x=>x.id===a.h);anNeu(B,{art:'flaeche',a:h&&h.an,felder:a.felder.slice(0,30)})}
 else if(r==='ok'&&a.art==='zaub'&&a.z&&/Schutz|Heilung/.test(a.kat||'')){const h=(B.held||[]).find(x=>x.id===a.h);anNeu(B,{art:'zauber',a:h&&h.an,z:a.z,gut:1})}}catch(e){}return r}}
{const _t=kaTun;kaTun=function(B,a,wer){const r=_t.apply(this,arguments);try{if(r==='ok'&&a&&a.typ==='fae'&&(a.felder||[]).length){anNeu(B,{art:'flaeche',a:a.t,felder:a.felder.slice(0,30)})}}catch(e){}return r}}
/* Veröffentlichung: nur Ereignisse, deren Einheiten die Spielerseite sieht */
{const _p=lvPubB;lvPubB=function(B){const o=_p.apply(this,arguments);if(B.status!=='laeuft'||!B.lauf||!o.ka)return o;const sicht=new Set((o.au.tok||[]).map(t=>t.id).concat((o.ka.feind||[]).map(f=>f.id)));
 o.ka.an=(B.lauf.an||[]).filter(e=>Date.now()-e.t<30000&&(!e.a||sicht.has(e.a))&&(!e.z||sicht.has(e.z)));return o}}
/* ---------------- Abspielen */
function anLayer(){const sv=$('fdSvg');if(!sv)return null;let g=sv.querySelector('#anL');if(!g){g=document.createElementNS('http://www.w3.org/2000/svg','g');g.id='anL';g.setAttribute('pointer-events','none');sv.appendChild(g)}else if(g!==sv.lastElementChild)sv.appendChild(g);return g}
function anEl(g,tag,at){const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(at||{}))e.setAttribute(k,v);g.appendChild(e);return e}
function anLauf(ms,f,ende){const t0=performance.now();V1126.laufend++;const step=now=>{const t=Math.min(1,(now-t0)/ms);try{f(t)}catch(e){}if(t<1)requestAnimationFrame(step);else{V1126.laufend--;if(ende)ende()}};requestAnimationFrame(step)}
const anEase=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
function anGeschoss(g,von,nach,o){/* o: n, bogen (Höhe-Faktor), ms, form ('pfeil'|'bolzen'|'stein'|'magie'), versatz */const n=o.n||1;let fertig=0;
 for(let i=0;i<n;i++){const jx=(Math.random()-.5)*(o.streu||10),jy=(Math.random()-.5)*(o.streu||10),a=[von[0]+jx*.3,von[1]+jy*.3],b=[nach[0]+jx,nach[1]+jy],d=Math.hypot(b[0]-a[0],b[1]-a[1]),h=d*(o.bogen||0);
  const el=o.form==='stein'?anEl(g,'circle',{r:4.5,fill:'#3a2c20',stroke:'#1a1208','stroke-width':1}):o.form==='magie'?anEl(g,'circle',{r:4,fill:'#e9c46a',stroke:'#8a3ccf','stroke-width':2}):anEl(g,'path',{d:o.form==='bolzen'?'M-7 0 L5 0 M5 0 L1 -2 M5 0 L1 2':'M-9 0 L6 0 M6 0 L2 -2.5 M6 0 L2 2.5 M-9 0 L-11 -2 M-9 0 L-11 2',stroke:'#2b1e16','stroke-width':1.7,fill:'none','stroke-linecap':'round'});
  const spur=o.form==='magie'?[]:null;
  setTimeout(()=>anLauf(o.ms||700,t=>{const x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t-h*4*t*(1-t);const dx=(b[0]-a[0]),dy=(b[1]-a[1])-h*4*(1-2*t);const ang=Math.atan2(dy,dx)*180/Math.PI;
   if(el.tagName==='circle'){el.setAttribute('cx',x.toFixed(1));el.setAttribute('cy',y.toFixed(1));if(spur&&Math.random()<.6){const s=anEl(g,'circle',{cx:x.toFixed(1),cy:y.toFixed(1),r:2,fill:'#d6a72c',opacity:.8});anLauf(350,u=>{s.setAttribute('opacity',(.8*(1-u)).toFixed(2));s.setAttribute('r',(2+3*u).toFixed(1))},()=>s.remove())}}
   else el.setAttribute('transform','translate('+x.toFixed(1)+' '+y.toFixed(1)+') rotate('+ang.toFixed(0)+')')},()=>{el.remove();if(++fertig===n&&o.ende)o.ende(b)}),i*(o.versatz||70))}}
function anStaub(g,p,gross,farbe){const n=gross?10:5;for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,r=(gross?18:10)*(.5+Math.random()*.7);const c=anEl(g,'circle',{cx:p[0],cy:p[1],r:2.5,fill:farbe||'#8a7356',opacity:.7});
 anLauf(gross?900:550,t=>{c.setAttribute('cx',(p[0]+Math.cos(a)*r*t).toFixed(1));c.setAttribute('cy',(p[1]+Math.sin(a)*r*t-(gross?6:2)*t).toFixed(1));c.setAttribute('r',(2.5+(gross?6:3)*t).toFixed(1));c.setAttribute('opacity',(.7*(1-t)).toFixed(2))},()=>c.remove())}}
function anHieb(g,p,form){const n=form==='klaue'?3:2;for(let i=0;i<n;i++){const off=(i-(n-1)/2)*6,d=form==='klaue'?'M'+(p[0]-9+off)+' '+(p[1]-10)+' Q'+(p[0]+off)+' '+p[1]+' '+(p[0]+7+off)+' '+(p[1]+11):'M'+(p[0]-12)+' '+(p[1]-8+off)+' Q'+p[0]+' '+(p[1]+4+off)+' '+(p[0]+12)+' '+(p[1]-6+off);
 const s=anEl(g,'path',{d,fill:'none',stroke:'#fffaf0','stroke-width':4.5,'stroke-linecap':'round','stroke-dasharray':'40','stroke-dashoffset':'40',opacity:.9});const e=anEl(g,'path',{d,fill:'none',stroke:form==='klaue'?'#7a1410':'#2b1e16','stroke-width':2.2,'stroke-linecap':'round','stroke-dasharray':'40','stroke-dashoffset':'40'});
 setTimeout(()=>anLauf(420,t=>{const o=(40*(1-Math.min(1,t*2.2))).toFixed(1);e.setAttribute('stroke-dashoffset',o);if(s)s.setAttribute('stroke-dashoffset',o);const op=t>.6?(1-(t-.6)/.4).toFixed(2):'1';e.setAttribute('opacity',op);if(s)s.setAttribute('opacity',op)},()=>{e.remove();if(s)s.remove()}),i*80)}}
function anVorstoss(g,von,nach,o){/* Bewegungslinien vom Angreifer zum Ziel */const d=Math.hypot(nach[0]-von[0],nach[1]-von[1])||1,ux=(nach[0]-von[0])/d,uy=(nach[1]-von[1])/d;const a=[von[0]+ux*16,von[1]+uy*16],b=[nach[0]-ux*14,nach[1]-uy*14];
 const n=o.n||2;for(let i=0;i<n;i++){const px=-uy*(i-(n-1)/2)*5,py=ux*(i-(n-1)/2)*5;const l=anEl(g,'path',{d:'M'+(a[0]+px).toFixed(1)+' '+(a[1]+py).toFixed(1)+' L'+(a[0]+px).toFixed(1)+' '+(a[1]+py).toFixed(1),stroke:o.farbe||'#2b1e16','stroke-width':o.w||1.4,'stroke-linecap':'round',fill:'none',opacity:.75});
  anLauf(o.ms||380,t=>{const e=anEase(t),f=Math.max(0,e-(o.len||.35)),hx=a[0]+(b[0]-a[0])*e+px,hy=a[1]+(b[1]-a[1])*e+py,tx=a[0]+(b[0]-a[0])*f+px,ty=a[1]+(b[1]-a[1])*f+py;l.setAttribute('d','M'+tx.toFixed(1)+' '+ty.toFixed(1)+' L'+hx.toFixed(1)+' '+hy.toFixed(1));if(t>.8)l.setAttribute('opacity',(.75*(1-t)/.2).toFixed(2))},()=>l.remove())}
 if(o.staub)for(let k=0;k<6;k++)setTimeout(()=>anStaub(g,[a[0]+(b[0]-a[0])*k/6,a[1]+(b[1]-a[1])*k/6],false,'#b79d68'),k*50)}
function anBlitz(g,p,farbe,txt){const c=anEl(g,'circle',{cx:p[0],cy:p[1],r:18,fill:'none',stroke:farbe,'stroke-width':4,opacity:.9});anLauf(520,t=>{c.setAttribute('r',(18+8*t).toFixed(1));c.setAttribute('opacity',(.9*(1-t)).toFixed(2))},()=>c.remove());
 if(txt){const x=anEl(g,'text',{x:p[0],y:p[1]-20,'font-size':12,'font-weight':700,'text-anchor':'middle',fill:farbe,stroke:'#fffaf0','stroke-width':3,'paint-order':'stroke','font-family':'Inter,sans-serif'});x.textContent=txt;anLauf(1100,t=>{x.setAttribute('y',(p[1]-20-14*t).toFixed(1));x.setAttribute('opacity',(t<.7?1:1-(t-.7)/.3).toFixed(2))},()=>x.remove())}}
function anWelle(g,p,farbe){for(let i=0;i<2;i++){const c=anEl(g,'circle',{cx:p[0],cy:p[1],r:4,fill:farbe,'fill-opacity':.25,stroke:farbe,'stroke-width':2});setTimeout(()=>anLauf(700,t=>{c.setAttribute('r',(4+20*t).toFixed(1));c.setAttribute('opacity',(1-t).toFixed(2))},()=>c.remove()),i*180)}}
function anAbspielen(e,V){const g=anLayer();if(!g)return;const P=(id,alt)=>{const p=V.pos[id]||(alt&&alt.length===2?alt:null);return p?fdC(p[0],p[1]):null};const a=e.a&&P(e.a,e.pa),z=e.z?P(e.z,e.pz):e.zf?fdC(...fdPar(e.zf)):null;
 if(e.art==='atk'){if(!a||!z)return;const end=b=>anStaub(g,b,e.g==='belagerung');switch(e.g){
  case 'bogen':return anGeschoss(g,a,z,{n:5,bogen:.28,ms:720,form:'pfeil',streu:14,versatz:60,ende:end});
  case 'armbrust':return anGeschoss(g,a,z,{n:3,bogen:.04,ms:420,form:'bolzen',streu:8,versatz:90,ende:end});
  case 'belagerung':return anGeschoss(g,a,z,{n:1,bogen:.45,ms:950,form:'stein',streu:4,ende:b=>anStaub(g,b,true)});
  case 'magie':return anGeschoss(g,a,z,{n:1,bogen:.08,ms:620,form:'magie',streu:2,ende:b=>anWelle(g,b,'#8a3ccf')});
  case 'speer':anVorstoss(g,a,z,{n:3,ms:300,len:.5,w:1.8});return setTimeout(()=>anHieb(g,z,'stoss'),260);
  case 'kavallerie':anVorstoss(g,a,z,{n:2,ms:420,len:.6,staub:1,w:1.6});return setTimeout(()=>anHieb(g,z),380);
  case 'flieger':{const d=Math.hypot(z[0]-a[0],z[1]-a[1]);return anGeschoss(g,a,z,{n:1,bogen:.35,ms:600,form:'bolzen',streu:0,ende:()=>anHieb(g,z,'klaue')})}
  case 'bestie':anVorstoss(g,a,z,{n:1,ms:300,len:.4,w:2.2});return setTimeout(()=>anHieb(g,z,'klaue'),260);
  default:anVorstoss(g,a,z,{n:2,ms:320});return setTimeout(()=>anHieb(g,z),280)}}
 if(e.art==='treffer'){if(!z)return;const t=setTimeout(()=>{if(e.vz>0||e.krit)anBlitz(g,z,e.krit?'#d6a72c':'#c0201a',e.vz>0?'−'+e.vz:'Krit')},150);return}
 if(e.art==='zauber'){if(!z)return;if(a&&a!==z)anGeschoss(g,a,z,{n:1,bogen:.05,ms:500,form:'magie',streu:0,ende:b=>anWelle(g,b,e.gut?'#2f6b4f':'#8a3ccf')});else anWelle(g,z,e.gut?'#2f6b4f':'#8a3ccf');return}
 if(e.art==='flaeche'){for(const f of e.felder||[])setTimeout(()=>anWelle(g,fdC(f[0],f[1]),'#c8541f'),Math.random()*200);return}
 if(e.art==='bau'){if(!z)return;anStaub(g,z,true,'#6b5a45');if(e.einsturz)for(let i=0;i<3;i++)setTimeout(()=>anStaub(g,[z[0]+(Math.random()-.5)*16,z[1]+(Math.random()-.5)*16],true,'#4a3a2a'),120*i)}}
function anPruefen(){const E=fdE();if(!E||E.mode!=='ka')return;const V=kaV(E.bid);if(!V)return;const L=V.sl?((V.L||{}).an||[]):(((V.L||{}).an)||[]);if(!L.length)return;
 const jetzt=V.sl?Date.now():((V1119.pub||{}).t||Date.now());const neu=L.filter(e=>!V1126.seen.has(e.id));for(const e of neu)V1126.seen.add(e.id);if(!V1126.an||E.anSeed!==E.bid)return void(E.anSeed=E.bid);
 let k=0;for(const e of neu){if(jetzt-e.t>20000)continue;if(V.sl&&V1122.anz.spAns&&e.z&&!kaAnsicht(E).tok.some(t=>t.id===e.z))continue;const d=e.art==='treffer'?700:0;setTimeout(()=>anAbspielen(e,kaAnsicht(E)||V),k*90+d);k++}}
/* nach jedem Zeichnen prüfen (SL: sofort nach der Aktion; Spieler: nach dem Laden der Veröffentlichung) */
{const _n=fdNeuZeichnen;fdNeuZeichnen=function(){const r=_n.apply(this,arguments);try{const E=fdE();if(E&&E.mode==='ka')requestAnimationFrame(()=>{anLayer();anPruefen()})}catch(e){}return r}}
/* Beim Öffnen vorhandene Ereignisse nicht nachspielen */
{const _o=kaOffen;kaOffen=function(bid){const V=kaV(bid);if(V){const L=V.sl?((V.L||{}).an||[]):(((V.L||{}).an)||[]);for(const e of L)V1126.seen.add(e.id)}_o.apply(this,arguments);const E=fdE();if(E)E.anSeed=bid;
 const t=document.querySelector('#fdEd .fd-tools');if(t)t.insertAdjacentHTML('beforeend','<button data-an="1" class="'+(V1126.an?'on':'')+'" title="Angriffsanimationen an/aus (je Gerät)">Anim.</button>')}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#fdEd [data-an]');if(!b)return;V1126.an=!V1126.an;try{localStorage.setItem('swLsAnim',V1126.an?'1':'0')}catch(x){}b.classList.toggle('on',V1126.an);status('Angriffsanimationen '+(V1126.an?'an':'aus')+'.')});
/* kaSeite setzt die Schalterfarben neu – Anim.-Knopf unberührt lassen */
{const _s=kaSeite;kaSeite=function(){_s.apply(this,arguments);const b=document.querySelector('#fdEd [data-an]');if(b)b.classList.toggle('on',!!V1126.an)}}
