
/* ================================================================ V11.23 · Live-Schlachten, Etappe 5: Würfel- und Angriffshelfer
   Angriffe werden gewürfelt (System mit Animation oder Tischwürfe) und nach Regelwerk ausgewertet: Zielwert, Krits (Schwelle, Krit Max, Gepanzert),
   Aufreibung mit Pool-Neuwurf je Würfel, Zähigkeit des Ziels als Live-Rückfrage an dessen Führung mit Pool-Wiederholung je Würfel, eigene Aufreibungs-
   Zähigkeit, Verluste, Pool. Wirkungen aus Fähigkeiten, Ausrüstung, Einzigartigem, Helden und Gattungsregeln werden erkannt und als Häkchenliste angeboten;
   Marker mit Dauer. Blickrichtung (Front/Flanke/Rücken), Gelegenheitsangriff, Anvisieren, Reaktionen, Belagerung, Flächen- und Mehrzielangriffe,
   Heldenressourcen, Klassenaktionen und Zauber. Die App der SL rechnet verbindlich. */
const V1123={seq:0,cache:new Map()};
function kwK(){return kaK()}
function kwWer(B,t){if(!t)return 'SL';const T=B.teil.find(z=>z.key===t.key)||{};const o=lvOwner(t.key)||T.fu||'';return o&&o!=='SL'?o:'SL'}
function kwHeld(V,t){return ((V.sl?V.B.held:(V.B.au||{}).held)||[]).find(h=>h.an===t.id)}
function kwS(st){return st>=17?4:st>=11?3:st>=5?2:1}
/* ---------------- Blickrichtung: Richtung i = Nachbar bei Winkel 60°·i */
function kwRichtung(von,nach){const [x1,y1]=fdC(von[0],von[1]),[x2,y2]=fdC(nach[0],nach[1]);let a=Math.atan2(y2-y1,x2-x1);if(a<0)a+=2*Math.PI;return Math.round(a/(Math.PI/3))%6}
function kwSektor(V,z,von){const u=kaU(V,z.id),pz=V.pos[z.id];if(!pz||!von)return 'front';const d=u.dir==null?0:u.dir,r=(kwRichtung(pz,von)-d+6)%6;return r===3?'ruecken':(r===2||r===4)?'flanke':'front'}
/* ---------------- Wirkungsquellen einer Einheit */
function kwQuellen(V,t){const out=[],L=V.L||{},u=kaU(V,t.id);
 for(const f of kaFaehListe(V,t)){if(!f.x)continue;out.push({q:f.n,typ:f.typ,a:f.a,key:f.key,p:kwParse(f.x)})}
 const h=kwHeld(V,t);if(h){const K=(kwK().klassen||[]).find(k=>k.n===h.kl);if(K)for(const teil of K.x.split(' · ')){const m=/^([^(:]+?)\s*(?:\(([^)]*)\))?:\s*(.+)$/.exec(teil);if(!m)continue;const sp=m[2]||'';const ab=/passiv(?: ab (\d+))?/.exec(sp);
  if(ab&&(+ab[1]||0)<=h.st)out.push({q:'Held '+h.n+': '+m[1].trim(),typ:'Held passiv',a:false,p:kwParse(m[3],kwS(h.st))})}}
 for(const f of u.fx||[])out.push({q:f.q,typ:'Marker',a:false,fx:f,p:{cl:f.cl,bed:[]}});return out}
/* Bedingung prüfen: true, false oder null (von Hand) */
function kwBed(code,V,t,x){const L=V.L||{},u=kaU(V,t.id),p=V.pos[t.id],F=V.F,w=fdWetterW(F);const [k,arg]=code.split(':');
 switch(k){case 'opp':{if(!x||!x.opp)return false;const ai=x.opp.ai;return arg==='cav'?KW_CAV.includes(ai):arg==='gross'?KW_GROSS.includes(ai):arg==='grossflug'?[20,21,11].includes(ai):arg==='geschl'?KW_GESCHL.includes(ai):arg==='fern'?KW_FERN.includes(ai):arg==='mag'?KW_MAG.includes(ai):arg==='flieger'?ai===11:arg==='belag'?[13,14].includes(ai):null}
  case 'oppMehr':return !!(x&&x.opp&&(x.opp.K||0)>(t.K||0));case 'oppGeb':return !!(x&&x.opp&&kaU(V,x.opp.id).gb);case 'abRunde':return (L.r||1)>=+arg;case 'runde1':return (L.r||1)===1;
  case 'nacht':return w.zeit==='nacht'||+w.nebel>0;case 'regen':return +w.regen>0||+w.sturm>0;case 'still':return !u.bewegt;case 'verlust':return (u.v||0)>0;case 'held':return !!kwHeld(V,t);
  case 'nachbar':return !!p&&V.tok.some(o=>o.s===t.s&&o.id!==t.id&&kaLebt(V,o)&&fdDist(V.pos[o.id],p)<=1);
  case 'fuehr2':return !!p&&V.tok.some(o=>o.s===t.s&&kaLebt(V,o)&&kwHeld(V,o)&&fdDist(V.pos[o.id],p)<=2);
  case 'flanke':return !!(x&&x.sektor&&x.sektor!=='front');case 'vorn':return !!(x&&x.sektor==='front');case 'verschanzt':return kaDeckung(V,t.id)==='verschanzt';
  case 'erhoeht':return !!p&&kaFeld(F,p[0],p[1]).some(y=>y.t.sicht==='erhöht');case 'draussen':return !!p&&!kaFeld(F,p[0],p[1]).some(y=>y.ob&&y.t.gw);
  case 'ter':return !!p&&kaFeld(F,p[0],p[1]).some(y=>(KW_TER[arg]||[]).includes(y.k));
  case 'gegenFern':return !!(x&&x.rolle==='z'&&x.fern);case 'gegenNah':return !!(x&&x.rolle==='z'&&x.nah);case 'fern':return x?!!x.fern&&x.rolle==='a':null;case 'nah':return x?!!x.nah:null;
  case 'letzter':return ((t.W||{}).Verl||1)-(u.v||0)===1;default:return null}}
function kwBedAlle(L,V,t,x){let r=true;for(const c of L){const b=kwBed(c,V,t,x);if(b===false)return false;if(b===null)r=null}return r}
/* Wirkungen außerhalb eines Angriffs: Bewegung, Bindung, Sicht, Reichweite, Verluste Max, Schalter */
function kwEffekt(V,t){const W=Object.assign({},t.W0||t.W||{}),F={},ctx=null;let bx=1,b0=false;
 for(const Q of kwQuellen(V,t)){const P=Q.p;if(Q.a&&!Q.fx)continue;if(P.once&&!Q.fx)continue;const kopf=kwBedAlle(P.bed||[],V,t,ctx);if(kopf===false||kopf===null&&!Q.fx)continue;
  for(const c of P.cl||[]){if(c.d==='a'&&!Q.fx)continue;const b=kwBedAlle(c.bed,V,t,ctx);if(b!==true&&!(Q.fx&&b!==false))continue;
   for(const e of c.e){if(e.rol!=='s')continue;if(['Bew','Bind','Sicht','RW','Verl'].includes(e.st))W[e.st]=(W[e.st]||0)+e.n;else if(e.st==='BewX')bx*=e.n;else if(e.st==='Bew0')b0=true}
   for(const f of c.f)F[f.split(':')[0]]=f.includes(':')?+f.split(':')[1]:1}}
 W.Bew=b0?0:Math.max(0,Math.round((W.Bew||0)*bx));W.Bind=Math.max(0,W.Bind||0);W.Sicht=Math.max(1,W.Sicht||1);W.RW=Math.max(0,W.RW||0);W.Verl=Math.max(1,W.Verl||1);return {W,F}}
/* SL-Sicht: Grundwerte merken, Wirkungen anwenden */
{const _v=kaV;kaV=function(bid){const V=_v.apply(this,arguments);if(!V||!V.sl||!V.L)return V;for(const t of V.tok){t.W0=t.W;const E=kwEffekt(V,t);t.W=E.W;t.FX=E.F}return V}}
/* Bindung: nicht bindbar beachten */
{const _g=kaGehe;kaGehe=function(B,V,tok,pfad,abg,fort){const L=B.lauf;const nb=new Set();for(const z of V.tok)if(z.s!==tok.s){const F=z.FX||{};if(F.nichtBindbar)nb.add(z.id)}
 if((tok.FX||{}).nichtBindbar)for(const z of V.tok)if(z.s!==tok.s)nb.add(z.id);return _g.call(this,B,V,tok,pfad,(abg||[]).concat([...nb]),fort)}}
/* ---------------- Angriffsrechnung mit Wirkungsliste */
function kwAngriff(V,a,z,o){o=o||{};const K=kwK(),L=V.L||{},n=kaNah(V,a,z);if(!n)return null;const fern=!n.nah,nah=n.nah,ua=kaU(V,a.id),uz=kaU(V,z.id);
 const sek=kwSektor(V,z,V.pos[a.id]),xa={opp:z,nah,fern,rolle:'a',sektor:sek},xz={opp:a,nah,fern,rolle:'z',sektor:sek};const M=[];let id=0;
 const add=(seite,q,st,nv,ok,auto,txt)=>M.push({id:'m'+(id++),seite,q,st,n:nv,ok,auto:!!auto,txt:txt||''});
 const W=Object.assign({},a.W0||a.W||{}),Z=Object.assign({},z.W0||z.W||{});const nz=(K.nz||{})[String(a.ai)];
 let max=W.W20||1,frei=W.Frei??1,T=W.T||10,kritMax=W.Krit||0,kritAb=20,aufr=W.Aufr||1;
 if(nah&&KW_FERN.includes(a.ai)&&nz&&a.ai!==14){max=nz.wf||Math.max(1,Math.floor(max*(nz.w||1)));T=T+(nz.t||0);if(nz.k!=null)kritMax=Math.min(kritMax,nz.k)}
 if((K.keinFrei||[]).includes(a.ai))frei=0;
 if(o.fak){max=o.fak==='halb'?Math.max(1,Math.floor(max/2)):max}
 /* allgemeine Regeln */
 const Fz=z.FX||{};if(sek!=='front'&&!Fz.keineFlanke){add('a','Regel: Angriff in '+(sek==='flanke'?'die Flanke':'den Rücken'),'T',sek==='flanke'?(K.flanke||{}).f||-1:(K.flanke||{}).r||-2,true,true)}
 const deck=kaDeckung(V,z.id);
 if(fern&&deck==='leicht')add('z','Regel: Deckung leicht','Neg',lvR().deckL||1,true,true);if(fern&&deck==='verschanzt')add('z','Regel: verschanzt (Fernkampf)','Neg',2,true,true);
 if(nah&&deck==='verschanzt')add('a','Regel: Sturm auf Verschanzte (+1 W20 aus dem Pool)','extra',1,true,true);
 if(z.ai===1&&kwBed('nachbar',V,z)&&V.tok.some(q=>q.s===z.s&&q.id!==z.id&&KW_INF.includes(q.ai)&&kaLebt(V,q)&&fdDist(V.pos[q.id],V.pos[z.id])<=1))add('z','Gattung Formation','Neg',1,true,true);
 if(z.ai===2||z.ai===20)add('z','Gattung '+(z.ai===2?'Gepanzert':'Großwesen')+': Krits höchstens Krit Max −1','KritCap',-1,true,true);
 if(a.ai===9&&nah&&(ua.bew0||0)>=4&&!ua.a){const sb=Fz.gegenSturm;add('a','Gattung Sturmangriff (≥ 4 Felder Anlauf)','W20',3,!sb,true);add('a','Gattung Sturmangriff: Krit bei 18–20','KritAb',18,!sb,true)}
 if(z.ai===6&&fern&&kwBed('ter:wald',V,z))add('z','Gattung Wildniskundig (im Wald)','gW20',-1,true,true);
 if(a.ai===19)add('a','Gattung Untot: Aufreibung ohne Folgen','keineAufrFolgen',1,true,true);
 if(z.ai===11&&!fern&&a.ai!==11&&!kaFaehListe(V,a).some(f=>/Lange Schäfte/.test(f.n)))add('a','Gattung Flug: am Boden nur durch Fernkämpfer, Flieger und Lange Schäfte angreifbar','hinweis',0,true,true);
 const h=kwHeld(V,a);if(h){const fu=((K.heldAkt||{}).fuehrung||[0,1,2,3])[kwS(h.st)-1];if(fu)add('a','Held '+h.n+': Führung','Frei',fu,true,true)}
 /* Fähigkeiten, Ausrüstung, Einzigartiges, Marker */
 const quelle=(t,seite,x)=>{for(const Q of kwQuellen(V,t)){const P=Q.p;if(Q.a&&!Q.fx)continue;if(P.once&&!Q.fx)continue;const kopf=kwBedAlle(P.bed||[],V,t,x);if(kopf===false)continue;
  for(const c of P.cl||[]){let b=kwBedAlle(c.bed,V,t,x);if(b===false)continue;if(kopf===null)b=null;if(c.d==='a'&&!Q.fx&&(kaU(V,t.id).nA||0)>0)continue;
   for(const e of c.e){const role=e.rol==='z'?'post':e.rol;if(role==='post'){if(seite==='a'&&!Q.fx)add('post',Q.q,e.st,e.n,b,b===true,c.t);if(seite==='z'&&Q.fx&&Q.fx.zMark)add('z',Q.q,e.st==='gT'?'gT':e.st,e.n,b!==false,true,c.t);continue}
    if(seite==='a'&&['W20','Frei','T','KritAb','Krit','zNeg','Aufr','ZaehA','Zaeh'].includes(e.st))add('a',Q.q,e.st,e.n,b,b===true||(Q.fx&&b!==false),c.t);
    if(seite==='z'&&['Neg','gW20','gT','Zaeh'].includes(e.st))add('z',Q.q,e.st,e.n,b,b===true||(Q.fx&&b!==false),c.t)}
   for(const f0 of c.f){const f=f0.split(':')[0];if(seite==='a'&&['ignNeg','ignVersch','keineAufr','keinPool','poolKrit','min1','keineAufrFolgen'].includes(f))add('a',Q.q,f,1,b,b===true||(Q.fx&&b!==false),c.t);
    if(seite==='z'&&['keineKritGegen','ersterVerl','halbVerl','zaehVorteil','verfehlt'].includes(f))add('z',Q.q,f,1,b,b===true||(Q.fx&&b!==false),c.t)}}}};
 quelle(a,'a',xa);quelle(z,'z',xz);
 /* Marker auf dem Ziel aus gegnerischen Fähigkeiten (z. B. Trefferwert −1 für alle Angreifer) sind oben mit zMark erfasst */
 return {M,nah,fern,d:n.d,sek,deck,basis:{max,frei,T,Neg:Z.Neg||0,kritMax,kritAb,aufr,zaehZ:Z.Zaeh||10,zaehA:W.Zaeh||10,rw:(a.W||{}).RW||0}}}
