
/* ================================================================ V11.31 · Schiffskampf, Etappe 4: Runden, Manöverpunkte, Bewegung, Feuerwinkel, Sicht
   Gefechtsstart aus der Aufstellung: Überraschungsrunde (SL markiert), Initiative W20 + Initiativwert (App; Tischwerte der Spieler aus der Aufstellung),
   Gleichstand nach Regel. Schiff am Zug: der Steuernde (Spieler oder SL) handelt und beendet den Zug, die SL kann jederzeit handeln und weiterschalten.
   MP nach Regel (Start = Regeneration, ab dem zweiten eigenen Zug + Regeneration bis Max MP, Ausgabe je Zug höchstens Rundengrenze).
   Bewegung: Fahrt (Feld geradeaus antippen, Vorschau mit MP und Gelände), Wende 90°/180° um den Drehpunkt, Seitversatz (Flügelsegel), Ausweichen,
   Bewegungsmanöver der Typen und Module automatisch, übrige Manöver als Knopf; Rückgängig bis zum ersten Angriff oder Zugende.
   Gelände: Strömung ±1, Miralband entlang −1, Trümmer +1 und 1W6 Rumpf, Wirbel Wende +1 und Drift am Rundenende, Miralsturm Wende +1,
   Leerensturm 1W4 Segel am Rundenende (außer Nebelbank/Deckung). Feuerwinkel als Kegel (nah/weit, Mindestreichweite) und Linie zum Ziel.
   Sicht: verborgene und getarnte Schiffe bis Angriff, Nachbarschaft oder Entdecken (SL); Nebelbank und Leerensturm über 6 Felder.
   Spieler senden Befehle über schlachten/<benutzer>.json Feld se[<Gefecht>].cmd; die SL-App führt sie geprüft aus und veröffentlicht. */
const V1131={send:{},seq:0,offen:{}};
const SE_RE=(dx,dy)=>[-dy,dx],SE_LI=(dx,dy)=>[dy,-dx];
const SE_TARN=['Illusionsmantel','Signaturdämpfer'];
function seKMods(s){return Object.values((s&&s.module)||{}).flat()}
function seKWet(F){return Object.assign({miral:0,leere:0},F.wetter||{})}
/* ---------------- Ansicht (SL: Arbeitsstand; Spieler: Veröffentlichung) */
function seKAns(bid,spAns){const B=seB(bid);if(!B||!B.lauf)return null;const sl=sbSl()&&!spAns,ich=v1095Ich(),sp=seSpSeite(B);
 if(sbSl()){const T=seTeiln(B).filter(t=>(B.pos||{})[t.k]),L=B.lauf,vis=spAns?seKSicht(B):null;const tok=spAns?T.filter(t=>t.s===sp?!t.hid:vis.has(t.k)):T;
  return {B,sl,ich,sp,tok,pos:B.pos,st:L.s,F:fdF(B),L,bog:k=>{const s=seBogen(B,k);return s},voll:k=>true}}
 const L=B.lauf||{},tok=((B.au||{}).tok||[]).concat(L.tokG||[]);return {B,sl:false,ich,sp,tok,pos:Object.assign({},(B.au||{}).pos||{},L.posG||{}),st:L.s||{},F:Object.assign({frei:1,q:1},B.feld||{gr:B.gr,fl:{},li:[],ob:{},zo:{}}),L,
  bog:k=>{const x=(B.schiffe||[]).find(s=>s.k===k);return x&&x.bog?seKopie(x.bog):null},voll:k=>((B.au||{}).tok||[]).some(t=>t.k===k)}}
function seKTok(A,k){return A.tok.find(t=>t.k===k)||null}
function seKDarf(A,k){if(A.sl)return true;const t=seKTok(A,k);return !!t&&t.s===A.sp&&(t.own===A.ich||t.fu===A.ich)}
function seKAmZug(A){const L=A.L;return L&&L.cur!=null?L.cur:null}
/* Werte eines Schiffs im Gefecht (Bogen + Zustand) */
function seKWerte(A,k){const s=A.bog(k);if(!s)return null;const v=v1086Calc(s);if(!v)return null;const st=A.st[k]||{};const bs=st.bs||{R:0,S:0,C:0},M=seKMods(s);
 const erst=(n,x)=>M.includes(n)&&x>0?x-1:x;return {s,v,M,st,segel:erst('Runenwinden-Reffwerk',bs.S),crew:erst('Mutsignal-Trommeln',bs.C),treibt:bs.S>=v.bsS}}
/* ---------------- Gelände und Belegung */
function seKBelegt(A,ohne){const m=new Map();for(const t of A.tok){if(t.k===ohne)continue;const p=A.pos[t.k],st=A.st[t.k]||{};if(!p||st.weg)continue;for(const z of seZellen(p,seLen(t)))m.set(z[0]+','+z[1],t.k)}return m}
function seKBlock(A,c,r){if(!fdIn(A.F,c,r))return 'Rand';const k=fdKey(c,r),f=(A.F.fl||{})[k],T=fdT();if(f==='land'||f==='felsen')return 'Land';const o=(A.F.ob||{})[k];if(o&&T[o.t]&&T[o.t].bew==='unpassierbar')return 'Bauwerk';
 for(const l of A.F.li||[]){const t=T[l.t];if(t&&t.bew==='unpassierbar'&&l.p.some(p=>p[0]===c&&p[1]===r))return t.n}return ''}
function seKFl(A,c,r){const L=A.L||{},k=c+','+r;if((L.nebel||[]).some(n=>n.z.includes(k)))return 'nebelbank';return (A.F.fl||{})[fdKey(c,r)]||''}
function seKMiral(A,a,b){for(const l of A.F.li||[]){if(l.t!=='miralband')continue;const i=l.p.findIndex(p=>p[0]===a[0]&&p[1]===a[1]),j=l.p.findIndex(p=>p[0]===b[0]&&p[1]===b[1]);if(i>=0&&j>=0&&Math.abs(i-j)===1)return true}return false}
/* Fahrt: Vorschau n Felder geradeaus */
function seKFahrt(A,k,n,opt){opt=opt||{};const t=seKTok(A,k),W=seKWerte(A,k),p=A.pos[k];if(!t||!W||!p)return {ok:false,f:'Schiff nicht auf dem Feld.'};if(W.treibt&&!opt.frei)return {ok:false,f:'Segel ausgefallen – das Schiff treibt.'};
 const st=A.st[k]||{},m=st.m||{};if(m.fest)return {ok:false,f:'Festgehalten.'};if(m.anker)return {ok:false,f:'Keine Bewegung (verankert).'};
 const [dx,dy]=SE_DIR[p[2]],len=seLen(t),bel=seKBelegt(A,k),lotse=W.M.includes('Dimensionslotse');let cost=0,deb=0,kiel=W.M.includes('Kielsegel')&&!(st.zug||{}).kiel,leser=W.M.includes('Strömungsleser')&&!(st.zug||{}).leser,frei=(m.allesegel||{}).n||0;const wege=[];let bug=[p[0],p[1]];
 for(let i=1;i<=n;i++){const nb=[p[0]+dx*i,p[1]+dy*i],Z=seZellen([nb[0],nb[1],p[2]],len);for(const [c,r] of Z){const b=seKBlock(A,c,r);if(b)return {ok:false,f:'Weg versperrt ('+b+').',wege,cost};if(bel.has(c+','+r))return {ok:false,f:'Feld besetzt (Rammen folgt mit Etappe 5).',wege,cost}}
  let x=opt.fix!=null?0:(+W.v.fahrt||1)+(opt.ohneSegel?0:W.segel)+(m.ladung?-1:0);const fl=seKFl(A,nb[0],nb[1]);
  if(/^stroemung-/.test(fl)){const ri=fl.slice(-1),[sx,sy]=SE_DIR[ri];if(sx===dx&&sy===dy)x-=1;else if(sx===-dx&&sy===-dy&&!lotse)x+=1;if(leser&&opt.fix==null){x=0;leser=false}}
  if(fl==='truemmerfeld'){if(!lotse&&opt.fix==null)x+=1;deb++}if(seKMiral(A,bug,nb))x-=1;if(kiel&&opt.fix==null){x-=1;kiel=false}if(frei>0&&opt.fix==null){x=0;frei--}
  x=Math.max(0,x);cost+=x;wege.push({c:nb[0],r:nb[1],x,deb:fl==='truemmerfeld'});bug=nb}
 if(opt.fix!=null)cost=opt.fix;return {ok:true,cost,deb,wege,ziel:[bug[0],bug[1],p[2]]}}
