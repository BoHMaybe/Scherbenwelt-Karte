
/* ================================================================
   V11.41 · Taverne: Lügenpoker-Gebote im Tischchat; Etappe 5 Zwergenhämmer
   Lügenpoker: jedes Gebot und jedes „Lüge!“ mit Auflösung erscheint im Tischchat (Augenzahl als Würfel).
   Zwergenhämmer: 8 × 8, je 16 Kupfersteine in zwei Reihen, Startspieler ausgelost. Zug: ein Schritt auf ein freies Nachbarfeld
   oder eine Sprungfolge (8 Richtungen). Sprung über eine geschlossene eigene Reihe = 1 Sprung, über einen Gegner = 1 Sprung,
   eigene Reihe und direkt dahinter ein Gegner = 2 Sprünge. Sprünge je Zug = Metallstufe zu Zugbeginn; jeder Gegner nur einmal je Zug.
   Gegner übersprungen: eigener Stein +1; ist er gleich- oder höherwertig, verliert der Gegner 1 Stufe (Kupfer wird vernichtet).
   Sieg: Mithril erschaffen, alle Gegner vernichtet oder Gegner ohne legalen Zug. Remis nach 40 Zügen je Spieler ohne Gegnersprung.
   Zughilfe: ziehbare Steine, Zielfelder (Schritt, Sprung, Sprung mit Gegnerwirkung) und Restsprünge. */
const V1141={sel:null};
/* ---------------- Lügenpoker im Tischchat */
{const M=TV_MOD.luegenpoker,_a=M.aktion;M.aktion=function(P,ich,x,now){const g0=P.s&&P.s.gebot;const ok=_a.call(M,P,ich,x,now);if(ok===false)return ok;
 P.chat=P.chat||[];const id=ich+'-'+now.toString(36);
 if(x.a==='bieten')P.chat.push({id:id+'b',t:now,von:ich,g:'lp',x:'bietet '+(+x.z)+' × '+(+x.f)});
 else if(x.a==='luege'&&g0){const L=P.s.letzte||{};P.chat.push({id:id+'l',t:now,von:ich,g:'lp',x:'ruft „Lüge!“ – es lagen '+L.anz+' × '+g0.f+'. '+tvName(L.verl)+(L.aus?' verliert den letzten Würfel und scheidet aus.':' verliert einen Würfel.')})}
 if(P.chat.length>200)P.chat=P.chat.slice(-200);return ok}}
{const _t=tvTischHtml;tvTischHtml=function(P){let h=_t(P);if(P.sp!=='luegenpoker')return h;
 return h.replace(/(<div class="tv-cm tv-cg"><b>[^<]*<\/b> )(bietet |ruft „Lüge!“ – es lagen )(\d+) × ([1-6])/g,(m,a,b,z,f)=>a.replace('tv-cm tv-cg','tv-cm tv-cg tv-lp')+b+'<b class="tv-lpz">'+z+' ×</b> '+lpDie(+f,'k'))}}
