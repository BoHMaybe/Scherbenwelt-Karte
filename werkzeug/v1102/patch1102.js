
/* ================================================================ V11.02 · Stufe 7a: Spielerbögen › Charaktere (Import aus D&D Beyond)
   Import: PDF-Export eines D&D-Beyond-Charakters („Export to PDF“) wird im Browser gelesen (nur Formularfelder, die Datei selbst wird nicht
   gespeichert). Ablage nur privat: <Spieler-Repo>/boegen/charaktere.json; freigegebener Vergleichsstand <Spieler-Repo>/boegen/charakter-frei.json
   (schreibt die SL); Prüfstempel wie bei Schiffen/Gebäuden über online/freigaben.json im SL-Repo (Fingerabdruck der importierten Daten).
   Charakter aktualisieren: ersetzt nur, was die neue Datei enthält – je Bereich (Feldgruppe); leere Felder und Bereiche lassen den bisherigen
   Wert stehen. Laufende Werte (TP, Trefferwürfel, Todesrettungswürfe, Inspiration, verbrauchte Zauberplätze, vorbereitete Zauber) und
   Nebenjobs liegen getrennt und werden vom Update nicht berührt (laufende Werte nur, wenn die Datei sie ausdrücklich enthält).
   Würfe vom Bogen werden markiert, solange der Bogen nicht freigegeben ist. Keine Wirkung auf Atlasdaten, Wirtschaft oder Karte. */
const V1102={list:[],cur:null,base:'',dirty:false,sha:null,timer:null,ziel:null,geladen:null,busy:false,fehler:'',zeit:null,ok:{},frei:null,freiSha:null,seite:'bogen',nurVorb:false,modus:null};
const V1102_DATEI='boegen/charaktere.json',V1102_FREI='boegen/charakter-frei.json',V1102_LS='scherbenweltCharaktere';
const V1102_ATT=[['STR','Stärke','ST Strength','StrProf','STRmod'],['DEX','Geschicklichkeit','ST Dexterity','DexProf','DEXmod'],['CON','Konstitution','ST Constitution','ConProf','CONmod'],
 ['INT','Intelligenz','ST Intelligence','IntProf','INTmod'],['WIS','Weisheit','ST Wisdom','WisProf','WISmod'],['CHA','Charisma','ST Charisma','ChaProf','CHamod']];
const V1102_SK=[['acrobatics','Acrobatics','AcrobaticsProf','AcrobaticsMod','Akrobatik'],['animal','Animal','AnimalHandlingProf','AnimalMod','Mit Tieren umgehen'],['arcana','Arcana','ArcanaProf','ArcanaMod','Arkane Kunde'],
 ['athletics','Athletics','AthleticsProf','AthleticsMod','Athletik'],['deception','Deception','DeceptionProf','DeceptionMod','Täuschen'],['history','History','HistoryProf','HistoryMod','Geschichte'],
 ['insight','Insight','InsightProf','InsightMod','Motiv erkennen'],['intimidation','Intimidation','IntimidationProf','IntimidationMod','Einschüchtern'],['investigation','Investigation','InvestigationProf','InvestigationMod','Nachforschungen'],
 ['medicine','Medicine','MedicineProf','MedicineMod','Heilkunde'],['nature','Nature','NatureProf','NatureMod','Naturkunde'],['perception','Perception','PerceptionProf','PerceptionMod','Wahrnehmung'],
 ['performance','Performance','PerformanceProf','PerformanceMod','Auftreten'],['persuasion','Persuasion','PersuasionProf','PersuasionMod','Überzeugen'],['religion','Religion','ReligionProf','ReligionMod','Religion'],
 ['sleight','SleightofHand','SleightOfHandProf','SleightofHandMod','Fingerfertigkeit'],['stealth','Stealth','StealthProf','StealthMod','Heimlichkeit'],['survival','Survival','SurvivalProf','SurvivalMod','Überlebenskunst']];
const V1102_KOPF=['CharacterName','CLASS LEVEL','PLAYER NAME','RACE','BACKGROUND','EXPERIENCE POINTS'];
const V1102_LAUF=['CurrentHP','TempHP','HD','Inspiration','Check Box 12','Check Box 13','Check Box 14','Check Box 15','Check Box 16','Check Box 17'];
const V1102_LBL={CharacterName:'Name','CLASS LEVEL':'Klasse und Stufe','PLAYER NAME':'Spieler',RACE:'Spezies',BACKGROUND:'Hintergrund','EXPERIENCE POINTS':'Erfahrung',
 STR:'Stärke',DEX:'Geschicklichkeit',CON:'Konstitution',INT:'Intelligenz',WIS:'Weisheit',CHA:'Charisma',STRmod:'Stärke-Mod.',DEXmod:'Geschicklichkeit-Mod.',CONmod:'Konstitution-Mod.',INTmod:'Intelligenz-Mod.',WISmod:'Weisheit-Mod.',CHamod:'Charisma-Mod.',
 Defenses:'Verteidigungen',SaveModifiers:'Rettungswurf-Modifikatoren',Passive1:'Passive Wahrnehmung',Passive2:'Passives Motiv erkennen',Passive3:'Passive Nachforschungen',AdditionalSenses:'Sinne',
 Init:'Initiative',AC:'Rüstungsklasse',ProfBonus:'Übungsbonus',Speed:'Bewegungsrate',MaxHP:'TP-Maximum',CurrentHP:'Aktuelle TP',TempHP:'Temporäre TP',Total:'Trefferwürfel gesamt',HD:'Trefferwürfel übrig',
 ProficienciesLang:'Übungen und Sprachen',Inspiration:'Heroische Inspiration',AbilitySaveDC:'Attribut-SG',AbilitySaveScore1:'Attribut-SG (Attribut 1)',AbilitySaveScore2:'Attribut-SG (Attribut 2)',AbilitySaveDC2:'Attribut-SG 2',
 CP:'Kupfer (KM)',SP:'Silber (SM)',EP:'Elektrum (EM)',GP:'Gold (GM)',PP:'Platin (PM)','Weight Carried':'Getragenes Gewicht',Encumbered:'Belastet ab',PushDragLift:'Schieben, Ziehen, Heben',
 GENDER:'Geschlecht',AGE:'Alter',SIZE:'Größe',HEIGHT:'Körpergröße',WEIGHT:'Gewicht',ALIGNMENT:'Gesinnung',FAITH:'Glaube',SKIN:'Haut',EYES:'Augen',HAIR:'Haare',
 AlliesOrganizations:'Verbündete und Organisationen',PersonalityTraits:'Persönlichkeitsmerkmale',Ideals:'Ideale',Bonds:'Bindungen',Appearance:'Aussehen',Flaws:'Makel',Backstory:'Hintergrundgeschichte',
 merkmale:'Merkmale und Talente',aktionen:'Aktionen',ausr:'Ausrüstung',waffen:'Waffen und Zaubertricks',notizen:'Weitere Notizen',eigfert:'Eigene Fertigkeiten',zauber:'Zauber',tod:'Todesrettungswürfe'};
/* ---------------- Daten aus den Formularfeldern */
function v1102N(n){return String(n).trim().replace(/\s+/g,' ')}
const V1102_ZF=['pr','n','q','rt','zt','rw','k','d','s','no'];
const V1102_SPA={spellPrepared:'pr',spellName:'n',spellSource:'q',spellSaveHit:'rt',spellCastingTime:'zt',spellRange:'rw',spellComponents:'k',spellDuration:'d',spellPage:'s',spellNotes:'no'},
 V1102_SPB={Prepared:'pr',SpellName:'n',SpellSource:'q',SaveHit:'rt',CastingTime:'zt',Range:'rw',Components:'k',Duration:'d',Source:'s',Notes:'no'};
