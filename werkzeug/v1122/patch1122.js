
/* ================================================================ V11.22 · Live-Schlachten, Etappe 4: Schlachtrunden
   Rundenablauf nach Regelwerk (Initiative nach Truppentypen, abwechselnde Aktivierung je Truppentyp, Rundenende), Bewegung mit Gelände, Toren,
   Mauern, eigenen Einheiten und Sonderregeln je Truppenart, Nahkampfbindung als Live-Rückfrage, Gelegenheitsangriff-Hinweis, Nebel des Krieges
   (Sicht, Sichtlinie, Nacht, Nebel, erhöhte Position, Verdeckte), letzte bekannte Positionen, Armee-Pool je Seite mit Start-, Runden- und
   Fähigkeitsboni, Angriff als Vermerk (Ziel geprüft, Pool, Krits, Verluste), Fähigkeiten verbrauchen, Helden wechseln.
   Die App der SL rechnet verbindlich; Spieler senden Aktionen (scherbenwelt-tisch/schlachten/<benutzer>.json, Feld lv.<id>.zug). */
const V1122={seq:0,zug:{},schreibT:{},cache:null,anz:{bew:1,rw:0,sicht:0,bind:1,namen:0},warte:{}};
function kaK(){return (lvR()||{}).kampf||{}}
function kaSeiteName(B,s){return ((B.seiten||[])[s]||{}).n||('Seite '+(s+1))}
function kaArtSet(ai,feld){const b=(kaK().bewArt||{})[String(ai)]||{};return b[feld]}
/* ---------------- Sicht auf die Schlacht (SL: vollständig; Spieler: Veröffentlichung) */
function kaV(bid){const B=lvB(bid);if(!B)return null;const sl=sbSl();
 if(sl){const L=B.lauf;const W=kaWerteSL(B);const tok=(B.tok||[]).map(t=>Object.assign({},t,{W:W[t.id]}));return {B,sl:true,tok,pos:B.pos||{},L,F:fdF(B),feind:null,alt:null}}
 const K=B.ka||{},A=B.au||{};const tok=(A.tok||[]).concat(K.feind||[]);const pos=Object.assign({},A.pos||{});for(const f of K.feind||[])if(f.p)pos[f.id]=f.p;
 const m=V1122.warte[bid]||{};for(const [id,p] of Object.entries(m))pos[id]=p;
 return {B,sl:false,tok,pos,L:K,F:Object.assign({frei:1},B.feld||{gr:B.gr,fl:{},li:[],ob:{},zo:{}}),feind:K.feind||[],alt:K.alt||[]}}
function kaWerteSL(B){const k=B.id+'|'+(v7Dirty||0);if(V1122.cache&&V1122.cache.k===k)return V1122.cache.W;const W={},M={};
 for(const t of B.teil){if(!(t.s>=0))continue;for(const g of lvArten(t,B))M[t.key+'|'+g.ai]=g}
 for(const t of B.tok||[]){const g=M[t.key+'|'+t.ai];W[t.id]=g?g.Ws:null}V1122.cache={k,W};return W}
function kaU(V,id){const L=V.L;return (L&&L.u&&L.u[id])||{}}
function kaTokW(V,id){const t=V.tok.find(z=>z.id===id);return t&&t.W||{}}
function kaLebt(V,t){return t&&!kaU(V,t.id).tot&&V.pos[t.id]}
function kaBelegt(V){const m=new Map();for(const t of V.tok)if(kaLebt(V,t)){const p=V.pos[t.id];m.set(p[0]+','+p[1],t)}return m}
/* ---------------- Gelände je Feld für die Bewegung */
const KA_WALL=['stadtmauer','palisade','scherbenwall'];
function kaFeld(F,c,r){const T=fdT(),k=fdKey(c,r),L=[];if(F.fl[k])L.push({t:T[F.fl[k]],k:F.fl[k]});for(const l of F.li||[])if(l.p.some(p=>p[0]===c&&p[1]===r))L.push({t:T[l.t],k:l.t,li:1});const o=(F.ob||{})[k];if(o)L.push({t:T[o.t],k:o.t,ob:o});return L.filter(x=>x.t)}
function kaFestung(F,c,r){return kaFeld(F,c,r).some(x=>(x.li&&KA_WALL.includes(x.k))||(x.ob&&(x.t.gw||x.t.bew==='Übergang')))}
function kaKante(V,tok,von,nach,B){/* Kosten für den Schritt von -> nach; Infinity = nicht betretbar */const F=V.F,[c,r]=nach;if(!fdIn(F,c,r))return Infinity;const ai=tok.ai,b=(kaK().bewArt||{})[String(ai)]||{};
 const occ=V._bel.get(c+','+r);if(occ&&occ.id!==tok.id&&occ.s!==tok.s)return Infinity;let k=1;
 if(!b.flug){let unp=false,ue=false,schwer=false;
  for(const x of kaFeld(F,c,r)){const t=x.t;let bew=t.bew;
   if(x.ob&&(x.k==='tor'||x.k==='torhaus'||x.k==='zwinger-und-vorwerk')){if(x.ob.tor!=null&&x.ob.tor>=0&&x.ob.tor!==tok.s)return Infinity;ue=true;continue}
   if(x.li&&KA_WALL.includes(x.k)){if(!kaFestung(F,von[0],von[1]))return Infinity;continue}
   if(x.ob&&t.gw){if(b.keinGebaeude)return Infinity;continue}
   if((b.frei||[]).includes(x.k)){continue}if((b.wasser||[]).includes(x.k)){continue}
   if(bew==='Übergang'){ue=true;continue}if(bew==='unpassierbar')unp=true;else if(bew==='schwer'||(b.doppelt||[]).includes(x.k))schwer=true}
  if(unp&&!ue)return Infinity;if(schwer&&!b.schwerFrei)k=2}
 if(occ&&occ.id!==tok.id&&occ.s===tok.s&&!b.flug)k*=2;return k}
function kaErreich(V,tok,rest){const start=V.pos[tok.id];if(!start)return new Map();V._bel=kaBelegt(V);const D=new Map([[start[0]+','+start[1],{d:0,prev:null,p:start}]]),Q=[[0,start]];
 while(Q.length){Q.sort((a,b)=>a[0]-b[0]);const [d,p]=Q.shift();const kk=p[0]+','+p[1];if(d>D.get(kk).d)continue;const [x,y]=fdC(p[0],p[1]);
  for(let i=0;i<6;i++){const an=Math.PI/3*i,nb=fdPix(x+FD_SQ*FD_RH*Math.cos(an),y+FD_SQ*FD_RH*Math.sin(an)),kn=nb[0]+','+nb[1];const w=kaKante(V,tok,p,nb);if(!isFinite(w))continue;const nd=d+w;if(nd>rest)continue;
   if(!D.has(kn)||D.get(kn).d>nd){D.set(kn,{d:nd,prev:kk,p:nb});Q.push([nd,nb])}}}
 for(const [k,v] of [...D]){const o=V._bel.get(k);if(o&&o.id!==tok.id)v.zwischen=1}return D}
function kaPfad(D,ziel){const out=[];let k=ziel[0]+','+ziel[1];if(!D.has(k))return null;while(k){const e=D.get(k);out.unshift({p:e.p,d:e.d});k=e.prev}return out}
/* ---------------- Werte im Kampf (Nahkampfzeile für Fernkämpfer, Reichweite, Deckung) */
function kaNah(V,tok,ziel){const p=V.pos[tok.id],q=V.pos[ziel.id];if(!p||!q)return null;const d=fdDist(p,q),reich=+(kaK().reich||{})[String(tok.ai)]||1;return {d,nah:d<=reich,reich}}
function kaDeckung(V,id){const p=V.pos[id];if(!p)return '–';let deck='–';for(const x of kaFeld(V.F,p[0],p[1])){if(x.t.deck==='verschanzt'||(x.ob&&x.t.gw))deck='verschanzt';else if(x.t.deck==='leicht'&&deck==='–')deck='leicht'}
 const u=kaU(V,id);for(const f of u.fx||[])if(f.verschanzt)deck='verschanzt';return deck}
function kaVerschanztFeld(F,c,r){return kaFeld(F,c,r).some(x=>x.t.deck==='verschanzt'||(x.ob&&x.t.gw))}
function kaAngriffInfo(V,tok,ziel){const W=tok.W||{},Z=ziel.W||{},n=kaNah(V,tok,ziel);if(!n)return null;const K=kaK(),nz=(K.nz||{})[String(tok.ai)],fern=(K.fern||[]).includes(tok.ai),u=kaU(V,tok.id);
 const o={nah:n.nah,d:n.d,frei:W.Frei??1,max:W.W20||1,krit:W.Krit||0,aufr:W.Aufr,t:W.T,rw:W.RW||0,cover:0,deck:kaDeckung(V,ziel.id),extra:0,gruende:[]};
 if(n.nah&&fern&&nz){o.max=nz.wf||Math.max(1,Math.floor((W.W20||1)*(nz.w||1)));o.t=(W.T||0)+(nz.t||0);if(nz.k!=null)o.krit=Math.min(o.krit,nz.k);o.zeile='Nahkampfzeile'}
 if((K.keinFrei||[]).includes(tok.ai))o.frei=0;o.frei=Math.min(o.frei,o.max);
 if(!n.nah){if(!o.rw){o.ungueltig='Keine Fernkampfreichweite – Ziel nicht in Nahkampfreichweite';return o}let rw=o.rw;if(u.bew0!=null&&u.bew0>0&&(K.reiter||[]).includes(tok.ai))rw=Math.floor(rw/2);if(n.d>rw)o.ungueltig='Außer Reichweite ('+n.d+' > '+rw+')';
  if(u.gb)o.ungueltig='Gebunden – nur Nahkampf';if(u.bew0>0&&!(K.reiter||[]).includes(tok.ai))o.ungueltig='Fernkämpfer haben sich bewegt – nur bewegen oder schießen';
  if(o.deck==='leicht')o.cover=(lvR().deckL||1);else if(o.deck==='verschanzt')o.cover=2}
 else{o.aufrGilt=1;if(o.deck==='verschanzt'){o.extra=1;o.gruende.push('Sturm auf Verschanzte: +1 W20 aus dem Pool')}}
 o.zw=(o.t||0)+(Z.Neg??ziel.zn??0)+o.cover;return o}
