/* ---------------- Wirkungen aus Fähigkeitstexten lesen (allgemeine Muster; nicht erkannte Teile bleiben Text und werden von Hand berücksichtigt) */
const KW_CAV=[8,9,10,11],KW_FERN=[4,5,6,10,14,15,17],KW_GROSS=[20,21],KW_MAG=[15,16,17],KW_INF=[0,1,2,3,12,13,16],KW_GESCHL=[1,2,3];
const KW_TER={wasser:['furt','seichtes-wasser','tiefes-wasser-see','strom-tiefer-fluss'],sand:['duenen'],wald:['wald','urwald-dschungel','unterholz-gestruepp','baumgruppe','moor'],eis:['eisflaeche','tiefschnee','gletscherspalte'],
 dschungel:['urwald-dschungel','sumpf'],lava:['asche-schlackefeld','lavastrom','krater'],klippe:['steilwand-klippe','steilhang'],fels:['felsmassiv','steilhang','geroell','felsbrocken'],gasse:['strasse','ruine','holzbau','steinhaus','truemmer']};
function kwN(s){return +String(s).replace(/−|–/g,'-').replace(/\s/g,'')}
/* Bedingungen: Code + Prüfer (V = Sicht, t = Einheit, x = Kontext {opp, nah, fern, sektor, rolle}) */
const KW_BED=[
 [/^1× je Schlacht( |$)/i,null],
 [/(?:gegen|angreifende) (?:kavallerie|reiter)|kavallerie und reiter|kavallerie, die die einheit angreift|gegen kavallerie, bestien und riesen/i,'opp:cav'],
 [/gegen großwesen, bestien und flugreiter/i,'opp:grossflug'],[/großwesen und bestien|riesen, konstrukte und bestien|gegen riesen|bestien und riesen/i,'opp:gross'],
 [/gegen infanterie in geschlossener formation/i,'opp:geschl'],[/gegen fernkämpfer|gegen belagerungswaffen und fernkämpfer/i,'opp:fern'],[/gegen magier und magische/i,'opp:mag'],
 [/gegen flieger/i,'opp:flieger'],[/gegen belagerungsgerät und pioniere|gegen belagerungswaffen/i,'opp:belag'],[/gegen ein ziel mit mehr köpfen/i,'oppMehr'],
 [/gegen eine bereits gebundene einheit/i,'oppGeb'],[/ab runde (\d+)/i,'abRunde'],[/in der ersten runde|in runde 1( oder 2)?\b/i,'runde1'],[/bei nacht und nebel|in nachtrunden/i,'nacht'],
 [/bei regen, sturm oder schnee/i,'regen'],[/in 2 feldern um die eigene führungseinheit/i,'fuehr2'],[/(wenn|falls) (die einheit )?(in dieser runde )?nicht bewegt( wurde)?|nicht bewegt wurde|wenn nicht bewegt/i,'still'],
 [/solange eine eigene einheit angrenzt/i,'nachbar'],[/wenn ein held die einheit führt/i,'held'],[/nach dem ersten eigenen verlust/i,'verlust'],
 [/beim angriff in flanke oder rücken|angriff in flanke oder rücken|flanken- und rückenangriffe/i,'flanke'],[/angriffen? von vorn/i,'vorn'],[/^verschanzt( oder in gebäuden)?$|verschanzt oder in gebäuden/i,'verschanzt'],
 [/auf hügel oder mauer/i,'erhoeht'],[/außerhalb von gebäuden/i,'draussen'],[/im wald\b/i,'ter:wald'],[/auf ufer-, furt- und wasserfeldern|an küsten-, ufer- und furtfeldern/i,'ter:wasser'],
 [/auf sand- und dünenfeldern/i,'ter:sand'],[/auf wald- und moorfeldern/i,'ter:wald'],[/auf eis- und schneefeldern/i,'ter:eis'],[/auf dschungel- und sumpffeldern/i,'ter:dschungel'],
 [/auf asche- und lavafeldern/i,'ter:lava'],[/auf klippen- und sturmfeldern/i,'ter:klippe'],[/auf fels-, hang- und passfeldern/i,'ter:fels'],[/auf gassen- und gebäudefeldern|in gebäude- und gassenfeldern/i,'ter:gasse'],
 [/(fernkampf|fernangriffe?|zähigkeitswürfe) gegen (die einheit|sie)|gegen fernkampf|fernkampf gegen die einheit/i,'gegenFern'],[/gegnerische flieger/i,'opp:flieger'],[/angriff auf belagerungswaffe oder fernkämpfer/i,'opp:fern'],[/während eines sturmangriffs|gegnerischer sturmangriff/i,'sturm'],[/gegen nahkampf/i,'gegenNah'],
 [/im fernkampf|für eine salve|fernkampf rw/i,'fern'],[/im nahkampf/i,'nah'],[/bei nur noch 1 möglichem verlust/i,'letzter'],
 [/bei der verteidigung ihres heimatorts|nach einem eigenen rückzug|gegen einheiten (des|der)|gegen söldner|gegen eine vor der schlacht gewählte|zwei .*-einheiten am selben ziel|unter tage|wenn die einheit geradeaus/i,'manuell']];