function kwRechne(I,an,man){const b=I.basis;let max=b.max,frei=b.frei,T=b.T,Neg=b.Neg,cov=0,kritMax=b.kritMax,kritAb=b.kritAb,aufr=b.aufr,zaehZ=b.zaehZ,zaehA=b.zaehA,extra=0,cap=0,zNeg=0,halb=false;const F={};
 for(const m of I.M){if(!an.has(m.id))continue;const n=m.n;
  switch(m.st){case 'W20':max+=n;break;case 'gW20':max+=n;break;case 'Frei':frei+=n;break;case 'T':case 'gT':T+=n;break;case 'Neg':if(/^Regel: (Deckung|verschanzt)/.test(m.q))cov+=n;else Neg+=n;break;case 'zNeg':if(n==='halb')halb=true;else zNeg+=n;break;
   case 'KritAb':kritAb=Math.min(kritAb,n);break;case 'Krit':kritMax+=n;break;case 'KritCap':cap=-1;break;case 'Aufr':aufr+=n;break;case 'Zaeh':if(m.seite==='z')zaehZ+=n;else zaehA+=n;break;case 'ZaehA':zaehA+=n;break;case 'extra':extra+=n;break;
   default:if(m.seite!=='post'&&m.st!=='hinweis')F[m.st]=1}}
 if(man){T+=+man.T||0;max+=+man.W20||0;Neg+=+man.Neg||0;if(+man.KritAb)kritAb=Math.min(kritAb,+man.KritAb);kritMax+=+man.Krit||0;frei+=+man.Frei||0}
 if(halb)Neg=Math.floor(Neg/2);Neg+=zNeg;if(F.ignVersch){cov=0;extra=0}if(F.ignNeg){Neg=0;cov=0}
 max=Math.max(1,max);frei=Math.max(0,Math.min(frei,max));T=Math.max(2,Math.min(20,T));kritMax=Math.max(0,kritMax+cap);kritAb=Math.max(2,Math.min(20,kritAb));aufr=Math.max(0,aufr);
 return {max,frei,T,Neg,cov,zw:Math.max(2,T+Neg+cov),kritMax,kritAb,aufr,zaehZ:Math.max(2,Math.min(20,zaehZ)),zaehA:Math.max(2,Math.min(20,zaehA)),extra,F}}
/* ---------------- Würfeln: System (mit Animation) oder Tischwerte */
function kwRoll(n){const v=[];for(let i=0;i<n;i++)v.push(1+Math.floor(Math.random()*20));return v}
async function kwAnim(v){try{if(typeof swAnim==='function'&&v.length)await swAnim({d:[{s:20,r:v.slice(0,12)}]},swMeinStil())}catch(e){}}
function kwTisch(s,n){const v=String(s||'').split(/[^0-9]+/).filter(Boolean).map(Number).filter(x=>x>=1&&x<=20);return v.length===n?v:null}
/* ---------------- Würfelvorgang (Transaktion) */
function kwNeuW(B,o){const L=B.lauf;L.wseq=(L.wseq||0)+1;const W=Object.assign({id:L.wseq,r:L.r,t0:Date.now()},o);W.snap=kwSnap(B,W);if(L.wurf){(L.wq=L.wq||[]).push(W)}else L.wurf=W;return W}
function kwSnap(B,W){const L=B.lauf,ids=[W.a,W.z].filter(Boolean);return JSON.stringify({u:Object.fromEntries(ids.map(i=>[i,L.u[i]||null])),pos:Object.fromEntries(ids.map(i=>[i,B.pos[i]||null])),pool:L.pool,ob:W.zf?(fdF(B).ob||{})[W.zf]||null:null,fl:W.zf?(fdF(B).fl||{})[W.zf]||null:null})}
function kwTokN(V,id){const t=V.tok.find(z=>z.id===id);return t?auTokName(t)+' ('+kaSeiteName(V.B,t.s)+')':'?'}
function kwKlasse(W,v){const p=W.p;if(v===1)return 'f';if(v>=p.kritAb&&!p.F.keineKritGegen)return 'k';if(v>=p.zw)return 't';if(W.nah&&!p.F.keineAufr&&v<=p.aufr)return 'a';return 'f'}
function kwPool(B,s){const p=B.lauf.pool[s];return p?p.n:0}
function kwWeiter(B){const L=B.lauf,W=L.wurf;if(!W)return;const V=kaV(B.id);
 const at=V.tok.find(z=>z.id===W.a),zt=W.z&&V.tok.find(z=>z.id===W.z);
 for(let schutz=0;schutz<20;schutz++){
 if(W.st==='w'){if(!W.w)return;W.k=W.w.map(v=>kwKlasse(W,v));if(W.p.F.min1&&!W.k.some(x=>x==='t'||x==='k')){const i=W.w.indexOf(Math.max(...W.w));W.k[i]='t';W.min1=1}
  W.auf=W.k.map((k,i)=>k==='a'?i:-1).filter(i=>i>=0);W.aufD={};W.st='aufr';kaLog(B,kwTxtWurf(V,W));continue}
 if(W.st==='aufr'){const offen=W.auf.filter(i=>W.aufD[i]==null);if(offen.length&&kwPool(B,at.s)>0&&!W.p.F.keinPool&&W.art!=='gel'){W.an=kwWer(B,at);W.i=offen[0];return}
  for(const i of offen)W.aufD[i]=0;const kr=W.k.filter(k=>k==='k').length;W.kv=Math.min(kr,W.p.kritMax);W.hits=W.k.filter(k=>k==='t').length;
  W.krits=kr;if(W.zf){W.st='bau';continue}if(zt&&kaU(V,zt.id).tot){W.st='ende';continue}W.st=W.hits>0?'zz':'za';continue}
 if(W.st==='zz'){if(!W.zz){W.an=kwWer(B,zt);W.n=W.hits*(W.p.F.zaehVorteil?2:1);return}
  W.zzE=kwZaehAus(W.zz,W.p.zaehZ,W.p.F.zaehVorteil);W.zzD={};W.st='zzneu';continue}
 if(W.st==='zzneu'){const offen=W.zzE.map((ok,i)=>ok?-1:i).filter(i=>i>=0&&W.zzD[i]==null);if(offen.length&&kwPool(B,zt.s)>0){W.an=kwWer(B,zt);W.i=offen[0];return}for(const i of offen)W.zzD[i]=0;W.st='za';continue}
 if(W.st==='za'){const na=W.nah&&!W.p.F.keineAufrFolgen?W.w.filter((v,i)=>W.k[i]==='a').length:0;if(!na){W.st='ende';continue}if(!W.za){W.an=kwWer(B,at);W.n=na;return}
  W.zaE=kwZaehAus(W.za,W.p.zaehA,false);W.zaD={};W.st='zaneu';continue}
 if(W.st==='zaneu'){const offen=W.zaE.map((ok,i)=>ok?-1:i).filter(i=>i>=0&&W.zaD[i]==null);if(offen.length&&kwPool(B,at.s)>0){W.an=kwWer(B,at);W.i=offen[0];return}for(const i of offen)W.zaD[i]=0;W.st='ende';continue}
 if(W.st==='bau'){const F=fdF(B),o=(F.ob||{})[W.zf];const dmg=W.k.filter(k=>k==='t').length+2*W.k.filter(k=>k==='k').length;W.dmg=dmg;if(o){o.sd=(o.sd||0)+dmg;const T=fdT()[o.t]||{};const gw=o.gw||T.gw||0;
   kaLog(B,'Gebäudetreffer an '+(T.n||o.t)+': '+dmg+' Schaden ('+o.sd+'/'+gw+')');if(gw&&o.sd>=gw){kwEinsturz(B,W.zf);W.einsturz=1}}
  const crew=V.tok.find(t=>kaLebt(V,t)&&(V.pos[t.id]||[]).join(',')===W.zf);if(crew&&dmg>0&&!(kwEffekt(V,crew).F||{}).nichtWeichen&&!kaFaehListe(V,crew).some(f=>/Nicht zurückweichen/.test(f.n))){W.crew=crew.id;W.st='bauw';W.an=kwWer(B,crew);return}
  W.st='ende';continue}
 if(W.st==='bauw'){if(W.bauw==null){W.an=kwWer(B,V.tok.find(t=>t.id===W.crew));return}W.st='ende';continue}
 if(W.st==='zpak'){if(!W.zz){W.an=kwWer(B,zt);return}W.zzE=kwZaehAus(W.zz,W.zaeh,W.vort);W.zzD={};W.st='zpakneu';continue}
 if(W.st==='zpakneu'){const offen=W.zzE.map((ok,i)=>ok?-1:i).filter(i=>i>=0&&W.zzD[i]==null);if(offen.length&&kwPool(B,zt.s)>0){W.an=kwWer(B,zt);W.i=offen[0];return}for(const i of offen)W.zzD[i]=0;W.st='ende';continue}
 if(W.st==='kont'){if(W.kw==null){W.an=kwWer(B,zt);return}W.st='ende';continue}
 if(W.st==='ende'){kwAbschluss(B,V,W);return}return}}
function kwZaehAus(v,z,vort){if(!vort)return v.map(x=>x>=z);const o=[];for(let i=0;i<v.length;i+=2)o.push(Math.max(v[i],v[i+1]||0)>=z);return o}
function kwTxtWurf(V,W){return kwTokN(V,W.a)+' → '+(W.zf?'Gebäude':kwTokN(V,W.z))+(W.art==='gel'?' (Gelegenheitsangriff)':W.art==='anv'?' (Anvisieren)':W.art==='reakt'?' (Reaktion)':'')+': Zielwert '+W.p.zw+'+, Krit ab '+W.p.kritAb+' · Würfe '+W.w.map((v,i)=>v+({k:'!',t:'✓',a:'↯',f:''})[W.k[i]]).join(' ')}
function kwVerlust(B,V,id,n,quelle){if(n<=0)return 0;const L=B.lauf,u=L.u[id]=L.u[id]||{v:0,bd:[],fx:[]},t=V.tok.find(z=>z.id===id);if(!t)return 0;const E=kwEffekt(V,t).F;let m=n;
 const Fm=kwMarkerFlags(V,t);if(Fm.halbVerl)m=Math.floor(m/2);if((Fm.ersterVerl||E.ersterVerl)&&(u.erstR!==L.r)&&m>0){m--;u.erstR=L.r;kaLog(B,auTokName(t)+': erster Verlust der Runde ignoriert')}
 if(m>0){kaVerlust(B,V,id,m);const h=(B.held||[]).find(x=>x.an===id);if(h){h.tw=(h.tw||0)+m+(u.tot?1:0);kaLog(B,'Held '+h.n+': '+(m+(u.tot?1:0))+' Trefferwürfel Schaden (gesamt '+h.tw+')')}}return m}
function kwMarkerFlags(V,t){const F={};for(const f of kaU(V,t.id).fx||[])for(const c of f.cl||[])for(const x of c.f||[])F[x.split(':')[0]]=1;return F}
function kwAbschluss(B,V,W){const L=B.lauf,at=V.tok.find(z=>z.id===W.a),zt=W.z&&V.tok.find(z=>z.id===W.z);let vz=0,va=0,txt='';
 if(W.art==='zpak'){const f=W.zzE.filter((ok,i)=>!ok&&!(W.zzD[i]===2)).length;vz=kwVerlust(B,V,zt.id,f);txt=kwTokN(V,zt.id)+': '+W.quelle+' – '+W.zz.join(' ')+' gegen Zähigkeit '+W.zaeh+'+ → '+vz+' Verluste'}
 else if(W.art==='kont'){const ok=W.kw<W.schw;txt=kwTokN(V,zt.id)+' Kontrollwurf '+W.kw+' (wirkt unter '+W.schw+'): '+(ok?'Wirkung tritt ein – '+W.wirk:'widersteht');if(ok)kwMarker(B,zt.id,{q:W.quelle,cl:W.cl,bis:L.r+(W.dauer||1)-1,zMark:1})}
 else{const krit=W.krits||0;vz=W.zf?0:(W.kv||0)+(W.zzE?W.zzE.filter((ok,i)=>!ok&&W.zzD[i]!==2).length:0);va=W.zaE?W.zaE.filter((ok,i)=>!ok&&W.zaD[i]!==2).length:0;
  if(zt)vz=kwVerlust(B,V,zt.id,vz);va=kwVerlust(B,V,at.id,va);const ps=L.pool[at.s];if(ps&&krit&&W.art!=='gel'){ps.n+=krit}
  if(W.p.F.poolKrit){const n20=W.w.filter(v=>v===20).length,u=L.u[at.id];const geht=Math.min(n20,3-(u.pk||0));if(geht>0&&ps){ps.n+=geht;u.pk=(u.pk||0)+geht;kaLog(B,auTokName(at)+': natürliche 20 bringt '+geht+' W20 in den Pool')}}
  const u=L.u[at.id];u.nA=(u.nA||0)+1;u.fx=(u.fx||[]).filter(f=>f.bis!=='a');
  for(const m of W.post||[])if(zt&&!kaU(V,zt.id).tot)kwMarker(B,zt.id,{q:m.q,cl:[{e:[{st:m.st,n:m.n,rol:'s'}],f:[],bed:[]}],bis:m.d==='s'?'s':m.d==='r1'?L.r+1:typeof m.d==='number'?L.r+m.d-1:L.r,zMark:1});
  txt=W.zf?kwTokN(V,at.id)+' → Gebäude: '+(W.dmg||0)+' Schaden'+(W.einsturz?' – eingestürzt':''):kwTokN(V,at.id)+' → '+kwTokN(V,zt.id)+': '+(W.hits||0)+' Treffer, '+krit+' Krit ('+(W.kv||0)+' Verlust ohne Zähigkeit)'+(W.zz?' · Zähigkeit '+W.zz.join(' '):'')+' → Ziel '+vz+' Verluste'+(va?' · eigene '+va+' (Aufreibung)':'')+(krit&&W.art!=='gel'?' · '+krit+' W20 zurück in den Pool':'')}
 kaLog(B,txt);W.erg={vz,va,txt};W.st='fertig';W.an=null;L.wlast={id:W.id,snap:W.snap,txt};L.whist=(L.whist||[]).concat([{id:W.id,r:W.r,txt,w:W.w||W.zz||[W.kw]}]).slice(-40);
 L.wurf=(L.wq||[]).shift()||null;if(L.wurf)kwWeiter(B);else if(L.weiter)kwFortsetzen(B)}
