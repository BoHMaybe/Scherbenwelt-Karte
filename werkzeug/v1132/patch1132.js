
/* ===== V11.32 · Schiffskampf Etappe 5: Angriff, Salve, Schaden, Zustände, Reaktionen, Entern, Rammen, Minen, Geschützgebäude, Angriffsmanöver ===== */
const V1132={seq:0};
const SE_SN={R:'Rumpf',S:'Segel',C:'Crew'},SE_SI={R:0,S:1,C:2},SE_PN={B:'Bug',BM:'Bugmitte',BB:'Backbord',SB:'Steuerbord',H:'Heck'};
/* Waffenplätze: Schlüssel = Position + Klasse + Nr. (z. B. BM0 = Bug, M-Waffe; BMS0 = Bugmitte, S-Waffe) */
function seKSlotPos(key){const m=/^(BM|BB|SB|B|H)([SML])\d+$/.exec(key||'');return m?m[1]:''}
function seKWaffen(s,pos){return Object.entries((s&&s.waffen)||{}).filter(([kk,n])=>n&&(!pos||seKSlotPos(kk)===pos)).map(([kk,n])=>({kk,n,w:v1086W(n),pos:seKSlotPos(kk)})).filter(x=>x.w)}
function seKE(w){return String((w&&w.e)||'')}
function seKTeile(w){return seKE(w).split(';').map(x=>x.trim()).filter(Boolean)}
function seKHaupt(w){return seKTeile(w).filter(x=>!/^(Fläche|Springt)/.test(x)).join('; ')}
function seKAnz(w){const m=/(\d) Angriffe/.exec(seKE(w));return m?+m[1]:1}
function seKWurf(str,x2){const m=/^(\d+)W(\d+)$/.exec(String(str||'').trim());if(!m)return {s:0,t:''};const n=+m[1]*(x2?2:1);let s=0;for(let i=0;i<n;i++)s+=swRnd(+m[2]);return {s,t:n+'W'+m[2]}}
function seKSumme(L,x2){let s=0;const t=[];for(const d of L){if(d==null||d==='')continue;if(typeof d==='number'){s+=d;t.push((d>=0?'+':'')+d);continue}const r=seKWurf(d,x2);s+=r.s;t.push(r.t)}return {s,t:t.join(' + ')}}
function seKW20(x){const v=Math.round(+x||0);return v>=1&&v<=20?{w:v,q:'Tisch'}:{w:swRnd(20),q:'App'}}
function seKZahlT(x){if(x===''||x==null)return null;const v=Math.round(+x);return isFinite(v)&&v>=0?v:null}
function seKTokB(B,k){return seTeiln(B).find(t=>t.k===k)||null}
function seKZellenK(B,k){const t=seKTokB(B,k),p=(B.pos||{})[k];return t&&p?seZellen(p,seLen(t)):[]}
function seKDist(Z1,Z2){let d=1e9;for(const a of Z1)for(const b of Z2)d=Math.min(d,Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1])));return d}
function seKAktiv(B,k){const st=(B.lauf.s||{})[k];return !!st&&!st.weg&&!st.erob&&!!(B.pos||{})[k]}
function seKGKarte(B){const m=new Map();for(const t of seTeiln(B))m.set('g'+seHash(t.k),t.k);return m}
function seKKlar(B,z){if(typeof z!=='string')return z;if(/^g[0-9a-z]+$/.test(z)){const m=seKGKarte(B);return m.get(z)||z}return z}
/* Waffe eines Schiffs oder eines Gebäudes; Ziele 'b:c,r' sind Gebäude */
function seKIstGeb(z){return typeof z==='string'&&z.startsWith('b:')}
function seKGebZelle(z){return z.slice(2).split(',').map(Number)}
function seKGebAlle(B){return seKGebF(fdF(B),B.lauf)}
function seKGebF(F,L){const T=seMit(()=>fdT()),out=[];for(const [k,o] of Object.entries(F.ob||{})){const t=T[o.t];if(!t||!t.geb)continue;const gw=+(o.gw??t.gw??0);if(!gw)continue;const [c,r]=fdPar(k);const key='b:'+c+','+r;const g=((L&&L.geb)||{})[key]||{lp:gw*10,weg:0};out.push({k:key,c,r,o,t,gw,n:t.n,hs:+(o.hs??0),wf:o.wf||[],g})}return out}
function seKGebSt(B,key){const L=B.lauf;L.geb=L.geb||{};if(!L.geb[key]){const g=seKGebAlle(B).find(x=>x.k===key);if(!g)return null;L.geb[key]={lp:g.gw*10,weg:0}}return L.geb[key]}

/* ---------------- Zustände (Schlüssel z_* in st.m; e = Ende nach dem Zug Nr. e des Schiffs) */
function seKMkSt(B,k){const st=B.lauf.s[k];if(st)st.m=st.m||{};return st}
function seKZust(B,k,art,o){o=o||{};const st=seKMkSt(B,k);if(!st||st.weg||st.erob)return '';const s=seBogen(B,k)||{},M=seKMods(s),typ=s.typ,e=(st.zuege||0)+1+(o.plus||0),m=st.m;
 switch(art){
  case 'brand':{const cap=(typ==='feuerfregatte'||M.includes('Brandschutzglyphen'))?1:3,n=Math.min(cap,((m.z_brand||{}).n||0)+(o.n||1));if(n<=0)return '';m.z_brand={t:'Brand '+n+' ('+n+'W6 Segel und Rumpf je Runde)',n,bis:'gefecht'};return 'Brand '+n}
  case 'leck':if(typ==='wertgutfrachter'||M.includes('Lecksiegel-Glyphen'))return '';m.z_leck={t:'Leck (1W8 Rumpf je Runde)',bis:'gefecht'};return 'Leck'
  case 'mark':{if(M.includes('Lichtschlucker-Lack'))return '';const v=Math.max(o.v||2,(m.z_mark||{}).v||0);m.z_mark={t:'Markiert: Angriffe gegen das Schiff +'+v,v,bis:'runde'};return 'Markiert'}
  case 'nebel':{const n=Math.max(o.n||1,(m.z_nebel||{}).n||0);m.z_nebel={t:'Benebelt ('+n+' Rd.): Angriffe −2',n,bis:'gefecht'};return 'Benebelt '+(o.n||1)}
  case 'bremse':m.z_bremse={t:'Gebremst: Fahrt +1 MP je Feld',e,bis:'gefecht'};return 'Gebremst'
  case 'blend':if(M.includes('Lichtschlucker-Lack'))return '';m.z_blend={t:'Geblendet: eigene Angriffe −2',e,bis:'gefecht'};return 'Geblendet'
  case 'ersch':m.z_ersch={t:'Erschüttert: Regeneration −2 im nächsten Zug',bis:'gefecht'};return 'Erschüttert'
  case 'verstr':m.z_verstr={t:'Verstrickt: Crew-Aktionen +1 MP',e,bis:'gefecht'};return 'Verstrickt'
  case 'dreh':m.z_dreh={t:'Drehsperre: keine Wende',e,bis:'gefecht'};return 'Drehsperre'
  case 'stoer':m.z_stoer={t:'Störung: Module „'+o.kat+'“ ohne Wirkung',kat:o.kat,e,bis:'gefecht'};return 'Störung ('+o.kat+')'
  case 'bann':m.z_bann={t:'Bannbruch: Schutzfelder und Puffer erloschen',e,bis:'gefecht'};return 'Bannbruch'
  case 'bresche':{const n=Math.min(4,((m.z_bresche||{}).n||0)+(o.n||1));m.z_bresche={t:'Enterbresche: Enterabwehr −'+n,n,e,bis:'gefecht'};return 'Enterbresche '+(o.n||1)}
  case 'haft':{const h=m.z_haft||{t:'Haftmine am Rumpf (zündet zu Beginn des nächsten Zugs)',d:[],bis:'gefecht'};h.d.push(o.d);m.z_haft=h;return 'Haftmine'}
 }return ''}
function seKVerhaken(B,a,b){const L=B.lauf;for(const [x,y] of [[a,b],[b,a]]){const st=seKMkSt(B,x);if(!st)continue;const f=st.m.fest||{t:'Verhakt (Festhalten)',mit:[],bis:'gefecht'};if(!f.mit.includes(y))f.mit.push(y);f.t='Verhakt (Festhalten, '+f.mit.length+')';st.m.fest=f}}
function seKLoesen(B,a,nur){const L=B.lauf,st=L.s[a];const f=((st||{}).m||{}).fest;if(!f)return [];const weg=nur?f.mit.filter(y=>y===nur):f.mit.slice();
 for(const y of weg){const o=((L.s[y]||{}).m||{}).fest;if(o){o.mit=o.mit.filter(z=>z!==a);if(!o.mit.length)delete L.s[y].m.fest;else o.t='Verhakt (Festhalten, '+o.mit.length+')'}}
 f.mit=f.mit.filter(y=>!weg.includes(y));if(!f.mit.length)delete st.m.fest;else f.t='Verhakt (Festhalten, '+f.mit.length+')';return weg}
function seKVerhakt(L,a,b){const f=(((L.s||{})[a]||{}).m||{}).fest;return !!f&&f.mit.includes(b)}
function seKImNebel(A,k){const st=A.st[k]||{},Z=A.pos[k]&&seKTok(A,k)?seZellen(A.pos[k],seLen(seKTok(A,k))):[];return !!((st.m||{}).z_nebel)||Z.some(([c,r])=>seKFl(A,c,r)==='nebelbank')}
/* Störung: Module der gestörten Kategorie wirken im Gefecht nicht */
{const _w=seKWerte;seKWerte=function(A,k){const W=_w.apply(this,arguments);if(!W)return W;const z=((W.st||{}).m||{}).z_stoer;if(z)W.M=W.M.filter(n=>{const m=v1086M(n);return !m||m.k!==z.kat});return W}}
/* Gebremst, Drehsperre, Rammen-Hinweis */
{const _f=seKFahrt;seKFahrt=function(A,k,n,opt){const r=_f.apply(this,arguments);if(r&&!r.ok&&/Feld besetzt/.test(r.f||''))r.f='Feld besetzt – Rammen über den Knopf „Rammen“.';
 if(r&&r.ok&&!(opt&&opt.fix!=null)&&(((A.st[k]||{}).m||{}).z_bremse)){r.cost+=r.wege.length;for(const w of r.wege)w.x+=1}return r}}
{const _w=seKWende;seKWende=function(A,k,ri){if((((A.st[k]||{}).m||{}).z_dreh))return {ok:false,f:'Drehsperre.'};return _w.apply(this,arguments)}}
function seKReihe(B){const L=B.lauf;return (L.phase==='ueb'?L.uord:L.ord).filter(k=>{const st=L.s[k]||{};return !st.weg&&!st.erob&&(B.pos||{})[k]})}

/* ---------------- Schaden (Durchschlag, Bruchschlag, Schildpuffer, Eroberung, Wrack) */
function seKSchaden(B,k,sys,n,quelle,o){o=o||{};const L=B.lauf,st=L.s[k];if(!st||st.weg||st.erob)return 0;const v=v1086Calc(seBogen(B,k));let rest=Math.max(0,Math.round(+n||0));let x=seKName(B,k)+': '+rest+' '+SE_SN[sys]+'-Schaden ('+quelle+')';
 if(sys==='R'&&st.puffer>0&&!(st.m||{}).z_bann&&rest>0){const a=Math.min(st.puffer,rest);st.puffer-=a;rest-=a;x+=' – Schildpuffer fängt '+a+' ab'+(st.puffer?'':' (erloschen)')}
 const mx=v['bs'+sys],lp=v['lp'+sys],bs0=st.bs[sys];
 while(rest>0&&st.bs[sys]<mx){if(rest>=st.lp[sys]){rest-=st.lp[sys];st.bs[sys]++;st.lp[sys]=st.bs[sys]>=mx?0:lp;if(!o.dsch)break}else{st.lp[sys]-=rest;rest=0}}
 if(o.bruch&&st.bs[sys]<mx){st.bs[sys]++;st.lp[sys]=st.bs[sys]>=mx?0:lp;x+=' – Bruchschlag'}
 if(st.bs[sys]>bs0)x+=' – Bruchstufe '+st.bs[sys]+(st.bs[sys]>=mx?' (ausgefallen)':'');
 if(sys==='C'&&st.bs.C>bs0)seKSeele(B,k);
 if(sys==='C'&&st.bs.C>=v.bsC&&o.enter!=null&&!st.erob){st.erob=1;st.erobS=o.enter;seKLog(B,x+' – das Schiff ist erobert',k);seKRaus(B,k,'erob');return 1}
 const aus=['R','S','C'].filter(s=>st.bs[s]>=v['bs'+s]).length,sum=st.bs.R+st.bs.S+st.bs.C;
 if(aus>=2||sum>=v.zs){st.weg=1;x+=' – das Schiff ist zerstört (Wrack)';seKLog(B,x,k);seKRaus(B,k,'weg');return 1}
 seKLog(B,x,k);return 1}
function seKRaus(B,k,art){const L=B.lauf;seKLoesen(B,k);if(art==='weg'||art==='selbst'){const F=fdF(B),Z=seKZellenK(B,k);L.deb=L.deb||[];for(const [c,r] of Z){const f=(F.fl||{})[fdKey(c,r)];const kk=c+','+r;if(f!=='land'&&f!=='felsen'&&!L.deb.includes(kk))L.deb.push(kk)}}}
function seKSeele(B,k){const L=B.lauf,t=seKTokB(B,k),Z=seKZellenK(B,k);for(const u of seTeiln(B)){if(!t||u.s===t.s||!seKAktiv(B,u.k))continue;const s=seBogen(B,u.k);if(!seKMods(s).includes('Seelenfänger'))continue;if(seKDist(Z,seKZellenK(B,u.k))>6)continue;const st=L.s[u.k];st.mp=Math.min(18,st.mp+2);seKLog(B,u.n+': Seelenfänger +2 MP.',u.k)}}
/* Trümmerfelder aus Wracks wirken wie Gelände */
{const _f=seKFl;seKFl=function(A,c,r){const x=_f.apply(this,arguments);if(x)return x;const d=(A.L||{}).deb;return d&&d.includes(c+','+r)?'truemmerfeld':''}}

/* ---------------- Rüstungsklasse eines Ziels (nur Spielleitung, volle Daten) */
function seKRK(B,z,sys,ign){if(seKIstGeb(z)){const g=seKGebAlle(B).find(x=>x.k===z);return {rk:10+(g?g.gw:0),L:['Gebäude 10 + Gebäudewert']}}
 const L=B.lauf,st=L.s[z]||{},s=seBogen(B,z),v=v1086Calc(s),A=seKAns(B.id),W=seKWerte(A,z),M=W?W.M:[],t=seKTokB(B,z),m=st.m||{},X=[];const ohne=ign==='alle'||ign===sys;
 let rk=v['rk'+sys];const bsR=(st.bs||{}).R||0;if(bsR){rk-=bsR;X.push('Rumpf-Bruchstufen −'+bsR)}
 const mb=+(v.bonus['rk'+sys]||0);if(ohne&&mb>0){rk-=mb;X.push('Modul-RK ignoriert −'+mb)}
 if(m.aus&&sys!=='C'){rk+=2;X.push('Ausweichen +2')}
 if(sys==='R'&&st.puffer>0&&!m.z_bann&&!ohne){rk+=1;X.push('Sternenschild +1')}
 if(m.man_kuestenfaehre&&sys==='R'){rk+=2;X.push('Anlegemanöver +2')}if(m.man_erztransporter&&sys==='R'){rk+=2;X.push('Ballast +2')}
 if(m.anker&&s.typ==='festungsschiff'&&sys!=='S'){rk+=2;X.push('Bastion +2')}if(m.man_kolonieschiff&&sys==='C'){rk-=2;X.push('Alle Mann an Deck −2')}
 if(!ohne&&M.includes('Schattensegel')&&(seKImNebel(A,z)||['nacht'].includes((seKWet(A.F)||{}).zeit))&&sys!=='R'){const b=sys==='S'?2:1;rk+=b;X.push('Schattensegel +'+b)}
 const Z=seKZellenK(B,z);let schild=0,feld=0,flotte=0,wagen=0,geleit=0;
 for(const u of seTeiln(B)){if(u.k===z||!t||u.s!==t.s||!seKAktiv(B,u.k))continue;const d=seKDist(Z,seKZellenK(B,u.k)),bu=seBogen(B,u.k)||{},su=L.s[u.k],Mu=seKMods(bu);
  if((su.m||{}).man_schildfregatte&&d<=2&&sys!=='C'&&!m.z_bann)schild=1;if(bu.typ==='schildfregatte'&&d<=1&&sys==='R')feld=1;if(Mu.includes('Flottenschutzfeld')&&d<=2&&sys==='R'&&!ohne)flotte=1;
  if((su.m||{}).man_karawanenschiff&&d<=1&&sys==='R')wagen=1;if(bu.typ==='karawanenschiff'&&d<=1&&sys==='C'&&((v1086Ship(s.typ)||{}).g==='Handelsschiffe'))geleit=1}
 if(schild){rk+=2;X.push('Schild ausdehnen +2')}if(feld){rk+=1;X.push('Schildfeld +1')}if(flotte){rk+=1;X.push('Flottenschutzfeld +1')}if(wagen){rk+=1;X.push('Wagenburg +1')}if(geleit){rk+=1;X.push('Geleitzug +1')}
 return {rk,L:X}}

/* ---------------- Reichweite und Feuerwinkel (korrigierte Platz-Zuordnung) */
function seKRW(W,w,st,pos){let rw=+w.rw||0;const M=W.M||[],typ=(W.s||{}).typ,m=((W.st||{}).m)||{};if(w.k==='Wurf'&&M.includes('Wurfarm-Spannwinden'))rw+=3;if(w.k==='Licht'&&typ==='sonnenkreuzer')rw+=2;
 if(w.k==='Wurf'&&typ==='belagerungsark'&&m.anker)rw+=4;if(m.man_bombardenkreuzer&&pos==='B')rw+=4;const r=String(v1086RW(w,W.s));const mn=/^(\d+)–/.exec(r);return {rw,min:mn?+mn[1]:0}}
{const _k=seKKegel;seKKegel=function(A,k,pos,rw,min){const out=_k.apply(this,arguments);const s=A.bog(k);if(pos==='BM'&&s&&s.typ==='galeasse'){for(const [kk,v] of _k(A,k,'H',rw,min))if(!out.has(kk)||out.get(kk)==='w'&&v==='n')out.set(kk,v)}return out}}
function seKLinieZ(A,Za,Zb,ohne){let best=null;for(const a of Za)for(const b of Zb){const d=Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]));if(!best||d<best.d)best={a,b,d}}if(!best)return null;const bel=seKBelegt(A,null);let deck='';
 for(let i=1;i<best.d;i++){const c=Math.round(best.a[0]+(best.b[0]-best.a[0])*i/best.d),r=Math.round(best.a[1]+(best.b[1]-best.a[1])*i/best.d);const o=bel.get(c+','+r);if(o&&!(ohne||[]).includes(o)){deck='Schiff';break}const bl=seKBlock(A,c,r);if(bl&&bl!=='Rand'){deck=bl;break}}return Object.assign(best,{deck})}
function seKZZellen(A,z){if(seKIstGeb(z))return [seKGebZelle(z)];const t=seKTok(A,z),p=A.pos[z];return t&&p?seZellen(p,seLen(t)):[]}
/* Prüfliste einer Waffe gegen ein Ziel */
function seKPruef(A,k,wk,z,o){o=o||{};const W=seKWerte(A,k);if(!W)return {ok:false,f:'Schiff unbekannt.'};const nm=(W.s.waffen||{})[wk],w=v1086W(nm);if(!w)return {ok:false,f:'Waffe fehlt.'};const pos=seKSlotPos(wk),st=A.st[k]||{},L=A.L||{};const P={w,nm,pos,chk:[]};
 const add=(ok,t)=>{P.chk.push({ok,t});return ok};
 add(!['Mine','Ramm'].includes(w.k)||/Haftmine/.test(seKE(w)),w.k==='Ramm'?'Rammwaffe: über „Rammen“':w.k==='Mine'?'Mine: über „Mine legen“':'Waffe feuerbereit');
 const gef=(st.gef||{})[wk];add(!(gef===L.r&&!o.reserve),gef===L.r?'Feuerte in dieser Runde bereits':'Nicht abgefeuert in dieser Runde');
 if(w.p==='L')add(!(W.v.bsR&&(st.bs||{}).R>=W.v.bsR),'L-Waffe (Rumpf intakt)');
 if(!z){P.ok=P.chk.every(c=>c.ok);return P}
 const Zz=seKZZellen(A,z);if(!Zz.length){add(false,'Ziel nicht sichtbar');P.ok=false;return P}
 const q=seKRW(W,w,st,pos),K=seKKegel(A,k,pos,q.rw,q.min);const im=Zz.some(([c,r])=>K.has(c+','+r));const li=seKLinieZ(A,seZellen(A.pos[k],seLen(seKTok(A,k))),Zz,[k,z]);
 P.d=li?li.d:99;P.deck=li?li.deck:'';P.rw=q.rw;P.min=q.min;
 add(P.d<=q.rw,'Reichweite '+(q.min?q.min+'–':'')+q.rw+' (Entfernung '+P.d+')');if(q.min)add(P.d>=q.min,'Mindestreichweite '+q.min);
 add(im,'im Feuerwinkel ('+SE_PN[pos]+')');
 if(/Nur gegen verhakte Schiffe/.test(seKE(w)))add(seKVerhakt(L,k,z),'Ziel verhakt');
 if(seKIstGeb(z))add(w.hit[0]!=null,'Waffe kann Gebäude angreifen');
 P.ok=P.chk.every(c=>c.ok);return P}
