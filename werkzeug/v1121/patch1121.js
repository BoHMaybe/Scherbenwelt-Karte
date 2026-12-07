
/* ================================================================ V11.21 · Live-Schlachten, Etappe 3: Aufstellung; Editor-Ergänzungen
   Editor: animierte Hintergründe (GIF, animiertes WebP/PNG unverändert bis 10 MB), Rastergröße und -versatz zum Bild, Breite × Höhe im Editor,
   Rastersichtbarkeit, Radierer teilt Linien (Mauern verschwinden), „Ganze Anlage entfernen“, Wetter (Tag/Dämmerung/Nacht, Regen, Sturm, Nebel, Asche, Funken)
   als dezente Ebene über der Karte für alle live, Spieleransicht für die SL.
   Aufstellung: Tokens je Icon (Scaling), Spieler stellen eigene Einheiten in den Startzonen ihrer Seite auf (1 je Feld), SL überall; Helden an Einheiten,
   „Automatisch aufstellen“ (Nahkampf vorn, Fernkampf hinten), Fertig-Meldung. Gegner bleiben Spielern bis Schlachtbeginn verborgen. */
const V1121={mein:{},schreibT:{},wetter:null};
/* ---------------- Hintergrund: Animationen unverändert hochladen */
async function fdAnimiert(file){try{const b=new Uint8Array(await file.slice(0,Math.min(file.size,4e6)).arrayBuffer());
 if(file.type==='image/gif'||/\.gif$/i.test(file.name)){let n=0;for(let i=0;i<b.length-2;i++)if(b[i]===0x21&&b[i+1]===0xF9&&b[i+2]===0x04){if(++n>1)return true}return false}
 const s=new TextDecoder('latin1').decode(b.subarray(0,Math.min(b.length,400000)));if(file.type==='image/webp'||/\.webp$/i.test(file.name))return s.indexOf('ANIM')>=0;
 if(file.type==='image/png'||/\.a?png$/i.test(file.name))return s.indexOf('acTL')>=0;return false}catch(e){return false}}
{const _h=fdBildHoch;fdBildHoch=async function(B,file){if(!(await fdAnimiert(file)))return _h.apply(this,arguments);if(sbMode()!=='sl'){status('Hintergrundbilder nur online mit SL-Schlüssel.',true);return}
 const R=lvR(),max=R.bildMaxAnim||10485760;if(file.size>max){status('Animation zu groß ('+(file.size/1048576).toFixed(1)+' MB, höchstens '+Math.round(max/1048576)+' MB).',true);return}
 try{const ext=(/\.(gif|webp|png|apng)$/i.exec(file.name)||[0,'gif'])[1].toLowerCase(),b64=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(String(fr.result).split(',')[1]);fr.readAsDataURL(file)});
  const path='schlachten/bilder/'+B.id+'-'+Date.now().toString(36)+'.'+(ext==='apng'?'png':ext);const r=await swApi(V1115_T,path,{method:'PUT',body:JSON.stringify({message:'Schlachtfeld-Hintergrund (Animation) · Spielleitung',content:b64})});if(!r.ok)throw new Error('HTTP '+r.status);
  V1120.img[path]=URL.createObjectURL(file);fdAendern(B,F=>{F.bg={p:path,x:0,y:0,s:1,o:0.9,anim:1}});status('Animierter Hintergrund gespeichert ('+(file.size/1048576).toFixed(1)+' MB, unverändert).')}catch(e){status('Hintergrund nicht gespeichert: '+(e.message||e),true)}}}
/* ---------------- Zeichnen: Hintergrund als eigene Ebene (Animation läuft weiter), Rastersichtbarkeit, Nacht-Tönung der Vorschau */
{const _s=fdSvg;fdSvg=function(F,opt){let h=_s.apply(this,arguments);opt=opt||{};
 if(F.gridO!=null)h=h.replace('<g fill="none" stroke="#6b5434" stroke-width=".6" opacity=".5">','<g fill="none" stroke="#6b5434" stroke-width=".6" opacity="'+(+F.gridO)+'">');
 if(opt.ohneBg){h=h.replace(/<rect x="0" y="0" width="[\d.]+" height="[\d.]+" fill="#efe3c0"\/><rect x="0" y="0" width="[\d.]+" height="[\d.]+" fill="#efe3c0" filter="url\(#fdPaper\)"\/>/,'').replace(/<image [^>]*\/>/,'')}
 if(opt.mini&&F.wetter){const [BW,BH]=fdBW(F),z=F.wetter.zeit;if(z==='nacht'||z==='daemmerung')h+='<rect x="0" y="0" width="'+BW.toFixed(0)+'" height="'+BH.toFixed(0)+'" fill="'+(z==='nacht'?'rgba(8,16,40,.38)':'rgba(120,60,90,.15)')+'"/>';
  if(+F.wetter.nebel)h+='<rect x="0" y="0" width="'+BW.toFixed(0)+'" height="'+BH.toFixed(0)+'" fill="rgba(235,235,230,'+(0.08*F.wetter.nebel).toFixed(2)+')"/>'}
 return h}}
{const _m=fdMini;fdMini=function(F,opt){return _m(F,Object.assign({},opt||{},{mini:true}))}}
function fdBgSvg(F){const [BW,BH]=fdBW(F);let h='<rect x="0" y="0" width="'+BW.toFixed(0)+'" height="'+BH.toFixed(0)+'" fill="#efe3c0"/><rect x="0" y="0" width="'+BW.toFixed(0)+'" height="'+BH.toFixed(0)+'" fill="#efe3c0" filter="url(#fdPaper)"/>';
 if(F.bg&&F.bg.p){const u=fdBild(F.bg.p);if(u)h+='<image href="'+u+'" x="'+(+F.bg.x||0)+'" y="'+(+F.bg.y||0)+'" width="'+(BW*(+F.bg.s||1)).toFixed(0)+'" height="'+(BH*(+F.bg.s||1)).toFixed(0)+'" preserveAspectRatio="xMidYMid slice" opacity="'+(F.bg.o??0.9)+'"/>'}return h}
function fdZeichneIn(sv,F,opt,vb){/* Gerüst einmal anlegen; Hintergrund nur bei Änderung neu, damit Animationen weiterlaufen */
 if(!sv.querySelector('#fdBgL'))sv.innerHTML='<defs><filter id="fdPaper"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" seed="7"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .35  0 0 0 0 .18  0 0 0 .16 0"/><feComposite in2="SourceGraphic" operator="in"/></filter></defs><g id="fdBgL"></g><g id="fdInh"></g>';
 sv.setAttribute('viewBox',vb.map(v=>v.toFixed(1)).join(' '));const bg=sv.querySelector('#fdBgL'),key=JSON.stringify([F.gr,F.bg,F.bg&&V1120.img[F.bg.p]?1:0]);if(bg.dataset.k!==key){bg.innerHTML=fdBgSvg(F);bg.dataset.k=key}
 sv.querySelector('#fdInh').innerHTML=fdSvg(F,Object.assign({},opt,{ohneBg:true}))+(opt.extra||'')}