function kwEinsturz(B,k){const F=fdF(B),o=(F.ob||{})[k];if(o)delete F.ob[k];if(typeof fdLiTeilen==='function')fdLiTeilen(F,k);F.fl[k]='truemmer';kaLog(B,'Bauwerk eingestürzt – Trümmer'+(o&&/mauer|tor|wall/.test(o.t)?', Bresche':''))}
function kwMarker(B,id,m){const L=B.lauf,u=L.u[id]=L.u[id]||{v:0,bd:[],fx:[]};V1123.seq++;const V=kaV(B.id),t=V.tok.find(z=>z.id===id);const vor=t?t.W.Bew:0;
 u.fx=(u.fx||[]).concat([Object.assign({id:'fx'+Date.now().toString(36)+V1123.seq,seit:L.r},m)]);if(t){const nach=kaV(B.id).tok.find(z=>z.id===id).W.Bew;if(nach!==vor&&u.rest!=null)u.rest=Math.max(0,u.rest+(nach-vor))}}
function kwDauer(L,d){return d==='s'?'s':d==='z'?'z':d==='a'?'a':d==='r1'?L.r+1:typeof d==='number'?L.r+d-1:L.r}
/* Bewegung nach Unterbrechung fortsetzen */
function kwFortsetzen(B){const L=B.lauf,w=L.weiter;L.weiter=null;if(!w)return;const V=kaV(B.id),t=V.tok.find(z=>z.id===w.t);if(!t||!kaLebt(V,t))return;const pf=[{p:B.pos[t.id],d:0}].concat(w.rest.slice(1));if(pf.length>1){V._bel=kaBelegt(V);kaGehe(B,V,t,pf,w.abg||[],1)}}
/* Gelegenheitsangriff und Anvisieren in der Bewegung: Schritt für Schritt prüfen */
{const _g=kaGehe;kaGehe=function(B,V,tok,pfad,abg,fort){const L=B.lauf,u=L.u[tok.id];
 for(let i=1;i<pfad.length;i++){const p=pfad[i].p,q=pfad[i-1].p;
  if(u.gb){const bt=V.tok.find(z=>z.id===u.gb),bp=bt&&B.pos[bt.id];if(bp&&fdDist(p,bp)>1&&((tok.FX||{}).loesenFrei||kwMarkerFlags(V,tok).loesenFrei)){const ub=L.u[bt.id];if(ub)ub.bd=(ub.bd||[]).filter(x=>x!==tok.id);u.gb=null;kaLog(B,auTokName(tok)+' löst sich ohne Angriff des Binders')}
  else if(bp&&fdDist(p,bp)>1){
   const r=_g.call(this,B,V,tok,pfad.slice(0,i).map(x=>x),abg,fort);/* bis vor den Austritt */const W0=bt.W0||bt.W||{};const ub=L.u[bt.id];if(ub)ub.bd=(ub.bd||[]).filter(x=>x!==tok.id);u.gb=null;u.gl=1;
   const d0=pfad[i-1].d;L.weiter={t:tok.id,rest:pfad.slice(i-1).map(x=>({p:x.p,d:x.d-d0})),abg};kwStartAngriff(B,kaV(B.id),bt,tok,{art:'gel',fak:'halb',ohnePool:1});kaLog(B,'Gelegenheitsangriff: '+auTokName(bt)+' greift '+auTokName(tok)+' an (½ W20 Max, ohne Pool)');return 'halt'}}
  for(const w of V.tok){if(w.s===tok.s||!kaLebt(V,w))continue;const uw=L.u[w.id]||{};if(!uw.anv||uw.anv.z!==tok.id)continue;const rw=Math.max((w.W||{}).RW||0,+(kaK().reich||{})[String(w.ai)]||1);
   if(fdDist(V.pos[w.id],p)<=rw){const r=_g.call(this,B,V,tok,pfad.slice(0,i+1),abg,fort);if(r!=='ok')return r;const d0=pfad[i].d;L.weiter={t:tok.id,rest:pfad.slice(i).map(x=>({p:x.p,d:x.d-d0})),abg};uw.anv=null;
    kwStartAngriff(B,kaV(B.id),w,tok,{art:'anv'});kaLog(B,'Anvisieren ausgelöst: '+auTokName(w)+' greift '+auTokName(tok)+' sofort an');return 'halt'}}}
 const r=_g.apply(this,arguments);if(r==='ok'||r==='frage'){const pz=B.pos[tok.id],last=pfad[pfad.length-1];if(pfad.length>1&&!L.wurf){const k=pfad.findIndex(x=>x.p[0]===pz[0]&&x.p[1]===pz[1]);if(k>0)u.dir=kwRichtung(pfad[k-1].p,pz)}}return r}}
/* Angriff anlegen: Werte rechnen, Pool bezahlen, Würfel abwarten */
function kwStartAngriff(B,V,a,z,o){o=o||{};const L=B.lauf;const I=kwAngriff(V,a,z,o);if(!I)return null;const an=new Set(o.sel?o.sel:I.M.filter(m=>m.ok===true||m.auto&&m.ok!==false).map(m=>m.id));
 const p=kwRechne(I,an,o.man);if(o.ohnePool){p.frei=p.max}const pool=o.ohnePool||p.F.keinPool?0:Math.max(0,Math.min(p.max-p.frei,Math.round(+o.pool||0)));const ps=L.pool[a.s];
 const kost=pool+(p.extra||0);if(ps)ps.n=Math.max(0,ps.n-kost);const post=I.M.filter(m=>m.seite==='post'&&an.has(m.id)).map(m=>({q:m.q,st:m.st,n:m.n,d:'r'}));
 if(o.maxN!=null){p.max=Math.max(1,o.maxN);p.frei=Math.min(o.freiN??p.frei,p.max)}const pool2=o.maxN!=null?Math.max(0,Math.min(p.max-p.frei,pool)):pool;
 const W=kwNeuW(B,{art:o.art||'atk',a:a.id,z:z.id,nah:I.nah,p,n:p.frei+pool2,pool:pool2,st:'w',an:kwWer(B,a),post,sek:I.sek,poolWahl:o.art==='anv'&&!p.F.keinPool?Math.max(0,p.max-p.frei):0});if(o.w){if(o.w.length===W.n)W.w=o.w;else if(o.w.length>W.n){W.w=o.w.slice(0,W.n)}else kaLog(B,'Würfelzahl weicht ab – '+kwTokN(V,a.id)+' würfelt '+W.n+' W20')}
 if(o.art!=='gel'&&o.art!=='anv'&&o.art!=='reakt'&&!o.folge){const u=L.u[a.id];u.a=1;u.aufg=1;const K=kaK();const E=a.FX||{};
  if(I.nah){if(!(K.schnell||[]).includes(a.ai)&&!E.schnell)u.rest=Math.floor((u.rest||0)/2)}else if(!(K.reiter||[]).includes(a.ai)&&!E.bewSchuss)u.rest=0;if(E.nachAngriffBew)u.rest=Math.max(u.rest||0,E.nachAngriffBew);if(E.weichen)u.rest=Math.max(u.rest||0,E.weichen)}
 kaLog(B,kwTokN(V,a.id)+' '+(I.nah?'greift im Nahkampf an':'schießt auf')+' '+kwTokN(V,z.id)+(I.sek!=='front'?' ('+(I.sek==='flanke'?'Flanke':'Rücken')+')':'')+': Zielwert '+p.zw+'+, '+W.n+' W20'+(pool?' ('+pool+' aus dem Pool)':'')+(p.extra?' +'+p.extra+' Sturm':''));
 if(L.wurf===W)kwWeiter(B);return W}
function kwStartBau(B,V,a,k,o){const L=B.lauf,W0=a.W0||a.W||{},F=fdF(B),ob=(F.ob||{})[k];if(!ob)return 'Kein Bauwerk';const p={max:W0.W20||1,frei:(kaK().keinFrei||[]).includes(a.ai)?0:W0.Frei??1,T:W0.T||10,Neg:0,cov:0,zw:Math.max(2,W0.T||10),kritMax:9,kritAb:20,aufr:0,F:{}};
 if(o.man){p.T+=+o.man.T||0;p.max+=+o.man.W20||0;p.zw=Math.max(2,p.T)}const pool=Math.max(0,Math.min(p.max-p.frei,Math.round(+o.pool||0)));const ps=L.pool[a.s];if(ps)ps.n=Math.max(0,ps.n-pool);
 const u=L.u[a.id];u.a=1;u.rest=0;const W=kwNeuW(B,{art:'atk',a:a.id,zf:k,nah:false,p,n:p.frei+pool,pool,st:'w',an:kwWer(B,a),waffe:o.waffe||0});if(o.w)W.w=o.w;
 kaLog(B,kwTokN(V,a.id)+' beschießt '+((fdT()[ob.t]||{}).n||'Bauwerk')+': '+W.n+' W20, Treffer ab '+p.zw);if(L.wurf===W)kwWeiter(B);return 'ok'}