/* ---------------- Nebel des Krieges (SL rechnet für jede Seite) */
function kaSichtweite(V,t){const W=t.W||{};let s=W.Sicht||1;const p=V.pos[t.id];if(p&&kaFeld(V.F,p[0],p[1]).some(x=>x.t.sicht==='erhöht'))s+=2;const w=fdWetterW(V.F);
 if(w.zeit==='nacht'){const dk=(kaK().dunkelArt||[]).includes(t.ai)||kaDunkel(t);s=Math.max(1,Math.floor(s/(dk?2:4)))}if(+w.nebel>0||+w.regen>=3)s=Math.min(s,3);return s}
function kaDunkel(t){try{const F=sbFind(t.key);return t.key.startsWith('army:')&&s7Dunkel('army',F.o)}catch(e){return false}}
function kaBlockt(V,c,r){if(kaFeld(V.F,c,r).some(x=>x.t.sicht==='blockiert'))return true;const o=V._bel&&V._bel.get(c+','+r);return !!(o&&(kaK().sichtBlock||[]).includes(o.ai))}
function kaSichtFelder(V,t){const p=V.pos[t.id],out=new Set();if(!p)return out;const R=kaSichtweite(V,t),inBl=kaFeld(V.F,p[0],p[1]).some(x=>x.t.sicht==='blockiert');
 for(let rr=0;rr<=(inBl?1:R);rr++)for(const h of fdRing(p[0],p[1],rr)){if(!fdIn(V.F,h[0],h[1]))continue;if(rr<=1){out.add(h[0]+','+h[1]);continue}const L=fdLinie(p,h);let frei=true;for(let i=1;i<L.length-1;i++)if(kaBlockt(V,L[i][0],L[i][1])){frei=false;break}if(frei)out.add(h[0]+','+h[1])}
 return out}
function kaSiehtSeite(V,s){V._bel=kaBelegt(V);const S=new Set();for(const t of V.tok)if(t.s===s&&kaLebt(V,t))for(const k of kaSichtFelder(V,t))S.add(k);return S}
function kaFeindSichtbar(V,s,S){const K=kaK(),out=[];const eig=V.tok.filter(t=>t.s===s&&kaLebt(V,t)).map(t=>V.pos[t.id]);
 for(const t of V.tok){if(t.s===s||!kaLebt(V,t))continue;const p=V.pos[t.id];if(!S.has(p[0]+','+p[1]))continue;if((K.verdeckt||[]).includes(t.ai)&&!kaU(V,t.id).aufg&&!eig.some(q=>fdDist(p,q)<=1))continue;out.push(t)}return out}
/* ---------------- Armee-Pool */
function kaPoolStart(B){const K=kaK(),R=sbR(),P={},Q={},srcR={};B.seiten.forEach((s,i)=>{P[i]=0});
 for(const t of B.teil){if(!(t.s>=0&&t.s<B.seiten.length))continue;const F=sbFind(t.key);if(!F.o)continue;const C=sbCalc(F.kind,F.o);P[t.s]+=C?C.kw:0}
 const out={};for(const s in P){const b=Math.max(R.pool.min,Math.min(R.pool.max,Math.round(P[s]/R.pool.div)));out[s]={start:b,n:b,quellen:[]}}
 for(const t of B.teil){if(!(t.s>=0&&t.s<B.seiten.length)||!t.key.startsWith('army:'))continue;const h=(sbD().h||{})[t.key];if(!h||!h.x)continue;const o=out[t.s];
  for(const [ai,xe] of Object.entries(h.x)){const ic=(B.tok||[]).filter(z=>z.key===t.key&&String(z.ai)===ai).length;for(const k of (xe.aus||[]).concat(xe.unt||[])){const fx=(K.poolFx||{})[k];if(!fx)continue;
   if(fx.art==='start'){const n=fx.jeEinheit?(fx.abs||1)*ic:Math.max(fx.min||1,Math.round((fx.p||0)*o.start));o.n+=n;o.quellen.push([k,t.key,n])}
   else if(fx.art==='runde'||fx.art==='rundeOhneAngriff')(srcR[t.s]=srcR[t.s]||[]).push({k,key:t.key,fx,n:0})}}}
 for(const s in out)out[s].runde=srcR[s]||[];return out}
function kaPoolPlus(B,s,n,txt){const L=B.lauf,p=L.pool[s];if(!p)return;p.n=Math.max(0,p.n+n);if(txt)kaLog(B,txt+' (Pool '+kaSeiteName(B,+s)+' '+(n>=0?'+':'')+n+' → '+p.n+')')}
function kaPoolGrob(p){if(!p||!p.start)return '?';const q=p.n/p.start;return q>0.66?'voll':q>0.33?'halb':'knapp'}
function kaLog(B,x){const L=B.lauf;L.log.push({r:L.r,t:Date.now(),x});if(L.log.length>400)L.log.splice(0,L.log.length-400)}
/* ---------------- Fähigkeiten */
function kaFaehListe(V,tok){const out=[],R=sbR();let fa=tok.fa,ua=tok.ua,xi=tok.xi;
 if(V.sl){const h=(sbD().h||{})[tok.key]||{};const fi=((h.f||{})[tok.ai]||(h.f||{})[String(tok.ai)]||[0])[0];const f=R.arten[tok.ai].f[fi];fa=f;ua=h.u||null;if(!ua){try{const F=sbFind(tok.key);const C=F.o&&sbCalc(F.kind,F.o);ua=C&&C.u||null}catch(e){}}xi=[];
  const xe=(h.x||{})[String(tok.ai)];if(xe){const M=sxMaps();for(const k of (xe.aus||[]).concat(xe.unt||[])){const it=k.startsWith('art:')?M.AU[k.slice(4)]:(M.A[k]||M.U[k]);if(it&&it.x)xi.push([k,it.n,it.x])}}}
 if(fa)out.push({key:tok.id+'|art',n:fa[0],a:fa[1]==='A',x:fa[2],typ:'Art-Fähigkeit'});if(ua)out.push({key:tok.key+'|uni',n:ua[0],a:ua[1]==='A',x:ua[2],typ:'Einzigartig (Heer)'});
 for(const [k,n,x] of xi||[]){const fx=(kaK().poolFx||{})[k];out.push({key:tok.id+'|x:'+k,n,a:!!(/1×|einmal|Einmal/.test(x)||(fx&&fx.art==='aktiv')),x,typ:'Ausrüstung/Unterstützung',k})}
 for(const f of out)f.proRunde=/je Runde|jede Runde/.test(f.x)&&!/je Schlacht/.test(f.x);return out}
function kaFaehFrei(V,f){const L=V.L||{},z=(L.fae||{})[f.key];if(!z)return true;return f.proRunde&&z!==L.r}
/* ---------------- Ablauf: Aktionen (verbindlich in der App der SL) */
function kaTypen(V,s){const L=V.L,done=new Set(((L.done||{})[s])||[]);return [...new Set(V.tok.filter(t=>t.s===s&&kaLebt(V,t)).map(t=>t.ai))].filter(ai=>!done.has(ai))}
function kaIni(B,V){const L=B.lauf,K=kaK(),Z={};B.seiten.forEach((s,i)=>{const T=[...new Set(V.tok.filter(t=>t.s===i&&kaLebt(V,t)).map(t=>t.ai))];Z[i]=T.reduce((a,ai)=>a+(+(K.iniZaehlt||{})[String(ai)]||1),0)+(+((L.iniMod||{})[i])||0)});
 const ord=Object.keys(Z).map(Number).filter(s=>V.tok.some(t=>t.s===s&&kaLebt(V,t))).map(s=>[s,Z[s],Math.random()]).sort((a,b)=>b[1]-a[1]||a[2]-b[2]);L.ord=ord.map(x=>x[0]);L.iniZ=Z;
 const gleich=ord.length>1&&ord[0][1]===ord[1][1];kaLog(B,'Runde '+L.r+' · Initiative: '+ord.map(x=>kaSeiteName(B,x[0])+' '+x[1]+' Truppentypen').join(' · ')+(gleich?' · Gleichstand, Münzwurf: '+kaSeiteName(B,ord[0][0]):''))}