function seKWende(A,k,ri){const t=seKTok(A,k),W=seKWerte(A,k),p=A.pos[k];if(!t||!W||!p)return {ok:false,f:'–'};const st=A.st[k]||{},m=st.m||{};if(W.treibt)return {ok:false,f:'Segel ausgefallen – das Schiff treibt.'};if(m.fest)return {ok:false,f:'Festgehalten.'};if(m.anker)return {ok:false,f:'Keine Bewegung (verankert).'};
 const len=seLen(t),a=len>1?1:0,[dx,dy]=SE_DIR[p[2]],pv=[p[0]-dx*a,p[1]-dy*a];let d=p[2];const steps=ri==='u'?2:1;for(let i=0;i<steps;i++)d=ri==='l'?Object.keys(SE_DREH).find(x=>SE_DREH[x]===d):SE_DREH[d];
 const [nx,ny]=SE_DIR[d],np=[pv[0]+nx*a,pv[1]+ny*a,d],bel=seKBelegt(A,k);for(const [c,r] of seZellen(np,len)){const b=seKBlock(A,c,r);if(b)return {ok:false,f:'Kein Platz ('+b+').'};if(bel.has(c+','+r))return {ok:false,f:'Kein Platz (Schiff).'}}
 const wirbel=seZellen(p,len).some(([c,r])=>/^wirbel-/.test(seKFl(A,c,r))),wet=seKWet(A.F);let x=(ri==='u'?+W.v.w180:+W.v.w90)+W.segel+(wirbel&&!W.M.includes('Dimensionslotse')?1:0)+(+wet.miral>0?1:0)-(m.drill?1:0)-(m.ladung?1:0);
 return {ok:true,cost:Math.max(0,x),ziel:np,zus:[wirbel?'Wirbel +1':'',+wet.miral>0?'Miralsturm +1':''].filter(Boolean)}}
function seKSeit(A,k,ri){const t=seKTok(A,k),W=seKWerte(A,k),p=A.pos[k];if(!W||!W.M.includes('Flügelsegel an Auslegern'))return {ok:false,f:'Nur mit Flügelsegel an Auslegern.'};if(W.treibt)return {ok:false,f:'Segel ausgefallen.'};
 const [dx,dy]=SE_DIR[p[2]],[sx,sy]=ri==='r'?SE_RE(dx,dy):SE_LI(dx,dy),np=[p[0]+sx,p[1]+sy,p[2]],bel=seKBelegt(A,k);for(const [c,r] of seZellen(np,seLen(t))){const b=seKBlock(A,c,r);if(b||bel.has(c+','+r))return {ok:false,f:'Kein Platz.'}}return {ok:true,cost:2+W.segel,ziel:np}}
/* ---------------- Feuerwinkel */
function seKRW(W,w,st){let rw=+w.rw||0;if(w.k==='Wurf'&&W.M.includes('Wurfarm-Spannwinden'))rw+=3;const r=String(v1086RW(w,W.s));const mn=/^(\d+)–/.exec(r);return {rw,min:mn?+mn[1]:0}}
function seKBogenZellen(p,len,pos){const [dx,dy]=SE_DIR[p[2]],Z=seZellen(p,len);if(pos==='B'||pos==='BM')return [[Z[0],[dx,dy]]].concat(pos==='BM'?[[Z[0],SE_LI(dx,dy)],[Z[0],SE_RE(dx,dy)]]:[]);
 if(pos==='H')return [[Z[Z.length-1],[-dx,-dy]]];const v=pos==='BB'?SE_LI(dx,dy):SE_RE(dx,dy);return Z.map(z=>[z,v])}
function seKKegel(A,k,pos,rw,min){const t=seKTok(A,k),p=A.pos[k];const out=new Map();if(!t||!p)return out;
 for(const [[c0,r0],[vx,vy]] of seKBogenZellen(p,seLen(t),pos)){for(let a=1;a<=rw;a++)for(let q=-a;q<=a;q++){const cc=vx?c0+vx*a:c0+q,rr=vx?r0+q:r0+vy*a;if(!fdIn(A.F,cc,rr))continue;if(a<min)continue;const kk=cc+','+rr,alt=out.get(kk);const wt=a>rw/2?'w':'n';if(!alt||alt==='w'&&wt==='n')out.set(kk,wt)}}return out}
function seKLinie(A,k,z){const t=seKTok(A,k),u=seKTok(A,z),p=A.pos[k],q=A.pos[z];if(!t||!u||!p||!q)return null;let best=null;for(const a of seZellen(p,seLen(t)))for(const b of seZellen(q,seLen(u))){const d=Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]));if(!best||d<best.d)best={a,b,d}}
 const bel=seKBelegt(A,null);let deck='';const n=best.d;for(let i=1;i<n;i++){const c=Math.round(best.a[0]+(best.b[0]-best.a[0])*i/n),r=Math.round(best.a[1]+(best.b[1]-best.a[1])*i/n);const o=bel.get(c+','+r);if(o&&o!==k&&o!==z){deck='Schiff';break}const b=seKBlock(A,c,r);if(b&&b!=='Rand'){deck=b;break}}return Object.assign(best,{deck})}
/* ---------------- Sicht (SL berechnet für die Spielerseite) */
function seKNah(A,Z1,Z2){let d=1e9;for(const a of Z1)for(const b of Z2)d=Math.min(d,Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1])));return d}
function seKSicht(B){const A={B,tok:seTeiln(B).filter(t=>(B.pos||{})[t.k]),pos:B.pos,st:B.lauf.s,F:fdF(B),L:B.lauf},sp=seSpSeite(B),wet=seKWet(A.F),vis=new Set();
 const eig=A.tok.filter(t=>t.s===sp&&!(A.st[t.k]||{}).weg).map(t=>seZellen(A.pos[t.k],seLen(t))).flat();
 for(const t of A.tok){if(t.s===sp)continue;const st=A.st[t.k]||{};if(st.ent){vis.add(t.k);continue}const Z=seZellen(A.pos[t.k],seLen(t)),d=eig.length?seKNah(A,Z,eig):99;if(d<=1){st.ent=1;vis.add(t.k);continue}
  const s=seBogen(B,t.k),M=seKMods(s),tarn=t.hid||M.some(n=>SE_TARN.includes(n))||(st.m||{}).nebelP;if(tarn)continue;const imNebel=Z.some(([c,r])=>seKFl(A,c,r)==='nebelbank');if((imNebel||+wet.leere>0)&&d>6)continue;vis.add(t.k)}return vis}
/* ---------------- Zustand, Start, Zug, Rundenende (SL) */
function seKLog(B,x,k){const L=B.lauf;(L.log=L.log||[]).push({r:L.r,x,k:k||null,t:Date.now()});if(L.log.length>400)L.log.shift()}
function seKNeuSt(B,k){const s=seBogen(B,k),v=v1086Calc(s);const z=(s&&s.zust)||((s&&s.lauf)?{R:s.lauf.R.bs||0,S:s.lauf.S.bs||0,C:s.lauf.C.bs||0}:{R:0,S:0,C:0});
 return {mp:v.reg,used:0,lp:{R:v.lpR,S:v.lpS,C:v.lpC},bs:{R:+z.R||0,S:+z.S||0,C:+z.C||0},m:{},ent:0,weg:0,zuege:0,einmal:{}}}
function seKStart(B,ueb,tisch){const T=seTeiln(B).filter(t=>(B.pos||{})[t.k]);if(!T.length){status('Keine aufgestellten Schiffe.',true);return}const L=B.lauf={r:1,s:{},log:[],ini:{},nebel:[],cur:null,phase:'normal'};
 for(const t of T)L.s[t.k]=seKNeuSt(B,t.k);
 const ini=T.map(t=>{const v=v1086Calc(seBogen(B,t.k)),tw=(tisch||{})[t.k],w=tw>=1&&tw<=20?+tw:swRnd(20);return {k:t.k,w,q:tw>=1&&tw<=20?'tisch':'app',ini:+v.ini||0,sum:w+(+v.ini||0),reg:+v.reg||0,z:Math.random()}}).sort((a,b)=>b.sum-a.sum||b.reg-a.reg||a.z-b.z);
 for(const x of ini)L.ini[x.k]={w:x.w,q:x.q,ini:x.ini,sum:x.sum};L.ord=ini.map(x=>x.k);L.ueb=(ueb||[]).filter(k=>L.ord.includes(k));
 B.status='laeuft';seKLog(B,'Gefecht beginnt. Initiative: '+ini.map(x=>seKName(B,x.k)+' '+x.sum).join(', '));
 if(L.ueb.length){L.phase='ueb';L.r=0;L.uord=L.ord.filter(k=>L.ueb.includes(k));L.cur=L.uord[0];seKLog(B,'Überraschungsrunde: '+L.uord.map(k=>seKName(B,k)).join(', '))}else{L.cur=L.ord[0]}
 seKZugStart(B);v7Dirty++;sePubPlan()}
function seKName(B,k){const t=seTeiln(B).find(x=>x.k===k);return t?t.n:k}
function seKReihe(B){const L=B.lauf;return (L.phase==='ueb'?L.uord:L.ord).filter(k=>!(L.s[k]||{}).weg&&(B.pos||{})[k])}
function seKZugStart(B){const L=B.lauf,k=L.cur;if(!k)return;const st=L.s[k];const v=v1086Calc(seBogen(B,k));if(st.zuege>=1)st.mp=Math.min(+v.mp||18,st.mp+(+v.reg||0));st.zuege++;st.used=0;st.zug={hist:[],att:0};
 for(const [n,m] of Object.entries(st.m||{}))if(m.bis==='zug')delete st.m[n];seKLog(B,seKName(B,k)+' ist am Zug ('+st.mp+' MP).',k)}