/* ---------------- Zwergenhämmer */
const ZH_D=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
const ZH_FARBE=['#b4652f','#9c7a3c','#60676c','#8fa1ad','#d2d6d9','#e2b93b','#8fe3e8'];
function zhCfg(){const s=tvSp('zwergenhaemmer');return (s&&s.cfg)||{groesse:8,reihen:2,metalle:['1','2','3','4','5','6','7'],remisZuege:40}}
function zhN(){return zhCfg().groesse||8}
function zhIn(r,c){const n=zhN();return r>=0&&c>=0&&r<n&&c<n}
function zhI(r,c){return r*zhN()+c}
function zhSeite(P,b){return tvPAktiv(P).indexOf(b)}
function zhMax(){return (zhCfg().metalle||[]).length||7}
/* ein Teilschritt von pos nach ziel; liefert {art,kosten,g:[r,c]|null} oder null */
function zhSchritt(B,pos,ziel,s,gesprungen){const dr=ziel[0]-pos[0],dc=ziel[1]-pos[1];if(!dr&&!dc)return null;if(dr&&dc&&Math.abs(dr)!==Math.abs(dc))return null;
 if(!zhIn(ziel[0],ziel[1])||B[zhI(ziel[0],ziel[1])])return null;const n=Math.max(Math.abs(dr),Math.abs(dc)),sr=Math.sign(dr),sc=Math.sign(dc);
 if(n===1)return {art:'zug',kosten:0,g:null};
 const zw=[];for(let k=1;k<n;k++)zw.push([pos[0]+sr*k,pos[1]+sc*k]);const st=zw.map(([r,c])=>B[zhI(r,c)]);if(st.some(x=>!x))return null;
 const eig=st.map(x=>x.s===s);
 if(eig.every(Boolean))return {art:'sprung',kosten:1,g:null};
 const last=st.length-1;if(eig.slice(0,last).every(Boolean)&&!eig[last]){if(gesprungen&&gesprungen.has(st[last].id))return null;return {art:'sprung',kosten:last?2:1,g:zw[last]}}
 return null}
/* mögliche Sprungziele ab pos mit Restsprüngen */
function zhSprungZiele(B,pos,s,gesprungen,rest){const L=[];if(rest<1)return L;const n=zhN();
 for(const [dr,dc] of ZH_D){let k=1;while(true){const r=pos[0]+dr*k,c=pos[1]+dc*k;if(!zhIn(r,c))break;const x=B[zhI(r,c)];if(!x){if(k>1){const st=zhSchritt(B,pos,[r,c],s,gesprungen);if(st&&st.kosten<=rest)L.push({z:[r,c],kosten:st.kosten,g:st.g})}break}
  if(x.s!==s){const r2=r+dr,c2=c+dc;if(zhIn(r2,c2)&&!B[zhI(r2,c2)]){const st=zhSchritt(B,pos,[r2,c2],s,gesprungen);if(st&&st.kosten<=rest)L.push({z:[r2,c2],kosten:st.kosten,g:st.g})}break}k++}}
 return L}
function zhSchrittZiele(B,pos){return ZH_D.map(([dr,dc])=>[pos[0]+dr,pos[1]+dc]).filter(([r,c])=>zhIn(r,c)&&!B[zhI(r,c)])}
/* ganzer Zug: liefert {ok,B,stein,used,l0,gesprungen,vern,err} */
function zhZug(B0,s,von,weg){const B=B0.map(x=>x?Object.assign({},x):null),i0=zhI(von[0],von[1]),stein=B[i0];if(!stein||stein.s!==s||!weg||!weg.length)return {ok:false,err:'Kein eigener Stein'};
 const l0=stein.l,ges=new Set,vern=[];let pos=von,used=0;B[i0]=null;
 for(let k=0;k<weg.length;k++){const z=weg[k],st=zhSchritt(B,pos,z,s,ges);if(!st)return {ok:false,err:'Ungültiger Schritt'};
  if(st.art==='zug'){if(weg.length!==1)return {ok:false,err:'Ein Schritt ist nur allein möglich'}}
  else{used+=st.kosten;if(used>l0)return {ok:false,err:'Zu viele Sprünge für diese Metallstufe'};
   if(st.g){const gi=zhI(st.g[0],st.g[1]),e=B[gi];ges.add(e.id);if(stein.l>=e.l){e.l--;if(e.l<1){B[gi]=null;vern.push(e.id)}}stein.l=Math.min(zhMax(),stein.l+1)}}
  pos=z}
 B[zhI(pos[0],pos[1])]=stein;return {ok:true,B,stein,used,l0,ges,vern,pos,schritt:weg.length===1&&Math.max(Math.abs(weg[0][0]-von[0]),Math.abs(weg[0][1]-von[1]))===1}}
