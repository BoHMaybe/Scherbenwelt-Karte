
/* ================================================================ V11.29 · Schiffskampf: Autoschlacht; Korrekturen zu V11.28
   Autoschlacht der Schiffe wie die der Truppen (Ansage, W20, Runden), Kampfwert je Schiff aus dem Schiffsbogen, nur NSC-Schiffe.
   Start: Rechtsklick „Schiffskampf Auto“ oder „Als Autoschlacht auswerten“ bei einem vorbereiteten Schiffskampf. Ergebnis je Schiff
   (zerstört, erobert, beschädigt), Buchung: verlorene Schiffe über die bestehenden Verlustlisten (sl7.flost/alost), Besatzung (sl7.fcrew/aloss),
   eroberte Schiffe an eine Flotte/Armada der Siegerseite oder als Spielerbogen, Bruchstufen als Schiffszustand (Crew und Segel je Spieltag
   instand, Rumpf nur Werft), Reisejournal und Flüsterbericht. Regeln und Texte: atlas.schlacht.r.see.auto.
   Korrekturen: Schiffe und Waffenlisten über die Grunddaten (_b, _b99) zugeordnet; Knöpfe der Flottenliste; Feldzahlen der Festungsvorlagen. */
const V1129={sa:{},art:'',buch:{},neu:{},err:''};
function seA(){const D=sbD();if(!D)return [];if(sbSl())return D.seA||(D.seA=[]);return (V1128.pub&&V1128.pub.a)||[]}
function seAB(id){return seA().find(a=>a.id===id)||null}
function seAR(){return (seR()||{}).auto||{}}
/* ---------------- Schiffe über die Grunddaten (Index der Grunddaten bleibt nach Verlusten gleich) */
seSchiffe=function(key){if(V1128.cache[key])return V1128.cache[key];const F=seForce(key),o=F.o,out=[];if(!o)return out;
 if(F.kind==='fleet'){const J=V7SC(),keep=o._keep&&o._keep.length===(o.ships||[]).length?o._keep:(o.ships||[]).map((r,i)=>i);
  (o.ships||[]).forEach((r,i)=>{const bi=keep[i];out.push({k:key+':'+bi,bi,n:r[0],typ:seTypId(r[1]),typN:r[1],gr:seGrI(r[2]),kap:r[3]||'',wl:(o.wl||[])[bi]||{},mod:seModNamen(r[12],/[,;]/),sq:null,zk:'fleet:'+o.id+'#'+r[0],crew:J.c>=0&&typeof r[J.c]==='number'?r[J.c]:0,fk:key})})}
 else{const H=atlas.armadaShipHead||[],jC=H.indexOf('Gesamtbesatzung'),QB=o._b99||o.squads||[];
  (o.squads||[]).forEach((q,i0)=>{let qi=QB.findIndex(x=>x.id===q.id);if(qi<0)qi=i0;const Q=QB[qi]||q;(q.ships||[]).forEach((r,i)=>{let bi=(Q.ships||[]).findIndex(x=>x[1]===r[1]);const wl=(bi>=0&&(Q.wl||[])[bi])||(q.wl||[])[i]||{};if(bi<0)bi=i;
   out.push({k:key+':'+qi+':'+bi,bi,n:r[2],sid:r[1],typ:seTypId(r[4]),typN:r[4],gr:seGrI(r[5]),kap:r[8]||'',wl,mod:seModNamen(r[20],/;/),sq:qi,sqN:(q.id||('Geschwader '+(qi+1)))+(q.cmdr?' · '+q.cmdr:''),zk:'armada:'+o.id+'#'+r[1],crew:jC>=0?(+r[jC]||0):0,fk:key})})})}
 return V1128.cache[key]=out.filter(x=>x.typ)};
function seCacheWeg(){V1128.cache={}}
if(typeof buildForceIndex==='function'){const _b=buildForceIndex;buildForceIndex=function(){const r=_b.apply(this,arguments);seCacheWeg();return r}}
/* ---------------- Schiffszustand (Bruchstufen) der NSC-Schiffe; Instandsetzung nach Spieltagen */
function seZ(){const D=sbD();return D.seZust||(D.seZust={})}
function seZAkt(z){if(!z)return {R:0,S:0,C:0};const t=sbTag(),d=Math.max(0,t-(z.tag||t)),R=seAR().repar||{C:1,S:1,R:0};return {R:Math.max(0,(z.R||0)-d*(R.R||0)),S:Math.max(0,(z.S||0)-d*(R.S||0)),C:Math.max(0,(z.C||0)-d*(R.C||0))}}
function seZFuer(zk){if(!sbSl())return null;const z=seZ()[zk];if(!z)return null;const a=seZAkt(z);return a.R||a.S||a.C?a:null}
{const _n=seBogenNsc;seBogenNsc=function(sh){const s=_n.apply(this,arguments);const z=sh&&sh.zk?seZFuer(sh.zk):null;if(z)s.zust=z;return s}}
function seLaufAus(s){if(s&&s.zust){const L=v1086Fresh();for(const k of ['R','S','C'])L[k].bs=+s.zust[k]||0;s.lauf=L}return s}
{const _z=seBogenZeigen;seBogenZeigen=function(s){return _z.call(this,seLaufAus(s))}}
/* ---------------- Kampfwert aus dem Schiffsbogen */
function seWuerfelMittel(t){const m=/^(\d+)W(\d+)$/.exec(String(t||'').replace(/\s/g,''));return m?(+m[1])*(+m[2]+1)/2:0}
function seKW(s){const v=v1086Calc(s);if(!v)return {kw:0,ang:0,halt:0,reg:0};const A=seAR(),pos={B:0,BM:0,BB:0,SB:0,H:0};
 for(const [key,n] of Object.entries(s.waffen||{})){const w=v1086W(n);if(!w)continue;const p=(key.match(/^([A-Z]+?)[SML]\d+$/)||[])[1];if(!(p in pos))continue;
  const d=(w.dmg||[]).filter(x=>x).map(seWuerfelMittel),h=(w.hit||[]).filter(x=>x!=null),dm=d.length?d.reduce((a,b)=>a+b,0)/d.length:0,hm=h.length?h.reduce((a,b)=>a+b,0)/h.length:0;
  const p0=Math.max(0.05,Math.min(0.95,((A.trefferBasis||5)+v.feuer+hm)/20));pos[p]+=dm*p0*(/2 Angriffe/.test(w.e||'')?2:1)}
 const ang=pos.B+pos.BM+pos.H+Math.max(pos.BB,pos.SB),z=s.zust||{},rk=A.rkRef||16;let halt=0;for(const k of ['R','S','C'])halt+=v['lp'+k]*Math.max(0,v['bs'+k]-(+z[k]||0))*(v['rk'+k]/rk);
 return {kw:Math.round(Math.sqrt((ang+1)*halt)),ang:Math.round(ang*10)/10,halt:Math.round(halt),reg:v.reg,v}}