function v1102Daten(L){const f={},rows={},hd={},zk={};
 for(const x of L){const n=v1102N(x.n),v=String(x.v||'');let m;
  if((m=/^spell(Header|SlotHeader)(\d+)$/.exec(n))){const k=x.p+':'+m[2],H=hd[k]=hd[k]||{p:x.p,y:-1e9,h:'',slots:''};H.y=Math.max(H.y,x.y);if(m[1]==='Header')H.h=v;else H.slots=v;continue}
  if(/^spell[A-Za-z]*Header\d+$/.test(n)){if(v.trim())f[n+'~p'+x.p]=v;continue}
  if((m=/^spell(CastingAbility|SaveDC|AtkBonus|CastingClass)(\d+)$/.exec(n))){const k=x.p+':'+m[2],K=zk[k]=zk[k]||{p:x.p};K[{CastingAbility:'att',SaveDC:'sg',AtkBonus:'ang',CastingClass:'kl'}[m[1]]]=v;continue}
  if((m=/^(spellPrepared|spellName|spellSource|spellSaveHit|spellCastingTime|spellRange|spellComponents|spellDuration|spellPage|spellNotes)(\d+)$/.exec(n))||(m=/^(Prepared|SpellName|SpellSource|SaveHit|CastingTime|Range|Components|Duration|Source|Notes)(\d+)$/.exec(n))){
   const A=m[1].startsWith('spell')?'a':'b',key=A+m[2]+':'+x.p,R=rows[key]=rows[key]||{p:x.p,y:x.y},fl=(A==='a'?V1102_SPA:V1102_SPB)[m[1]];R[fl]=v;if(fl==='n'){R.p=x.p;R.y=x.y}continue}
  if(/^Attuned ?(Name|Qty|Weight)\d+$/.test(n))continue;
  if(!v.trim())continue;
  if(f[n]===undefined)f[n]=v;else if(f[n]!==v){let k=2;while(f[n+'~'+k]!==undefined&&f[n+'~'+k]!==v)k++;f[n+'~'+k]=v}}
 const H=Object.values(hd).filter(h=>(h.h||'').trim()||(h.slots||'').trim()).sort((a,b)=>a.p-b.p||b.y-a.y);
 const Z=Object.values(rows).filter(r=>V1102_ZF.some(k=>(r[k]||'').trim())).sort((a,b)=>a.p-b.p||b.y-a.y);
 const z=Z.map(r=>{let lv=-1;H.forEach((h,i)=>{if(h.p<r.p||(h.p===r.p&&h.y>r.y+0.5))lv=i});const o={lv};for(const k of V1102_ZF)if((r[k]||'').trim())o[k]=r[k];return o});
 const zkl=[];for(const K of Object.values(zk).sort((a,b)=>a.p-b.p)){const o={kl:K.kl||'',att:K.att||'',sg:K.sg||'',ang:K.ang||''};if(!(o.kl||o.att||o.sg||o.ang))continue;if(!zkl.some(x=>x.kl===o.kl&&x.att===o.att&&x.sg===o.sg&&x.ang===o.ang))zkl.push(o)}
 return {f,z,zs:H.map(h=>({h:h.h,slots:h.slots})),zk:zkl}}
function v1102Lesen(buf){const L=v1102Pdf(buf);if(!L.length)throw new Error('Die PDF enthält keine Formularfelder. Bitte in D&D Beyond „Export to PDF“ verwenden und die heruntergeladene Datei unverändert hochladen (nicht ausdrucken oder „als PDF speichern“).');
 const d=v1102Daten(L);if(!d.f.CharacterName&&!d.f['CLASS LEVEL'])throw new Error('Kein D&D-Beyond-Charakterbogen erkannt (Felder „CharacterName“ und „CLASS LEVEL“ fehlen).');return d}
/* ---------------- Feldgruppen, Aktualisieren, Änderungsliste */
function v1102Grp(n){n=n.replace(/~\d+$/,'').replace(/~p\d+$/,'');let m;
 if(/^FeaturesTraits\d+$/.test(n))return 'merkmale';if(/^Actions\d+$/.test(n))return 'aktionen';if(/^Eq (Name|Qty|Weight)\d+$/.test(n))return 'ausr';if(/^Wpn/.test(n))return 'waffen';
 if(/^AdditionalNotes\d+$/.test(n))return 'notizen';if(/^Custom/.test(n))return 'eigfert';if(/^Check Box 1[2-7]$/.test(n))return 'tod';
 const A=V1102_ATT.find(a=>n===a[2]||n===a[3]);if(A)return 'rw:'+A[0];const K=V1102_SK.find(s=>n===s[1]||n===s[2]||n===s[3]);if(K)return 'fert:'+K[0];
 if((m=/^(.*?)([2-9])$/.exec(n))&&V1102_KOPF.includes(m[1]))return 'f:'+m[1];return 'f:'+n}
function v1102Merge(alt,neu){const f={},G=new Set();for(const [k,v] of Object.entries(neu.f))if(String(v).trim())G.add(v1102Grp(k));
 for(const [k,v] of Object.entries(alt.f||{}))if(!G.has(v1102Grp(k)))f[k]=v;for(const [k,v] of Object.entries(neu.f))if(String(v).trim())f[k]=v;
 const zn=(neu.z||[]).length||(neu.zk||[]).length||(neu.zs||[]).length;
 return {f,z:zn?neu.z:(alt.z||[]),zs:zn?neu.zs:(alt.zs||[]),zk:zn?neu.zk:(alt.zk||[])}}
function v1102Lbl(g){if(g.startsWith('f:'))return V1102_LBL[g.slice(2)]||g.slice(2);if(g.startsWith('rw:')){const a=V1102_ATT.find(x=>x[0]===g.slice(3));return 'Rettungswurf '+(a?a[1]:g.slice(3))}
 if(g.startsWith('fert:')){const s=V1102_SK.find(x=>x[0]===g.slice(5));return 'Fertigkeit '+(s?s[4]:g.slice(5))}return V1102_LBL[g]||g}
function v1102GrpTxt(f,g){const K=Object.keys(f).filter(k=>v1102Grp(k)===g).sort((a,b)=>a.localeCompare(b,'en',{numeric:true}));
 if(g.startsWith('rw:')){const a=V1102_ATT.find(x=>x[0]===g.slice(3));return (f[a[2]]||'')+(f[a[3]]?' (geübt)':'')}
 if(g.startsWith('fert:')){const s=V1102_SK.find(x=>x[0]===g.slice(5));const p=f[s[2]]||'';return (f[s[1]]||'')+(p?' ('+(p==='E'?'Expertise':p==='H'?'halbe Übung':'geübt')+')':'')+(f[s[3]]?' · '+f[s[3]]:'')}
 if(g.startsWith('f:')){const b=g.slice(2);return [b,...K.filter(k=>k!==b)].map(k=>f[k]).filter(x=>x!=null&&x!=='').filter((x,i,a)=>a.indexOf(x)===i).join(' | ')}
 return K.map(k=>f[k]).join('\n')}
function v1102Liste(d,g){const f=d.f||{},o=[];
 if(g==='ausr'){for(let i=0;i<200;i++){const n=f['Eq Name'+i];if(n)o.push({k:n,t:n+(f['Eq Qty'+i]&&f['Eq Qty'+i]!=='1'?' ×'+f['Eq Qty'+i]:'')+(f['Eq Weight'+i]&&f['Eq Weight'+i]!=='--'?' ('+f['Eq Weight'+i]+')':'')})}}
 if(g==='waffen'){for(const w of v1102Waffen(f))o.push({k:w.n,t:w.n+': '+[w.a,w.s,w.no].filter(Boolean).join(' · ')})}
 if(g==='zauber'){const zs=d.zs||[];for(const z of d.z||[])o.push({k:(z.n||'')+'|'+(z.q||''),t:(z.n||'?')+' ('+((zs[z.lv]||{}).h||'').replace(/=/g,'').trim()+(z.q?', '+z.q:'')+')'+(z.pr==='P'?' · immer vorbereitet':'')});
  zs.forEach(h=>o.push({k:'#'+h.h,t:(h.h||'').replace(/=/g,'').trim()+': '+(h.slots||'')}));(d.zk||[]).forEach(k=>o.push({k:'*'+k.kl,t:'Zauberwirken '+k.kl+': '+k.att+', SG '+k.sg+', Angriff '+k.ang}))}
 return o}