function kaNaechsteSeite(B,V,ab){const L=B.lauf,o=L.ord;if(!o.length)return null;let i=ab==null?0:(o.indexOf(ab)+1);for(let n=0;n<o.length;n++){const s=o[(i+n)%o.length];if(kaTypen(V,s).length)return s}return null}
function kaRundeStart(B,V){const L=B.lauf;for(const t of V.tok){const u=L.u[t.id]=L.u[t.id]||{v:0,bd:[],fx:[]};u.rest=(t.W||{}).Bew||0;u.bew0=0;u.a=0;u.mv=null;u.bewegt=0;if(u.gb&&L.gbR&&L.gbR[t.id]===L.r-1){/* in der vorigen Runde gebunden: darf sich wieder bewegen */}}
 L.done={};L.ak=null;L.frage=null}
function kaRundeEnde(B,V){const L=B.lauf;
 for(const t of V.tok){const u=L.u[t.id];if(!u)continue;if(u.bewegt&&(u.bd||[]).length){for(const z of u.bd){const uz=L.u[z];if(uz&&uz.gb===t.id){uz.gb=null;kaLog(B,auTokName(V.tok.find(x=>x.id===z))+' ist frei (Binder hat sich bewegt)')}}u.bd=[]}u.fx=(u.fx||[]).filter(f=>f.bis==null||f.bis>L.r)}
 for(const s in L.pool){const p=L.pool[s];for(const q of p.runde||[]){const fx=q.fx;if(fx.art==='rundeOhneAngriff'){const ang=V.tok.some(t=>t.key===q.key&&(L.u[t.id]||{}).a);if(!ang)kaPoolPlus(B,s,Math.max(fx.min||1,Math.round(fx.p*p.start)),'Rundenende: '+q.k+' ohne Angriff')}}}
 L.r++;kaRundeStart(B,V);
 for(const s in L.pool){const p=L.pool[s];for(const q of p.runde||[]){const fx=q.fx;if(fx.art!=='runde')continue;if(L.r>=fx.ab&&((L.r-fx.ab)%(fx.jede||1))===0&&(fx.max==null||q.n<fx.max)){q.n++;kaPoolPlus(B,s,Math.max(fx.min||1,Math.round(fx.p*p.start)),'Runde '+L.r+': Nachschub ('+q.k+')')}}}
 L.ph='ini'}
function kaStart(B){const V0={B,sl:true,tok:(B.tok||[]).map(t=>Object.assign({},t,{W:kaWerteSL(B)[t.id]})),pos:B.pos,L:null,F:fdF(B)};
 B.lauf={r:1,ph:'ini',ord:[],ak:null,done:{},u:{},pool:kaPoolStart(B),log:[],seen:{},xa:{},fae:{},iniMod:{},hz:{},frage:null,fseq:0};V0.L=B.lauf;
 for(const id of Object.keys(B.pos||{}))if(!V0.tok.find(t=>t.id===id))delete B.pos[id];kaRundeStart(B,V0);
 kaLog(B,'Schlacht begonnen · Armee-Pool: '+Object.entries(B.lauf.pool).map(([s,p])=>kaSeiteName(B,+s)+' '+p.n+' W20'+(p.n>p.start?' ('+p.start+' + Boni)':'')).join(' · '))}
function kaVerlust(B,V,id,n){if(!n)return;const L=B.lauf,u=L.u[id]=L.u[id]||{v:0,bd:[],fx:[]},t=V.tok.find(z=>z.id===id);if(!t)return;u.v=Math.max(0,(u.v||0)+n);const max=(t.W||{}).Verl||1;
 if(u.v>=max&&!u.tot){u.tot=1;delete B.pos[id];for(const z of u.bd||[]){const uz=L.u[z];if(uz&&uz.gb===id)uz.gb=null}u.bd=[];if(u.gb){const ub=L.u[u.gb];if(ub)ub.bd=(ub.bd||[]).filter(x=>x!==id);u.gb=null}kaLog(B,auTokName(t)+' ('+kaSeiteName(B,t.s)+') ist aus dem Spiel ('+u.v+' Verluste)')}
 else if(n<0&&u.tot&&u.v<max){u.tot=0;kaLog(B,auTokName(t)+' wieder im Spiel – SL setzt sie aufs Feld')}}
function kaDarf(B,tok,wer){if(wer==='SL')return true;if(!tok)return false;const t=B.teil.find(z=>z.key===tok.key);return lvOwner(tok.key)===wer||(t&&t.fu===wer)}
function kaAktiv(B,tok){const L=B.lauf;return L.ph==='akt'&&L.ak&&L.ak.s===tok.s&&L.ak.typ===tok.ai}
function kaGehe(B,V,tok,pfad,abg,fort){/* läuft den Pfad Feld für Feld; hält bei möglicher Bindung (Live-Rückfrage) */const L=B.lauf,u=L.u[tok.id];V._bel=kaBelegt(V);
 const von=fort&&u.mv&&u.mv.r===L.r?u.mv.von:B.pos[tok.id].slice(),vorK=fort&&u.mv&&u.mv.r===L.r?u.mv.kost:0;
 const setze=(p,kost)=>{B.pos[tok.id]=p.slice();u.rest-=kost;u.bew0=(u.bew0||0)+kost;u.bewegt=1;u.mv={von,kost:vorK+kost,r:L.r}};
 for(let i=1;i<pfad.length;i++){const st=pfad[i],p=st.p,q=pfad[i-1].p;
  if(u.gb){const bt=V.tok.find(z=>z.id===u.gb),bp=bt&&B.pos[bt.id];if(bp&&fdDist(p,bp)>1){kaLog(B,'Gelegenheitsangriff fällig: '+auTokName(bt)+' ('+kaSeiteName(B,bt.s)+') greift '+auTokName(tok)+' mit der Hälfte seiner W20 Max an (ohne Pool)');const ub=L.u[bt.id];if(ub)ub.bd=(ub.bd||[]).filter(x=>x!==tok.id);u.gb=null;u.gl=1}}
  const occ=V._bel.get(p[0]+','+p[1]);if(occ&&occ.id!==tok.id)continue;/* nur Durchzug durch eigene Einheit */
  if(kaVerschanztFeld(V.F,p[0],p[1]))continue;
  const bin=V.tok.filter(z=>z.s!==tok.s&&kaLebt(V,z)&&!(abg||[]).includes(z.id)&&z.id!==u.gb&&fdDist(V.pos[z.id],p)<=1&&fdDist(V.pos[z.id],q)>1&&((L.u[z.id]||{}).bd||[]).length<((z.W||{}).Bind||0));
  if(bin.length){setze(p,st.d);const b=bin[0];L.fseq=(L.fseq||0)+1;L.frage={id:L.fseq,binder:b.id,ziel:tok.id,rest:pfad.slice(i).map(x=>({p:x.p,d:x.d-st.d})),abg:(abg||[]).slice()};
   kaLog(B,auTokName(tok)+' betritt die Nahkampfreichweite von '+auTokName(b)+' – Bindung? (wartet auf '+sbSpName(lvOwner(b.key)||(B.teil.find(z=>z.key===b.key)||{}).fu||'SL')+')');return 'frage'}}
 const ziel=pfad[pfad.length-1],o=V._bel.get(ziel.p[0]+','+ziel.p[1]);if(o&&o.id!==tok.id)return 'besetzt';setze(ziel.p,ziel.d);return 'ok'}