/* ---------------- Anlegen per Rechtsklick „Schiffskampf Auto“ */
if(typeof v9bMenu==='function'){const _m=v9bMenu;v9bMenu=function(){_m.apply(this,arguments);try{const b=document.querySelector('#v9bMenu .se-menu button[data-sem="spielen"]');if(b&&!b.parentNode.querySelector('[data-sem="auto"]'))b.insertAdjacentHTML('afterend','<button data-sem="auto">Schiffskampf Auto</button>')}catch(e){}}}
window.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-sem]');if(b&&b.tagName==='BUTTON')V1129.art=b.dataset.sem==='auto'?'auto':''},true);
{const _n=seNeu;seNeu=function(){const art=V1129.art;V1129.art='';const B=_n.apply(this,arguments);if(B&&art==='auto'){B.art='auto';V1128.sub='flotte';seRender();status('Schiffs-Autoschlacht „'+B.name+'“ vorbereitet: Schiffe im Unterreiter Flotte wählen, dann im Unterreiter Gefecht starten.')}return B}}
/* ---------------- Start */
function seANeuForm(B){const R=seAR(),Sp=swListe(),N=V1129.neu[B.id]||(V1129.neu[B.id]={wf:Sp.map(p=>p.benutzer),ans:(Sp[0]||{}).benutzer||'',fak:[1,1]}),sp=seSpSeite(B),T=seTeiln(B),nsc=T.filter(t=>t.art==='nsc'),ohne=T.length-nsc.length;
 if(!N.wf.includes(N.ans))N.ans=N.wf[0]||'';const fak=i=>'<select data-sa="fak" data-s="'+i+'">'+(R.faktoren||[1]).map(v=>'<option value="'+v+'"'+(+N.fak[i]===v?' selected':'')+'>×'+String(v).replace('.',',')+'</option>').join('')+'</select>';
 const n=[0,1].map(i=>{const L=nsc.filter(t=>t.s===i);return {n:L.length,ty:new Set(L.map(t=>t.typ)).size}});
 return '<details class="sb-neu se-an"'+(B.art==='auto'?' open':'')+'><summary>'+(B.art==='auto'?'Schiffs-Autoschlacht starten':'Als Autoschlacht auswerten')+'</summary><p class="sum-note">'+esc((R.texte||{}).sl||'')+'</p>'
  +'<div class="sb-row">'+B.seiten.map((s,i)=>esc(s.n)+': <b>'+n[i].n+'</b> Schiffe, '+n[i].ty+' Typen → '+Math.min(R.nmax||25,(R.nmin||20)+n[i].ty)+' W20 · Lage nach SL '+fak(i)).join(' · ')+'</div>'
  +(ohne?'<p class="se-warn">'+ohne+' Spieler- bzw. Ersatzschiff(e) nehmen an der Autoschlacht nicht teil.</p>':'')
  +(sp>=0?'<div class="v7sub">Würfler der Spielerseite '+esc(B.seiten[sp].n)+' (gleichmäßig verteilt, Rest per Zufall)</div><div class="sb-row">'+Sp.map(p=>'<label class="check"><input type="checkbox" data-sa="wf" value="'+esc(p.benutzer)+'"'+(N.wf.includes(p.benutzer)?' checked':'')+'> '+esc(p.name)+'</label>').join(' ')+'</div>'
   +'<div class="sb-row">Ansage legt fest: <select data-sa="ans">'+N.wf.map(b=>'<option value="'+esc(b)+'"'+(b===N.ans?' selected':'')+'>'+esc(sbSpName(b))+'</option>').join('')+'</select></div>':'<p class="sum-note">Keine Spielerseite: die Spielleitung würfelt beide Seiten.</p>')
  +'<div class="sb-row"><button data-sa="start" data-id="'+B.id+'">Autoschlacht starten</button> <span class="sum-note">Kampfwerte und Ausrüstung werden beim Start festgehalten.</span></div></details>'}
function seAStart(B){const D=sbD(),R=seAR(),N=V1129.neu[B.id]||{wf:[],ans:'',fak:[1,1]},T=seTeiln(B).filter(t=>t.art==='nsc'),sp=seSpSeite(B);
 if(!T.some(t=>t.s===0)||!T.some(t=>t.s===1)){status('Jede Seite braucht mindestens ein NSC-Schiff.',true);return}
 const sch=T.map(t=>{const sh=seSchiff(t.k),s=seBogen(B,t.k),K=seKW(s),v=K.v;delete s.lauf;return {k:t.k,s:t.s,n:t.n,typ:t.typ,gr:t.gr,kw:K.kw,ang:K.ang,halt:K.halt,reg:K.reg,zk:sh.zk,crew:sh.crew,fk:sh.fk,max:{R:v.bsR,S:v.bsS,C:v.bsC},zs:v.zs,z0:s.zust||{R:0,S:0,C:0},bog:s}});
 const n=[0,1].map(i=>Math.min(R.nmax||25,(R.nmin||20)+new Set(sch.filter(x=>x.s===i).map(x=>x.typ)).size));
 const onl=sbMode()==='sl',wf=onl&&sp>=0?N.wf.slice():[],verteil={};if(wf.length){const b=Math.floor(n[sp]/wf.length);wf.forEach(x=>verteil[x]=b);let r=n[sp]-b*wf.length;const pool=wf.slice();while(r>0&&pool.length){verteil[pool.splice(swRnd(pool.length)-1,1)[0]]++;r--}}
 D.seASeq=(D.seASeq||0)+1;const A={id:'SA'+D.seASeq,bid:B.id,name:B.name,ortN:B.ortN,shard:B.shard,xy:B.xy,seiten:B.seiten.map(s=>({n:s.n,c:s.c,sp:s.sp?1:0})),sp,fak:N.fak.map(Number),sch,n,wuerfler:wf,verteil,ansager:wf.length?N.ans:'',status:'offen',t:Date.now(),d:new Date().toLocaleDateString('de-DE'),ans:[null,null],wsl:[[],[]]};
 (D.seA=D.seA||[]).push(A);B.status='auto';B.auto=A.id;v7Dirty++;V1128.sub='auto';V1128.aSel=A.id;sePubPlan();seRender();seMapDraw();status('Schiffs-Autoschlacht „'+A.name+'“ angesetzt – Arbeitsstand speichern.')}