function zhHatZug(B,s){for(let i=0;i<B.length;i++){const x=B[i];if(!x||x.s!==s)continue;const p=[Math.floor(i/zhN()),i%zhN()];if(zhSchrittZiele(B,p).length)return true;const B2=B.slice();B2[i]=null;if(zhSprungZiele(B2,p,s,new Set,x.l).length)return true}return false}
TV_MOD.zwergenhaemmer={voll:true,
 start(P,now){const C=zhCfg(),n=C.groesse,R=C.reihen,A=tvPAktiv(P),B=Array(n*n).fill(null);let id=0;
  for(let r=0;r<R;r++)for(let c=0;c<n;c++){B[zhI(n-1-r,c)]={s:0,l:1,id:'a'+(id++)};B[zhI(r,c)]={s:1,l:1,id:'b'+(id++)}}
  P.s={B,ohne:0,zn:0,letzt:null,log:[]};P.zug=[A[tvZufall(A.length)-1]]},
 aktion(P,ich,x,now){const S=P.s;if(!S||!S.B||(P.zug||[])[0]!==ich||x.a!=='zug')return false;const s=zhSeite(P,ich);if(s<0)return false;
  const r=zhZug(S.B,s,x.von,x.weg);if(!r.ok)return false;
  if(!r.schritt){if(r.used<1)return false}
  S.B=r.B;S.zn++;S.ohne=r.ges.size?0:S.ohne+1;S.letzt={s,von:x.von,weg:x.weg,vern:r.vern.length,auf:r.stein.l-r.l0};
  const C=zhCfg(),A=tvPAktiv(P),geg=A[1-s];S.log.push({b:ich,n:S.zn,von:x.von,weg:x.weg,g:r.ges.size,v:r.vern.length,l:r.stein.l});if(S.log.length>60)S.log=S.log.slice(-60);
  const ende=w=>{P.erg={};A.forEach(b=>P.erg[b]=w===null?'u':b===w?'s':'n');tvPEnde(P,now)};
  const gegSt=S.B.filter(y=>y&&y.s===1-s).length;
  if(r.stein.l>=zhMax()){S.sieg='mithril';ende(ich);return true}
  if(!gegSt){S.sieg='vernichtet';ende(ich);return true}
  if(!zhHatZug(S.B,1-s)){S.sieg='kein Zug';ende(ich);return true}
  if(S.ohne>=2*(C.remisZuege||40)){S.sieg='remis';ende(null);return true}
  P.zug=[geg];return true},
 klick(P,ich,d,hilfe){const S=P.s;if(!S||!S.B||(P.zug||[])[0]!==ich||P.status!=='laeuft')return null;const s=zhSeite(P,ich);
  if(d.tvz==='zhEnde'){const v=V1141.sel;if(v&&v.id===P.id&&v.weg.length){V1141.sel=null;return {a:'zug',von:v.von,weg:v.weg}}return null}
  if(d.tvz==='zhZurueck'){V1141.sel=null;V1137.err='';return null}
  if(d.tvz!=='zh')return null;const r=+d.r,c=+d.c,x=S.B[zhI(r,c)],v=V1141.sel&&V1141.sel.id===P.id?V1141.sel:null;
  if(x&&x.s===s&&(!v||!v.weg.length)){V1141.sel={id:P.id,von:[r,c],weg:[]};V1137.err='';return null}
  if(!v)return null;
  const probe=zhZug(S.B,s,v.von,v.weg.concat([[r,c]]));if(!probe.ok){V1137.err=probe.err||'Ungültig';return null}V1137.err='';
  if(probe.schritt){V1141.sel=null;return {a:'zug',von:v.von,weg:[[r,c]]}}
  v.weg.push([r,c]);const rest=probe.l0-probe.used,B2=probe.B.slice();B2[zhI(r,c)]=null;
  if(!zhSprungZiele(B2,[r,c],s,probe.ges,rest).length||probe.stein.l>=zhMax()){V1141.sel=null;return {a:'zug',von:v.von,weg:v.weg}}
  return null},
 html(P,ich,hilfe,ende){tvCss6();const S=P.s;if(!S||!S.B)return '';const C=zhCfg(),n=C.groesse,s=Math.max(0,zhSeite(P,ich)),dreh=s===1,am=P.status==='laeuft'&&(P.zug||[])[0]===ich&&!ende;
  const v=am&&V1141.sel&&V1141.sel.id===P.id?V1141.sel:null;let B=S.B,pos=null,rest=0,ges=new Set,l0=0;
  if(v){if(v.weg.length){const pr=zhZug(S.B,s,v.von,v.weg);if(pr.ok){B=pr.B;pos=pr.pos;rest=pr.l0-pr.used;ges=pr.ges;l0=pr.l0}else{V1141.sel=null}}else{pos=v.von;const x=S.B[zhI(pos[0],pos[1])];rest=x?x.l:0;l0=rest}}
  const ziele=[];if(v&&pos){const B2=B.slice();B2[zhI(pos[0],pos[1])]=null;if(!v.weg.length)zhSchrittZiele(B,pos).forEach(z=>ziele.push({z,art:'zug'}));zhSprungZiele(B2,pos,s,ges,rest).forEach(t=>ziele.push({z:t.z,art:t.g?'geg':'eig',kosten:t.kosten}))}
  const zieh=new Set;if(am&&hilfe&&!v)B.forEach((x,i)=>{if(!x||x.s!==s)return;const p=[Math.floor(i/n),i%n],B2=B.slice();B2[i]=null;if(zhSchrittZiele(B,p).length||zhSprungZiele(B2,p,s,new Set,x.l).length)zieh.add(i)});
  const L=S.letzt,lz=new Set;if(L){lz.add(zhI(L.von[0],L.von[1]));L.weg.forEach(z=>lz.add(zhI(z[0],z[1])))}
  const q=100,V=r=>dreh?n-1-r:r;let g='<svg class="zh-b" viewBox="0 0 '+n*q+' '+n*q+'">';
  for(let r=0;r<n;r++)for(let c=0;c<n;c++){const X=V(c)*q,Y=V(r)*q,i=zhI(r,c),zi=ziele.find(t=>t.z[0]===r&&t.z[1]===c),x=B[i];
   g+='<rect x="'+X+'" y="'+Y+'" width="'+q+'" height="'+q+'" class="zh-f'+((r+c)%2?' d':'')+(lz.has(i)&&!v?' l':'')+'" data-tvz="zh" data-r="'+r+'" data-c="'+c+'"/>';
   if(zi&&hilfe)g+='<rect x="'+(X+5)+'" y="'+(Y+5)+'" width="'+(q-10)+'" height="'+(q-10)+'" rx="10" class="zh-z '+zi.art+'" data-tvz="zh" data-r="'+r+'" data-c="'+c+'"/>'+(zi.kosten?'<text x="'+(X+q-14)+'" y="'+(Y+24)+'" class="zh-k" data-tvz="zh" data-r="'+r+'" data-c="'+c+'">'+zi.kosten+'</text>':'');
   if(x){const sel=pos&&pos[0]===r&&pos[1]===c;g+='<g class="zh-s s'+x.s+(sel?' sel':'')+(zieh.has(i)?' kann':'')+'" data-tvz="zh" data-r="'+r+'" data-c="'+c+'"><circle cx="'+(X+q/2)+'" cy="'+(Y+q/2)+'" r="38" class="ring"/><circle cx="'+(X+q/2)+'" cy="'+(Y+q/2)+'" r="29" fill="'+ZH_FARBE[x.l-1]+'" class="kern"/>'
    +'<text x="'+(X+q/2)+'" y="'+(Y+q/2+11)+'" class="zh-l'+(x.l>=4?' dk':'')+'">'+x.l+'</text></g>'}}
  g+='</svg>';
  const zug=(P.zug||[])[0];let kopf=ende?'':am?(v?'<b>Stein auf '+(C.metalle[l0-1]||l0)+'</b> · Sprünge übrig '+rest+(v.weg.length?' · '+v.weg.length+' Sprung/Sprünge gesetzt':'')
   :'<b>Du bist am Zug</b> · Stein wählen'):esc(tvName(zug))+' ist am Zug';
  if(P.test&&!ende)kopf+=' <small>('+esc(tvName(ich))+')</small>';
  const kn=am&&v&&v.weg.length?'<button type="button" class="zh-go" data-tvz="zhEnde">Zug beenden</button><button type="button" class="zh-nb" data-tvz="zhZurueck">Zurücksetzen</button>':am&&v?'<button type="button" class="zh-nb" data-tvz="zhZurueck">Auswahl aufheben</button>':'';
  return '<div class="zh">'+(kopf?'<div class="zh-kopf">'+kopf+'</div>':'')+'<div class="zh-wrap">'+g+'</div>'+(kn?'<div class="zh-kn">'+kn+'</div>':'')+'</div>'},
 seite(P,ich,hilfe,ende){const S=P.s;if(!S||!S.B)return '';const C=zhCfg(),A=tvPAktiv(P);let h='<div class="zh-sl">';
  A.forEach((b,s)=>{const st=S.B.filter(x=>x&&x.s===s),cnt=Array(zhMax()).fill(0);st.forEach(x=>cnt[x.l-1]++);
   h+='<div class="zh-sp'+((P.zug||[])[0]===b&&!ende?' am':'')+'"><b><span class="zh-dot s'+s+'"></span>'+esc(tvName(b))+'</b> <small>'+st.length+' Steine · höchste Stufe '+(C.metalle[Math.max(0,...st.map(x=>x.l))-1]||'–')+'</small><div class="zh-cnt">'
    +cnt.map((k,i)=>k?'<span title="'+esc(C.metalle[i]||'')+'"><i style="background:'+ZH_FARBE[i]+'"></i>'+k+'</span>':'').join('')+'</div></div>'});
  h+='<h5>Metalle</h5><div class="zh-leg">'+(C.metalle||[]).map((m,i)=>'<span><i style="background:'+ZH_FARBE[i]+'"></i>'+(i+1)+' '+esc(m)+'</span>').join('')+'</div>';
  h+='<p class="zh-rem">Züge ohne Gegnersprung: '+Math.floor((S.ohne||0)/2)+' von '+(C.remisZuege||40)+' je Spieler</p>';
  if(S.sieg)h+='<p class="zh-rem"><b>'+({mithril:'Mithril geschmiedet',vernichtet:'Alle gegnerischen Steine vernichtet','kein Zug':'Gegner ohne legalen Zug',remis:'Remis: zu lange kein Gegnersprung'}[S.sieg]||'')+'</b></p>';
  const lg=(S.log||[]).slice(-12).reverse();if(lg.length){const k=(p)=>String.fromCharCode(97+p[1])+(zhN()-p[0]);
   h+='<h5>Letzte Züge</h5><ol class="zh-log">'+lg.map(e=>'<li>'+esc(tvName(e.b))+': '+k(e.von)+'–'+e.weg.map(k).join('–')+(e.g?' · '+e.g+' Gegner'+(e.v?', '+e.v+' vernichtet':''):'')+'</li>').join('')+'</ol>'}
  return h+'</div>'}};