function v1102Diff(a,b){a=a||{f:{}};const out=[],G=new Set([...Object.keys(a.f||{}),...Object.keys(b.f||{})].map(v1102Grp));
 for(const g of [...G].sort()){if(g==='ausr'||g==='waffen')continue;const x=v1102GrpTxt(a.f||{},g),y=v1102GrpTxt(b.f||{},g);if(x===y)continue;
  if(x.length>120||y.length>120||/\n/.test(x+y)){const la=x.split('\n').map(s=>s.trim()).filter(Boolean),lb=y.split('\n').map(s=>s.trim()).filter(Boolean),sa=new Set(la),sb=new Set(lb);
   out.push({t:v1102Lbl(g),txt:1,a:la.filter(s=>!sb.has(s)),n:lb.filter(s=>!sa.has(s))})}else out.push({t:v1102Lbl(g),a:x,n:y})}
 for(const g of ['waffen','ausr','zauber']){const A=v1102Liste(a,g),B=v1102Liste(b,g),ma=new Map(A.map(x=>[x.k,x.t])),mb=new Map(B.map(x=>[x.k,x.t])),rm=[],ad=[];
  for(const [k,t] of ma)if(!mb.has(k))rm.push(t);else if(mb.get(k)!==t){rm.push(t);ad.push(mb.get(k))}for(const [k,t] of mb)if(!ma.has(k))ad.push(t);
  if(rm.length||ad.length)out.push({t:V1102_LBL[g],txt:1,a:rm,n:ad})}
 return out}
function v1102DiffHtml(D){if(!D.length)return '<p class="v911-note">Keine Änderungen.</p>';
 return '<table class="v1097t v1102diff">'+D.map(r=>r.txt?'<tr><th>'+esc(r.t)+'</th><td colspan="3">'+r.a.map(s=>'<div class="v1102rm">− '+esc(s)+'</div>').join('')+r.n.map(s=>'<div class="v1102ad">+ '+esc(s)+'</div>').join('')+'</td></tr>'
  :'<tr><th>'+esc(r.t)+'</th><td>'+esc(r.a||'–')+'</td><td>→</td><td><b>'+esc(r.n||'–')+'</b></td></tr>').join('')+'</table>'}
/* ---------------- Werte, Würfel */
function v1102Waffen(f){const o=[];for(let i=1;i<=12;i++){const n=f[i===1?'Wpn Name':'Wpn Name '+i];if(!n)continue;o.push({i,n,a:f['Wpn'+i+' AtkBonus']||'',s:f['Wpn'+i+' Damage']||'',no:f['Wpn Notes '+i]||''})}return o}
function v1102Mod(x){const m=/^\s*([+-−]?)\s*(\d+)\s*$/.exec(String(x||''));if(!m)return null;return (m[1]==='-'||m[1]==='−'?-1:1)*(+m[2])}
function v1102W20(x){const m=v1102Mod(x);return m==null?null:'1W20'+(m?(m>0?'+':'-')+Math.abs(m):'')}
function v1102Dmg(s){const L=String(s||'').match(/\d+\s*d\s*\d+(\s*[+-]\s*\d+(?!\s*d))?/gi);if(!L)return null;const f=L.map(x=>x.replace(/\s+/g,'')).join('+').replace(/\+-/g,'-');return typeof swParse==='function'&&swParse(f)?swFmt(swParse(f)):null}
function v1102Btn(c,f,l){if(!f||typeof swBtn!=='function')return '';return swBtn({f,l:l+' '+v1102Name(c),c:c.id})}
function v1102Name(c){return (c.d&&c.d.f&&c.d.f.CharacterName)||c.name||'Charakter'}
function v1102Wert(c,n){const L=(c.lokal||{}).w||{};return L[n]!==undefined?L[n]:((c.d||{}).f||{})[n]}
/* ---------------- Ablage */
function v1102Ziel(){if(V1095.mode==='spieler')return v1095Ich();if(V1095.mode==='sl')return V1102.ziel||((V1095.liste||V1095_DEF)[0]||{}).benutzer;return 'lokal'}
function v1102Snap(){return JSON.stringify(V1102.list)}
async function v1102Laden(z){const C=V1102;if(C.dirty&&C.ziel&&C.ziel!=='lokal')await v1102Save();C.ziel=z;C.geladen=z;C.fehler='';C.zeit=null;C.dirty=false;C.list=[];C.cur=null;C.frei=null;C.freiSha=null;C.ok={};
 if(z==='lokal'){try{const o=JSON.parse(localStorage.getItem(V1102_LS)||'{}');C.list=Array.isArray(o.list)?o.list:[];C.cur=o.cur||null}catch(e){}C.base=v1102Snap();v911Render();return}
 C.busy=true;v911Render();const sp=v1097Sp(z);
 try{const g=await v1097Get(sp.repo,V1102_DATEI,v1097TokRepo());C.list=((g.obj||{}).charaktere)||[];C.sha=g.sha;C.zeit=(g.obj||{}).geaendert||null}
 catch(e){C.fehler='Online nicht erreichbar ('+e.message+')';const sn=atlas.online&&atlas.online.charaktere&&atlas.online.charaktere[z];C.list=sn?JSON.parse(JSON.stringify(sn.liste||[])):[]}
 try{const g=await v1097Get(sp.repo,V1102_FREI,v1097TokRepo());C.frei=(g.obj||{}).frei||{};C.freiSha=g.sha}catch(e){C.frei={}}
 try{const o=JSON.parse(localStorage.getItem(V1102_LS+':'+z)||'null');if(o&&Array.isArray(o.list)&&(o.sha||null)===(C.sha||null)&&!C.fehler){C.list=o.list;C.dirty=true}}catch(e){}
 C.base=C.dirty?'':v1102Snap();C.cur=(C.list.find(x=>x.id===C.cur)||C.list[0]||{}).id||null;C.busy=false;if(C.dirty){C.fehler='Ungespeicherte Änderungen aus der letzten Sitzung wiederhergestellt.';C.timer=setTimeout(v1102Save,10000)}v911Render()}
function v1102Changed(){const C=V1102;if(C.ziel==='lokal'){try{localStorage.setItem(V1102_LS,JSON.stringify({list:C.list,cur:C.cur}))}catch(e){}return}
 C.dirty=v1102Snap()!==C.base;try{if(C.dirty)localStorage.setItem(V1102_LS+':'+C.ziel,JSON.stringify({list:C.list,sha:C.sha||null}));else localStorage.removeItem(V1102_LS+':'+C.ziel)}catch(e){}
 clearTimeout(C.timer);C.timer=C.dirty?setTimeout(v1102Save,10000):null;v1102St()}
async function v1102Save(){const C=V1102;clearTimeout(C.timer);C.timer=null;if(!C.dirty||C.ziel==='lokal')return;if(C.busy){C.timer=setTimeout(v1102Save,3000);return}
 const z=C.ziel,snap=v1102Snap(),liste=JSON.parse(snap);C.busy=true;C.fehler='';v1102St();
 try{const sp=v1097Sp(z),o={format:'scherbenwelt-spielerboegen',v:1,geaendert:new Date().toISOString(),von:v1095Wer(),charaktere:liste};let sha;
  try{sha=await v1097Put(sp.repo,V1102_DATEI,v1097TokRepo(),o,C.sha,'Charaktere · '+v1095Wer())}catch(e){if(!e.konflikt)throw e;const g=await v1097Get(sp.repo,V1102_DATEI,v1097TokRepo());sha=await v1097Put(sp.repo,V1102_DATEI,v1097TokRepo(),o,g.sha,'Charaktere · '+v1095Wer())}
  if(C.ziel===z){C.sha=sha;C.base=snap;C.dirty=v1102Snap()!==snap;C.zeit=o.geaendert;try{if(!C.dirty)localStorage.removeItem(V1102_LS+':'+z)}catch(e){}}}
 catch(e){C.fehler='Nicht gespeichert: '+e.message+' – neuer Versuch in 1 Minute.';C.busy=false;C.timer=setTimeout(v1102Save,60000);v1102St();return}
 C.busy=false;if(C.dirty&&!C.timer)C.timer=setTimeout(v1102Save,10000);v1102St()}
function v1102StHtml(){const C=V1102;if(C.ziel==='lokal')return '<span class="v1095t">Nur in diesem Browser gespeichert (ohne Anmeldung).</span>';const t=C.busy?'Speichere …':C.fehler?C.fehler:C.dirty?'Ungespeicherte Änderungen – werden in Kürze gespeichert.':C.zeit?'Gespeichert · '+v1097Dt(C.zeit):'Online-Speicher bereit (privat).';
 return '<span class="v1095t'+(C.fehler?' err':C.dirty?' dirty':'')+'">'+esc(t)+'</span><button type="button" data-v1102a="save"'+(C.dirty&&!C.busy?'':' disabled')+'>Jetzt speichern</button>'}