/* ---------------- Würfel, Ansage, Auswertung */
function seASpS(ben,id){const o=V1129.sa[ben];return o&&o[id]||null}
function seAWuerfel(A,i){if(i===A.sp&&A.wuerfler.length){const out=[];for(const b of A.wuerfler){const x=seASpS(b,A.id);if(!x||!Array.isArray(x.w))continue;for(const w of x.w.slice(0,A.verteil[b]||0))out.push({v:+w.v,q:w.q==='tisch'?'tisch':'app',b})}return out}return (A.wsl[i]||[]).map(w=>({v:+w.v,q:w.q,b:'sl'}))}
function seAAnsage(A,i){if(A.ans[i]!=null)return A.ans[i];if(i===A.sp&&A.ansager){const x=seASpS(A.ansager,A.id);return x&&x.ansage!=null?x.ansage:null}return null}
function seAKomplett(A){return A.status==='offen'&&[0,1].every(i=>seAAnsage(A,i)!=null&&seAWuerfel(A,i).length===A.n[i])}
function seRng(seed){let h=2166136261;for(let i=0;i<seed.length;i++){h^=seed.charCodeAt(i);h=Math.imul(h,16777619)}return ()=>{h+=0x6D2B79F5;let t=h;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}
function seAAuswerten(A){const R=seAR(),kw=[0,1].map(i=>Math.round(A.sch.filter(x=>x.s===i).reduce((s,x)=>s+x.kw,0)*(A.fak[i]||1))),reg=[0,1].map(i=>{const L=A.sch.filter(x=>x.s===i);return L.length?L.reduce((s,x)=>s+x.reg,0)/L.length:0});
 const [q,mx]=R.rz||[1,3],rzf=(e,g)=>{let d=(e-g)/q;d=d>=0?Math.floor(d):-Math.floor(-d);return Math.max(-mx,Math.min(mx,d))},rz=[rzf(reg[0],reg[1]),rzf(reg[1],reg[0])];
 const ra=v=>v==='ende'?null:+v,W=[0,1].map(i=>seAWuerfel(A,i)),an=[0,1].map(i=>seAAnsage(A,i));
 const x=sbAuf(kw[0],kw[1],ra(an[0]),ra(an[1]),W[0].map(y=>y.v),W[1].map(y=>y.v),rz[0],rz[1]),rol=sbRollen(x.ende),rolle=[rol.A,rol.B],verl=[x.verl.A,x.verl.B];
 const rng=seRng(A.id+'|'+A.t),res={};
 for(const i of [0,1]){const L=A.sch.filter(s=>s.s===i),tot=L.reduce((s,y)=>s+Math.max(1,y.kw),0),aus=Math.min(1,verl[i]),sch=Math.min(1,aus*(R.schadenF||2));
  const ord=L.map(s=>({s,u:-Math.log(Math.max(1e-9,rng()))/Math.max(1,s.kw)})).sort((a,b)=>a.u-b.u).map(o=>o.s);let cum=0;const out=[],dmg=[];
  for(const s of ord){if(cum<aus*tot-1e-9){out.push(s);cum+=Math.max(1,s.kw)}else if(cum<sch*tot-1e-9){dmg.push(s);cum+=Math.max(1,s.kw)}else res[s.k]={o:'heil',bs:{R:0,S:0,C:0}}}
  const erob=rolle[i]==='verlierer'?Math.floor(out.length*(R.erobert??0.5)+0.5):0;out.map(s=>({s,u:rng()})).sort((a,b)=>a.u-b.u).forEach((o,j)=>{res[o.s.k]={o:j<erob?'erobert':'zerstoert',bs:{R:0,S:0,C:0}}});
  for(const s of dmg){const [b0,b1]=R.bs||[1,3],n=b0+Math.floor(rng()*(b1-b0+1)),bs={R:0,S:0,C:0};for(let j=0;j<n;j++){const frei=['R','S','C'].filter(k=>(s.z0[k]||0)+bs[k]+1<s.max[k]);const summe=['R','S','C'].reduce((a,k)=>a+(s.z0[k]||0)+bs[k],0);if(!frei.length||summe+1>=s.zs)break;bs[frei[Math.floor(rng()*frei.length)]]++}
   res[s.k]={o:(bs.R||bs.S||bs.C)?'schaden':'heil',bs}}}
 A.erg={kw,reg:reg.map(v=>Math.round(v*10)/10),rz,bonus:x.bonus,ansage:an,wuerfel:W,runden:x.runden,ende:x.ende,endeT:sbEndeText(x.ende,A.seiten[0].n,A.seiten[1].n),sieg:[x.sieg.A,x.sieg.B],verl:verl.map(sbRund),rolle,res,t:Date.now(),d:new Date().toLocaleDateString('de-DE')};
 A.status='aufgeloest';v7Dirty++}
function seACrew(s,o,bs){const R=seAR(),c=+s.crew||0,ct=R.crewTot??0.4;if(o==='zerstoert'){const tot=Math.round(c*ct);return {tot,ger:c-tot,gef:0}}if(o==='erobert')return {tot:0,ger:0,gef:c};if(o==='schaden'){const tot=Math.round(c*(bs.C||0)/Math.max(1,s.max.C)*ct);return {tot,ger:0,gef:0}}return {tot:0,ger:0,gef:0}}
/* ---------------- Buchen */
function seAZiele(A){const E=A.erg,win=E.rolle[0]==='sieger'&&E.rolle[1]!=='sieger'?0:E.rolle[1]==='sieger'&&E.rolle[0]!=='sieger'?1:-1,fk=[...new Set(A.sch.filter(s=>s.s===win).map(s=>s.fk))];
 return fk.map(k=>[k,(seForce(k).kind==='armada'?'Armada ':'Flotte ')+seForceN(k)]).concat(swListe().map(p=>['sp:'+p.benutzer,'Spielerbogen: '+p.name]))}
function seAnfuegen(s,ziel){/* erobertes Schiff an Flotte/Armada anfügen (Grunddaten, damit es bei der Neuberechnung bleibt) */const T=seForce(ziel),to=T.o;if(!to)return false;const Q=seForce(s.fk),qo=Q.o;
 const J=V7SC(),Ha=atlas.armadaShipHead||[];let row=null,wl=(seSchiff(s.k)||{}).wl||{};const typN=seTypN(s.typ),grN=SE_GR[s.gr];
 if(Q.kind===T.kind&&qo){if(Q.kind==='fleet'){const b=(qo._b?qo._b.ships:qo.ships)[seSchiff(s.k)?seSchiff(s.k).bi:-1];row=b?b.slice():null}else{const p=s.k.split(':'),QB=qo._b99||qo.squads,b=((QB[+p[2]]||{}).ships||[])[+p[3]];row=b?b.slice():null}}
 if(!row){if(T.kind==='fleet'){const t=v9aTpl().get(typN+' · '+grN);row=t?t.slice():null}else{for(const a of atlas.armadas||[])for(const q of (a._b99||a.squads||[]))for(const r of q.ships||[])if(!row&&r[4]===typN&&r[5]===grN)row=r.slice()}}
 if(!row)return false;
 if(T.kind==='fleet'){row[J.n>=0?J.n:0]=s.n;row[3]='';const B=to._b?to._b.ships:to.ships;B.push(row);(to.wl=to.wl||[]).push(wl)}
 else{const QB=to._b99||to.squads,q=QB[0];if(!q)return false;const sid=to.id+'-P'+Date.now().toString(36).slice(-5)+Math.floor(Math.random()*90+10);row[0]=q.id;row[1]=sid;row[2]=s.n;row[8]='';q.ships.push(row);(q.wl=q.wl||[]).push(wl)}
 return true}
async function seAnSpieler(ben,s){const sp=(typeof v1097Sp==='function'?v1097Sp(ben):null)||{repo:'BoHMaybe/scherbenwelt-'+ben};const b=seLaufAus(seKopie(s.bog));b.id='sb'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);delete b.zust;b.notiz='Erobert in der Schiffs-Autoschlacht.';
 const g=await v1095Get(sp.repo);g.liste.push(b);await v1095Put(sp.repo,g.liste,g.sha,'Spielleitung');return b}