function seKWeiter(B){const L=B.lauf,R=seKReihe(B);let i=R.indexOf(L.cur);if(i<0&&L.cur){const all=(L.phase==='ueb'?L.uord:L.ord);i=all.indexOf(L.cur);const nx=all.slice(i+1).find(k=>R.includes(k));L.cur=nx||null}else L.cur=R[i+1]||null;
 if(!L.cur){if(L.phase==='ueb'){L.phase='normal';L.r=1;seKLog(B,'Überraschungsrunde beendet.')}else seKRundenEnde(B);L.cur=seKReihe(B)[0]||null}seKZugStart(B)}
function seKRundenEnde(B){const L=B.lauf,A=seKAns(B.id),wet=seKWet(A.F);
 for(const t of A.tok){const st=L.s[t.k];if(!st||st.weg)continue;const p=B.pos[t.k],Z=seZellen(p,seLen(t)),w=Z.find(([c,r])=>/^wirbel-/.test(seKFl(A,c,r)));if(!w)continue;
  const tp=seKFl(A,w[0],w[1]),C=seKWirbelMitte(A,w),vx=Z[0][0]-C[0],vy=Z[0][1]-C[1];if(Math.abs(vx)+Math.abs(vy)<0.5)continue;let [tx,ty]=tp==='wirbel-r'?[-vy,vx]:[vy,-vx];const s=Math.abs(tx)>=Math.abs(ty)?[Math.sign(tx),0]:[0,Math.sign(ty)];
  const np=[p[0]+s[0],p[1]+s[1],p[2]],bel=seKBelegt(A,t.k);if(seZellen(np,seLen(t)).every(([c,r])=>!seKBlock(A,c,r)&&!bel.has(c+','+r))){B.pos[t.k]=np;seKLog(B,t.n+' treibt im Miralwirbel 1 Feld weiter.',t.k)}}
 if(+wet.leere>0)for(const t of A.tok){const st=L.s[t.k];if(!st||st.weg)continue;const Z=seZellen(B.pos[t.k],seLen(t));const nebel=Z.some(([c,r])=>seKFl(A,c,r)==='nebelbank'),deck=Z.some(([c,r])=>{for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const x=(A.F.fl||{})[fdKey(c+a,r+b)];if(x==='land'||x==='felsen')return true}return false});
  if(nebel||deck)continue;const n=swRnd(4);seKSchaden(B,t.k,'S',n,'Leerensturm')}
 L.nebel=(L.nebel||[]).filter(n=>--n.r>0);for(const st of Object.values(L.s))for(const [n,m] of Object.entries(st.m||{}))if(m.bis==='runde')delete st.m[n];
 L.r++;seKLog(B,'Runde '+L.r+' beginnt.')}
function seKWirbelMitte(A,w){const seen=new Set([w[0]+','+w[1]]),q=[w];while(q.length){const [c,r]=q.pop();for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const k=(c+a)+','+(r+b);if(seen.has(k))continue;if(/^wirbel-/.test(seKFl(A,c+a,r+b))){seen.add(k);q.push([c+a,r+b])}}}
 const P=[...seen].map(k=>k.split(',').map(Number));return [P.reduce((s,p)=>s+p[0],0)/P.length,P.reduce((s,p)=>s+p[1],0)/P.length]}
function seKSchaden(B,k,sys,n,quelle){const L=B.lauf,st=L.s[k];if(!st||st.weg)return;const v=v1086Calc(seBogen(B,k));st.lp[sys]-=n;let x=seKName(B,k)+': '+n+' '+({R:'Rumpf',S:'Segel',C:'Crew'})[sys]+'-Schaden ('+quelle+')';
 if(st.lp[sys]<=0&&st.bs[sys]<v['bs'+sys]){st.bs[sys]++;st.lp[sys]=st.bs[sys]>=v['bs'+sys]?0:v['lp'+sys];x+=' – Bruchstufe '+st.bs[sys]+(st.bs[sys]>=v['bs'+sys]?' (ausgefallen)':'')}else st.lp[sys]=Math.max(0,st.lp[sys]);
 const aus=['R','S','C'].filter(s=>st.bs[s]>=v['bs'+s]).length,sum=st.bs.R+st.bs.S+st.bs.C;if(aus>=2||sum>=v.zs){st.weg=1;x+=' – das Schiff ist kampfunfähig'}seKLog(B,x,k)}
/* ---------------- Befehle (SL direkt, Spieler über ihre Datei) */
function seKSnap(B,k){const st=B.lauf.s[k];return JSON.stringify({p:B.pos[k],mp:st.mp,used:st.used,m:st.m,zug:{kiel:st.zug.kiel,leser:st.zug.leser},einmal:st.einmal})}
function seKZahl(B,k,x){const st=B.lauf.s[k],v=v1086Calc(seBogen(B,k));if(x>st.mp)return 'Nicht genug MP ('+st.mp+').';if(st.used+x>(+v.lim||0))return 'Rundengrenze '+v.lim+' MP überschritten.';return ''}
function seTun(B,c,wer){const L=B.lauf;if(!L||B.status!=='laeuft')return 'Kein laufendes Gefecht.';const sl=wer==='SL',k=c.k,A=seKAns(B.id);const t=seKTok(A,k);
 if(c.a==='weiter'){if(!sl&&!(L.cur&&seKDarfB(B,L.cur,wer)))return 'Nicht dein Zug.';seKLog(B,seKName(B,L.cur)+' beendet den Zug.',L.cur);seKWeiter(B);return ''}
 if(sl&&c.a==='setz'){if(!t)return '–';B.pos[k]=c.p;seKLog(B,'SL versetzt '+t.n+'.',k);return ''}
 if(sl&&c.a==='korr'){const st=L.s[k];if(!st)return '–';if(c.mp!=null)st.mp=Math.max(0,Math.min(18,+c.mp));if(c.sys){st.bs[c.sys]=Math.max(0,+c.bs||0);st.lp[c.sys]=Math.max(0,+c.lp||0);st.weg=c.weg?1:0}if(c.ent!=null)st.ent=c.ent?1:0;seKLog(B,'SL korrigiert '+(t?t.n:k)+'.',k);return ''}
 if(!t)return 'Schiff nicht im Gefecht.';if(L.cur!==k)return 'Dieses Schiff ist nicht am Zug.';if(!sl&&!seKDarfB(B,k,wer))return 'Du steuerst dieses Schiff nicht.';const st=L.s[k];if(st.weg)return 'Das Schiff ist kampfunfähig.';
 if(c.a==='undo'){const h=st.zug.hist.pop();if(!h)return 'Nichts zurückzunehmen.';if(st.zug.att)return 'Nach einem Angriff nicht mehr möglich.';if(h.deb)return 'Nach Trümmerschaden nicht mehr möglich.';const o=JSON.parse(h.s);B.pos[k]=o.p;st.mp=o.mp;st.used=o.used;st.m=o.m;Object.assign(st.zug,o.zug);st.einmal=o.einmal;seKLog(B,t.n+': letzter Schritt zurückgenommen.',k);return ''}
 const snap=seKSnap(B,k);let plan=null,txt='',deb=0,kosten=0;const W=seKWerte(A,k);
 if(c.a==='fahrt'){const n=Math.max(1,Math.min(30,+c.n||1));plan=seKFahrt(A,k,n);if(!plan.ok)return plan.f;kosten=plan.cost;txt=t.n+' fährt '+n+' Feld'+(n>1?'er':'');deb=plan.deb}
 else if(c.a==='wende'){plan=seKWende(A,k,c.r);if(!plan.ok)return plan.f;kosten=plan.cost;txt=t.n+' wendet '+(c.r==='u'?'180°':c.r==='l'?'90° nach Backbord':'90° nach Steuerbord')}
 else if(c.a==='seit'){plan=seKSeit(A,k,c.r);if(!plan.ok)return plan.f;kosten=plan.cost;txt=t.n+': Seitversatz'}
 else if(c.a==='aus'){if((st.m||{}).fest)return 'Festgehalten – Ausweichen nicht möglich.';kosten=2+W.segel;txt=t.n+' weicht aus (Rumpf- und Segel-RK +2)'}
 else if(c.a==='man'||c.a==='modul'){const r=seKManoever(A,B,k,c,W);if(typeof r==='string')return r;plan=r.plan;kosten=r.kosten;txt=r.txt;deb=plan?plan.deb||0:0}
 else return 'Unbekannte Aktion.';
 const f=seKZahl(B,k,kosten);if(f)return f;st.zug.hist.push({s:snap,deb});st.mp-=kosten;st.used+=kosten;
 if(plan&&plan.ziel)B.pos[k]=plan.ziel;if(c.a==='fahrt'||plan&&plan.wege){if(W.M.includes('Kielsegel'))st.zug.kiel=1;if(W.M.includes('Strömungsleser')&&plan&&plan.wege&&plan.wege.some(w=>/^stroemung/.test(seKFl(A,w.c,w.r))))st.zug.leser=1;if(st.m.allesegel){st.m.allesegel.n=Math.max(0,st.m.allesegel.n-((plan&&plan.wege)||[]).length);if(!st.m.allesegel.n)delete st.m.allesegel}}
 if(c.a==='aus')st.m.aus={t:'Ausweichen: Rumpf-/Segel-RK +2',bis:'zug'};
 seKLog(B,txt+' ('+kosten+' MP, '+st.mp+' übrig).',k);
 if(deb)for(let i=0;i<deb;i++)seKSchaden(B,k,'R',swRnd(6),'Trümmerfeld');
 return ''}