fdNeuZeichnen=function(){cancelAnimationFrame(V1120.raf);V1120.raf=requestAnimationFrame(()=>{const E=fdE();if(!E)return;const sv=$('fdSvg');if(!sv)return;
 if(E.mode==='au')return auZeichnen(E,sv);
 if(E.nur){const P=lvB(E.bid);if(!P||!P.feld)return;fdZeichneIn(sv,Object.assign({frei:1},P.feld),{sl:false,sides:P.seiten},E.vb);fdWetterSync();return}
 const B=lvB(E.bid);if(!B)return;const F=fdF(B);fdZeichneIn(sv,F,{sl:!E.spAns,sel:E.sel,vorschau:E.prev,sides:B.seiten},E.vb);
 document.querySelectorAll('#fdEd [data-fdt]').forEach(b=>b.classList.toggle('on',b.dataset.fdt===E.tool));fdWetterSync()})};
/* ---------------- Radierer teilt Linien; Anlagen als Gruppe */
function fdLiTeilen(F,k){let n=0;for(let z=0;z<50;z++){const j=F.li.findIndex(l=>l.p.some(p=>fdKey(p[0],p[1])===k));if(j<0)break;const l=F.li[j],idx=l.p.findIndex(p=>fdKey(p[0],p[1])===k),neu=[];
 if(l.zu){const P=l.p.slice(idx+1).concat(l.p.slice(0,idx));if(P.length>=2)neu.push(Object.assign({},l,{p:P,zu:0}))}else{const a=l.p.slice(0,idx),b=l.p.slice(idx+1);if(a.length>=2)neu.push(Object.assign({},l,{p:a}));if(b.length>=2)neu.push(Object.assign({},l,{p:b}))}
 F.li.splice(j,1,...neu);n++}return n}
function fdGruppeWeg(F,g){if(!g)return 0;let n=0;for(const [k,o] of Object.entries(F.ob))if(o.g===g){delete F.ob[k];n++}const L=F.li.length;F.li=F.li.filter(l=>l.g!==g);return n+L-F.li.length}
{const _m=fdMalen;fdMalen=function(B,c,r){const E=fdE();if(!E||E.tool!=='radier')return _m.apply(this,arguments);const F=fdF(B),k=fdKey(c,r);if(E.drag&&E.drag.done.has(k))return;if(E.drag)E.drag.done.add(k);
 if(E.radG){const g=(F.ob[k]&&F.ob[k].g)||((F.li.find(l=>l.g&&l.p.some(p=>fdKey(p[0],p[1])===k))||{}).g);if(g){fdGruppeWeg(F,g);fdNeuZeichnen();return}}
 if(F.ob[k])delete F.ob[k];else if(F.li.some(l=>l.p.some(p=>fdKey(p[0],p[1])===k)))fdLiTeilen(F,k);else if(F.fl[k])delete F.fl[k];else delete F.zo[k];fdNeuZeichnen()}}
{const _v=fdVorlage;fdVorlage=function(B){const F=fdF(B),vor=JSON.stringify(F.ob),nLi=F.li.length;_v.apply(this,arguments);const F2=fdF(B);if(F2.li.length===nLi&&JSON.stringify(F2.ob)===vor)return;
 const g=F2.gid=(F2.gid||0)+1,alt=JSON.parse(vor);for(const [k,o] of Object.entries(F2.ob))if(JSON.stringify(alt[k])!==JSON.stringify(o))o.g=g;for(let i=nLi;i<F2.li.length;i++)F2.li[i].g=g}}
/* ---------------- Seitenleiste: Raster, Wetter, Gruppe, Spieleransicht */
function fdWetterW(F){return Object.assign({zeit:'tag',regen:0,sturm:0,nebel:0,asche:0,funken:0},F.wetter||{})}
function fdWetterHtml(F){const R=lvR(),W=fdWetterW(F),Wd=R.wetter||{zeit:[],fx:[],stufen:[]};
 return '<div class="fd-h">Wetter (live für alle)</div><div class="fd-row">Tageszeit <select data-fdw="zeit">'+Wd.zeit.map(([k,n])=>'<option value="'+k+'"'+(W.zeit===k?' selected':'')+'>'+n+'</option>').join('')+'</select></div>'
  +Wd.fx.map(([k,n])=>'<div class="fd-row">'+n+' <select data-fdw="'+k+'">'+Wd.stufen.map((s,i)=>'<option value="'+i+'"'+(+W[k]===i?' selected':'')+'>'+s+'</option>').join('')+'</select></div>').join('')
  +'<p class="fd-n">Nacht: Sicht ÷ 4 (Dunkelsicht ÷ 2); Nebel: Sicht höchstens 3 – gilt ab Schlachtbeginn. Übriges Wetter ist nur Darstellung.</p>'}
{const _s=fdSeite;fdSeite=function(){const E0=fdE();if(E0&&E0.mode==='au'){auSeite();return}_s.apply(this,arguments);const E=fdE(),el=$('fdSide');if(!E||!el||E.nur)return;const B=lvB(E.bid),F=fdF(B);let h='';
 if(E.tool==='radier')h+='<label class="fd-c"><input type="checkbox" data-fdx="radG"'+(E.radG?' checked':'')+'> ganze Anlage (Festung, Lager) auf einmal entfernen</label>';
 if(E.sel){const k=fdKey(...E.sel),o=F.ob[k],g=(o&&o.g)||((F.li.find(l=>l.g&&l.p.some(p=>fdKey(p[0],p[1])===k))||{}).g);if(g)h+='<div class="fd-row"><button data-fd="weg-g" data-g="'+g+'">Ganze Anlage entfernen</button></div>'}
 const R=lvR(),bg=F.bg;h+='<div class="fd-h">Raster</div><div class="fd-row">Breite <input type="number" min="8" max="'+R.grMax[0]+'" data-fd="grc" value="'+B.gr[0]+'" style="width:60px"> × Höhe <input type="number" min="6" max="'+R.grMax[1]+'" data-fd="grr" value="'+B.gr[1]+'" style="width:60px"> Felder</div>'
  +'<div class="fd-row">Raster sichtbar <select data-fd="grido">'+[[0,'aus'],[0.25,'schwach'],[0.5,'normal'],[0.85,'kräftig']].map(([v,n])=>'<option value="'+v+'"'+(+(F.gridO??0.5)===v?' selected':'')+'>'+n+'</option>').join('')+'</select></div>';
 if(bg)h+='<div class="fd-row">Raster an Bild anpassen: Rastergröße <input type="number" min="20" max="500" step="1" data-fd="rgross" value="'+Math.round(100/(+bg.s||1))+'" style="width:64px"> % · Versatz x <input type="number" step="2" data-fd="rvx" value="'+(-(+bg.x||0))+'" style="width:60px"> y <input type="number" step="2" data-fd="rvy" value="'+(-(+bg.y||0))+'" style="width:60px"></div>';
 h+=fdWetterHtml(F)+'<div class="fd-h">Ansicht</div><label class="fd-c"><input type="checkbox" data-fdx="spAns"'+(E.spAns?' checked':'')+'> so anzeigen, wie Spieler es sehen</label>';
 el.insertAdjacentHTML('beforeend',h)}}
{const _a=fdAktion;fdAktion=function(d,el){const E=fdE();if(!E||E.nur)return _a.apply(this,arguments);const B=lvB(E.bid);if(!B)return;const R=lvR();
 if(d.fd==='weg-g'){const g=+d.g;fdAendern(B,F=>{const n=fdGruppeWeg(F,g);status(n+' Teile der Anlage entfernt.')});E.sel=null;fdSeite();return}
 if(d.fd==='grc'||d.fd==='grr'){const i=d.fd==='grc'?0:1,v=Math.max(i?6:8,Math.min(R.grMax[i],Math.round(+el.value||B.gr[i])));fdAendern(B,F=>{B.gr[i]=v;F.gr=B.gr.slice()});const [BW,BH]=fdBW(fdF(B));E.vb=[0,0,BW,BH];return fdNeuZeichnen()}
 if(d.fd==='grido')return fdAendern(B,F=>{F.gridO=+el.value},true);
 if(d.fd==='rgross')return fdAendern(B,F=>{if(F.bg)F.bg.s=Math.round(100/Math.max(20,Math.min(500,+el.value||100))*1000)/1000},true);
 if(d.fd==='rvx'||d.fd==='rvy')return fdAendern(B,F=>{if(F.bg)F.bg[d.fd==='rvx'?'x':'y']=-(+el.value||0)},true);
 return _a.apply(this,arguments)}}