function v1102St(){const e=$('v1102st');if(e)e.innerHTML=v1102StHtml()}
/* ---------------- Freigabe */
if(typeof V1097_PF!=='undefined')V1097_PF.charaktere=c=>c.d||{};
function v1102FreiEcht(c,st){const e=(V1102.frei||{})[c.id];return e&&st&&st.e&&e.fp===st.e.fp?e:null}
async function v1102Stempel(c){const box=$('v1102stamp'),dbox=$('v1102seit');const z=V1102.ziel;if(!box||z==='lokal'||V1095.mode==='lokal'){V1102.ok[c.id]=false;return}
 await v1097Stamp(box,'charaktere',z,c);let st=null;try{st=await v1097StampState('charaktere',z,c)}catch(e){}V1102.ok[c.id]=!!(st&&st.ok);
 if(!dbox||!st||st.ok)return;const e=v1102FreiEcht(c,st);
 dbox.innerHTML=e?'<details class="v1097det" open><summary>Änderungen seit der letzten Freigabe ('+esc(v1097Dt(e.zeit))+')</summary>'+v1102DiffHtml(v1102Diff(e.d,c.d))+'</details>'
  +(v1097Sl()?'<div class="v1086bar"><button type="button" data-v1102a="zurueck">Auf freigegebenen Stand zurücksetzen</button></div>':'')
  :'<p class="v911-note">Noch nie freigegeben: die Spielleitung prüft den ganzen Bogen.</p>'}
{const _f=v1097FreiSetzen;v1097FreiSetzen=async function(kind,ben,id,hinweis,frei){if(kind!=='charaktere')return _f.apply(this,arguments);
 const c=V1102.list.find(x=>x.id===id);if(!c)return;if(V1102.dirty)await v1102Save();const fp=await v1097Fp(V1097_PF.charaktere(c));
 await v1097FrSet(o=>{const B=o.boegen[ben]=o.boegen[ben]||{},k='charaktere:'+id,old=B[k]||null;if(frei||(old&&old.fp===fp))B[k]={fp,zeit:new Date().toISOString(),hinweis:hinweis||''};else B[k]={fp:old?old.fp:null,zeit:old?old.zeit:null,hinweis:hinweis||''}});
 if(frei){const sp=v1097Sp(ben),zeit=new Date().toISOString();const r=await v1097Mod(sp.repo,V1102_FREI,v1097TokRepo(),o=>{o=o||{format:'scherbenwelt-spielerboegen',v:1,frei:{}};o.frei=o.frei||{};
   for(const k of Object.keys(o.frei))if(!V1102.list.some(x=>x.id===k))delete o.frei[k];o.frei[id]={fp,zeit,d:JSON.parse(JSON.stringify(c.d)),q:c.quelle||null};return o},'Freigabe Charakter · '+v1102Name(c));V1102.frei=r.obj.frei;V1102.freiSha=r.sha}
 status(frei?'Freigegeben: '+v1102Name(c):'Hinweis gespeichert.');V1097.offenT=0;v911Render()}}
{const _o=v1097Offen;v1097Offen=async function(force){const o=await _o.apply(this,arguments);if(!o||o._ch)return o;o._ch=1;o.charaktere=0;
 try{const L=await v1095SpListe();await Promise.all(L.map(async sp=>{const a=o.alle[sp.benutzer]=o.alle[sp.benutzer]||{schiffe:[],gebaeude:[],antraege:[]};a.charaktere=[];
  try{const g=await v1097Get(sp.repo,V1102_DATEI,v1097TokSL());for(const c of ((g.obj||{}).charaktere||[])){const st=await v1097StampState('charaktere',sp.benutzer,c);if(!st.ok){a.charaktere.push(v1102Name(c));o.charaktere++}}}catch(e){}}))}catch(e){}
 v1097TabZahl();return o}}
v1097TabZahl=function(){const b=$('tabSheets');if(!b)return;const o=V1097.offen,n=o?o.schiffe+o.gebaeude+o.heere+(o.charaktere||0):0;b.textContent='Spielerbögen'+(n?' ('+n+')':'')};
{const _i=v1095Import;v1095Import=async function(){await _i.apply(this,arguments);try{const L=await v1095SpListe(),now=new Date().toISOString();atlas.online=atlas.online||{};atlas.online.charaktere=atlas.online.charaktere||{};
 for(const sp of L){try{const g=await v1097Get(sp.repo,V1102_DATEI,v1097TokSL());atlas.online.charaktere[sp.benutzer]={name:sp.name,abgerufen:now,liste:((g.obj||{}).charaktere)||[]}}catch(e){}}}catch(e){}}}
/* ---------------- Darstellung (Layout „D&D Beyond“) */
function v1102Text(t){return String(t||'').split('\n').map(l=>{let m;const r=l.replace(/\s+$/,'');if(!r.trim())return '<div class="v1102sp"></div>';
  if((m=/^\s*===\s*(.*?)\s*===\s*$/.exec(r)))return '<div class="v1102th">'+esc(m[1])+'</div>';if((m=/^\s*\*\s+(.*)$/.exec(r)))return '<div class="v1102tf">'+esc(m[1])+'</div>';
  if((m=/^\s*\|\s*(.*)$/.exec(r)))return '<div class="v1102ts">'+esc(m[1])+'</div>';const ind=(/^\s*/.exec(r)[0].length);return '<div'+(ind>=3?' class="v1102ti"':'')+'>'+esc(r.trim())+'</div>'}).join('')}