function kwStartZaeh(B,V,zt,n,quelle,von){const z=(zt.W0||zt.W||{});const vort=!!kwMarkerFlags(V,zt).zaehVorteil;return kwNeuW(B,{art:'zpak',z:zt.id,a:von||null,n:n*(vort?2:1),zaeh:z.Zaeh||10,vort,quelle,st:'zpak',an:kwWer(B,zt)})}
/* ---------------- Aktionen (verbindlich in der App der SL) */
{const _t=kaTun;kaTun=function(B,a,wer){const L=B.lauf;if(!L||B.status!=='laeuft')return _t.apply(this,arguments);const V=kaV(B.id);const tok=a.t?V.tok.find(z=>z.id===a.t):null;const sl=wer==='SL';
 switch(a.typ){
 case 'mv':{if(L.wurf)return 'Erst den laufenden Würfelvorgang abschließen';const r=_t.apply(this,arguments);return r}
 case 'atk':{if(a.alt)return _t.apply(this,arguments);if(L.wurf)return 'Erst den laufenden Würfelvorgang abschließen';if(!tok||!kaLebt(V,tok))return 'Angreifer nicht auf dem Feld';if(!kaDarf(B,tok,wer))return 'Nicht deine Einheit';
  const reakt=a.art==='reakt';if(!sl&&!reakt&&!kaAktiv(B,tok))return 'Einheit ist nicht aktiviert';const u=L.u[tok.id];if(u.a&&!reakt&&!sl)return 'Hat in dieser Runde schon angegriffen';if((tok.FX||{}).keinAngriff&&!sl)return 'Nach dieser Fähigkeit kein Angriff';
  if(a.zf)return kwStartBau(B,V,tok,a.zf,a);
  const ziele=(a.ziele&&a.ziele.length?a.ziele:[{z:a.z,pool:a.pool,w:a.w}]);for(const zz of ziele){const z=V.tok.find(x=>x.id===zz.z);if(!z||!kaLebt(V,z)||z.s===tok.s)return 'Ungültiges Ziel';const I=kaAngriffInfo(V,tok,z);if(!I)return 'Ungültiges Ziel';
   if(I.ungueltig&&!sl&&!reakt&&!(I.ungueltig.startsWith('Fernkämpfer haben sich bewegt')&&(tok.FX||{}).bewSchuss))return I.ungueltig;if(!I.nah&&!sl){const S=kaSiehtSeite(V,tok.s);const zp=B.pos[z.id];if(!S.has(zp[0]+','+zp[1]))return 'Ziel für deine Seite nicht sichtbar'}}
  const ps=L.pool[tok.s],sum=ziele.reduce((s,x)=>s+(+x.pool||0),0);if(ps&&sum>ps.n&&!sl)return 'Nicht genug W20 im Pool ('+ps.n+')';
  ziele.forEach((zz,i)=>{const z=kaV(B.id).tok.find(x=>x.id===zz.z);kwStartAngriff(B,kaV(B.id),kaV(B.id).tok.find(x=>x.id===tok.id),z,{art:a.art||'atk',fak:a.fak,sel:a.sel,man:a.man,pool:zz.pool,w:zz.w,maxN:ziele.length>1?zz.n:null,freiN:zz.frei,folge:i>0})});return 'ok'}
 case 'w':{const W=L.wurf;if(!W||W.id!==+a.wid)return 'Kein offener Würfelvorgang';if(!sl&&W.an!==wer)return 'Nicht deine Entscheidung';if(a.st!==W.st)return 'Schritt passt nicht';const V2=kaV(B.id);
  const at=V2.tok.find(z=>z.id===W.a),zt=W.z&&V2.tok.find(z=>z.id===W.z);const num=x=>Math.max(1,Math.min(20,Math.round(+x)));
  if(W.st==='w'){if(W.poolWahl&&+a.pool>0){const ps=L.pool[at.s],add=Math.max(0,Math.min(+a.pool,W.poolWahl,ps?ps.n:0));if(ps)ps.n-=add;W.n+=add;W.pool=(W.pool||0)+add;W.poolWahl=0}if(!Array.isArray(a.v)||a.v.length!==W.n)return 'Anzahl Würfel passt nicht ('+W.n+')';W.w=a.v.map(num)}
  else if(W.st==='aufr'){if(a.v!=null){const ps=L.pool[at.s];if(!ps||ps.n<1)return 'Pool leer';ps.n--;const alt=W.w[W.i];W.w[W.i]=num(a.v);W.k[W.i]=kwKlasse(W,W.w[W.i]);if(W.k[W.i]==='a')W.k[W.i]='a';W.aufD[W.i]=1;kaLog(B,'Aufreibung: Würfel '+alt+' aus dem Pool neu geworfen → '+W.w[W.i])}else W.aufD[W.i]=0;
   /* Neuwurf gilt; ein erneutes ≤ Aufreibung löst den eigenen Zähigkeitswurf aus, aber keinen weiteren Neuwurf */}
  else if(W.st==='zz'||W.st==='zpak'){if(!Array.isArray(a.v)||a.v.length!==W.n)return 'Anzahl Würfel passt nicht ('+W.n+')';W.zz=a.v.map(num);kaLog(B,'Zähigkeit '+kwTokN(V2,W.z)+': '+W.zz.join(' '))}
  else if(W.st==='zzneu'||W.st==='zpakneu'){if(a.v!=null){const ps=L.pool[zt.s];if(!ps||ps.n<1)return 'Pool leer';ps.n--;const v=num(a.v);const ok=v>=(W.st==='zzneu'?W.p.zaehZ:W.zaeh);W.zzD[W.i]=ok?2:1;kaLog(B,'Zähigkeit aus dem Pool wiederholt: '+v+(ok?' – gehalten':' – Verlust'))}else W.zzD[W.i]=1}
  else if(W.st==='za'){if(!Array.isArray(a.v)||a.v.length!==W.n)return 'Anzahl Würfel passt nicht';W.za=a.v.map(num);kaLog(B,'Aufreibung – Zähigkeit '+kwTokN(V2,W.a)+': '+W.za.join(' '))}
  else if(W.st==='zaneu'){if(a.v!=null){const ps=L.pool[at.s];if(!ps||ps.n<1)return 'Pool leer';ps.n--;const v=num(a.v),ok=v>=W.p.zaehA;W.zaD[W.i]=ok?2:1;kaLog(B,'Aufreibung – Zähigkeit wiederholt: '+v+(ok?' – gehalten':' – Verlust'))}else W.zaD[W.i]=1}
  else if(W.st==='kont'){W.kw=num(a.v)}
  else if(W.st==='bauw'){const crew=V2.tok.find(t=>t.id===W.crew);if(a.p){const occ=kaBelegt(V2).get(a.p[0]+','+a.p[1]);if(occ||fdDist(a.p,B.pos[crew.id])!==1)return 'Feld nicht frei oder nicht angrenzend';B.pos[crew.id]=a.p.slice();W.bauw='weichen';kaLog(B,auTokName(crew)+' weicht aus dem Gebäude')}
   else{const wd=((kaK().waffe||[])[W.waffe||0]||[0,1])[1];W.bauw='verlust';kwVerlust(B,V2,crew.id,wd);kaLog(B,auTokName(crew)+' bleibt und erleidet '+wd+' Verluste (Waffenschaden)')}}
  kwWeiter(B);return 'ok'}
 case 'dreh':{if(!tok)return 'Keine Einheit';if(!kaDarf(B,tok,wer))return 'Nicht deine Einheit';const u=L.u[tok.id];if(!sl){if(!kaAktiv(B,tok))return 'Drehen nur in der eigenen Aktivierung';if(u.gb)return 'Gebundene Einheiten dürfen sich nicht drehen'}
  u.dir=((((u.dir||0)+(+a.d||0))%6)+6)%6;if(a.abs!=null)u.dir=+a.abs;return 'ok'}
 case 'anv':{if(L.wurf)return 'Erst den laufenden Würfelvorgang abschließen';if(!tok||!kaDarf(B,tok,wer))return 'Nicht deine Einheit';if(!sl&&!kaAktiv(B,tok))return 'Einheit ist nicht aktiviert';const u=L.u[tok.id];if(u.a&&!sl)return 'Hat in dieser Runde schon angegriffen';
  const z=V.tok.find(x=>x.id===a.z);if(!z||z.s===tok.s)return 'Ungültiges Ziel';u.a=1;u.anv={z:z.id,r:L.r};kaLog(B,auTokName(tok)+' visiert '+auTokName(z)+' an');return 'ok'}
 case 'fae':{if(!tok)return 'Keine Einheit';if(!kaDarf(B,tok,wer))return 'Nicht deine Einheit';const f=kaFaehListe(V,tok).find(x=>x.key===a.k);if(!f||!f.a)return 'Keine aktive Fähigkeit';if(!kaFaehFrei(V,f))return 'Schon eingesetzt';
  const P=kwParse(f.x),react=P.react;if(!sl&&!react&&!kaAktiv(B,tok))return 'Nur in der Aktivierung (außer Reaktionen)';if(P.ziel&&P.ziel.art==='feind'&&!a.z&&!a.felder&&!P.flaeche&&!a.zOk)return 'Ziel wählen';
  const r=_t.call(this,B,Object.assign({},a,{typ:'fae'}),'SL');if(r!=='ok')return r;kwFaeWirkung(B,kaV(B.id),tok,f,P,a);return 'ok'}
 case 'zpak':{if(!sl&&!a.quelleOk)return 'Nur Spielleitung';for(const id of a.ziele||[]){const z=V.tok.find(x=>x.id===id);if(z&&kaLebt(V,z))kwStartZaeh(B,V,z,+a.n||1,a.quelle||'Zähigkeitswürfe',a.von)}if(L.wurf&&L.wurf.st==='zpak')kwWeiter(B);return 'ok'}
 case 'hres':{const h=(B.held||[]).find(x=>x.id===a.h);if(!h)return 'Held unbekannt';if(!sl&&h.b!==wer)return 'Nicht dein Held';const R=kwHeldRes(B,h);const e=R[a.k];if(!e)return 'Ressource unbekannt';e[0]=Math.max(0,Math.min(e[1]+99,e[0]+(+a.n||0)));if(a.max!=null)e[1]=Math.max(0,+a.max);return 'ok'}
 case 'hakt':return kwHeldAktion(B,V,a,wer);
 case 'wundo':{if(!sl)return 'Nur Spielleitung';const w=L.wlast;if(!w)return 'Nichts rückgängig zu machen';const S=JSON.parse(w.snap);for(const [i,x] of Object.entries(S.u)){if(x)L.u[i]=x;else delete L.u[i]}for(const [i,p] of Object.entries(S.pos)){if(p)B.pos[i]=p;else delete B.pos[i]}L.pool=S.pool;
  L.wlast=null;kaLog(B,'SL: Würfelvorgang zurückgenommen ('+w.txt.slice(0,80)+'…)');return 'ok'}
 case 'wabbr':{if(!sl)return 'Nur Spielleitung';if(!L.wurf)return 'Kein Vorgang';const S=JSON.parse(L.wurf.snap);for(const [i,x] of Object.entries(S.u)){if(x)L.u[i]=x;else delete L.u[i]}L.pool=S.pool;kaLog(B,'SL: Würfelvorgang abgebrochen');L.wurf=(L.wq||[]).shift()||null;if(L.wurf)kwWeiter(B);return 'ok'}
 case 'fxneu':{if(!sl)return 'Nur Spielleitung';if(!tok)return 'Keine Einheit';kwMarker(B,tok.id,{q:a.q||'SL-Marker',cl:[{e:[{st:a.st,n:+a.n,rol:a.st==='gT'?'s':'s'}],f:a.f?[a.f]:[],bed:[]}],bis:kwDauer(L,a.d==null?'r':isNaN(+a.d)?a.d:+a.d),zMark:a.st==='gT'?1:0});return 'ok'}
 case 'fxweg':{if(!sl)return 'Nur Spielleitung';if(!tok)return 'Keine Einheit';const u=L.u[tok.id];u.fx=(u.fx||[]).filter(f=>f.id!==a.fx);return 'ok'}
 case 'baugw':{if(!sl)return 'Nur Spielleitung';const o=(fdF(B).ob||{})[a.k];if(!o)return 'Kein Bauwerk';if(a.gw!=null)o.gw=Math.max(0,+a.gw);if(a.sd!=null)o.sd=Math.max(0,+a.sd);return 'ok'}
 case 'next':{if(L.wurf)return 'Erst den laufenden Würfelvorgang abschließen';return _t.apply(this,arguments)}
 }
 return _t.apply(this,arguments)}}
/* Aktivierung: Marker „bis zum nächsten eigenen Zug“ enden, Anvisieren verfällt; Rundenstart: Blickrichtung zum nächsten Gegner */
{const _t=kaTun;kaTun=function(B,a,wer){const r=_t.apply(this,arguments);try{const L=B.lauf;if(r==='ok'&&L&&a.typ==='typ'&&L.ak&&L.ak.typ!=null){L.akN=(L.akN||0)+1;for(const t of B.tok||[]){if(t.s!==L.ak.s||t.ai!==L.ak.typ)continue;const u=L.u[t.id];if(!u)continue;u.fx=(u.fx||[]).filter(f=>f.bis!=='z');if(u.anv&&u.anv.r<L.r)u.anv=null}}}catch(e){}return r}}
{const _s=kaStart;kaStart=function(B){_s.apply(this,arguments);const V=kaV(B.id),L=B.lauf;for(const t of V.tok){const p=V.pos[t.id];if(!p)continue;let best=null,bd=1e9;for(const z of V.tok)if(z.s!==t.s&&V.pos[z.id]){const d=fdDist(p,V.pos[z.id]);if(d<bd){bd=d;best=z}}
 const u=L.u[t.id]=L.u[t.id]||{v:0,bd:[],fx:[]};u.dir=best?kwRichtung(p,V.pos[best.id]):0}for(const h of B.held||[])kwHeldRes(B,h);kaLog(B,'Blickrichtung: alle Einheiten zum nächsten Gegner')}}
/* Initiative: „zählt als ein Truppentyp mehr“ aus Wirkungen */
{const _i=kaIni;kaIni=function(B,V){const L=B.lauf,mod=Object.assign({},L.iniMod||{});const z={};for(const t of V.tok){if(!kaLebt(V,t)||!(t.FX||{}).ini)continue;z[t.s]=1}for(const s of Object.keys(z))L.iniMod[s]=(+L.iniMod[s]||0)+1;_i.apply(this,arguments);L.iniMod=mod}}
/* Fähigkeitswirkung anwenden */
function kwFaeWirkung(B,V,tok,f,P,a){const L=B.lauf;const ziele=[];
 if(P.ziel&&P.ziel.art==='eigene'){for(const t of V.tok)if(t.s===tok.s&&kaLebt(V,t)&&fdDist(V.pos[t.id],V.pos[tok.id])<=P.ziel.r)ziele.push(t.id)}else if(P.ziel&&P.ziel.art==='eigen1'&&a.z)ziele.push(a.z);
 const d0=P.cl.find(c=>c.d!=null);const dauer=d0?d0.d:'r';
 const self=[],zm=[];for(const c of P.cl){const s={t:c.t,e:c.e.filter(e=>e.rol==='s'),f:c.f,bed:c.bed.filter(b=>!['manuell'].includes(b))},z={t:c.t,e:c.e.filter(e=>e.rol==='z').map(e=>Object.assign({},e,{rol:'s'})),f:[],bed:[]};
  if(s.e.length||s.f.length)self.push(s);if(z.e.length)zm.push(z)}
 if(self.length){const auf=ziele.length&&P.ziel.art!=='feind'?ziele:[tok.id];for(const id of auf)kwMarker(B,id,{q:f.n,cl:self,bis:kwDauer(L,dauer==null?'r':dauer)})}
 if(zm.length&&a.z){kwMarker(B,a.z,{q:f.n+' ('+auTokName(tok)+')',cl:zm,bis:kwDauer(L,dauer==null?'r':dauer),zMark:1})}
 if(P.heal){const id=P.ziel&&P.ziel.art==='eigen1'&&a.z?a.z:tok.id;const t=V.tok.find(x=>x.id===id);kaVerlust(B,V,id,-P.heal);kaLog(B,(t?auTokName(t):'Einheit')+' stellt '+P.heal+' Verlust wieder her')}
 if(P.zw){const n=P.zw==='W20/2'?Math.max(1,Math.floor(((tok.W0||tok.W).W20||1)/2)):P.zw;let Z=[];if(a.felder){const S=new Set(a.felder.map(p=>p.join(',')));Z=V.tok.filter(t=>kaLebt(V,t)&&S.has((V.pos[t.id]||[]).join(',')))}else if(a.z)Z=[V.tok.find(t=>t.id===a.z)].filter(Boolean);
  for(const z of Z)kwStartZaeh(B,V,z,n,f.n,tok.id);if(L.wurf&&L.wurf.st==='zpak')kwWeiter(B)}
 if((P.cl||[]).some(c=>c.f.some(x=>x.startsWith('aufdecken')))){const n=+((P.cl.flatMap(c=>c.f).find(x=>x.startsWith('aufdecken:'))||'aufdecken:6').split(':')[1]);for(const t of V.tok)if(t.s!==tok.s&&fdDist(V.pos[t.id]||[99,99],V.pos[tok.id])<=n){const u=L.u[t.id];if(u)u.aufg=1}kaLog(B,'Verdeckte Einheiten in '+n+' Feldern aufgedeckt')}
 if(P.rest)kaLog(B,'Von Hand umsetzen: '+P.rest)}