/* Modifikatoren (abwählbar); Spieleransicht sieht nur, was sie kennt – die Spielleitung rechnet beim Ausführen vollständig */
function seKModL(A,k,it,ctx){ctx=ctx||{};const W=seKWerte(A,k),out=[];if(!W)return out;const st=A.st[k]||{},m=st.m||{},M=W.M,typ=W.s.typ,z=it.z,zst=(A.st[z]||{}),zm=zst.m||{};const nm=(W.s.waffen||{})[it.wk],w=it.art==='ramm'?ctx.rw:v1086W(nm);
 const add=(id,t,v,an)=>{if(v)out.push({id,t,v,an:an!==false})};const kl=w?w.k:'',e=seKE(w),pos=seKSlotPos(it.wk),si=SE_SI[it.sys||'R'];
 if(it.art==='enter'||it.art==='haken')return seKEnterMods(A,k,it,ctx);
 add('feuer','Feuerleitwert',+W.v.feuer||0);
 if(w&&w.hit&&w.hit[si])add('waffe','Waffe gegen '+SE_SN[it.sys||'R'],+w.hit[si]);
 const d=ctx.d!=null?ctx.d:99,rw=ctx.rw2||0;
 if(it.art==='w'){if(rw&&d>rw/2&&!M.includes('Entfernungsmesser-Rahmen'))add('weit','Weite Entfernung',-2);if(ctx.deck&&!/Steilfeuer/.test(e))add('deck','Deckung ('+ctx.deck+')',-2)}
 if(zm.z_mark)add('mark','Ziel markiert',+zm.z_mark.v||2);
 if(!seKIstGeb(z)&&(zm.z_nebel||(A.pos[z]&&seKTok(A,z)&&seKImNebel(A,z))))add('nebelZ','Ziel benebelt',-2);
 if(seKImNebel(A,k))add('nebelA','Eigenes Schiff benebelt',-2);if(m.z_blend)add('blend','Geblendet',-2);
 if(zm.durchbruch||zm.haken)add('ausw','Ziel im Durchbruch/Haken',-2);if(zm.man_pilgerbarke)add('still','Stille Fahrt',-1);if(zm.man_diplomatenschiff)add('parl','Parlamentärsflagge',-3);
 const zs=!seKIstGeb(z)&&A.bog(z);if(zs){const ZM=seKMods(zs),ein=zst.einmal||{};
  if(ZM.includes('Illusionsmantel')&&!ein.illuAus)add('illu','Illusionsmantel',-4);if(ZM.includes('Signaturdämpfer')&&d>8)add('sig','Signaturdämpfer',-3);if(ZM.includes('Nebelschleier')&&d>6)add('schleier','Nebelschleier',-2);
  if(zs.typ==='nebelkorvette'&&d>6)add('nrumpf','Nebelrumpf',-2);if(zs.typ==='diplomatenschiff'&&!((zst.dipl||{})[k]))add('gesandt','Gesandtenflagge (erster Angriff)',-2);if(zs.typ==='schmugglerbrigg'&&!ein.dopp)add('doppel','Doppelboden (erster Angriff)',-2)}
 if(kl==='Ballistik'&&M.includes('Bolzenmagazine'))add('bolzen','Bolzenmagazine',1);if(kl==='Runen'&&typ==='runenkreuzer')add('runenk','Runensynchronisation',1);
 if(kl==='Arkan'&&M.includes('Arkanfokus-Kristalle'))add('arkan','Arkanfokus-Kristalle',1);if(kl==='Entern'&&M.includes('Kaperquartier'))add('kaper','Kaperquartier',1);
 if(['Ballistik','Harpune','Kette'].includes(kl)&&M.includes('Universal-Richtwerk')&&rw&&d<=rw/2)add('univ','Universal-Richtwerk',1);
 if(['Licht','Leere','Nebel'].includes(kl)&&M.includes('Licht-und-Schatten-Prisma')&&(zm.z_nebel||zm.z_blend))add('prisma','Licht-und-Schatten-Prisma',1);
 if(kl==='Nebel'&&M.includes('Nebelpatronen-Depot'))add('patr','Nebelpatronen-Depot',1);if(/Steilfeuer/.test(e)&&M.includes('Mörser-Richtstände'))add('moers','Mörser-Richtstände',1);
 if(w&&w.p==='L'&&pos==='B'&&typ==='bombardenkreuzer')add('schwer','Schwerer Bug',1);
 if(/\+3 Angriff, wenn das eigene Schiff benebelt oder getarnt/.test(e)&&(seKImNebel(A,k)||M.some(n=>SE_TARN.includes(n))||M.includes('Illusionsmantel')))add('daemmer','Benebelt/getarnt',3);
 if(/Angriff \+2 gegen Ziele der Größe I/.test(e)&&(seKTok(A,z)||{}).gr===0)add('klein','Gegen Größe I',2);
 if(kl==='Wurf'&&m.anker&&['bombardenschiff','belagerungsark'].includes(typ))add('anker','Verankert/Belagerungsstellung',2);
 if(m.jagd&&['B','BM'].includes(pos)&&!ctx.jagdWeg)add('jagd','Jagdsprint',2);if(m.man_galeasse&&ctx.salve)add('staffel','Gestaffeltes Feuer',1);
 if(ctx.man==='lanzen')add('faecher','Lanzenfächer',-1);if(m.man_moerserschiff&&/Steilfeuer/.test(e))add('gabel','Eingabeln (Ziel vorige Runde verfehlt)',3,false);
 if(M.includes('Runenlafette')&&it.art==='w')add('lafette','Runenlafette (falls diese Waffe)',1,st.lafette===it.wk);
 if(it.art==='netz'){const o=out.filter(x=>x.id==='feuer');return o}
 return out}
function seKEnterMods(A,k,it,ctx){const W=seKWerte(A,k),out=[],st=A.st[k]||{},m=st.m||{};const add=(id,t,v,an)=>{if(v)out.push({id,t,v,an:an!==false})};
 add('enter','Enterwert',+W.v.enter||0);if(it.art==='enter'){let best=0;for(const x of seKWaffen(W.s)){const r=/Entern \+(\d)/.exec(seKE(x.w));if(r){let n=+r[1];if(x.w.k==='Entern'&&W.M.includes('Kaperquartier'))n++;best=Math.max(best,n)}}if(best)add('enterW','Entern +n (Waffen)',best);
  if(W.M.includes('Kaper- und Abwehrdeck')&&(m.fest))add('kad','Kaper- und Abwehrdeck',1);if(ctx.bon)add('man','Manöver',ctx.bon)}return out}
/* Kosten */
function seKCrew(W,st){return (+W.crew||0)+((((st||{}).m)||{}).z_verstr?1:0)}
function seKWKost(W,w,st,L,zaehl){let x=+w.mp||0;const M=W.M;if(w.k==='Leere'&&M.includes('Leerenlinsen'))x=Math.max(2,x-1);if(w.k==='Arkan'&&M.includes('Bannzirkel-Matrix'))x=Math.max(1,x-1);if(w.p==='L'&&M.includes('Munitionsaufzüge'))x-=1;
 if(w.p==='S'&&M.includes('Schnelllade-Gestelle')){const s=(st.schnell&&st.schnell.r===L.r)?st.schnell.n:0;if(s+(zaehl||0)<2)x=Math.max(1,x-1)}
 if(w.k==='Runen'&&((st.m||{}).man_runenkreuzer)){x=Math.max(0,x-1)}return Math.max(0,x)}
function seKKosten(A,k,plan){const W=seKWerte(A,k),st=A.st[k]||{},L=A.L||{};if(!W)return {mp:0,t:''};const wks=[...new Set(plan.items.map(i=>i.wk))].filter(Boolean),WS=wks.map(wk=>v1086W((W.s.waffen||{})[wk])).filter(Boolean);
 if(plan.man==='feuerschneise')return {mp:3+seKCrew(W,st),t:'Feuerschneise 3 + Crew'};if(plan.man==='lanzen')return {mp:4+seKCrew(W,st),t:'Lanzenfächer 4 + Crew'};if(plan.man==='vernichtung')return {mp:6+seKCrew(W,st),t:'Vernichtungssalve 6 + Crew'};
 let x=0,t='';if(plan.salve){const P=plan.pos2?[plan.pos,plan.pos2]:[plan.pos];const c=P.map(p=>{const ws=wks.filter(wk=>seKSlotPos(wk)===p).map(wk=>v1086W((W.s.waffen||{})[wk])).filter(Boolean);return ws.length?v1086SalveCost(W.s,W.v,ws):0});
  x=plan.pos2?Math.max(...c):c[0];t='Salve '+x;if(W.s.typ==='handelsgaleone'&&st.galeone!==L.r){x=Math.max(1,x-1);t+=' (Breitseite der Kaufleute −1)'}}
 else{let i=0;for(const w of WS){x+=seKWKost(W,w,st,L,i);if(w.p==='S')i++}t='Waffe '+x}
 const cr=seKCrew(W,st);if(cr)t+=' + Crew/Verstrickt '+cr;return {mp:x+cr,t}}

/* ---------------- Abhandlung eines Angriffs (Warteschlange mit Reaktionsfragen) */
function seKLogS(B,x,xs,k){const L=B.lauf;(L.log=L.log||[]).push({r:L.r,x,xs:xs||'',k:k||null,t:Date.now()});if(L.log.length>400)L.log.shift()}
function seKVonName(B,v){return seKIstGeb(v)?((seKGebAlle(B).find(g=>g.k===v)||{}).n||'Gebäude'):seKName(B,v)}
function seKZName(B,z){return seKVonName(B,z)}
function seKZielOk(B,z){if(seKIstGeb(z)){const g=seKGebSt(B,z);return !!g&&!g.weg}return seKAktiv(B,z)}
function seKAngNeu(B,von,items,o){o=o||{};const L=B.lauf;V1132.seq++;L.ang={id:'a'+Date.now().toString(36)+V1132.seq,von,q:items.map(x=>Object.assign({s:'start'},x)),i:0,nach:o.nach||null,man:o.man||null,txt:o.txt||''};seKAngLauf(B)}
function seKAbfKand(B,it){if(seKIstGeb(it.z)||it.art!=='w')return [];const w=v1086W(it.wn);if(!w)return [];const stF=/Steilfeuer/.test(seKE(w)),L=B.lauf,t=seKTokB(B,it.z);if(!t)return [];const Zz=seKZellenK(B,it.z),out=[];
 for(const u of seTeiln(B)){if(u.s!==t.s||!seKAktiv(B,u.k))continue;const su=L.s[u.k];if(su.mp<1)continue;const d=u.k===it.z?0:seKDist(Zz,seKZellenK(B,u.k)),s=seBogen(B,u.k);let best=null;
  for(const x of seKWaffen(s)){const ex=seKE(x.w);if(!/Abfangen/.test(ex))continue;if(d>(/bis 2 Felder entfernt/.test(ex)?2:1))continue;const auch=/auch gegen Ballistik-, Harpunen- und Kettengeschütze/.test(ex);
   if(!(['Wurf','Feuer','Mine'].includes(w.k)||stF||(auch&&['Ballistik','Harpune','Kette'].includes(w.k))))continue;const max=/zweimal je Runde/.test(ex)?2:1,used=(su.abf&&su.abf.r===L.r)?su.abf.n:0;if(used>=max)continue;
   let bon=+((/Abfangen \+(\d)/.exec(ex)||[])[1]||0);if(/Wurf \+2/.test(ex)&&w.k==='Wurf')bon+=2;if(!best||bon>best.bon)best={k:u.k,n:u.n,wn:x.n,bon,fl:+(v1086Calc(s).feuer||0)}}
  if(best)out.push(best)}return out}
function seKFrage(B,a,art,opt,txt){const L=B.lauf,G=L.ang,t=seKTokB(B,a.z);G.frage={id:G.id+'-'+G.i+'-'+art,art,i:G.i,seite:t?t.s:0,opt,txt};a.s=art}
function seKAngLauf(B){const L=B.lauf;let n=0;while(L.ang&&n++<400){const G=L.ang;if(G.frage)return;const a=G.q[G.i];if(!a){seKAngEnde(B);continue}
  if(a.s==='start'){if(!seKZielOk(B,a.z)||(!seKIstGeb(a.von)&&!seKAktiv(B,a.von)&&a.art!=='nach')){seKLog(B,seKVonName(B,a.von)+': '+seKZName(B,a.z)+' – Angriff entfällt (ausgefallen).');a.s='fertig';continue}
   if(a.art==='enter'||a.art==='haken'){seKEnterAus(B,a,G);a.s='fertig';continue}
   const K=seKAbfKand(B,a);if(K.length){seKFrage(B,a,'abf',K.map(x=>({k:x.k,n:x.n,t:x.wn+': W20 + '+x.fl+(x.bon?' + '+x.bon:'')+' ≥ 15',fl:x.fl,bon:x.bon})),seKVonName(B,a.von)+' feuert '+a.wn+' auf '+seKZName(B,a.z)+'. Abfangen (1 MP)?');return}
   a.s='wurf';continue}
  if(a.s==='wurf'){seKAngWurf(B,a);if(a.hit&&!seKIstGeb(a.z)&&a.art!=='ramm'){const st=L.s[a.z];if(seKMods(seBogen(B,a.z)).includes('Spiegelrahen')&&st.spiegel!==L.r){seKFrage(B,a,'spiegel',[{k:a.z,n:seKName(B,a.z),t:'Spiegelrahen: W20 ≤ 5 → Fehlschuss (einmal je Runde)'}],seKZName(B,a.z)+' wird getroffen. Spiegelrahen einsetzen?');return}}a.s=a.hit?'dmg':'fertig';continue}
  if(a.s==='dmg'){seKAngDmg(B,a);if((a.sys||'R')==='R'&&!seKIstGeb(a.z)&&a.dmg>0&&a.art!=='netz'){const st=L.s[a.z];if(seKMods(seBogen(B,a.z)).includes('Reaktivglyphen-Panzer')&&st.reaktiv!==L.r&&st.mp>=1){seKFrage(B,a,'reaktiv',[{k:a.z,n:seKName(B,a.z),t:'Reaktivglyphen-Panzer: Rumpfschaden '+a.dmg+' − 1W12 (1 MP)'}],seKZName(B,a.z)+' erleidet '+a.dmg+' Rumpfschaden. Reaktivglyphen einsetzen?');return}}a.s='eff';continue}
  if(a.s==='eff'){seKAngEff(B,a);if(G.frage)return;a.s='fertig';continue}
  if(a.s==='fertig'){if(a.art==='ramm'&&!a.nachR){a.nachR=1;seKRammNach(B,a,G)}G.i++;continue}
  return}}
function seKAngEnde(B){const L=B.lauf,G=L.ang;delete L.ang;if(G&&G.nach==='runde'){seKRundeFort(B);return}const k=L.cur;if(k&&L.s[k]&&(L.s[k].weg||L.s[k].erob)){seKLog(B,seKName(B,k)+' kann nicht weiterkämpfen – der Zug endet.');seKWeiter(B)}}
function seKAngWurf(B,a){const L=B.lauf,r=seKW20(a.w),w=a.wn?v1086W(a.wn):null,e=seKE(w);let rk;
 if(a.art==='netz')rk=seKRK(B,a.z,'S',null);else{const ign=/gnoriert RK-Boni aus Modulen/.test(e)?'alle':/Ignoriert Crew-RK-Boni/.test(e)?'C':null;rk=seKRK(B,a.z,a.sys||'R',ign)}
 const sum=(a.mods||[]).reduce((s,m)=>s+m.v,0),tot=r.w+sum,vonS=!seKIstGeb(a.von)?seBogen(B,a.von):null,k19=/Kritisch 19–20/.test(e)||(vonS&&vonS.typ==='bombardenschiff'&&w&&w.p==='L');
 a.wurf=r.w;a.tot=tot;a.rk=rk.rk;a.krit=r.w>=(k19?19:20);a.hit=a.krit||(r.w!==1&&tot>=rk.rk);
 const was=a.art==='ramm'?'rammt':a.art==='netz'?'wirft Netze auf':'feuert '+a.wn+' auf';
 seKLogS(B,seKVonName(B,a.von)+' '+was+' '+seKZName(B,a.z)+(a.art==='w'&&!seKIstGeb(a.z)?' ('+SE_SN[a.sys]+')':'')+': W20 '+r.w+(r.q==='Tisch'?' (Tisch)':'')+(sum?(sum>0?' + ':' − ')+Math.abs(sum):'')+' = '+tot+' → '+(a.krit?'kritischer Treffer':a.hit?'Treffer':r.w===1?'Patzer':'verfehlt'),
  'Modifikatoren: '+((a.mods||[]).map(m=>m.t+' '+(m.v>0?'+':'')+m.v).join(', ')||'keine')+' · gegen RK '+rk.rk+(rk.L.length?' ('+rk.L.join(', ')+')':''),seKIstGeb(a.von)?null:a.von)}
function seKElem(w){if(!w)return '';if(/Reif/.test(w.n))return 'Kälte';return ({Feuer:'Feuer',Blitz:'Blitz',Licht:'Licht',Leere:'Leere'})[w.k]||''}
function seKAngDmg(B,a){const L=B.lauf,geb=seKIstGeb(a.z),w=a.wn?v1086W(a.wn):null,e=seKE(w),vonS=!seKIstGeb(a.von)?seBogen(B,a.von):null,M=vonS?seKMods(vonS):[],kl=w?w.k:'',sys=a.sys||'R',si=SE_SI[sys];const D=[];
 if(a.art==='netz'){a.dmg=0;a.dmgT='';return}
 if(a.art==='ramm'){if(w&&w.dmg[0])D.push(w.dmg[0]);else{const g=(seKTokB(B,a.von)||{}).gr||0;for(let i=0;i<=g;i++)D.push('1W12')}if(M.includes('Rammverstärker'))D.push('2W12');if(a.bonRamm)D.push('1W12');if(w&&M.includes('Schwerlast-Lafetten'))D.push('1W4')}
 else{D.push(w.dmg[si]);if(vonS){if(kl==='Feuer'&&M.includes('Alchemistischer Feuerkessel'))D.push('1W6');if(kl==='Licht'&&M.includes('Sonnenfokus'))D.push('1W8');if(kl==='Blitz'&&vonS.typ==='sturmschiff')D.push('1W6');if(kl==='Blitz'&&sys==='C'&&M.includes('Kupferleitbahnen'))D.push('1W8');
  if(kl==='Arkan'&&M.includes('Arkanfokus-Kristalle'))D.push('1W6');if(['Arkan','Runen','Blitz'].includes(kl)&&M.includes('Ätherverbund-Leitung'))D.push('1W4');if(['Feuer','Alchemie'].includes(kl)&&sys==='R'&&M.includes('Brand- und Ätzkammer'))D.push(2);if(['Wurf','Mine','Ramm'].includes(kl)&&sys==='R'&&M.includes('Schwerlast-Lafetten'))D.push('1W4')}}
 const tisch=seKZahlT(a.d),r=tisch!=null?{s:tisch,t:'Tischwert'}:seKSumme(D,a.krit);let x=r.s;const hin=[];if(/kein eigener Schaden/.test(e)){x=0;hin.push('kein eigener Schaden')}
 if(geb){const f=/gegen Gebäude dreifach/.test(e)?3:2;x*=f;hin.push('gegen Gebäude ×'+f)}
 else{const zs=seBogen(B,a.z)||{},ZM=seKMods(zs),zst=L.s[a.z]||{};if(kl==='Feuer'&&zs.typ==='brander'){x*=2;hin.push('Brennbare Ladung ×2')}if(ZM.includes('Elementarschutz')&&zst.elem&&seKElem(w)===zst.elem){x=Math.floor(x/2);hin.push('Elementarschutz ½')}
  if(ZM.includes('Drachenabwehrschirm')&&kl==='Feuer'&&sys!=='R'){x=Math.floor(x/2);hin.push('Drachenabwehrschirm ½')}if(sys==='R'&&(zst.m||{}).man_wertgutfrachter){x=Math.max(0,x-3);hin.push('Schotten dicht −3')}}
 a.dmg=x;a.dmgT=r.t+(a.krit&&tisch==null?' (kritisch, Würfel doppelt)':'')+(hin.length?' · '+hin.join(', '):'')}