/* in mehrere Felder geteilte Texte wieder zusammenfügen: mitten im Satz (Fortsetzung beginnt klein) mit Leerzeichen, sonst als neue Zeile */
function v1102Teil(f,re){return Object.keys(f).filter(k=>re.test(k)).sort((a,b)=>a.localeCompare(b,'en',{numeric:true})).map(k=>String(f[k])).reduce((t,x)=>!t?x:(/^[a-zäöüß]/.test(x.replace(/^[ \t]+/,''))&&!/\n\s*$/.test(t)?t.replace(/[ \t]+$/,'')+' '+x.replace(/^[ \t]+/,''):t.replace(/\s+$/,'')+'\n'+x),'')}
function v1102Prof(p){return p==='E'?'<span class="v1102pe" title="Expertise">◆</span>':p==='H'?'<span class="v1102ph" title="halbe Übung">◐</span>':p?'<span class="v1102pp" title="geübt">●</span>':'<span class="v1102p0">○</span>'}
function v1102Seite1(c,U){const f=c.d.f,F=n=>{U.add(n);return f[n]||''},Lw=n=>{U.add(n);const v=v1102Wert(c,n);return v==null?'':v},nm=v1102Name(c);
 let h='<div class="v1102p1"><div class="v1102cA"><div class="v1102atts">';
 for(const a of V1102_ATT){const mod=F(a[4]);h+='<div class="v1102att"><span>'+esc(a[1])+'</span><b>'+esc(F(a[0])||'–')+'</b><i>'+esc(mod||'')+v1102Btn(c,v1102W20(mod),a[1]+'probe')+'</i></div>'}
 h+='</div><div class="v1102box"><h5>Rettungswürfe</h5>'+V1102_ATT.map(a=>'<div class="v1102row">'+v1102Prof(F(a[3]))+'<b>'+esc(F(a[2])||'')+'</b><span class="v1102n">'+esc(a[1])+'</span>'+v1102Btn(c,v1102W20(f[a[2]]),'Rettungswurf '+a[1])+'</div>').join('')
  +(f.SaveModifiers?'<div class="v1102klein">'+esc(F('SaveModifiers'))+'</div>':'')+'</div>';
 h+='<div class="v1102box"><h5>Fertigkeiten</h5>'+V1102_SK.map(s=>'<div class="v1102row">'+v1102Prof(F(s[2]))+'<b>'+esc(F(s[1]))+'</b><span class="v1102n">'+esc(s[4])+' <small>'+esc(F(s[3]))+'</small></span>'+v1102Btn(c,v1102W20(f[s[1]]),s[4])+'</div>').join('');
 for(let i=1;i<=3;i++){const n=F('CustomSkill'+i);if(n)h+='<div class="v1102row">'+v1102Prof(F('CustomProf'+i))+'<b>'+esc(F('Custom Skill Bonus '+i))+'</b><span class="v1102n">'+esc(n)+'</span>'+v1102Btn(c,v1102W20(f['Custom Skill Bonus '+i]),n)+'</div>'}
 h+='</div></div><div class="v1102cB"><div class="v1102kl">'
  +'<div class="v1102k"><span>Initiative</span><b>'+esc(F('Init')||'–')+'</b>'+v1102Btn(c,v1102W20(f.Init),'Initiative')+'</div>'
  +'<div class="v1102k"><span>Rüstungsklasse</span><b>'+esc(F('AC')||'–')+'</b></div><div class="v1102k"><span>Übungsbonus</span><b>'+esc(F('ProfBonus')||'–')+'</b></div>'
  +'<div class="v1102k"><span>Bewegungsrate</span><b class="v1102kt">'+esc(F('Speed')||'–')+'</b></div>'
  +'<label class="v1102k v1102insp"><span>Heroische Inspiration</span><input type="checkbox" data-v1102l="Inspiration"'+(Lw('Inspiration')?' checked':'')+'></label></div>';
 const sg=['AbilitySaveDC','AbilitySaveScore1','AbilitySaveScore2','AbilitySaveDC2'].filter(k=>f[k]);if(sg.length)h+='<div class="v1102box"><h5>Attribut-SG</h5>'+sg.map(k=>'<div>'+esc(V1102_LBL[k])+': <b>'+esc(F(k))+'</b></div>').join('')+'</div>';
 h+='<div class="v1102box"><h5>Verteidigungen</h5>'+v1102Text(F('Defenses')||'–')+'</div><div class="v1102box"><h5>Übungen und Training</h5>'+v1102Text(F('ProficienciesLang')||'–')+'</div></div>';
 const tot=F('Total'),hdT=(String(tot).match(/(\d+)\s*d\s*(\d+)/gi)||[]),con=f.CONmod;
 h+='<div class="v1102cC"><div class="v1102box v1102hp"><h5>Trefferpunkte</h5><div class="v1102hpz"><label>Maximum<b>'+esc(F('MaxHP')||'–')+'</b></label><label>Aktuell<input type="number" data-v1102l="CurrentHP" value="'+esc(Lw('CurrentHP'))+'" placeholder="'+esc(f.MaxHP||'')+'"></label><label>Temporär<input type="text" data-v1102l="TempHP" value="'+esc(Lw('TempHP'))+'"></label></div>'
  +'<div class="v1102hpz"><label>Trefferwürfel<b>'+esc(tot||'–')+'</b>'+hdT.map(x=>{const m=/(\d+)\s*d\s*(\d+)/i.exec(x);return v1102Btn(c,'1W'+m[2]+(v1102Mod(con)?(v1102Mod(con)>0?'+':'-')+Math.abs(v1102Mod(con)):''),'Trefferwürfel W'+m[2])}).join('')+'</label><label>Übrig<input type="text" data-v1102l="HD" value="'+esc(Lw('HD'))+'" placeholder="'+esc(tot||'')+'"></label></div>'
  +'<div class="v1102tod"><span>Todesrettungswürfe'+v1102Btn(c,'1W20','Todesrettungswurf')+'</span><div>Erfolge '+[12,13,14].map(k=>'<input type="checkbox" data-v1102l="Check Box '+k+'"'+(Lw('Check Box '+k)?' checked':'')+'>').join('')+'</div><div>Fehlschläge '+[15,16,17].map(k=>'<input type="checkbox" data-v1102l="Check Box '+k+'"'+(Lw('Check Box '+k)?' checked':'')+'>').join('')+'</div></div></div>'
  +'<div class="v1102box"><h5>Aktionen</h5>'+v1102Text(v1102Teil(f,/^Actions\d+$/)||'–')+(/===\s*REACTIONS\s*===\s*$/i.test(v1102Teil(f,/^Actions\d+$/))?'<div class="v1102klein">Die Reaktionen hat D&D Beyond im Export abgeschnitten (Platz im Aktionenfeld voll); sie stehen vollständig unter „Merkmale“.</div>':'')+'</div></div></div>';
 Object.keys(f).filter(k=>/^Actions\d+$/.test(k)).forEach(k=>U.add(k));
 h+='<div class="v1102p1b"><div class="v1102box"><h5>Passive Werte und Sinne</h5><div class="v1102row"><b>'+esc(F('Passive1'))+'</b><span class="v1102n">Passive Wahrnehmung</span></div><div class="v1102row"><b>'+esc(F('Passive2'))+'</b><span class="v1102n">Passives Motiv erkennen</span></div><div class="v1102row"><b>'+esc(F('Passive3'))+'</b><span class="v1102n">Passive Nachforschungen</span></div>'+(f.AdditionalSenses?'<div class="v1102klein">'+esc(F('AdditionalSenses'))+'</div>':'')+'</div>';
 const W=v1102Waffen(f);Object.keys(f).filter(k=>/^Wpn/.test(k)).forEach(k=>U.add(k));
 h+='<div class="v1102box"><h5>Waffenangriffe und Zaubertricks</h5><table class="v1097t v1102tab"><tr><th>Name</th><th>Treffer/SG</th><th>Schaden/Art</th><th>Notizen</th></tr>'+(W.length?W.map(w=>'<tr><td>'+esc(w.n)+'</td><td>'+esc(w.a)+v1102Btn(c,v1102W20(w.a),'Angriff '+w.n)+'</td><td>'+esc(w.s)+v1102Btn(c,v1102Dmg(w.s),'Schaden '+w.n)+'</td><td>'+esc(w.no)+'</td></tr>').join(''):'<tr><td colspan="4">–</td></tr>')+'</table></div></div>';
 return h}
function v1102Seite2(c,U){const f=c.d.f,F=n=>{U.add(n);return f[n]||''};Object.keys(f).filter(k=>/^FeaturesTraits\d+$/.test(k)).forEach(k=>U.add(k));
 return '<div class="v1102box"><h5>Merkmale und Talente</h5><div class="v1102cols">'+v1102Text(v1102Teil(f,/^FeaturesTraits\d+$/)||'–')+'</div></div>'}
function v1102Seite3(c,U){const f=c.d.f,F=n=>{U.add(n);return f[n]||''};const E=[];for(let i=0;i<200;i++){if(f['Eq Name'+i]||f['Eq Qty'+i]||f['Eq Weight'+i])E.push(i);['Eq Name','Eq Qty','Eq Weight'].forEach(k=>U.add(k+i))}
 return '<div class="v1102box"><h5>Münzen</h5><div class="v1102kl">'+['CP','SP','EP','GP','PP'].map(k=>'<div class="v1102k"><span>'+esc(V1102_LBL[k])+'</span><b>'+esc(F(k)||'0')+'</b></div>').join('')+'</div></div>'
  +'<div class="v1102box"><h5>Traglast</h5><div class="v1102kl">'+['Weight Carried','Encumbered','PushDragLift'].map(k=>'<div class="v1102k"><span>'+esc(V1102_LBL[k])+'</span><b class="v1102kt">'+esc(F(k)||'–')+'</b></div>').join('')+'</div></div>'
  +'<div class="v1102box"><h5>Ausrüstung</h5><table class="v1097t v1102tab"><tr><th>Gegenstand</th><th>Anzahl</th><th>Gewicht</th></tr>'+(E.length?E.map(i=>'<tr><td>'+esc(f['Eq Name'+i]||'')+'</td><td>'+esc(f['Eq Qty'+i]||'')+'</td><td>'+esc(f['Eq Weight'+i]||'')+'</td></tr>').join(''):'<tr><td colspan="3">–</td></tr>')+'</table></div>'}
function v1102Seite4(c,U){const f=c.d.f,F=n=>{U.add(n);return f[n]||''};Object.keys(f).filter(k=>/^AdditionalNotes\d+$/.test(k)).forEach(k=>U.add(k));
 return '<div class="v1102box"><div class="v1102kl">'+['GENDER','AGE','SIZE','HEIGHT','WEIGHT','ALIGNMENT','FAITH','SKIN','EYES','HAIR'].map(k=>'<div class="v1102k"><span>'+esc(V1102_LBL[k])+'</span><b class="v1102kt">'+esc(F(k)||'–')+'</b></div>').join('')+'</div></div>'
  +'<div class="v1102g2">'+['PersonalityTraits','Ideals','Bonds','Flaws','Appearance','AlliesOrganizations','Backstory'].map(k=>'<div class="v1102box"><h5>'+esc(V1102_LBL[k])+'</h5>'+v1102Text(F(k)||'–')+'</div>').join('')
  +'<div class="v1102box"><h5>Weitere Notizen</h5>'+v1102Text(v1102Teil(f,/^AdditionalNotes\d+$/)||'–')+'</div></div>'}