/* ---------------- Helden: Ressourcen, Heldenaktion, Klassenaktionen, Zauber */
function kwHeldRes(B,h){const L=B.lauf;L.hres=L.hres||{};if(L.hres[h.id])return L.hres[h.id];const K=kwK(),R={};const st=Math.max(1,Math.min(20,+h.st||1));
 for(const r of (K.heldRes||{})[h.kl]||[]){if(r.z){const S=K.slots||{};if(r.z==='pakt'){const n=(S.pakt||[])[st-1]||0,g=(S.paktGrad||[])[st-1]||1;R['Paktmagie (Grad '+g+')']=[n,n]}else{const t=(S[r.z]||[])[st-1]||[];t.forEach((n,i)=>{R['Zauberplätze Grad '+(i+1)]=[n,n]})}}else{const n=(r.t||[])[st-1]||0;R[r.n]=[n,n]}}
 R['Sammeln']=[1,1];L.hres[h.id]=R;return R}
function kwKlassenAkt(h){const K=(kwK().klassen||[]).find(k=>k.n===h.kl);if(!K)return [];const out=[];K.x.split(' · ').forEach((teil,i)=>{const m=/^([^(:]+?)\s*(?:\(([^)]*)\))?:\s*(.+)$/.exec(teil);if(!m)return;const sp=m[2]||'';if(/passiv/.test(sp)&&!/1×/.test(sp))return;
  if(/Zauber nach Zauber-Umrechnung/.test(teil)&&!m[3].replace(/Zauber nach Zauber-Umrechnung\.?/,'').trim())return;const ab=/ab (\d+)/.exec(sp);if(ab&&+ab[1]>h.st)return;out.push({i,n:m[1].trim(),sp,x:m[3]})});return out}
function kwResFuer(R,akt){const keys=Object.keys(R);const n=akt.n.split(/[\/ ]/)[0];let k=keys.find(x=>x.includes(n)||n.includes(x));if(!k&&/Punkt/.test(akt.sp))k=keys.find(x=>/punkte/i.test(x));if(!k&&/Würfel/.test(akt.sp))k=keys.find(x=>/Inspiration|Kampfüberlegenheit/.test(x));if(!k&&/Pool/.test(akt.sp))k=keys.find(x=>/Handauflegen/.test(x));return k}
function kwHeldAktion(B,V,a,wer){const L=B.lauf,sl=wer==='SL';const h=(B.held||[]).find(x=>x.id===a.h);if(!h)return 'Held unbekannt';if(!sl&&h.b!==wer)return 'Nicht dein Held';const t=V.tok.find(x=>x.id===h.an);if(!t||!kaLebt(V,t))return 'Heldeneinheit nicht auf dem Feld';
 const R=kwHeldRes(B,h),S=kwS(h.st);L.ha=L.ha||{};L.ztr=L.ztr||{};L.zgr=L.zgr||{};const akt=kaAktiv(B,t);
 const heldAkt=()=>{if(sl)return null;if(!akt)return 'Heldenaktion nur in der Aktivierung der Heldeneinheit';if(L.ha[h.id]===L.akN)return 'Heldenaktion in dieser Aktivierung schon genutzt';return null};
 const verbr=()=>{L.ha[h.id]=L.akN};
 switch(a.art){
 case 'anf':{const e=heldAkt();if(e)return e;verbr();kwMarker(B,t.id,{q:'Held '+h.n+': Anführen',cl:[{e:[{st:'W20',n:(kwK().heldAkt||{}).anfuehren||2,rol:'s'}],f:[],bed:[]}],bis:L.r});kaLog(B,'Held '+h.n+' führt an: +2 W20 Max in dieser Runde');return 'ok'}
 case 'samm':{const e=heldAkt();if(e)return e;if(!R.Sammeln||R.Sammeln[0]<1)return 'Sammeln schon genutzt (1× je Schlacht)';R.Sammeln[0]--;verbr();kaVerlust(B,V,t.id,-1);kaLog(B,'Held '+h.n+' sammelt: 1 Verlust wiederhergestellt');return 'ok'}
 case 'kl':{const A=kwKlassenAkt(h).find(x=>x.i===+a.i);if(!A)return 'Klassenaktion unbekannt';const proR=/ohne Ressource/.test(A.sp);if(!proR){const e=heldAkt();if(e)return e}
  if(proR){L.kr=L.kr||{};const k=h.id+'|'+A.i;if(L.kr[k]===L.r&&!sl)return 'In dieser Runde schon genutzt';L.kr[k]=L.r}
  const rk=!proR&&/Nutzung|Punkt|Würfel|Pool/.test(A.sp)?kwResFuer(R,A):null;const kost=/Pool/.test(A.sp)?10:1;if(rk){if(R[rk][0]<kost&&!sl)return 'Keine '+rk+' mehr';R[rk][0]=Math.max(0,R[rk][0]-kost)}
  if(!proR)verbr();const P=kwParse(A.x,S);const dm=/hält (\d+) Runden|(\d+) Runden/.exec(A.sp+' '+A.x);const dauer=dm?+(dm[1]||dm[2]):(P.cl.find(c=>c.d!=null)||{}).d||'r';
  const self=P.cl.map(c=>({t:c.t,e:c.e.filter(e=>e.rol==='s'),f:c.f,bed:c.bed.filter(b=>b!=='manuell')})).filter(c=>c.e.length||c.f.length);const ziel=a.z?V.tok.find(x=>x.id===a.z):null;
  if(self.length){const auf=ziel&&ziel.s===t.s?ziel.id:t.id;kwMarker(B,auf,{q:'Held '+h.n+': '+A.n,cl:self,bis:kwDauer(L,dauer)})}
  if(P.heal||/stellt 1 Verlust wieder her|Verluste wiederherstellen|1 Verlust wiederherstellen/.test(A.x)){const n=P.heal||(/⌈S ÷ 2⌉ Verluste/.test(A.x)?Math.ceil(S/2):1);kaVerlust(B,V,(ziel&&ziel.s===t.s?ziel:t).id,-n)}
  if(P.zw&&ziel&&ziel.s!==t.s){kwStartZaeh(B,V,ziel,P.zw==='W20/2'?1:P.zw,'Held '+h.n+': '+A.n,t.id);if(L.wurf&&L.wurf.st==='zpak')kwWeiter(B)}
  kaLog(B,'Held '+h.n+': '+A.n+(rk?' ('+rk+' −'+kost+', übrig '+R[rk][0]+')':'')+' – '+A.x+(P.rest?' · von Hand: '+P.rest:''));return 'ok'}
 case 'zaub':{const G=Math.max(1,Math.min(9,+a.g||1));const kat=a.kat||'';if(L.zgr[h.id]===L.r&&!sl)return 'Höchstens 1 Zauber ab Grad 1 je Runde';const e=heldAkt();if(e)return e;
  const rk=a.slot||Object.keys(R).find(k=>k==='Zauberplätze Grad '+G)||Object.keys(R).find(k=>/^Paktmagie/.test(k));if(rk){if(R[rk][0]<1&&!sl)return 'Kein Zauberplatz '+rk+' frei';R[rk][0]=Math.max(0,R[rk][0]-1)}
  verbr();L.zgr[h.id]=L.r;const z=a.z?V.tok.find(x=>x.id===a.z):null;const nm=(a.n?a.n+' · ':'')+kat+' Grad '+G;const konz=Math.max(1,Math.min(3,+a.konz||1));
  if(/Einzelziel/.test(kat)&&z){kwStartZaeh(B,V,z,Math.ceil(G/2),'Zauber '+nm,t.id)}
  else if(/Fläche/.test(kat)){const S=new Set((a.felder||[]).map(p=>p.join(',')));for(const u of V.tok)if(kaLebt(V,u)&&S.has((V.pos[u.id]||[]).join(',')))kwStartZaeh(B,V,u,Math.ceil(G/3),'Zauber '+nm,t.id)}
  else if(/Kontrolle/.test(kat)&&z){const wk={bew0:['Bewegung 0',[{e:[{st:'Bew0',n:0,rol:'s'}],f:[],bed:[]}]],akt:['keine Aktivierung',[{e:[],f:['keineAktivierung'],bed:[]}]],aufr:['Aufreibung +2',[{e:[{st:'Aufr',n:2,rol:'s'}],f:[],bed:[]}]],geb:['gebunden',[{e:[{st:'Bew0',n:0,rol:'s'}],f:['gebunden'],bed:[]}]]}[a.wirk||'bew0'];
   kwNeuW(B,{art:'kont',z:z.id,a:t.id,st:'kont',schw:5+G,wirk:wk[0],cl:wk[1],dauer:konz,quelle:'Zauber '+nm,an:kwWer(B,z)})}
  else if(/Schutz/.test(kat)&&z){const x=G>=5?2:1;const st={neg:['Neg',x],w20:['W20',x],zaeh:['Zaeh',-x]}[a.wahl||'neg'];kwMarker(B,z.id,{q:'Zauber '+nm,cl:[{e:[{st:st[0],n:st[1],rol:'s'}],f:[],bed:[]}],bis:L.r+konz-1})}
  else if(/Heilung/.test(kat)){if(a.felder){const S=new Set(a.felder.map(p=>p.join(',')));for(const u of V.tok)if(u.s===t.s&&kaLebt(V,u)&&S.has((V.pos[u.id]||[]).join(',')))kaVerlust(B,V,u.id,-1)}else if(z)kaVerlust(B,V,z.id,-Math.ceil(G/3))}
  kaLog(B,'Held '+h.n+' wirkt '+nm+(z?' auf '+auTokName(z):'')+(rk?' ('+rk+')':'')+(/Beschwörung|Bewegung|Gelände|Aufklärung/.test(kat)?' – Wirkung setzt die SL':''));if(L.wurf&&!L.wurf.an)kwWeiter(B);else if(L.wurf)kwWeiter(B);return 'ok'}
 case 'ztr':{if(L.ztr[h.id]===L.r&&!sl)return 'Höchstens 1 Zaubertrick je Runde';L.ztr[h.id]=L.r;const z=a.z?V.tok.find(x=>x.id===a.z):null;
  if(z&&z.s!==t.s){L.ztrS=L.ztrS||{};if(h.st<11&&L.ztrS[h.id]===L.r-1&&!sl)return 'Schadens-Zaubertrick nur jede zweite Runde (ab Stufe 11 jede Runde)';L.ztrS[h.id]=L.r;kwStartZaeh(B,V,z,1,'Zaubertrick '+(a.n||''),t.id);if(L.wurf&&L.wurf.st==='zpak')kwWeiter(B)}
  kaLog(B,'Held '+h.n+': Zaubertrick '+(a.n||'')+(z?' auf '+auTokName(z):' (+1 auf einen W20 der eigenen Einheit)'));return 'ok'}
 }return 'Unbekannte Heldenaktion'}
/* Rundenende: Marker mit Rundendauer laufen aus (Grundfunktion), Hinweis bei Konzentration */
/* ---------------- Veröffentlichung: Würfelvorgang und Marker für die Spielerseite */
{const _p=lvPubB;lvPubB=function(B){const o=_p.apply(this,arguments);if(B.status!=='laeuft'||!B.lauf||!o.ka)return o;const L=B.lauf,V=kaV(B.id),sp=auSpSeite(B);const eigene=new Set((o.au.tok||[]).map(t=>t.id));
 const W=L.wurf;if(W){const sicht=new Set(o.ka.feind.map(f=>f.id));const zeig=id=>!id||eigene.has(id)||sicht.has(id);if(zeig(W.a)||zeig(W.z)){o.ka.wurf={id:W.id,art:W.art,a:W.a,z:W.z,zf:W.zf,st:W.st,an:W.an,n:W.n,i:W.i,w:W.w,k:W.k,zz:W.zz,zzE:W.zzE,za:W.za,zaE:W.zaE,zw:W.p?W.p.zw:null,kritAb:W.p?W.p.kritAb:null,
  aufr:W.p&&eigene.has(W.a)?W.p.aufr:null,zaehZ:W.p&&eigene.has(W.z)?W.p.zaehZ:W.zaeh&&eigene.has(W.z)?W.zaeh:null,zaehA:W.p&&eigene.has(W.a)?W.p.zaehA:null,quelle:W.quelle,schw:W.schw,crew:W.crew,poolWahl:W.poolWahl,aN:W.a?kwTokN(V,W.a):'',zN:W.z?kwTokN(V,W.z):W.zf?'Gebäude':''}}}
 o.ka.whist=(L.whist||[]).slice(-12);for(const id of Object.keys(o.ka.u)){const x=L.u[id]||{};const u=o.ka.u[id]=Object.assign({},o.ka.u[id]);if(eigene.has(id))u.fx=(x.fx||[]).map(f=>({id:f.id,q:f.q,bis:f.bis,cl:f.cl}));else delete u.fx;u.dir=x.dir}
 for(const f of o.ka.feind)f.dir=(L.u[f.id]||{}).dir;o.ka.hres={};for(const h of B.held||[])if(o.au.held.some(x=>x.id===h.id))o.ka.hres[h.id]=kwHeldRes(B,h);o.ka.ha=L.ha;o.ka.akN=L.akN;
 for(const t of o.au.tok){const T=V.tok.find(z=>z.id===t.id);if(T){t.W=T.W;t.W0=T.W0;t.FX=T.FX}}return o}}

/* Rundenende: Marker mit Sonderdauer (Schlacht, nächster Zug, nächster Angriff) bleiben erhalten */
{const _r=kaRundeEnde;kaRundeEnde=function(B,V){const keep={};for(const [id,u] of Object.entries(B.lauf.u||{}))keep[id]=(u.fx||[]).filter(f=>typeof f.bis==='string');_r.apply(this,arguments);
 for(const [id,k] of Object.entries(keep)){const u=B.lauf.u[id];if(u)u.fx=(u.fx||[]).filter(f=>typeof f.bis!=='string').concat(k)}}}