document.addEventListener('change',e=>{const ov=$('fdEd');if(!ov||!ov.contains(e.target))return;const t=e.target,d=t.dataset,E=fdE();if(!E)return;
 if(d.fdx){E[d.fdx]=t.checked?1:0;fdNeuZeichnen();return}
 if(d.fdw){const B=lvB(E.bid);if(!B||!sbSl())return;fdAendern(B,F=>{F.wetter=fdWetterW(F);F.wetter[d.fdw]=d.fdw==='zeit'?t.value:+t.value},true);fdWetterSync()}},true);
/* ---------------- Wetter-Ebene (Canvas über dem Schlachtfeld; dezent) */
function fdWetterAktuell(){const E=fdE();if(!E)return null;const B=lvB(E.bid);if(!B)return null;const F=E.nur||!sbSl()?(B.feld||{}):fdF(B);return fdWetterW(F)}
function fdWetterSync(){const bd=document.querySelector('#fdEd .fd-board');if(!bd)return;let cv=bd.querySelector('canvas.fd-wetter');if(!cv){cv=document.createElement('canvas');cv.className='fd-wetter';bd.appendChild(cv);fdWetterLauf(cv)}}
function fdWetterLauf(cv){const P={regen:[],asche:[],funken:[],nebel:[]};let blitz=0,naechst=performance.now()+9000,last=performance.now();
 const neu=(k,w,h,an)=>{const r=Math.random;if(k==='regen')return {x:r()*w*1.3-w*0.15,y:an?r()*h:-20,v:520+r()*260,l:9+r()*8};if(k==='asche')return {x:r()*w,y:an?r()*h:-8,v:18+r()*22,s:0.8+r()*1.8,p:r()*6.28,a:0.35+r()*0.35};
  if(k==='funken')return {x:r()*w,y:an?r()*h:-8,v:22+r()*40,s:0.8+r()*1.6,p:r()*6.28,a:0.5+r()*0.5};return {x:r()*w,y:r()*h,r:120+r()*160,v:6+r()*10,a:0.05+r()*0.05}};
 function frame(t){if(!cv.isConnected)return;const W=fdWetterAktuell();const dpr=Math.min(2,window.devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight;if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}
  const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);const dt=Math.min(0.05,(t-last)/1000);last=t;if(!W){requestAnimationFrame(frame);return}
  const wind=(+W.sturm||0)*0.32,need={regen:Math.round(55*(+W.regen||0)+45*(+W.sturm||0)),asche:Math.round(36*(+W.asche||0)),funken:Math.round(18*(+W.funken||0)),nebel:Math.round(4*(+W.nebel||0))};
  for(const k in P){while(P[k].length<need[k])P[k].push(neu(k,w,h,true));if(P[k].length>need[k])P[k].length=need[k]}
  if(W.zeit==='nacht'){g.fillStyle='rgba(8,16,40,.40)';g.fillRect(0,0,w,h)}else if(W.zeit==='daemmerung'){const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(90,50,110,.20)');gr.addColorStop(1,'rgba(200,110,60,.12)');g.fillStyle=gr;g.fillRect(0,0,w,h)}
  for(const n of P.nebel){n.x+=n.v*dt*(1+wind*3);if(n.x-n.r>w)n.x=-n.r;const gr=g.createRadialGradient(n.x,n.y,0,n.x,n.y,n.r);gr.addColorStop(0,'rgba(236,236,230,'+(n.a*1.6).toFixed(3)+')');gr.addColorStop(1,'rgba(236,236,230,0)');g.fillStyle=gr;g.fillRect(n.x-n.r,n.y-n.r,2*n.r,2*n.r)}
  if(+W.nebel){g.fillStyle='rgba(232,232,226,'+(0.05*W.nebel).toFixed(3)+')';g.fillRect(0,0,w,h)}
  if(P.regen.length){g.strokeStyle='rgba(205,218,232,'+(W.zeit==='nacht'?0.28:0.36)+')';g.lineWidth=1;g.beginPath();for(const d of P.regen){d.y+=d.v*dt;d.x+=d.v*dt*(0.12+wind);if(d.y>h+20||d.x>w+40)Object.assign(d,neu('regen',w,h,false));g.moveTo(d.x,d.y);g.lineTo(d.x-d.l*(0.12+wind),d.y-d.l)}g.stroke()}
  for(const a of P.asche){a.p+=dt;a.y+=a.v*dt;a.x+=Math.sin(a.p)*8*dt+wind*40*dt;if(a.y>h+8)Object.assign(a,neu('asche',w,h,false));g.fillStyle='rgba(80,76,72,'+a.a.toFixed(2)+')';g.beginPath();g.arc(a.x,a.y,a.s,0,6.283);g.fill()}
  for(const f of P.funken){f.p+=dt*3;f.y+=f.v*dt;f.x+=Math.sin(f.p)*14*dt+wind*50*dt;if(f.y>h+8)Object.assign(f,neu('funken',w,h,false));const fl=0.55+0.45*Math.sin(f.p*2.3),gr=g.createRadialGradient(f.x,f.y,0,f.x,f.y,f.s*4);
   gr.addColorStop(0,'rgba(255,190,90,'+(f.a*fl).toFixed(2)+')');gr.addColorStop(1,'rgba(255,120,30,0)');g.fillStyle=gr;g.fillRect(f.x-f.s*4,f.y-f.s*4,f.s*8,f.s*8)}
  if(+W.sturm){if(t>naechst){blitz=1;naechst=t+7000+Math.random()*12000/(+W.sturm)}if(blitz>0){g.fillStyle='rgba(235,240,255,'+(0.10*blitz*(+W.sturm)/2).toFixed(3)+')';g.fillRect(0,0,w,h);blitz-=dt*4}}
  requestAnimationFrame(frame)}
 requestAnimationFrame(frame)}