async function seABuchen(A){const E=A.erg,S=v7S(),J=v1mJ(),{t,ts}=v7Stamp(),tag=sbTag(),jpt=(V1129.buch[A.id]||{}).jpt||J.cur,box=document.querySelector('.se-buch[data-id="'+A.id+'"]'),txt='Schiffs-Autoschlacht '+A.name;
 const lies=(k,a)=>{const el=box&&box.querySelector('[data-sab="'+a+'"][data-k="'+CSS.escape(k)+'"]');return el?el.value:null};let nJ=0;const offen=[];
 const ins=e=>{J.e.pop();e.pt=jpt;let k=-1;J.e.forEach((x,j)=>{if(x.pt===jpt)k=j});J.e.splice(k+1,0,e);nJ++};
 for(const s of A.sch){const r=E.res[s.k]=E.res[s.k]||{o:'heil',bs:{R:0,S:0,C:0}},o=lies(s.k,'o');if(o)r.o=o;for(const k of ['R','S','C']){const v=lies(s.k,'bs'+k);if(v!=null)r.bs[k]=Math.max(0,Math.min(s.max[k]-1,Math.round(+v||0)))}if(r.o==='schaden'&&!(r.bs.R||r.bs.S||r.bs.C))r.o='heil';const z=lies(s.k,'ziel');if(z)r.ziel=z;r.crew=seACrew(s,r.o,r.bs)}
 ins(v1mAdd('mil','Schiffskampf bei '+(A.ortN||A.name)+': '+E.endeT,true,{man:1,vid:false}));
 const by={};for(const s of A.sch){const r=E.res[s.k];if(r.o==='heil')continue;(by[s.fk]=by[s.fk]||[]).push([s,r])}
 for(const [fk,L] of Object.entries(by)){const F=seForce(fk),o=F.o;if(!o)continue;let ger=0,tot=0,totS=0;
  for(const [s,r] of L){const sh=seSchiff(s.k);if(r.o==='zerstoert'||r.o==='erobert'){if(F.kind==='fleet'){if(sh)(S.flost[o.id]=S.flost[o.id]||[]).push({i:sh.bi,name:sh.n,n:txt+(r.o==='erobert'?' · erobert':' · zerstört'),t,ts,sa:A.id})}
    else if(sh)(S.alost[o.id]=S.alost[o.id]||[]).push({sid:sh.sid,name:sh.n,crew:s.crew,n:txt+(r.o==='erobert'?' · erobert':' · zerstört'),t,ts,sa:A.id});
    ger+=r.crew.ger;tot+=r.crew.tot;const z=seZ()[s.zk];delete seZ()[s.zk];
    if(r.o==='erobert'){const ziel=r.ziel||(seAZiele(A)[0]||[])[0];r.ziel=ziel;if(ziel&&ziel.startsWith('sp:'))offen.push([ziel.slice(3),s]);else if(!ziel||!seAnfuegen(s,ziel))r.zielFehl=1;else if(z){const T=seForce(ziel);if(T.kind==='fleet')seZ()['fleet:'+T.id+'#'+s.n]=z}}}
   else if(r.o==='schaden'){const a=seZAkt(seZ()[s.zk]);seZ()[s.zk]={n:s.n,fk,R:a.R+r.bs.R,S:a.S+r.bs.S,C:a.C+r.bs.C,tag,sa:A.id};tot+=r.crew.tot;totS+=r.crew.tot}}
  if(F.kind==='fleet'){const d=ger-totS;if(d)(S.fcrew[o.id]=S.fcrew[o.id]||[]).push({d,n:txt+' · Besatzung ('+fmt(tot)+' tot'+(ger?', '+fmt(ger)+' gerettet':'')+')',t,ts,sa:A.id})}
  else{const d=totS-ger;if(d)(S.aloss[o.id]=S.aloss[o.id]||[]).push({d,n:txt+' · Besatzung',t,ts,sa:A.id})}
  const z=L.filter(([,r])=>r.o==='zerstoert').length,e=L.filter(([,r])=>r.o==='erobert').length,b=L.filter(([,r])=>r.o==='schaden').length;
  ins(v1mAdd('mil',(F.kind==='armada'?'Armada ':'Flotte ')+o.name+': '+[z?z+' zerstört':'',e?e+' erobert':'',b?b+' beschädigt':''].filter(Boolean).join(', ')+(tot?' · '+fmt(tot)+' Seeleute tot':'')+' · '+txt,true,{n:z+e,side:v1nSide(o),man:1,vid:false}))}
 E.tag=tag;E.jpt=jpt;E.gebucht=Date.now();A.status='gebucht';const B=seB(A.bid);if(B)B.status='beendet';
 for(const [ben,s] of offen){try{await seAnSpieler(ben,s);E.res[s.k].zielOk=1}catch(e){E.res[s.k].zielFehl=1;V1129.err='Bogen für '+sbSpName(ben)+' nicht angelegt: '+(e.message||e)}}
 const eigene=A.sch.filter(s=>s.s===A.sp),be=eigene.map(s=>[s,E.res[s.k]]).filter(([,r])=>r.o!=='heil'),bericht='Schiffsbericht – '+A.name+' ('+(A.ortN||'')+'): '+E.endeT+'. '+(be.length?'Eure Seite: '+be.map(([s,r])=>s.n+' '+({zerstoert:'zerstört',erobert:'erobert',schaden:'beschädigt'})[r.o]).join('; ')+'.':'Eure Seite ohne Schiffsverluste.');
 for(const ben of A.wuerfler){try{v1107Fl(ben,bericht)}catch(e){}}
 v7Dirty++;seCacheWeg();try{v99Refresh('Schiffs-Autoschlacht „'+A.name+'“ gebucht ('+nJ+' Journaleinträge)')}catch(e){}try{v1mRefresh()}catch(e){}seCacheWeg();sePubPlan();seRender()}