function seKDarfB(B,k,ben){const t=seTeiln(B).find(x=>x.k===k);return !!t&&t.s===seSpSeite(B)&&(t.own===ben||t.fu===ben)}
/* Typmanöver und Modulaktionen */
const SE_MAN_BEW={sternenpost:{n:3,mk:['durchbruch','Angriffe gegen das Schiff −2','zug']},kriegsgaleere:{n:2,ohneSegel:1},jaegerfregatte:{n:3,mk:['jagd','Erste Bug-/Bugmitte-Waffe: Angriff +1 (Etappe 5)','runde']},schnellhaendler:{n:2,wende:'nach'},spaehkorvette:{n:1,wende:'vor',mk:['haken','Angriffe gegen das Schiff −2','zug']}};
const SE_MAN_ANGRIFF=['dromone','drachenboot','patrouillenbrigg','enterkaravelle','drachenjaeger','feuerfregatte','grossdrachenjaeger','enterbrecher','sturmlandungsark','truppenlandungsschiff','sonnenkreuzer','leerenzerstoerer','brander','sturmschiff','minenleger'];
function seKManoever(A,B,k,c,W){const st=B.lauf.s[k],t=seKTok(A,k),typ=W.s.typ,T=v1086Ship(typ),man=(T&&T.man)||['',0,''];
 if(c.a==='man'){if(SE_MAN_ANGRIFF.includes(typ))return 'Dieses Manöver folgt mit Etappe 5 (Angriff, Entern, Rammen).';const ein=/Einmal je Gefecht/.test(man[2]);if(ein&&st.einmal.man)return 'Nur einmal je Gefecht.';
  const B0=SE_MAN_BEW[typ],seg=W.segel;if(B0){let plan=null;const dirs=c.r?[c.r]:[];if(B0.wende==='vor'){const w=seKWende(A,k,c.r||'r');if(!w.ok)return w.f;const A2=Object.assign({},A,{pos:Object.assign({},A.pos,{[k]:w.ziel})});plan=seKFahrt(A2,k,B0.n,{fix:0});if(!plan.ok)return plan.f}
   else{plan=seKFahrt(A,k,B0.n,{fix:0,ohneSegel:B0.ohneSegel});if(!plan.ok)return plan.f;if(B0.wende==='nach'){const A2=Object.assign({},A,{pos:Object.assign({},A.pos,{[k]:plan.ziel})});const w=seKWende(A2,k,c.r||'r');if(!w.ok)return w.f;plan.ziel=w.ziel}}
   if(B0.mk)st.m[B0.mk[0]]={t:B0.mk[1],bis:B0.mk[2]};if(ein)st.einmal.man=1;return {plan,kosten:(+man[1]||0)+(B0.ohneSegel?0:seg),txt:t.n+': '+man[0]}}
  const mk={kuestenfaehre:'Rumpf-RK +2 an Hindernis',pilgerbarke:'Angriffe gegen das Schiff −1',bombardenschiff:'Verankert: keine Bewegung, Wurf-Waffen +2',belagerungsark:'Belagerungsstellung: keine Bewegung, Wurf +2',festungsschiff:'Bastion: Rumpf-/Crew-RK +2, keine Bewegung'}[typ];
  if(typ==='getreidefrachter')st.m.ladung={t:'Ladung über Bord: Fahrt und Wende −1 MP',bis:'gefecht'};else if(typ==='schulsegler')st.m.drill={t:'Segeldrill: nächste Wende −1 MP',bis:'runde'};else if(typ==='gewuerzklipper')st.m.allesegel={t:'Alle Segel: bis zu 3 Felder Fahrt 0 MP',bis:'runde',n:3};
  else if(['bombardenschiff','belagerungsark','festungsschiff'].includes(typ))st.m.anker={t:mk,bis:typ==='belagerungsark'?'runde':'zug'};else st.m['man_'+typ]={t:man[0]+': '+(mk||man[2]),bis:'zug'};
  if(ein)st.einmal.man=1;return {plan:null,kosten:(+man[1]||0)+W.crew,txt:t.n+': '+man[0]}}
 const n=c.n;if(!W.M.includes(n))return 'Modul nicht an Bord.';if(st.einmal[n])return 'Nur einmal je Gefecht.';
 if(n==='Leerenstoß'){const plan=seKFahrt(A,k,Math.max(1,Math.min(4,+c.f||4)),{fix:2,frei:1});if(!plan.ok)return plan.f;st.einmal[n]=1;st.m.erschuettert={t:'Erschüttert (Leerenstoß)',bis:'zug'};return {plan,kosten:2,txt:t.n+': Leerenstoß'}}
 if(n==='Gefechtsnebelprojektor'){const p=B.pos[k],Z=seZellen(p,seLen(t)),z=new Set();for(const [c0,r0] of Z)for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)z.add((c0+a)+','+(r0+b));(B.lauf.nebel=B.lauf.nebel||[]).push({z:[...z],r:2});st.einmal[n]=1;st.m.nebelP={t:'im Gefechtsnebel',bis:'runde'};return {plan:null,kosten:3+W.crew,txt:t.n+': Gefechtsnebel (2 Runden)'}}
 if(n==='Teleportanker'){st.m.teleport={t:'Teleportanker lädt ('+(((st.m.teleport||{}).n||0)+1)+'/2)',bis:'gefecht',n:((st.m.teleport||{}).n||0)+1};if(st.m.teleport.n>=2)st.einmal[n]=1;return {plan:null,kosten:2+W.crew,txt:t.n+': Teleportanker lädt'}}
 return 'Diese Modulaktion folgt mit Etappe 5.'}
async function seKCmd(bid,c){const B=seB(bid);if(!B)return;if(sbSl()){const f=seTun(B,c,'SL');if(f){status(f,true)}else{v7Dirty++;sePubPlan()}seKNeu();return}
 const ich=v1095Ich(),A=seKAns(bid);if(c.a!=='weiter'){const k=c.k,L=A.L;if(L.cur!==k){status('Dieses Schiff ist nicht am Zug.',true);return}}
 V1131.seq++;const cmd=Object.assign({n:Date.now()*10+(V1131.seq%10)},c);V1131.send[bid]=cmd.n;status('Befehl gesendet – die Spielleitung führt ihn in wenigen Sekunden aus.');
 try{await v1097Mod(V1115_T,'schlachten/'+ich+'.json',sbTok(),o=>{o=o&&o.b?o:{v:1,b:{}};o.se=o.se||{};const e=o.se[bid]=Object.assign({},o.se[bid]||{});e.cmd=(e.cmd||[]).concat([cmd]).slice(-40);o.t=Date.now();return o},'Schiffskampf · '+v1095Wer())}catch(e){status('Befehl nicht gesendet: '+(e.message||e),true)}seKNeu()}
function seKBefehle(ben,se){const D=sbD();let n=0;for(const [bid,e] of Object.entries(se||{})){const B=(D.se||[]).find(b=>b.id===bid);if(!B||B.status!=='laeuft'||!e||!Array.isArray(e.cmd))continue;B.xa=B.xa||{};const ab=B.xa['cmd|'+ben]||0;
 for(const c of e.cmd.filter(x=>+x.n>ab).sort((a,b)=>a.n-b.n)){B.xa['cmd|'+ben]=+c.n;const k=c.k&&c.k.startsWith('g')?null:c.k;const f=seTun(B,Object.assign({},c,{k}),ben);if(f)seKLog(B,'Befehl von '+sbSpName(ben)+' abgelehnt: '+f);n++}}return n}