/* ---------------- Aufstellung: Tokens */
function auTokens(B){const out=[],cnt={},alt=new Map((B.tok||[]).map(t=>[t.id,t]));
 for(const t of B.teil){if(!(t.s>=0&&t.s<B.seiten.length))continue;const F=sbFind(t.key),name=F.o?sbName(F.kind,F.o):t.key;
  for(const g of lvArten(t,B)){for(let i=0;i<g.ic;i++){const k=t.s+'|'+g.ai;cnt[k]=(cnt[k]||0)+1;out.push({id:t.key+'|'+g.ai+'|'+i,key:t.key,ai:g.ai,nr:cnt[k],s:t.s,K:Math.round(g.K/g.ic),f:Math.round(g.f*1000)/1000,n:name,hid:t.hid?1:0})}}}
 return out}
function auDarf(B,tok,ich){if(!tok)return false;if(sbSl())return true;const t=B.teil?B.teil.find(z=>z.key===tok.key):null;const own=tok.own!=null?tok.own:lvOwner(tok.key),fu=tok.fu!=null?tok.fu:(t&&t.fu);return own===ich||fu===ich}
function auSpSeite(B){return (B.seiten||[]).findIndex(s=>s.sp)}
function auFeldFrei(pos,c,r,ohne){const k=c+','+r;for(const [id,p] of Object.entries(pos))if(id!==ohne&&p&&p[0]===c&&p[1]===r)return false;return true}
function auZoneOk(F,side,c,r){return F&&F.zo&&F.zo[fdKey(c,r)]===side}
/* Sicht des Spielers: Tokens, Positionen und Helden aus der Veröffentlichung, eigene lokale Änderungen darüber */
function auSicht(bid){const B=lvB(bid);if(!B)return null;if(sbSl())return {B,tok:B.tok||[],pos:B.pos||(B.pos={}),held:B.held||(B.held=[]),fertig:B.fertig||(B.fertig={}),F:fdF(B)};
 const A=B.au||{tok:[],pos:{},held:[],fertig:{}},m=V1121.mein[bid];const pos=Object.assign({},A.pos||{});let held=(A.held||[]).slice();const ich=v1095Ich();
 if(m){for(const [id,p] of Object.entries(m.pos))pos[id]=p;held=held.filter(h=>h.b!==ich).concat(m.held)}
 return {B,tok:A.tok||[],pos,held,fertig:Object.assign({},A.fertig||{},m&&m.fertig!=null?{[ich]:m.fertig}:{}),F:Object.assign({frei:1},B.feld||{gr:B.gr,fl:{},li:[],ob:{},zo:{}})}}
function auMein(bid){const ich=v1095Ich(),S=auSicht(bid);if(!V1121.mein[bid]){const pos={};for(const t of S.tok)if(auDarf(S.B,t,ich))pos[t.id]=S.pos[t.id]||null;V1121.mein[bid]={pos,held:S.held.filter(h=>h.b===ich),fertig:(S.fertig||{})[ich]?1:0}}return V1121.mein[bid]}
function auSchreiben(bid){if(sbSl())return;clearTimeout(V1121.schreibT[bid]);V1121.schreibT[bid]=setTimeout(async()=>{const m=V1121.mein[bid],ich=v1095Ich();if(!m||!ich)return;const tt=Date.now();
 try{await v1097Mod(V1115_T,'schlachten/'+ich+'.json',sbTok(),o=>{o=o&&o.b?o:{v:1,b:{}};o.lv=o.lv||{};const e=o.lv[bid]=o.lv[bid]||{x:{}};e.au={pos:m.pos,held:m.held,fertig:m.fertig,t:tt};o.t=tt;return o},'Aufstellung · '+v1095Wer());m.t=tt}catch(e){status('Aufstellung nicht gespeichert: '+(e.message||e),true)}},700)}