function v1102Slots(s){const m=/(\d+)\s*Slot/i.exec(s||'');return m?+m[1]:((/O+\s*$/.exec(s||'')||[''])[0].trim().length)}
function v1102Seite5(c){const d=c.d,L=c.lokal=c.lokal||{},vb=L.vorb||{},us=L.slots||{};let h='';
 for(const k of d.zk||[])h+='<div class="v1102box"><div class="v1102kl"><div class="v1102k"><span>Zauberklasse</span><b class="v1102kt">'+esc(k.kl||'–')+'</b></div><div class="v1102k"><span>Attribut</span><b>'+esc(k.att||'–')+'</b></div><div class="v1102k"><span>Zauber-SG</span><b>'+esc(k.sg||'–')+'</b></div><div class="v1102k"><span>Zauberangriff</span><b>'+esc(k.ang||'–')+'</b>'+v1102Btn(c,v1102W20(k.ang),'Zauberangriff'+(k.kl?' ('+k.kl+')':''))+'</div></div></div>';
 if(!(d.z||[]).length)return h+'<p class="v911-note">Keine Zauber im Import.</p>';
 h+='<div class="v1086bar"><label><input type="checkbox" data-v1102a="nurvorb"'+(V1102.nurVorb?' checked':'')+'> nur vorbereitete und immer vorbereitete Zauber</label></div>';
 const grp=new Map();d.z.forEach((z,i)=>{if(!grp.has(z.lv))grp.set(z.lv,[]);grp.get(z.lv).push(z)});
 for(const [lv,Z] of grp){const H=(d.zs||[])[lv]||{h:'',slots:''},cant=/cantrip/i.test(H.h),n=v1102Slots(H.slots),key=H.h||String(lv),u=+us[key]||0;
  h+='<div class="v1102box"><h5>'+esc((H.h||'Zauber').replace(/=/g,'').trim())+' <small>'+esc(H.slots||'')+'</small>'+(n&&!cant?' <span class="v1102slot">verbraucht '+Array.from({length:n},(_,i)=>'<input type="checkbox" data-v1102slot="'+esc(key)+'" data-i="'+i+'"'+(i<u?' checked':'')+'>').join('')+'</span>':'')+'</h5>'
   +'<table class="v1097t v1102tab v1102zt"><tr><th title="vorbereitet">Vorb.</th><th>Zauber</th><th>Quelle</th><th>Rettung/Treffer</th><th>Zeit</th><th>Reichweite</th><th>Komp.</th><th>Dauer</th><th>Fundstelle</th><th>Notizen</th></tr>'
   +Z.map(z=>{const k=(z.n||'')+'|'+(z.q||''),imm=z.pr==='P',on=imm||!!vb[k];if(V1102.nurVorb&&!cant&&!on)return '';
    const ziel=v1102W20(z.rt);return '<tr class="'+(on&&!cant?'v1102vb':'')+'"><td>'+(cant?'–':imm?'<span title="immer vorbereitet">P</span>':'<input type="checkbox" data-v1102vorb="'+esc(k)+'"'+(on?' checked':'')+'>')+'</td><td><b>'+esc(z.n||'')+'</b></td><td>'+esc(z.q||'')+'</td><td>'+esc(z.rt||'')+(ziel?v1102Btn(c,ziel,'Zauberangriff '+z.n):'')+'</td><td>'+esc(z.zt||'')+'</td><td>'+esc(z.rw||'')+'</td><td>'+esc(z.k||'')+'</td><td>'+esc(z.d||'')+'</td><td>'+esc(z.s||'')+'</td><td>'+esc(z.no||'')+'</td></tr>'}).join('')+'</table></div>'}
 return h}
function v1102Seite6(c){return '<div class="v1102box"><h5>Nebenjobs</h5><p class="v911-note">Die Nebenjobs werden ergänzt, sobald die Regeln vorliegen. Sie gehören zum Bogen, werden aber weder vom Import noch von „Charakter aktualisieren“ verändert.</p>'+((c.neben||[]).length?'<p>'+(c.neben.length)+' Einträge gespeichert.</p>':'')+'</div>'}
const V1102_SEITEN=[['bogen','Bogen'],['merkmale','Merkmale'],['ausr','Ausrüstung'],['pers','Persönlichkeit'],['zauber','Zauber'],['neben','Nebenjobs']];
function v1102Bogen(c){const U=new Set(V1102_LAUF),f=c.d.f,S=V1102.seite;let b='';
 if(S==='bogen')b=v1102Seite1(c,U);else if(S==='merkmale')b=v1102Seite2(c,U);else if(S==='ausr')b=v1102Seite3(c,U);else if(S==='pers')b=v1102Seite4(c,U);else if(S==='zauber')b=v1102Seite5(c);else b=v1102Seite6(c);
 if(S==='bogen'){[V1102_KOPF,['SIZE']].flat().forEach(k=>U.add(k));const all=new Set();v1102Seite2(c,all);v1102Seite3(c,all);v1102Seite4(c,all);
  const rest=Object.keys(f).filter(k=>!U.has(k)&&!all.has(k)&&!V1102_KOPF.includes(k.replace(/[2-9]$/,''))&&!/^Check Box 1[2-7]$/.test(k));
  if(rest.length)b+='<details class="v1097det"><summary>Weitere Felder aus dem Import ('+rest.length+')</summary><table class="v1097t">'+rest.map(k=>'<tr><th>'+esc(k)+'</th><td>'+v1102Text(f[k])+'</td></tr>').join('')+'</table></details>'}
 const q=c.quelle||{};
 return '<div class="v1086sheet v1097rel v1102sheet"><div class="v1102top"><div class="v1102kopf"><div class="v1102nm">'+esc(v1102Name(c))+'</div><div class="v1102kz">'
  +[['CLASS LEVEL','Klasse und Stufe'],['PLAYER NAME','Spieler'],['RACE','Spezies'],['BACKGROUND','Hintergrund'],['EXPERIENCE POINTS','Erfahrung']].map(([k,l])=>'<div><b>'+esc(f[k]||'–')+'</b><span>'+l+'</span></div>').join('')+'</div></div>'
  +'<div class="v1102rechts"><button type="button" class="v1102upd" data-v1102a="upd">Charakter aktualisieren</button><div class="v1097stampbox" id="v1102stamp"></div></div></div>'
  +'<div id="v1102seit"></div><div class="v911-modes v914sub v1102nav">'+V1102_SEITEN.map(([k,l])=>'<button type="button" data-v1102s="'+k+'" class="'+(S===k?'on':'')+'">'+l+'</button>').join('')+'</div>'
  +b+'<p class="v1102q">Quelle: D&D Beyond'+(q.ddbId?' · Charakter '+esc(q.ddbId):'')+(q.datei?' · '+esc(q.datei):'')+(q.zeit?' · eingelesen '+esc(v1097Dt(q.zeit)):'')+(q.von?' von '+esc(q.von):'')+'</p></div>'}