function tvCss6(){if(document.getElementById('tvCss6'))return;const c=document.createElement('style');c.id='tvCss6';c.textContent=
 '.tv-lp{font-style:normal}.tv-lpz{color:#f6e3ae}'
 +'.zh{width:100%;height:100%;display:flex;flex-direction:column;align-items:center;gap:6px;min-height:0}.zh-kopf{background:rgba(16,11,8,.78);border:1px solid #6b4a2b;border-radius:6px;padding:3px 10px;color:#f0e8d7;font-size:13px}.zh-kopf b{color:#f6e3ae}.zh-kopf small{color:#c9b88a}'
 +'.zh-wrap{flex:1;min-height:0;width:100%;display:flex;justify-content:center}.zh-b{height:100%;max-width:100%;aspect-ratio:1/1;border:3px solid #4a3322;border-radius:6px;box-shadow:0 6px 20px rgba(0,0,0,.6);background:#2b1e16}'
 +'.zh-f{fill:rgba(205,170,120,.82);cursor:pointer}.zh-f.d{fill:rgba(92,62,38,.88)}.zh-f.l{stroke:#d7b872;stroke-width:4}.zh-z{fill:none;stroke-width:6;cursor:pointer;pointer-events:all}.zh-z.zug{stroke:#5fae84}.zh-z.eig{stroke:#d7b872}.zh-z.geg{stroke:#e06a4f}'
 +'.zh-k{fill:#f6e3ae;font:700 20px system-ui;text-anchor:middle;paint-order:stroke;stroke:#1b1712;stroke-width:4px;pointer-events:none}'
 +'.zh-s{cursor:pointer}.zh-s .ring{stroke-width:5}.zh-s.s0 .ring{fill:#f3e9d2;stroke:#8a6a40}.zh-s.s1 .ring{fill:#2a1610;stroke:#000}.zh-s .kern{stroke:rgba(0,0,0,.45);stroke-width:2}.zh-s.sel .ring{stroke:#5fae84;stroke-width:9}.zh-s.kann .ring{stroke:#d7b872;stroke-width:7}'
 +'.zh-l{text-anchor:middle;font:800 30px system-ui;fill:#fff;paint-order:stroke;stroke:rgba(0,0,0,.55);stroke-width:4px;pointer-events:none}.zh-l.dk{fill:#1b1712;stroke:rgba(255,255,255,.35)}'
 +'.zh-kn{display:flex;gap:8px}.zh-go{background:#d7b872;color:#1b1712;border:0;border-radius:7px;padding:6px 14px;font:700 13px system-ui;cursor:pointer}.zh-nb{background:#2b1e16;color:#f0e8d7;border:1px solid #6b4a2b;border-radius:7px;padding:6px 12px;font:600 12.5px system-ui;cursor:pointer}'
 +'.zh-sl{padding:8px 10px;color:#f0e8d7;font-size:12.5px;overflow:auto}.zh-sl h5{margin:10px 0 4px;color:#f6e3ae;font:600 13px system-ui}.zh-sp{border:1px solid #4a3322;border-radius:6px;padding:5px 7px;margin-bottom:6px}.zh-sp.am{box-shadow:inset 3px 0 0 #d7b872}.zh-sp small{color:#c9b88a}'
 +'.zh-dot{display:inline-block;width:11px;height:11px;border-radius:50%;margin-right:5px;vertical-align:-1px}.zh-dot.s0{background:#f3e9d2;border:2px solid #8a6a40}.zh-dot.s1{background:#2a1610;border:2px solid #000;box-shadow:0 0 0 1px #6b4a2b}'
 +'.zh-cnt,.zh-leg{display:flex;flex-wrap:wrap;gap:4px 10px;margin-top:3px}.zh-cnt i,.zh-leg i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:3px;vertical-align:-1px;border:1px solid rgba(0,0,0,.5)}.zh-rem{color:#c9b88a;margin:6px 0 0}.zh-log{margin:0;padding-left:18px}'
 +'@media (max-width:760px){.tv-tb.mit-seite .tv-feld.voll{aspect-ratio:1/1}.zh-kopf{font-size:12px;padding:2px 6px}}';document.head.appendChild(c)}
setTimeout(()=>{try{tvCss6()}catch(e){}},3600);
{const _u=tvTischUi;tvTischUi=function(neu){try{tvCss2();tvCss3();tvCss4();tvCss5();tvCss6()}catch(e){}return _u(neu)}}