/* SL übernimmt Aufstellungen der Spieler (Momentaufnahme je Spieler; Zone und Belegung werden geprüft) */
function auUebernehmen(ben,lv){const D=sbD();let n=0;for(const [bid,e] of Object.entries(lv||{})){const B=(D.lv||[]).find(b=>b.id===bid);if(!B||B.status!=='aufstellung'||!e||!e.au)continue;const a=e.au,tt=+(a.t||0);B.xa=B.xa||{};if((B.xa['au|'+ben]||0)>=tt)continue;B.xa['au|'+ben]=tt;
 const F=fdF(B),sp=auSpSeite(B);B.pos=B.pos||{};B.held=B.held||[];B.fertig=B.fertig||{};const meine=new Set((B.tok||[]).filter(t=>t.s===sp&&!t.hid&&(lvOwner(t.key)===ben||(B.teil.find(z=>z.key===t.key)||{}).fu===ben)).map(t=>t.id));
 for(const id of meine){const p=(a.pos||{})[id];if(!p){if(B.pos[id]){delete B.pos[id];n++}continue}const [c,r]=p;if(!auZoneOk(F,sp,c,r)||!auFeldFrei(B.pos,c,r,id))continue;const alt=B.pos[id];if(!alt||alt[0]!==c||alt[1]!==r){B.pos[id]=[c,r];n++}}
 const hneu=(a.held||[]).filter(h=>h&&meine.has(h.an)).slice(0,20).map(h=>({id:String(h.id||'').slice(0,40)||('h'+Math.random().toString(36).slice(2,8)),n:String(h.n||'Held').slice(0,60),kl:String(h.kl||'').slice(0,30),st:Math.max(1,Math.min(20,+h.st||1)),an:h.an,b:ben}));
 const halt=JSON.stringify(B.held.filter(h=>h.b===ben));if(halt!==JSON.stringify(hneu)){B.held=B.held.filter(h=>h.b!==ben).concat(hneu);n++}
 const f=a.fertig?1:0;if((B.fertig[ben]?1:0)!==f){if(f)B.fertig[ben]=1;else delete B.fertig[ben];n++}}return n}
{const _u=lvUebernehmen;lvUebernehmen=function(ben,lv){return _u.apply(this,arguments)+auUebernehmen(ben,lv)}}
lvSlTick=async function(){const D=sbD();if(sbMode()!=='sl'||!(D.lv||[]).some(b=>b.status==='vorbereitung'||b.status==='aufstellung'))return false;let L;try{L=await swDir(V1115_T,'schlachten')}catch(e){return false}let n=0;
 for(const f of L){const m=/^(.+)\.json$/.exec(f.name||'');if(!m||m[1]==='sl'||m[1]==='live')continue;if(V1119.shas[f.name]===f.sha)continue;try{const o=await sbGet('schlachten/'+f.name);V1119.shas[f.name]=f.sha;if(o&&o.lv)n+=lvUebernehmen(m[1],o.lv)}catch(e){}}
 if(n){v7Dirty++;await lvPubWrite();status('Änderungen der Spieler übernommen ('+n+') – Arbeitsstand speichern.');try{const E=fdE();if(E&&E.mode==='au'){fdNeuZeichnen();auSeite()}}catch(e){}}return n>0};
/* Veröffentlichung: in der Aufstellung nur Tokens, Positionen und Helden der Spielerseite (ohne verborgene) */
{const _p=lvPubB;lvPubB=function(B){const o=_p.apply(this,arguments);if(B.status==='aufstellung'||B.status==='laeuft'){const sp=auSpSeite(B),T=(B.tok||[]).filter(t=>t.s===sp&&!t.hid),ids=new Set(T.map(t=>t.id)),pos={};
 for(const [id,p] of Object.entries(B.pos||{}))if(ids.has(id))pos[id]=p;o.au={tok:T.map(t=>Object.assign({},t,{own:lvOwner(t.key),fu:(B.teil.find(z=>z.key===t.key)||{}).fu||'SL'})),pos,held:(B.held||[]).filter(h=>ids.has(h.an)),fertig:B.fertig||{}}}
 if(B.feld&&B.feld.wetter&&o.feld)o.feld.wetter=B.feld.wetter;if(B.feld&&o.feld&&B.feld.gridO!=null)o.feld.gridO=B.feld.gridO;return o}}
/* ---------------- Aufstellung: Ansicht (SL und Spieler) */
function auOffen(bid){const S=auSicht(bid);if(!S)return;if(!sbSl())auMein(bid);const [BW,BH]=fdBW(S.F);let el=$('fdEd');if(el)el.remove();
 V1120.E={bid,mode:'au',tool:'au',vb:[0,0,BW,BH],ptr:new Map(),undo:[],redo:[],v:{},sel:null,namen:0,spAns:0};el=document.createElement('div');el.id='fdEd';el.className='fd-ov';
 el.innerHTML='<div class="fd-top"><b>Aufstellung · '+esc(S.B.name)+'</b><span class="fd-sp"></span><button data-fdt="au" title="Aufstellen">➤ Aufstellen</button><button data-fdt="hand" title="Verschieben">✥</button><button data-au="namen">Namen</button><button data-fd="zoomp">+</button><button data-fd="zoomm">−</button><button data-fd="fit">Ganz</button><button data-fd="zu">Schließen</button></div>'
  +'<div class="fd-main"><div class="fd-board"><svg id="fdSvg" xmlns="http://www.w3.org/2000/svg"></svg><div class="fd-info" id="fdInfo"></div></div><div class="fd-side" id="fdSide"></div></div>';
 document.body.appendChild(el);const sv=$('fdSvg');sv.addEventListener('pointerdown',fdDown);sv.addEventListener('pointermove',fdMove);sv.addEventListener('pointerup',fdUp);sv.addEventListener('pointercancel',fdUp);sv.addEventListener('wheel',fdWheel,{passive:false});sv.addEventListener('contextmenu',e=>e.preventDefault());
 fdNeuZeichnen();auSeite()}
function auTokSvg(t,x,y,o){const R=lvR(),sd=o.sides[t.s],col=lvFarbe(sd?sd.c:t.s),sz=34,ic=(R.icons||[])[t.ai]||'';let h='';
 if(o.sel)h+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(sz*0.64).toFixed(1)+'" fill="none" stroke="#d6a72c" stroke-width="3" stroke-dasharray="5 3"/>';
 h+='<circle cx="'+(x+1.5).toFixed(1)+'" cy="'+(y+2).toFixed(1)+'" r="'+(sz/2)+'" fill="#2b1e16" opacity=".28"/><circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(sz/2)+'" fill="#f4e8c8" stroke="'+col+'" stroke-width="'+(sz*0.11).toFixed(1)+'"/>'
  +'<g transform="translate('+(x-sz*0.33).toFixed(1)+','+(y-sz*0.33).toFixed(1)+') scale('+(sz*0.66/40).toFixed(3)+')">'+ic+'</g>';
 const bx=x+sz*0.34,by=y-sz*0.62;h+='<path d="M'+bx.toFixed(1)+' '+by.toFixed(1)+' h'+(sz*.36).toFixed(1)+' v'+(sz*.32).toFixed(1)+' l-'+(sz*.18).toFixed(1)+' -'+(sz*.08).toFixed(1)+' l-'+(sz*.18).toFixed(1)+' '+(sz*.08).toFixed(1)+' Z" fill="'+col+'" stroke="#2b1e16" stroke-width=".9"/><path d="M'+bx.toFixed(1)+' '+by.toFixed(1)+' v'+(sz*.55).toFixed(1)+'" stroke="#2b1e16" stroke-width="1.2"/>'
  +'<text x="'+(bx+sz*.18).toFixed(1)+'" y="'+(by+sz*.23).toFixed(1)+'" font-size="'+(sz*.25).toFixed(1)+'" font-family="Inter,sans-serif" font-weight="700" fill="#fff" text-anchor="middle">'+t.nr+'</text>';
 if(o.held)h+='<g transform="translate('+(x+sz*0.12).toFixed(1)+','+(y+sz*0.02).toFixed(1)+')"><circle cx="8" cy="8" r="9" fill="#f4e8c8" stroke="#d6a72c" stroke-width="2.2"/><g transform="translate(1.6,1.6) scale(.32)">'+(R.held||'')+'</g></g>';
 if(o.namen)h+='<text x="'+x.toFixed(1)+'" y="'+(y-sz*0.72).toFixed(1)+'" font-size="9" font-family="Inter,sans-serif" font-weight="600" fill="#2b1e16" text-anchor="middle" paint-order="stroke" stroke="#f4e8c8" stroke-width="3">'+esc(t.n)+'</text>';
 if(t.hid&&o.sl)h+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(sz*0.6).toFixed(1)+'" fill="none" stroke="#5b3f86" stroke-width="1.4" stroke-dasharray="3 3"/>';
 return h}