/* ---------------- Veröffentlichung */
{const _p=sePubB;sePubB=function(B){const o=_p.apply(this,arguments);if(B.status!=='laeuft'||!B.lauf)return o;const L=B.lauf,sp=seSpSeite(B),vis=seKSicht(B),T=seTeiln(B).filter(t=>(B.pos||{})[t.k]),gk=k=>'g'+seHash(k);
 const eig=new Set(T.filter(t=>t.s===sp&&!t.hid).map(t=>t.k)),sicht=k=>eig.has(k)||vis.has(k),pk=k=>eig.has(k)?k:gk(k),s={},posG={};
 for(const t of T){if(!sicht(t.k))continue;const st=L.s[t.k];if(!st)continue;if(eig.has(t.k))s[t.k]=st;else{s[gk(t.k)]={bs:st.bs,weg:st.weg,m:Object.fromEntries(Object.entries(st.m||{}).filter(([n])=>['aus','durchbruch','haken','anker','nebelP'].includes(n)))};posG[gk(t.k)]=B.pos[t.k]}}
 o.lauf={r:L.r,phase:L.phase,cur:L.cur&&sicht(L.cur)?pk(L.cur):null,ord:L.ord.filter(sicht).map(pk),ueb:(L.ueb||[]).filter(sicht).map(pk),ini:Object.fromEntries(L.ord.filter(sicht).map(k=>[pk(k),L.ini[k].sum])),s,posG,
  tokG:T.filter(t=>!eig.has(t.k)&&vis.has(t.k)).map(t=>({k:gk(t.k),s:t.s,typ:t.typ,gr:t.gr,n:seTypN(t.typ)})),nebel:L.nebel||[],
  log:(L.log||[]).filter(e=>!e.k||sicht(e.k)).slice(-80).map(e=>{let x=e.x;for(const t of T)if(!eig.has(t.k)&&t.n&&x.includes(t.n))x=x.split(t.n).join(seTypN(t.typ));return {r:e.r,x}})};
 for(const k of Object.keys(o.au&&o.au.pos||{}))if(!sicht(k))delete o.au.pos[k];return o}}
/* ---------------- Zeichnen und Seitenleiste im Gefecht (Modus „sk“) */
function seKOffen(bid){const A=seKAns(bid);if(!A)return;let el=$('fdEd');if(el)el.remove();const [BW,BH]=seMit(()=>fdBW(A.F));
 V1120.E={bid,mode:'sk',tool:'sk',vb:[0,0,BW,BH],ptr:new Map(),undo:[],redo:[],v:{},selTok:null,ziel:null,vor:null,rw:0,waffe:null,namen:0,spAns:0,frei:0};el=document.createElement('div');el.id='fdEd';el.className='fd-ov';
 el.innerHTML='<div class="fd-top"><b id="seKTitel">Schiffskampf · '+esc(A.B.name)+'</b><span class="fd-sp"></span><button data-fdt="sk">➤ Wählen</button><button data-fdt="hand">✥</button><button data-sk="rw" id="seKRwB">RW</button><button data-sk="namen">Namen</button>'+(sbSl()?'<button data-sk="frei" id="seKFreiB" title="Schiffe ohne Regeln versetzen">Frei versetzen</button>':'')+'<button data-sk="weiter" id="seKWeiterB">Zug beenden ›</button><button data-fd="zoomp">+</button><button data-fd="zoomm">−</button><button data-fd="fit">Ganz</button><button data-fd="zu">Schließen</button></div>'
  +'<div class="fd-main"><div class="fd-board"><svg id="fdSvg" xmlns="http://www.w3.org/2000/svg"></svg><div class="fd-info" id="fdInfo"></div></div><div class="fd-side" id="fdSide"></div></div>';
 document.body.appendChild(el);const sv=$('fdSvg');sv.addEventListener('pointerdown',fdDown);sv.addEventListener('pointermove',fdMove);sv.addEventListener('pointerup',fdUp);sv.addEventListener('pointercancel',fdUp);sv.addEventListener('wheel',fdWheel,{passive:false});sv.addEventListener('contextmenu',e=>e.preventDefault());
 const A2=seKAns(bid);if(A2.L.cur&&seKDarf(A2,A2.L.cur))V1120.E.selTok=A2.L.cur;seKNeu()}
function seKNeu(){const E=fdE();if(!E||E.mode!=='sk')return;fdNeuZeichnen();seKSeite()}
function seKZeichnen(E,sv){const A=seKAns(E.bid,E.spAns);if(!A)return;let x='';const L=A.L,cur=L.cur;
 for(const n of L.nebel||[])for(const z of n.z){const [c,r]=z.split(',').map(Number);if(!fdIn(A.F,c,r))continue;const [cx,cy]=fdC(c,r);x+='<rect x="'+(cx-SE_Q/2)+'" y="'+(cy-SE_Q/2)+'" width="'+SE_Q+'" height="'+SE_Q+'" fill="#d9d6cf" opacity=".6"/>'}
 const sel=E.selTok&&seKTok(A,E.selTok);
 if(sel&&E.rw&&E.waffe){const W=seKWerte(A,sel.k);if(W){const [pos,key]=E.waffe.split('|');let rw=0,mn=0;if(key){const w=v1086W((W.s.waffen||{})[key]);if(w){const q=seKRW(W,w);rw=q.rw;mn=q.min}}else{for(const [kk,nm] of Object.entries(W.s.waffen||{})){if(!kk.startsWith(pos)||(pos==='B'&&kk.startsWith('BM')))continue;const w=v1086W(nm);if(w){const q=seKRW(W,w);rw=Math.max(rw,q.rw)}}}
  const K=seKKegel(A,sel.k,pos,rw,mn);let g1='',g2='';for(const [kk,wt] of K){const [c,r]=kk.split(',').map(Number);const pts='<polygon points="'+fdPts(c,r)+'"/>';if(wt==='n')g1+=pts;else g2+=pts}x+='<g fill="#d6a72c" opacity=".33">'+g1+'</g><g fill="#d6a72c" opacity=".15">'+g2+'</g>'}}
 if(sel&&E.vor&&E.vor.wege){for(const w of E.vor.wege){const [cx,cy]=fdC(w.c,w.r);x+='<rect x="'+(cx-SE_Q/2+3)+'" y="'+(cy-SE_Q/2+3)+'" width="'+(SE_Q-6)+'" height="'+(SE_Q-6)+'" fill="none" stroke="'+(E.vor.ok?'#2f6b4f':'#9b2d20')+'" stroke-width="2" stroke-dasharray="4 3"/><text x="'+cx+'" y="'+(cy+4)+'" font-size="11" font-weight="700" text-anchor="middle" fill="#2b1e16" font-family="Inter,sans-serif">'+w.x+'</text>'}}
 for(const t of A.tok){const p=A.pos[t.k];if(!p)continue;const st=A.st[t.k]||{};x+=seSchiffAuf(t,p,{sides:A.B.seiten,sel:E.selTok===t.k,namen:E.namen,sl:A.sl});
  const [cx,cy]=fdC(p[0],p[1]);if(t.k===cur)x+='<circle cx="'+cx+'" cy="'+cy+'" r="'+(SE_Q*0.62)+'" fill="none" stroke="#d6a72c" stroke-width="3"/>';
  const bs=st.bs||{},sum=(bs.R||0)+(bs.S||0)+(bs.C||0);if(sum)x+='<g opacity=".85"><circle cx="'+(cx-6)+'" cy="'+(cy-12)+'" r="5" fill="#6b625a"/><circle cx="'+(cx-1)+'" cy="'+(cy-16)+'" r="4" fill="#857b70"/></g><text x="'+(cx+10)+'" y="'+(cy-10)+'" font-size="9" font-weight="700" fill="#9b2d20" font-family="Inter,sans-serif">'+sum+'</text>';
  if((st.m||{}).aus)x+='<text x="'+(cx-14)+'" y="'+(cy+16)+'" font-size="9" font-weight="700" fill="#24426b" font-family="Inter,sans-serif">↯</text>';
  if(st.weg)x+='<path d="M'+(cx-12)+' '+(cy-12)+' L'+(cx+12)+' '+(cy+12)+' M'+(cx+12)+' '+(cy-12)+' L'+(cx-12)+' '+(cy+12)+'" stroke="#9b2d20" stroke-width="3"/>'}
 if(sel&&E.ziel){const li=seKLinie(A,sel.k,E.ziel);if(li){const [ax,ay]=fdC(li.a[0],li.a[1]),[bx,by]=fdC(li.b[0],li.b[1]);x+='<path d="M'+ax+' '+ay+' L'+bx+' '+by+'" stroke="#9b2d20" stroke-width="2" stroke-dasharray="6 4"/><rect x="'+((ax+bx)/2-34)+'" y="'+((ay+by)/2-22)+'" width="68" height="18" rx="3" fill="#24323a"/><text x="'+((ax+bx)/2)+'" y="'+((ay+by)/2-9)+'" font-size="10" fill="#fff" text-anchor="middle" font-family="Inter,sans-serif">'+li.d+' Felder'+(li.deck?' · Deckung':'')+'</text>'}}
 fdZeichneIn(sv,A.F,{sl:A.sl,sides:A.B.seiten,extra:x},E.vb);fdWetterSync();const tb=$('seKTitel');if(tb)tb.textContent='Schiffskampf · '+A.B.name+' · '+(L.phase==='ueb'?'Überraschungsrunde':'Runde '+L.r)+' · '+(cur?(seKTok(A,cur)?'am Zug: '+seKTok(A,cur).n:'andere Schiffe am Zug'):'–');
 const wb=$('seKWeiterB');if(wb)wb.style.display=(A.sl||(cur&&seKDarf(A,cur)))?'':'none';const rb=$('seKRwB');if(rb)rb.classList.toggle('on',!!E.rw);const fb=$('seKFreiB');if(fb)fb.classList.toggle('on',!!E.frei)}