/* Wirkungen nach einem Treffer */
function seKAngEff(B,a){const L=B.lauf,G=L.ang,geb=seKIstGeb(a.z),w=a.wn?v1086W(a.wn):null,haupt=seKHaupt(w),sys=a.sys||'R',vonS=!seKIstGeb(a.von)?seBogen(B,a.von):null,VM=vonS?seKMods(vonS):[],kl=w?w.k:'';
 if(geb){seKGebSchaden(B,a.z,a.dmg,seKVonName(B,a.von)+(a.wn?' · '+a.wn:''));return}
 if(a.art==='netz'){a.effL=[{art:'verstr'},{art:'bremse'}];return seKAnkerFrage(B,a)}
 if(/Haftmine/.test(haupt)){seKZust(B,a.z,'haft',{d:seKZahlT(a.d)!=null?+a.d:w.dmg[0]});seKLog(B,seKName(B,a.z)+': Haftmine haftet am Rumpf.',a.z);return}
 const zs=seBogen(B,a.z)||{},ZM=seKMods(zs);let dsch=/Durchschlag/.test(haupt)&&!(/Durchschlag gegen Segel/.test(haupt)&&sys!=='S');if(kl==='Leere'&&ZM.includes('Schattenmetall-Kielplatten'))dsch=false;
 let bruch=!!a.krit&&/Bruchschlag/.test(haupt);if(/Bruchschlag gegen Rumpf/.test(haupt)&&sys!=='R')bruch=false;if(/Bruchschlag gegen Segel/.test(haupt)&&sys!=='S')bruch=false;if(bruch&&sys==='R'&&ZM.includes('Militärisches Stasisdepot'))bruch=false;
 if(a.dmg>0||bruch)seKSchaden(B,a.z,sys,a.dmg,(a.art==='ramm'?'Rammen':a.wn)+(a.dmgT?' · '+a.dmgT:''),{dsch,bruch});
 if(!seKAktiv(B,a.z))return;
 if(a.krit&&sys==='R'){if(ZM.includes('Alchemistischer Feuerkessel'))seKZustLog(B,a.z,'brand',{n:2},'Feuerkessel');if(ZM.includes('Munitionsaufzüge')&&!ZM.includes('Militärisches Stasisdepot'))seKSchaden(B,a.z,'R',seKWurf('1W12').s,'Munition explodiert')}
 if(!seKAktiv(B,a.z))return;
 const E=[],has=x=>E.some(y=>y.art===x);
 for(const tok of seKTeile(w)){if(/^(Fläche|Springt)/.test(tok))continue;
  if(/Festhalten/.test(tok)&&!has('fest'))E.push({art:'fest',iii:/Größe III/.test(seKE(w))});
  if(/Heranziehen/.test(tok)){const lim=/bis Größe III/.test(tok)?2:1;E.push({art:'heran',lim})}
  const b=/Brand (\d)/.exec(tok);if(b&&!(/nur bei Treffer gegen Segel/.test(tok)&&sys!=='S')&&!(/bei kritischem Treffer/.test(tok)&&!a.krit))E.push({art:'brand',o:{n:+b[1]+(kl==='Feuer'&&VM.includes('Glutkammer-Munition')?1:0)}});
  if(/Markiert/.test(tok))E.push({art:'mark',o:{v:vonS&&vonS.typ==='patrouillenbrigg'?3:2}});
  const nb=/Benebelt (\d)/.exec(tok);if(nb)E.push({art:'nebel',o:{n:+nb[1]+(kl==='Nebel'&&VM.includes('Nebelpatronen-Depot')?1:0)}});
  if(/Gebremst/.test(tok)&&!has('bremse'))E.push({art:'bremse',o:{plus:['Harpune','Kette'].includes(kl)&&VM.includes('Kettenkasten mit Spannrollen')?1:0}});
  if(/Geblendet/.test(tok))E.push({art:'blend',o:{plus:kl==='Licht'&&VM.includes('Sonnenfokus')?1:0}});
  if(/Erschüttert/.test(tok)&&!has('ersch'))E.push({art:'ersch'});if(/Verstrickt/.test(tok))E.push({art:'verstr'});if(/Drehsperre/.test(tok))E.push({art:'dreh'});if(/^Leck/.test(tok))E.push({art:'leck'});
  if(/^Störung/.test(tok))E.push({art:'stoer',o:{kat:a.stoer||'Waffen'}});if(/^Bannbruch/.test(tok))E.push({art:'bann',o:{plus:kl==='Arkan'&&VM.includes('Bannzirkel-Matrix')?1:0}});
  const br=/Enterbresche (\d)/.exec(tok);if(br)E.push({art:'bresche',o:{n:+br[1]+(kl==='Entern'&&VM.includes('Sturmtrupp-Drillplatz')?1:0)}})}
 if(G&&G.man==='feuerschneise')E.push({art:'brand',o:{n:1}});if((G&&G.man==='vernichtung')||(kl==='Runen'&&VM.includes('Runen-Resonatoren')))if(!has('ersch'))E.push({art:'ersch'});
 if(a.art==='ramm'){if(!has('bremse'))E.push({art:'bremse',o:{}});if(vonS&&vonS.typ==='enterbrecher'&&!has('fest'))E.push({art:'fest',iii:true,keil:1})}
 if(vonS&&vonS.typ==='grossdrachenjaeger'&&has('fest')&&!has('bremse'))E.push({art:'bremse',o:{}});
 a.effL=E;a.flaeche=w&&a.art==='w'?1:0;return seKAnkerFrage(B,a)}
function seKZustLog(B,k,art,o,q){const x=seKZust(B,k,art,o);if(x)seKLog(B,seKName(B,k)+': '+x+(q?' ('+q+')':'')+'.',k);return x}
function seKAnkerFrage(B,a){const L=B.lauf,st=L.s[a.z]||{},AN=(a.effL||[]).filter(e=>['bremse','dreh','heran'].includes(e.art));
 if(AN.length&&seKMods(seBogen(B,a.z)).includes('Sturmanker')&&!(st.einmal||{}).Sturmanker&&seKAktiv(B,a.z)){seKFrage(B,a,'anker',AN.map(e=>({k:a.z,n:seKName(B,a.z),e:e.art,t:'Sturmanker: '+({bremse:'Gebremst',dreh:'Drehsperre',heran:'Heranziehen'})[e.art]+' aufheben (einmal je Gefecht)'})),seKZName(B,a.z)+': Sturmanker einsetzen?');return}
 seKEffAnwenden(B,a)}
function seKEffAnwenden(B,a){const L=B.lauf,z=a.z,zt=seKTokB(B,z),zs=seBogen(B,z)||{},vonS=!seKIstGeb(a.von)?seBogen(B,a.von):null,X=[];if(!seKAktiv(B,z))return;
 for(const e of a.effL||[]){if(e.weg)continue;
  if(e.art==='fest'){if(!vonS||!seKAktiv(B,a.von))continue;if(zt.gr>=2&&!e.iii&&vonS.typ!=='drachenjaeger'){X.push('Festhalten wirkt nicht gegen Größe III');continue}seKVerhaken(B,a.von,z);X.push(e.keil?'Keilbug: verhakt':'Festhalten (verhakt)');continue}
  if(e.art==='heran'){if(!vonS||!seKAktiv(B,a.von))continue;if(zs.typ==='festungsschiff'){X.push('Heranziehen wirkt nicht (Festung)');continue}if(zt.gr>e.lim){X.push('Heranziehen: Ziel zu groß');continue}X.push(seKZiehen(B,z,a.von)?'herangezogen':'Heranziehen: kein freies Feld');seKVerhaken(B,a.von,z);continue}
  const x=seKZust(B,z,e.art,e.o);if(x)X.push(x)}
 if(X.length)seKLog(B,seKName(B,z)+': '+X.join(', ')+'.',z);
 if(a.flaeche&&a.hit)seKFlaeche(B,a)}
/* Ziel 1 Feld auf den Schützen zuziehen */
function seKZiehen(B,z,von){const t=seKTokB(B,z),p=B.pos[z];if(!t||!p)return false;const Za=seKZellenK(B,von),Zz=seZellen(p,seLen(t));let best=null;for(const a of Za)for(const b of Zz){const d=Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]));if(!best||d<best.d)best={a,b,d}}if(!best||best.d<=1)return false;
 const dx=best.a[0]-best.b[0],dy=best.a[1]-best.b[1],s=Math.abs(dx)>=Math.abs(dy)?[Math.sign(dx),0]:[0,Math.sign(dy)],np=[p[0]+s[0],p[1]+s[1],p[2]];const A=seKAns(B.id),bel=seKBelegt(A,z);
 if(!seZellen(np,seLen(t)).every(([c,r])=>!seKBlock(A,c,r)&&!bel.has(c+','+r)))return false;const alt=p.slice();B.pos[z]=np;seKMinenPruef(B,z,alt);return true}
function seKNachbarn(B,z,d,ohne){const Z=seKZellenK(B,z);return seTeiln(B).filter(u=>u.k!==z&&!(ohne||[]).includes(u.k)&&seKAktiv(B,u.k)&&seKDist(Z,seKZellenK(B,u.k))<=d)}
function seKZellenK2(B,k){return seKZellenK(B,k)}
function seKFlaeche(B,a){const w=v1086W(a.wn),vonT=seKIstGeb(a.von)?null:seKTokB(B,a.von),vonS=seKIstGeb(a.von)?(seKGebAlle(B).find(g=>g.k===a.von)||{}).hs:(vonT||{}).s;
 const nb=()=>seKNachbarn(B,a.z,1,[a.von]),split=(u,n)=>seKMods(seBogen(B,u.k)).includes('Splitternetze')?Math.floor(n/2):n;
 for(const tok of seKTeile(w)){
  if(/^Fläche/.test(tok)){let m;
   if((m=/angrenzende Schiffe Benebelt (\d)/.exec(tok)))for(const u of nb())seKZustLog(B,u.k,'nebel',{n:+m[1]},'Fläche');
   else if(/Ziel und ein angrenzendes Schiff/.test(tok)){const L2=nb().sort((x,y)=>(x.s===vonS)-(y.s===vonS));if(L2[0])seKSchaden(B,L2[0].k,a.sys,a.dmg,'Fläche · '+a.wn)}
   else if((m=/Crew aller Schiffe angrenzend an das Ziel (\d+W\d+)/.exec(tok)))for(const u of nb())seKSchaden(B,u.k,'C',split(u,seKWurf(m[1]).s),'Fläche · '+a.wn);
   else if(/angrenzende Schiffe halber Schaden/.test(tok))for(const u of nb())seKSchaden(B,u.k,a.sys,a.sys==='C'?split(u,Math.floor(a.dmg/2)):Math.floor(a.dmg/2),'Fläche · '+a.wn);
   else if((m=/angrenzende Schiffe Brand (\d)/.exec(tok)))for(const u of nb())seKZustLog(B,u.k,'brand',{n:+m[1]},'Fläche');
   else if(/angrenzende Schiffe Leck/.test(tok))for(const u of nb())seKZustLog(B,u.k,'leck',{},'Fläche');
   else if(/Kegel 3 Felder/.test(tok))for(const u of nb())seKZustLog(B,u.k,'blend',{},'Fläche');}
  if(/^Springt/.test(tok)){const L2=seKNachbarn(B,a.z,2,[a.von]).sort((x,y)=>(x.s===vonS)-(y.s===vonS)||seKDist(seKZellenK(B,a.z),seKZellenK(B,x.k))-seKDist(seKZellenK(B,a.z),seKZellenK(B,y.k)));const u=L2[0];if(!u)continue;
   if(/Crew 1W6/.test(tok))seKSchaden(B,u.k,'C',seKWurf('1W6').s,'Springt · '+a.wn);else if(/halben Schaden/.test(tok))seKSchaden(B,u.k,a.sys,Math.floor(a.dmg/2),'Springt · '+a.wn);
   else if(/Segel und Crew je 1W10/.test(tok)){seKSchaden(B,u.k,'S',seKWurf('1W10').s,'Springt · '+a.wn);seKSchaden(B,u.k,'C',seKWurf('1W10').s,'Springt · '+a.wn)}}}}
/* Gebäude als Ziel */
function seKGebSchaden(B,key,n,q){const g=seKGebSt(B,key);if(!g||g.weg)return;const G=seKGebAlle(B).find(x=>x.k===key);g.lp=Math.max(0,g.lp-n);let x=(G?G.n:'Gebäude')+': '+n+' Schaden ('+q+')';if(!g.lp){g.weg=1;x+=' – zerstört'}seKLog(B,x)}
/* Rammen: Rammender erleidet Schaden, Ziel gebremst (auch bei Fehlschlag), Folgeaktionen */
function seKRammNach(B,a,G){const vt=seKTokB(B,a.von),zt=seKTokB(B,a.z);if(!vt||!zt)return;const vS=seBogen(B,a.von)||{},w=a.wn?v1086W(a.wn):null;
 if(seKAktiv(B,a.von)){let n=0;for(let i=0;i<=zt.gr;i++)n+=swRnd(8);if((w&&/eigener Rammschaden halbiert/.test(seKE(w)))||seKMods(vS).includes('Rammverstärker'))n=Math.floor(n/2);seKSchaden(B,a.von,'R',n,'eigener Rammschaden')}
 if(!a.hit&&seKAktiv(B,a.z)){seKZustLog(B,a.z,'bremse',{},'Rammen');if(vS.typ==='enterbrecher'&&seKAktiv(B,a.von)){seKVerhaken(B,a.von,a.z);seKLog(B,vt.n+': Keilbug – verhakt.',a.von)}}
 if(a.dann&&G&&seKAktiv(B,a.von)&&seKAktiv(B,a.z))G.q.splice(G.i+1,0,Object.assign({s:'start'},a.dann))}
/* Enterhaken und Entern */
function seKEnterAus(B,a,G){const L=B.lauf,vt=seKTokB(B,a.von),zt=seKTokB(B,a.z),vS=seBogen(B,a.von),zS=seBogen(B,a.z),vv=v1086Calc(vS),zv=v1086Calc(zS),zst=L.s[a.z],sum=(a.mods||[]).reduce((s,m)=>s+m.v,0);
 if(a.art==='haken'){const r=seKW20(a.w),rk=seKRK(B,a.z,'R').rk,tot=r.w+sum,ok=r.w===20||(r.w!==1&&tot>=rk);
  seKLogS(B,vt.n+' wirft Enterhaken auf '+zt.n+': W20 '+r.w+(r.q==='Tisch'?' (Tisch)':'')+' + '+sum+' = '+tot+' → '+(ok?'verhakt':'verfehlt'),'gegen Rumpf-RK '+rk,a.von);if(ok){seKVerhaken(B,a.von,a.z);if(a.dann)G.q.splice(G.i+1,0,Object.assign({s:'start'},a.dann))}return}
 const zM=seKMods(zS),zm=zst.m||{};let abw=Math.floor((+zv.enter||0)/2);const X=['½ Enterwert '+abw];for(const x of seKWaffen(zS)){const r=/Enterabwehr \+(\d)/.exec(seKE(x.w));if(r){abw+=+r[1];X.push(x.n+' +'+r[1])}}
 if(zM.includes('Kaper- und Abwehrdeck')&&zm.fest){abw+=1;X.push('Kaper- und Abwehrdeck +1')}if(zm.man_kolonieschiff){abw+=3;X.push('Alle Mann an Deck +3')}if(zm.man_lebendviehtransporter){abw+=3;X.push('Tiere los +3')}if(zm.z_bresche){abw-=zm.z_bresche.n;X.push('Enterbresche −'+zm.z_bresche.n)}
 const rkC=seKRK(B,a.z,'C').rk,ziel=rkC+abw;let ok,txt;
 if(a.ausg){ok=a.ausg==='gew';txt=vt.n+' entert '+zt.n+' – als Kampf ausgespielt: '+(ok?'gewonnen':'verloren')}
 else{const r=seKW20(a.w),tot=r.w+sum;ok=r.w===20||(r.w!==1&&tot>=ziel);txt=vt.n+' entert '+zt.n+': W20 '+r.w+(r.q==='Tisch'?' (Tisch)':'')+' + '+sum+' = '+tot+' → '+(ok?'Treffer':'Fehlschlag')}
 seKLogS(B,txt,'gegen Crew-RK '+rkC+' + Enterabwehr '+abw+' ('+X.join(', ')+') = '+ziel+' · Angriff: '+(a.mods||[]).map(m=>m.t+' +'+m.v).join(', '),a.von);
 if(ok){const D=[vv.ed];if(seKWaffen(vS).some(x=>/Enterschaden des eigenen Schiffs \+1W8/.test(seKE(x.w)))&&seKVerhakt(L,a.von,a.z))D.push('1W8');const t=seKZahlT(a.d),n=t!=null?t:seKSumme(D).s;seKSchaden(B,a.z,'C',n,'Enterschaden',{enter:vt.s})}
 else{let n=Math.floor(seKSumme([zv.ed]).s/2);if(zS.typ==='lebendviehtransporter')n+=swRnd(6);seKSchaden(B,a.von,'C',n,'Rückschlag beim Entern')}}
/* Antworten auf Reaktionsfragen (Spieler für eigene Schiffe, Spielleitung für alle) */
function seKReak(B,c,wer){const L=B.lauf,G=L.ang;if(!G||!G.frage)return 'Keine offene Reaktion.';const F=G.frage;if(c.id!==F.id)return 'Diese Frage ist bereits beantwortet.';const sl=wer==='SL',k=c.k?seKKlar(B,c.k):'';
 if(k&&!F.opt.some(o=>o.k===k))return 'Ungültige Wahl.';if(!sl){if(!F.opt.some(o=>seKDarfB(B,o.k,wer)))return 'Nicht deine Reaktion.';if(k&&!seKDarfB(B,k,wer))return 'Du steuerst dieses Schiff nicht.'}
 const a=G.q[F.i];delete G.frage;const st=k?L.s[k]:null,o=k?F.opt.find(x=>x.k===k&&(!c.e||x.e===c.e))||F.opt.find(x=>x.k===k):null;
 if(F.art==='abf'){if(k&&st.mp>=1){st.mp-=1;st.reakN=(st.reakN||0)+1;st.abf={r:L.r,n:((st.abf&&st.abf.r===L.r)?st.abf.n:0)+1};const r=seKW20(c.w),tot=r.w+o.fl+o.bon,ok=r.w!==1&&tot>=15;
   seKLog(B,seKName(B,k)+' versucht abzufangen: W20 '+r.w+(r.q==='Tisch'?' (Tisch)':'')+' + '+(o.fl+o.bon)+' = '+tot+' → '+(ok?'abgefangen':'misslungen'),k);a.s=ok?'fertig':'wurf';if(ok)a.abg=1}else{a.s='wurf'}}
 else if(F.art==='spiegel'){if(k){st.spiegel=L.r;const r=seKW20(c.w);const ok=r.w<=5;seKLog(B,seKName(B,k)+': Spiegelrahen W20 '+r.w+' → '+(ok?'Trugbild, Fehlschuss':'wirkungslos'),k);if(ok){a.hit=false;a.s='fertig'}else a.s='dmg'}else a.s='dmg'}
 else if(F.art==='reaktiv'){if(k&&st.mp>=1){st.mp-=1;st.reakN=(st.reakN||0)+1;st.reaktiv=L.r;const t=Math.round(+c.w||0),n=t>=1&&t<=12?t:swRnd(12);a.dmg=Math.max(0,a.dmg-n);a.dmgT=(a.dmgT||'')+' · Reaktivglyphen −'+n;seKLog(B,seKName(B,k)+': Reaktivglyphen −'+n+' Rumpfschaden.',k)}a.s='eff'}
 else if(F.art==='anker'){if(k&&c.e){st.einmal=st.einmal||{};st.einmal.Sturmanker=1;for(const e of a.effL||[])if(e.art===c.e){e.weg=1;break}seKLog(B,seKName(B,k)+': Sturmanker hebt '+({bremse:'Gebremst',dreh:'Drehsperre',heran:'Heranziehen'})[c.e]+' auf.',k)}seKEffAnwenden(B,a);a.s='fertig'}
 return ''}