function v1102Render(el){const C=V1102,z=v1102Ziel();if(C.geladen!==z&&!C.busy){v1102Laden(z);return}
 let h=v1095Tabs()+'<p class="v911-note">'+(V1095.mode==='sl'?'Charaktere der Spieler: Spieler wählen, ansehen, prüfen und freigeben. Import und „Charakter aktualisieren“ gelten erst nach Freigabe; bis dahin werden Würfe vom Bogen markiert.'
  :'Deine Charaktere aus D&D Beyond: in D&D Beyond „Export to PDF“ wählen und die Datei hier einlesen. Die Spielleitung prüft und gibt frei; bis dahin werden Würfe vom Bogen als „nicht freigegeben“ markiert. Laufende Werte (TP, Trefferwürfel, Todesrettungswürfe, Inspiration, Zauberplätze, vorbereitete Zauber) trägst du frei ein.')+'</p>';
 if(V1095.mode==='sl'){const L=V1095.liste||V1095_DEF,o=V1097.offen;h+='<div class="v1086bar v1095ctl"><label>Charaktere von <select id="v1102z">'+L.map(x=>{const a=o&&o.alle&&o.alle[x.benutzer],n=a&&a.charaktere?a.charaktere.length:0;return '<option value="'+esc(x.benutzer)+'"'+(z===x.benutzer?' selected':'')+'>'+esc(x.name)+(n?' · '+n+' offen':'')+'</option>'}).join('')+'</select></label></div>'}
 if(C.busy&&!C.list.length){el.innerHTML=h+'<p>Charaktere werden geladen …</p>';return}
 const c=C.list.find(x=>x.id===C.cur)||C.list[0]||null;if(c)C.cur=c.id;
 h+='<div class="v1086bar"><select id="v1102sel">'+(C.list.length?C.list.map(x=>'<option value="'+esc(x.id)+'"'+(c&&x.id===c.id?' selected':'')+'>'+esc(v1102Name(x))+' · '+esc((x.d.f||{})['CLASS LEVEL']||'')+'</option>').join(''):'<option value="">– kein Charakter –</option>')+'</select>'
  +'<label>Layout <select id="v1102lay"'+(c?'':' disabled')+'><option value="ddb">D&D Beyond</option></select></label>'
  +'<button type="button" data-v1102a="neu">Neuer Charakter (D&D-Beyond-PDF)</button><button type="button" data-v1102a="del"'+(c?'':' disabled')+'>Löschen</button></div>'
  +'<div class="v1086bar v1095st" id="v1102st">'+v1102StHtml()+'</div><input type="file" id="v1102file" accept="application/pdf,.pdf" style="display:none">';
 if(!c){el.innerHTML=h+'<p>Noch kein Charakter angelegt. „Neuer Charakter (D&D-Beyond-PDF)“ liest einen PDF-Export aus D&D Beyond ein.</p>';return}
 el.innerHTML=h+v1102Bogen(c);v1102Stempel(c)}
/* ---------------- Einlesen */
function v1102Dlg(html,ok,okText){const d=document.createElement('div');d.className='swdlg v1102dlg';d.innerHTML='<div>'+html+'<div class="v1086bar"><button type="button" class="swgo" data-ok>'+esc(okText||'Übernehmen')+'</button>'+(okText==='OK'?'':'<button type="button" data-x>Abbrechen</button>')+'</div></div>';
 document.body.appendChild(d);d.addEventListener('click',e=>{const b=e.target.closest('button');if(e.target===d||(b&&b.hasAttribute('data-x'))){d.remove();return}if(b&&b.hasAttribute('data-ok')){d.remove();ok()}})}
async function v1102Datei(file){const C=V1102,modus=C.modus;C.modus=null;if(!file)return;if(file.size>25*1024*1024){status('Datei zu groß.',true);return}
 let d;try{d=v1102Lesen(await file.arrayBuffer())}catch(e){status('Nicht eingelesen: '+(e.message||e),true);v1102Dlg('<h4>Nicht eingelesen</h4><p>'+esc(e.message||String(e))+'</p>',()=>{},'OK');return}
 const q={datei:file.name,ddbId:(/_(\d{5,})\.pdf$/i.exec(file.name)||[])[1]||'',zeit:new Date().toISOString(),von:v1095Wer()};
 if(modus==='upd'){const c=C.list.find(x=>x.id===C.cur);if(!c)return;const neu=v1102Merge(c.d,d),D=v1102Diff(c.d,neu),an=d.f.CharacterName&&d.f.CharacterName!==c.d.f.CharacterName;
  const lauf=V1102_LAUF.filter(k=>d.f[k]&&((c.lokal||{}).w||{})[k]!==undefined);
  if(!D.length&&!lauf.length&&!an){v1102Dlg('<h4>Keine Änderungen</h4><p>Die Datei enthält gegenüber dem Bogen keine Änderungen.</p>',()=>{},'OK');return}
  v1102Dlg('<h4>Charakter aktualisieren · '+esc(v1102Name(c))+'</h4>'+(an?'<p class="v1097no">Achtung: Name in der Datei „'+esc(d.f.CharacterName)+'“ weicht vom Bogen „'+esc(c.d.f.CharacterName||'')+'“ ab.</p>':'')
   +'<p class="v911-note">Ersetzt werden nur die Bereiche, die die Datei enthält; leere Felder lassen den bisherigen Wert stehen. Nebenjobs und laufende Werte bleiben'+(lauf.length?' (außer: '+esc(lauf.map(k=>V1102_LBL[k]||k).join(', '))+' – in der Datei angegeben)':'')+'. Danach ist die Prüfung durch die Spielleitung ausstehend.</p>'+v1102DiffHtml(D),
   ()=>{c.d=neu;c.quelle=q;c.lokal=c.lokal||{};const W=c.lokal.w=c.lokal.w||{};for(const k of lauf)delete W[k];c.name=v1102Name(c);v1102Changed();status('Charakter aktualisiert: '+v1102Name(c)+(V1102.ziel==='lokal'?'':' – Prüfung durch die Spielleitung ausstehend.'));v911Render()});return}
 const nm=d.f.CharacterName||'Ohne Namen',dup=C.list.find(x=>v1102Name(x)===nm);
 v1102Dlg('<h4>Neuer Charakter</h4><table class="v1097t"><tr><th>Name</th><td>'+esc(nm)+'</td></tr><tr><th>Klasse und Stufe</th><td>'+esc(d.f['CLASS LEVEL']||'')+'</td></tr><tr><th>Spezies</th><td>'+esc(d.f.RACE||'')+'</td></tr><tr><th>Hintergrund</th><td>'+esc(d.f.BACKGROUND||'')+'</td></tr><tr><th>Felder</th><td>'+Object.keys(d.f).length+' · Zauber '+d.z.length+'</td></tr></table>'
  +(dup?'<p class="v1097no">Es gibt bereits einen Charakter „'+esc(nm)+'“. Für eine neue Fassung dort „Charakter aktualisieren“ verwenden.</p>':''),
  ()=>{const c={id:'ch'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),name:nm,layout:'ddb',quelle:q,d,lokal:{w:{},vorb:{},slots:{}},neben:[]};C.list.push(c);C.cur=c.id;C.seite='bogen';v1102Changed();
   status('Charakter eingelesen: '+nm+(C.ziel==='lokal'?'':' – Prüfung durch die Spielleitung ausstehend.'));v911Render()},'Anlegen')}