/* ---------------- Darstellung SL */
const SE_ERG={heil:'unversehrt',schaden:'beschädigt',zerstoert:'zerstört',erobert:'erobert'};
function seAAnsTxt(v){return v==null?'–':v==='ende'?'bis zum Schluss':'Rückzug nach Runde '+v}
function seASlKarte(A){const E=A.erg,sl=true;let h='<div class="sb-card lv-card se-card"><div class="sb-kopf"><b>'+esc(A.name)+'</b> · '+esc(A.ortN||'')+' · '+({offen:'Würfel und Ansagen offen',aufgeloest:'ausgewertet – buchen',gebucht:'gebucht'})[A.status]+' · '+esc(A.d)+'</div>';
 h+='<table class="wkl-table sb-t se-at"><thead><tr><th></th>'+A.seiten.map(s=>'<th><span class="lv-sw" style="background:'+seFarbe(s.c)+'"></span>'+esc(s.n)+(s.sp?' (Spieler)':'')+'</th>').join('')+'</tr></thead><tbody>'
  +'<tr><td>Schiffe</td>'+[0,1].map(i=>'<td>'+A.sch.filter(s=>s.s===i).length+'</td>').join('')+'</tr><tr><td>Kampfwert × Lage</td>'+[0,1].map(i=>'<td>'+fmt(A.sch.filter(s=>s.s===i).reduce((a,s)=>a+s.kw,0))+' × '+String(A.fak[i]).replace('.',',')+'</td>').join('')+'</tr>'
  +'<tr><td>W20</td>'+[0,1].map(i=>'<td>'+seAWuerfel(A,i).length+' / '+A.n[i]+'</td>').join('')+'</tr><tr><td>Ansage</td>'+[0,1].map(i=>'<td>'+seAAnsTxt(seAAnsage(A,i))+'</td>').join('')+'</tr></tbody></table>';
 if(A.status==='offen'){const opt=[['','– wählen –']].concat(Array.from({length:10},(_,j)=>[String(j+3),'Rückzug nach Runde '+(j+3)])).concat([['ende','bis zum Schluss']]);
  for(const i of [0,1]){const spSeite=i===A.sp&&A.wuerfler.length;if(spSeite){h+='<div class="sb-row">'+esc(A.seiten[i].n)+': '+A.wuerfler.map(b=>{const x=seASpS(b,A.id);return esc(sbSpName(b))+' '+((x&&x.w&&x.w.length)||0)+'/'+(A.verteil[b]||0)+' W20'+(b===A.ansager?(x&&x.ansage!=null?' · Ansage da':' · Ansage offen'):'')}).join(' · ')+' <button class="minor" data-sa="ansSL" data-id="'+A.id+'" data-s="'+i+'">Ansage durch SL</button></div>';if(A.ans[i]==null&&!V1129['ansSL'+A.id+i])continue}
   h+='<div class="sb-row se-sl-w">'+esc(A.seiten[i].n)+' (Spielleitung): Ansage <select data-sa="ans" data-id="'+A.id+'" data-s="'+i+'">'+opt.map(([v,l])=>'<option value="'+v+'"'+(String(A.ans[i]??'')===v?' selected':'')+'>'+l+'</option>').join('')+'</select>'
    +(spSeite?'':((A.wsl[i]||[]).length?' · W20: '+A.wsl[i].map(w=>w.v).join(', '):' · <button class="minor" data-sa="wApp" data-id="'+A.id+'" data-s="'+i+'">'+A.n[i]+' W20 in der App</button> <input type="text" data-sa="wT" data-id="'+A.id+'" data-s="'+i+'" placeholder="'+A.n[i]+' Werte vom Tisch" style="width:180px"> <button class="minor" data-sa="wTisch" data-id="'+A.id+'" data-s="'+i+'">Übernehmen</button>'))+'</div>'}
  h+='<div class="sb-row"><button class="minor" data-sa="weg" data-id="'+A.id+'">Autoschlacht verwerfen</button></div>'}
 if(E)h+=seAProtokoll(A,true);
 if(A.status==='aufgeloest'){const Z=seAZiele(A),J=sbJPunkte(),cur=(V1129.buch[A.id]||{}).jpt||(J[0]||[])[0];
  h+='<div class="v7sub">Buchung je Schiff (vor dem Buchen änderbar)</div><div class="sb-wrap se-buch" data-id="'+A.id+'"><table class="wkl-table sb-t se-t"><thead><tr><th>Seite</th><th>Schiff</th><th>Typ</th><th>Ergebnis</th><th>Rumpf</th><th>Segel</th><th>Crew</th><th>Besatzung</th><th>Prise an</th></tr></thead><tbody>'
   +A.sch.slice().sort((x,y)=>(((E.res[x.k]||{}).o||'heil')==='heil')-(((E.res[y.k]||{}).o||'heil')==='heil')||x.s-y.s).map(s=>{const r=E.res[s.k]||{o:'heil',bs:{R:0,S:0,C:0}},c=seACrew(s,r.o,r.bs);return '<tr><td><span class="lv-sw" style="background:'+seFarbe(A.seiten[s.s].c)+'"></span></td><td>'+esc(s.n)+'</td><td>'+seIcon(s.typ,s.gr)+' '+esc(seTypN(s.typ))+' · '+SE_GR[s.gr]+'</td><td><select data-sab="o" data-k="'+esc(s.k)+'">'+Object.entries(SE_ERG).map(([k,l])=>'<option value="'+k+'"'+(r.o===k?' selected':'')+'>'+l+'</option>').join('')+'</select></td>'
    +['R','S','C'].map(k=>'<td><input type="number" min="0" max="'+(s.max[k]-1)+'" data-sab="bs'+k+'" data-k="'+esc(s.k)+'" value="'+(r.bs[k]||0)+'" style="width:46px"> <small>/'+s.max[k]+'</small></td>').join('')
    +'<td><small>'+fmt(s.crew)+(c.tot?' · '+fmt(c.tot)+' tot':'')+(c.ger?' · '+fmt(c.ger)+' gerettet':'')+(c.gef?' · gefangen':'')+'</small></td><td>'+(r.o==='erobert'?'<select data-sab="ziel" data-k="'+esc(s.k)+'">'+Z.map(([k,l])=>'<option value="'+esc(k)+'"'+(r.ziel===k?' selected':'')+'>'+esc(l)+'</option>').join('')+'</select>':'')+'</td></tr>'}).join('')+'</tbody></table></div>'
   +'<div class="sb-row">Journalpunkt <select data-sa="jpt" data-id="'+A.id+'">'+J.map(([id,l])=>'<option value="'+esc(id)+'"'+(id===cur?' selected':'')+'>'+esc(l)+'</option>').join('')+'</select> <button data-sa="buchen" data-id="'+A.id+'">Buchen</button> <span class="sum-note">Zerstörte und eroberte Schiffe verlassen ihre Flotte (Verlustliste), Besatzung wird verrechnet, Schäden setzen sich nach Spieltagen instand (Rumpf nur Werft).</span></div>'}
 return h+'</div>'}