/* ---------------- Sicht für eine beliebige Seite (Spielleitung) */
function seKSichtS(B,side,extra){const A={B,tok:seTeiln(B).filter(t=>(B.pos||{})[t.k]),pos:B.pos,st:B.lauf.s,F:fdF(B),L:B.lauf},wet=seKWet(A.F),vis=new Set();
 const eig=A.tok.filter(t=>t.s===side&&!(A.st[t.k]||{}).weg).map(t=>seZellen(A.pos[t.k],seLen(t))).flat().concat(extra||[]);
 for(const t of A.tok){if(t.s===side){vis.add(t.k);continue}const st=A.st[t.k]||{};if(st.ent){vis.add(t.k);continue}const Z=seZellen(A.pos[t.k],seLen(t)),d=eig.length?seKNah(A,Z,eig):99;if(d<=1){vis.add(t.k);continue}
  const s=seBogen(B,t.k),M=seKMods(s),tarn=t.hid||M.some(n=>SE_TARN.includes(n))||(st.m||{}).nebelP;if(tarn)continue;if((Z.some(([c,r])=>seKFl(A,c,r)==='nebelbank')||+wet.leere>0)&&d>6)continue;vis.add(t.k)}return vis}
/* ---------------- Minen */
function seKMineDmg(w){return w&&w.dmg?w.dmg.slice():['5W12','3W10','2W8']}
function seKMinenPruef(B,k,alt){const L=B.lauf;if(!(L.minen||[]).length||!seKAktiv(B,k))return 0;const t=seKTokB(B,k),p=B.pos[k],len=seLen(t);const Z=[];
 if(alt&&alt[2]===p[2]){const [dx,dy]=SE_DIR[p[2]];const n=Math.max(Math.abs(p[0]-alt[0]),Math.abs(p[1]-alt[1]));const gerade=(dx?p[1]===alt[1]&&Math.sign(p[0]-alt[0])===dx:p[0]===alt[0]&&Math.sign(p[1]-alt[1])===dy);
  if(gerade)for(let i=1;i<=n;i++)Z.push(...seZellen([alt[0]+dx*i,alt[1]+dy*i,p[2]],len));else Z.push(...seZellen(p,len))}else Z.push(...seZellen(p,len));
 let n=0;for(const m of L.minen.slice()){if(!seKAktiv(B,k))break;if(!Z.some(([c,r])=>Math.max(Math.abs(c-m.c),Math.abs(r-m.r))<=1))continue;L.minen=L.minen.filter(x=>x!==m);n++;
  const v=v1086Calc(seBogen(B,k)),r=swRnd(20),ok=r+(+v.ini||0)>=14;seKLog(B,'Mine ('+m.n+') detoniert an '+t.n+': Ausweichen W20 '+r+' + '+(+v.ini||0)+(ok?' – halbiert':' – voller Schaden'),k);
  ['R','S','C'].forEach((s,i)=>{if(!m.dmg[i]||!seKAktiv(B,k))return;let x=seKWurf(m.dmg[i]).s;if(ok)x=Math.floor(x/2);seKSchaden(B,k,s,x,'Mine')});if(/Brand (\d)/.test(m.e||'')&&seKAktiv(B,k))seKZustLog(B,k,'brand',{n:+/Brand (\d)/.exec(m.e)[1]},'Mine')}
 if(n){const st=L.s[k];if(st&&st.zug&&st.zug.hist&&st.zug.hist.length)st.zug.hist[st.zug.hist.length-1].deb=1}return n}
function seKMineOk(A,k,wk,c,r){const W=seKWerte(A,k),nm=(W.s.waffen||{})[wk],w=v1086W(nm);if(!w||w.k!=='Mine'||/Haftmine/.test(seKE(w)))return {f:'Keine Minenwaffe.'};const t=seKTok(A,k),p=A.pos[k],Z=seZellen(p,seLen(t));const bug=/vom Bug|geworfen/.test(seKE(w))||w.n==='Minenschleuder';const o=bug?Z[0]:Z[Z.length-1];
 const d=Math.max(Math.abs(c-o[0]),Math.abs(r-o[1])),q=seKRW(W,w,A.st[k],seKSlotPos(wk));if(d>q.rw||d<Math.max(1,q.min))return {f:'Außerhalb der Reichweite ('+(q.min?q.min+'–':'')+q.rw+' vom '+(bug?'Bug':'Heck')+').'};
 if(seKBlock(A,c,r)||seKBelegt(A,null).has(c+','+r))return {f:'Feld nicht frei.'};if(((A.L||{}).minen||[]).some(m=>m.c===c&&m.r===r))return {f:'Dort liegt bereits eine Mine.'};return {w,nm,d}}
/* ---------------- Flächenwirkungen ohne Angriffswurf */
function seKAusw(B,k,ziel){const v=v1086Calc(seBogen(B,k)),r=swRnd(20);return {ok:r+(+v.ini||0)>=ziel,t:'Ausweichen W20 '+r+' + '+(+v.ini||0)}}
function seKFlSchaden(B,ks,L2,q,ausw){for(const u of ks){if(!seKAktiv(B,u))continue;const a=ausw?seKAusw(B,u,ausw):null;if(a)seKLog(B,seKName(B,u)+': '+a.t+(a.ok?' – halbiert':' – voller Schaden'),u);for(const [s,d] of L2){if(!seKAktiv(B,u))break;let x=seKWurf(d).s;if(a&&a.ok)x=Math.floor(x/2);seKSchaden(B,u,s,x,q)}}}
function seKSelbstWeg(B,k,q){const L=B.lauf,st=L.s[k];const nb=seKNachbarn(B,k,1,[]).map(u=>u.k);st.weg=1;st.selbst=1;seKLog(B,seKName(B,k)+': '+q+' – das Schiff zerstört sich, die Besatzung entkommt im Beiboot.',k);seKRaus(B,k,'selbst');
 for(const u of nb){seKFlSchaden(B,[u],[['R','4W12'],['S','4W10']],q,0);if(seKAktiv(B,u))seKZustLog(B,u,'brand',{n:3},q)}}
/* ---------------- Aktionen der Etappe 5 */
const SE_MAN_E5=['dromone','drachenboot','patrouillenbrigg','enterkaravelle','drachenjaeger','grossdrachenjaeger','enterbrecher','sturmlandungsark','truppenlandungsschiff','brander','sturmschiff','minenleger','admiralsschiff','feuerfregatte','sonnenkreuzer','leerenzerstoerer'];
const SE_MOD_E5=['Sturmspule','Enterportal','Zündkammer','Admiralskristall'];
function seKCrewAus(B,k){const st=B.lauf.s[k],v=v1086Calc(seBogen(B,k));return st.bs.C>=v.bsC}
function seKNichtBew(B,k){const L=B.lauf,st=L.s[k];if(seKCrewAus(B,k)&&st.nb===L.r)return 'Crew ausgefallen: nur eine Aktion außer Bewegung je Runde.';return ''}
function seKZahle(B,k,x,nb){const f=seKZahl(B,k,x);if(f)return f;const L=B.lauf,st=L.s[k];st.mp-=x;st.used+=x;st.zug.att=1;if(nb)st.nb=L.r;return ''}
function seKAngreifer(B,k){const L=B.lauf,st=L.s[k];st.ent=1;st.einmal=st.einmal||{};st.einmal.illuAus=1;for(const n of ['man_pilgerbarke','man_diplomatenschiff'])if(st.m&&st.m[n])delete st.m[n]}
function seKFeind(B,k,z){const a=seKTokB(B,k),b=seKTokB(B,z);return !!a&&!!b&&a.s!==b.s}
function seKVorAkt(B,c,wer){const L=B.lauf,k=c.k,t=k&&seKTokB(B,k);if(!t||!(B.pos||{})[k])return 'Schiff nicht im Gefecht.';if(L.cur!==k)return 'Dieses Schiff ist nicht am Zug.';if(wer!=='SL'&&!seKDarfB(B,k,wer))return 'Du steuerst dieses Schiff nicht.';const st=L.s[k];if(st.weg||st.erob)return 'Das Schiff ist kampfunfähig.';return ''}
function seKAkt(B,c,wer){const L=B.lauf,A=seKAns(B.id),k=c.k,t=seKTokB(B,k),st=L.s[k],W=seKWerte(A,k),v=W.v,M=W.M,typ=W.s.typ,cr=seKCrew(W,st);st.einmal=st.einmal||{};
 if(c.a==='feuer')return seKFeuer(B,c,A,W);
 if(c.a==='ramm'){const I=seKRammInfo(A,k);if(!I)return 'Kein gegnerisches Schiff direkt vor dem Bug.';if(I.f.length)return 'Rammen nicht möglich: '+I.f.join(', ')+'.';if(!I.anl)return 'Rammen braucht mindestens 2 Felder Fahrt in diesem Zug.';
  const f=seKZahle(B,k,I.kosten,0);if(f)return f;st.bew=L.r;seKAngreifer(B,k);seKLog(B,t.n+' nimmt Rammkurs ('+I.kosten+' MP).',k);seKAngNeu(B,k,[seKRammIt(A,B,k,I,c)],{txt:t.n+' rammt'});return ''}
 if(c.a==='haken'){const z=c.z;if(!seKFeind(B,k,z)||!seKAktiv(B,z))return 'Kein gegnerisches Ziel.';if(seKDist(seKZellenK(B,k),seKZellenK(B,z))>1)return 'Enterhaken nur gegen ein angrenzendes Schiff.';if(seKVerhakt(L,k,z))return 'Bereits verhakt.';
  const f0=seKNichtBew(B,k);if(f0)return f0;const x=(typ==='enterkaravelle'||M.includes('Enterbrücken-Fallgatter')?1:2)+cr;const f=seKZahle(B,k,x,1);if(f)return f;seKAngreifer(B,k);seKAngNeu(B,k,[{art:'haken',von:k,z,mods:seKEnterMods(A,k,{art:'haken'},{}),w:c.w}],{txt:t.n+' wirft Enterhaken'});return ''}
 if(c.a==='entern'){const z=c.z;if(!seKFeind(B,k,z)||!seKAktiv(B,z))return 'Kein gegnerisches Ziel.';if(!seKVerhakt(L,k,z))return 'Entern nur gegen ein verhaktes Schiff.';if(seKCrewAus(B,k))return 'Crew ausgefallen – kein Entern.';if(c.ausg&&wer!=='SL')return 'Nur die Spielleitung wertet ausgespielte Kämpfe.';
  const f0=seKNichtBew(B,k);if(f0)return f0;const f=seKZahle(B,k,3+cr,1);if(f)return f;seKAngreifer(B,k);seKAngNeu(B,k,[{art:'enter',von:k,z,mods:seKEnterMods(A,k,{art:'enter'},{}),w:c.w,d:c.d,ausg:c.ausg}],{txt:t.n+' entert'});return ''}
 if(c.a==='notrep'){const s=c.sys==='S'?'S':'R';if(st.rep===L.r)return 'Notreparatur nur einmal je Runde.';if(s==='R'&&v.bsR&&st.bs.R>=v.bsR)return 'Rumpf ausgefallen – keine Notreparatur am Rumpf.';const f0=seKNichtBew(B,k);if(f0)return f0;const f=seKZahle(B,k,3+cr,1);if(f)return f;st.rep=L.r;
  const D=['1W12'];if(M.includes('Reparaturgolem'))D.push('1W8');if(typ==='werkstattfrachter')D.push('1W8');if(s==='R'&&M.includes('Lecksiegel-Glyphen'))D.push('1W6');if(s==='S'&&M.includes('Ersatzsegel-Lager'))D.push('1W8');const tw=seKZahlT(c.d),h=tw!=null?tw:seKSumme(D).s;
  const mx=st.bs[s]>=v['bs'+s]?0:v['lp'+s];const alt=st.lp[s];st.lp[s]=Math.min(mx,st.lp[s]+h);let x=t.n+': Notreparatur '+SE_SN[s]+' +'+(st.lp[s]-alt)+' LP ('+(tw!=null?'Tischwert':D.join(' + '))+')';if(s==='R'){if(st.m.z_leck){delete st.m.z_leck;x+=', Leck behoben'}if(st.m.z_haft){delete st.m.z_haft;x+=', Haftmine entfernt'}}seKLog(B,x+'.',k);return ''}
 if(c.a==='notvers'){if(st.vers===L.r)return 'Notversorgung nur einmal je Runde.';const f0=seKNichtBew(B,k);if(f0)return f0;const f=seKZahle(B,k,(M.includes('Heilungszirkel')?2:3)+cr,1);if(f)return f;st.vers=L.r;
  const D=['1W12'];if(M.includes('Heilungszirkel'))D.push('1W8');if(M.includes('Arzneischrank'))D.push('1W6');const tw=seKZahlT(c.d);let h=tw!=null?tw:seKSumme(D).s;if(typ==='hospitalark'&&tw==null)h*=2;const mx=st.bs.C>=v.bsC?0:v.lpC,alt=st.lp.C;st.lp.C=Math.min(mx,st.lp.C+h);seKLog(B,t.n+': Notversorgung Crew +'+(st.lp.C-alt)+' LP.',k);return ''}
 if(c.a==='loeschen'){const b=st.m.z_brand;if(!b)return 'Kein Brand an Bord.';const f0=seKNichtBew(B,k);if(f0)return f0;let x=(M.includes('Brandschutzglyphen')||M.includes('Löschpumpen'))?1:2;if(M.includes('Wasserkondensator'))x=Math.max(1,x-1);const f=seKZahle(B,k,x+cr,1);if(f)return f;
  b.n-=M.includes('Löschpumpen')?2:1;if(b.n<=0)delete st.m.z_brand;else b.t='Brand '+b.n+' ('+b.n+'W6 Segel und Rumpf je Runde)';seKLog(B,t.n+': Löschen – '+(b.n>0?'Brand '+b.n:'Brand gelöscht')+'.',k);return ''}
 if(c.a==='kappen'){const fe=st.m.fest;if(!fe)return 'Nicht verhakt.';const f0=seKNichtBew(B,k);if(f0)return f0;let x=2;for(const y of fe.mit){const ys=seBogen(B,y)||{},YM=seKMods(ys);let z=ys.typ==='bergungsschlepper'?4:2;if(ys.typ==='drachenjaeger')z+=1;if(YM.includes('Kettenkasten mit Spannrollen'))z+=2;x=Math.max(x,z)}
  const f=seKZahle(B,k,x+cr,1);if(f)return f;seKLoesen(B,k);seKLog(B,t.n+': Kette gekappt ('+x+' MP).',k);return ''}
 if(c.a==='mine'){const R=seKMineOk(A,k,c.wk,+c.c,+c.r);if(R.f)return R.f;if((st.gef||{})[c.wk]===L.r)return 'Diese Minenwaffe wurde in dieser Runde bereits genutzt.';const f0=seKNichtBew(B,k);if(f0)return f0;
  let x=+R.w.mp||0;if(typ==='minenleger'&&!/vom Bug|geworfen/.test(seKE(R.w)))x=Math.max(0,x-1);const f=seKZahle(B,k,x+cr,1);if(f)return f;(st.gef=st.gef||{})[c.wk]=L.r;
  (L.minen=L.minen||[]).push({c:+c.c,r:+c.r,s:t.s,von:k,n:R.nm,dmg:seKMineDmg(R.w),e:seKE(R.w)});seKLogS(B,t.n+' legt eine Mine.','Feld '+(+c.c+1)+'/'+(+c.r+1)+' ('+R.nm+')',k);return ''}
 if(c.a==='man')return seKManE5(B,c,A,W,t,st,cr);
 if(c.a==='modul')return seKModE5(B,c,A,W,t,st,cr);
 return 'Unbekannte Aktion.'}
function seKRammInfo(A,k){const t=seKTok(A,k),p=A.pos[k],W=seKWerte(A,k);if(!t||!p||!W)return null;const [dx,dy]=SE_DIR[p[2]],z=seKBelegt(A,k).get((p[0]+dx)+','+(p[1]+dy));if(!z)return null;const u=seKTok(A,z);if(!u||u.s===t.s)return null;const st=A.st[k]||{};
 const ram=seKWaffen(W.s).find(x=>x.w.k==='Ramm'&&['B','BM'].includes(x.pos))||null;const f=[];if(W.treibt)f.push('Segel ausgefallen');if(W.v.bsR&&(st.bs||{}).R>=W.v.bsR)f.push('Rumpf ausgefallen');if((st.m||{}).fest)f.push('festgehalten');if((st.m||{}).anker)f.push('verankert');
 const anl=((st.zug||{}).felder||0)>=2||W.s.typ==='dromone';return {z,ram,f,anl,kosten:(+W.v.fahrt||1)+W.segel+(((st.m||{}).z_bremse)?1:0)+1}}
function seKRammIt(A,B,k,I,c,o){o=o||{};const it={art:'ramm',von:k,z:I.z,sys:'R',wk:I.ram?I.ram.kk:'',wn:I.ram?I.ram.n:'',w:c.w,d:c.d,bonRamm:o.bonRamm||0,dann:o.dann||null};it.mods=seKModL(A,k,it,{rw:I.ram?I.ram.w:null,d:1});return it}
function seKFeuer(B,c,A,W){const L=B.lauf,k=c.k,st=L.s[k],t=seKTokB(B,k),typ=W.s.typ,man=c.man||null;const f0=seKNichtBew(B,k);if(f0)return f0;
 if(man){const soll={feuerschneise:'feuerfregatte',lanzen:'sonnenkreuzer',vernichtung:'leerenzerstoerer'}[man];if(soll!==typ)return 'Manöver nicht verfügbar.';if(man==='vernichtung'&&st.einmal.man)return 'Nur einmal je Gefecht.'}
 if(c.pos2){const dop=typ==='linienschiff'&&!st.einmal.doppel&&[c.pos,c.pos2].sort().join()==='BB,SB',rsk=W.M.includes('Runen-Salvenkoordination')&&!st.einmal.rsk;if(!dop&&!rsk&&man!=='vernichtung')return 'Salve aus zwei Positionen nicht verfügbar.'}
 const vis=seKSichtS(B,t.s),zahl={},ziel={},Z3=new Set(),plan={pos:c.pos,pos2:c.pos2,salve:!!c.salve,man,items:[]};let reserve='';
 for(const it of (c.A||[]).slice(0,16)){const z=seKKlar(B,it.z),wk=it.wk,nm=(W.s.waffen||{})[wk],w=v1086W(nm);if(!w)return 'Waffe fehlt.';const pos=seKSlotPos(wk);
  if(plan.salve&&![c.pos,c.pos2].includes(pos))return nm+' gehört nicht zur Salve.';if(man==='feuerschneise'&&(w.k!=='Feuer'||pos!==c.pos))return 'Feuerschneise: nur Feuer-Waffen einer Position.';if(man==='lanzen'&&(w.k!=='Licht'||!['B','BM'].includes(pos)))return 'Lanzenfächer: nur Licht-Waffen am Bug.';
  if(man==='vernichtung'&&!['B','BM',c.pos].includes(pos))return 'Vernichtungssalve: eine Seite und der Bug.';
  zahl[wk]=(zahl[wk]||0)+1;if(zahl[wk]>seKAnz(w))return 'Zu viele Angriffe mit '+nm+'.';if(ziel[wk]&&ziel[wk]!==z)return nm+': alle Angriffe auf dasselbe Ziel.';ziel[wk]=z;
  const sys=it.sys;if(!['R','S','C'].includes(sys))return 'System fehlt.';
  if(seKIstGeb(z)){if(!seKZielOk(B,z))return 'Gebäude bereits zerstört.'}else{if(!seKAktiv(B,z))return 'Ziel nicht im Gefecht.';if(!seKFeind(B,k,z))return 'Ziel gehört zur eigenen Seite.';if(!vis.has(z))return 'Ziel nicht sichtbar.';if(w.hit[SE_SI[sys]]==null)return nm+' kann '+SE_SN[sys]+' nicht angreifen.';if(/nur Segel oder Crew/.test(seKE(w))&&sys==='R')return nm+': nur Segel oder Crew.'}
  const P=seKPruef(A,k,wk,z,{});if(P.chk.some(x=>!x.ok&&/Feuerte/.test(x.t))&&zahl[wk]===1){if(W.M.includes('Reservebolzen-Kammer')&&!st.einmal.reserve&&!reserve)reserve=wk;else return nm+': feuerte in dieser Runde bereits.'}
  const bad=P.chk.find(x=>!x.ok&&!/Feuerte/.test(x.t));if(bad)return nm+': '+bad.t+' – nicht erfüllt.';if(man==='lanzen'){if(zahl[wk]===1&&Z3.has(z))return 'Lanzenfächer: drei verschiedene Ziele.';Z3.add(z)}
  plan.items.push({wk,z,sys,P,aus:it.aus||[],an:it.an||[],w:it.w,d:it.d,stoer:it.stoer})}
 if(!plan.items.length)return 'Keine Angriffe angegeben.';if(man==='lanzen'&&Object.keys(zahl).length>3)return 'Lanzenfächer: höchstens drei Waffen.';
 const K=seKKosten(A,k,plan);const f=seKZahle(B,k,K.mp,1);if(f)return f;
 const items=[];let jagd=false;for(const p of plan.items){const ctx={d:p.P.d,deck:p.P.deck,rw2:p.P.rw,salve:plan.salve,man,jagdWeg:jagd};const it={art:'w',von:k,z:p.z,sys:p.sys,wk:p.wk,wn:(W.s.waffen||{})[p.wk],w:p.w,d:p.d,stoer:p.stoer};
  it.mods=seKModL(A,k,it,ctx).filter(m=>m.an?!p.aus.includes(m.id):p.an.includes(m.id));if(it.mods.some(m=>m.id==='jagd'))jagd=true;items.push(it)}
 for(const wk of Object.keys(zahl))(st.gef=st.gef||{})[wk]=L.r;if(reserve)st.einmal.reserve=1;
 const sN=plan.salve?0:Object.keys(zahl).filter(wk=>(v1086W((W.s.waffen||{})[wk])||{}).p==='S').length;if(sN&&W.M.includes('Schnelllade-Gestelle'))st.schnell={r:L.r,n:((st.schnell&&st.schnell.r===L.r)?st.schnell.n:0)+sN};
 if(plan.salve&&typ==='handelsgaleone')st.galeone=L.r;if(c.pos2){if(typ==='linienschiff'&&[c.pos,c.pos2].sort().join()==='BB,SB'&&!st.einmal.doppel)st.einmal.doppel=1;else st.einmal.rsk=1}if(man==='vernichtung')st.einmal.man=1;
 if(jagd)delete st.m.jagd;if(plan.salve&&st.m.man_galeasse)delete st.m.man_galeasse;if(st.m.man_bombardenkreuzer&&plan.items.some(p=>seKSlotPos(p.wk)==='B'))delete st.m.man_bombardenkreuzer;
 if(st.m.man_runenkreuzer){const n=Object.keys(zahl).filter(wk=>(v1086W((W.s.waffen||{})[wk])||{}).k==='Runen').length;st.m.man_runenkreuzer.n=(st.m.man_runenkreuzer.n||2)-n;if(st.m.man_runenkreuzer.n<=0)delete st.m.man_runenkreuzer}
 for(const p of plan.items){if(seKIstGeb(p.z))continue;const zs=L.s[p.z],zb=seBogen(B,p.z)||{};if(zb.typ==='diplomatenschiff')(zs.dipl=zs.dipl||{})[k]=1;if(zb.typ==='schmugglerbrigg')(zs.einmal=zs.einmal||{}).dopp=1}
 seKAngreifer(B,k);const was=man?({feuerschneise:'Feuerschneise',lanzen:'Lanzenfächer',vernichtung:'Vernichtungssalve'})[man]:plan.salve?'Salve ('+SE_PN[c.pos]+(c.pos2?' + '+SE_PN[c.pos2]:'')+')':'Waffe '+items[0].wn;
 seKLog(B,t.n+': '+was+' – '+items.length+' Angriff'+(items.length>1?'e':'')+' ('+K.mp+' MP).',k);seKAngNeu(B,k,items,{man,txt:t.n+': '+was});return ''}