function kaTun(B,a,wer){const L=B.lauf;if(!L||B.status!=='laeuft')return 'Schlacht läuft nicht';const V=kaV(B.id);const tok=a.t?V.tok.find(z=>z.id===a.t):null;const sp=auSpSeite(B);
 const spSeite=s=>wer==='SL'||(s===sp&&swListe().some(p=>p.benutzer===wer));
 switch(a.typ){
 case 'typ':{if(L.ph!=='akt'||!L.ak||L.ak.s!==a.s||L.ak.typ!=null)return 'Jetzt kein Truppentyp zu wählen';if(!spSeite(a.s))return 'Nicht deine Seite';if(!kaTypen(V,a.s).includes(+a.ai))return 'Truppentyp nicht verfügbar';
  L.ak.typ=+a.ai;kaLog(B,kaSeiteName(B,a.s)+' aktiviert '+sbArtName(+a.ai)+' ('+V.tok.filter(t=>t.s===a.s&&t.ai===+a.ai&&kaLebt(V,t)).length+' Einheiten)'+(wer!=='SL'?' · gewählt von '+sbSpName(wer):''));return 'ok'}
 case 'mv':{if(!tok||!kaLebt(V,tok))return 'Einheit nicht auf dem Feld';if(!kaDarf(B,tok,wer))return 'Nicht deine Einheit';if(wer!=='SL'&&!kaAktiv(B,tok))return 'Einheit ist nicht aktiviert';if(L.frage)return 'Bindungsfrage offen';
  const u=L.u[tok.id];if(u.gb&&u.gbR===L.r)return 'Gebunden – keine Bewegung mehr in dieser Runde';const D=kaErreich(V,tok,u.rest||0),P=kaPfad(D,a.p);if(!P||P.length<2)return 'Ziel nicht erreichbar';
  const r=kaGehe(B,V,tok,P,[]);if(r==='besetzt')return 'Zielfeld besetzt';if(r==='ok')kaLog(B,auTokName(tok)+' ('+kaSeiteName(B,tok.s)+') bewegt sich '+P[P.length-1].d+' Felder');return 'ok'}
 case 'undo':{if(!tok||!kaDarf(B,tok,wer))return 'Nicht deine Einheit';const u=L.u[tok.id];if(!u||!u.mv||u.mv.r!==L.r||u.a||u.gl||u.gb||L.frage)return 'Keine Bewegung zurückzunehmen';B.pos[tok.id]=u.mv.von;u.rest+=u.mv.kost;u.bew0-=u.mv.kost;if(u.bew0<=0)u.bewegt=0;u.mv=null;kaLog(B,auTokName(tok)+': Bewegung zurückgenommen');return 'ok'}
 case 'bind':{const f=L.frage;if(!f||f.id!==+a.f)return 'Keine offene Frage';const bt=V.tok.find(z=>z.id===f.binder),zt=V.tok.find(z=>z.id===f.ziel);if(!kaDarf(B,bt,wer))return 'Nicht deine Einheit';L.frage=null;
  if(a.ja){const uz=L.u[zt.id],ub=L.u[bt.id];uz.gb=bt.id;uz.gbR=L.r;uz.rest=0;ub.bd=(ub.bd||[]).concat([zt.id]);kaLog(B,auTokName(bt)+' bindet '+auTokName(zt)+' – Bewegung beendet');return 'ok'}
  kaLog(B,auTokName(bt)+' bindet nicht');const pf=[{p:B.pos[zt.id],d:0}].concat(f.rest.slice(1));if(pf.length>1){V._bel=kaBelegt(V);const r=kaGehe(B,V,zt,pf,f.abg.concat([bt.id]),1);if(r==='besetzt')kaLog(B,auTokName(zt)+': Zielfeld besetzt, bleibt stehen')}return 'ok'}
 case 'atk':{if(!tok||!kaLebt(V,tok))return 'Angreifer nicht auf dem Feld';if(!kaDarf(B,tok,wer))return 'Nicht deine Einheit';if(wer!=='SL'&&!kaAktiv(B,tok))return 'Einheit ist nicht aktiviert';const u=L.u[tok.id];if(u.a)return 'Hat in dieser Runde schon angegriffen';
  const z=V.tok.find(x=>x.id===a.z);if(!z||!kaLebt(V,z)||z.s===tok.s)return 'Ungültiges Ziel';const I=kaAngriffInfo(V,tok,z);if(!I)return 'Ungültiges Ziel';if(I.ungueltig&&wer!=='SL')return I.ungueltig;
  if(!I.nah){const S=kaSiehtSeite(V,tok.s);const zp=B.pos[z.id];if(!S.has(zp[0]+','+zp[1])&&wer!=='SL')return 'Ziel für deine Seite nicht sichtbar'}
  const pool=Math.max(0,Math.min(I.max-I.frei,Math.round(+a.pool||0))),krit=Math.max(0,Math.min(pool+I.frei,Math.round(+a.krit||0))),rp=Math.max(0,Math.round(+a.rp||0)),rz=Math.max(0,Math.round(+a.rz||0)),vz=Math.max(0,Math.round(+a.vz||0)),ve=Math.max(0,Math.round(+a.ve||0));
  const kosten=pool+rp+(I.extra||0);const ps=L.pool[tok.s];if(ps&&kosten>ps.n&&wer!=='SL'&&pool+rp>0)return 'Nicht genug W20 im Pool ('+ps.n+')';
  u.a=1;u.aufg=1;const K=kaK();if(I.nah){if(!(K.schnell||[]).includes(tok.ai))u.rest=Math.floor((u.rest||0)/2)}else if(!(K.reiter||[]).includes(tok.ai))u.rest=0;
  if(ps){ps.n=Math.max(0,ps.n-kosten+krit)}if(rz&&L.pool[z.s])L.pool[z.s].n=Math.max(0,L.pool[z.s].n-rz);
  kaLog(B,auTokName(tok)+' ('+kaSeiteName(B,tok.s)+') '+(I.nah?'greift im Nahkampf an':'schießt auf')+' '+auTokName(z)+' ('+kaSeiteName(B,z.s)+'): Zielwert '+I.zw+'+, '+(I.frei+pool)+' W20 ('+pool+' aus dem Pool'+(I.extra?', +1 Sturm':'')+')'+(krit?', '+krit+' Krit zurück':'')+(rp?', '+rp+' Wiederholung':'')+(rz?', Ziel '+rz+' Wiederholung':'')+' · Verluste Ziel '+vz+(ve?' · eigene '+ve:''));
  kaVerlust(B,V,z.id,vz);kaVerlust(B,V,tok.id,ve);return 'ok'}
 case 'fae':{if(!tok)return 'Keine Einheit';if(!kaDarf(B,tok,wer))return 'Nicht deine Einheit';const f=kaFaehListe(V,tok).find(x=>x.key===a.k);if(!f||!f.a)return 'Keine aktive Fähigkeit';if(!kaFaehFrei(V,f))return 'Schon eingesetzt';
  L.fae[f.key]=L.r;kaLog(B,auTokName(tok)+' setzt „'+f.n+'“ ein: '+f.x);const m=/Armee-Pool \+(\d+) W20/.exec(f.x);if(m)kaPoolPlus(B,tok.s,+m[1],f.n);const fx=f.k&&(kaK().poolFx||{})[f.k];
  if(fx&&fx.art==='aktiv'){const p=L.pool[tok.s];kaPoolPlus(B,tok.s,Math.max(fx.min||1,Math.round(fx.p*p.start)),f.n)}return 'ok'}
 case 'held':{const h=(B.held||[]).find(x=>x.id===a.h);if(!h)return 'Held unbekannt';if(wer!=='SL'&&h.b!==wer)return 'Nicht dein Held';const von=V.tok.find(t=>t.id===h.an),nach=V.tok.find(t=>t.id===a.an);if(!nach||!kaLebt(V,nach)||nach.s!==(von||nach).s)return 'Ungültige Einheit';
  if((B.held||[]).some(x=>x.an===nach.id))return 'Diese Einheit führt schon ein Held';if(wer!=='SL'){if((L.hz||{})[h.id]===L.r)return 'Held hat in dieser Runde schon gewechselt';if(von&&kaLebt(V,von)&&fdDist(B.pos[von.id],B.pos[nach.id])>1)return 'Nur zu einer angrenzenden Einheit'}
  h.an=nach.id;L.hz[h.id]=L.r;kaLog(B,'Held '+h.n+' wechselt zu '+auTokName(nach));return 'ok'}
 case 'fertig':{if(!L.ak||!spSeite(L.ak.s))return 'Nicht deine Aktivierung';L.ak.fertig=1;kaLog(B,kaSeiteName(B,L.ak.s)+': Aktivierung abgeschlossen'+(wer!=='SL'?' ('+sbSpName(wer)+')':''));return 'ok'}
 }
 if(wer!=='SL')return 'Nur Spielleitung';
 switch(a.typ){
 case 'next':{if(L.frage)return 'Erst die Bindungsfrage beantworten';
  if(L.ph==='ini'){kaIni(B,V);L.ph='akt';const s=kaNaechsteSeite(B,V,null);if(s==null){L.ph='ende';return 'ok'}L.ak={s,typ:null};return 'ok'}
  if(L.ph==='akt'){if(L.ak&&L.ak.typ==null)return 'Erst einen Truppentyp wählen (oder für die Seite wählen)';if(L.ak){(L.done[L.ak.s]=L.done[L.ak.s]||[]).push(L.ak.typ)}const s=kaNaechsteSeite(B,V,L.ak?L.ak.s:null);
   if(s==null){L.ph='ende';L.ak=null;kaLog(B,'Runde '+L.r+': alle Truppentypen haben gehandelt');return 'ok'}L.ak={s,typ:null};return 'ok'}
  if(L.ph==='ende'){kaRundeEnde(B,V);return 'ok'}return 'ok'}
 case 'setpos':{if(!tok)return 'Keine Einheit';if(a.p){const b=kaBelegt(V).get(a.p[0]+','+a.p[1]);if(b&&b.id!==tok.id)return 'Feld besetzt';B.pos[tok.id]=a.p.slice()}else delete B.pos[tok.id];kaLog(B,'SL versetzt '+auTokName(tok));return 'ok'}
 case 'verl':{if(!tok)return 'Keine Einheit';kaVerlust(B,V,tok.id,+a.n);kaLog(B,'SL: '+auTokName(tok)+' Verluste '+(a.n>0?'+':'')+a.n);return 'ok'}
 case 'pool':{kaPoolPlus(B,a.s,+a.n,'SL-Korrektur');return 'ok'}
 case 'ini':{L.iniMod[a.s]=(+L.iniMod[a.s]||0)+(+a.n);return 'ok'}
 case 'rest':{if(!tok)return 'Keine Einheit';const u=L.u[tok.id];u.rest=Math.max(0,(u.rest||0)+(+a.n));if(a.n<0)u.a=u.a;return 'ok'}
 case 'reset':{if(!tok)return 'Keine Einheit';const u=L.u[tok.id];if(a.was==='a')u.a=0;if(a.was==='gb'&&u.gb){const ub=L.u[u.gb];if(ub)ub.bd=(ub.bd||[]).filter(x=>x!==tok.id);u.gb=null}if(a.was==='fae')for(const k of Object.keys(L.fae))if(k.startsWith(tok.id+'|')||k.startsWith(tok.key+'|'))delete L.fae[k];kaLog(B,'SL setzt zurück: '+auTokName(tok)+' ('+a.was+')');return 'ok'}
 }
 return 'Unbekannte Aktion'}