function seAProtokoll(A,sl){const E=A.erg;if(!E)return '';const nm=i=>A.seiten[i].n;
 let h='<div class="sb-erg">'+esc(E.endeT)+' · Rundensiege '+esc(nm(0))+' '+E.sieg[0]+', '+esc(nm(1))+' '+E.sieg[1]+'</div>';
 h+='<table class="wkl-table sb-t"><thead><tr><th></th><th>'+esc(nm(0))+'</th><th>'+esc(nm(1))+'</th></tr></thead><tbody>'+(sl?'<tr><td>Kampfwert</td><td>'+fmt(E.kw[0])+'</td><td>'+fmt(E.kw[1])+'</td></tr>':'')+'<tr><td>Kampfbonus</td><td>+'+sbNum(E.bonus[0],1)+'</td><td>+'+sbNum(E.bonus[1],1)+'</td></tr><tr><td>Rückzugsbonus (Ø MP-Regeneration '+sbNum(E.reg[0],1)+' / '+sbNum(E.reg[1],1)+')</td><td>'+sbSg(E.rz[0])+'</td><td>'+sbSg(E.rz[1])+'</td></tr><tr><td>Ansage</td><td>'+seAAnsTxt(E.ansage[0])+'</td><td>'+seAAnsTxt(E.ansage[1])+'</td></tr><tr><td>Verluste (Anteil Kampfwert)</td><td>'+sbNum(E.verl[0]*100,0)+' %</td><td>'+sbNum(E.verl[1]*100,0)+' %</td></tr></tbody></table>';
 h+='<div class="v7sub">Würfel</div>'+[0,1].map(i=>'<div class="sb-wl"><b>'+esc(nm(i))+':</b> '+sbWHtml(E.wuerfel[i])+'</div>').join('')+'<div class="v7sub">Runden</div>'+sbRundenHtml({runden:E.runden}).replace(/Widerstand/g,esc(nm(0))).replace(/Gegenseite/g,esc(nm(1)));
 if(A.status==='gebucht'||!sl){h+='<div class="v7sub">Ergebnis je Schiff</div>'+[0,1].map(i=>{const L=(A.sch||[]).filter(s=>s.s===i),c={};for(const s of L){const r=(E.res||{})[s.k];if(r&&r.o!=='heil')c[r.o]=(c[r.o]||0)+1}
  const det=(sl||i===A.sp)&&L[0]&&L[0].n!=null;return '<div class="sb-wl"><b>'+esc(nm(i))+':</b> '+(det?L.map(s=>{const r=(E.res||{})[s.k]||{o:'heil'};return r.o==='heil'?'':esc(s.n)+' '+SE_ERG[r.o]+(r.o==='schaden'?' ('+['R','S','C'].filter(k=>r.bs[k]).map(k=>({R:'Rumpf',S:'Segel',C:'Crew'})[k]+' '+r.bs[k]).join(', ')+')':'')+(r.o==='erobert'&&sl&&r.ziel?' → '+esc(r.ziel.startsWith('sp:')?'Bogen '+sbSpName(r.ziel.slice(3)):seForceN(r.ziel))+(r.zielFehl?' (nicht angelegt)':''):'')}).filter(Boolean).join(' · ')||'keine Verluste':Object.entries(c).map(([k,n])=>n+' '+SE_ERG[k]).join(' · ')||'keine Verluste')+'</div>'}).join('')}
 return h}
function seAListeHtml(){const L=seA().slice().reverse();if(!L.length)return '<p class="sum-note">Noch keine Schiffs-Autoschlacht. Anlegen: Rechtsklick „Schiffskampf Auto“ oder im Unterreiter Gefecht „Als Autoschlacht auswerten“.</p>';
 return L.map(A=>A.status==='gebucht'?'<details class="sb-card"><summary>'+esc(A.name)+' · gebucht · '+esc((A.erg||{}).endeT||'')+'</summary>'+seASlKarte(A)+'</details>':seASlKarte(A)).join('')}
function seZustHtml(){const Z=seZ(),R=seAR(),rows=[];for(const [zk,z] of Object.entries(Z)){const a=seZAkt(z);if(!(a.R||a.S||a.C)){delete Z[zk];continue}rows.push([zk,z,a])}
 let h='<p class="v911-note">'+esc((R.texte||{}).zustand||'')+'</p>';if(!rows.length)return h+'<p class="sum-note">Keine beschädigten NSC-Schiffe.</p>';
 return h+'<div class="sb-wrap"><table class="wkl-table sb-t se-t"><thead><tr><th>Schiff</th><th>Flotte/Armada</th><th>Rumpf</th><th>Segel</th><th>Crew</th><th>seit Spieltag</th><th></th></tr></thead><tbody>'+rows.map(([zk,z,a])=>'<tr><td>'+esc(z.n)+'</td><td>'+esc(z.fk?seForceN(z.fk):zk.split('#')[0])+'</td><td>'+a.R+'</td><td>'+a.S+'</td><td>'+a.C+'</td><td>'+(z.tag||'')+'</td><td>'+(a.R?'<button class="minor" data-sz="werft" data-k="'+esc(zk)+'">Rumpf in der Werft repariert</button> ':'')+'<button class="minor" data-sz="weg" data-k="'+esc(zk)+'">Ganz instand</button></td></tr>').join('')+'</tbody></table></div>'}
/* Spieler */
function seASpKarte(A){const ich=v1095Ich(),E=A.erg,x=seASpS(ich,A.id)||{},n=(A.verteil||{})[ich]||0,i=A.sp;let h='<div class="sb-card lv-card se-card"><div class="sb-kopf"><b>'+esc(A.name)+'</b> · Schiffs-Autoschlacht · '+esc(A.ortN||'')+' · '+({offen:'offen',aufgeloest:'ausgewertet',gebucht:'abgeschlossen'})[A.status]+'</div>';
 [0,1].forEach(j=>{const S=A.seiten[j];h+='<div class="lv-side" style="--c:'+seFarbe(S.c)+'"><div class="v7sub">'+esc(S.n)+(j===i?' · eure Seite':'')+' · '+(A.anz||[])[j]+' Schiffe</div><div class="sum-note">'+esc(((A.typen||[])[j]||[]).join(' · '))+'</div></div>'});
 if(A.status==='offen'&&(n||A.ansager===ich)){const ans=x.ansage,opt=Array.from({length:10},(_,j)=>j+3);
  if(A.ansager===ich)h+='<div class="sb-row">'+(ans!=null?'Deine Ansage: <b>'+seAAnsTxt(ans)+'</b>':'Deine verdeckte Ansage: <select id="seAns_'+A.id+'">'+opt.map(r=>'<option value="'+r+'">Rückzug nach Runde '+r+'</option>').join('')+'<option value="ende">bis zum Schluss</option></select> <button data-sas="ans" data-id="'+A.id+'">Festlegen</button>')+'</div>';
  if(n)h+='<div class="sb-row">'+((x.w&&x.w.length)?'Deine W20: <b>'+x.w.map(w=>w.v).join(', ')+'</b>':'Du würfelst <b>'+n+' W20</b>: <button data-sas="app" data-id="'+A.id+'">In der App würfeln</button> <input type="text" id="seTw_'+A.id+'" placeholder="'+n+' Werte vom Tisch" style="width:160px"> <button class="minor" data-sas="tisch" data-id="'+A.id+'">Übernehmen</button>')+'</div>'}
 else if(A.status==='offen')h+='<p class="sum-note">Die Würfel dieser Schlacht liegen bei anderen Spielern bzw. der Spielleitung.</p>';
 if(E)h+=seAProtokoll(A,false);return h+'</div>'}
function seAPub(A){const E=A.erg,o={id:A.id,name:A.name,ortN:A.ortN,status:A.status,d:A.d,seiten:A.seiten,sp:A.sp,n:A.n,verteil:A.verteil,ansager:A.ansager,wuerfler:A.wuerfler,
 anz:[0,1].map(i=>A.sch.filter(s=>s.s===i).length),typen:[0,1].map(i=>{const c={};for(const s of A.sch.filter(s=>s.s===i)){const k=seTypN(s.typ)+' · '+SE_GR[s.gr];c[k]=(c[k]||0)+1}return Object.entries(c).sort((a,b)=>b[1]-a[1]).map(([k,n])=>n+' × '+k)})};
 if(E){o.erg={endeT:E.endeT,sieg:E.sieg,bonus:E.bonus,rz:E.rz,reg:E.reg,ansage:E.ansage,verl:E.verl,wuerfel:E.wuerfel,runden:E.runden,res:{}};o.sch=A.sch.map(s=>s.s===A.sp?{k:s.k,s:s.s,n:s.n}:{k:'g'+seHash(s.k),s:s.s});
  for(const s of A.sch){const r=E.res[s.k];if(!r)continue;o.erg.res[s.s===A.sp?s.k:'g'+seHash(s.k)]={o:r.o,bs:r.bs}}}return o}