/* Typmanöver mit Angriff, Entern, Rammen, Fläche, Minen, Befehl */
function seKBewegen(B,k,plan){const L=B.lauf,st=L.s[k],alt=B.pos[k].slice();if(plan&&plan.ziel){B.pos[k]=plan.ziel;st.bew=L.r;st.zug.felder=(st.zug.felder||0)+((plan.wege||[]).length);seKMinenPruef(B,k,alt);if(plan.deb)for(let i=0;i<plan.deb;i++)if(seKAktiv(B,k))seKSchaden(B,k,'R',swRnd(6),'Trümmerfeld')}}
function seKManE5(B,c,A,W,t,st,cr){const L=B.lauf,k=c.k,typ=W.s.typ,T=v1086Ship(typ),man=(T&&T.man)||['',0,''],z=c.z,seg=W.segel;const ein=/Einmal/.test(man[2]);if(ein&&st.einmal.man)return 'Nur einmal je Gefecht.';
 const adj=y=>y&&seKAktiv(B,y)&&seKDist(seKZellenK(B,k),seKZellenK(B,y))<=1;const vorBug=()=>{const I=seKRammInfo(seKAns(B.id),k);return I?I.z:null};
 const enterIt=(y,bon)=>({art:'enter',von:k,z:y,mods:seKEnterMods(A,k,{art:'enter'},{bon}),w:c.w,d:c.d});
 if(['feuerfregatte','sonnenkreuzer','leerenzerstoerer'].includes(typ))return 'Dieses Manöver wird im Angriffsfenster gewählt.';
 if(typ==='dromone'){let n=2,pl=null;while(n>0){pl=seKFahrt(A,k,n);if(pl.ok)break;n--}const x=2+(n&&pl.ok?pl.cost:0);const f=seKZahle(B,k,x,0);if(f)return f;if(n&&pl.ok)seKBewegen(B,k,pl);seKLog(B,t.n+': Rammfahrt ('+n+' Feld'+(n===1?'':'er')+', '+x+' MP).',k);
  const A2=seKAns(B.id),I=seKRammInfo(A2,k);if(I&&!I.f.length&&seKAktiv(B,k)){seKAngreifer(B,k);seKAngNeu(B,k,[seKRammIt(A2,B,k,I,c,{bonRamm:1})],{txt:t.n+': Rammfahrt'})}else seKLog(B,t.n+': kein Ziel vor dem Bug – keine Rammung.',k);return ''}
 if(typ==='enterbrecher'){const I=seKRammInfo(A,k);if(!I)return 'Kein gegnerisches Schiff direkt vor dem Bug.';if(I.f.length)return 'Nicht möglich: '+I.f.join(', ')+'.';if(seKCrewAus(B,k))return 'Crew ausgefallen – kein Entern.';const f=seKZahle(B,k,4+seg,1);if(f)return f;seKAngreifer(B,k);
  seKLog(B,t.n+': Brechen und Entern.',k);seKAngNeu(B,k,[seKRammIt(A,B,k,I,c,{dann:enterIt(I.z,2)})],{txt:t.n+': Brechen und Entern'});return ''}
 if(typ==='drachenboot'){const pl=seKFahrt(A,k,2,{fix:0});if(!pl.ok)return pl.f;const f=seKZahle(B,k,3+seg,1);if(f)return f;seKBewegen(B,k,pl);seKLog(B,t.n+': Überfall.',k);
  if(z&&seKFeind(B,k,z)&&adj(z)&&seKAktiv(B,k)&&!seKCrewAus(B,k)){seKVerhaken(B,k,z);seKAngreifer(B,k);seKAngNeu(B,k,[enterIt(z,1)],{txt:t.n+': Überfall'})}else seKLog(B,t.n+': kein angrenzendes Ziel für den Überfall.',k);return ''}
 if(typ==='patrouillenbrigg'){if(!z||!seKFeind(B,k,z)||!seKAktiv(B,z))return 'Ziel wählen (gegnerisches Schiff).';if((L.s[z]||{}).bew!==L.r)return 'Das Ziel hat sich in dieser Runde noch nicht bewegt.';const pl=seKFahrt(A,k,2,{fix:0});if(!pl.ok)return pl.f;
  const d0=seKDist(seKZellenK(B,k),seKZellenK(B,z)),d1=seKDist(seZellen(pl.ziel,seLen(t)),seKZellenK(B,z));if(d1>=d0)return 'Abfangkurs muss auf das Ziel zuführen.';const f=seKZahle(B,k,2+seg,0);if(f)return f;seKBewegen(B,k,pl);seKLog(B,t.n+': Abfangkurs.',k);return ''}
 if(typ==='enterkaravelle'){if(!seKFeind(B,k,z)||!adj(z))return 'Angrenzendes gegnerisches Schiff wählen.';if(seKCrewAus(B,k))return 'Crew ausgefallen – kein Entern.';const f=seKZahle(B,k,3+cr,1);if(f)return f;seKAngreifer(B,k);
  const it=seKVerhakt(L,k,z)?enterIt(z,0):{art:'haken',von:k,z,mods:seKEnterMods(A,k,{art:'haken'},{}),w:c.w,dann:enterIt(z,0)};if(it.dann)it.dann.w=c.w2;seKAngNeu(B,k,[it],{txt:t.n+': Entersturm'});return ''}
 if(typ==='drachenjaeger'){if(!z||!seKVerhakt(L,k,z))return 'Nur gegen ein verhaktes Ziel.';const f=seKZahle(B,k,3+cr,1);if(f)return f;seKLog(B,t.n+': Einholen – '+(seKZiehen(B,z,k)?seKName(B,z)+' 1 Feld herangezogen':'kein freies Feld')+'.',k);return ''}
 if(typ==='grossdrachenjaeger'){if(!seKFeind(B,k,z)||!seKAktiv(B,z))return 'Gegnerisches Ziel wählen.';if(seKTokB(B,z).gr>1)return 'Nur gegen Größe I–II.';if(seKDist(seKZellenK(B,k),seKZellenK(B,z))>3)return 'Ziel weiter als 3 Felder.';if(!seKSichtS(B,t.s).has(z))return 'Ziel nicht sichtbar.';
  const f=seKZahle(B,k,3+cr,1);if(f)return f;seKAngreifer(B,k);const it={art:'netz',von:k,z,sys:'S',wn:'',w:c.w};it.mods=[{id:'feuer',t:'Feuerleitwert',v:+W.v.feuer||0,an:true}].filter(m=>m.v);seKAngNeu(B,k,[it],{txt:t.n+': Netze werfen'});return ''}
 if(typ==='sturmlandungsark'||typ==='truppenlandungsschiff'){const ok=typ==='truppenlandungsschiff'?(z&&vorBug()===z):(seKFeind(B,k,z)&&adj(z));if(!ok)return typ==='truppenlandungsschiff'?'Ziel muss direkt vor dem Bug liegen.':'Angrenzendes gegnerisches Schiff wählen.';
  if(seKCrewAus(B,k))return 'Crew ausgefallen – kein Entern.';const f=seKZahle(B,k,(+man[1]||2)+cr,1);if(f)return f;seKAngreifer(B,k);const Q=[enterIt(z,0)];if(typ==='sturmlandungsark'&&c.z2&&c.z2!==z&&seKFeind(B,k,c.z2)&&adj(c.z2))Q.push(enterIt(c.z2,0));seKAngNeu(B,k,Q,{txt:t.n+': '+man[0]});return ''}
 if(typ==='brander'){if(st.einmal.man)return 'Nur einmal.';if(!st.m.fest&&!seKNachbarn(B,k,1,[]).length)return 'Nur wenn verhakt oder angrenzend.';const f=seKZahle(B,k,3+cr,1);if(f)return f;st.einmal.man=1;seKSelbstWeg(B,k,'Brander zünden');return ''}
 if(typ==='sturmschiff'){const f=seKZahle(B,k,4+cr,1);if(f)return f;st.einmal.man=1;seKAngreifer(B,k);const ks=seKNachbarn(B,k,2,[]).map(u=>u.k);seKLog(B,t.n+': Sturmentladung ('+ks.length+' Schiff'+(ks.length===1?'':'e')+' in 2 Feldern).',k);
  seKFlSchaden(B,ks,[['C','3W8'],['S','2W8']],'Sturmentladung',15);for(const u of ks)if(seKAktiv(B,u))seKZustLog(B,u,'ersch',{},'Sturmentladung');return ''}
 if(typ==='minenleger'){const Z=(c.Z||[]).slice(0,3).map(x=>[+x[0],+x[1]]);if(!Z.length)return 'Bis zu 3 Felder hinter dem Heck wählen.';const p=B.pos[k],Zs=seZellen(p,seLen(t)),h=Zs[Zs.length-1],[dx,dy]=SE_DIR[p[2]],bel=seKBelegt(A,null);
  for(const [cc,rr] of Z){const d=Math.max(Math.abs(cc-h[0]),Math.abs(rr-h[1])),hinten=(cc-h[0])*(-dx)+(rr-h[1])*(-dy)>0;if(d>2||!hinten)return 'Minen nur in Felder hinter dem Heck (bis 2 Felder).';if(seKBlock(A,cc,rr)||bel.has(cc+','+rr))return 'Feld nicht frei.'}
  const f=seKZahle(B,k,4+cr,1);if(f)return f;st.einmal.man=1;for(const [cc,rr] of Z)(L.minen=L.minen||[]).push({c:cc,r:rr,s:t.s,von:k,n:'Minenteppich',dmg:['5W12','3W10','2W8'],e:''});seKLog(B,t.n+': Minenteppich ('+Z.length+' Minen).',k);return ''}
 if(typ==='admiralsschiff'){const zl=(c.zl||[]).filter(y=>y!==k&&seKAktiv(B,y)&&!seKFeind(B,k,y)&&seKDist(seKZellenK(B,k),seKZellenK(B,y))<=8).slice(0,3);if(!zl.length)return 'Verbündete Schiffe in 8 Feldern wählen.';const f=seKZahle(B,k,3+cr,1);if(f)return f;
  for(const y of zl){const sy=L.s[y];sy.mp=Math.min(18,sy.mp+1)}seKLog(B,t.n+': Flottenbefehl – '+zl.map(y=>seKName(B,y)).join(', ')+' je +1 MP.',k);return ''}
 return 'Manöver unbekannt.'}
function seKModE5(B,c,A,W,t,st,cr){const L=B.lauf,k=c.k,n=c.n,z=c.z;if(!W.M.includes(n))return 'Modul nicht an Bord.';
 if(n==='Admiralskristall'){if(st.befehl===L.r)return 'Befehl nur einmal je Runde.';if(!z||z===k||seKFeind(B,k,z)||!seKAktiv(B,z)||seKDist(seKZellenK(B,k),seKZellenK(B,z))>8)return 'Verbündetes Schiff in 8 Feldern wählen.';const f=seKZahle(B,k,2+cr,1);if(f)return f;st.befehl=L.r;const sz=L.s[z];sz.mp=Math.min(18,sz.mp+2);seKLog(B,t.n+': Befehl – '+seKName(B,z)+' +2 MP.',k);return ''}
 if(st.einmal[n])return 'Nur einmal je Gefecht.';
 if(n==='Sturmspule'){const f=seKZahle(B,k,3+cr,1);if(f)return f;st.einmal[n]=1;seKAngreifer(B,k);const K=seKKegel(A,k,'B',3,0),ks=seTeiln(B).filter(u=>u.k!==k&&seKAktiv(B,u.k)&&seKZellenK(B,u.k).some(([cc,rr])=>K.has(cc+','+rr))).map(u=>u.k);
  seKLog(B,t.n+': Sturmspule ('+ks.length+' Schiff'+(ks.length===1?'':'e')+' im Kegel).',k);seKFlSchaden(B,ks,[['C','4W10'],['S','2W10']],'Sturmspule',15);seKZustLog(B,k,'ersch',{},'Sturmspule');return ''}
 if(n==='Zündkammer'){if(!st.m.fest&&!seKNachbarn(B,k,1,[]).length)return 'Nur wenn verhakt oder angrenzend.';const f=seKZahle(B,k,3+cr,1);if(f)return f;st.einmal[n]=1;seKSelbstWeg(B,k,'Zündkammer');return ''}
 if(n==='Enterportal'){if(!seKFeind(B,k,z)||!seKAktiv(B,z))return 'Gegnerisches Ziel wählen.';if(seKDist(seKZellenK(B,k),seKZellenK(B,z))>4)return 'Ziel weiter als 4 Felder.';if(seKCrewAus(B,k))return 'Crew ausgefallen – kein Entern.';
  for(const u of seTeiln(B))if(seKAktiv(B,u.k)&&seKMods(seBogen(B,u.k)).includes('Dimensionsanker')&&(seKDist(seKZellenK(B,u.k),seKZellenK(B,k))<=6||seKDist(seKZellenK(B,u.k),seKZellenK(B,z))<=6))return 'Ein Dimensionsanker verhindert das Enterportal.';
  const f=seKZahle(B,k,4+cr,1);if(f)return f;st.einmal[n]=1;seKAngreifer(B,k);seKAngNeu(B,k,[{art:'enter',von:k,z,mods:seKEnterMods(A,k,{art:'enter'},{bon:2}),w:c.w,d:c.d}],{txt:t.n+': Enterportal'});return ''}
 return 'Modulaktion unbekannt.'}
/* ---------------- Geschützgebäude am Rundenende */
function seKGebZiele(B,g,w,vis){const out=[];if(!w)return out;for(const t of seTeiln(B)){if(t.s===g.hs||!seKAktiv(B,t.k)||!vis.has(t.k))continue;const d=seKDist([[g.c,g.r]],seKZellenK(B,t.k));if(d>(+w.rw||0)||d<(+w.min||0))continue;const si=w.hit[0]!=null?0:w.hit[1]!=null?1:2;out.push({z:t.k,d,sys:['R','S','C'][si]})}return out.sort((a,b)=>a.d-b.d)}
function seKGebStart(B){const L=B.lauf,G=seKGebAlle(B).filter(g=>g.wf.length&&!g.g.weg),q=[];for(const g of G){const vis=seKSichtS(B,g.hs,[[g.c,g.r]]);g.wf.forEach((nm,wi)=>{const w=v1086W(nm);if(!w||['Mine','Ramm','Entern'].includes(w.k))return;const Z=seKGebZiele(B,g,w,vis)[0];q.push({g:g.k,hs:g.hs,wi,wn:nm,z:Z?Z.z:'',sys:Z?Z.sys:'R'})})}
 if(!q.some(x=>x.z))return false;V1132.seq++;L.gf={id:'f'+Date.now().toString(36)+V1132.seq,q,ok:{}};seKLog(B,'Rundenende: Geschützgebäude richten sich aus – die haltende Seite bestätigt die Ziele.');return true}
function seKGebBest(B,c,wer){const L=B.lauf,F=L.gf;if(!F)return 'Keine Geschützgebäude zu bestätigen.';if(c.id!==F.id)return 'Bereits bestätigt.';const s=+c.s;if(wer!=='SL'&&s!==seSpSeite(B))return 'Nur die haltende Seite bestätigt.';
 for(const x of c.z||[]){const it=F.q[+x.i];if(!it||it.hs!==s)continue;it.z=x.z?seKKlar(B,x.z):'';if(['R','S','C'].includes(x.sys))it.sys=x.sys}F.ok[s]=1;
 const offen=[...new Set(F.q.filter(x=>x.z).map(x=>x.hs))].filter(h=>!F.ok[h]);if(offen.length)return '';
 const items=[];for(const x of F.q){if(!x.z)continue;const g=seKGebAlle(B).find(y=>y.k===x.g),w=v1086W(x.wn);if(!g||g.g.weg||!w||!seKAktiv(B,x.z))continue;const vis=seKSichtS(B,g.hs,[[g.c,g.r]]);const ok=seKGebZiele(B,g,w,vis).find(y=>y.z===x.z);if(!ok)continue;if(w.hit[SE_SI[x.sys]]==null)continue;
  const A=seKAns(B.id),li=seKLinieZ(A,[[g.c,g.r]],seKZellenK(B,x.z),[x.z]),zm=(L.s[x.z].m||{}),mods=[];const add=(id,t,v)=>{if(v)mods.push({id,t,v})};add('feuer','Feuerleitwert (Gebäudewert ÷ 2)',Math.ceil(g.gw/2));add('waffe','Waffe gegen '+SE_SN[x.sys],+w.hit[SE_SI[x.sys]]||0);
  if(ok.d>(+w.rw||0)/2)add('weit','Weite Entfernung',-2);if(li&&li.deck&&!/Steilfeuer/.test(seKE(w)))add('deck','Deckung ('+li.deck+')',-2);if(zm.z_mark)add('mark','Ziel markiert',zm.z_mark.v||2);if(seKImNebel(A,x.z))add('nebelZ','Ziel benebelt',-2);
  items.push({art:'w',von:g.k,z:x.z,sys:x.sys,wn:x.wn,wk:'',mods})}
 delete L.gf;if(!items.length){seKLog(B,'Geschützgebäude: kein Ziel – sie feuern nicht.');seKRundeFort(B);return ''}seKLog(B,'Geschützgebäude feuern ('+items.length+' Angriffe).');seKAngNeu(B,'geb',items,{nach:'runde',txt:'Geschützgebäude feuern'});return ''}