/* Fähigkeitenliste in der SL-App zwischenspeichern (ändert sich in der Schlacht nicht) */
{const _f=kaFaehListe;kaFaehListe=function(V,tok){if(!V.sl)return _f.apply(this,arguments);const k=tok.id+'|'+((sbD().h||{})[tok.key]||{}).t;const c=V1123.cache.get(k);if(c)return c;const r=_f.apply(this,arguments);V1123.cache.set(k,r);return r}}
/* ================================================================ Oberfläche */
function kwIch(){return sbSl()?'SL':v1095Ich()}
function kwMeinZug(W){return !!W&&!!W.an&&(sbSl()||W.an===v1095Ich())}
function kwSenden(bid,a){kaAusfuehren(bid,a)}
/* Würfelfeld für den laufenden Vorgang */
function kwWurfHtml(V){const L=V.L||{},W=L.wurf;let h='';if(!W){const wl=L.wlast;if(V.sl&&wl)h+='<div class="fd-row kw-klein"><button data-kw="wundo">Letzten Würfelvorgang zurücknehmen</button></div>';return h}
 const mein=kwMeinZug(W),wer=W.an?(W.an==='SL'?'Spielleitung':sbSpName(W.an)):'';const kl=W.k||[];
 const wuerfel=(v,k)=>(v||[]).map((x,i)=>'<span class="kw-d kw-'+(k?k[i]:'')+'">'+x+'</span>').join('');
 h+='<div class="kw-wurf"><b>'+esc(W.art==='zpak'?'Zähigkeitswürfe':W.art==='kont'?'Kontrollwurf':W.art==='gel'?'Gelegenheitsangriff':W.art==='anv'?'Anvisieren':W.art==='reakt'?'Reaktion':'Angriff')+'</b> '+esc(W.aN||kwTokN(V,W.a)||'')+(W.z||W.zf?' → '+esc(W.zN||(W.zf?'Gebäude':kwTokN(V,W.z))):'')
  +(W.quelle?'<div class="fd-n">'+esc(W.quelle)+'</div>':'')+((W.zw||(W.p||{}).zw)?'<div>Zielwert <b class="zw">'+((W.p||{}).zw||W.zw)+'+</b> · Krit ab '+((W.p||{}).kritAb||W.kritAb)+'</div>':'')
  +(W.w?'<div class="kw-ds">'+wuerfel(W.w,kl)+'</div>':'')+(W.zz?'<div class="kw-ds">Zähigkeit: '+wuerfel(W.zz,(W.zzE||[]).map(x=>x?'t':'f'))+'</div>':'')+(W.za?'<div class="kw-ds">Aufreibung: '+wuerfel(W.za,(W.zaE||[]).map(x=>x?'t':'f'))+'</div>':'');
 const st=W.st,an='<div class="fd-n">Wartet auf '+esc(wer)+' …</div>';
 const roll=(n,txt)=>mein?'<div class="fd-row"><button data-kw="roll" data-n="'+n+'">'+esc(txt)+' ('+n+' W20)</button> <input data-kw-t placeholder="Tischwerte, z. B. 14 7 20" style="width:150px"> <button data-kw="tisch" data-n="'+n+'">Übernehmen</button></div>':an;
 const neu=(txt)=>mein?'<div class="kw-frage">'+txt+'<div class="fd-row"><button data-kw="neuja">Ja – System würfelt</button> <input data-kw-t placeholder="Tischwert" style="width:70px"> <button data-kw="neutisch">Ja – Tischwert</button> <button data-kw="neunein">Nein</button></div></div>':an;
 if(st==='w')h+=(mein&&W.poolWahl?'<div class="fd-row kw-klein">Zusätzlich aus dem Pool <input type="number" min="0" max="'+W.poolWahl+'" value="0" data-kw-pw style="width:48px"> (höchstens '+W.poolWahl+')</div>':'')+roll(W.n,'Angriffswürfe');
 else if(st==='aufr'){const i=W.i;h+=neu('Würfel '+(i+1)+' zeigt '+W.w[i]+' (≤ Aufreibung'+(W.aufr?' '+W.aufr:'')+'). 1 W20 aus dem Pool neu würfeln?')}
 else if(st==='zz'||st==='zpak')h+=(W.zaehZ||W.zaeh&&V.sl?'<div class="fd-n">Zähigkeit '+(W.zaehZ||W.zaeh||(W.p||{}).zaehZ)+'+</div>':'')+roll(W.n,'Zähigkeitswürfe');
 else if(st==='zzneu'||st==='zpakneu'){const i=W.i;h+=neu('Zähigkeitswurf '+(i+1)+' ('+(W.zz||[])[i]+') misslungen. Mit 1 W20 aus dem Pool wiederholen?')}
 else if(st==='za')h+=roll(W.n,'Zähigkeit gegen eigene Aufreibung');
 else if(st==='zaneu'){const i=W.i;h+=neu('Aufreibungs-Zähigkeit '+(i+1)+' ('+(W.za||[])[i]+') misslungen. Mit 1 W20 aus dem Pool wiederholen?')}
 else if(st==='kont')h+='<div class="fd-n">Wirkt bei einem Wurf unter '+W.schw+'.</div>'+roll(1,'Kontrollwurf');
 else if(st==='bauw')h+=mein?'<div class="kw-frage">Gebäude getroffen: Besatzung weicht 1 Feld (angrenzendes freies Feld antippen) oder bleibt und erleidet den Waffenschaden.<div class="fd-row"><button data-kw="bauweich">Feld wählen …</button> <button data-kw="bauverl">Bleiben</button></div></div>':an;
 if(V.sl)h+='<div class="fd-row kw-klein"><button data-kw="wabbr">Vorgang abbrechen</button></div>';return h+'</div>'}
/* Angriffsfenster mit Wirkungsliste */
function kaAtkHtml(V,t,z){const E=fdE();if(String(E.atk||'').startsWith('F:'))return kwBauHtml(V,t,E.atk.slice(2));if(!z)return '<div class="ka-atk">Ziel auf der Karte antippen (gegnerische Einheit'+(t.ai===14||(t.FX||{}).belagTreffer?' oder Bauwerk':'')+').</div>';
 const I0=kaAngriffInfo(V,t,z),I=kwAngriff(V,t,z,{fak:E.fak});if(!I)return '';const sl=V.sl;const M=I.M.filter(m=>sl||m.seite!=='z');
 if(!E.sel||E.selFor!==t.id+'>'+z.id){E.sel=new Set(I.M.filter(m=>m.ok===true||m.auto&&m.ok!==false).map(m=>m.id));E.selFor=t.id+'>'+z.id;E.man=E.man||{}}
 const p=kwRechne(I,E.sel,E.man);const pool=(V.L.pool||{})[t.s]||{};const pmax=p.F.keinPool||E.fak&&E.art==='gel'?0:Math.max(0,p.max-p.frei);
 const zw=sl?p.zw:(p.T+(z.zn??(z.W||{}).Neg??0)+p.cov);
 let h='<div class="ka-atk"><b>'+(I.nah?'Nahkampf':'Fernkampf')+'</b> auf '+esc(auTokName(z))+' · Entfernung '+I.d+(I.sek!=='front'?' · '+(I.sek==='flanke'?'Flanke':'Rücken'):'')+(E.art==='reakt'?' · Reaktion':'')
  +(I0&&I0.ungueltig?'<div class="aus">'+esc(I0.ungueltig)+'</div>':'')
  +'<div>Zielwert <b class="zw">'+zw+'+</b>'+(sl?'':' <small>(vorläufig)</small>')+' · W20 frei '+p.frei+' · W20 Max '+p.max+' · Krit ab '+p.kritAb+' · Krit Max '+p.kritMax+(I.nah?' · Aufreibung '+p.aufr+'−':'')+(p.extra?' · +'+p.extra+' W20 Sturm':'')+'</div>';
 if(M.length)h+='<div class="kw-mods">'+M.map(m=>'<label class="'+(m.ok===null?'kw-man':'')+'"><input type="checkbox" data-kwm="'+m.id+'"'+(E.sel.has(m.id)?' checked':'')+'> '+(m.seite==='z'?'<i>Ziel</i> ':m.seite==='post'?'<i>danach</i> ':'')+esc(m.q)+': '+esc(kwStatTxt(m))+(m.ok===null?' <small>(Bedingung prüfen)</small>':'')+'</label>').join('')+'</div>';
 h+='<div class="fd-row kw-klein">Von Hand: Treffer <input type="number" data-kwman="T" value="'+(E.man.T||0)+'" style="width:44px"> W20 Max <input type="number" data-kwman="W20" value="'+(E.man.W20||0)+'" style="width:44px">'+(sl?' Neg. <input type="number" data-kwman="Neg" value="'+(E.man.Neg||0)+'" style="width:44px">':'')+' Krit ab <input type="number" data-kwman="KritAb" value="'+(E.man.KritAb||'')+'" style="width:44px"></div>';
 const mz=kaFaehListe(V,t).some(f=>kwParse(f.x||'').cl.some(c=>c.f.some(x=>x.startsWith('mehrziel')))||(kwParse(f.x||'').flaeche||{}).ang);
 if(mz||(E.ziele||[]).length>1)h+='<div class="fd-row kw-klein"><label><input type="checkbox" data-kwx="mehr"'+(E.mehr?' checked':'')+'> Mehrere Ziele (W20 verteilen)</label>'+(E.mehr?' · weitere Ziele antippen: '+(E.ziele||[]).map(id=>esc(auTokName(V.tok.find(x=>x.id===id)||{n:'?'}))+' <input type="number" min="0" data-kwzn="'+id+'" value="'+((E.zn||{})[id]||0)+'" style="width:40px">').join(' · '):'')+'</div>';
 h+='<div class="fd-row">Pool-W20 <input type="number" min="0" max="'+pmax+'" value="'+Math.min(E.pool||0,pmax)+'" data-kwpool style="width:52px"> <small>(höchstens '+pmax+', Pool '+(pool.n??'?')+')</small></div>'
  +'<div class="fd-row"><button data-kw="atkroll" class="kw-haupt">Angreifen – System würfelt</button> <input data-kw-t placeholder="Tischwerte" style="width:120px"> <button data-kw="atktisch">Mit Tischwerten</button> <button data-ka="atkab">Abbrechen</button></div>'
  +(sl?'<div class="fd-row kw-klein"><button data-kw="altatk">Nur Ergebnis eintragen (wie V11.22) …</button></div>':'')+(E.alt?kwAltHtml(V,t,z,I0,pool):'')+'</div>';return h}
function kwAltHtml(V,t,z,I,p){return '<div class="kw-alt">Pool-W20 <input type="number" min="0" value="0" data-kaa="pool" style="width:48px"> Krits zurück <input type="number" min="0" value="0" data-kaa="krit" style="width:44px"> Wiederh. eigen <input type="number" min="0" value="0" data-kaa="rp" style="width:44px"> Ziel <input type="number" min="0" value="0" data-kaa="rz" style="width:44px"><br>Verluste Ziel <input type="number" min="0" value="0" data-kaa="vz" style="width:48px"> eigene <input type="number" min="0" value="0" data-kaa="ve" style="width:48px"> <button data-kw="altsend">Eintragen</button></div>'}
function kwStatTxt(m){const n=m.n,s=(n>0?'+':'')+n;return ({W20:'W20 Max '+s,gW20:'W20 Max '+s,Frei:'W20 frei '+s,T:'Trefferwert '+s,gT:'Trefferwert '+s,Neg:'Negierung '+s,zNeg:n==='halb'?'Negierung halb':'gegn. Negierung '+s,KritAb:'Krit bei '+n+'–20',Krit:'Krit Max '+s,KritCap:'Krits höchstens Krit Max −1',Aufr:'Aufreibung '+s,ZaehA:'Zähigkeit '+s+' gg. Aufreibung',Zaeh:'Zähigkeit '+s,extra:'+'+n+' W20 aus dem Pool',
 ignNeg:'ignoriert Negierung',ignVersch:'ignoriert Verschanzung',keineAufr:'Aufreibung löst nichts aus',keinPool:'keine Pool-W20',poolKrit:'natürliche 20 → +1 Pool',min1:'mindestens 1 Treffer',keineAufrFolgen:'Aufreibung ohne Folgen',keineKritGegen:'keine Krits',ersterVerl:'erster Verlust ignoriert',halbVerl:'Verluste halbiert',zaehVorteil:'Zähigkeit mit Vorteil',verfehlt:'erster Angriff verfehlt',hinweis:'Hinweis'})[m.st]||m.st}
function kwBauHtml(V,t,k){const F=V.F,o=(F.ob||{})[k],T=o&&fdT()[o.t];if(!o)return '<div class="ka-atk">Kein Bauwerk.</div>';const W=t.W0||t.W||{};const E=fdE();
 return '<div class="ka-atk"><b>Beschuss</b> auf '+esc(T?T.n:o.t)+' · Schaden '+(o.sd||0)+'/'+(o.gw||T&&T.gw||'?')+'<div>Treffer ab <b class="zw">'+Math.max(2,(W.T||10)+(+(E.man||{}).T||0))+'+</b> · W20 Max '+(W.W20||1)+' · jeder Treffer 1, Krit 2 Schaden</div>'
  +'<div class="fd-row">Waffe <select data-kwwaffe>'+(kaK().waffe||[]).map((w,i)=>'<option value="'+i+'"'+((E.waffe||0)===i?' selected':'')+'>'+esc(w[0])+' (Schaden an der Besatzung '+w[1]+')</option>').join('')+'</select></div>'
  +'<div class="fd-row">Pool-W20 <input type="number" min="0" value="0" data-kwpool style="width:52px"></div><div class="fd-row"><button data-kw="atkroll" class="kw-haupt">Beschießen – System würfelt</button> <input data-kw-t placeholder="Tischwerte" style="width:120px"> <button data-kw="atktisch">Mit Tischwerten</button> <button data-ka="atkab">Abbrechen</button></div></div>'}