function auZeichnen(E,sv){const S=auSicht(E.bid);if(!S)return;const sl=sbSl()&&!E.spAns,sp=auSpSeite(S.B),ich=v1095Ich();let x='';
 const sichtbar=t=>sl?true:(t.s===sp&&!t.hid);const H=new Set(S.held.map(h=>h.an));
 if(E.selTok){const t=S.tok.find(z=>z.id===E.selTok);if(t&&!S.pos[t.id]){/* erlaubte Felder hervorheben */let g='';const side=t.s;for(const [k,s] of Object.entries(S.F.zo||{}))if(s===side){const [c,r]=fdPar(k);if(auFeldFrei(S.pos,c,r))g+='<polygon points="'+fdPts(c,r)+'"/>'}if(g)x+='<g fill="rgba(214,167,44,.22)" stroke="#d6a72c" stroke-width="1">'+g+'</g>'}}
 for(const t of S.tok){const p=S.pos[t.id];if(!p||!sichtbar(t))continue;const [cx,cy]=fdC(p[0],p[1]);x+=auTokSvg(t,cx,cy,{sides:S.B.seiten,sel:E.selTok===t.id,held:H.has(t.id),namen:E.namen,sl})}
 fdZeichneIn(sv,S.F,{sl,sides:S.B.seiten,sel:E.sel,extra:x},E.vb);fdWetterSync()}
function auTokName(t){return sbArtName(t.ai)+' '+t.nr}
function auSeite(){const E=fdE(),el=$('fdSide');if(!E||!el||E.mode!=='au')return;const S=auSicht(E.bid);if(!S)return;const B=S.B,sl=sbSl(),ich=v1095Ich(),sp=auSpSeite(B),R=lvR();let h='';
 const meine=S.tok.filter(t=>sl?true:(t.s===sp&&!t.hid&&auDarf(B,t,ich)));const offen=meine.filter(t=>!S.pos[t.id]);
 h+='<div class="fd-h">'+(sl?'Alle Einheiten':'Deine Einheiten')+' · '+(meine.length-offen.length)+' von '+meine.length+' aufgestellt</div>';
 h+='<div class="fd-row"><button data-au="auto">Automatisch aufstellen</button>'+(sl?' <button data-au="autonsc">Nicht-Spielerseiten automatisch</button>':'')+'</div>';
 if(!sl){const f=(S.fertig||{})[ich];h+='<div class="fd-row"><button data-au="fertig">'+(f?'Fertig zurücknehmen':'Fertig melden')+'</button>'+(f?' <span class="fd-n">Du hast fertig gemeldet.</span>':'')+'</div>'}
 else{const Sp=swListe();h+='<div class="fd-n">Fertig: '+(Sp.map(p=>esc(p.name)+' '+((B.fertig||{})[p.benutzer]?'✓':'–')).join(' · ')||'–')+'</div><label class="fd-c"><input type="checkbox" data-aux="spAns"'+(E.spAns?' checked':'')+'> so anzeigen, wie Spieler es sehen</label>'}
 if(E.selTok){const t=S.tok.find(z=>z.id===E.selTok);if(t){const p=S.pos[t.id],held=S.held.filter(x=>x.an===t.id);const tw=((B.teil||[]).find(z=>z.key===t.key));
  h+='<div class="fd-h">'+esc(auTokName(t))+'</div><p class="fd-n">'+esc(t.n)+' · '+fmt(t.K)+' Köpfe · f '+sbNum(t.f,2)+(p?' · Feld '+(p[0]+1)+'/'+(p[1]+1):' · in Reserve')+'</p>'
   +(p?'<div class="fd-row"><button data-au="reserve">Zurück in Reserve</button></div>':'<p class="fd-n">Freies Feld in der Startzone antippen.</p>');
  for(const x of held)h+='<div class="fd-row">Held: <b>'+esc(x.n)+'</b> · '+esc(x.kl)+' · Stufe '+x.st+(sl||x.b===ich?' <button data-au="heldweg" data-h="'+esc(x.id)+'">Entfernen</button>':'')+'</div>';
  if(sl||auDarf(B,t,ich))h+='<div class="fd-g">Held anschließen</div><div class="fd-row"><input type="text" data-auh="n" placeholder="Name" style="width:120px"> <select data-auh="kl">'+(R.klassen||[]).map(k=>'<option>'+esc(k)+'</option>').join('')+'</select> Stufe <input type="number" data-auh="st" min="1" max="20" value="5" style="width:52px"> <button data-au="held">Anschließen</button></div>'}}
 const grp=new Map();for(const t of offen){const k=t.key;if(!grp.has(k))grp.set(k,[]);grp.get(k).push(t)}
 h+='<div class="fd-h">Reserve</div>'+(offen.length?'':'<p class="fd-n">Alle aufgestellt.</p>');
 for(const [k,L] of grp){const sd=B.seiten[L[0].s];h+='<div class="fd-g" style="border-left:4px solid '+lvFarbe(sd?sd.c:0)+';padding-left:5px">'+esc(L[0].n)+(sl&&sd?' · '+esc(sd.n):'')+'</div><div class="au-res">'+L.map(t=>'<button class="'+(E.selTok===t.id?'on':'')+'" data-aut="'+esc(t.id)+'" title="'+esc(auTokName(t)+' · '+fmt(t.K)+' Köpfe')+'"><svg viewBox="0 0 40 40">'+((R.icons||[])[t.ai]||'')+'</svg><span>'+t.nr+'</span></button>').join('')+'</div>'}
 if(sl){h+='<div class="fd-h">Wetter</div>'+fdWetterHtml(S.F).replace('<div class="fd-h">Wetter (live für alle)</div>','')}
 el.innerHTML=h}