function seKSeite(){const E=fdE(),el=$('fdSide');if(!E||!el||E.mode!=='sk')return;const A=seKAns(E.bid,E.spAns);if(!A)return;const L=A.L;let h='';
 h+='<div class="fd-h">Initiative · '+(L.phase==='ueb'?'Überraschungsrunde':'Runde '+L.r)+'</div><div class="se-ini">'+(L.phase==='ueb'?(L.uord||L.ueb||[]):L.ord).filter(k=>seKTok(A,k)).map(k=>{const t=seKTok(A,k),st=A.st[k]||{};return '<button class="'+(k===L.cur?'an ':'')+(E.selTok===k?'on':'')+(st.weg?' weg':'')+'" data-skt="'+esc(k)+'"><span class="lv-sw" style="background:'+seFarbe((A.B.seiten[t.s]||{}).c)+'"></span>'+esc(t.n)+' <b>'+((L.ini||{})[k]&&typeof L.ini[k]==='object'?L.ini[k].sum:(L.ini||{})[k]??'')+'</b></button>'}).join('')+'</div>';
 const t=E.selTok&&seKTok(A,E.selTok);if(t){const voll=A.sl||A.voll(t.k),st=A.st[t.k]||{};h+='<div class="fd-h">'+seIcon(t.typ,t.gr)+' '+esc(voll?t.n:seTypN(t.typ))+'</div>';
  if(!voll){h+='<p class="fd-n">'+esc(seTypN(t.typ))+' · '+SE_GR[t.gr]+(st.weg?' · kampfunfähig':'')+'</p><p class="fd-n">Sichtbarer Schaden: '+['R','S','C'].map(s=>({R:'Rumpf',S:'Segel',C:'Crew'})[s]+' '+((st.bs||{})[s]||0)).join(' · ')+'</p>'+Object.values(st.m||{}).map(m=>'<div class="fd-n">'+esc(m.t)+'</div>').join('')}
  else{const W=seKWerte(A,t.k),v=W.v,amZ=L.cur===t.k,darf=seKDarf(A,t.k)&&amZ&&!st.weg;
   h+='<p class="fd-n">'+esc(seTypN(t.typ))+' · '+SE_GR[t.gr]+(st.weg?' · <b>kampfunfähig</b>':'')+(W.treibt?' · Segel ausgefallen (treibt)':'')+'</p>'
    +'<div class="se-mp"><span>MP <b>'+st.mp+'</b>/'+v.mp+'</span><span>ausgegeben '+(st.used||0)+'/'+v.lim+'</span><span>Reg +'+v.reg+'</span><span>Ini '+v.ini+'</span><span>Feuerl. +'+v.feuer+'</span></div>'
    +'<table class="se-sys"><tr><th></th><th>RK</th><th>LP</th><th>Stufen</th></tr>'+['R','S','C'].map(s=>'<tr><td>'+({R:'Rumpf',S:'Segel',C:'Crew'})[s]+'</td><td>'+(v['rk'+s]+(s!=='C'&&(st.m||{}).aus?2:0))+'</td><td>'+((st.lp||{})[s]??'')+'/'+v['lp'+s]+'</td><td>'+Array.from({length:v['bs'+s]},(_,i)=>'<span class="st'+(i<((st.bs||{})[s]||0)?' x':'')+'"></span>').join('')+'</td></tr>').join('')+'</table>'
    +Object.values(st.m||{}).map(m=>'<div class="fd-n se-mk">'+esc(m.t)+'</div>').join('');
   const PN={B:'Bug',BM:'Bugmitte',BB:'Backbord',SB:'Steuerbord',H:'Heck'};h+='<div class="fd-g">Waffen · Feuerwinkel (RW einschalten)</div>';
   for(const p of ['B','BM','BB','SB','H']){const L2=Object.entries(W.s.waffen||{}).filter(([kk])=>kk.startsWith(p)&&!(p==='B'&&kk.startsWith('BM')));if(!L2.length)continue;
    h+='<div class="se-wp"><button class="'+(E.waffe===p+'|'?'on':'')+'" data-skw="'+p+'|">'+PN[p]+'</button>'+L2.map(([kk,nm])=>{const w=v1086W(nm);const q=w?seKRW(W,w):{rw:0,min:0};return '<button class="'+(E.waffe===p+'|'+kk?'on':'')+'" data-skw="'+p+'|'+kk+'" title="'+esc(w?(w.k+' · '+w.mp+' MP · '+(w.e||'')):'')+'">'+esc(nm)+' <small>'+(q.min?q.min+'–':'')+q.rw+'</small></button>'}).join('')+'</div>'}
   if(darf){const fa=E.vor;h+='<div class="fd-g">Bewegung</div>'+(fa?'<p class="fd-n">'+(fa.ok?'Fahrt '+fa.wege.length+' Feld'+(fa.wege.length>1?'er':'')+': <b>'+fa.cost+' MP</b>'+(fa.deb?' · Trümmer: '+fa.deb+'× 1W6 Rumpf':'')+' – Zielfeld nochmals antippen oder <button data-sk="fahrt">Fahren</button>':'<span class="se-warn">'+esc(fa.f)+'</span>')+'</p>':'<p class="fd-n">Feld geradeaus vor dem Bug antippen.</p>');
    const wl=seKWende(A,t.k,'l'),wr=seKWende(A,t.k,'r'),wu=seKWende(A,t.k,'u');const kn=(a,r,lab,pl)=>'<button data-sk="'+a+'"'+(r?' data-r="'+r+'"':'')+(pl&&!pl.ok?' disabled title="'+esc(pl.f)+'"':'')+'>'+lab+(pl&&pl.ok?' ('+pl.cost+')':'')+'</button>';
    h+='<div class="fd-row">'+kn('wende','l','↶ 90°',wl)+kn('wende','r','↷ 90°',wr)+kn('wende','u','180°',wu)+'</div>';
    if(W.M.includes('Flügelsegel an Auslegern'))h+='<div class="fd-row">'+kn('seit','l','Seitversatz links',seKSeit(A,t.k,'l'))+kn('seit','r','Seitversatz rechts',seKSeit(A,t.k,'r'))+'</div>';
    h+='<div class="fd-row"><button data-sk="aus">Ausweichen ('+(2+W.segel)+')</button> <button data-sk="undo"'+((st.zug||{}).hist&&st.zug.hist.length?'':' disabled')+'>Rückgängig</button></div>';
    const T=v1086Ship(W.s.typ),man=(T&&T.man)||null;if(man){const ang=SE_MAN_ANGRIFF.includes(W.s.typ),dir=(SE_MAN_BEW[W.s.typ]||{}).wende;h+='<div class="fd-g">Typmanöver</div><div class="fd-row" title="'+esc(man[2])+'">'+(ang?'<button disabled title="Etappe 5">'+esc(man[0])+'</button>':dir?'<button data-sk="man" data-r="l">'+esc(man[0])+' ↶</button><button data-sk="man" data-r="r">'+esc(man[0])+' ↷</button>':'<button data-sk="man">'+esc(man[0])+' ('+man[1]+')</button>')+'</div><p class="fd-n">'+esc(man[2])+'</p>'}
    const MA=['Leerenstoß','Gefechtsnebelprojektor','Teleportanker'].filter(n=>W.M.includes(n)&&!(st.einmal||{})[n]);if(MA.length)h+='<div class="fd-g">Modulaktionen</div><div class="fd-row">'+MA.map(n=>'<button data-sk="modul" data-n="'+esc(n)+'">'+esc(n)+'</button>').join('')+'</div>';
    h+='<p class="fd-n">Angriffe, Salven und Rammen folgen mit Etappe 5.</p>'}
   else if(!amZ)h+='<p class="fd-n">Nicht am Zug.</p>';
   if(sbSl()&&!E.spAns)h+='<div class="fd-g">Spielleitung</div><div class="fd-row">MP <input type="number" min="0" max="18" data-skk="mp" value="'+st.mp+'" style="width:52px">'+(A.B.seiten[t.s]&&!A.B.seiten[t.s].sp?' <label class="fd-c"><input type="checkbox" data-skk="ent"'+(st.ent?' checked':'')+'> entdeckt</label>':'')+'</div>'
    +['R','S','C'].map(s=>'<div class="fd-row">'+({R:'Rumpf',S:'Segel',C:'Crew'})[s]+' LP <input type="number" min="0" data-skk="lp'+s+'" value="'+((st.lp||{})[s]??0)+'" style="width:56px"> Stufen <input type="number" min="0" data-skk="bs'+s+'" value="'+((st.bs||{})[s]??0)+'" style="width:44px"></div>').join('')
    +'<div class="fd-row"><label class="fd-c"><input type="checkbox" data-skk="weg"'+(st.weg?' checked':'')+'> kampfunfähig</label></div>'}
  if(E.ziel&&E.ziel!==t.k){const li=seKLinie(A,t.k,E.ziel),u=seKTok(A,E.ziel);if(li&&u){let im='';if(E.waffe){const [pos]=E.waffe.split('|');const K=seKKegel(A,t.k,pos,99,0),Zu=seZellen(A.pos[u.k],seLen(u));im=Zu.some(([c,r])=>K.has(c+','+r))?'im Feuerwinkel ('+({B:'Bug',BM:'Bugmitte',BB:'Backbord',SB:'Steuerbord',H:'Heck'})[pos]+')':'außerhalb des Feuerwinkels'}
   h+='<div class="fd-g">Ziel</div><p class="fd-n">'+esc(A.sl||A.voll(u.k)?u.n:seTypN(u.typ))+' · Entfernung '+li.d+' Felder'+(li.deck?' · Deckung ('+esc(li.deck)+', −2)':'')+(im?' · '+im:'')+'</p>'}}}
 if(sbSl()&&!E.spAns)h+='<label class="fd-c"><input type="checkbox" data-skx="spAns"'+(E.spAns?' checked':'')+'> so anzeigen, wie Spieler es sehen</label>';
 h+='<div class="fd-g">Verlauf</div><div class="se-log">'+(L.log||[]).slice(-14).reverse().map(e=>'<div><b>R'+e.r+'</b> '+esc(e.x)+'</div>').join('')+'</div>';el.innerHTML=h}