/* Einheitenbereich ergänzen: Blickrichtung, Marker, Anvisieren, Helden */
function kwEinheitHtml(V,t){const L=V.L||{},u=kaU(V,t.id),sl=V.sl,ich=v1095Ich(),sp=auSpSeite(V.B),mein=sl||(t.s===sp&&(t.own===ich||t.fu===ich)),akt=L.ak&&L.ak.s===t.s&&L.ak.typ===t.ai;let h='';
 if(mein&&kaLebt(V,t)){h+='<div class="fd-row kw-klein">Blickrichtung <button data-kw="dreh" data-d="-1"'+(!sl&&(!akt||u.gb)?' disabled':'')+'>⟲</button><button data-kw="dreh" data-d="1"'+(!sl&&(!akt||u.gb)?' disabled':'')+'>⟳</button>'
  +((sl||akt)&&!u.a?' <button data-kw="anvdlg">Anvisieren …</button>':'')+(u.anv?' <span class="fd-n">visiert an: '+esc(kwTokN(V,u.anv.z))+'</span>':'')+'</div>'}
 const fx=u.fx||[];if(fx.length)h+='<div class="kw-fx">'+fx.map(f=>'<span title="'+esc((f.cl||[]).map(c=>c.t||'').join('; '))+'">'+esc(f.q)+' · '+esc(f.bis==='s'?'Schlacht':f.bis==='z'?'bis nächster Zug':f.bis==='a'?'nächster Angriff':'bis Runde '+f.bis)+(sl?' <button data-kw="fxweg" data-fx="'+f.id+'">×</button>':'')+'</span>').join('')+'</div>';
 const H=((sl?V.B.held:(V.B.au||{}).held)||[]).filter(x=>x.an===t.id);for(const x of H)h+=kwHeldHtml(V,x,t,mein);
 if(sl&&kaLebt(V,t))h+='<div class="fd-row kw-klein">Marker <select data-kwfx-st><option value="W20">W20 Max</option><option value="T">Trefferwert</option><option value="Neg">Negierung</option><option value="Aufr">Aufreibung</option><option value="Zaeh">Zähigkeit</option><option value="Bew">Bewegung</option><option value="Bind">Bindung</option><option value="Sicht">Sicht</option><option value="gT">Trefferwert der Angreifer</option></select> <input type="number" data-kwfx-n value="1" style="width:44px"> Runden <input type="number" data-kwfx-d value="1" min="1" style="width:40px"> <button data-kw="fxneu">Setzen</button> <button data-kw="zpakdlg">Zähigkeitswürfe …</button></div>';
 return h}
function kwHeldHtml(V,h,t,mein){const L=V.L||{},R=(V.sl?kwHeldRes(V.B,h):((L.hres||{})[h.id]))||{};const akt=L.ak&&L.ak.s===t.s&&L.ak.typ===t.ai;const genutzt=(L.ha||{})[h.id]===L.akN;let x='<div class="kw-held"><b>Held '+esc(h.n)+'</b> <small>'+esc(h.kl)+' '+h.st+(h.tw?' · '+h.tw+' Trefferwürfel Schaden':'')+'</small>';
 x+='<div class="kw-res">'+Object.entries(R).map(([k,v])=>'<span>'+esc(k)+' <b>'+v[0]+'</b>/'+v[1]+(mein?' <button data-kw="hres" data-h="'+h.id+'" data-k="'+esc(k)+'" data-n="-1">−</button><button data-kw="hres" data-h="'+h.id+'" data-k="'+esc(k)+'" data-n="1">+</button>':'')+'</span>').join('')+'</div>';
 if(mein){const dis=!V.sl&&(!akt||genutzt)?' disabled':'';x+='<div class="fd-n">Heldenaktion '+(genutzt?'in dieser Aktivierung genutzt':akt?'verfügbar':'in der Aktivierung der Heldeneinheit')+'</div><div class="fd-row kw-klein"><button data-kw="hakt" data-art="anf" data-h="'+h.id+'"'+dis+'>Anführen (+2 W20 Max)</button><button data-kw="hakt" data-art="samm" data-h="'+h.id+'"'+dis+'>Sammeln (1 Verlust)</button><button data-kw="zaubdlg" data-h="'+h.id+'"'+dis+'>Zauber …</button><button data-kw="ztrdlg" data-h="'+h.id+'">Zaubertrick …</button></div>';
  x+='<div class="kw-kl">'+kwKlassenAkt(h).map(A=>'<div><button data-kw="kldlg" data-h="'+h.id+'" data-i="'+A.i+'"'+(/ohne Ressource/.test(A.sp)?'':dis)+'>'+esc(A.n)+'</button> <small>'+esc(A.sp)+'</small> '+esc(A.x)+'</div>').join('')+'</div>'}
 return x+'</div>'}
function kwDlgHtml(V){const E=fdE(),D=E.dlg;if(!D)return '';const zt=D.z?kwTokN(V,D.z):'';let h='<div class="kw-dlg">';
 if(D.art==='zaub'){const Z=kaK().zauber||[];h+='<b>Zauber wirken</b><div class="fd-row">Kategorie <select data-kwd="kat">'+Z.map(z=>'<option'+(D.kat===z.n?' selected':'')+'>'+esc(z.n)+'</option>').join('')+'</select> Grad <input type="number" min="1" max="9" data-kwd="g" value="'+(D.g||1)+'" style="width:44px"></div><div class="fd-row">Name <input data-kwd="n" value="'+esc(D.n||'')+'" style="width:160px"> Runden (Konz.) <input type="number" min="1" max="3" data-kwd="konz" value="'+(D.konz||1)+'" style="width:40px"></div>'
  +'<div class="fd-n">'+esc(((Z.find(z=>z.n===D.kat)||Z[0]||{}).x)||'')+'</div>';if(/Kontrolle/.test(D.kat||''))h+='<div class="fd-row">Wirkung <select data-kwd="wirk"><option value="bew0">Bewegung 0</option><option value="akt">keine Aktivierung</option><option value="aufr">Aufreibung +2</option><option value="geb">gebunden</option></select></div>';
  if(/Schutz/.test(D.kat||''))h+='<div class="fd-row">Wahl <select data-kwd="wahl"><option value="neg">Negierung</option><option value="w20">W20 Max</option><option value="zaeh">Zähigkeit</option></select></div>'}
 if(D.art==='ztr')h+='<b>Zaubertrick</b><div class="fd-row">Name <input data-kwd="n" value="'+esc(D.n||'')+'" style="width:160px"></div><div class="fd-n">Mit gegnerischem Ziel: 1 Zähigkeitswurf (unter Stufe 11 nur jede zweite Runde). Ohne Ziel: +1 auf einen W20 der eigenen Einheit (von Hand).</div>';
 if(D.art==='kl')h+='<b>'+esc(D.titel||'Klassenaktion')+'</b><div class="fd-n">'+esc(D.x||'')+'</div>';
 if(D.art==='fae')h+='<b>'+esc(D.titel||'Fähigkeit')+'</b><div class="fd-n">'+esc(D.x||'')+'</div>';
 if(D.art==='zpak')h+='<b>Zähigkeitswürfe verteilen</b><div class="fd-row">Anzahl je Einheit <input type="number" min="1" data-kwd="n" value="'+(D.n||1)+'" style="width:44px"> Anlass <input data-kwd="q" value="'+esc(D.q||'')+'" style="width:150px"></div>';
 if(D.ziel)h+='<div class="fd-row">Ziel: <b>'+(zt?esc(zt):'auf der Karte antippen')+'</b></div>';if(D.felder)h+='<div class="fd-row">Felder: <b>'+(D.fl||[]).length+'</b>'+(D.max?'/'+D.max:'')+' – auf der Karte antippen</div>';
 return h+'<div class="fd-row"><button data-kw="dlgok" class="kw-haupt">Ausführen</button> <button data-kw="dlgab">Abbrechen</button></div></div>'}
{const _s=kaSeite;kaSeite=function(){_s.apply(this,arguments);const E=fdE(),el=$('fdSide');if(!E||!el||E.mode!=='ka')return;const V=kaV(E.bid);if(!V)return;
 el.insertAdjacentHTML('afterbegin',kwWurfHtml(V)+kwDlgHtml(V));const t=E.selTok&&V.tok.find(z=>z.id===E.selTok);
 if(t){const st=el.querySelector('.ka-stat');const html=kwEinheitHtml(V,t);if(st)st.insertAdjacentHTML('afterend',html);else{const n=el.querySelector('.fd-n');if(n)n.insertAdjacentHTML('afterend',html)}
  /* alte Helden-Kurzinfo durch die neue ersetzen */el.querySelectorAll('.ka-fae').forEach(x=>{if(/^Held /.test((x.querySelector('b')||{}).textContent||'')&&!x.closest('.kw-held'))x.remove()})
  if(t.ai===14||(t.FX||{}).belagTreffer){const b=el.querySelector('[data-ka="atkdlg"]');if(b)b.title='Ziel: Einheit oder Bauwerk'}}
 const k=E.bauSel;if(V.sl&&k&&(V.F.ob||{})[k]){const o=V.F.ob[k],T=fdT()[o.t]||{};el.insertAdjacentHTML('beforeend','<div class="fd-h">Bauwerk</div><div class="fd-row kw-klein">'+esc(T.n||o.t)+' · Gebäudewert <input type="number" data-kwgw value="'+(o.gw||T.gw||0)+'" style="width:48px"> Schaden <input type="number" data-kwsd value="'+(o.sd||0)+'" style="width:48px"> <button data-kw="baugw">Setzen</button></div>')}}}
/* Kartenzeichnung: Blickrichtung, Marker, Bauwerkschaden, Auswahl, Würfelvorgang */
function kwExtraSvg(E){const V=kaAnsicht(E);if(!V)return '';const L=V.L||{};let x='';
 for(const t of V.tok){const p=V.pos[t.id];if(!p||kaU(V,t.id).tot)continue;const u=kaU(V,t.id);const [cx,cy]=fdC(p[0],p[1]);if(u.dir!=null){const a=Math.PI/3*u.dir,r=20,ax=cx+Math.cos(a)*r,ay=cy+Math.sin(a)*r,px=-Math.sin(a),py=Math.cos(a);
   x+='<path d="M'+(ax+Math.cos(a)*6).toFixed(1)+' '+(ay+Math.sin(a)*6).toFixed(1)+' L'+(ax+px*5).toFixed(1)+' '+(ay+py*5).toFixed(1)+' L'+(ax-px*5).toFixed(1)+' '+(ay-py*5).toFixed(1)+' Z" fill="'+lvFarbe((V.B.seiten[t.s]||{}).c)+'" stroke="#fffaf0" stroke-width="1"/>'}
  const n=(u.fx||[]).length;if(n)x+='<circle cx="'+(cx+15).toFixed(1)+'" cy="'+(cy+14).toFixed(1)+'" r="5.5" fill="#d6a72c" stroke="#2b1e16" stroke-width=".8"/><text x="'+(cx+15).toFixed(1)+'" y="'+(cy+17).toFixed(1)+'" font-size="8" text-anchor="middle" font-weight="700" fill="#1a1208" font-family="Inter,sans-serif">'+n+'</text>';
  if(u.anv&&V.pos[u.anv.z]){const [x2,y2]=fdC(...V.pos[u.anv.z]);x+='<path d="M'+cx.toFixed(1)+' '+cy.toFixed(1)+' L'+x2.toFixed(1)+' '+y2.toFixed(1)+'" stroke="#9b2d20" stroke-width="1.5" stroke-dasharray="2 4" fill="none"/>'}}
 for(const [k,o] of Object.entries(V.F.ob||{})){if(!o.sd)continue;const [c,r]=fdPar(k),[cx,cy]=fdC(c,r);x+='<text x="'+cx.toFixed(1)+'" y="'+(cy-18).toFixed(1)+'" font-size="9" text-anchor="middle" font-weight="700" fill="#9b2d20" stroke="#fffaf0" stroke-width="2" paint-order="stroke" font-family="Inter,sans-serif">'+o.sd+'/'+(o.gw||(fdT()[o.t]||{}).gw||'?')+'</text>'}
 const D=E.dlg;if(D&&D.fl)for(const p of D.fl)x+='<polygon points="'+fdPts(p[0],p[1],0.9)+'" fill="rgba(155,45,32,.25)" stroke="#9b2d20" stroke-width="1.5"/>';
 const W=L.wurf;if(W&&W.a&&(W.z||W.zf)&&V.pos[W.a]){const q=W.zf?fdPar(W.zf):V.pos[W.z];if(q){const [x1,y1]=fdC(...V.pos[W.a]),[x2,y2]=fdC(q[0],q[1]);x+='<path d="M'+x1.toFixed(1)+' '+y1.toFixed(1)+' L'+x2.toFixed(1)+' '+y2.toFixed(1)+'" stroke="#c0201a" stroke-width="2.5" stroke-dasharray="6 4" fill="none" opacity=".8"/>'}}
 return x}
{const _z=fdZeichneIn;fdZeichneIn=function(sv,F,opt,vb){const E=fdE();if(E&&E.mode==='ka'&&opt)opt=Object.assign({},opt,{extra:(opt.extra||'')+kwExtraSvg(E)});return _z.call(this,sv,F,opt,vb)}}
/* Tippen auf der Karte: Auswahlmodi */
{const _t=kaTap;kaTap=function(E,s,e){const V=kaAnsicht(E);if(!V)return _t.apply(this,arguments);V._bel=kaBelegt(V);const an=V._bel.get(e[0]+','+e[1]);const D=E.dlg;
 if(D){if(D.felder&&!D.ziel||D.felder&&D.z){const k=e.join(',');D.fl=D.fl||[];const i=D.fl.findIndex(p=>p.join(',')===k);if(i>=0)D.fl.splice(i,1);else if(!D.max||D.fl.length<D.max)D.fl.push(e.slice());kaNeu();return}if(D.ziel&&an){D.z=an.id;kaNeu();return}}
 if(E.kwBauWeich){kwSenden(E.bid,{typ:'w',wid:E.kwBauWeich,st:'bauw',p:e});E.kwBauWeich=null;return}
 if(E.anvWahl&&an&&E.selTok&&an.s!==(V.tok.find(t=>t.id===E.selTok)||{}).s){kwSenden(E.bid,{typ:'anv',t:E.selTok,z:an.id});E.anvWahl=0;return}
 if(E.atk!=null&&E.selTok){const at=V.tok.find(t=>t.id===E.selTok);if(E.mehr&&E.atk&&an&&an.s!==at.s&&an.id!==E.atk){E.ziele=E.ziele||[E.atk];if(!E.ziele.includes(an.id))E.ziele.push(an.id);kaNeu();return}
  const k=e[0]+','+e[1];if(!an&&(V.F.ob||{})[k]&&(V.F.ob[k].gw||(fdT()[V.F.ob[k].t]||{}).gw)&&at&&(at.ai===14||(at.FX||{}).belagTreffer||V.sl)){E.atk='F:'+k;kaNeu();return}}
 if(V.sl&&!an&&(V.F.ob||{})[e[0]+','+e[1]])E.bauSel=e[0]+','+e[1];else if(an)E.bauSel=null;
 return _t.apply(this,arguments)}}