/* ---------------- Zug- und Rundenablauf */
function seKAblauf(B,k){const st=B.lauf.s[k];if(!st||!st.m)return;for(const [n,m] of Object.entries(st.m))if(m&&m.e!=null&&m.e<=st.zuege)delete st.m[n]}
function seKWeiter(B){const L=B.lauf;if(L.cur)seKAblauf(B,L.cur);const R=seKReihe(B);let i=R.indexOf(L.cur);if(i<0&&L.cur){const all=(L.phase==='ueb'?L.uord:L.ord);i=all.indexOf(L.cur);const nx=all.slice(i+1).find(k=>R.includes(k));L.cur=nx||null}else L.cur=R[i+1]||null;
 if(!L.cur){if(L.phase==='ueb'){L.phase='normal';L.r=1;seKLog(B,'Überraschungsrunde beendet.')}else{if(L.gfR!==L.r&&seKGebStart(B)){L.gfR=L.r;L.cur=null;return}seKRundenEnde(B)}L.cur=seKReihe(B)[0]||null}seKZugStart(B)}
function seKRundeFort(B){const L=B.lauf;seKRundenEnde(B);L.cur=seKReihe(B)[0]||null;seKZugStart(B)}
{const _r=seKRundenEnde;seKRundenEnde=function(B){const L=B.lauf;for(const st of Object.values(L.s||{})){const nb=(st.m||{}).z_nebel;if(nb){nb.n--;if(nb.n<=0)delete st.m.z_nebel;else nb.t='Benebelt ('+nb.n+' Rd.): Angriffe −2'}}return _r.apply(this,arguments)}}
function seKSnap(B,k){const st=B.lauf.s[k];return JSON.stringify({p:B.pos[k],mp:st.mp,used:st.used,m:st.m,zug:{kiel:st.zug.kiel,leser:st.zug.leser,felder:st.zug.felder||0},einmal:st.einmal})}
{const _n=seKNeuSt;seKNeuSt=function(B,k){const o=_n.apply(this,arguments);const s=seBogen(B,k)||{};o.puffer=seKMods(s).includes('Sternenschild')?8*((+s.gr||0)+1):0;o.gef={};return o}}
{const _z=seKZugStart;seKZugStart=function(B){const L=B.lauf,k=L.cur,st=k&&L.s[k];const mp0=st?st.mp:0,zu0=st?st.zuege:0;_z.apply(this,arguments);if(!st)return;st.used=st.reakN||0;st.reakN=0;st.zug.felder=0;const m=st.m=st.m||{},n=seKName(B,k);
 if(m.z_ersch){const ab=Math.min(2,zu0>=1?Math.max(0,st.mp-mp0):st.mp);st.mp-=ab;delete m.z_ersch;seKLog(B,n+' ist erschüttert: Regeneration −'+ab+'.',k)}
 const s=seBogen(B,k)||{},M=seKMods(s);
 if(m.z_brand){const b=m.z_brand.n;seKSchaden(B,k,'S',seKWurf(b+'W6').s,'Brand '+b);if(seKAktiv(B,k))seKSchaden(B,k,'R',M.includes('Stasislager')?seKWurf('1W6').s:seKWurf(b+'W6').s,'Brand '+b)}
 if(m.z_leck&&seKAktiv(B,k))seKSchaden(B,k,'R',seKWurf('1W8').s,'Leck');
 if(m.z_haft&&seKAktiv(B,k)){const h=m.z_haft;delete m.z_haft;for(const d of h.d)if(seKAktiv(B,k))seKSchaden(B,k,'R',typeof d==='number'?d:seKWurf(d).s,'Haftmine')}
 if(!seKAktiv(B,k)){seKLog(B,n+' fällt zu Beginn des Zuges aus.');seKWeiter(B)}}}
/* ---------------- Befehle: Etappe-5-Aktionen, Sperre während eines Angriffs, Minen nach Bewegung */
const SE_NEU5=['feuer','ramm','haken','entern','notrep','notvers','loeschen','kappen','mine'];
function seKWahl(B,c,wer){const L=B.lauf,k=c.k,st=L.s[k];if(!st)return 'Schiff unbekannt.';if(wer!=='SL'&&!seKDarfB(B,k,wer))return 'Du steuerst dieses Schiff nicht.';if(c.lafette!=null)st.lafette=c.lafette||'';if(c.elem!=null&&wer==='SL')st.elem=c.elem||'';return ''}
{const _t=seTun;seTun=function(B,c,wer){const L=B.lauf;if(!L||B.status!=='laeuft')return _t.apply(this,arguments);c=Object.assign({},c);for(const f of ['k','z','z2'])if(c[f])c[f]=seKKlar(B,c[f]);if(Array.isArray(c.zl))c.zl=c.zl.map(y=>seKKlar(B,y));
 const sl=wer==='SL';if(c.a==='reak'){const f=seKReak(B,c,wer);if(!f){seKAngLauf(B)}return f}if(c.a==='gf')return seKGebBest(B,c,wer);if(c.a==='wahl')return seKWahl(B,c,wer);
 if((L.ang||L.gf)&&!(sl&&['korr','setz'].includes(c.a)))return 'Ein Angriff wird gerade abgehandelt – bitte warten.';
 const typ=c.k?((seBogen(B,c.k)||{}).typ):'';let r;
 if(SE_NEU5.includes(c.a)||(c.a==='man'&&SE_MAN_E5.includes(typ))||(c.a==='modul'&&SE_MOD_E5.includes(c.n))){const f=seKVorAkt(B,c,wer);if(f)return f;const snap=seKSnap(B,c.k);r=seKAkt(B,c,wer);if(!r){const st=L.s[c.k];if(st&&st.zug)st.zug.hist.push({s:snap,deb:1})}}
 else{const k=c.k,alt=k&&B.pos[k]?B.pos[k].slice():null,st=k&&L.s[k];r=_t.call(this,B,c,wer);
  if(!r&&st&&alt&&['fahrt','man','seit','wende','modul'].includes(c.a)){const p=B.pos[k];if(p&&(p[0]!==alt[0]||p[1]!==alt[1]||p[2]!==alt[2])){st.bew=L.r;if(p[2]===alt[2])st.zug.felder=(st.zug.felder||0)+Math.abs(p[0]-alt[0])+Math.abs(p[1]-alt[1]);seKMinenPruef(B,k,alt)}}}
 if(!r&&L.cur&&!L.ang&&!L.gf){const st=L.s[L.cur];if(st&&(st.weg||st.erob)){seKLog(B,seKName(B,L.cur)+' kann nicht weiterkämpfen – der Zug endet.');seKWeiter(B)}}return r}}
async function seKCmd(bid,c){const B=seB(bid);if(!B)return;if(sbSl()){const f=seTun(B,c,'SL');if(f){status(f,true)}else{v7Dirty++;sePubPlan()}seKNeu();return}
 const ich=v1095Ich(),A=seKAns(bid);if(!['weiter','reak','gf','wahl'].includes(c.a)){const L=A.L;if(L.cur!==c.k){status('Dieses Schiff ist nicht am Zug.',true);return}if(L.ang||L.gf){status('Ein Angriff wird gerade abgehandelt – bitte warten.',true);return}}
 V1131.seq++;const cmd=Object.assign({n:Date.now()*10+(V1131.seq%10)},c);V1131.send[bid]=cmd.n;status('Befehl gesendet – die Spielleitung führt ihn in wenigen Sekunden aus.');
 try{await v1097Mod(V1115_T,'schlachten/'+ich+'.json',sbTok(),o=>{o=o&&o.b?o:{v:1,b:{}};o.se=o.se||{};const e=o.se[bid]=Object.assign({},o.se[bid]||{});e.cmd=(e.cmd||[]).concat([cmd]).slice(-40);o.t=Date.now();return o},'Schiffskampf · '+v1095Wer())}catch(e){status('Befehl nicht gesendet: '+(e.message||e),true)}seKNeu()}
/* ---------------- Veröffentlichung: Zustände, Wracks, Gebäude, eigene Minen, Reaktionsfragen, Gebäudefeuer */
function seKTxtSp(B,x,own){for(const t of seTeiln(B))if(!own.has(t.k)&&t.n&&x.includes(t.n))x=x.split(t.n).join(seTypN(t.typ));return x}
{const _p=sePubB;sePubB=function(B){const o=_p.apply(this,arguments);if(B.status!=='laeuft'||!B.lauf||!o.lauf)return o;const L=B.lauf,sp=seSpSeite(B),gk=k=>'g'+seHash(k),own=new Set(seTeiln(B).filter(t=>t.s===sp&&!t.hid).map(t=>t.k)),pk=k=>own.has(k)?k:gk(k);
 const ZE=['z_brand','z_leck','z_mark','z_nebel','z_bremse','z_blend','z_ersch','z_verstr','z_dreh','z_stoer','z_bann','z_bresche','fest','aus','durchbruch','haken','anker','nebelP'];
 for(const t of seTeiln(B)){if(own.has(t.k))continue;const x=o.lauf.s[gk(t.k)];if(!x)continue;const st=L.s[t.k]||{};x.m=Object.fromEntries(Object.entries(st.m||{}).filter(([n])=>ZE.includes(n)).map(([n,v])=>[n,{t:v.t,v:v.v,n:v.n}]));x.erob=st.erob?1:0;x.weg=st.weg?1:0}
 o.lauf.deb=L.deb||[];o.lauf.geb=Object.fromEntries(Object.entries(L.geb||{}).map(([k,g])=>[k,{weg:g.weg?1:0}]));o.lauf.minen=(L.minen||[]).filter(m=>m.s===sp).map(m=>({c:m.c,r:m.r,n:m.n}));
 o.lauf.log=(L.log||[]).filter(e=>!e.k||own.has(e.k)||o.lauf.s[gk(e.k)]).slice(-80).map(e=>({r:e.r,x:seKTxtSp(B,e.x,own)}));
 if(L.ang){const G=L.ang,F=G.frage;o.lauf.ang={txt:seKTxtSp(B,G.txt||'Angriff wird abgehandelt',own)};if(F)o.lauf.ang.wart=1;if(F&&F.seite===sp)o.lauf.ang.frage={id:F.id,art:F.art,txt:seKTxtSp(B,F.txt,own),opt:F.opt.map(x=>({k:x.k,n:x.n,t:x.t,e:x.e||''}))}}
 if(L.gf){const vis=seKSichtS(B,sp),Gs=seKGebAlle(B);const q=L.gf.q.map((x,i)=>Object.assign({i},x)).filter(x=>x.hs===sp);o.lauf.gf={id:L.gf.id,s:sp,ok:L.gf.ok[sp]?1:0,q:q.map(x=>{const g=Gs.find(y=>y.k===x.g),w=v1086W(x.wn);return {i:x.i,gn:g?g.n:'',wn:x.wn,z:x.z?pk(x.z):'',sys:x.sys,opt:g?seKGebZiele(B,g,w,vis).map(y=>({z:pk(y.z),n:own.has(y.z)?seKName(B,y.z):seTypN((seKTokB(B,y.z)||{}).typ),d:y.d})):[]}})}}
 return o}}
/* ---------------- Oberfläche: Seitenleiste im Gefecht */
function seKZielListe(A,k,wk){const t=seKTok(A,k),out=[];if(!t)return out;for(const u of A.tok){if(u.s===t.s||!A.pos[u.k])continue;const su=A.st[u.k]||{};if(su.weg||su.erob)continue;out.push({z:u.k,n:(A.sl||A.voll(u.k))?u.n:seTypN(u.typ),P:seKPruef(A,k,wk,u.k,{})})}
 for(const g of seKGebF(A.F,A.L||{})){if(g.g.weg)continue;out.push({z:g.k,n:g.n,P:seKPruef(A,k,wk,g.k,{})})}return out.sort((a,b)=>(b.P.ok-a.P.ok)||((a.P.d||99)-(b.P.d||99)))}
function seKSysVor(w,z){if(seKIstGeb(z))return 'R';const nurSC=/nur Segel oder Crew/.test(seKE(w));for(const s of ['R','S','C']){if(nurSC&&s==='R')continue;if(w.hit[SE_SI[s]]!=null)return s}return 'R'}
function seKPlanNeu(A,E,k,o){const W=seKWerte(A,k),st=A.st[k]||{},L=A.L||{};if(!W)return;let ws=[];
 if(o.wk){const w=v1086W((W.s.waffen||{})[o.wk]);if(w)ws=[{kk:o.wk,w,pos:seKSlotPos(o.wk)}]}
 else{const P=[o.pos].concat(o.pos2?[o.pos2]:[]).concat(o.man==='vernichtung'?['B','BM']:[]).concat(o.man==='lanzen'?['B','BM']:[]);ws=seKWaffen(W.s).filter(x=>P.includes(x.pos)&&!['Mine','Ramm'].includes(x.w.k)&&(st.gef||{})[x.kk]!==L.r);
  if(o.man==='feuerschneise')ws=ws.filter(x=>x.w.k==='Feuer');if(o.man==='lanzen')ws=ws.filter(x=>x.w.k==='Licht').slice(0,3)}
 if(!ws.length){status('Keine feuerbereiten Waffen.',true);return}const items=[],benutzt=new Set();
 for(const x of ws){const Z=seKZielListe(A,k,x.kk).filter(y=>y.P.ok);let z=(E.ziel&&Z.find(y=>y.z===E.ziel))?E.ziel:'';if(o.man==='lanzen'){const f=Z.find(y=>!benutzt.has(y.z));z=(E.ziel&&!benutzt.has(E.ziel)&&Z.find(y=>y.z===E.ziel))?E.ziel:(f?f.z:'');if(z)benutzt.add(z)}else if(!z&&Z[0])z=Z[0].z;
  for(let i=0;i<seKAnz(x.w);i++)items.push({wk:x.kk,z,sys:seKSysVor(x.w,z),aus:[],an:[],w:'',d:'',stoer:'Waffen',nr:i+1})}
 E.plan={k,salve:!o.wk,pos:o.pos||seKSlotPos(o.wk),pos2:o.pos2||null,man:o.man||null,items}}
function seKPlanHtml(A,E,k){const P=E.plan,W=seKWerte(A,k),st=A.st[k]||{};const MN={feuerschneise:'Feuerschneise',lanzen:'Lanzenfächer',vernichtung:'Vernichtungssalve'};
 let h='<div class="se-plan"><div class="fd-h">Angriffsfenster · '+esc(P.man?MN[P.man]:P.salve?'Salve '+SE_PN[P.pos]+(P.pos2?' + '+SE_PN[P.pos2]:''):'Einzelfeuer')+'</div>';
 P.items.forEach((it,i)=>{const nm=(W.s.waffen||{})[it.wk],w=v1086W(nm);if(!w)return;const Z=seKZielListe(A,k,it.wk),Pr=seKPruef(A,k,it.wk,it.z||null,{});
  h+='<div class="se-pi"><div><b>'+esc(nm)+'</b> <small>'+esc(w.k)+' · '+w.mp+' MP'+(seKAnz(w)>1?' · Angriff '+it.nr+'/'+seKAnz(w):'')+'</small></div>';
  h+='<div class="fd-row">Ziel <select data-skp="z" data-i="'+i+'"><option value="">– nicht feuern –</option>'+Z.map(x=>'<option value="'+esc(x.z)+'"'+(x.z===it.z?' selected':'')+'>'+esc(x.n)+' · '+(x.P.d!=null?x.P.d+' F.':'')+(x.P.ok?'':' (nicht möglich)')+'</option>').join('')+'</select></div>';
  if(it.z){h+='<div class="fd-row">System <select data-skp="sys" data-i="'+i+'">'+['R','S','C'].map(s=>{const no=!seKIstGeb(it.z)&&(w.hit[SE_SI[s]]==null||(s==='R'&&/nur Segel oder Crew/.test(seKE(w))));return '<option value="'+s+'"'+(s===it.sys?' selected':'')+(no?' disabled':'')+'>'+SE_SN[s]+(no?' (–)':(w.hit[SE_SI[s]]?' ('+(w.hit[SE_SI[s]]>0?'+':'')+w.hit[SE_SI[s]]+')':''))+'</option>'}).join('')+'</select>'
    +(/Störung/.test(seKE(w))?' Störung <select data-skp="stoer" data-i="'+i+'">'+['Segel','Rumpf','Crew','Waffen','Navigation','Tarnung','Versorgung','Spezial'].map(c=>'<option'+(c===it.stoer?' selected':'')+'>'+c+'</option>').join('')+'</select>':'')+'</div>';
   h+='<div class="se-chk">'+Pr.chk.map(c=>'<span class="'+(c.ok?'ja':'nein')+'">'+esc(c.t)+'</span>').join('')+'</div>';
   const M=seKModL(A,k,{art:'w',wk:it.wk,z:it.z,sys:it.sys},{d:Pr.d,deck:Pr.deck,rw2:Pr.rw,salve:P.salve,man:P.man});let sum=0;
   h+='<div class="se-mods">'+M.map(m=>{const an=m.an?!it.aus.includes(m.id):it.an.includes(m.id);if(an)sum+=m.v;return '<label class="fd-c"><input type="checkbox" data-skp="mod" data-i="'+i+'" data-id="'+m.id+'" data-def="'+(m.an?1:0)+'"'+(an?' checked':'')+'> '+esc(m.t)+' '+(m.v>0?'+':'')+m.v+'</label>'}).join('')+'</div>';
   let rk='';if(A.sl){try{const ign=/gnoriert RK-Boni aus Modulen/.test(seKE(w))?'alle':/Ignoriert Crew-RK-Boni/.test(seKE(w))?'C':null;rk=' · gegen RK '+seKRK(A.B,it.z,it.sys,ign).rk}catch(e){}}
   h+='<div class="fd-n">Angriff: W20 '+(sum>=0?'+ ':'− ')+Math.abs(sum)+rk+' · Schaden '+esc(seKIstGeb(it.z)?(w.dmg[0]||'')+' ×2':(w.dmg[SE_SI[it.sys]]||'–'))+'</div>';
   h+='<div class="fd-row">W20 <input type="number" min="1" max="20" data-skp="w" data-i="'+i+'" value="'+esc(it.w)+'" style="width:52px"> Schaden <input type="number" min="0" data-skp="d" data-i="'+i+'" value="'+esc(it.d)+'" style="width:60px"> <small>leer = App würfelt</small></div>'}
  h+='</div>'});
 const K=seKKosten(A,k,Object.assign({},P,{items:P.items.filter(x=>x.z)}));h+='<p class="fd-n">Kosten: <b>'+K.mp+' MP</b> ('+esc(K.t)+') · vorhanden '+st.mp+' MP</p><div class="fd-row"><button data-sk5="feuer">Feuer</button> <button class="minor" data-sk5="planx">Abbrechen</button></div></div>';return h}
function seKAngHtml(A,E){const L=A.L,sl=A.sl;let h='';
 if(L.ang){const G=L.ang,F=G.frage||null;h+='<div class="se-ang"><b>Angriff läuft</b> <span class="fd-n">'+esc(G.txt||'')+'</span>';
  if(F){const darf=sl||F.opt.some(o=>seKDarf(A,o.k));h+='<div class="se-frage"><p class="fd-n"><b>Reaktion:</b> '+esc(F.txt)+'</p>';
   if(darf)h+=F.opt.map(o=>(sl||seKDarf(A,o.k))?'<div class="fd-row"><button data-skr="'+esc(o.k)+'" data-e="'+esc(o.e||'')+'" data-id="'+esc(F.id)+'">'+esc(o.n)+'</button> <small>'+esc(o.t)+'</small></div>':'').join('')
    +'<div class="fd-row">'+(F.art!=='anker'?'Wurf vom Tisch <input type="number" min="1" max="'+(F.art==='reaktiv'?12:20)+'" id="seKRw" style="width:52px"> ':'')+'<button class="minor" data-skr="" data-id="'+esc(F.id)+'">Keine Reaktion</button></div>';else h+='<p class="fd-n">Warte auf die Antwort des Steuernden.</p>';h+='</div>'}
  else if(G.wart)h+='<p class="fd-n">Warte auf eine Reaktion der Gegenseite.</p>';h+='</div>'}
 if(L.gf){const F=L.gf;h+='<div class="se-ang"><b>Geschützgebäude am Rundenende</b>';
  if(sl){const B=A.B,Gs=seKGebAlle(B);for(const s of [...new Set(F.q.map(x=>x.hs))]){const q=F.q.map((x,i)=>Object.assign({i},x)).filter(x=>x.hs===s);h+='<div class="fd-g">'+esc((B.seiten[s]||{}).n||('Seite '+(s+1)))+(F.ok[s]?' · bestätigt':'')+'</div>';
    for(const x of q){const g=Gs.find(y=>y.k===x.g),w=v1086W(x.wn),O=g?seKGebZiele(B,g,w,seKSichtS(B,g.hs,[[g.c,g.r]])):[];const sel=((E.gf||{})[x.i]||{}).z??x.z;h+='<div class="fd-row"><small>'+esc((g?g.n:'')+' · '+x.wn)+'</small> <select data-skgz="'+x.i+'"><option value="">– nicht feuern –</option>'+O.map(o=>'<option value="'+esc(o.z)+'"'+(o.z===sel?' selected':'')+'>'+esc(seKName(B,o.z))+' · '+o.d+' F.</option>').join('')+'</select></div>'}
    if(!F.ok[s])h+='<div class="fd-row"><button data-skg="'+s+'" data-id="'+esc(F.id)+'">Ziele bestätigen</button></div>'}}
  else if(F.q){if(F.ok)h+='<p class="fd-n">Bestätigt – warte auf die Gegenseite.</p>';else{for(const x of F.q){const sel=((E.gf||{})[x.i]||{}).z??x.z;h+='<div class="fd-row"><small>'+esc(x.gn+' · '+x.wn)+'</small> <select data-skgz="'+x.i+'"><option value="">– nicht feuern –</option>'+x.opt.map(o=>'<option value="'+esc(o.z)+'"'+(o.z===sel?' selected':'')+'>'+esc(o.n)+' · '+o.d+' F.</option>').join('')+'</select></div>'}h+='<div class="fd-row"><button data-skg="'+F.s+'" data-id="'+esc(F.id)+'">Ziele bestätigen</button></div>'}}
  else h+='<p class="fd-n">Die Gegenseite richtet ihre Geschützgebäude aus.</p>';h+='</div>'}
 return h}