function seKTap(E,s,e){const A=seKAns(E.bid,E.spAns);if(!A)return;const bel=seKBelegt(A,null),an=bel.get(e[0]+','+e[1]),anS=bel.get(s[0]+','+s[1]);
 if(E.frei&&A.sl&&anS&&(s[0]!==e[0]||s[1]!==e[1])){const p=A.pos[anS];seKCmd(E.bid,{a:'setz',k:anS,p:[p[0]+e[0]-s[0],p[1]+e[1]-s[1],p[2]]});return}
 const sel=E.selTok&&seKTok(A,E.selTok);
 if(an){const u=seKTok(A,an);if(sel&&u&&u.s!==sel.s&&E.ziel!==an){E.ziel=an;E.vor=null;return seKNeu()}E.selTok=an;E.ziel=null;E.vor=null;return seKNeu()}
 if(sel&&A.L.cur===sel.k&&seKDarf(A,sel.k)){const p=A.pos[sel.k],[dx,dy]=SE_DIR[p[2]],ddx=e[0]-p[0],ddy=e[1]-p[1],n=dx?ddx*dx:ddy*dy;if(n>0&&(dx?ddy===0:ddx===0)){if(E.vor&&E.vor.n===n&&E.vor.ok){E.vor=null;seKCmd(E.bid,{a:'fahrt',k:sel.k,n});return}E.vor=Object.assign(seKFahrt(A,sel.k,n),{n});if(!E.vor.wege)E.vor.wege=[];return seKNeu()}}
 E.vor=null;E.ziel=null;seKNeu()}
{const _d=fdDown;fdDown=function(ev){const E=fdE();if(!E||E.mode!=='sk'||E.tool!=='sk')return _d.apply(this,arguments);const sv=$('fdSvg');sv.setPointerCapture(ev.pointerId);E.ptr.set(ev.pointerId,[ev.clientX,ev.clientY]);
 if(E.ptr.size===2){E.drag=null;E.pinch={d:fdPd(E),vb:E.vb.slice(),m:fdPm(E)};return}if(ev.button===1||ev.button===2){E.drag={pan:true,x:ev.clientX,y:ev.clientY,vb:E.vb.slice()};return}const [c,r]=fdHex(ev);E.drag={c,r,start:[c,r],sk:true}}}
{const _m=fdMove;fdMove=function(ev){const E=fdE();if(!E||E.mode!=='sk'||!E.drag||!E.drag.sk)return _m.apply(this,arguments);if(E.ptr.has(ev.pointerId))E.ptr.set(ev.pointerId,[ev.clientX,ev.clientY]);const [c,r]=fdHex(ev);E.drag.c=c;E.drag.r=r}}
{const _u=fdUp;fdUp=function(ev){const E=fdE();if(!E||E.mode!=='sk')return _u.apply(this,arguments);E.ptr.delete(ev.pointerId);if(E.pinch){if(E.ptr.size<2)E.pinch=null;return}const D=E.drag;E.drag=null;if(!D||D.pan)return;if(D.sk)seKTap(E,D.start,[D.c,D.r])}}
{const _n=fdNeuZeichnen;fdNeuZeichnen=function(){const E=fdE();if(E&&E.mode==='sk'){cancelAnimationFrame(V1120.raf);V1120.raf=requestAnimationFrame(()=>{const sv=$('fdSvg');if(sv)seKZeichnen(E,sv)});return}return _n.apply(this,arguments)}}
{const _s=fdSeite;fdSeite=function(){const E=fdE();if(E&&E.mode==='sk'){seKSeite();return}return _s.apply(this,arguments)}}
document.addEventListener('click',e=>{const ov=$('fdEd');if(!ov||!ov.contains(e.target))return;const E=fdE();if(!E||E.mode!=='sk')return;const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.fdt){E.tool=d.fdt;return}if(d.skt){E.selTok=d.skt;E.ziel=null;E.vor=null;return seKNeu()}if(d.skw){E.waffe=E.waffe===d.skw?null:d.skw;if(E.waffe)E.rw=1;return seKNeu()}if(!d.sk)return;e.stopPropagation();
 if(d.sk==='rw'){E.rw=E.rw?0:1;return seKNeu()}if(d.sk==='namen'){E.namen=E.namen?0:1;return seKNeu()}if(d.sk==='frei'){E.frei=E.frei?0:1;return seKNeu()}
 const A=seKAns(E.bid),k=E.selTok;if(d.sk==='weiter')return seKCmd(E.bid,{a:'weiter'});if(!k)return;
 if(d.sk==='fahrt'&&E.vor){const n=E.vor.n;E.vor=null;return seKCmd(E.bid,{a:'fahrt',k,n})}
 if(['wende','seit','aus','undo','man','modul'].includes(d.sk)){E.vor=null;return seKCmd(E.bid,{a:d.sk,k,r:d.r,n:d.n})}},true);
document.addEventListener('change',e=>{const ov=$('fdEd');if(!ov||!ov.contains(e.target))return;const E=fdE();if(!E||E.mode!=='sk')return;const t=e.target,d=t.dataset;if(d.skx){E[d.skx]=t.checked?1:0;return seKNeu()}
 if(d.skk&&sbSl()&&E.selTok){const B=seB(E.bid),st=B.lauf.s[E.selTok];if(!st)return;const a=d.skk;let c={a:'korr',k:E.selTok};if(a==='mp')c.mp=+t.value;else if(a==='ent')c.ent=t.checked;else if(a==='weg'){c.sys='R';c.bs=st.bs.R;c.lp=st.lp.R;c.weg=t.checked}else{const s=a.slice(2);c.sys=s;c.bs=a.startsWith('bs')?+t.value:st.bs[s];c.lp=a.startsWith('lp')?+t.value:st.lp[s];c.weg=st.weg}seKCmd(E.bid,c)}});
document.addEventListener('keydown',e=>{const E=fdE();if(!E||E.mode!=='sk'||['INPUT','SELECT','TEXTAREA'].includes((document.activeElement||{}).tagName))return;if(e.key==='Escape'){E.vor=null;E.ziel=null;seKNeu()}});
/* ---------------- Start im Gefecht-Reiter, Tischwerte der Initiative in der Aufstellung */
function seKStartHtml(B){const T=seTeiln(B).filter(t=>(B.pos||{})[t.k]),offen=seTeiln(B).length-T.length,sp=seSpSeite(B),iniT=B.iniT||{};const tarn=t=>{const s=seBogen(B,t.k);return t.hid||seKMods(s).some(n=>SE_TARN.includes(n))};
 return '<details class="sb-neu se-an" open><summary>Gefecht starten</summary><p class="sum-note">Überraschungsrunde: angehakte Schiffe handeln einmal vor der Initiative (Vorschlag: verborgene Schiffe und Schiffe mit Tarnmodul). Initiative W20 + Initiativwert würfelt die App; eingetragene Tischwerte gelten.'+(offen?' '+offen+' Schiff(e) nicht aufgestellt – sie nehmen nicht teil.':'')+'</p>'
  +'<div class="sb-wrap"><table class="wkl-table sb-t se-t"><thead><tr><th>Seite</th><th>Schiff</th><th>Überraschung</th><th>W20 vom Tisch</th></tr></thead><tbody>'+T.map(t=>'<tr><td><span class="lv-sw" style="background:'+seFarbe((B.seiten[t.s]||{}).c)+'"></span></td><td>'+esc(t.n)+' <small>'+esc(seTypN(t.typ))+'</small></td><td><input type="checkbox" data-skst="ueb" value="'+esc(t.k)+'"'+(tarn(t)?' checked':'')+'></td><td><input type="number" min="1" max="20" data-skst="ini" data-k="'+esc(t.k)+'" value="'+(iniT[t.k]||'')+'" style="width:56px"></td></tr>').join('')+'</tbody></table></div>'
  +'<div class="sb-row"><button data-sks="go" data-id="'+B.id+'">Gefecht jetzt starten</button></div></details>'}
{const _f=seSlForm;seSlForm=function(B){let h=_f.apply(this,arguments);if(!B)return h;if(B.status==='aufstellung'){h=h.replace('<button disabled title="Folgt mit Etappe 4">Gefecht starten</button>','');const k=h.indexOf('<div class="sb-row lv-fuss">');if(k>0)h=h.slice(0,k)+seKStartHtml(B)+h.slice(k)}
 if(B.status==='laeuft'){const L=B.lauf||{};h=h.replace(/<div class="sb-row lv-fuss">/,'<div class="sb-row lv-fuss"><button data-sks="offen" data-id="'+B.id+'">Gefecht öffnen</button> <span class="sum-note">'+(L.phase==='ueb'?'Überraschungsrunde':'Runde '+L.r)+' · am Zug: '+esc(L.cur?seKName(B,L.cur):'–')+'. Angriffe folgen mit Etappe 5.</span> <button class="minor" data-sks="abbruch" data-id="'+B.id+'">Zurück zur Aufstellung</button> ')}return h}}
{const _k=seSpKarte;seSpKarte=function(P,ich,eigene,vorschau){let h=_k.apply(this,arguments);if(P.status!=='laeuft')return h;const L=P.lauf||{};
 return h.replace(/<\/div>$/,'<div class="v7sub">Gefecht läuft</div><div class="sb-row"><button data-sks="offen" data-id="'+P.id+'"'+(vorschau?' disabled':'')+'>Gefecht öffnen</button> <span class="sum-note">'+(L.phase==='ueb'?'Überraschungsrunde':'Runde '+L.r)+'</span></div></div>')}}
{const _s=seAuSeite;seAuSeite=function(){_s.apply(this,arguments);const E=fdE(),el=$('fdSide');if(!E||!el||E.mode!=='sa'||sbSl())return;const S=seAuSicht(E.bid),ich=v1095Ich(),m=seMein(E.bid);const meine=S.tok.filter(t=>seAuDarf(S.B,t,ich));if(!meine.length)return;
 el.insertAdjacentHTML('beforeend','<div class="fd-h">Initiative vom Tisch (optional)</div><p class="fd-n">W20 für deine Schiffe eintragen, sonst würfelt die App beim Gefechtsstart.</p>'+meine.map(t=>'<div class="fd-row">'+esc(t.n)+' <input type="number" min="1" max="20" data-sai="'+esc(t.k)+'" value="'+((m.ini||{})[t.k]||'')+'" style="width:56px"></div>').join(''))}}