function auPlatz(bid,id,p){const S=auSicht(bid),B=S.B,t=S.tok.find(z=>z.id===id);if(!t)return false;const sl=sbSl(),ich=v1095Ich();if(!auDarf(B,t,ich))return false;
 if(p){const [c,r]=p;if(!fdIn(S.F,c,r))return false;if(!auFeldFrei(S.pos,c,r,id)){status('Feld besetzt – eine Einheit je Feld.',true);return false}if(!sl&&!auZoneOk(S.F,t.s,c,r)){status('Nur in die Startzone deiner Seite.',true);return false}}
 if(sl){if(p)B.pos[id]=p;else delete B.pos[id];v7Dirty++;lvPubPlan()}else{const m=auMein(bid);m.pos[id]=p||null;auSchreiben(bid)}return true}
function auTap(E,s,e){const S=auSicht(E.bid);if(!S)return;const ich=v1095Ich();const an=(c,r)=>Object.entries(S.pos).find(([id,p])=>p&&p[0]===c&&p[1]===r);
 if(s[0]!==e[0]||s[1]!==e[1]){const q=an(s[0],s[1]);if(q){const t=S.tok.find(z=>z.id===q[0]);if(t&&auDarf(S.B,t,ich)&&auPlatz(E.bid,q[0],e))E.selTok=q[0]}fdNeuZeichnen();auSeite();return}
 const q=an(e[0],e[1]);if(q){const t=S.tok.find(z=>z.id===q[0]);if(t&&(sbSl()||t.s===auSpSeite(S.B))){E.selTok=q[0];fdNeuZeichnen();auSeite();return}}
 if(E.selTok){if(auPlatz(E.bid,E.selTok,e)){const S2=auSicht(E.bid),next=S2.tok.find(t=>!S2.pos[t.id]&&t.key===(S2.tok.find(z=>z.id===E.selTok)||{}).key&&auDarf(S2.B,t,ich)&&(sbSl()||!t.hid));E.selTok=next?next.id:E.selTok}}
 fdNeuZeichnen();auSeite()}
{const _d=fdDown;fdDown=function(ev){const E=fdE();if(!E||E.mode!=='au'||E.tool!=='au')return _d.apply(this,arguments);const sv=$('fdSvg');sv.setPointerCapture(ev.pointerId);E.ptr.set(ev.pointerId,[ev.clientX,ev.clientY]);
 if(E.ptr.size===2){E.drag=null;E.pinch={d:fdPd(E),vb:E.vb.slice(),m:fdPm(E)};return}if(ev.button===1||ev.button===2){E.drag={pan:true,x:ev.clientX,y:ev.clientY,vb:E.vb.slice()};return}
 const [c,r]=fdHex(ev);E.drag={c,r,start:[c,r],au:true}}}
{const _m=fdMove;fdMove=function(ev){const E=fdE();if(!E||E.mode!=='au'||!E.drag||!E.drag.au)return _m.apply(this,arguments);if(E.ptr.has(ev.pointerId))E.ptr.set(ev.pointerId,[ev.clientX,ev.clientY]);const [c,r]=fdHex(ev);E.drag.c=c;E.drag.r=r}}
{const _u=fdUp;fdUp=function(ev){const E=fdE();if(!E||E.mode!=='au')return _u.apply(this,arguments);E.ptr.delete(ev.pointerId);if(E.pinch){if(E.ptr.size<2)E.pinch=null;return}const D=E.drag;E.drag=null;if(!D)return;if(D.pan)return;if(D.au)auTap(E,D.start,[D.c,D.r])}}
function auAuto(bid,nurNsc){const S=auSicht(bid),B=S.B,sl=sbSl(),ich=v1095Ich(),sp=auSpSeite(B);const seiten=nurNsc?B.seiten.map((s,i)=>i).filter(i=>i!==sp):[...new Set(S.tok.filter(t=>sl||auDarf(B,t,ich)).map(t=>t.s))];let n=0,ohne=[];
 for(const side of seiten){const T=S.tok.filter(t=>t.s===side&&!S.pos[t.id]&&(sl?(!nurNsc||side!==sp):auDarf(B,t,ich))&&(sl||!t.hid));if(!T.length)continue;
  const Z=Object.entries(S.F.zo||{}).filter(([k,s])=>s===side).map(([k])=>fdPar(k)).filter(([c,r])=>auFeldFrei(S.pos,c,r));if(!Z.length){ohne.push(B.seiten[side].n);continue}
  const fe=Object.entries(S.F.zo||{}).filter(([k,s])=>s!==side).map(([k])=>fdC(...fdPar(k)));const [BW,BH]=fdBW(S.F);const ziel=fe.length?[fe.reduce((a,p)=>a+p[0],0)/fe.length,fe.reduce((a,p)=>a+p[1],0)/fe.length]:[BW/2,BH/2];
  Z.sort((a,b)=>{const pa=fdC(...a),pb=fdC(...b);return Math.hypot(pa[0]-ziel[0],pa[1]-ziel[1])-Math.hypot(pb[0]-ziel[0],pb[1]-ziel[1])});
  const rw=t=>{const a=(lvR()&&sbR().arten[t.ai])||{};return a.rw||0};T.sort((a,b)=>rw(a)-rw(b)||b.K-a.K);
  for(let i=0;i<T.length&&i<Z.length;i++){if(auPlatz(bid,T[i].id,Z[i]))n++}if(T.length>Z.length)ohne.push(B.seiten[side].n+' ('+(T.length-Z.length)+' ohne Platz)')}
 status(n+' Einheiten aufgestellt'+(ohne.length?' · keine bzw. zu kleine Startzone: '+ohne.join(', '):'')+'.',!!ohne.length);fdNeuZeichnen();auSeite()}