sePubWrite=async function(){if(sbMode()!=='sl')return;const D=sbD();const L=(D.se||[]).filter(b=>b.status!=='beendet'&&b.status!=='auto').map(sePubB),AL=(D.seA||[]).filter(a=>a.status!=='gebucht'||Date.now()-((a.erg||{}).gebucht||0)<14*864e5).map(seAPub);
 try{await v1097Mod(V1115_T,SE_PUB,sbTok(),()=>({v:1,t:Date.now(),b:L,a:AL}),'Schiffskampf · Spielleitung');V1128.err=''}catch(e){V1128.err='Schiffskampf nicht veröffentlicht: '+(e.message||e)}};
{const _p=sePubB;sePubB=function(B){const o=_p.apply(this,arguments);for(const x of o.schiffe||[])if(x.bog){const b=seBogen(B,x.k);if(b&&b.zust)x.bog.zust=b.zust}return o}}
/* ---------------- Oberreiter: Unterreiter Autoschlacht und Schäden */
seHtml=function(){const R=seR();if(!R||!v1086Sys())return '<p>Keine Daten für den Schiffskampf.</p>';let h=V1128.err?'<p class="sb-err">'+esc(V1128.err)+'</p>':'';if(V1129.err)h+='<p class="sb-err">'+esc(V1129.err)+'</p>';
 if(sbSl()){const L=seL().filter(b=>b.status!=='beendet'&&b.status!=='auto'),sub=V1128.sub;h+='<p class="v911-note">'+esc(R.texte.sl)+(sbMode()==='sl'?'':' Ohne SL-Schlüssel nur lokal – Spieler sehen nichts.')+'</p>';
  const offA=seA().filter(a=>a.status!=='gebucht').length,nZ=Object.keys(seZ()).length;
  if(L.length&&(!seB(V1128.sel)||seB(V1128.sel).status==='beendet'||seB(V1128.sel).status==='auto'))V1128.sel=L[L.length-1].id;
  if(L.length)h+='<div class="lv-liste">'+L.map(b=>'<button class="'+(b.id===V1128.sel?'on':'')+'" data-se="sel" data-id="'+b.id+'">'+esc(b.name)+' <small>'+(b.art==='auto'?'Auto · ':'')+seStatusT(b.status)+'</small></button>').join('')+'</div>';
  h+='<div class="v911-modes se-sub">'+[['gef','Gefecht'],['flotte','Flotte'],['spans','Spieleransicht'],['auto','Autoschlacht'+(offA?' ('+offA+')':'')],['zust','Schäden'+(nZ?' ('+nZ+')':'')]].map(([k,n])=>'<button data-se="sub" data-v="'+k+'" class="'+(sub===k?'on':'')+'">'+n+'</button>').join('')+'</div>';
  if(sub==='auto')return h+seAListeHtml();if(sub==='zust')return h+seZustHtml();
  if(!L.length)return h+'<p class="sum-note">Kein Schiffskampf in Vorbereitung.</p>';const B=seB(V1128.sel);
  return h+(sub==='flotte'?seFlotteHtml(B):sub==='spans'?seSpAnsHtml(B):seSlForm(B))}
 if(!sbOnline())return h+'<p class="v911-note">Schiffskämpfe erscheinen im Web-Atlas nach der Anmeldung.</p>';
 const L=seL().filter(b=>b.status!=='beendet'),A=seA().filter(a=>a.status!=='gebucht'||true);h+='<p class="v911-note">'+esc(R.texte.sp)+'</p>';const ich=v1095Ich();
 if(A.length)h+='<div class="v7sub">Schiffs-Autoschlachten</div><p class="sum-note">'+esc((seAR().texte||{}).sp||'')+'</p>'+A.slice().reverse().map(seASpKarte).join('');
 return h+(L.length?L.map(P=>seSpKarte(P,ich,(V1086&&V1086.list)||[],false)).join(''):(A.length?'':'<p class="sum-note">Zurzeit kein Schiffskampf.</p>'))};
{const _f=seSlForm;seSlForm=function(B){let h=_f.apply(this,arguments);if(!B||B.status!=='vorbereitung')return h;const blk=seANeuForm(B);if(B.art==='auto'){const k=h.indexOf('<div class="v7sub">Spielerschiffe');return k>0?h.slice(0,k)+blk+h.slice(k):h+blk}const k=h.indexOf('<div class="sb-row lv-fuss">');return k>0?h.slice(0,k)+blk+h.slice(k):h+blk}}
/* ---------------- Online: SL liest Würfel und Meldungen, Spieler schreiben */
seSlTick=async function(){const D=sbD();if(sbMode()!=='sl')return false;const prep=(D.se||[]).some(b=>b.status==='vorbereitung'),auf=(D.seA||[]).some(a=>a.status==='offen');if(!prep&&!auf)return false;let L;try{L=await swDir(V1115_T,'schlachten')}catch(e){return false}let n=0,w=0;
 for(const f of L){const m=/^(.+)\.json$/.exec(f.name||'');if(!m||m[1]==='sl'||m[1]==='live'||f.type==='dir')continue;if(V1128.shas[f.name]===f.sha)continue;try{const o=await sbGet('schlachten/'+f.name);V1128.shas[f.name]=f.sha;if(o&&o.se&&prep)n+=seUebernehmen(m[1],o.se);if(o&&o.sa){V1129.sa[m[1]]=o.sa;w++}}catch(e){}}
 let fertig=0;for(const A of D.seA||[])if(seAKomplett(A)){seAAuswerten(A);fertig++}
 if(n||fertig){v7Dirty++;await sePubWrite();status(fertig?'Schiffs-Autoschlacht ausgewertet – Ergebnis prüfen und buchen.':'Schiffsmeldungen der Spieler übernommen ('+n+') – bitte bestätigen und Arbeitsstand speichern.')}return n>0||w>0||fertig>0};
