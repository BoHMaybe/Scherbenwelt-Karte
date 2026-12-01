/* ---- V11.02 PDF-Formularleser (D&D-Beyond-Charakterbogen). Liest nur Formularfelder (Name, Wert, Seite, Lage); ohne fremde Bibliothek,
   komprimierte Objektverzeichnisse über SWECO.inflate (fflate). Die Datei verlässt den Browser nicht. */
const V1102_PDE={128:'•',129:'†',130:'‡',131:'…',132:'—',133:'–',134:'ƒ',135:'⁄',136:'‹',137:'›',138:'−',139:'‰',140:'„',141:'“',142:'”',143:'‘',144:'’',145:'‚',146:'™',147:'ﬁ',148:'ﬂ',149:'Ł',150:'Œ',151:'Š',152:'Ÿ',153:'Ž',154:'ı',155:'ł',156:'œ',157:'š',158:'ž',160:'€'};
function v1102Txt8(b){if(b.charCodeAt(0)===254&&b.charCodeAt(1)===255){let s='';for(let i=2;i+1<b.length;i+=2)s+=String.fromCharCode((b.charCodeAt(i)<<8)|b.charCodeAt(i+1));return s}
 if(b.charCodeAt(0)===239&&b.charCodeAt(1)===187&&b.charCodeAt(2)===191){const u=new Uint8Array(b.length-3);for(let i=3;i<b.length;i++)u[i-3]=b.charCodeAt(i);return new TextDecoder().decode(u)}
 let s='';for(let i=0;i<b.length;i++){const c=b.charCodeAt(i);s+=V1102_PDE[c]||String.fromCharCode(c)}return s}