/* Wirkungsmuster: [regex, stat, Rolle] Rolle: s = eigene Einheit, g = Gegner im Gefecht (Angreifer bzw. Ziel), z = gewähltes Ziel (aktiv) */
const KW_EFF=[
 [/(?:fernangriffe gegen sie|fernkampf(?:angriffe)? gegen die einheit)?:?\s*angreifer ([+−-]\d+) w20 max/i,'gW20','s'],[/angreifer ([+−-]\d+) w20\b|([+−-]\d+) w20 für den angreifer|gegen die einheit (?:in dieser runde )?([+−-]\d+) w20\b|haben gegen die einheit ([+−-]\d+) w20/i,'gW20','s'],
 [/gegnerische negierung ([+−-]\d+)|ziel ([+−-]\d+) negierung|die negierung des ziels zählt nur halb/i,'zNeg','s'],
 [/(?:alle angreifer|für alle angreifer)[^.;]*trefferwert ([+−-]\d+)|trefferwert ([+−-]\d+) für alle angreifer/i,'gT','z'],
 [/(?:angreifende kavallerie|fernkampf gegen (?:die einheit|sie))[^;]*?:?\s*trefferwert ([+−-]\d+)/i,'gT','s'],
 [/w20 max ([+−-]\d+)|([+−-]\d+) w20 max/i,'W20','s'],[/w20 frei ([+−-]\d+)|(\d+) zusätzliche[rn]? freie[rn]? w20/i,'Frei','s'],[/−(\d) w20 im nahkampf/i,'W20n','s'],
 [/trefferwert ([+−-]\d+)/i,'T','s'],[/krit bei (\d+)–20/i,'KritAb','s'],[/krit max ([+−-]\d+)/i,'Krit','s'],
 [/(?:ziel|das ziel|ein ziel[^:;]*?) erhält(?: bis rundenende)? aufreibung ([+−-]\d+)|der erste angreifer je runde hat aufreibung ([+−-]\d+)|erkrankt: aufreibung ([+−-]\d+)/i,'Aufr','z'],
 [/aufreibung ([+−-]\d+)/i,'Aufr','s'],[/zähigkeit ([+−-]\d+) gegen aufreibungseffekte/i,'ZaehA','s'],[/zähigkeit(?:swürfe[^−+]*)? ([+−-]\d+)/i,'Zaeh','s'],
 [/ziel hat[^;]*?([+−-]\d+) negierung/i,'Neg','z'],[/negierung ([+−-]\d+)|([+−-]\d+) negierung/i,'Neg','s'],
 [/bewegung ×(\d+)/i,'BewX','s'],[/([+−-]\d+) bewegung\b/i,'Bew','s'],[/bewegung 0\b/i,'Bew0','s'],[/bewegung (?:im wald und gestrüpp )?([+−-]\d+)|sofort (\d+) felder bewegung/i,'Bew','s'],[/bindung ([+−-]\d+)/i,'Bind','s'],[/verluste max ([+−-]\d+)/i,'Verl','s'],
 [/(?:fernkampf-)?(?:rw|reichweite) ([+−-]\d+)|fernkampf rw ([+−-]\d+)/i,'RW','s'],[/sicht ([+−-]\d+)/i,'Sicht','s']];