/* ---------------- Ausführen: SL direkt, Spieler über die Tisch-Datei */
function kaAusfuehren(bid,a){const B=lvB(bid);if(!B)return;if(sbSl()){const r=kaTun(B,a,'SL');if(r!=='ok'){status(r,true);return}v7Dirty++;lvPubPlan();kaNeu();return}
 const ich=v1095Ich();V1122.zug[bid]=V1122.zug[bid]||[];const id=Date.now()*10+(++V1122.seq%10);V1122.zug[bid].push(Object.assign({id},a));if(V1122.zug[bid].length>40)V1122.zug[bid].splice(0,V1122.zug[bid].length-40);
 if(a.typ==='mv')V1122.warte[bid]=Object.assign(V1122.warte[bid]||{},{[a.t]:a.p});clearTimeout(V1122.schreibT[bid]);
 V1122.schreibT[bid]=setTimeout(async()=>{try{await v1097Mod(V1115_T,'schlachten/'+ich+'.json',sbTok(),o=>{o=o&&o.b?o:{v:1,b:{}};o.lv=o.lv||{};const e=o.lv[bid]=o.lv[bid]||{x:{}};e.zug={a:V1122.zug[bid].slice()};o.t=Date.now();return o},'Schlacht · '+v1095Wer());status('Übertragen – die App der Spielleitung führt es aus.')}catch(e){status('Nicht gesendet: '+(e.message||e),true)}},250);kaNeu()}
function kaUebernehmen(ben,lv){const D=sbD();let n=0;for(const [bid,e] of Object.entries(lv||{})){const B=(D.lv||[]).find(b=>b.id===bid);if(!B||B.status!=='laeuft'||!e||!e.zug||!B.lauf)continue;const L=B.lauf;L.xa=L.xa||{};
 for(const a of (e.zug.a||[]).slice().sort((x,y)=>x.id-y.id)){if(+a.id<=(+L.xa[ben]||0))continue;L.xa[ben]=+a.id;const r=kaTun(B,a,ben);if(r!=='ok')kaLog(B,'Abgelehnt ('+sbSpName(ben)+'): '+r);n++}}return n}
{const _u=lvUebernehmen;lvUebernehmen=function(ben,lv){return _u.apply(this,arguments)+kaUebernehmen(ben,lv)}}
lvSlTick=(function(_alt){return async function(){const D=sbD();if(sbMode()!=='sl'||!(D.lv||[]).some(b=>['vorbereitung','aufstellung','laeuft'].includes(b.status)))return false;let L;try{L=await swDir(V1115_T,'schlachten')}catch(e){return false}let n=0;
 for(const f of L){const m=/^(.+)\.json$/.exec(f.name||'');if(!m||m[1]==='sl'||m[1]==='live')continue;if(V1119.shas[f.name]===f.sha)continue;try{const o=await sbGet('schlachten/'+f.name);V1119.shas[f.name]=f.sha;if(o&&o.lv)n+=lvUebernehmen(m[1],o.lv)}catch(e){}}
 if(n){v7Dirty++;await lvPubWrite();try{const E=fdE();if(E&&(E.mode==='au'||E.mode==='ka')){fdNeuZeichnen();(E.mode==='au'?auSeite:kaSeite)()}}catch(e){}}return n>0}})(lvSlTick);
/* Veröffentlichung für die Spielerseite: eigene Einheiten mit Werten und Fähigkeiten, sichtbare Gegner, letzte bekannte Positionen, Pool (Gegner grob) */
{const _p=lvPubB;lvPubB=function(B){const o=_p.apply(this,arguments);if(B.status!=='laeuft'||!B.lauf||!o.au)return o;const L=B.lauf,sp=auSpSeite(B),V=kaV(B.id);
 const ids=new Set(o.au.tok.map(t=>t.id));o.au.tok=o.au.tok.map(t=>{const T=V.tok.find(z=>z.id===t.id)||{};const f=kaFaehListe(V,T);const fa=f.find(x=>x.typ==='Art-Fähigkeit'),ua=f.find(x=>x.typ.startsWith('Einzig'));
  return Object.assign({},t,{W:T.W,fa:fa?[fa.n,fa.a?'A':'P',fa.x]:null,ua:ua?[ua.n,ua.a?'A':'P',ua.x]:null,xi:f.filter(x=>x.k).map(x=>[x.k,x.n,x.x])})});
 for(const t of o.au.tok)if((L.u[t.id]||{}).tot)delete o.au.pos[t.id];
 const S=kaSiehtSeite(V,sp),F=kaFeindSichtbar(V,sp,S),seen=L.seen[sp]=L.seen[sp]||{};for(const t of F)seen[t.id]=[...B.pos[t.id],L.r];
 const sichtbar=new Set(F.map(t=>t.id));const alt=[];for(const [id,q] of Object.entries(seen)){if(sichtbar.has(id))continue;const t=V.tok.find(z=>z.id===id);if(!t||(L.u[id]||{}).tot){delete seen[id];continue}alt.push({id,ai:t.ai,s:t.s,nr:t.nr,p:[q[0],q[1]],r:q[2]})}
 const pool={};for(const [s,p] of Object.entries(L.pool))pool[s]=+s===sp?{n:p.n,start:p.start}:{grob:kaPoolGrob(p)};
 const u={};for(const [id,x] of Object.entries(L.u))if(ids.has(id))u[id]=x;else if(sichtbar.has(id))u[id]={v:x.v,tot:x.tot,gb:x.gb};
 const fae={};for(const [k,r] of Object.entries(L.fae))if(ids.has(k.split('|').slice(0,-1).join('|'))||o.au.tok.some(t=>k.startsWith(t.key+'|')))fae[k]=r;
 const fr=L.frage?{id:L.frage.id,binder:L.frage.binder,ziel:L.frage.ziel,an:ids.has(L.frage.binder)}:null;
 o.ka={r:L.r,ph:L.ph,ord:L.ord,ak:L.ak,done:L.done,u,pool,fae,frage:fr,hz:L.hz,log:L.log.slice(-60),feind:F.map(t=>({id:t.id,key:t.key,ai:t.ai,s:t.s,nr:t.nr,n:t.n,p:B.pos[t.id],zn:(t.W||{}).Neg||0})),alt};return o}}
/* ---------------- Oberfläche */
function kaNeu(){fdNeuZeichnen();kaSeite()}
function kaOffen(bid){const V=kaV(bid);if(!V)return;const [BW,BH]=fdBW(V.F);let el=$('fdEd');if(el)el.remove();
 V1120.E={bid,mode:'ka',tool:'ka',vb:[0,0,BW,BH],ptr:new Map(),undo:[],redo:[],v:{},sel:null,spAns:0};el=document.createElement('div');el.id='fdEd';el.className='fd-ov';
 const A=V1122.anz,tg=(k,n,t)=>'<button data-kat="'+k+'" class="'+(A[k]?'on':'')+'" title="'+esc(t)+'">'+n+'</button>';
 el.innerHTML='<div class="fd-top"><b id="kaKopf">Schlacht</b><span class="fd-sp"></span><span id="kaPool" class="ka-pool"></span>'+(sbSl()?'<button data-ka="next" class="ka-next">Nächster Schritt ›</button>':'')+'<button data-fd="zoomp">+</button><button data-fd="zoomm">−</button><button data-fd="fit">Ganz</button><button data-fd="zu">Schließen</button></div>'
  +'<div class="fd-main"><div class="fd-tools"><button data-fdt="ka" title="Auswählen und bewegen">➤<small>Wählen</small></button><button data-fdt="hand" title="Karte verschieben">✥<small>Karte</small></button>'
  +tg('bew','Bew.','Bewegungsbereich der gewählten Einheit')+tg('rw','RW','Reichweite (Fernkampf) bzw. Nahkampfreichweite')+tg('sicht','Sicht','Sichtfeld der gewählten Einheit')+tg('bind','Bind.','Bindungen als Pfeile')+tg('namen','Namen','Heeresnamen')+(sbSl()?tg('spAns','Spieler','So anzeigen, wie die Spielerseite es sieht'):'')+'</div>'
  +'<div class="fd-board"><svg id="fdSvg" xmlns="http://www.w3.org/2000/svg"></svg><div class="fd-info" id="fdInfo"></div></div><div class="fd-side" id="fdSide"></div></div>';
 document.body.appendChild(el);const sv=$('fdSvg');sv.addEventListener('pointerdown',fdDown);sv.addEventListener('pointermove',fdMove);sv.addEventListener('pointerup',fdUp);sv.addEventListener('pointercancel',fdUp);sv.addEventListener('wheel',fdWheel,{passive:false});sv.addEventListener('contextmenu',e=>e.preventDefault());
 kaNeu()}