document.addEventListener('change',e=>{const t=e.target,d=t.dataset||{};if(d.sai){const E=fdE();if(!E)return;const m=seMein(E.bid);m.ini=m.ini||{};const v=Math.round(+t.value||0);if(v>=1&&v<=20)m.ini[d.sai]=v;else delete m.ini[d.sai];seAuSchreiben(E.bid);return}
 if(d.skst==='ini'){const B=seB(V1128.sel);if(!B)return;B.iniT=B.iniT||{};const v=Math.round(+t.value||0);if(v>=1&&v<=20)B.iniT[d.k]=v;else delete B.iniT[d.k];v7Dirty++}},true);
{const _a=seAuSchreiben;seAuSchreiben=function(bid){if(sbSl())return;clearTimeout(V1130.schreibT[bid]);V1130.schreibT[bid]=setTimeout(async()=>{const m=V1130.mein[bid],ich=v1095Ich();if(!m||!ich)return;const tt=Date.now();
 try{await v1097Mod(V1115_T,'schlachten/'+ich+'.json',sbTok(),o=>{o=o&&o.b?o:{v:1,b:{}};o.se=o.se||{};o.se[bid]=Object.assign({},o.se[bid]||{},{au:{pos:m.pos,fertig:m.fertig,ini:m.ini||{},t:tt}});o.t=tt;return o},'Schiffsaufstellung · '+v1095Wer());m.t=tt}catch(e){status('Aufstellung nicht gespeichert: '+(e.message||e),true)}},700)}}
{const _u=seAuUebernehmen;seAuUebernehmen=function(ben,se){const n=_u.apply(this,arguments);const D=sbD();for(const [bid,e] of Object.entries(se||{})){const B=(D.se||[]).find(b=>b.id===bid);if(!B||B.status!=='aufstellung'||!e||!e.au||!e.au.ini)continue;const S=seAuSicht(bid);
 for(const t of S.tok.filter(t=>t.s===seSpSeite(B)&&(t.own===ben||t.fu===ben))){const v=+e.au.ini[t.k];B.iniT=B.iniT||{};if(v>=1&&v<=20)B.iniT[t.k]=v}}return n}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button[data-sks]');if(!b)return;e.preventDefault();e.stopPropagation();const d=b.dataset,B=seB(d.id);if(!B)return;
 if(d.sks==='offen')return seKOffen(d.id);if(!sbSl())return;
 if(d.sks==='go'){const box=b.closest('.se-an'),ueb=[...box.querySelectorAll('[data-skst="ueb"]')].filter(x=>x.checked).map(x=>x.value);seKStart(B,ueb,B.iniT||{});seRender();if(B.status==='laeuft'){status('Gefecht gestartet.');seKOffen(B.id)}return}
 if(d.sks==='abbruch'){B.status='aufstellung';delete B.lauf;v7Dirty++;sePubPlan();seRender();status('Zurück zur Aufstellung; Gefechtsverlauf verworfen.')}},true);
/* ---------------- Online: Befehle übernehmen, schnellere Abfrage im Gefecht */
{const _t=seSlTick;seSlTick=async function(){const D=sbD();const lauf=sbMode()==='sl'&&(D.se||[]).some(b=>b.status==='laeuft');if(!lauf)return _t.apply(this,arguments);
 let L;try{L=await swDir(V1115_T,'schlachten')}catch(e){return false}let n=0;const ok=[];for(const f of L){const m=/^(.+)\.json$/.exec(f.name||'');if(!m||m[1]==='sl'||m[1]==='live'||f.type==='dir')continue;if(V1128.shas[f.name]===f.sha)continue;
  try{const o=await sbGet('schlachten/'+f.name);V1128.shas[f.name]=f.sha;if(o&&o.se){n+=seKBefehle(m[1],o.se);n+=seUebernehmen(m[1],o.se)+seAuUebernehmen(m[1],o.se)}if(o&&o.sa)V1129.sa[m[1]]=o.sa}catch(e){}}
 let fertig=0;for(const A of D.seA||[])if(seAKomplett(A)){seAAuswerten(A);fertig++}if(n||fertig){v7Dirty++;await sePubWrite();seKNeu()}return n>0||fertig>0}}
{const _t=seTimer;seTimer=function(on){_t.apply(this,arguments);const lauf=seL().some(b=>b.status==='laeuft');if(on&&sbOnline()&&lauf){clearInterval(V1128.timer);V1128.timer=setInterval(()=>{if(V1M.top==='schiffskampf'&&!document.hidden&&document.body.classList.contains('tables-mode'))seTick()},3000)}}}
{const _l=seSpLaden;seSpLaden=async function(){const neu=await _l.apply(this,arguments);try{const E=fdE();if(neu&&E&&E.mode==='sk'){const a=document.activeElement;fdNeuZeichnen();if(!(a&&$('fdSide')&&$('fdSide').contains(a)&&['INPUT','SELECT'].includes(a.tagName)))seKSeite()}}catch(e){}return neu}}
{const _p=sePubPlan;sePubPlan=function(){_p.apply(this,arguments);try{seKNeu()}catch(e){}}}
{const css=document.createElement('style');css.textContent='.se-ini{display:flex;flex-direction:column;gap:2px;max-height:180px;overflow:auto}.se-ini button{text-align:left;background:#fbf4df!important;color:#2b1e16!important;border:1px solid #c5b081!important;padding:2px 6px!important;font-size:11.5px!important}.se-ini button.an{background:#d6a72c!important;font-weight:700}.se-ini button.on{outline:2px solid #24426b}.se-ini button.weg{opacity:.45;text-decoration:line-through}'
 +'.se-mp{display:flex;flex-wrap:wrap;gap:4px;margin:4px 0}.se-mp span{border:1px solid #c5b081;border-radius:4px;padding:2px 5px;background:#fffdf6;font-size:11.5px}.se-sys{width:100%;font-size:11.5px;border-collapse:collapse}.se-sys td,.se-sys th{padding:2px 3px;border-bottom:1px solid #eadfc0;text-align:left}.se-sys .st{display:inline-block;width:9px;height:9px;border:1px solid #6b5a45;margin-right:2px}.se-sys .st.x{background:#9b2d20;border-color:#9b2d20}'
 +'.se-wp{display:flex;flex-wrap:wrap;gap:3px;margin:3px 0}.se-wp button{background:#fffdf6!important;color:#2b1e16!important;border:1px solid #c5b081!important;padding:2px 5px!important;font-size:11px!important}.se-wp button.on{background:#d6a72c!important;font-weight:700}.se-log{font-size:11px;max-height:220px;overflow:auto}.se-log div{border-bottom:1px solid #eadfc0;padding:2px 0}.se-mk{color:#24426b}#fdEd .fd-top button.on{background:#d6a72c;color:#1a1208}';document.head.appendChild(css)}