const KW_FLAG=[[/nicht gebunden werden|nicht bindbar|kann nicht gebunden/i,'nichtBindbar'],[/ignoriert (?:in dieser runde )?(?:die )?negierung|ignoriert negierung/i,'ignNeg'],
 [/ignoriert (?:die )?verschanzung|verliert seine verschanzung/i,'ignVersch'],[/keine kritischen treffer gegen/i,'keineKritGegen'],[/als verschanzt|verschanzt sich|gilt (?:sie )?zusätzlich als verschanzt/i,'verschanzt'],
 [/erste verlust (?:dieser|der) runde wird ignoriert|ignoriert ihren ersten verlust/i,'ersterVerl'],[/verluste dieser runde halbiert|werden alle verluste der einheit halbiert/i,'halbVerl'],[/würfe ≤ aufreibung nichts aus/i,'keineAufr'],
 [/keine pool-w20/i,'keinPool'],[/nach einem angriff (?:nicht|nie) halbiert|restbewegung halbiert sich nicht|nach dem angriff ihre restliche bewegung/i,'schnell'],[/zähigkeitswürfe dieser runde mit vorteil/i,'zaehVorteil'],
 [/initiative als ein truppentyp mehr/i,'ini'],[/natürliche 20 der einheit bringt 1 w20/i,'poolKrit'],[/beginnt (?:die nächste runde )?verdeckt|wird verdeckt|beginnen? .*verdeckt/i,'verdeckt'],
 [/verfehlt automatisch/i,'verfehlt'],[/keine flankenboni/i,'keineFlanke'],[/kosten keine zusätzliche bewegung|ohne mehrkosten|keine mehrbewegung|kostet die einheit bis rundenende keine mehrbewegung/i,'gelaendeFrei'],
 [/ohne angriff des binders|ohne angegriffen zu werden|bindung gelöst|löst (?:eine|jede) bindung/i,'loesenFrei'],[/darf bewegen und schießen|bewegen und schießen mit voller reichweite/i,'bewSchuss'],[/mit voller reichweite/i,'bewSchussVoll'],
 [/(?:nach dem (?:schuss|angriff)|darf nach dem schuss) (\d+) felder/i,'nachAngriffBew'],[/danach volle bewegung/i,'schnell'],[/nach dem angriff (\d+) feld(?:er)? zurückweichen|nach dem eigenen angriff (\d+) felder zurückweichen/i,'weichen'],[/mindestens 1 treffer/i,'min1'],[/zwei ziele|bis zu (\d) ziele/i,'mehrziel'],
 [/als zwei truppentypen/i,'ini'],[/verdeckte einheiten in (\d+) feldern (?:sind|werden) sichtbar|sieht alle verdeckten einheiten in (\d+) feldern|verdeckte einheiten darin werden aufgedeckt|alle verdeckten einheiten in (\d+) feldern werden aufgedeckt/i,'aufdecken'],
 [/sturmangriffsboni|krit-bonus des angreifers entfällt/i,'gegenSturm'],[/ziel ohne negierung/i,'ignNeg'],[/zählt als belagerungswaffentreffer|gilt als getroffen \(wie belagerungswaffe\)|gebäudetreffer (?:oder fläche 2×2|wie belagerungswaffe)|gebäude- oder schiffstreffer wie belagerungswaffe/i,'belagTreffer'],[/danach kein angriff/i,'keinAngriff'],[/aufreibung hat (?:gegen sie )?keine (?:wirkung|folgen)/i,'keineAufrFolgen']];
const KW_DAUER=[[/bis schlachtende|dauerhaft/i,'s'],[/bis zum ende der nächsten runde/i,'r1'],[/bis zum nächsten eigenen zug/i,'z'],[/(\d+) runden?(?: lang)?|hält (\d+) runden|für (\d+) runden/i,'n'],
 [/für (?:den ersten|einen|1) angriff|für eine salve|im ersten angriff|der erste angriff|das nächste ziel|für den angriff dieser runde|der angriff (?:ignoriert|dieser)/i,'a'],[/bis rundenende|in dieser runde|dieser runde/i,'r']];