function kaAnsicht(E){const V=kaV(E.bid);if(!V)return null;if(V.sl&&V1122.anz.spAns){/* SL sieht wie die Spielerseite */const sp=auSpSeite(V.B),S=kaSiehtSeite(V,sp),F=new Set(kaFeindSichtbar(V,sp,S).map(t=>t.id));V.tok=V.tok.filter(t=>t.s===sp&&!t.hid||F.has(t.id));V.spSicht=S}return V}
function kaZeichnen(E,sv){const V=kaAnsicht(E);if(!V)return;const L=V.L||{},A=V1122.anz,sel=E.selTok&&V.tok.find(t=>t.id===E.selTok);let x='';V._bel=kaBelegt(V);
 if(sel&&V.pos[sel.id]){const u=kaU(V,sel.id);
  if(A.sicht){let g='';for(const k of kaSichtFelder(V,sel)){const [c,r]=fdPar(k);g+='<polygon points="'+fdPts(c,r)+'"/>'}x+='<g fill="rgba(255,255,230,.22)" stroke="none">'+g+'</g>'}
  if(A.bew&&(u.rest||0)>0){const D=kaErreich(V,sel,u.rest||0);let g='',h='';for(const [k,e] of D){if(e.zwischen||e.d===0)continue;const [c,r]=fdPar(k);g+='<polygon points="'+fdPts(c,r)+'"/>';h+='<text x="'+fdC(c,r)[0].toFixed(1)+'" y="'+(fdC(c,r)[1]+3).toFixed(1)+'" font-size="9" text-anchor="middle" fill="#1d4a33" font-family="Inter,sans-serif">'+e.d+'</text>'}x+='<g fill="rgba(47,107,79,.18)" stroke="#2f6b4f" stroke-width=".8">'+g+'</g>'+h}
  if(A.rw){const W=sel.W||{},p=V.pos[sel.id],rw=W.RW||0,reich=+(kaK().reich||{})[String(sel.ai)]||1,R=Math.max(rw,reich);let g='';for(let rr=1;rr<=R;rr++)for(const h of fdRing(p[0],p[1],rr))if(fdIn(V.F,h[0],h[1]))g+='<polygon points="'+fdPts(h[0],h[1],rr<=reich?0.92:0.97)+'" stroke="'+(rr<=reich?'#9b2d20':'#c8541f')+'"/>';x+='<g fill="none" stroke-width="1.3" stroke-dasharray="3 2">'+g+'</g>'}}
 if(V.spSicht){let g='';for(let r=0;r<V.F.gr[1];r++)for(let c=0;c<V.F.gr[0];c++)if(!V.spSicht.has(c+','+r))g+='<polygon points="'+fdPts(c,r,1.02)+'"/>';x+='<g fill="rgba(40,30,22,.35)">'+g+'</g>'}
 for(const a of V.alt||[]){const [cx,cy]=fdC(a.p[0],a.p[1]);x+='<g opacity=".38">'+auTokSvg(Object.assign({n:''},a),cx,cy,{sides:V.B.seiten})+'<text x="'+cx.toFixed(1)+'" y="'+(cy+24).toFixed(1)+'" font-size="8" text-anchor="middle" fill="#2b1e16" font-family="Inter,sans-serif">R'+a.r+'</text></g>'}
 const H=new Set(((V.sl?V.B.held:(V.B.au||{}).held)||[]).map(h=>h.an));
 for(const t of V.tok){const p=V.pos[t.id];if(!p||kaU(V,t.id).tot)continue;const [cx,cy]=fdC(p[0],p[1]),u=kaU(V,t.id),akt=L.ak&&L.ak.s===t.s&&L.ak.typ===t.ai;
  if(akt)x+='<circle cx="'+cx.toFixed(1)+'" cy="'+cy.toFixed(1)+'" r="21" fill="rgba(214,167,44,.28)" stroke="#d6a72c" stroke-width="2"/>';
  x+='<g'+((V1122.warte[E.bid]||{})[t.id]?' opacity=".55"':'')+'>'+auTokSvg(t,cx,cy,{sides:V.B.seiten,sel:E.selTok===t.id,held:H.has(t.id),namen:A.namen,sl:V.sl})+'</g>';
  const v=u.v||0;if(v){const n=Math.min(v,5),w=(n-1)*6;for(let i=0;i<n;i++)x+='<circle cx="'+(cx-w/2+i*6).toFixed(1)+'" cy="'+(cy+21).toFixed(1)+'" r="2.6" fill="#c0201a" stroke="#5a0d0a" stroke-width=".6"/>';if(v>5)x+='<text x="'+(cx+w/2+5).toFixed(1)+'" y="'+(cy+24).toFixed(1)+'" font-size="8" font-weight="700" fill="#c0201a" font-family="Inter,sans-serif">+'+(v-5)+'</text>'}
  if(u.a)x+='<text x="'+(cx-17).toFixed(1)+'" y="'+(cy-11).toFixed(1)+'" font-size="10" fill="#7a6a55" font-family="Inter,sans-serif">⚔</text>'}
 if(A.bind)for(const t of V.tok){const u=kaU(V,t.id);if(!u.gb)continue;const b=V.tok.find(z=>z.id===u.gb);if(!b||!V.pos[b.id]||!V.pos[t.id])continue;const [x1,y1]=fdC(...V.pos[b.id]),[x2,y2]=fdC(...V.pos[t.id]),dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,col=lvFarbe((V.B.seiten[b.s]||{}).c);
  x+='<path d="M'+(x1+ux*4).toFixed(1)+' '+(y1+uy*4).toFixed(1)+' L'+(x2-ux*10).toFixed(1)+' '+(y2-uy*10).toFixed(1)+'" stroke="#fffaf0" stroke-width="8" stroke-linecap="round"/><path d="M'+(x1+ux*4).toFixed(1)+' '+(y1+uy*4).toFixed(1)+' L'+(x2-ux*10).toFixed(1)+' '+(y2-uy*10).toFixed(1)+'" stroke="'+col+'" stroke-width="4" stroke-linecap="round" marker-end="url(#kaPf'+b.s+')"/>'}
 x='<defs>'+V.B.seiten.map((s,i)=>'<marker id="kaPf'+i+'" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="'+lvFarbe(s.c)+'"/></marker>').join('')+'</defs>'+x;
 fdZeichneIn(sv,Object.assign({},V.F,{zo:{}}),{sl:V.sl&&!V1122.anz.spAns,sides:V.B.seiten,extra:x},E.vb);fdWetterSync()}
function kaKopf(V){const L=V.L||{},B=V.B;if(!L.r)return 'Schlacht';let ph=L.ph==='ini'?'Initiative':L.ph==='ende'?'Rundenende':'Aktivierung';
 if(L.ph==='akt'&&L.ak)ph+=' · '+kaSeiteName(B,L.ak.s)+(L.ak.typ!=null?': '+sbArtName(L.ak.typ):' wählt Truppentyp')+(L.ak.fertig?' · fertig':'');return 'Runde '+L.r+' · '+ph}