/* Bedienung */
async function kwWurfSenden(E,W,n,tisch){let v;const pwI=document.querySelector('#fdSide [data-kw-pw]'),pw=W.st==='w'&&pwI?Math.max(0,Math.min(W.poolWahl||0,+pwI.value||0)):0;n+=pw;if(tisch!=null){v=kwTisch(tisch,n);if(!v){status('Bitte genau '+n+' Werte zwischen 1 und 20 eingeben.',true);return}}else{v=kwRoll(n);await kwAnim(v)}kwSenden(E.bid,{typ:'w',wid:W.id,st:W.st,v,pool:pw||undefined})}
async function kwNeuSenden(E,W,tisch){let v=null;if(tisch!==undefined){if(tisch===null)v=null;else{const x=kwTisch(tisch,1);if(!x){status('Wert 1–20 eingeben.',true);return}v=x[0]}}else{v=kwRoll(1)[0];await kwAnim([v])}kwSenden(E.bid,{typ:'w',wid:W.id,st:W.st,v})}
document.addEventListener('click',async e=>{const ov=$('fdEd');if(!ov||!ov.contains(e.target))return;const E=fdE();if(!E||E.mode!=='ka')return;const b=e.target.closest('button');if(!b||!b.dataset.kw)return;const d=b.dataset,V=kaV(E.bid);if(!V)return;const L=V.L||{},W=L.wurf;
 const box=$('fdSide'),tw=()=>{const i=b.parentElement&&b.parentElement.querySelector('[data-kw-t]');return i?i.value:''};const t=E.selTok&&V.tok.find(z=>z.id===E.selTok);
 switch(d.kw){
 case 'roll':return kwWurfSenden(E,W,+d.n);case 'tisch':return kwWurfSenden(E,W,+d.n,tw());
 case 'neuja':return kwNeuSenden(E,W);case 'neutisch':return kwNeuSenden(E,W,tw());case 'neunein':return kwNeuSenden(E,W,null);
 case 'bauweich':E.kwBauWeich=W.id;status('Angrenzendes freies Feld antippen.');return;case 'bauverl':return kwSenden(E.bid,{typ:'w',wid:W.id,st:'bauw',p:null});
 case 'wundo':return kwSenden(E.bid,{typ:'wundo'});case 'wabbr':return kwSenden(E.bid,{typ:'wabbr'});
 case 'atkroll':case 'atktisch':{if(!t)return;const pool=+((box.querySelector('[data-kwpool]')||{}).value||0);let ziele=null,n;
  if(String(E.atk).startsWith('F:')){const W0=t.W0||t.W||{};n=((kaK().keinFrei||[]).includes(t.ai)?0:W0.Frei??1)+pool;const v=d.kw==='atktisch'?kwTisch(tw(),n):kwRoll(n);if(!v){status('Bitte genau '+n+' Werte eingeben.',true);return}if(d.kw==='atkroll')await kwAnim(v);
   kwSenden(E.bid,{typ:'atk',t:t.id,zf:E.atk.slice(2),pool,w:v,waffe:E.waffe||0,man:E.man});E.atk=null;return}
  const z=V.tok.find(x=>x.id===E.atk);if(!z)return;const I=kwAngriff(V,t,z,{fak:E.fak});const p=kwRechne(I,E.sel||new Set(),E.man);
  if(E.mehr&&(E.ziele||[]).length>1){let frei=p.frei,poolR=Math.min(pool,Math.max(0,p.max-p.frei));ziele=E.ziele.map(id=>{const k=Math.max(0,+((E.zn||{})[id]||0));const f=Math.min(frei,k);frei-=f;const pl=Math.min(poolR,k-f);poolR-=pl;return {z:id,n:f+pl,frei:f,pool:pl}}).filter(x=>x.n>0);
   for(const zz of ziele){const v=d.kw==='atktisch'?null:kwRoll(zz.n);if(v){zz.w=v}}if(d.kw==='atkroll')await kwAnim(ziele.flatMap(x=>x.w||[]))}
  else{n=p.frei+Math.max(0,Math.min(pool,p.max-p.frei));const v=d.kw==='atktisch'?kwTisch(tw(),n):kwRoll(n);if(!v){status('Bitte genau '+n+' Werte eingeben.',true);return}if(d.kw==='atkroll')await kwAnim(v);ziele=[{z:z.id,pool,w:v}]}
  kwSenden(E.bid,{typ:'atk',t:t.id,ziele,sel:[...(E.sel||[])],man:E.man,art:E.art,fak:E.fak});E.atk=null;E.mehr=0;E.ziele=null;E.zn=null;E.art=null;E.fak=null;return}
 case 'altatk':E.alt=E.alt?0:1;kaSeite();return;
 case 'altsend':{const num=k=>+((box.querySelector('[data-kaa="'+k+'"]')||{}).value||0);kwSenden(E.bid,{typ:'atk',alt:1,t:t.id,z:E.atk,pool:num('pool'),krit:num('krit'),rp:num('rp'),rz:num('rz'),vz:num('vz'),ve:num('ve')});E.atk=null;E.alt=0;return}
 case 'dreh':return kwSenden(E.bid,{typ:'dreh',t:t.id,d:+d.d});
 case 'anvdlg':E.anvWahl=1;status('Ziel zum Anvisieren antippen.');return;
 case 'fxneu':{const st=box.querySelector('[data-kwfx-st]').value,n=+box.querySelector('[data-kwfx-n]').value,dd=+box.querySelector('[data-kwfx-d]').value||1;return kwSenden(E.bid,{typ:'fxneu',t:t.id,st,n,d:dd,q:'SL-Marker'})}
 case 'fxweg':return kwSenden(E.bid,{typ:'fxweg',t:t.id,fx:d.fx});
 case 'zpakdlg':E.dlg={art:'zpak',ziel:false,felder:true,fl:[],n:1,q:'Zähigkeitswürfe'};kaNeu();return;
 case 'hres':return kwSenden(E.bid,{typ:'hres',h:d.h,k:d.k,n:+d.n});
 case 'hakt':return kwSenden(E.bid,{typ:'hakt',h:d.h,art:d.art});
 case 'zaubdlg':E.dlg={art:'zaub',h:d.h,kat:((kaK().zauber||[])[0]||{}).n,g:1,ziel:true,felder:false};kaNeu();return;
 case 'ztrdlg':E.dlg={art:'ztr',h:d.h,ziel:true};kaNeu();return;
 case 'kldlg':{const h=((V.sl?V.B.held:(V.B.au||{}).held)||[]).find(x=>x.id===d.h);const A=h&&kwKlassenAkt(h).find(x=>x.i===+d.i);if(!A)return;const P=kwParse(A.x,kwS(h.st));
  if(!P.ziel&&!P.zw&&!/angrenzende|Ziel/.test(A.x))return kwSenden(E.bid,{typ:'hakt',h:d.h,art:'kl',i:+d.i});E.dlg={art:'kl',h:d.h,i:+d.i,titel:A.n,x:A.x,ziel:true};kaNeu();return}
 case 'dlgok':{const D=E.dlg;if(!D)return;box.querySelectorAll('[data-kwd]').forEach(i=>D[i.dataset.kwd]=i.value);let a=null;
  if(D.art==='zaub'){if(/Fläche/.test(D.kat)&&!D.felder){D.felder=true;D.ziel=false;D.fl=[];kaNeu();status('Felder der Fläche antippen, dann Ausführen.');return}a={typ:'hakt',h:D.h,art:'zaub',kat:D.kat,g:+D.g,n:D.n,konz:+D.konz,z:D.z,felder:D.fl,wirk:D.wirk,wahl:D.wahl}}
  else if(D.art==='ztr')a={typ:'hakt',h:D.h,art:'ztr',n:D.n,z:D.z};else if(D.art==='kl')a={typ:'hakt',h:D.h,art:'kl',i:D.i,z:D.z};
  else if(D.art==='fae')a={typ:'fae',t:D.t,k:D.k,z:D.z,felder:D.fl};
  else if(D.art==='zpak'){const S=new Set((D.fl||[]).map(p=>p.join(',')));const ziele=V.tok.filter(u=>kaLebt(V,u)&&S.has((V.pos[u.id]||[]).join(','))).map(u=>u.id);a={typ:'zpak',ziele,n:+D.n||1,quelle:D.q||'Zähigkeitswürfe'}}
  E.dlg=null;if(a)kwSenden(E.bid,a);else kaNeu();return}
 case 'dlgab':E.dlg=null;kaNeu();return;
 case 'baugw':return kwSenden(E.bid,{typ:'baugw',k:E.bauSel,gw:+box.querySelector('[data-kwgw]').value,sd:+box.querySelector('[data-kwsd]').value});
 }},true);
/* Fähigkeit mit Ziel oder Fläche: Auswahl vor dem Einsetzen; Reaktionsangriffe öffnen das Angriffsfenster */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ka="fae"]');if(!b)return;const E=fdE();if(!E||E.mode!=='ka')return;const V=kaV(E.bid),t=V&&V.tok.find(z=>z.id===E.selTok);if(!t)return;
 const f=kaFaehListe(V,t).find(x=>x.key===b.dataset.k);if(!f)return;const P=kwParse(f.x);const angr=/(sofortiger|sofort) angriff|angriff mit (halbem|vollem) w20 max|greift alle angrenzenden/i.exec(f.x);
 if(P.ziel&&P.ziel.art!=='eigene'||P.flaeche&&!P.flaeche.ang||angr){e.stopImmediatePropagation();e.preventDefault();
  if(angr){kwSenden(E.bid,{typ:'fae',t:t.id,k:f.key,z:'-'});E.atk='';E.art=P.react?'reakt':null;E.fak=/halbem/i.test(f.x)?'halb':null;E.mehr=/alle angrenzenden|zwei ziele|bis zu \d ziele/i.test(f.x)?1:0;status('Ziel(e) auf der Karte antippen.');kaSeite();return}
  E.dlg={art:'fae',t:t.id,k:f.key,titel:f.n,x:f.x,ziel:!!P.ziel&&!P.flaeche,felder:!!P.flaeche,max:P.flaeche&&P.flaeche.n||0,fl:[]};kaNeu()}},true);
document.addEventListener('change',e=>{const ov=$('fdEd');if(!ov||!ov.contains(e.target))return;const E=fdE();if(!E||E.mode!=='ka')return;const d=e.target.dataset;
 if(d.kwm){E.sel=E.sel||new Set();if(e.target.checked)E.sel.add(d.kwm);else E.sel.delete(d.kwm);kaSeite();return}
 if(d.kwman){E.man=E.man||{};E.man[d.kwman]=+e.target.value||0;kaSeite();return}if(d.kwpool!=null){E.pool=+e.target.value||0;return}if(d.kwx==='mehr'){E.mehr=e.target.checked?1:0;E.ziele=E.atk?[E.atk]:[];kaSeite();return}
 if(d.kwzn){E.zn=E.zn||{};E.zn[d.kwzn]=+e.target.value||0;return}if(d.kwwaffe!=null){E.waffe=+e.target.value;return}if(d.kwd){const D=E.dlg;if(D){D[d.kwd]=e.target.value;if(d.kwd==='kat')kaSeite()}}});
/* „fae“ mit Platzhalterziel für Angriffsfähigkeiten: Ziel kommt mit dem Angriff */
{const _t=kaTun;kaTun=function(B,a,wer){if(a&&a.typ==='fae'&&a.z==='-'){const b=Object.assign({},a);delete b.z;return _t.call(this,B,Object.assign(b,{zOk:1}),wer)}return _t.apply(this,arguments)}}
{const css=document.createElement('style');css.textContent='.kw-wurf{background:#fff3d6;border:2px solid #c0201a;border-radius:6px;padding:6px 8px;margin:0 0 8px}.kw-wurf .zw,.ka-atk .zw{background:#24426b;color:#fff;padding:1px 6px;border-radius:4px}'
 +'.kw-ds{display:flex;flex-wrap:wrap;gap:4px;margin:4px 0}.kw-d{display:inline-block;min-width:24px;text-align:center;padding:2px 4px;border-radius:4px;background:#e8dcc0;border:1px solid #b9a77f;font-weight:700}.kw-t{background:#2f6b4f;color:#fff}.kw-k{background:#d6a72c;color:#1a1208;box-shadow:0 0 0 2px #9b2d20}.kw-a{background:#9b2d20;color:#fff}.kw-f{opacity:.6}'
 +'.kw-frage{background:#fffdf6;border:1px dashed #9b2d20;border-radius:5px;padding:5px 7px;margin:4px 0}.kw-mods{display:flex;flex-direction:column;gap:2px;max-height:180px;overflow:auto;margin:4px 0;font-size:12px}.kw-mods .kw-man{color:#7a4a10}.kw-klein{font-size:12px}'
 +'.kw-fx{display:flex;flex-wrap:wrap;gap:4px;margin:4px 0}.kw-fx span{background:#d6a72c33;border:1px solid #d6a72c;border-radius:4px;padding:1px 6px;font-size:11.5px}.kw-held{background:#f4ecd8;border:1px solid #b9a77f;border-radius:6px;padding:6px 8px;margin:6px 0}'
 +'.kw-res{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0;font-size:12px}.kw-res span{background:#fffaf0;border:1px solid #c5b081;border-radius:4px;padding:1px 5px}.kw-kl{font-size:12px;line-height:1.35}.kw-kl>div{margin:3px 0}.kw-dlg{background:#eef3f7;border:2px solid #24426b;border-radius:6px;padding:6px 8px;margin:0 0 8px}'
 +'.kw-haupt{background:#c0201a!important;color:#fff!important;font-weight:700}.kw-alt{margin-top:4px;font-size:12px}';document.head.appendChild(css)}