const V1123P=new Map();
function kwParse(txt,S){const key=txt+'|'+(S||0);if(V1123P.has(key))return V1123P.get(key);let x=String(txt||'').replace(/⌈S ÷ 2⌉/g,String(Math.ceil((S||1)/2))).replace(/\+S\b/g,'+'+(S||1)).replace(/\bS (Zähigkeitswürfe|Würfe)/g,(S||1)+' $1');
 const o={txt,once:/1× je Schlacht|1×|einmal je Schlacht/i.test(x),react:/^Reaktion/i.test(x),aktivRunde:/je Runde/.test(x),cl:[],bed:[],ziel:null,flaeche:null,zw:0,heal:0,pool:0,erkannt:0,rest:''};
 let body=x;const m=/^([^:]{3,95}):\s*(.+)$/.exec(x);if(m&&!/^\s*(Reaktion|Fläche|Ziel|Ein Ziel)/i.test(m[1])&&!/[.;]/.test(m[1])){o.kopf=m[1];body=m[2];for(const [re,c] of KW_BED){const r=re.exec(m[1]);if(r&&c)o.bed.push(c==='abRunde'?'abRunde:'+r[1]:c)}if(!o.bed.length&&!/^1×/.test(m[1]))o.bed.push('manuell')}
 else if(/^Reaktion[^:]*:\s*/i.test(x))body=x.replace(/^Reaktion[^:]*:\s*/i,'');
 const fz=/in (\d+) feldern|im umkreis von (\d+)/i.exec(body);
 if(/eigene einheiten in (\d+) feldern|alle eigenen einheiten in (\d+) feldern|angrenzende eigene einheiten/i.test(body)){const r=/in (\d+) feldern/i.exec(body);o.ziel={art:'eigene',r:r?+r[1]:1}}
 else if(/eine angrenzende eigene einheit|angrenzende eigene einheit/i.test(body))o.ziel={art:'eigen1',r:1};else if(/eine eigene einheit in (\d+) feldern/i.test(body))o.ziel={art:'eigen1',r:+/in (\d+) feldern/i.exec(body)[1]};
 else if(/\b(ein ziel|ziel erhält|ziel hat|ziel darf|ziel-einheit|eine gegnerische einheit in|ein gegner in|das nächste ziel|ziel ist)\b/i.test(body)&&!/das ziel erhält/i.test(body))o.ziel={art:'feind',r:fz?+(fz[1]||fz[2]):0};
 const fl=/fläche (\d)×(\d)|(\d)×(\d) felder|linie von (\d+) feldern|alle angrenzenden gegner|alle gegner in der front|jede einheit dort|einheiten darin/i.exec(body);if(fl)o.flaeche={n:fl[1]?+fl[1]*+fl[2]:fl[3]?+fl[3]*+fl[4]:fl[5]?+fl[5]:0,ang:/angrenzenden gegner|in der front/i.test(fl[0])};
 const zw=/(\d+) zähigkeitswürfe?\b/i.exec(body);if(zw)o.zw=+zw[1];if(/1 zähigkeitswurf je 2 w20 max/i.test(body))o.zw='W20/2';
 const he=/stellt (\d+) (?:eigenen )?verlust(?:e)? wieder her/i.exec(body);if(he)o.heal=+he[1];const po=/armee-pool \+(\d+) w20/i.exec(body);if(po)o.pool=+po[1];
 let erkannt=0,rest=[];
 for(const grp of body.replace(/\.$/,'').split(/;\s*|\.\s+/)){const G=[];
 for(const t0 of grp.split(/,\s+(?=(?:bis [^,]*?)?(?:[+−-]?\d+ )?(?:Bewegung|Negierung|Trefferwert|Krit|Aufreibung|Zähigkeit|Bindung|RW|Reichweite|Sicht|W20|Verluste|\+))|\s+und\s+(?=[+−-]\d|Bewegung|Krit|W20|Trefferwert)/)){const t=t0.trim();if(!t)continue;const c={t,bed:[],e:[],f:[],d:null};
  for(const [re,code] of KW_BED){if(!code||code==='manuell'&&o.kopf)continue;const r=re.exec(t);if(r){const cc=code==='abRunde'?'abRunde:'+r[1]:code;if(!o.bed.includes(cc))c.bed.push(cc)}}
  let tt=t;for(const [re,st,rol] of KW_EFF){const r=re.exec(tt);if(!r)continue;let n=r.slice(1).find(v=>v!=null);n=st==='Bew0'?0:st==='zNeg'&&/halb/.test(r[0])?'halb':st==='W20n'?-kwN(n):n==null?1:kwN(n);
   c.e.push({st:st==='W20n'?'W20':st,n,rol});if(st==='W20n')c.bed.push('nah');tt=tt.replace(r[0],' ')}
  for(const [re,f] of KW_FLAG){const r=re.exec(t);if(r){const n=r.slice(1).find(v=>v!=null);c.f.push(n!=null&&['nachAngriffBew','aufdecken','mehrziel','weichen'].includes(f)?f+':'+n:f)}}
  for(const [re,d] of KW_DAUER){const r=re.exec(t);if(r){c.d=d==='n'?+(r[1]||r[2]||r[3]):d;break}}
  if(c.e.length||c.f.length){erkannt++;G.push(c)}else rest.push(t)}
 const d=G.find(c=>c.d!=null);if(d)for(const c of G)if(c.d==null)c.d=d.d;const bd=G.flatMap(c=>c.bed);for(const c of G)for(const b of bd)if(!c.bed.includes(b))c.bed.push(b);o.cl.push(...G)}
 if(o.zw||o.heal||o.pool||o.flaeche)erkannt++;
 o.erkannt=erkannt;o.rest=rest.join(' · ');V1123P.set(key,o);return o}