function kaSeite(){const E=fdE(),el=$('fdSide');if(!E||!el||E.mode!=='ka')return;const V=kaV(E.bid);if(!V)return;const L=V.L||{},B=V.B,sl=V.sl,ich=v1095Ich(),sp=auSpSeite(B);let h='';
 $('kaKopf').textContent=kaKopf(V);$('kaPool').innerHTML=Object.entries(L.pool||{}).map(([s,p])=>'<span style="border-left:4px solid '+lvFarbe((B.seiten[s]||{}).c)+'">'+esc(kaSeiteName(B,+s))+' <b>'+(p.n!=null?p.n:p.grob)+'</b>'+(p.start?'/'+p.start:'')+(sl?' <button data-ka="pool" data-s="'+s+'" data-n="-1">−</button><button data-ka="pool" data-s="'+s+'" data-n="1">+</button>':'')+'</span>').join('');
 const f=L.frage;if(f){const bt=V.tok.find(z=>z.id===f.binder),zt=V.tok.find(z=>z.id===f.ziel);const meine=sl||(bt&&(bt.own===ich||bt.fu===ich));
  h+='<div class="ka-frage"><b>Bindung?</b> '+esc(zt?auTokName(zt):'Einheit')+' betritt die Nahkampfreichweite von '+esc(bt?auTokName(bt):'Einheit')+'.'+(meine?'<div class="fd-row"><button data-ka="bind" data-f="'+f.id+'" data-ja="1">Binden</button><button data-ka="bind" data-f="'+f.id+'" data-ja="0">Nicht binden</button></div>':'<div class="fd-n">Wartet auf die Antwort der anderen Seite …</div>')+'</div>'}
 if(L.ph==='akt'&&L.ak&&L.ak.typ==null&&(sl||L.ak.s===sp)){const T=kaTypen(V,L.ak.s);h+='<div class="fd-h">'+esc(kaSeiteName(B,L.ak.s))+': Truppentyp wählen</div><div class="fd-row">'+T.map(ai=>'<button data-ka="typ" data-s="'+L.ak.s+'" data-ai="'+ai+'">'+esc(sbArtName(ai))+' ('+V.tok.filter(t=>t.s===L.ak.s&&t.ai===ai&&kaLebt(V,t)).length+')</button>').join('')+'</div>'}
 if(L.ph==='akt'&&L.ak&&L.ak.typ!=null&&(L.ak.s===sp||sl)&&!L.ak.fertig)h+='<div class="fd-row"><button data-ka="fertig">Aktivierung abgeschlossen</button></div>';
 if(sl&&L.ph==='ini')h+='<div class="fd-n">Initiative: '+B.seiten.map((s,i)=>esc(s.n)+' <button data-ka="ini" data-s="'+i+'" data-n="-1">−</button><button data-ka="ini" data-s="'+i+'" data-n="1">+</button> '+((L.iniMod||{})[i]?'('+(L.iniMod[i]>0?'+':'')+L.iniMod[i]+')':'')).join(' · ')+'</div>';
 const t=E.selTok&&V.tok.find(z=>z.id===E.selTok);
 if(t){const u=kaU(V,t.id),W=t.W||{},mein=sl||(t.s===sp&&(t.own===ich||t.fu===ich)),feind=!sl&&t.s!==sp,akt=L.ak&&L.ak.s===t.s&&L.ak.typ===t.ai;
  h+='<div class="fd-h">'+esc(auTokName(t))+' <small>'+esc(kaSeiteName(B,t.s))+'</small></div><p class="fd-n">'+esc(t.n||'')+(t.K?' · '+fmt(t.K)+' Köpfe':'')+'</p>';
  if(!feind){h+='<div class="sb-wrap"><table class="wkl-table sb-t lv-t"><thead><tr>'+LV_KOPF+'</tr></thead><tbody><tr>'+lvZeileW(W)+'</tr></tbody></table></div>';const nz=(kaK().nz||{})[String(t.ai)];if(nz)h+='<p class="fd-n">Im Nahkampf: '+esc(sbR().arten[t.ai].nz)+'</p>';
   h+='<div class="ka-stat"><span>Bewegung <b>'+(u.rest??W.Bew)+'</b>/'+W.Bew+'</span><span class="'+(u.a?'aus':'')+'">Angriff '+(u.a?'verbraucht':'frei')+'</span><span>Verluste <b>'+(u.v||0)+'</b>/'+W.Verl+'</span>'+(u.gb?'<span class="aus">gebunden</span>':'')+(akt?'<span class="an">aktiviert</span>':'')+'</div>'}
  else h+='<p class="fd-n">Gegnerische Einheit'+((u.v||0)?' · '+u.v+' Verluste':'')+(u.gb?' · gebunden':'')+'</p>';
  if(mein&&!feind){const can=sl||akt;h+='<div class="fd-row">'+(can&&!u.a?'<button data-ka="atkdlg">Angriff …</button>':'<button disabled>Angriff</button>')+(u.mv&&u.mv.r===L.r&&!u.a&&!u.gl&&!u.gb?'<button data-ka="undo">Bewegung zurück</button>':'')+'</div>';
   if(E.atk){const z=V.tok.find(x=>x.id===E.atk);h+=kaAtkHtml(V,t,z)}
   const FL=kaFaehListe(V,t);if(FL.length){h+='<div class="fd-g">Fähigkeiten</div>';for(const f of FL){const frei=kaFaehFrei(V,f);h+='<div class="ka-fae'+(f.a&&!frei?' aus':'')+'"><b>'+esc(f.n)+'</b> <small>'+esc(f.typ)+' · '+(f.a?'aktiv'+(f.proRunde?' (je Runde)':''):'passiv')+'</small><div>'+esc(f.x)+'</div>'+(f.a?(frei&&can?'<button data-ka="fae" data-k="'+esc(f.key)+'">Einsetzen</button>':'<span class="fd-n">'+(frei?'nur in der Aktivierung':'eingesetzt')+'</span>'):'')+'</div>'}}
   const hs=((sl?B.held:(B.au||{}).held)||[]).filter(x=>x.an===t.id);for(const x of hs){const K=(kaK().klassen||[]).find(k=>k.n===x.kl);h+='<div class="ka-fae"><b>Held '+esc(x.n)+'</b> <small>'+esc(x.kl)+' · Stufe '+x.st+(K?' · Ressource: '+esc(K.res):'')+'</small>'+(K?'<div>'+esc(K.x)+'</div>':'')+'<div class="fd-row">Wechseln zu angrenzender Einheit: Einheit wählen, dann <button data-ka="heldsel" data-h="'+esc(x.id)+'">Held wechseln …</button></div></div>'}}
  if(sl)h+='<div class="fd-g">SL</div><div class="fd-row">Verluste <button data-ka="verl" data-n="-1">−</button><button data-ka="verl" data-n="1">+</button> Bewegung <button data-ka="rest" data-n="-1">−</button><button data-ka="rest" data-n="1">+</button> <button data-ka="reset" data-was="a">Angriff frei</button><button data-ka="reset" data-was="gb">Bindung lösen</button><button data-ka="reset" data-was="fae">Fähigkeiten frei</button></div><div class="fd-row"><label class="fd-c"><input type="checkbox" data-kax="frei"'+(E.frei?' checked':'')+'> Frei versetzen (ohne Regeln)</label></div>'}
 else h+='<p class="fd-n">Einheit antippen: Werte, Bewegungsbereich und Reichweite. Eigene aktivierte Einheiten: Zielfeld antippen zum Bewegen.</p>';
 if(E.heldWahl)h+='<div class="ka-frage">Held wechseln: angrenzende eigene Einheit antippen. <button data-ka="heldab">Abbrechen</button></div>';
 h+='<div class="fd-h">Verlauf</div><div class="ka-log">'+(L.log||[]).slice(-30).reverse().map(l=>'<div><b>R'+l.r+'</b> '+esc(l.x)+'</div>').join('')+'</div>';
 el.innerHTML=h;document.querySelectorAll('#fdEd [data-kat]').forEach(b=>b.classList.toggle('on',!!V1122.anz[b.dataset.kat]));document.querySelectorAll('#fdEd [data-fdt]').forEach(b=>b.classList.toggle('on',b.dataset.fdt===E.tool))}
function kaAtkHtml(V,t,z){if(!z)return '<div class="ka-atk">Ziel auf der Karte antippen (gegnerische Einheit).</div>';const I=kaAngriffInfo(V,t,z);if(!I)return '';const p=(V.L.pool||{})[t.s]||{};
 return '<div class="ka-atk"><b>'+(I.nah?'Nahkampf':'Fernkampf')+'</b> auf '+esc(auTokName(z))+' · Entfernung '+I.d+(I.zeile?' · '+I.zeile:'')+(I.ungueltig?'<div class="aus">'+esc(I.ungueltig)+'</div>':'')
  +'<div>Zielwert <b class="zw">'+I.zw+'+</b> · W20 frei '+I.frei+' · W20 Max '+I.max+' · Krit Max '+I.krit+(I.nah?' · Aufreibung '+I.aufr+'−':'')+(I.cover?' · Deckung +'+I.cover:'')+'</div>'+(I.gruende.length?'<div class="fd-n">'+esc(I.gruende.join(' · '))+'</div>':'')
  +'<div class="fd-row">Pool-W20 <input type="number" min="0" max="'+Math.max(0,I.max-I.frei)+'" value="0" data-kaa="pool" style="width:52px"> (Pool '+(p.n??'?')+') · Krits zurück <input type="number" min="0" value="0" data-kaa="krit" style="width:48px"></div>'
  +'<div class="fd-row">Wiederholungen eigen <input type="number" min="0" value="0" data-kaa="rp" style="width:48px"> · Ziel <input type="number" min="0" value="0" data-kaa="rz" style="width:48px"></div>'
  +'<div class="fd-row">Verluste Ziel <input type="number" min="0" value="0" data-kaa="vz" style="width:52px"> · eigene (Aufreibung) <input type="number" min="0" value="0" data-kaa="ve" style="width:52px"></div>'
  +'<div class="fd-row"><button data-ka="atk">Angriff eintragen</button><button data-ka="atkab">Abbrechen</button></div><p class="fd-n">Würfeln am Tisch oder mit dem Würfelfenster; Zähigkeitswürfe legt die Seite des Ziels ab.</p></div>'}
/* Zeichnen und Zeiger */
{const _n=fdNeuZeichnen;fdNeuZeichnen=function(){const E=fdE();if(E&&E.mode==='ka'){cancelAnimationFrame(V1120.raf);V1120.raf=requestAnimationFrame(()=>{const sv=$('fdSvg');if(sv)kaZeichnen(E,sv)});return}return _n.apply(this,arguments)}}
{const _s=fdSeite;fdSeite=function(){const E=fdE();if(E&&E.mode==='ka'){kaSeite();return}return _s.apply(this,arguments)}}
{const _d=fdDown;fdDown=function(ev){const E=fdE();if(!E||E.mode!=='ka'||E.tool!=='ka')return _d.apply(this,arguments);const sv=$('fdSvg');sv.setPointerCapture(ev.pointerId);E.ptr.set(ev.pointerId,[ev.clientX,ev.clientY]);
 if(E.ptr.size===2){E.drag=null;E.pinch={d:fdPd(E),vb:E.vb.slice(),m:fdPm(E)};return}if(ev.button===1||ev.button===2){E.drag={pan:true,x:ev.clientX,y:ev.clientY,vb:E.vb.slice()};return}const [c,r]=fdHex(ev);E.drag={c,r,start:[c,r],au:true}}}
{const _m=fdMove;fdMove=function(ev){const E=fdE();if(!E||E.mode!=='ka'||!E.drag||!E.drag.au)return _m.apply(this,arguments);if(E.ptr.has(ev.pointerId))E.ptr.set(ev.pointerId,[ev.clientX,ev.clientY]);const [c,r]=fdHex(ev);E.drag.c=c;E.drag.r=r}}
{const _u=fdUp;fdUp=function(ev){const E=fdE();if(!E||E.mode!=='ka')return _u.apply(this,arguments);E.ptr.delete(ev.pointerId);if(E.pinch){if(E.ptr.size<2)E.pinch=null;return}const D=E.drag;E.drag=null;if(!D||D.pan)return;if(D.au)kaTap(E,D.start,[D.c,D.r])}}
function kaTap(E,s,e){const V=kaAnsicht(E);if(!V)return;V._bel=kaBelegt(V);const anS=V._bel.get(s[0]+','+s[1]),an=V._bel.get(e[0]+','+e[1]),ich=v1095Ich(),sp=auSpSeite(V.B);
 const eigen=t=>V.sl||(t.s===sp&&(t.own===ich||t.fu===ich));
 if(E.heldWahl){if(an&&an.s===sp||an&&V.sl){kaAusfuehren(E.bid,{typ:'held',h:E.heldWahl,an:an.id});E.heldWahl=null}kaNeu();return}
 if(E.atk!=null&&an&&E.selTok&&an.s!==(V.tok.find(t=>t.id===E.selTok)||{}).s){E.atk=an.id;kaNeu();return}
 if(s[0]!==e[0]||s[1]!==e[1]){if(anS&&eigen(anS)){if(V.sl&&E.frei)kaAusfuehren(E.bid,{typ:'setpos',t:anS.id,p:e});else kaAusfuehren(E.bid,{typ:'mv',t:anS.id,p:e});E.selTok=anS.id}return}
 if(an){E.selTok=an.id;E.atk=null;kaNeu();return}
 const t=E.selTok&&V.tok.find(z=>z.id===E.selTok);if(t&&eigen(t)&&V.pos[t.id]){if(V.sl&&E.frei)kaAusfuehren(E.bid,{typ:'setpos',t:t.id,p:e});else kaAusfuehren(E.bid,{typ:'mv',t:t.id,p:e});return}
 E.selTok=null;kaNeu()}