function v1102Parser(S){let i=0;const WS=c=>c===32||c===10||c===13||c===9||c===12||c===0,DL=c=>WS(c)||c===40||c===41||c===60||c===62||c===91||c===93||c===123||c===125||c===47||c===37;
 function ws(){for(;;){const c=S.charCodeAt(i);if(WS(c))i++;else if(c===37){while(i<S.length&&S.charCodeAt(i)!==10&&S.charCodeAt(i)!==13)i++}else break}}
 function name(){i++;const st=i;while(i<S.length&&!DL(S.charCodeAt(i)))i++;return S.slice(st,i).replace(/#([0-9a-fA-F]{2})/g,(m,h)=>String.fromCharCode(parseInt(h,16)))}
 function val(dep){dep=(dep||0)+1;if(dep>200)throw new Error('PDF: zu tief verschachtelt');ws();const c=S[i];
  if(c==='<'&&S[i+1]==='<'){i+=2;const o={};for(;;){ws();if(i>=S.length)throw new Error('PDF: Ende');if(S[i]==='>'&&S[i+1]==='>'){i+=2;return o}if(S[i]!=='/')throw new Error('PDF: Schlüssel erwartet');const k=name();o[k]=val(dep)}}
  if(c==='<'){i++;const st=i;while(i<S.length&&S[i]!=='>')i++;let h=S.slice(st,i).replace(/[^0-9a-fA-F]/g,'');i++;if(h.length%2)h+='0';let b='';for(let k=0;k<h.length;k+=2)b+=String.fromCharCode(parseInt(h.substr(k,2),16));return {s:b}}
  if(c==='('){i++;let d=1,b='';while(i<S.length){const ch=S[i++];
    if(ch==='\\'){const e=S[i++];if(e==='n')b+='\n';else if(e==='r')b+='\r';else if(e==='t')b+='\t';else if(e==='b')b+='\b';else if(e==='f')b+='\f';else if(e==='\r'){if(S[i]==='\n')i++}else if(e==='\n'){}
     else if(e>='0'&&e<='7'){let o=e;for(let k=0;k<2&&S[i]>='0'&&S[i]<='7';k++)o+=S[i++];b+=String.fromCharCode(parseInt(o,8)&255)}else b+=e;continue}
    if(ch==='(')d++;else if(ch===')'){d--;if(!d)break}b+=ch}return {s:b}}
  if(c==='['){i++;const a=[];for(;;){ws();if(i>=S.length)throw new Error('PDF: Ende');if(S[i]===']'){i++;return a}a.push(val(dep))}}
  if(c==='/')return {n:name()};
  const st=i;while(i<S.length&&!DL(S.charCodeAt(i)))i++;const t=S.slice(st,i);
  if(/^[+-]?(\d+\.?\d*|\.\d+)$/.test(t)){if(/^\d+$/.test(t)){const m=/^\s+(\d+)\s+R(?![^\s\/<>\[\]()%])/.exec(S.slice(i,i+24));if(m){i+=m[0].length;return {r:+t}}}return +t}
  if(t==='true')return true;if(t==='false')return false;if(t==='null')return null;if(!t)throw new Error('PDF: unerwartetes Zeichen');return {k:t}}
 return {val,ws,at:p=>{i=p},pos:()=>i}}
/* Ergebnis: [{n:Feldname,v:Wert,p:Seite (0…),x,y,ft}] in Dateireihenfolge */
function v1102Pdf(buf){const u=buf instanceof Uint8Array?buf:new Uint8Array(buf);let S='';for(let k=0;k<u.length;k+=0x8000)S+=String.fromCharCode.apply(null,u.subarray(k,k+0x8000));
 if(S.slice(0,1024).indexOf('%PDF-')<0)throw new Error('Keine PDF-Datei.');
 const O=new Map(),P=v1102Parser(S),re=/(\d+)\s+(\d+)\s+obj\b/g;let m;
 while((m=re.exec(S))){const n=+m[1];P.at(re.lastIndex);let v;try{v=P.val()}catch(e){continue}const after=P.pos();P.ws();const q=P.pos();
  if(v&&typeof v==='object'&&!Array.isArray(v)&&v.n===undefined&&v.s===undefined&&S.startsWith('stream',q)){let a=q+6;if(S[a]==='\r')a++;if(S[a]==='\n')a++;let e=-1;
   if(typeof v.Length==='number'){const z=S.indexOf('endstream',a+v.Length);if(z>=0&&z-(a+v.Length)<=4)e=a+v.Length}
   if(e<0){e=S.indexOf('endstream',a);if(e<0)e=S.length;if(S[e-1]==='\n')e--;if(S[e-1]==='\r')e--}
   O.set(n,{_st:[a,e],d:v});re.lastIndex=e}else{O.set(n,v);re.lastIndex=Math.max(re.lastIndex,after)}}
 const R=x=>{let k=0;while(x&&typeof x==='object'&&x.r!=null&&k++<20)x=O.get(x.r);return x&&x._st?x.d:x};
 const flt=o=>{const f=o.d.Filter,F=Array.isArray(f)?f.map(x=>R(x)&&R(x).n):[f&&R(f)&&R(f).n].filter(Boolean),dp=R(o.d.DecodeParms);let b=u.subarray(o._st[0],o._st[1]);
  if(dp&&(Array.isArray(dp)?dp.some(x=>R(x)&&R(x).Predictor>1):dp.Predictor>1))return null;
  for(const x of F){if(x!=='FlateDecode')return null;if(typeof SWECO==='undefined'||!SWECO.inflate)return null;b=SWECO.inflate(b.subarray(2))}let s='';for(let k=0;k<b.length;k+=0x8000)s+=String.fromCharCode.apply(null,b.subarray(k,k+0x8000));return s};
 for(const [n,o] of [...O]){if(!o||!o._st||!o.d.Type||R(o.d.Type).n!=='ObjStm')continue;let D=null;try{D=flt(o)}catch(e){D=null}if(!D)continue;
  const P2=v1102Parser(D),N=+R(o.d.N)||0,F0=+R(o.d.First)||0,hd=[];P2.at(0);for(let k=0;k<2*N;k++){const x=P2.val();hd.push(x)}
  for(let k=0;k<N;k++){const num=hd[2*k],off=hd[2*k+1];if(O.has(num))continue;try{P2.at(F0+off);O.set(num,P2.val())}catch(e){}}}
 /* Seiten in Reihenfolge des Seitenbaums */
 const pageOf=new Map(),pages=[];let cat=null;for(const [n,o] of O){const d=o&&o._st?o.d:o;if(d&&d.Type&&R(d.Type)&&R(d.Type).n==='Catalog')cat=d}
 const walk=(x,dep,ref)=>{x=R(x);if(!x||dep>40)return;const t=x.Type&&R(x.Type)&&R(x.Type).n;if(t==='Pages'||(Array.isArray(R(x.Kids))&&t!=='Page')){for(const k of R(x.Kids)||[])walk(k,dep+1,k&&k.r);return}
  const pi=pages.length;pages.push(ref);for(const a of R(x.Annots)||[])if(a&&a.r!=null)pageOf.set(a.r,pi)};
 if(cat)walk(cat.Pages,0,null);const pIdx=new Map(pages.map((r,i)=>[r,i]));
 const txt=v=>{v=R(v);if(v==null)return '';if(typeof v==='string')return v;if(typeof v==='number'||typeof v==='boolean')return String(v);if(v.s!=null)return v1102Txt8(v.s);if(v.n!=null)return v.n==='Off'?'':v.n;if(Array.isArray(v))return v.map(txt).filter(Boolean).join(', ');return ''};
 const out=[];
 for(const [num,o] of O){const d=o&&o._st?o.d:o;if(!d||typeof d!=='object'||Array.isArray(d))continue;const st=d.Subtype&&R(d.Subtype);if(!(st&&st.n==='Widget')&&!(d.FT&&d.T))continue;
  const nm=[];let x=d,k=0,V,ft;while(x&&k++<30){if(x.T!=null)nm.push(txt(x.T));if(V===undefined&&x.V!==undefined)V=x.V;if(!ft&&x.FT)ft=R(x.FT).n;x=R(x.Parent)}
  if(!nm.length)continue;const r=(R(d.Rect)||[]).map(z=>+R(z)||0),p=pageOf.has(num)?pageOf.get(num):(d.P&&pIdx.has(d.P.r)?pIdx.get(d.P.r):-1);
  out.push({n:nm.reverse().join('.'),v:txt(V).replace(/\r\n?/g,'\n'),p,x:r.length===4?Math.min(r[0],r[2]):0,y:r.length===4?Math.max(r[1],r[3]):0,ft:ft||''})}
 out.sort((a,b)=>0);return out}