function seKSeite(){const E=fdE(),el=$('fdSide');if(!E||!el||E.mode!=='sk')return;const A=seKAns(E.bid,E.spAns);if(!A)return;const L=A.L,pend=!!(L.ang||L.gf);let h='';
 h+='<div class="fd-h">Initiative · '+(L.phase==='ueb'?'Überraschungsrunde':'Runde '+L.r)+'</div><div class="se-ini">'+(L.phase==='ueb'?(L.uord||L.ueb||[]):L.ord).filter(k=>seKTok(A,k)).map(k=>{const t=seKTok(A,k),st=A.st[k]||{};return '<button class="'+(k===L.cur?'an ':'')+(E.selTok===k?'on':'')+(st.weg||st.erob?' weg':'')+'" data-skt="'+esc(k)+'"><span class="lv-sw" style="background:'+seFarbe((A.B.seiten[t.s]||{}).c)+'"></span>'+esc(t.n)+(st.erob?' (erobert)':st.weg?' (Wrack)':'')+' <b>'+((L.ini||{})[k]&&typeof L.ini[k]==='object'?L.ini[k].sum:(L.ini||{})[k]??'')+'</b></button>'}).join('')+'</div>';
 h+=seKAngHtml(A,E);
 const t=E.selTok&&seKTok(A,E.selTok);if(t){const voll=A.sl||A.voll(t.k),st=A.st[t.k]||{};h+='<div class="fd-h">'+seIcon(t.typ,t.gr)+' '+esc(voll?t.n:seTypN(t.typ))+'</div>';
  if(!voll){h+='<p class="fd-n">'+esc(seTypN(t.typ))+' · '+SE_GR[t.gr]+(st.erob?' · erobert':st.weg?' · Wrack':'')+'</p><p class="fd-n">Sichtbarer Schaden: '+['R','S','C'].map(s=>SE_SN[s]+' '+((st.bs||{})[s]||0)).join(' · ')+'</p>'+Object.values(st.m||{}).map(m=>'<div class="fd-n se-mk">'+esc(m.t)+'</div>').join('')}
  else{const W=seKWerte(A,t.k),v=W.v,amZ=L.cur===t.k,darf=seKDarf(A,t.k)&&amZ&&!st.weg&&!st.erob&&!pend;
   h+='<p class="fd-n">'+esc(seTypN(t.typ))+' · '+SE_GR[t.gr]+(st.erob?' · <b>erobert</b>':st.weg?' · <b>Wrack</b>':'')+(W.treibt?' · Segel ausgefallen (treibt)':'')+'</p>'
    +'<div class="se-mp"><span>MP <b>'+st.mp+'</b>/'+v.mp+'</span><span>ausgegeben '+(st.used||0)+'/'+v.lim+'</span><span>Reg +'+v.reg+'</span><span>Ini '+v.ini+'</span><span>Feuerl. +'+v.feuer+'</span><span>Entern '+v.enter+'</span>'+(st.puffer?'<span>Schildpuffer '+st.puffer+'</span>':'')+'</div>'
    +'<table class="se-sys"><tr><th></th><th>RK</th><th>LP</th><th>Stufen</th></tr>'+['R','S','C'].map(s=>'<tr><td>'+SE_SN[s]+'</td><td>'+(v['rk'+s]-((st.bs||{}).R||0)+(s!=='C'&&(st.m||{}).aus?2:0))+'</td><td>'+((st.lp||{})[s]??'')+'/'+v['lp'+s]+'</td><td>'+Array.from({length:v['bs'+s]},(_,i)=>'<span class="st'+(i<((st.bs||{})[s]||0)?' x':'')+'"></span>').join('')+'</td></tr>').join('')+'</table>'
    +Object.values(st.m||{}).map(m=>'<div class="fd-n se-mk">'+esc(m.t)+'</div>').join('');
   h+='<div class="fd-g">Waffen (antippen: Feuerwinkel · Position: Salve)</div>';
   for(const p of ['B','BM','BB','SB','H']){const L2=seKWaffen(W.s,p);if(!L2.length)continue;h+='<div class="se-wp"><button class="'+(E.waffe===p+'|'?'on':'')+'" data-skw="'+p+'|">'+SE_PN[p]+'</button>'+L2.map(x=>{const q=seKRW(W,x.w,st,p),gef=(st.gef||{})[x.kk]===L.r;return '<button class="'+(E.waffe===p+'|'+x.kk?'on':'')+(gef?' gef':'')+'" data-skw="'+p+'|'+x.kk+'" title="'+esc(x.w.k+' · '+x.w.mp+' MP · Schaden '+x.w.dmg.map((d,i)=>'RSC'[i]+' '+(d||'–')).join(' ')+(x.w.e?' · '+x.w.e:''))+'">'+esc(x.n)+' <small>'+(q.min?q.min+'–':'')+q.rw+'</small></button>'}).join('')+'</div>'}
   if(darf){if(E.plan&&E.plan.k===t.k)h+=seKPlanHtml(A,E,t.k);
    else if(E.waffe){const [pos,kk]=E.waffe.split('|');if(kk){const w=v1086W((W.s.waffen||{})[kk]);if(w&&w.k==='Mine'&&!/Haftmine/.test(seKE(w)))h+='<div class="fd-row"><button data-sk5="minemodus"'+(E.mine?' class="on"':'')+'>Mine legen – Feld antippen</button></div>';else if(w&&w.k!=='Ramm')h+='<div class="fd-row"><button data-sk5="plan">Angriff planen</button></div>'}
     else{h+='<div class="fd-row"><button data-sk5="salve">Salve '+SE_PN[pos]+' planen</button>';if(['BB','SB'].includes(pos)){const o=pos==='BB'?'SB':'BB';if(W.s.typ==='linienschiff'&&!(st.einmal||{}).doppel)h+=' <button data-sk5="salve2" data-p2="'+o+'">Doppelte Breitseite</button>';if(W.s.typ==='leerenzerstoerer'&&!(st.einmal||{}).man)h+=' <button data-sk5="vernichtung">Vernichtungssalve</button>'}
      if(W.M.includes('Runen-Salvenkoordination')&&!(st.einmal||{}).rsk)h+=' <select data-sk5s="rsk"><option value="">+ zweite Position …</option>'+['B','BM','BB','SB','H'].filter(p=>p!==pos&&seKWaffen(W.s,p).length).map(p=>'<option value="'+p+'">'+SE_PN[p]+'</option>').join('')+'</select>';
      if(W.s.typ==='feuerfregatte')h+=' <button data-sk5="feuerschneise">Feuerschneise</button>';h+='</div>'}}
    else h+='<p class="fd-n">Waffe oder Position wählen, um anzugreifen.</p>';
    if(W.s.typ==='sonnenkreuzer'&&!(E.plan&&E.plan.k===t.k))h+='<div class="fd-row"><button data-sk5="lanzen">Lanzenfächer (4)</button></div>';
    const fa=E.vor;h+='<div class="fd-g">Bewegung</div>'+(fa?'<p class="fd-n">'+(fa.ok?'Fahrt '+fa.wege.length+' Feld'+(fa.wege.length>1?'er':'')+': <b>'+fa.cost+' MP</b>'+(fa.deb?' · Trümmer: '+fa.deb+'× 1W6 Rumpf':'')+' – Zielfeld nochmals antippen oder <button data-sk="fahrt">Fahren</button>':'<span class="se-warn">'+esc(fa.f)+'</span>')+'</p>':'<p class="fd-n">Feld geradeaus vor dem Bug antippen.</p>');
    const wl=seKWende(A,t.k,'l'),wr=seKWende(A,t.k,'r'),wu=seKWende(A,t.k,'u');const kn=(a,r,lab,pl)=>'<button data-sk="'+a+'"'+(r?' data-r="'+r+'"':'')+(pl&&!pl.ok?' disabled title="'+esc(pl.f)+'"':'')+'>'+lab+(pl&&pl.ok?' ('+pl.cost+')':'')+'</button>';
    h+='<div class="fd-row">'+kn('wende','l','↶ 90°',wl)+kn('wende','r','↷ 90°',wr)+kn('wende','u','180°',wu)+'</div>';
    if(W.M.includes('Flügelsegel an Auslegern'))h+='<div class="fd-row">'+kn('seit','l','Seitversatz links',seKSeit(A,t.k,'l'))+kn('seit','r','Seitversatz rechts',seKSeit(A,t.k,'r'))+'</div>';
    const I=seKRammInfo(A,t.k);h+='<div class="fd-row"><button data-sk="aus">Ausweichen ('+(2+W.segel)+')</button> '+(I?'<button data-sk5="ramm"'+(I.f.length||!I.anl?' disabled title="'+esc(I.f.length?I.f.join(', '):'Mindestens 2 Felder Fahrt in diesem Zug')+'"':'')+'>Rammen ('+I.kosten+')</button> ':'')+'<button data-sk="undo"'+((st.zug||{}).hist&&st.zug.hist.length&&!(st.zug||{}).att?'':' disabled')+'>Rückgängig</button></div>';
    const cr=seKCrew(W,st),fest=(st.m||{}).fest,brand=(st.m||{}).z_brand;h+='<div class="fd-g">Crew-Aktionen</div><div class="fd-row"><button data-sk5="notrep" data-sys="R"'+(st.rep===L.r?' disabled':'')+'>Notreparatur Rumpf ('+(3+cr)+')</button><button data-sk5="notrep" data-sys="S"'+(st.rep===L.r?' disabled':'')+'>Notreparatur Segel ('+(3+cr)+')</button><button data-sk5="notvers"'+(st.vers===L.r?' disabled':'')+'>Notversorgung</button>'+(brand?'<button data-sk5="loeschen">Löschen</button>':'')+(fest?'<button data-sk5="kappen">Kette kappen</button>':'')+'</div><div class="fd-row"><small>Heilung vom Tisch</small> <input type="number" min="0" id="seKHeil" style="width:56px"> <small>leer = App würfelt</small></div>';
    const z=E.ziel&&seKTok(A,E.ziel);if(z&&z.s!==t.s&&!(A.st[z.k]||{}).weg){const d=seKNah(A,seZellen(A.pos[t.k],seLen(t)),seZellen(A.pos[z.k],seLen(z))),vh=!!(fest&&fest.mit.includes(z.k));h+='<div class="fd-g">Entern · '+esc((A.sl||A.voll(z.k))?z.n:seTypN(z.typ))+'</div><div class="fd-row">'+(!vh?'<button data-sk5="haken"'+(d>1?' disabled title="Nur angrenzend"':'')+'>Enterhaken</button>':'')+(vh?'<button data-sk5="entern">Entern ('+(3+cr)+')</button>':'')+'</div>'+(vh?'<div class="fd-row">W20 <input type="number" min="1" max="20" id="seKEw" style="width:52px"> Enterschaden <input type="number" min="0" id="seKEd" style="width:56px"></div>'+(A.sl?'<div class="fd-row"><small>Als Kampf ausgespielt:</small> <button data-sk5="entern" data-ausg="gew">gewonnen</button><button data-sk5="entern" data-ausg="verl">verloren</button></div>':''):'')}
    const T=v1086Ship(W.s.typ),man=(T&&T.man)||null;if(man){h+='<div class="fd-g">Typmanöver</div><p class="fd-n">'+esc(man[0]+' ('+man[1]+' MP): '+man[2])+'</p><div class="fd-row">'+seKManKnopf(A,E,t,W,st,man)+'</div>'}
    const MA=['Leerenstoß','Gefechtsnebelprojektor','Teleportanker'].filter(n=>W.M.includes(n)&&!(st.einmal||{})[n]),MB=['Sturmspule','Zündkammer','Enterportal'].filter(n=>W.M.includes(n)&&!(st.einmal||{})[n]);const bef=W.M.includes('Admiralskristall')&&st.befehl!==L.r;
    if(MA.length||MB.length||bef)h+='<div class="fd-g">Modulaktionen</div><div class="fd-row">'+MA.map(n=>'<button data-sk="modul" data-n="'+esc(n)+'">'+esc(n)+'</button>').join('')+MB.map(n=>'<button data-sk5="modul" data-n="'+esc(n)+'"'+(n==='Enterportal'&&!E.ziel?' disabled title="Ziel antippen"':'')+'>'+esc(n)+'</button>').join('')+'</div>'+(bef?'<div class="fd-row"><small>Befehl (+2 MP):</small> '+seKVerb(A,t,8).map(u=>'<button data-sk5="befehl" data-z="'+esc(u.k)+'">'+esc(u.n)+'</button>').join('')+'</div>':'')}
   else if(!amZ)h+='<p class="fd-n">Nicht am Zug.</p>';else if(pend)h+='<p class="fd-n">Ein Angriff wird abgehandelt.</p>';
   if(seKDarf(A,t.k)&&W.M.includes('Runenlafette'))h+='<div class="fd-row"><small>Runenlafette an</small> <select data-skl="1"><option value="">– wählen –</option>'+seKWaffen(W.s).map(x=>'<option value="'+x.kk+'"'+(st.lafette===x.kk?' selected':'')+'>'+esc(x.n)+'</option>').join('')+'</select></div>';
   if(sbSl()&&!E.spAns){h+='<div class="fd-g">Spielleitung</div><div class="fd-row">MP <input type="number" min="0" max="18" data-skk="mp" value="'+st.mp+'" style="width:52px">'+(A.B.seiten[t.s]&&!A.B.seiten[t.s].sp?' <label class="fd-c"><input type="checkbox" data-skk="ent"'+(st.ent?' checked':'')+'> entdeckt</label>':'')+'</div>'
     +['R','S','C'].map(s=>'<div class="fd-row">'+SE_SN[s]+' LP <input type="number" min="0" data-skk="lp'+s+'" value="'+((st.lp||{})[s]??0)+'" style="width:56px"> Stufen <input type="number" min="0" data-skk="bs'+s+'" value="'+((st.bs||{})[s]??0)+'" style="width:44px"></div>').join('')
     +'<div class="fd-row"><label class="fd-c"><input type="checkbox" data-skk="weg"'+(st.weg?' checked':'')+'> kampfunfähig</label></div>'
     +(W.M.includes('Elementarschutz')?'<div class="fd-row"><small>Elementarschutz gegen</small> <select data-ske="1">'+['','Feuer','Blitz','Kälte','Licht','Leere'].map(x=>'<option value="'+x+'"'+((st.elem||'')===x?' selected':'')+'>'+(x||'– wählen –')+'</option>').join('')+'</select></div>':'')}}
  if(E.ziel&&E.ziel!==t.k){const li=seKLinie(A,t.k,E.ziel),u=seKTok(A,E.ziel);if(li&&u){let im='';if(E.waffe){const [pos]=E.waffe.split('|');const K=seKKegel(A,t.k,pos,99,0),Zu=seZellen(A.pos[u.k],seLen(u));im=Zu.some(([c,r])=>K.has(c+','+r))?'im Feuerwinkel ('+SE_PN[pos]+')':'außerhalb des Feuerwinkels'}
   h+='<div class="fd-g">Ziel</div><p class="fd-n">'+esc(A.sl||A.voll(u.k)?u.n:seTypN(u.typ))+' · Entfernung '+li.d+' Felder'+(li.deck?' · Deckung ('+esc(li.deck)+', −2)':'')+(im?' · '+im:'')+'</p>'}}}
 if(sbSl()&&!E.spAns)h+='<label class="fd-c"><input type="checkbox" data-skx="spAns"'+(E.spAns?' checked':'')+'> so anzeigen, wie Spieler es sehen</label>';
 h+='<div class="fd-g">Verlauf</div><div class="se-log">'+(L.log||[]).slice(-18).reverse().map(e=>'<div><b>R'+e.r+'</b> '+esc(e.x)+(A.sl&&e.xs?'<div class="se-xs">'+esc(e.xs)+'</div>':'')+'</div>').join('')+'</div>';
 const sc=el.scrollTop;el.innerHTML=h;el.scrollTop=sc}
function seKVerb(A,t,d){const Z=seZellen(A.pos[t.k],seLen(t));return A.tok.filter(u=>u.k!==t.k&&u.s===t.s&&A.pos[u.k]&&!(A.st[u.k]||{}).weg&&!(A.st[u.k]||{}).erob&&seKNah(A,Z,seZellen(A.pos[u.k],seLen(u)))<=d)}
function seKManKnopf(A,E,t,W,st,man){const typ=W.s.typ,ein=/Einmal/.test(man[2])&&(st.einmal||{}).man,dis=ein?' disabled title="Nur einmal je Gefecht"':'',z=E.ziel,zt=z&&seKTok(A,z);
 if(!SE_MAN_E5.includes(typ)){const dir=(SE_MAN_BEW[typ]||{}).wende;return dir?'<button data-sk="man" data-r="l"'+dis+'>'+esc(man[0])+' ↶</button><button data-sk="man" data-r="r"'+dis+'>'+esc(man[0])+' ↷</button>':'<button data-sk="man"'+dis+'>'+esc(man[0])+' ('+man[1]+')</button>'}
 if(['feuerfregatte','sonnenkreuzer','leerenzerstoerer'].includes(typ))return '<small>Im Angriffsfenster (Position wählen).</small>';
 if(typ==='minenleger'){if(E.teppich)return '<button data-sk5="teppich"'+(E.teppich.length?'':' disabled')+'>'+E.teppich.length+' Mine(n) legen</button><button class="minor" data-sk5="teppichx">Abbrechen</button><small> Felder hinter dem Heck antippen</small>';return '<button data-sk5="teppichmodus"'+dis+'>Minenteppich – Felder wählen</button>'}
 if(typ==='admiralsschiff'){const V=seKVerb(A,t,8);E.fl=(E.fl||[]).filter(k=>V.some(u=>u.k===k));return V.map(u=>'<button class="'+(E.fl.includes(u.k)?'on':'')+'" data-sk5="flsel" data-z="'+esc(u.k)+'">'+esc(u.n)+'</button>').join('')+'<button data-sk5="man"'+(E.fl.length?'':' disabled')+'>Flottenbefehl ('+E.fl.length+')</button>'}
 const braucht=['drachenboot','patrouillenbrigg','enterkaravelle','drachenjaeger','grossdrachenjaeger','sturmlandungsark'].includes(typ);
 return '<button data-sk5="man"'+(dis||(braucht&&!(zt&&zt.s!==t.s)?' disabled title="Zuerst ein gegnerisches Ziel antippen"':''))+'>'+esc(man[0])+(braucht&&zt?' → '+esc((A.sl||A.voll(z))?zt.n:seTypN(zt.typ)):'')+'</button>'}