async function seSaSchreiben(id,fn){const ich=v1095Ich();await v1097Mod(V1115_T,'schlachten/'+ich+'.json',sbTok(),o=>{o=o&&o.b?o:{v:1,b:{}};o.sa=o.sa||{};const x=o.sa[id]=o.sa[id]||{};fn(x);o.t=Date.now();return o},'Schiffs-Autoschlacht · '+v1095Wer())}
async function seSpLesen(){const ich=v1095Ich();if(!ich)return;try{const o=await sbGet('schlachten/'+ich+'.json');if(o&&o.sa)V1129.sa[ich]=o.sa}catch(e){}}
{const _l=seSpLaden;seSpLaden=async function(){const r=await _l.apply(this,arguments);if((seA()||[]).some(a=>a.status==='offen'))await seSpLesen();return r}}
async function seASpAktion(d){const A=seAB(d.id),ich=v1095Ich();if(!A||A.status!=='offen'||!ich)return;
 try{if(d.sas==='ans'){const el=$('seAns_'+A.id);if(!el)return;const v=el.value;await seSaSchreiben(A.id,x=>{if(x.ansage==null)x.ansage=v});status('Ansage festgelegt.')}
  else{const n=(A.verteil||{})[ich]||0;if(!n)return;let L;if(d.sas==='app')L=Array.from({length:n},()=>({v:swRnd(20),q:'app',t:Date.now()}));else{const v=sbParse(($('seTw_'+A.id)||{}).value,n);if(!v){status('Genau '+n+' Werte von 1 bis 20 eintragen.',true);return}L=v.map(x=>({v:x,q:'tisch',t:Date.now()}))}
   await seSaSchreiben(A.id,x=>{if(!x.w||!x.w.length)x.w=L});status('Würfel eingetragen: '+L.map(x=>x.v).join(', '))}
  await seSpLesen()}catch(e){status('Speichern nicht möglich: '+(e.message||e),true)}seRender()}
/* ---------------- Bedienung SL (Autoschlacht, Schäden) */
async function seASlAktion(d,el){const a=d.sa;if(a==='wf'||a==='ans'&&!d.id||a==='fak'){const B=seB(V1128.sel);if(!B)return;const N=V1129.neu[B.id]||(V1129.neu[B.id]={wf:[],ans:'',fak:[1,1]});
  if(a==='wf'){const s=new Set(N.wf);el.checked?s.add(el.value):s.delete(el.value);N.wf=[...s]}else if(a==='ans')N.ans=el.value;else N.fak[+d.s]=+el.value;return seRender()}
 if(a==='start'){const B=seB(d.id);if(B)seAStart(B);return}
 const A=seAB(d.id);if(!A)return;
 if(a==='jpt'){(V1129.buch[A.id]=V1129.buch[A.id]||{}).jpt=el.value;return}
 if(a==='ans'){A.ans[+d.s]=el.value===''?null:el.value;v7Dirty++}
 else if(a==='ansSL'){V1129['ansSL'+A.id+d.s]=1}
 else if(a==='wApp'){A.wsl[+d.s]=Array.from({length:A.n[+d.s]},()=>({v:swRnd(20),q:'app'}));v7Dirty++}
 else if(a==='wTisch'){const inp=el.parentNode.querySelector('[data-sa="wT"]'),v=sbParse(inp&&inp.value,A.n[+d.s]);if(!v){status('Genau '+A.n[+d.s]+' Werte von 1 bis 20 eintragen.',true);return}A.wsl[+d.s]=v.map(x=>({v:x,q:'tisch'}));v7Dirty++}
 else if(a==='weg'){const D=sbD();D.seA=(D.seA||[]).filter(x=>x.id!==A.id);const B=seB(A.bid);if(B){B.status='vorbereitung';delete B.auto}v7Dirty++;sePubPlan();status('Autoschlacht verworfen; der Schiffskampf ist wieder in Vorbereitung.');return seRender()}
 else if(a==='buchen'){await seABuchen(A);return}
 if(seAKomplett(A)){seAAuswerten(A);status('Schiffs-Autoschlacht ausgewertet – Ergebnis prüfen und buchen.')}sePubPlan();seRender()}
document.addEventListener('click',e=>{if(typeof V1M==='undefined'||V1M.top!=='schiffskampf')return;const b=e.target.closest&&e.target.closest('button[data-sa],button[data-sas],button[data-sz]');if(!b)return;e.preventDefault();e.stopPropagation();const d=b.dataset;
 if(d.sas)return seASpAktion(d);if(d.sz){const Z=seZ(),z=Z[d.k];if(z){if(d.sz==='werft'){const a=seZAkt(z);Z[d.k]=Object.assign(z,{R:0,S:a.S,C:a.C,tag:sbTag()})}else delete Z[d.k];v7Dirty++;seCacheWeg();sePubPlan();seRender()}return}seASlAktion(d,b)},true);
document.addEventListener('change',e=>{if(typeof V1M==='undefined'||V1M.top!=='schiffskampf')return;const t=e.target,d=t.dataset||{};if(d.sa&&t.tagName!=='BUTTON'&&d.sa!=='wT'){e.stopPropagation();V1128.pend=false;seASlAktion(d,t);return}
 if(d.sab){const A=seAB((t.closest('.se-buch')||{}).dataset.id);if(!A||!A.erg)return;const r=A.erg.res[d.k]=A.erg.res[d.k]||{o:'heil',bs:{R:0,S:0,C:0}};if(d.sab==='o')r.o=t.value;else if(d.sab==='ziel')r.ziel=t.value;else{const s=A.sch.find(x=>x.k===d.k);r.bs[d.sab.slice(2)]=Math.max(0,Math.min(s.max[d.sab.slice(2)]-1,Math.round(+t.value||0)))}if(r.o==='schaden'&&!(r.bs.R||r.bs.S||r.bs.C))r.bs.R=1;v7Dirty++;V1128.pend=false;seRender()}},true);
/* ---------------- Korrekturen: Flottenliste, Festungsvorlagen im Quadratraster */
{const css=document.createElement('style');css.textContent='.se-t td:last-child{white-space:nowrap}.se-t td button{display:inline-block;width:auto}.se-at td,.se-at th{text-align:left!important}.se-an{margin:8px 0}.se-sl-w input{width:auto}';document.head.appendChild(css)}
function seHexZuQ(n){for(let r=0;r<12;r++)if(1+3*r*(r+1)===n)return (2*r+1)*(2*r+1);return n}
{const _s=fdSeite;fdSeite=function(){_s.apply(this,arguments);if(!seQ())return;const el=$('fdSide');if(!el)return;el.querySelectorAll('.fd-n,option').forEach(x=>{const t=x.textContent,u=t.replace(/\(mindestens (\d+) Felder\)/,(m,n)=>'(mindestens '+seHexZuQ(+n)+' Felder)').replace(/\(ab (\d+)( Felder)?\)/,(m,n,f)=>'(ab '+seHexZuQ(+n)+(f||'')+')');if(u!==t)x.textContent=u})}}
{const _u=fdUp;fdUp=function(ev){const E=fdE(),vorl=E&&seQ()&&!E.mode&&!E.nur&&(E.tool==='vorl'||(E.tool==='ob'&&fdVorlTyp(E.ter)));const B=vorl?lvB(E.bid):null,n0=B?Object.keys(fdF(B).ob||{}).length:0;const r=_u.apply(this,arguments);if(B&&Object.keys(fdF(B).ob||{}).length>n0+1)try{status('Anlage gesetzt ('+(Object.keys(fdF(B).ob).length-n0)+' Bauteile) – alle Stücke einzeln änderbar.')}catch(e){}return r}}
setTimeout(()=>{seCacheWeg();try{if(V1M.top==='schiffskampf')seRender()}catch(e){}},2600);