document.addEventListener('click',e=>{const ov=$('fdEd');if(!ov||!ov.contains(e.target))return;const E=fdE();if(!E||E.mode!=='au')return;const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.fdt){E.tool=d.fdt;return}if(d.aut){E.selTok=E.selTok===d.aut?null:d.aut;fdNeuZeichnen();auSeite();return}if(!d.au)return;const S=auSicht(E.bid),B=S.B,ich=v1095Ich();
 if(d.au==='namen'){E.namen=E.namen?0:1;fdNeuZeichnen();return}if(d.au==='auto')return auAuto(E.bid,false);if(d.au==='autonsc')return auAuto(E.bid,true);
 if(d.au==='reserve'&&E.selTok){auPlatz(E.bid,E.selTok,null);fdNeuZeichnen();auSeite();return}
 if(d.au==='fertig'){const m=auMein(E.bid);m.fertig=m.fertig?0:1;auSchreiben(E.bid);auSeite();return}
 if(d.au==='held'&&E.selTok){const box=$('fdSide'),n=(box.querySelector('[data-auh="n"]').value||'').trim();if(!n){status('Namen des Helden eingeben.',true);return}
  const h={id:'h'+Date.now().toString(36),n:n.slice(0,60),kl:box.querySelector('[data-auh="kl"]').value,st:Math.max(1,Math.min(20,+box.querySelector('[data-auh="st"]').value||1)),an:E.selTok,b:sbSl()?'SL':ich};
  if(sbSl()){B.held=(B.held||[]).concat([h]);v7Dirty++;lvPubPlan()}else{const m=auMein(E.bid);m.held=m.held.concat([h]);auSchreiben(E.bid)}fdNeuZeichnen();auSeite();return}
 if(d.au==='heldweg'){if(sbSl()){B.held=(B.held||[]).filter(x=>x.id!==d.h);v7Dirty++;lvPubPlan()}else{const m=auMein(E.bid);m.held=m.held.filter(x=>x.id!==d.h);auSchreiben(E.bid)}fdNeuZeichnen();auSeite();return}});
document.addEventListener('change',e=>{const ov=$('fdEd');if(!ov||!ov.contains(e.target))return;const E=fdE();if(!E||E.mode!=='au')return;const t=e.target;if(t.dataset.aux){E[t.dataset.aux]=t.checked?1:0;fdNeuZeichnen()}});
/* ---------------- Steuerung in den Karten (SL und Spieler) */
{const _f=lvSlForm;lvSlForm=function(B){let h=_f.apply(this,arguments);if(!B)return h;const sp=auSpSeite(B),T=B.tok||[],P=B.pos||{};
 let knopf='';if(B.status==='vorbereitung')knopf='<button data-lva="start" data-id="'+B.id+'">Aufstellung starten</button>';
 else if(B.status==='aufstellung'){const Sp=swListe();knopf='<button data-lva="offen" data-id="'+B.id+'">Aufstellung öffnen</button> <button class="minor" data-lva="neu" data-id="'+B.id+'" title="Nach Änderungen an Icons oder Teilnehmern">Einheiten neu bilden</button> <button class="minor" data-lva="zurueck" data-id="'+B.id+'">Zurück zur Vorbereitung</button> <button disabled title="Folgt mit Etappe 4">Schlacht starten</button>'
  +' <span class="sum-note">Aufgestellt: '+B.seiten.map((s,i)=>esc(s.n)+' '+T.filter(t=>t.s===i&&P[t.id]).length+'/'+T.filter(t=>t.s===i).length).join(' · ')+' · fertig: '+(Sp.filter(p=>(B.fertig||{})[p.benutzer]).map(p=>esc(p.name)).join(', ')||'–')+'</span>'}
 return h.replace('<button disabled title="Folgt mit Etappe 3">Aufstellung starten</button>',knopf).replace('Aufstellung folgt mit Etappe 3.',B.status==='aufstellung'?'':'Die Schlachtrunden folgen mit Etappe 4.')}}
{const _k=lvSpKarte;lvSpKarte=function(P){let h=_k.apply(this,arguments);if(P.status!=='aufstellung')return h;const ich=v1095Ich(),A=P.au||{tok:[],pos:{}},m=V1121.mein[P.id],pos=Object.assign({},A.pos||{},m?m.pos:{});
 const meine=(A.tok||[]).filter(t=>t.own===ich||t.fu===ich),auf=meine.filter(t=>pos[t.id]).length;
 const blk='<div class="v7sub">Aufstellung</div><div class="sb-row"><button data-lva="offen" data-id="'+P.id+'">Aufstellung öffnen</button> <span class="sum-note">Deine Einheiten: '+auf+' von '+meine.length+' aufgestellt'+(((A.fertig||{})[ich]||(m&&m.fertig))?' · fertig gemeldet':'')+'</span></div>';
 return h.replace(/<\/div>$/,blk+'</div>')}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-lva]');if(!b)return;e.preventDefault();const d=b.dataset,B=lvB(d.id);if(!B)return;
 if(d.lva==='offen')return auOffen(d.id);if(!sbSl())return;
 if(d.lva==='start'){if(!B.feld||!Object.keys(B.feld.zo||{}).length){status('Erst im Editor Startzonen anmalen.',true);return}B.tok=auTokens(B);B.pos=B.pos||{};const ids=new Set(B.tok.map(t=>t.id));for(const k of Object.keys(B.pos))if(!ids.has(k))delete B.pos[k];
  B.held=(B.held||[]).filter(h=>ids.has(h.an));B.fertig={};B.status='aufstellung';if(B.feld)B.feld.frei=1;v7Dirty++;lvPubPlan();sbRender();lvMapDraw();status('Aufstellung gestartet: '+B.tok.length+' Einheiten. Spieler sehen jetzt das Schlachtfeld und stellen in ihren Startzonen auf.');return}
 if(d.lva==='neu'){const alt=B.pos||{};B.tok=auTokens(B);const ids=new Set(B.tok.map(t=>t.id));for(const k of Object.keys(alt))if(!ids.has(k))delete alt[k];B.held=(B.held||[]).filter(h=>ids.has(h.an));v7Dirty++;lvPubPlan();sbRender();status(B.tok.length+' Einheiten neu gebildet; Positionen gleicher Einheiten bleiben.');return}
 if(d.lva==='zurueck'){B.status='vorbereitung';v7Dirty++;lvPubPlan();sbRender();status('Zurück in der Vorbereitung; Positionen bleiben gespeichert.')}});
{const css=document.createElement('style');css.textContent='.fd-board canvas.fd-wetter{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.au-res{display:flex;flex-wrap:wrap;gap:4px;margin:3px 0 6px}.au-res button{background:#fbf4df!important;color:#2b1e16!important;border:1px solid #c5b081!important;padding:2px!important;display:flex;flex-direction:column;align-items:center;width:44px;font-size:10px!important}.au-res button.on{outline:3px solid #d6a72c}.au-res svg{width:30px;height:30px}';document.head.appendChild(css)}
{const _l=lvSpLaden;lvSpLaden=async function(){const neu=await _l.apply(this,arguments);try{const E=fdE();if(neu&&E&&(E.mode==='au'||E.nur)){fdNeuZeichnen();const a=document.activeElement;if(E.mode==='au'&&!(a&&$('fdSide')&&$('fdSide').contains(a)&&['INPUT','SELECT'].includes(a.tagName)))auSeite()}}catch(e){}return neu}}