/* ---------------- Würfe von nicht freigegebenen Bögen markieren */
if(typeof swWurf==='function'){const _w=swWurf;swWurf=function(o){if(o&&o.c&&V1102.ok[o.c]!==true)o=Object.assign({},o,{l:String(o.l||'')+' · Bogen nicht freigegeben'});return _w.call(this,o)}}
/* ---------------- Unterreiter und Ereignisse */
{const _t=v1095Tabs;v1095Tabs=function(){const h=_t.apply(this,arguments),o=v1097Sl()?V1097.offen:null,n=o&&o.charaktere?' ('+o.charaktere+')':'';
 return h.replace('<button data-v1095sub="schiffe"','<button data-v1095sub="charaktere" class="'+(V1095.sub==='charaktere'?'on':'')+'">Charaktere'+n+'</button><button data-v1095sub="schiffe"')}}
{const _r=v911Render;v911Render=function(){const el=$('tablesBody');if(el&&typeof V1M!=='undefined'&&V1M.top==='boegen'&&V1095.sub==='charaktere'){v1102Render(el);return}return _r.apply(this,arguments)}}
function v1102Init(){if(V1102._init)return;V1102._init=1;
 document.addEventListener('click',async e=>{const t=e.target;if(!t.closest||typeof V1M==='undefined'||V1M.top!=='boegen'||V1095.sub!=='charaktere')return;
  const s=t.closest('[data-v1102s]');if(s){V1102.seite=s.dataset.v1102s;v911Render();return}
  const b=t.closest('[data-v1102a]');if(!b)return;const a=b.dataset.v1102a,C=V1102,c=C.list.find(x=>x.id===C.cur);
  try{if(a==='neu'||a==='upd'){C.modus=a;const fi=$('v1102file');if(fi){fi.value='';fi.click()}return}
   if(a==='save'){v1102Save();return}if(a==='nurvorb'){C.nurVorb=b.checked;v911Render();return}
   if(a==='del'){if(!c||!confirm('Charakter „'+v1102Name(c)+'“ löschen?'))return;C.list=C.list.filter(x=>x!==c);C.cur=(C.list[0]||{}).id||null;v1102Changed();v911Render();return}
   if(a==='zurueck'){if(!c)return;const st=await v1097StampState('charaktere',C.ziel,c),fe=v1102FreiEcht(c,st);if(!fe){status('Kein gültiger freigegebener Stand vorhanden.',true);return}
    if(!confirm('Bogen „'+v1102Name(c)+'“ auf den freigegebenen Stand vom '+v1097Dt(fe.zeit)+' zurücksetzen?'))return;c.d=JSON.parse(JSON.stringify(fe.d));if(fe.q)c.quelle=fe.q;v1102Changed();status('Auf freigegebenen Stand zurückgesetzt.');v911Render();return}}
  catch(err){status('Nicht ausgeführt: '+err.message,true)}},false);
 document.addEventListener('change',e=>{const t=e.target;if(typeof V1M==='undefined'||V1M.top!=='boegen'||V1095.sub!=='charaktere')return;const C=V1102,c=C.list.find(x=>x.id===C.cur);
  if(t.id==='v1102file'){v1102Datei(t.files&&t.files[0]);return}if(t.id==='v1102sel'){C.cur=t.value;v911Render();return}if(t.id==='v1102z'){v1102Laden(t.value);return}
  if(t.id==='v1102lay'){if(c){c.layout=t.value;v1102Changed()}return}if(!c)return;const L=c.lokal=c.lokal||{};
  if(t.dataset.v1102l){const W=L.w=L.w||{};W[t.dataset.v1102l]=t.type==='checkbox'?(t.checked?'Yes':''):t.value;v1102Changed();return}
  if(t.dataset.v1102vorb){const V=L.vorb=L.vorb||{};if(t.checked)V[t.dataset.v1102vorb]=true;else delete V[t.dataset.v1102vorb];v1102Changed();const tr=t.closest('tr');if(tr)tr.classList.toggle('v1102vb',t.checked);return}
  if(t.dataset.v1102slot){const S=L.slots=L.slots||{},k=t.dataset.v1102slot,i=+t.dataset.i,cur=+S[k]||0;S[k]=t.checked?Math.max(cur,i+1):Math.min(cur,i);v1102Changed();
   t.closest('.v1102slot').querySelectorAll('input').forEach((x,j)=>{x.checked=j<S[k]});return}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&V1102.dirty)v1102Save()});
 try{document.head.insertAdjacentHTML('beforeend','<style id="v1102css">'
  +'.v1102sheet{max-width:1180px;color-scheme:light}.v1102sheet input{color-scheme:light}.v1102top{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;border-bottom:2px solid #8a6a22;padding-bottom:6px;margin-bottom:6px}'
  +'.v1102nm{font:700 22px Georgia,serif;color:#3a2a14}.v1102kz{display:flex;flex-wrap:wrap;gap:4px 16px;margin-top:4px}.v1102kz div{display:flex;flex-direction:column;min-width:90px}.v1102kz b{font-size:14px}.v1102kz span{font-size:10px;text-transform:uppercase;letter-spacing:.05em;color:#8a7a5a;border-top:1px solid #c9b48a}'
  +'.v1102rechts{display:flex;flex-direction:column;align-items:flex-end;gap:6px}.v1102rechts .v1097stampbox{float:none;margin:0}.v1102upd{font:600 14px system-ui,sans-serif;color:#3a2a14!important;border:1px solid #8a6a22;background:#f3e2b8!important;border-radius:6px;padding:7px 14px;cursor:pointer}.v1102upd:hover{background:#ead29a!important}.v1102sheet input[type=number],.v1102sheet input[type=text]{background:#fffdf7!important;color:#3a2a14!important;border:1px solid #c9b48a!important;border-radius:6px;padding:2px 4px}.v1102sheet input::placeholder{color:#b3a383}.v1102sheet input[type=checkbox],.v1086bar input[type=checkbox]{-webkit-appearance:checkbox!important;appearance:auto!important;accent-color:#7a1f1f;width:16px;height:16px;background:none!important;border:0!important;vertical-align:middle}'
  +'.v1102nav{margin:6px 0}.v1102p1{display:grid;grid-template-columns:minmax(300px,1.15fr) minmax(220px,.9fr) minmax(240px,1fr);gap:10px}.v1102p1b{display:grid;grid-template-columns:minmax(220px,.6fr) 2fr;gap:10px;margin-top:10px}'
  +'.v1102box{border:1px solid #c9b48a;border-radius:8px;padding:6px 8px;margin:0 0 10px;background:rgba(255,252,244,.7)}.v1102box h5{margin:0 0 4px;font:600 11px system-ui,sans-serif;text-transform:uppercase;letter-spacing:.06em;color:#8a6a22}.v1102box h5 small{font-weight:400;text-transform:none;letter-spacing:0;color:#6b5a3a}'
  +'.v1102atts{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:10px}.v1102att{border:1px solid #8a6a22;border-radius:10px;text-align:center;padding:4px 2px;background:#fffaf0}.v1102att span{display:block;font-size:10px;text-transform:uppercase;letter-spacing:.04em;color:#6b5a3a}.v1102att b{display:block;font:700 22px Georgia,serif}.v1102att i{font-style:normal;font-size:13px;border:1px solid #c9b48a;border-radius:10px;padding:0 6px;background:#fff}'
  +'.v1102row{display:flex;align-items:center;gap:6px;font-size:13px;padding:1px 0}.v1102row b{min-width:28px;text-align:right}.v1102row .v1102n{flex:1}.v1102row small{color:#8a7a5a}.v1102pp{color:#3a2a14}.v1102pe{color:#7a1f1f}.v1102ph{color:#6b5a3a}.v1102p0{color:#c9b48a}'
  +'.v1102klein{font-size:12px;color:#5a4a30;margin-top:4px}.v1102kl{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}.v1102k{flex:1;min-width:84px;border:1px solid #c9b48a;border-radius:8px;text-align:center;padding:3px;background:#fffaf0}.v1102k span{display:block;font-size:10px;text-transform:uppercase;letter-spacing:.04em;color:#6b5a3a}.v1102k b{font:700 18px Georgia,serif}.v1102k b.v1102kt{font:600 13px system-ui,sans-serif}'
  +'.v1102insp input{width:22px;height:22px}.v1102hpz{display:flex;gap:8px;margin-bottom:6px}.v1102hpz label{flex:1;display:flex;flex-direction:column;font-size:10px;text-transform:uppercase;color:#6b5a3a;text-align:center}.v1102hpz b{font:700 20px Georgia,serif;color:#3a2a14;text-transform:none}.v1102hpz input{font:700 18px Georgia,serif;text-align:center;width:100%;box-sizing:border-box}'
  +'.v1102tod{font-size:12px;color:#5a4a30}.v1102tod input{margin-left:4px}.v1102th{font:700 12px system-ui,sans-serif;color:#8a6a22;margin-top:4px}.v1102tf{font-weight:700;margin-top:3px}.v1102ts{font-size:12px;color:#6b5a3a;padding-left:10px}.v1102ti{padding-left:10px}.v1102sp{height:4px}'
  +'.v1102box div{font-size:13px;line-height:1.35}.v1102cols{column-width:330px;column-gap:18px}.v1102g2{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px}'
  +'.v1102tab{width:100%}.v1102tab td,.v1102tab th{border-bottom:1px solid #e6d8b8;vertical-align:top}.v1102zt{display:block;overflow-x:auto}.v1102zt td{font-size:12px;white-space:nowrap}.v1102vb td{background:rgba(201,162,74,.15)}.v1102slot{font-weight:400;text-transform:none;letter-spacing:0;margin-left:8px}'
  +'.v1102q{font-size:11px;color:#8a7a5a;margin-top:8px}.v1102diff td,.v1102diff th{vertical-align:top}.v1102rm{color:#a33}.v1102ad{color:#1f6b2a}.v1102dlg>div{max-width:760px;max-height:84vh;overflow:auto}.v1102dlg h4{margin:0 0 6px}.v1102dlg .v1086bar button{padding:7px 12px}'
  +'.v1102dlg .v1097t th{color:#e8d8b3}.v1102dlg .v1102rm{color:#ff9b8b}.v1102dlg .v1102ad{color:#9be08b}.v1102dlg .v911-note{color:#cbb894}.v1102dlg .v1097no{color:#ff9b8b}'
  +'@media(max-width:980px){.v1102p1{grid-template-columns:1fr 1fr}.v1102cC{grid-column:1/-1}}@media(max-width:640px){.v1102p1,.v1102p1b{grid-template-columns:1fr}.v1102rechts{align-items:flex-start}.v1102nm{font-size:19px}}'
  +'</style>')}catch(e){}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',v1102Init);else v1102Init();