/* ---------------- Zeichnen: Wracks, Gebäudeschäden, Minen, Verhakungen, Brand, Eroberung, Angriffslinien */
function seKMitte(A,k){const t=seKTok(A,k),p=A.pos[k];if(!t||!p)return null;const Z=seZellen(p,seLen(t)),m=Z[Math.floor(Z.length/2)];return fdC(m[0],m[1])}
function seKTruemmerSvg(cx,cy,f){return '<g opacity=".8"><path d="M'+(cx-12)+' '+(cy-4)+' l7 -5 l4 6 l-6 4 z" fill="'+f+'"/><path d="M'+(cx+3)+' '+(cy-10)+' l9 3 l-3 7 l-7 -3 z" fill="'+f+'"/><path d="M'+(cx-4)+' '+(cy+5)+' l10 1 l-2 7 l-9 -2 z" fill="'+f+'"/></g>'}
function seKZeichnen(E,sv){const A=seKAns(E.bid,E.spAns);if(!A)return;let x='';const L=A.L,cur=L.cur,Q=SE_Q;
 for(const n of L.nebel||[])for(const z of n.z){const [c,r]=z.split(',').map(Number);if(!fdIn(A.F,c,r))continue;const [cx,cy]=fdC(c,r);x+='<rect x="'+(cx-Q/2)+'" y="'+(cy-Q/2)+'" width="'+Q+'" height="'+Q+'" fill="#d9d6cf" opacity=".6"/>'}
 for(const z of L.deb||[]){const [c,r]=z.split(',').map(Number);if(!fdIn(A.F,c,r))continue;const [cx,cy]=fdC(c,r);x+=seKTruemmerSvg(cx,cy,'#6b5a45')}
 for(const g of seKGebF(A.F,L)){if(!g.g.weg)continue;const [cx,cy]=fdC(g.c,g.r);x+='<rect x="'+(cx-Q/2)+'" y="'+(cy-Q/2)+'" width="'+Q+'" height="'+Q+'" fill="#3b2f25" opacity=".45"/>'+seKTruemmerSvg(cx,cy,'#2b1e16')}
 const MI=(L.minen||[]).filter(m=>!E.spAns||!A.sl||m.s===A.sp);for(const m of MI){const [cx,cy]=fdC(m.c,m.r);x+='<circle cx="'+cx+'" cy="'+cy+'" r="6" fill="#3b3b3b" stroke="#d6a72c" stroke-width="1.4"/>'+[0,60,120,180,240,300].map(a=>{const rr=a*Math.PI/180;return '<circle cx="'+(cx+Math.cos(rr)*9).toFixed(1)+'" cy="'+(cy+Math.sin(rr)*9).toFixed(1)+'" r="1.6" fill="#3b3b3b"/>'}).join('')}
 const sel=E.selTok&&seKTok(A,E.selTok);
 if(sel&&E.rw&&E.waffe){const W=seKWerte(A,sel.k);if(W){const [pos,key]=E.waffe.split('|'),st=A.st[sel.k]||{};let rw=0,mn=0;if(key){const w=v1086W((W.s.waffen||{})[key]);if(w){const q=seKRW(W,w,st,pos);rw=q.rw;mn=q.min}}else for(const y of seKWaffen(W.s,pos)){if(['Mine','Ramm'].includes(y.w.k))continue;rw=Math.max(rw,seKRW(W,y.w,st,pos).rw)}
  const K=seKKegel(A,sel.k,pos,rw,mn);let g1='',g2='';for(const [kk,wt] of K){const [c,r]=kk.split(',').map(Number);const pts='<polygon points="'+fdPts(c,r)+'"/>';if(wt==='n')g1+=pts;else g2+=pts}x+='<g fill="#d6a72c" opacity=".33">'+g1+'</g><g fill="#d6a72c" opacity=".15">'+g2+'</g>'}}
 if(sel&&E.mine){for(let c=0;c<A.F.gr[0];c++)for(let r=0;r<A.F.gr[1];r++){const R=seKMineOk(A,sel.k,E.mine,c,r);if(!R.f)x+='<polygon points="'+fdPts(c,r)+'" fill="#24426b" opacity=".22"/>'}}
 if(sel&&E.teppich)for(const [c,r] of E.teppich){const [cx,cy]=fdC(c,r);x+='<circle cx="'+cx+'" cy="'+cy+'" r="7" fill="none" stroke="#24426b" stroke-width="2" stroke-dasharray="3 2"/>'}
 if(sel&&E.vor&&E.vor.wege){for(const w of E.vor.wege){const [cx,cy]=fdC(w.c,w.r);x+='<rect x="'+(cx-Q/2+3)+'" y="'+(cy-Q/2+3)+'" width="'+(Q-6)+'" height="'+(Q-6)+'" fill="none" stroke="'+(E.vor.ok?'#2f6b4f':'#9b2d20')+'" stroke-width="2" stroke-dasharray="4 3"/><text x="'+cx+'" y="'+(cy+4)+'" font-size="11" font-weight="700" text-anchor="middle" fill="#2b1e16" font-family="Inter,sans-serif">'+w.x+'</text>'}}
 const fest=new Set();for(const t of A.tok){const st=A.st[t.k]||{},f=(st.m||{}).fest;if(!f||st.weg)continue;for(const y of f.mit||[]){const id=[t.k,y].sort().join('|');if(fest.has(id))continue;fest.add(id);const a=seKMitte(A,t.k),b=seKMitte(A,y);if(a&&b)x+='<path d="M'+a[0]+' '+a[1]+' L'+b[0]+' '+b[1]+'" stroke="#6b4a2b" stroke-width="3" stroke-dasharray="2 3"/>'}}
 for(const t of A.tok){const p=A.pos[t.k];if(!p)continue;const st=A.st[t.k]||{};if(st.weg&&!st.erob)continue;x+=seSchiffAuf(t,p,{sides:A.B.seiten,sel:E.selTok===t.k,namen:E.namen,sl:A.sl});
  const [cx,cy]=fdC(p[0],p[1]);if(t.k===cur)x+='<circle cx="'+cx+'" cy="'+cy+'" r="'+(Q*0.62)+'" fill="none" stroke="#d6a72c" stroke-width="3"/>';
  const bs=st.bs||{},sum=(bs.R||0)+(bs.S||0)+(bs.C||0);if(sum)x+='<g opacity=".85"><circle cx="'+(cx-6)+'" cy="'+(cy-12)+'" r="5" fill="#6b625a"/><circle cx="'+(cx-1)+'" cy="'+(cy-16)+'" r="4" fill="#857b70"/></g><text x="'+(cx+10)+'" y="'+(cy-10)+'" font-size="9" font-weight="700" fill="#9b2d20" font-family="Inter,sans-serif">'+sum+'</text>';
  const m=st.m||{};if(m.aus)x+='<text x="'+(cx-14)+'" y="'+(cy+16)+'" font-size="9" font-weight="700" fill="#24426b" font-family="Inter,sans-serif">↯</text>';
  if(m.z_brand)x+='<path d="M'+(cx+9)+' '+(cy+15)+' c-5 0 -6 -5 -3 -9 c0 3 2 3 2 1 c0 -3 2 -5 4 -6 c-1 3 3 5 3 9 c0 3 -2 5 -6 5 z" fill="#d6602c" stroke="#7a2f10" stroke-width=".8"/>';
  if(st.erob){const sd=A.B.seiten[st.erobS]||{};x+='<path d="M'+(cx-12)+' '+(cy+14)+' V'+(cy-2)+'" stroke="#2b1e16" stroke-width="1.6"/><path d="M'+(cx-12)+' '+(cy-2)+' l10 3 l-10 3 z" fill="'+seFarbe(sd.c)+'" stroke="#2b1e16" stroke-width=".8"/>'}}
 const li0=(a,b,c)=>{if(a&&b)x+='<path d="M'+a[0]+' '+a[1]+' L'+b[0]+' '+b[1]+'" stroke="'+c+'" stroke-width="2" stroke-dasharray="6 4"/>'};const zc=z=>seKIstGeb(z)?fdC(...seKGebZelle(z)):seKMitte(A,z);
 if(sel&&E.plan&&E.plan.k===sel.k){for(const it of E.plan.items)if(it.z)li0(seKMitte(A,sel.k),zc(it.z),'#9b2d20')}
 else if(sel&&E.ziel){const li=seKLinie(A,sel.k,E.ziel);if(li){const [ax,ay]=fdC(li.a[0],li.a[1]),[bx,by]=fdC(li.b[0],li.b[1]);x+='<path d="M'+ax+' '+ay+' L'+bx+' '+by+'" stroke="#9b2d20" stroke-width="2" stroke-dasharray="6 4"/><rect x="'+((ax+bx)/2-34)+'" y="'+((ay+by)/2-22)+'" width="68" height="18" rx="3" fill="#24323a"/><text x="'+((ax+bx)/2)+'" y="'+((ay+by)/2-9)+'" font-size="10" fill="#fff" text-anchor="middle" font-family="Inter,sans-serif">'+li.d+' Felder'+(li.deck?' · Deckung':'')+'</text>'}}
 if(A.sl&&L.ang){const a=L.ang.q[L.ang.i];if(a&&a.z){const v=seKIstGeb(a.von)?fdC(...seKGebZelle(a.von)):seKMitte(A,a.von);li0(v,zc(a.z),'#d6602c')}}
 fdZeichneIn(sv,A.F,{sl:A.sl,sides:A.B.seiten,extra:x},E.vb);fdWetterSync();const tb=$('seKTitel');if(tb)tb.textContent='Schiffskampf · '+A.B.name+' · '+(L.phase==='ueb'?'Überraschungsrunde':'Runde '+L.r)+' · '+(L.gf?'Geschützgebäude am Rundenende':L.ang?'Angriff läuft':cur?(seKTok(A,cur)?'am Zug: '+seKTok(A,cur).n:'andere Schiffe am Zug'):'–');
 const wb=$('seKWeiterB');if(wb){wb.style.display=(A.sl||(cur&&seKDarf(A,cur)))?'':'none';wb.disabled=!!(L.ang||L.gf)}const rb=$('seKRwB');if(rb)rb.classList.toggle('on',!!E.rw);const fb=$('seKFreiB');if(fb)fb.classList.toggle('on',!!E.frei)}
/* ---------------- Antippen: Minen, Minenteppich, Ziele für das Angriffsfenster */
function seKTap(E,s,e){const A=seKAns(E.bid,E.spAns);if(!A)return;const bel=seKBelegt(A,null),an=bel.get(e[0]+','+e[1]),anS=bel.get(s[0]+','+s[1]);
 if(E.frei&&A.sl&&anS&&(s[0]!==e[0]||s[1]!==e[1])){const p=A.pos[anS];seKCmd(E.bid,{a:'setz',k:anS,p:[p[0]+e[0]-s[0],p[1]+e[1]-s[1],p[2]]});return}
 const sel=E.selTok&&seKTok(A,E.selTok);
 if(sel&&E.mine){const R=seKMineOk(A,sel.k,E.mine,e[0],e[1]);if(R.f){status(R.f,true);return}const wk=E.mine;E.mine=null;seKCmd(E.bid,{a:'mine',k:sel.k,wk,c:e[0],r:e[1]});return}
 if(sel&&E.teppich){const i=E.teppich.findIndex(x=>x[0]===e[0]&&x[1]===e[1]);if(i>=0)E.teppich.splice(i,1);else if(E.teppich.length<3&&!an)E.teppich.push([e[0],e[1]]);return seKNeu()}
 const gk='b:'+e[0]+','+e[1];if(sel&&E.plan&&E.plan.k===sel.k&&seKGebF(A.F,A.L).some(g=>g.k===gk&&!g.g.weg)){for(const it of E.plan.items)if(seKPruef(A,sel.k,it.wk,gk,{}).ok){it.z=gk;it.sys='R'}return seKNeu()}
 if(an){const u=seKTok(A,an);if(sel&&u&&u.s!==sel.s&&E.ziel!==an){E.ziel=an;E.vor=null;if(E.plan&&E.plan.k===sel.k){const ws=new Set();for(const it of E.plan.items){if(E.plan.man==='lanzen'&&ws.has(it.wk))continue;const w=v1086W((seKWerte(A,sel.k).s.waffen||{})[it.wk]);if(seKPruef(A,sel.k,it.wk,an,{}).ok){it.z=an;if(w&&w.hit[SE_SI[it.sys]]==null)it.sys=seKSysVor(w,an)}}}return seKNeu()}
  if(sel&&u&&u.s!==sel.s&&E.ziel===an)return seKNeu();E.selTok=an;E.ziel=null;E.vor=null;return seKNeu()}
 if(sel&&A.L.cur===sel.k&&seKDarf(A,sel.k)&&!A.L.ang&&!A.L.gf){const p=A.pos[sel.k],[dx,dy]=SE_DIR[p[2]],ddx=e[0]-p[0],ddy=e[1]-p[1],n=dx?ddx*dx:ddy*dy;if(n>0&&(dx?ddy===0:ddx===0)){if(E.vor&&E.vor.n===n&&E.vor.ok){E.vor=null;seKCmd(E.bid,{a:'fahrt',k:sel.k,n});return}E.vor=Object.assign(seKFahrt(A,sel.k,n),{n});if(!E.vor.wege)E.vor.wege=[];return seKNeu()}}
 E.vor=null;E.ziel=null;seKNeu()}
/* ---------------- Knöpfe und Eingaben der Etappe 5 */
document.addEventListener('click',e=>{const ov=$('fdEd');if(!ov||!ov.contains(e.target))return;const E=fdE();if(!E||E.mode!=='sk')return;const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.skw||d.skt){E.plan=null;E.mine=null;E.teppich=null;return seKNeu()}
 if(d.skr!=null&&d.id){e.stopPropagation();const w=($('seKRw')||{}).value||'';return seKCmd(E.bid,{a:'reak',id:d.id,k:d.skr,e:d.e||'',w})}
 if(d.skg!=null&&d.id){e.stopPropagation();const A=seKAns(E.bid);const s=+d.skg,F=A.L.gf;if(!F)return;const q=(A.sl?F.q.map((x,i)=>Object.assign({i},x)).filter(x=>x.hs===s):F.q);
  return seKCmd(E.bid,{a:'gf',id:d.id,s,z:q.map(x=>({i:x.i,z:((E.gf||{})[x.i]||{}).z??x.z,sys:x.sys}))})}
 if(!d.sk5)return;e.stopPropagation();const A=seKAns(E.bid,E.spAns),k=E.selTok;if(!k)return;const a=d.sk5,W=seKWerte(A,k);
 if(a==='plan'&&E.waffe){const [,kk]=E.waffe.split('|');seKPlanNeu(A,E,k,{wk:kk});return seKNeu()}
 if(a==='salve'&&E.waffe){seKPlanNeu(A,E,k,{pos:E.waffe.split('|')[0]});return seKNeu()}
 if(a==='salve2'&&E.waffe){seKPlanNeu(A,E,k,{pos:E.waffe.split('|')[0],pos2:d.p2});return seKNeu()}
 if(['feuerschneise','vernichtung'].includes(a)&&E.waffe){seKPlanNeu(A,E,k,{pos:E.waffe.split('|')[0],man:a});return seKNeu()}
 if(a==='lanzen'){seKPlanNeu(A,E,k,{pos:'B',man:'lanzen'});return seKNeu()}
 if(a==='planx'){E.plan=null;return seKNeu()}
 if(a==='feuer'&&E.plan){const P=E.plan,I=P.items.filter(x=>x.z);if(!I.length){status('Kein Ziel gewählt.',true);return}const c={a:'feuer',k,salve:P.salve?1:0,pos:P.pos,pos2:P.pos2||null,man:P.man||null,A:I.map(x=>({wk:x.wk,z:x.z,sys:x.sys,aus:x.aus,an:x.an,w:x.w,d:x.d,stoer:x.stoer}))};E.plan=null;return seKCmd(E.bid,c)}
 if(a==='minemodus'&&E.waffe){E.mine=E.mine?null:E.waffe.split('|')[1];return seKNeu()}
 if(a==='teppichmodus'){E.teppich=[];return seKNeu()}if(a==='teppichx'){E.teppich=null;return seKNeu()}
 if(a==='teppich'&&E.teppich){const Z=E.teppich.slice();E.teppich=null;return seKCmd(E.bid,{a:'man',k,Z})}
 if(a==='flsel'){E.fl=E.fl||[];const i=E.fl.indexOf(d.z);if(i>=0)E.fl.splice(i,1);else if(E.fl.length<3)E.fl.push(d.z);return seKNeu()}
 const heil=($('seKHeil')||{}).value||'',ew=($('seKEw')||{}).value||'',ed=($('seKEd')||{}).value||'';
 if(a==='ramm')return seKCmd(E.bid,{a:'ramm',k});
 if(a==='haken')return seKCmd(E.bid,{a:'haken',k,z:E.ziel});
 if(a==='entern')return seKCmd(E.bid,{a:'entern',k,z:E.ziel,w:ew,d:ed,ausg:d.ausg||''});
 if(a==='notrep')return seKCmd(E.bid,{a:'notrep',k,sys:d.sys,d:heil});if(a==='notvers')return seKCmd(E.bid,{a:'notvers',k,d:heil});if(a==='loeschen')return seKCmd(E.bid,{a:'loeschen',k});if(a==='kappen')return seKCmd(E.bid,{a:'kappen',k});
 if(a==='man'){const c={a:'man',k,z:E.ziel||null,w:ew,d:ed};if(W&&W.s.typ==='admiralsschiff'){c.zl=(E.fl||[]).slice();E.fl=[]}return seKCmd(E.bid,c)}
 if(a==='modul')return seKCmd(E.bid,{a:'modul',k,n:d.n,z:E.ziel||null,w:ew,d:ed});
 if(a==='befehl')return seKCmd(E.bid,{a:'modul',k,n:'Admiralskristall',z:d.z})},true);
document.addEventListener('change',e=>{const ov=$('fdEd');if(!ov||!ov.contains(e.target))return;const E=fdE();if(!E||E.mode!=='sk')return;const t=e.target,d=t.dataset;
 if(d.skp&&E.plan){const it=E.plan.items[+d.i];if(!it)return;if(d.skp==='mod'){const def=d.def==='1',L2=def?it.aus:it.an,on=def?!t.checked:t.checked;const j=L2.indexOf(d.id);if(on&&j<0)L2.push(d.id);if(!on&&j>=0)L2.splice(j,1);return seKSeite()}
  if(d.skp==='z'){const W=seKWerte(seKAns(E.bid,E.spAns),E.plan.k),w=v1086W((W.s.waffen||{})[it.wk]);for(const y of E.plan.items)if(y.wk===it.wk){y.z=t.value;if(w&&(!t.value||w.hit[SE_SI[y.sys]]==null||seKIstGeb(t.value)))y.sys=seKSysVor(w,t.value)}return seKNeu()}
  if(d.skp==='sys'){it.sys=t.value;return seKSeite()}if(d.skp==='stoer'){it.stoer=t.value;return}if(d.skp==='w'||d.skp==='d'){it[d.skp]=t.value;return}}
 if(d.skgz!=null){E.gf=E.gf||{};E.gf[+d.skgz]={z:t.value};return}
 if(d.sk5s==='rsk'&&t.value&&E.waffe){const A=seKAns(E.bid,E.spAns);seKPlanNeu(A,E,E.selTok,{pos:E.waffe.split('|')[0],pos2:t.value});return seKNeu()}
 if(d.skl&&E.selTok)return seKCmd(E.bid,{a:'wahl',k:E.selTok,lafette:t.value});if(d.ske&&E.selTok&&sbSl())return seKCmd(E.bid,{a:'wahl',k:E.selTok,elem:t.value})},true);
document.addEventListener('keydown',e=>{const E=fdE();if(!E||E.mode!=='sk'||['INPUT','SELECT','TEXTAREA'].includes((document.activeElement||{}).tagName))return;if(e.key==='Escape'){E.plan=null;E.mine=null;E.teppich=null}});
{const _f=seSlForm;seSlForm=function(B){return _f.apply(this,arguments).replace('. Angriffe folgen mit Etappe 5.','.')}}
{const css=document.createElement('style');css.textContent='.se-plan{border:1px solid #c5b081;border-radius:6px;padding:6px;margin:6px 0;background:#fffdf6}.se-pi{border-top:1px solid #eadfc0;padding:5px 0}.se-pi:first-of-type{border-top:0}.se-chk{display:flex;flex-wrap:wrap;gap:3px;margin:3px 0}.se-chk span{font-size:10.5px;border-radius:3px;padding:1px 4px}.se-chk .ja{background:#e2efe5;color:#1f4d36}.se-chk .nein{background:#f6dcd6;color:#7a2216}'
 +'.se-mods{display:flex;flex-direction:column;gap:1px;margin:3px 0}.se-mods label{font-size:11.5px}.se-ang{border:2px solid #d6602c;border-radius:6px;padding:6px;margin:6px 0;background:#fff4ea}.se-frage{border-top:1px dashed #d6602c;margin-top:4px;padding-top:4px}.se-xs{font-size:10px;color:#6b5a45}.se-wp button.gef{opacity:.5}';document.head.appendChild(css)}

/* Spielleitungs-Rechnungen außerhalb des geöffneten Gefechts (Befehle der Spieler, Veröffentlichung) immer mit den Geländearten des Schiffskampfs */
{const _t=seTun;seTun=function(){const a=arguments,th=this;return seMit(()=>_t.apply(th,a))}}
{const _p=sePubB;sePubB=function(){const a=arguments,th=this;return seMit(()=>_p.apply(th,a))}}
{const _s=seKStart;seKStart=function(){const a=arguments,th=this;return seMit(()=>_s.apply(th,a))}}