document.addEventListener('click',e=>{const ov=$('fdEd');if(!ov||!ov.contains(e.target))return;const E=fdE();if(!E||E.mode!=='ka')return;const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.fdt){E.tool=d.fdt;kaSeite();return}if(d.kat){V1122.anz[d.kat]=V1122.anz[d.kat]?0:1;kaNeu();return}if(!d.ka)return;const t=E.selTok;
 const box=$('fdSide'),num=k=>+((box.querySelector('[data-kaa="'+k+'"]')||{}).value||0);
 switch(d.ka){case 'next':return kaAusfuehren(E.bid,{typ:'next'});case 'pool':return kaAusfuehren(E.bid,{typ:'pool',s:d.s,n:+d.n});case 'ini':return kaAusfuehren(E.bid,{typ:'ini',s:+d.s,n:+d.n});
  case 'typ':return kaAusfuehren(E.bid,{typ:'typ',s:+d.s,ai:+d.ai});case 'fertig':return kaAusfuehren(E.bid,{typ:'fertig'});case 'bind':return kaAusfuehren(E.bid,{typ:'bind',f:+d.f,ja:d.ja==='1'});
  case 'undo':return kaAusfuehren(E.bid,{typ:'undo',t});case 'atkdlg':E.atk='';kaSeite();status('Ziel auf der Karte antippen.');return;case 'atkab':E.atk=null;kaSeite();return;
  case 'atk':if(!E.atk){status('Erst ein Ziel antippen.',true);return}kaAusfuehren(E.bid,{typ:'atk',t,z:E.atk,pool:num('pool'),krit:num('krit'),rp:num('rp'),rz:num('rz'),vz:num('vz'),ve:num('ve')});E.atk=null;return;
  case 'fae':return kaAusfuehren(E.bid,{typ:'fae',t,k:d.k});case 'verl':return kaAusfuehren(E.bid,{typ:'verl',t,n:+d.n});case 'rest':return kaAusfuehren(E.bid,{typ:'rest',t,n:+d.n});case 'reset':return kaAusfuehren(E.bid,{typ:'reset',t,was:d.was});
  case 'heldsel':E.heldWahl=d.h;kaSeite();return;case 'heldab':E.heldWahl=null;kaSeite();return}});
document.addEventListener('change',e=>{const ov=$('fdEd');if(!ov||!ov.contains(e.target))return;const E=fdE();if(!E||E.mode!=='ka')return;if(e.target.dataset.kax){E[e.target.dataset.kax]=e.target.checked?1:0}});
/* Spieler: Veröffentlichung neu → wartende Bewegungen bereinigen und neu zeichnen */
{const _l=lvSpLaden;lvSpLaden=async function(){const neu=await _l.apply(this,arguments);try{if(neu){for(const bid of Object.keys(V1122.warte)){const P=lvB(bid);if(!P||!P.au)continue;for(const id of Object.keys(V1122.warte[bid]))delete V1122.warte[bid][id]}const E=fdE();if(E&&E.mode==='ka'){fdNeuZeichnen();const a=document.activeElement;if(!(a&&$('fdSide')&&$('fdSide').contains(a)&&['INPUT','SELECT'].includes(a.tagName)))kaSeite()}}}catch(e){}return neu}}
/* ---------------- Steuerung in den Karten; Aufstellung: höchstens ein Held je Einheit */
{const _f=lvSlForm;lvSlForm=function(B){let h=_f.apply(this,arguments);if(!B)return h;
 if(B.status==='aufstellung')h=h.replace('<button disabled title="Folgt mit Etappe 4">Schlacht starten</button>','<button data-lvk="start" data-id="'+B.id+'">Schlacht starten</button>');
 if(B.status==='laeuft'){const L=B.lauf||{};h=h.replace('<button disabled title="Folgt mit Etappe 3">Aufstellung starten</button>','').replace('Die Schlachtrunden folgen mit Etappe 4.','');
  const blk='<div class="v7sub">Schlacht läuft · Runde '+(L.r||1)+'</div><div class="sb-row"><button data-lvk="offen" data-id="'+B.id+'">Schlacht öffnen</button> <button class="minor" data-lvk="zurueck" data-id="'+B.id+'">Zurück zur Aufstellung</button> <span class="sum-note">Pool: '+Object.entries(L.pool||{}).map(([s,p])=>esc(kaSeiteName(B,+s))+' '+p.n+'/'+p.start).join(' · ')+' · Abschluss und Verlustbuchung folgen mit Etappe 7.</span></div>';
  const k=h.indexOf('<div class="sb-row lv-fuss">');h=k>0?h.slice(0,k)+blk+h.slice(k):h+blk}return h}}
{const _k=lvSpKarte;lvSpKarte=function(P){let h=_k.apply(this,arguments);if(P.status!=='laeuft')return h;const K=P.ka||{};
 return h.replace(/<\/div>$/,'<div class="v7sub">Schlacht läuft · Runde '+(K.r||1)+'</div><div class="sb-row"><button data-lvk="offen" data-id="'+P.id+'">Schlacht öffnen</button> <span class="sum-note">'+esc(kaKopf({L:K,B:P}))+'</span></div></div>')}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-lvk]');if(!b)return;e.preventDefault();const d=b.dataset,B=lvB(d.id);if(!B)return;if(d.lvk==='offen')return kaOffen(d.id);if(!sbSl())return;
 if(d.lvk==='start'){if(!Object.keys(B.pos||{}).length){status('Noch keine Einheit aufgestellt.',true);return}B.status='laeuft';kaStart(B);v7Dirty++;lvPubPlan();sbRender();status('Schlacht gestartet. Initiative im Schlachtfenster mit „Nächster Schritt“.');kaOffen(B.id);return}
 if(d.lvk==='zurueck'){B.status='aufstellung';v7Dirty++;lvPubPlan();sbRender();status('Zurück zur Aufstellung; der Schlachtverlauf bleibt gespeichert und wird beim erneuten Start neu begonnen.')}});
{const _h=auUebernehmen;auUebernehmen=function(ben,lv){/* je Einheit höchstens ein Held */for(const e of Object.values(lv||{})){if(e&&e.au&&e.au.held){const seen=new Set();e.au.held=e.au.held.filter(h=>{if(seen.has(h.an))return false;seen.add(h.an);return true})}}return _h.apply(this,arguments)}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-au="held"]');if(!b)return;const E=fdE();if(!E||E.mode!=='au'||!E.selTok)return;const S=auSicht(E.bid);if(S&&S.held.some(h=>h.an===E.selTok)){e.stopImmediatePropagation();e.preventDefault();status('Diese Einheit führt schon einen Helden (höchstens 1 je Einheit).',true)}},true);
{const css=document.createElement('style');css.textContent='.ka-pool{display:flex;gap:8px;flex-wrap:wrap;font-size:12.5px}.ka-pool span{background:#24323a;padding:3px 8px;border-radius:4px}.ka-pool button{padding:0 6px!important;margin-left:2px}.ka-next{background:#d6a72c!important;color:#1a1208!important;font-weight:700}'
 +'.ka-stat{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0}.ka-stat span{background:#fbf4df;border:1px solid #c5b081;border-radius:4px;padding:2px 6px}.ka-stat .aus,.ka-fae.aus{opacity:.5}.ka-stat .an{background:#d6a72c;color:#1a1208}.ka-fae{background:#fbf4df;border:1px solid #c5b081;border-radius:6px;padding:5px 7px;margin:4px 0;line-height:1.35}.ka-fae.aus{filter:grayscale(1)}'
 +'.ka-frage{background:#fff3d6;border:2px solid #d6a72c;border-radius:6px;padding:6px 8px;margin:4px 0 8px}.ka-atk{background:#fffdf6;border:1px solid #b9a77f;border-radius:6px;padding:6px 8px;margin:6px 0}.ka-atk .zw{background:#24426b;color:#fff;padding:1px 6px;border-radius:4px}.ka-atk .aus{color:#9b2d20;font-weight:600}'
 +'.ka-log{max-height:240px;overflow:auto;font-size:11.5px}.ka-log div{padding:2px 0;border-bottom:1px dotted #b79d68}.fd-tools button.on{background:#d6a72c;color:#1a1208}#fdSide .lv-t th,#fdSide .lv-t td{padding:2px 4px;font-size:11.5px;white-space:nowrap}';document.head.appendChild(css)}
