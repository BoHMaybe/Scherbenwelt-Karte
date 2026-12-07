
/* ================================================================ V11.20 · Live-Schlachten, Etappe 2: Schlachtfeld-Editor
   Sechseckraster (Feld = 50 ft), je Feld eine Fläche, beliebig viele Linien und ein Objekt; Vorlagen für Festungen und Lager mit Mindestgröße,
   Baustile je Schlachtfeld und je Bauwerk, Startzonen, nur-SL-Objekte, Tore mit haltender Seite, Tunnelverbindungen, eigenes Hintergrundbild.
   Katalog, Stile, Icons und Regelwirkungen stehen in den Daten (atlas.schlacht.r.live). Spieler sehen das Feld (ohne Truppen) erst nach Freigabe. */
const V1120={E:null,img:{},imgLaden:{},raf:0};
const FD_RH=24,FD_SQ=Math.sqrt(3),FD_OX=FD_RH*Math.sqrt(3)/2+4,FD_OY=FD_RH+4;
function fdT(){const R=lvR();if(!R)return {};if(V1120.tm&&V1120.tm.R===R)return V1120.tm.m;const m={};for(const t of R.ter||[])m[t.k]=t;V1120.tm={R,m};return m}
function fdC(c,r){return [FD_RH*FD_SQ*(c+0.5*(r&1))+FD_OX,FD_RH*1.5*r+FD_OY]}
function fdKey(c,r){return c+','+r}
function fdPar(k){const a=k.split(',');return [+a[0],+a[1]]}
function fdPts(c,r,k){const [x,y]=fdC(c,r),q=k||1;let s='';for(let i=0;i<6;i++){const a=Math.PI/180*(60*i-30);s+=(x+FD_RH*q*Math.cos(a)).toFixed(1)+','+(y+FD_RH*q*Math.sin(a)).toFixed(1)+' '}return s}
function fdAx(c,r){return [c-(r-(r&1))/2,r]}
function fdOf(q,r){return [q+(r-(r&1))/2,r]}
function fdDist(a,b){const [q1,r1]=fdAx(a[0],a[1]),[q2,r2]=fdAx(b[0],b[1]);return (Math.abs(q1-q2)+Math.abs(r1-r2)+Math.abs(q1+r1-q2-r2))/2}
function fdRound(q,r){let x=q,z=r,y=-x-z,rx=Math.round(x),ry=Math.round(y),rz=Math.round(z);const dx=Math.abs(rx-x),dy=Math.abs(ry-y),dz=Math.abs(rz-z);if(dx>dy&&dx>dz)rx=-ry-rz;else if(dy<=dz)rz=-rx-ry;return [rx,rz]}
function fdPix(x,y){const px=x-FD_OX,py=y-FD_OY,rf=py/(1.5*FD_RH),qf=px/(FD_RH*FD_SQ)-rf/2;const [q,r]=fdRound(qf,rf);return fdOf(q,r)}
const FD_DIR=[[1,0],[1,-1],[0,-1],[-1,0],[-1,1],[0,1]];
function fdRing(c,r,R){if(R<=0)return [[c,r]];let [q,s]=fdAx(c,r);q+=FD_DIR[4][0]*R;s+=FD_DIR[4][1]*R;const out=[];for(let i=0;i<6;i++)for(let j=0;j<R;j++){out.push(fdOf(q,s));q+=FD_DIR[i][0];s+=FD_DIR[i][1]}return out}
function fdLinie(a,b){const n=fdDist(a,b),[q1,r1]=fdAx(a[0],a[1]),[q2,r2]=fdAx(b[0],b[1]),out=[];for(let i=0;i<=n;i++){const t=n?i/n:0,[q,r]=fdRound(q1+(q2-q1)*t+1e-6,r1+(r2-r1)*t+1e-6);out.push(fdOf(q,r))}return out}
function fdIn(F,c,r){return c>=0&&r>=0&&c<F.gr[0]&&r<F.gr[1]}
function fdBW(F){return [FD_RH*FD_SQ*(F.gr[0]+0.5)+8,FD_RH*1.5*(F.gr[1]-1)+2*FD_RH+8]}
function fdRnd(c,r,k){let h=(Math.imul(c+1,73856093)^Math.imul(r+1,19349663)^Math.imul(k||1,83492791))>>>0;return ()=>{h=(Math.imul(h,1664525)+1013904223)>>>0;return h/4294967296}}
function fdNeu(B){const R=lvR();return {gr:B.gr.slice(),fl:{},li:[],ob:{},zo:{},bg:null,frei:0,stil:(R.stilScherbe||{})[B.shard]||'m-hoch',tun:0}}
function fdF(B){if(!B.feld)B.feld=fdNeu(B);B.feld.gr=B.gr.slice();return B.feld}
/* ---------------- Regelwirkung eines Feldes (schlechteste Bewegung, beste Deckung, Sicht blockiert vor erhöht; Übergang hebt Unpassierbarkeit auf) */
function fdInfo(F,c,r){const T=fdT(),k=fdKey(c,r),L=[];if(F.fl[k])L.push(T[F.fl[k]]);for(const l of F.li)if(l.p.some(p=>p[0]===c&&p[1]===r))L.push(T[l.t]);const o=F.ob[k];if(o)L.push(T[o.t]);
 const X=L.filter(Boolean);let bew='frei',ue=false,deck='–',sicht='frei';for(const t of X){if(t.bew==='Übergang')ue=true;else if(t.bew==='unpassierbar')bew='unpassierbar';else if(t.bew==='schwer'&&bew!=='unpassierbar')bew='schwer';
  if(t.deck==='verschanzt')deck='verschanzt';else if(t.deck==='leicht'&&deck==='–')deck='leicht';if(t.sicht==='blockiert')sicht='blockiert';else if(t.sicht==='erhöht'&&sicht==='frei')sicht='erhöht'}
 if(ue&&bew==='unpassierbar')bew=X.some(t=>t.bew==='schwer')?'schwer':'frei';return {bew,deck,sicht,gw:o?(o.gw??(T[o.t]||{}).gw??null):null,n:X.map(t=>t.n)}}
/* ---------------- Zeichnen */
const FD_INK='#2b1e16';
function fdMuster(m,c,r,f){const [x,y]=fdC(c,r),R=fdRnd(c,r,7),o=[];const I=FD_INK;
 const p=(d,fi,w)=>o.push('<path d="'+d+'" fill="'+(fi||'none')+'" stroke="'+I+'" stroke-width="'+(w||1.2)+'" stroke-linecap="round" stroke-linejoin="round"/>');
 const rx=()=>x+(R()-0.5)*22,ry=()=>y+(R()-0.5)*22;
 if(m==='baeume'||m==='palmen'||m==='busch'){const n=m==='busch'?3:3;for(let i=0;i<n;i++){const tx=rx(),ty=ry(),rr=m==='busch'?5+R()*2:8+R()*3;
   o.push('<circle cx="'+(tx+2.5).toFixed(1)+'" cy="'+(ty+3).toFixed(1)+'" r="'+(rr+1).toFixed(1)+'" fill="#2b1e16" opacity=".2"/>');
   if(m==='palmen'){p('M'+tx.toFixed(1)+' '+(ty+rr).toFixed(1)+' q1 -'+(rr*0.6).toFixed(1)+' 0 -'+rr.toFixed(1),null,1.3);for(let a=0;a<5;a++){const an=-Math.PI/2+(a-2)*0.7;p('M'+tx.toFixed(1)+' '+ty.toFixed(1)+' q'+(Math.cos(an)*rr*0.5).toFixed(1)+' '+(Math.sin(an)*rr*0.5-3).toFixed(1)+' '+(Math.cos(an)*rr).toFixed(1)+' '+(Math.sin(an)*rr+2).toFixed(1),null,1.4)}}
   else{let L='',Fi='';for(let a=0;a<7;a++){const an=a*Math.PI*2/7,lx=tx+rr*0.6*Math.cos(an),ly=ty+rr*0.6*Math.sin(an);L+='<circle cx="'+lx.toFixed(1)+'" cy="'+ly.toFixed(1)+'" r="'+(rr*0.48).toFixed(1)+'" fill="'+f+'" stroke="'+I+'" stroke-width="1.3"/>';Fi+='<circle cx="'+lx.toFixed(1)+'" cy="'+ly.toFixed(1)+'" r="'+(rr*0.48-1.2).toFixed(1)+'" fill="'+f+'"/>'}
    o.push(L+Fi+'<circle cx="'+tx.toFixed(1)+'" cy="'+ty.toFixed(1)+'" r="'+(rr*0.62).toFixed(1)+'" fill="'+f+'"/>')}}}
 else if(m==='wasser'){for(let i=0;i<2;i++){const tx=rx(),ty=ry();p('M'+(tx-6).toFixed(1)+' '+ty.toFixed(1)+' q3 -3 6 0 t6 0',null,1)}}
 else if(m==='sumpf'){const tx=rx(),ty=ry();p('M'+(tx-8)+' '+(ty+5)+' h16 M'+(tx-5)+' '+(ty+1)+' h10',null,1);p('M'+(tx-3)+' '+(ty+1)+' v-8 M'+tx+' '+(ty+1)+' v-10 M'+(tx+3)+' '+(ty+1)+' v-7',null,1)}
 else if(m==='fels'){const tx=x,ty=y;p('M'+(tx-14)+' '+(ty+9)+' L'+(tx-8)+' '+(ty-5)+' L'+(tx-1)+' '+(ty-10)+' L'+(tx+6)+' '+(ty-3)+' L'+(tx+13)+' '+(ty-6)+' L'+(tx+15)+' '+(ty+9)+' Z','#ddd0ad',1.5);p('M'+(tx-8)+' '+(ty-5)+' L'+(tx-5)+' '+(ty+9)+' M'+(tx+6)+' '+(ty-3)+' L'+(tx+4)+' '+(ty+9),null,1)}
 else if(m==='steine'){for(let i=0;i<4;i++){const tx=rx(),ty=ry();p('M'+tx.toFixed(1)+' '+ty.toFixed(1)+' l3 -3 l4 1 l1 4 l-4 2 z','#e4dabf',1)}}
 else if(m==='duenen'){const tx=x,ty=y;p('M'+(tx-14)+' '+(ty+2)+' C'+(tx-9)+' '+(ty-6)+' '+(tx-3)+' '+(ty-6)+' '+(tx+2)+' '+(ty+2)+' M'+(tx-2)+' '+(ty+10)+' C'+(tx+3)+' '+(ty+3)+' '+(tx+9)+' '+(ty+3)+' '+(tx+14)+' '+(ty+10),null,1.2)}
 else if(m==='schnee'){for(let i=0;i<2;i++){const tx=rx(),ty=ry();p('M'+tx.toFixed(1)+' '+(ty-3).toFixed(1)+' v6 M'+(tx-3).toFixed(1)+' '+ty.toFixed(1)+' h6 M'+(tx-2).toFixed(1)+' '+(ty-2).toFixed(1)+' l4 4 M'+(tx+2).toFixed(1)+' '+(ty-2).toFixed(1)+' l-4 4',null,0.9)}}
 else if(m==='eis'||m==='spalte'){const tx=rx(),ty=ry();p('M'+(tx-8).toFixed(1)+' '+(ty-6).toFixed(1)+' l5 6 l-2 5 l6 4',m==='spalte'?null:null,m==='spalte'?2.2:0.9)}
 else if(m==='hang'){const tx=x,ty=y;p('M'+(tx-14)+' '+(ty+8)+' L'+tx+' '+(ty-10)+' L'+(tx+14)+' '+(ty+8),null,1.3);for(let i=-2;i<=2;i++)p('M'+(tx+i*5)+' '+(ty+8)+' l'+(i*-1)+' -'+(8-Math.abs(i)*2),null,0.9)}
 else if(m==='huegel'){const tx=x,ty=y;p('M'+(tx-16)+' '+(ty+8)+' C'+(tx-9)+' '+(ty-11)+' '+(tx+9)+' '+(ty-11)+' '+(tx+16)+' '+(ty+8),null,1.5);p('M'+(tx-8)+' '+(ty+8)+' C'+(tx-4)+' '+(ty-1)+' '+(tx+4)+' '+(ty-1)+' '+(tx+8)+' '+(ty+8),null,1);for(const t of [-1,-0.5,0,0.5,1])p('M'+(tx+t*13).toFixed(1)+' '+(ty-3+Math.abs(t)*7).toFixed(1)+' l'+(t*3).toFixed(1)+' -4',null,0.9)}
 else if(m==='asche'){for(let i=0;i<5;i++)o.push('<circle cx="'+rx().toFixed(1)+'" cy="'+ry().toFixed(1)+'" r="'+(1+R()*2).toFixed(1)+'" fill="#bfb39c" stroke="'+I+'" stroke-width=".7"/>')}
 else if(m==='acker'){for(let i=-2;i<=2;i++)p('M'+(x+i*6-6)+' '+(y-12)+' l12 24',null,0.7)}
 else if(m==='wiese'){for(let i=0;i<3;i++){const tx=rx(),ty=ry();p('M'+tx.toFixed(1)+' '+ty.toFixed(1)+' l-2 -4 M'+tx.toFixed(1)+' '+ty.toFixed(1)+' v-5 M'+tx.toFixed(1)+' '+ty.toFixed(1)+' l2 -4',null,0.9)}}
 else if(m==='abgrund'){p('M'+(x-6)+' '+(y-12)+' l4 8 l-3 6 l5 10',null,1.6)}
 else if(m==='leere'){for(let i=0;i<3;i++)o.push('<circle cx="'+rx().toFixed(1)+'" cy="'+ry().toFixed(1)+'" r="'+(0.6+R()).toFixed(1)+'" fill="#e8e0f5"/>')}
 return o.join('')}
function fdStilF(st){const R=lvR();const b=R&&R.bau&&R.bau[st]&&R.bau[st]['wehrturm'];const m=b&&/fill="(#[0-9a-f]{6})"/.exec(b);return m?m[1]:'#e7dfc9'}
function fdPfad(P,zu){if(P.length===1){const [x,y]=fdC(P[0][0],P[0][1]);return 'M'+(x-6)+' '+y+' L'+(x+6)+' '+y}const C=P.map(p=>fdC(p[0],p[1]));if(zu)C.push(C[0]);let d='M'+C[0][0].toFixed(1)+' '+C[0][1].toFixed(1);
 if(zu){d='M'+((C[0][0]+C[1][0])/2).toFixed(1)+' '+((C[0][1]+C[1][1])/2).toFixed(1);for(let i=1;i<C.length;i++){const a=C[i],b=C[(i+1)%C.length===0?1:(i+1)%C.length]||C[1];d+=' Q'+a[0].toFixed(1)+' '+a[1].toFixed(1)+' '+((a[0]+b[0])/2).toFixed(1)+' '+((a[1]+b[1])/2).toFixed(1)}return d}
 for(let i=1;i<C.length-1;i++){const a=C[i],b=C[i+1];d+=' Q'+a[0].toFixed(1)+' '+a[1].toFixed(1)+' '+((a[0]+b[0])/2).toFixed(1)+' '+((a[1]+b[1])/2).toFixed(1)}const e=C[C.length-1];return d+' L'+e[0].toFixed(1)+' '+e[1].toFixed(1)}
function fdLinieSvg(l,T,stil){const t=T[l.t];if(!t)return '';const d=fdPfad(l.p,l.zu),b=t.b||8,f=t.f||fdStilF(l.st||stil),I=FD_INK,S=(w,c,ex)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"'+(ex||'')+'/>';
 switch(t.d){case 'welle':return S(b+4,I)+S(b,f)+S(1.1,'#5e6f68',' stroke-dasharray="5 9"');case 'glut':return S(b+4,I)+S(b,f)+S(2.2,'#c8541f',' stroke-dasharray="2 10"');
  case 'strich':return S(b+3,I,' opacity=".55"')+S(b,f)+S(0.8,I,' stroke-dasharray="3 7"');case 'pfad':return S(b,I,' stroke-dasharray="4 4"');
  case 'zinne':return S(b+8,I,' stroke-dasharray="3 3" stroke-linecap="butt"')+S(b+2.4,I)+S(b,f);case 'pfahl':return S(b+7,I,' stroke-dasharray="2 2.4" stroke-linecap="butt"')+S(b+1,'#c9a873');
  case 'graben':return S(b+3,I)+S(b,f)+S(b-4,I,' stroke-dasharray="1 5" opacity=".6" stroke-linecap="butt"');case 'zack':return S(b+6,I,' stroke-dasharray="1.5 3" stroke-linecap="butt"')+S(b+2,I)+S(b,f);
  case 'busch':return S(b+4,I,' stroke-dasharray="0.1 7"')+S(b,f,' stroke-dasharray="0.1 7"');case 'block':return S(b+2.4,I)+S(b,f)+S(b,I,' stroke-dasharray="0.8 5" stroke-linecap="butt"');
  case 'schraffur':return S(b+2,I)+S(b,f)+S(b,I,' stroke-dasharray="1 3.5" stroke-linecap="butt" opacity=".7"');case 'klippe':return S(b+6,I,' stroke-dasharray="1.2 3" stroke-linecap="butt"')+S(3,I);
  case 'kette':return S(b,I,' stroke-dasharray="3 3"')+S(b-2,f,' stroke-dasharray="3 3"');default:return S(b+2,I)+S(b,f)}}
function fdObjSvg(k,o,T,stil,sl,F){const t=T[o.t];if(!t)return '';const [x,y]=fdC(...fdPar(k)),R=lvR(),st=o.st||stil;let svg=t.stil&&R.bau&&R.bau[st]&&R.bau[st][t.k]||t.svg;const sz=36;
 let h='<g transform="translate('+(x-sz/2).toFixed(1)+','+(y-sz/2).toFixed(1)+') scale('+(sz/40)+')">'+svg+'</g>';
 if(o.tor!=null&&o.tor>=0)h+='<circle cx="'+(x+12).toFixed(1)+'" cy="'+(y-12).toFixed(1)+'" r="4" fill="'+lvFarbe((F.sides||[])[o.tor]?F.sides[o.tor].c:o.tor)+'" stroke="'+FD_INK+'" stroke-width="1"/>';
 if(o.tun)h+='<text x="'+(x-14).toFixed(1)+'" y="'+(y-11).toFixed(1)+'" font-size="8" font-weight="700" fill="#24426b" font-family="Inter,sans-serif">T'+o.tun+'</text>';
 if(sl){const gw=o.gw??t.gw;if(gw)h+='<text x="'+(x+11).toFixed(1)+'" y="'+(y+15).toFixed(1)+'" font-size="8" font-weight="700" fill="#9b2d20" font-family="Inter,sans-serif">'+gw+'</text>';
  if(o.sl)h+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="20" fill="none" stroke="#5b3f86" stroke-width="1.6" stroke-dasharray="3 3"/>'}
 return h}
function fdSvg(F,opt){/* opt: {sl, sel, vorschau:[[c,r]], zone, sides} */opt=opt||{};const T=fdT(),[BW,BH]=fdBW(F),o=[],I=FD_INK;
 o.push('<defs><filter id="fdPaper"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" seed="7"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .35  0 0 0 0 .18  0 0 0 .16 0"/><feComposite in2="SourceGraphic" operator="in"/></filter></defs>');
 o.push('<rect x="0" y="0" width="'+BW.toFixed(0)+'" height="'+BH.toFixed(0)+'" fill="#efe3c0"/><rect x="0" y="0" width="'+BW.toFixed(0)+'" height="'+BH.toFixed(0)+'" fill="#efe3c0" filter="url(#fdPaper)"/>');
 if(F.bg&&F.bg.p){const u=fdBild(F.bg.p);if(u)o.push('<image href="'+u+'" x="'+(+F.bg.x||0)+'" y="'+(+F.bg.y||0)+'" width="'+(BW*(+F.bg.s||1)).toFixed(0)+'" height="'+(BH*(+F.bg.s||1)).toFixed(0)+'" preserveAspectRatio="xMidYMid slice" opacity="'+(F.bg.o??0.9)+'"/>')}
 const fl=Object.entries(F.fl||{});for(const [k,tk] of fl){const t=T[tk];if(!t)continue;const [c,r]=fdPar(k);o.push('<polygon points="'+fdPts(c,r,1.02)+'" fill="'+(t.f||'#e6dcc0')+'"/>')}
 for(const [k,tk] of fl){const t=T[tk];if(!t)continue;const [c,r]=fdPar(k);o.push(fdMuster(t.m,c,r,t.f))}
 let ed='';for(const [k,tk] of fl){const [c,r]=fdPar(k),[x,y]=fdC(c,r);for(let i=0;i<6;i++){const an=Math.PI/3*i,nx=x+FD_SQ*FD_RH*Math.cos(an),ny=y+FD_SQ*FD_RH*Math.sin(an),nb=fdPix(nx,ny);if((F.fl||{})[fdKey(nb[0],nb[1])]===tk)continue;
  const a1=Math.PI/180*(60*i-30),a2=Math.PI/180*(60*i+30);ed+='M'+(x+FD_RH*Math.cos(a1)).toFixed(1)+' '+(y+FD_RH*Math.sin(a1)).toFixed(1)+' L'+(x+FD_RH*Math.cos(a2)).toFixed(1)+' '+(y+FD_RH*Math.sin(a2)).toFixed(1)+' '}}
 if(ed)o.push('<path d="'+ed+'" fill="none" stroke="'+I+'" stroke-width="1.4" stroke-linecap="round"/>');
 let g='';for(let r=0;r<F.gr[1];r++)for(let c=0;c<F.gr[0];c++)g+='<polygon points="'+fdPts(c,r)+'"/>';o.push('<g fill="none" stroke="#6b5434" stroke-width=".6" opacity=".5">'+g+'</g>');
 for(const [k,s] of Object.entries(F.zo||{})){const [c,r]=fdPar(k),sd=(opt.sides||[])[s];o.push('<polygon points="'+fdPts(c,r)+'" fill="'+lvFarbe(sd?sd.c:s)+'" opacity=".2"/>')}
 for(const l of F.li||[]){if(l.sl&&!opt.sl)continue;o.push(fdLinieSvg(l,T,F.stil));if(l.sl&&opt.sl)o.push('<path d="'+fdPfad(l.p,l.zu)+'" fill="none" stroke="#5b3f86" stroke-width="1.4" stroke-dasharray="3 3"/>')}
 const Fx=Object.assign({},F,{sides:opt.sides});for(const [k,ob] of Object.entries(F.ob||{})){if(ob.sl&&!opt.sl)continue;o.push(fdObjSvg(k,ob,T,F.stil,opt.sl,Fx))}
 if(opt.vorschau&&opt.vorschau.length)o.push('<g fill="rgba(214,167,44,.35)" stroke="#d6a72c" stroke-width="1.6">'+opt.vorschau.map(([c,r])=>'<polygon points="'+fdPts(c,r)+'"/>').join('')+'</g>');
 if(opt.sel)o.push('<polygon points="'+fdPts(opt.sel[0],opt.sel[1],1.05)+'" fill="none" stroke="#d6a72c" stroke-width="3"/>');
 return o.join('')}
/* ---------------- Hintergrundbild (privat im Tisch-Repo; mit Schlüssel geladen) */
function fdBild(p){if(V1120.img[p])return V1120.img[p];if(V1120.imgLaden[p]||!sbOnline())return null;V1120.imgLaden[p]=1;
 (async()=>{try{const r=await swApi(V1115_T,p,{raw:true,cache:'no-store'});if(r.ok){V1120.img[p]=URL.createObjectURL(await r.blob());fdNeuZeichnen();try{if(V1115.sub==='live')sbRender()}catch(e){}}}catch(e){}finally{V1120.imgLaden[p]=0}})();return null}
async function fdBildHoch(B,file){if(sbMode()!=='sl'){status('Hintergrundbilder nur online mit SL-Schlüssel.',true);return}const R=lvR(),max=R.bildMax||4194304;
 try{const bm=await createImageBitmap(file);let sc=Math.min(1,3000/Math.max(bm.width,bm.height));let blob=null;
  for(let q=0.86;q>=0.4;q-=0.08){const cv=document.createElement('canvas');cv.width=Math.round(bm.width*sc);cv.height=Math.round(bm.height*sc);cv.getContext('2d').drawImage(bm,0,0,cv.width,cv.height);
   blob=await new Promise(r=>cv.toBlob(r,'image/webp',q));if(blob&&blob.size<=max)break;if(q<0.5){sc*=0.8;q=0.94}}
  if(!blob||blob.size>max){status('Bild zu groß – auch verkleinert über 4 MB.',true);return}
  const b64=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(String(fr.result).split(',')[1]);fr.readAsDataURL(blob)});const path='schlachten/bilder/'+B.id+'-'+Date.now().toString(36)+'.webp';
  const r=await swApi(V1115_T,path,{method:'PUT',body:JSON.stringify({message:'Schlachtfeld-Hintergrund · Spielleitung',content:b64})});if(!r.ok)throw new Error('HTTP '+r.status);
  fdAendern(B,F=>{F.bg={p:path,x:0,y:0,s:1,o:0.9}});V1120.img[path]=URL.createObjectURL(blob);status('Hintergrundbild gespeichert ('+Math.round(blob.size/1024)+' KB, WebP).')}catch(e){status('Hintergrundbild nicht gespeichert: '+(e.message||e),true)}}
/* ---------------- Editor (SL) */
function fdE(){return V1120.E}
function fdAendern(B,fn,ohneUndo){const F=fdF(B),E=fdE();if(E&&!ohneUndo){E.undo.push(JSON.stringify(F));if(E.undo.length>((lvR()||{}).undo||50))E.undo.shift();E.redo=[]}fn(F);v7Dirty++;lvPubPlan();fdNeuZeichnen()}
function fdUndo(B,redo){const E=fdE(),F=fdF(B);if(!E)return;const A=redo?E.redo:E.undo,Z=redo?E.undo:E.redo;if(!A.length)return;Z.push(JSON.stringify(F));B.feld=JSON.parse(A.pop());v7Dirty++;lvPubPlan();fdNeuZeichnen();fdSeite()}
function fdOffen(bid){const B=lvB(bid);if(!B)return;fdF(B);const R=lvR(),[BW,BH]=fdBW(B.feld);
 V1120.E={bid,tool:'fl',ter:'wald',stil:B.feld.stil,side:0,undo:[],redo:[],vb:[0,0,BW,BH],sel:null,prev:null,ptr:new Map(),
  v:{typ:'festung',turm:R.vorl.turm[2],tore:R.vorl.tore[2],richt:90,zwinger:0,graben:0,wasser:0,bastion:0,gturm:0,kern:1,kaserne:0,arsenal:0,tunnel:0,halter:1}};
 let el=$('fdEd');if(el)el.remove();el=document.createElement('div');el.id='fdEd';el.className='fd-ov';document.body.appendChild(el);fdGeruest();fdNeuZeichnen();fdSeite()}
function fdZu(){const el=$('fdEd');if(el)el.remove();V1120.E=null;try{sbRender()}catch(e){}}
const FD_TOOLS=[['wahl','Auswählen','➤'],['hand','Verschieben','✥'],['fl','Fläche','▦'],['li','Linie','〰'],['ob','Objekt','⌂'],['vorl','Vorlage (Festung, Lager)','♜'],['zone','Startzone','◩'],['radier','Radierer','⌫']];
function fdGeruest(){const E=fdE(),B=lvB(E.bid),el=$('fdEd');
 el.innerHTML='<div class="fd-top"><b>Schlachtfeld · '+esc(B.name)+'</b><span class="fd-sp"></span><button data-fd="undo" title="Rückgängig">↶</button><button data-fd="redo" title="Wiederholen">↷</button><button data-fd="zoomp">+</button><button data-fd="zoomm">−</button><button data-fd="fit">Ganz</button><button data-fd="zu">Schließen</button></div>'
  +'<div class="fd-main"><div class="fd-tools">'+FD_TOOLS.map(([k,n,i])=>'<button data-fdt="'+k+'" title="'+esc(n)+'">'+i+'<small>'+esc(n.split(' ')[0])+'</small></button>').join('')+'</div>'
  +'<div class="fd-board"><svg id="fdSvg" xmlns="http://www.w3.org/2000/svg"></svg><div class="fd-info" id="fdInfo"></div></div><div class="fd-side" id="fdSide"></div></div>';
 const sv=$('fdSvg');sv.addEventListener('pointerdown',fdDown);sv.addEventListener('pointermove',fdMove);sv.addEventListener('pointerup',fdUp);sv.addEventListener('pointercancel',fdUp);sv.addEventListener('wheel',fdWheel,{passive:false});sv.addEventListener('contextmenu',e=>e.preventDefault())}
function fdNeuZeichnen(){cancelAnimationFrame(V1120.raf);V1120.raf=requestAnimationFrame(()=>{const E=fdE();if(!E)return;const B=lvB(E.bid),sv=$('fdSvg');if(!B||!sv)return;const F=fdF(B);
 sv.setAttribute('viewBox',E.vb.map(v=>v.toFixed(1)).join(' '));sv.innerHTML=fdSvg(F,{sl:true,sel:E.sel,vorschau:E.prev,sides:B.seiten});
 document.querySelectorAll('#fdEd [data-fdt]').forEach(b=>b.classList.toggle('on',b.dataset.fdt===E.tool))})}
function fdHex(ev){const sv=$('fdSvg'),pt=sv.createSVGPoint();pt.x=ev.clientX;pt.y=ev.clientY;const p=pt.matrixTransform(sv.getScreenCTM().inverse());return fdPix(p.x,p.y)}
function fdPunkt(ev){const sv=$('fdSvg'),pt=sv.createSVGPoint();pt.x=ev.clientX;pt.y=ev.clientY;const p=pt.matrixTransform(sv.getScreenCTM().inverse());return [p.x,p.y]}
function fdZoom(f,cx,cy){const E=fdE();const [x,y,w,h]=E.vb,nw=Math.max(80,Math.min(w*f,6000)),k=nw/w;E.vb=[cx-(cx-x)*k,cy-(cy-y)*k,nw,h*k];fdNeuZeichnen()}
function fdWheel(ev){ev.preventDefault();const [x,y]=fdPunkt(ev);fdZoom(ev.deltaY>0?1.15:1/1.15,x,y)}
function fdDown(ev){const E=fdE();if(!E)return;const sv=$('fdSvg');sv.setPointerCapture(ev.pointerId);E.ptr.set(ev.pointerId,[ev.clientX,ev.clientY]);
 if(E.ptr.size===2){E.drag=null;E.prev=null;E.pinch={d:fdPd(E),vb:E.vb.slice(),m:fdPm(E)};fdNeuZeichnen();return}
 const hand=E.tool==='hand'||ev.button===1||ev.button===2;const [c,r]=fdHex(ev),B=lvB(E.bid),F=fdF(B);
 if(hand){E.drag={pan:true,x:ev.clientX,y:ev.clientY,vb:E.vb.slice()};return}
 if(!fdIn(F,c,r))return;E.drag={c,r,start:[c,r],done:new Set()};
 if(E.tool==='fl'||E.tool==='zone'||E.tool==='radier'){E.undo.push(JSON.stringify(F));E.redo=[];fdMalen(B,c,r)}
 else if(E.tool==='li'||E.tool==='vorl'||(E.tool==='ob'&&fdVorlTyp(E.ter)))fdVorschau(B,c,r);
 fdInfoZeigen(F,c,r)}
function fdPd(E){const P=[...E.ptr.values()];return Math.hypot(P[0][0]-P[1][0],P[0][1]-P[1][1])}
function fdPm(E){const P=[...E.ptr.values()];return [(P[0][0]+P[1][0])/2,(P[0][1]+P[1][1])/2]}
function fdMove(ev){const E=fdE();if(!E)return;if(E.ptr.has(ev.pointerId))E.ptr.set(ev.pointerId,[ev.clientX,ev.clientY]);const B=lvB(E.bid),F=fdF(B);
 if(E.pinch&&E.ptr.size===2){const d=fdPd(E),m=fdPm(E),sv=$('fdSvg'),rc=sv.getBoundingClientRect(),[x,y,w,h]=E.pinch.vb,k=E.pinch.d/Math.max(1,d),nw=w*k,nh=h*k;
  const sx=w/rc.width;E.vb=[x+(E.pinch.m[0]-rc.left)*sx-(m[0]-rc.left)*nw/rc.width,y+(E.pinch.m[1]-rc.top)*sx-(m[1]-rc.top)*nh/rc.height,nw,nh];fdNeuZeichnen();return}
 const [c,r]=fdHex(ev);if(!E.drag){if(fdIn(F,c,r))fdInfoZeigen(F,c,r);return}
 if(E.drag.pan){const sv=$('fdSvg'),rc=sv.getBoundingClientRect(),k=E.vb[2]/rc.width;E.vb=[E.drag.vb[0]-(ev.clientX-E.drag.x)*k,E.drag.vb[1]-(ev.clientY-E.drag.y)*k,E.vb[2],E.vb[3]];fdNeuZeichnen();return}
 if(!fdIn(F,c,r))return;if(c===E.drag.c&&r===E.drag.r)return;const a=[E.drag.c,E.drag.r];E.drag.c=c;E.drag.r=r;
 if(E.tool==='fl'||E.tool==='zone'||E.tool==='radier'){for(const p of fdLinie(a,[c,r]))fdMalen(B,p[0],p[1])}
 else if(E.tool==='li'||E.tool==='vorl'||(E.tool==='ob'&&fdVorlTyp(E.ter)))fdVorschau(B,c,r);fdInfoZeigen(F,c,r)}
function fdUp(ev){const E=fdE();if(!E)return;E.ptr.delete(ev.pointerId);if(E.pinch){if(E.ptr.size<2)E.pinch=null;return}const D=E.drag;E.drag=null;if(!D||D.pan)return;const B=lvB(E.bid),F=fdF(B);
 const s=D.start,e=[D.c,D.r];
 if(E.tool==='fl'||E.tool==='zone'||E.tool==='radier'){v7Dirty++;lvPubPlan();fdNeuZeichnen();return}
 if(E.tool==='li'){E.prev=null;const P=fdLinie(s,e),min=((lvR().vorl||{}).liMin||{})[E.ter]||2;if(P.length<min){status('Linie mindestens '+min+' Felder lang ziehen.',true);fdNeuZeichnen();return}
  fdAendern(B,F=>{const alt=F.li.find(l=>l.t===E.ter&&!l.zu&&(fdKey(...l.p[l.p.length-1])===fdKey(...s)));if(alt)alt.p.push(...P.slice(1));else F.li.push({t:E.ter,p:P,st:fdT()[E.ter]&&fdT()[E.ter].stil?E.stil:undefined})});return}
 if(E.tool==='vorl'||(E.tool==='ob'&&fdVorlTyp(E.ter))){E.prev=null;fdVorlage(B,s,Math.max(fdVorlMin(),fdDist(s,e)));return}
 if(E.tool==='ob'){fdAendern(B,F=>{const t=fdT()[E.ter];F.ob[fdKey(...e)]={t:E.ter,st:t&&t.stil?E.stil:undefined,tor:(E.ter==='tor'||E.ter==='torhaus')?E.v.halter:undefined}});E.sel=e;fdSeite();return}
 if(E.tool==='wahl'){E.sel=e;fdNeuZeichnen();fdSeite()}}
function fdMalen(B,c,r){const E=fdE(),F=fdF(B),k=fdKey(c,r);if(E.drag&&E.drag.done.has(k))return;if(E.drag)E.drag.done.add(k);
 if(E.tool==='fl')F.fl[k]=E.ter;else if(E.tool==='zone')F.zo[k]=E.side;
 else if(E.tool==='radier'){if(F.ob[k])delete F.ob[k];else if(F.zo[k]!=null&&E.radZone)delete F.zo[k];else if(F.li.some(l=>l.p.some(p=>fdKey(p[0],p[1])===k))){for(const l of F.li)l.p=l.p.filter(p=>fdKey(p[0],p[1])!==k);F.li=F.li.filter(l=>l.p.length>=2)}else if(F.fl[k])delete F.fl[k];else delete F.zo[k]}
 fdNeuZeichnen()}
function fdVorlTyp(k){return ((((lvR()||{}).vorl||{}).ob)||[]).includes(k)}
function fdVorlMin(){const E=fdE(),k=E.tool==='vorl'?E.v.typ:E.ter;return ((lvR().vorl||{}).min||{})[k]||1}
function fdVorschau(B,c,r){const E=fdE(),s=E.drag.start;if(E.tool==='li')E.prev=fdLinie(s,[c,r]);else{const R=Math.max(fdVorlMin(),fdDist(s,[c,r]));let P=[];for(let i=0;i<=R;i++)P=P.concat(fdRing(s[0],s[1],i));E.prev=P}fdNeuZeichnen()}
/* ---------------- Vorlagen: Festung, Großfestung, Zwinger und Vorwerk, Lager, Wagenburg */
function fdNaechst(H,c0,ang){const [x0,y0]=fdC(...c0);let best=null,bd=1e9;for(const h of H){const [x,y]=fdC(h[0],h[1]),a=Math.atan2(y-y0,x-x0)*180/Math.PI,d=Math.abs(((a-ang)%360+540)%360-180);if(d<bd){bd=d;best=h}}return best}
function fdVorlage(B,z,R){const E=fdE(),O=E.v,typ=E.tool==='vorl'?O.typ:E.ter,st=E.stil,F0=fdF(B);const K=(c,r)=>fdKey(c,r);
 const winkel=[[O.richt],[O.richt,O.richt+180],[O.richt,O.richt+120,O.richt+240],[O.richt,O.richt+90,O.richt+180,O.richt+270]][Math.max(0,Math.min(3,(+O.tore||1)-1))];
 const lager=typ==='lager-zelte'||typ==='wagenburg';const gross=typ==='grossfestung';const R0=gross?Math.max(2,R):Math.max(1,R);
 const ringe=gross?[R0-1,R0]:[R0];if(!lager&&(O.zwinger||typ==='zwinger-und-vorwerk'))ringe.push(R0+2);const aussen=ringe[ringe.length-1],graben=!lager&&O.graben?aussen+1:0,tunR=aussen+(graben?3:2);
 const alle=[].concat(...ringe.map(rr=>fdRing(z[0],z[1],rr)),graben?fdRing(z[0],z[1],graben):[]);if(!alle.every(h=>fdIn(F0,h[0],h[1]))){status('Die Anlage passt so nicht auf das Schlachtfeld – näher zur Mitte setzen oder kleiner ziehen.',true);fdNeuZeichnen();return}
 fdAendern(B,F=>{const put=(h,o)=>{if(h&&fdIn(F,h[0],h[1]))F.ob[K(h[0],h[1])]=o};
  if(lager){const H=fdRing(z[0],z[1],R0),tor=fdNaechst(H,z,winkel[0]);if(typ==='lager-zelte'){F.li.push({t:'palisade',p:H,zu:1,st});put(tor,{t:'tor',st,tor:O.halter})}else for(const h of H)if(h!==tor)put(h,{t:'wagenburg'});
   for(let rr=1;rr<R0;rr++)fdRing(z[0],z[1],rr).forEach((h,i)=>{if(i%2===0)put(h,{t:'lager-zelte',st})});put(z,{t:'lagerfeuer'});return}
  ringe.forEach((rr,j)=>{const H=fdRing(z[0],z[1],rr),zw=(O.zwinger||typ==='zwinger-und-vorwerk')&&j===ringe.length-1;F.li.push({t:'stadtmauer',p:H,zu:1,st});
   H.forEach((h,i)=>{const ecke=i%rr===0;if(ecke&&O.bastion&&!zw)put(h,{t:'sternbastion'});else if((ecke||(O.turm&&i%O.turm===0))&&O.turm)put(h,{t:O.gturm&&i%2?'geschuetzturm':'wehrturm',st})});
   for(const w of winkel){const g=fdNaechst(H,z,w);put(g,{t:zw?'zwinger-und-vorwerk':'torhaus',st,tor:O.halter})}});
  if(graben){const H=fdRing(z[0],z[1],graben);F.li.push({t:O.wasser?'wassergraben':'graben',p:H,zu:1});for(const w of winkel)put(fdNaechst(H,z,w),{t:'bruecke'})}
  if(O.kern&&typ!=='zwinger-und-vorwerk')put(z,{t:gross?'grossfestung':'festung',st});
  if(R0>=2){const I=fdRing(z[0],z[1],1);if(O.kaserne)put(I[1],{t:'kaserne',st});if(O.arsenal)put(I[4],{t:'arsenal',st})}
  if(O.tunnel){F.tun=(F.tun||0)+1;const ein=R0>=2?fdRing(z[0],z[1],1)[3]:(O.kern?null:z),aus=fdNaechst(fdRing(z[0],z[1],tunR).filter(h=>fdIn(F,h[0],h[1])&&!F.ob[K(h[0],h[1])]),z,winkel[0]+180);
   if(ein&&aus){put(ein,{t:'fluchttunnel',tun:F.tun});put(aus,{t:'fluchttunnel',tun:F.tun,sl:1})}}});
 status((lvR().ter.find(t=>t.k===typ)||{n:typ}).n+' gesetzt ('+(1+3*R0*(R0+1))+' Felder Kernbereich) – alle Stücke einzeln änderbar.')}
/* ---------------- Seitenleiste: Palette, Optionen, Eigenschaften */
function fdInfoZeigen(F,c,r){const el=$('fdInfo');if(!el)return;const i=fdInfo(F,c,r);el.textContent='Feld '+(c+1)+'/'+(r+1)+(i.n.length?' · '+i.n.join(', '):'')+' · Bewegung '+(i.bew==='schwer'?'doppelt':i.bew)+' · Deckung '+i.deck+' · Sicht '+(i.sicht==='erhöht'?'+2':i.sicht)+(i.gw?' · Gebäudewert '+i.gw:'')}
function fdSeite(){const E=fdE(),el=$('fdSide');if(!E||!el)return;const B=lvB(E.bid),F=fdF(B),R=lvR(),T=fdT();let h='';
 const stilSel=(d,cur)=>'<select data-fd="'+d+'">'+R.stile.map(s=>'<option value="'+s.k+'"'+(s.k===cur?' selected':'')+'>'+esc(s.n)+'</option>').join('')+'</select>';
 const seiteSel=(d,cur,leer)=>'<select data-fd="'+d+'">'+(leer?'<option value="-1">–</option>':'')+B.seiten.map((s,i)=>'<option value="'+i+'"'+(i===+cur?' selected':'')+'>'+esc(s.n)+'</option>').join('')+'</select>';
 h+='<div class="fd-h">Baustil des Schlachtfelds</div>'+stilSel('fstil',F.stil)+'<div class="fd-h">Stil für neue Bauten</div>'+stilSel('stil',E.stil);
 if(['fl','li','ob'].includes(E.tool)){const L=R.ter.filter(t=>t.art===E.tool||(E.tool==='ob'&&false));const gr=[...new Set(L.map(t=>t.gr))];
  h+='<div class="fd-h">'+({fl:'Fläche',li:'Linie',ob:'Objekt'})[E.tool]+'</div>'+gr.map(g=>'<div class="fd-g">'+esc(g)+'</div><div class="fd-pal">'+L.filter(t=>t.gr===g).map(t=>{const svg=t.stil&&R.bau[E.stil]&&R.bau[E.stil][t.k]||t.svg;
   return '<button class="'+(t.k===E.ter?'on':'')+'" data-fdk="'+t.k+'" title="'+esc(t.n+' · Bewegung '+t.bew+' · Deckung '+t.deck+' · Sicht '+t.sicht+(t.gw?' · Gebäudewert '+t.gw:''))+'"><svg viewBox="0 0 40 40">'+svg+'</svg><span>'+esc(t.n)+'</span></button>'}).join('')+'</div>').join('');
  if(E.tool==='ob'&&(E.ter==='tor'||E.ter==='torhaus'))h+='<div class="fd-h">Tor gehalten von</div>'+seiteSel('halter',E.v.halter);
  if(E.tool==='ob'&&fdVorlTyp(E.ter))h+='<p class="fd-n">Vorlage: gedrückt halten und ziehen, um sie zu vergrößern (mindestens '+(1+3*fdVorlMin()*(fdVorlMin()+1))+' Felder).</p>'}
 if(E.tool==='vorl'){const V=E.v,M=R.vorl,chk=(k,n)=>'<label class="fd-c"><input type="checkbox" data-fdv="'+k+'"'+(V[k]?' checked':'')+'> '+n+'</label>';
  h+='<div class="fd-h">Vorlage</div><select data-fdv="typ">'+[['festung','Festung (ab 7 Felder)'],['grossfestung','Großfestung (ab 19 Felder)'],['zwinger-und-vorwerk','Zwinger und Vorwerk (ab 7)'],['lager-zelte','Lager mit Palisade (ab 7)'],['wagenburg','Wagenburg (ab 7)']].map(([k,n])=>'<option value="'+k+'"'+(k===V.typ?' selected':'')+'>'+n+'</option>').join('')+'</select>'
   +'<p class="fd-n">Mitte antippen, gedrückt halten und ziehen: größerer Ring.</p>'
   +(V.typ==='lager-zelte'||V.typ==='wagenburg'?'':'<label class="fd-c">Türme alle <input type="number" min="0" max="'+M.turm[1]+'" data-fdv="turm" value="'+V.turm+'" style="width:52px"> Felder (0 = keine)</label>'+chk('gturm','Geschütztürme im Wechsel')+chk('bastion','Sternbastionen an den Ecken')+chk('zwinger','Zwinger (äußerer Ring)')+chk('graben','Graben außen')+chk('wasser','Graben mit Wasser')+chk('kern','Kernwerk in der Mitte')+chk('kaserne','Kaserne')+chk('arsenal','Arsenal')+chk('tunnel','Fluchttunnel (Ausgang nur SL)'))
   +'<label class="fd-c">Tore <input type="number" min="'+M.tore[0]+'" max="'+M.tore[1]+'" data-fdv="tore" value="'+V.tore+'" style="width:52px"></label>'
   +'<label class="fd-c">Haupttor nach <select data-fdv="richt">'+[[90,'Süden'],[270,'Norden'],[0,'Osten'],[180,'Westen']].map(([v,n])=>'<option value="'+v+'"'+(+V.richt===v?' selected':'')+'>'+n+'</option>').join('')+'</select></label>'
   +'<div class="fd-h">Gehalten von</div>'+seiteSel('halter',V.halter).replace('data-fd="halter"','data-fdv="halter"')}
 if(E.tool==='zone')h+='<div class="fd-h">Startzone für</div>'+seiteSel('side',E.side)+'<p class="fd-n">Felder anmalen; mehrere Zonen je Seite möglich. Radierer entfernt.</p>';
 if(E.tool==='radier')h+='<p class="fd-n">Entfernt zuerst das Objekt, dann Linien, dann die Fläche, zuletzt die Startzone des Feldes.</p>';
 if(E.sel){const k=fdKey(...E.sel),o=F.ob[k],i=fdInfo(F,...E.sel),lis=F.li.map((l,j)=>[l,j]).filter(([l])=>l.p.some(p=>fdKey(p[0],p[1])===k));
  h+='<div class="fd-h">Feld '+(E.sel[0]+1)+'/'+(E.sel[1]+1)+'</div><p class="fd-n">Bewegung '+(i.bew==='schwer'?'doppelt':i.bew)+' · Deckung '+i.deck+' · Sicht '+(i.sicht==='erhöht'?'+2':i.sicht)+'</p>';
  if(F.fl[k])h+='<div class="fd-row">Fläche: '+esc((T[F.fl[k]]||{}).n||F.fl[k])+' <button data-fd="weg-fl">Entfernen</button></div>';
  for(const [l,j] of lis){const t=T[l.t]||{};h+='<div class="fd-row">Linie: '+esc(t.n||l.t)+(t.stil?' '+stilSel('lstil-'+j,l.st||F.stil):'')+' <label class="fd-c"><input type="checkbox" data-fd="lsl-'+j+'"'+(l.sl?' checked':'')+'> nur SL</label> <button data-fd="weg-li-'+j+'">Linie löschen</button></div>'}
  if(o){const t=T[o.t]||{};h+='<div class="fd-row"><b>'+esc(t.n||o.t)+'</b></div>'+(t.stil?'<div class="fd-row">Stil '+stilSel('ostil',o.st||F.stil)+'</div>':'')
   +(t.gw?'<div class="fd-row">Gebäudewert <input type="number" min="1" max="30" data-fd="ogw" value="'+(o.gw??t.gw)+'" style="width:56px"></div>':'')
   +((o.t==='tor'||o.t==='torhaus'||o.t==='zwinger-und-vorwerk')?'<div class="fd-row">Gehalten von '+seiteSel('otor',o.tor??-1,true)+'</div>':'')
   +(o.t==='fluchttunnel'?'<div class="fd-row">Verbindung Nr. <input type="number" min="1" max="99" data-fd="otun" value="'+(o.tun||1)+'" style="width:56px"> (gleiche Nummer = verbunden)</div>':'')
   +'<div class="fd-row"><label class="fd-c"><input type="checkbox" data-fd="osl"'+(o.sl?' checked':'')+'> nur SL sichtbar</label> <button data-fd="weg-ob">Objekt entfernen</button></div>'}}
 h+='<div class="fd-h">Hintergrundbild</div>'+(F.bg?'<div class="fd-row">x <input type="number" step="10" data-fd="bgx" value="'+(F.bg.x||0)+'" style="width:64px"> y <input type="number" step="10" data-fd="bgy" value="'+(F.bg.y||0)+'" style="width:64px"> Größe <input type="number" step="0.05" min="0.2" max="5" data-fd="bgs" value="'+(F.bg.s||1)+'" style="width:64px"> Deckkraft <input type="number" step="0.1" min="0.1" max="1" data-fd="bgo" value="'+(F.bg.o??0.9)+'" style="width:56px"></div><div class="fd-row"><button data-fd="bgweg">Bild entfernen</button></div>':'')
  +'<div class="fd-row"><input type="file" accept="image/*" data-fd="bgdatei"></div><p class="fd-n">Wird privat im Tisch-Repo abgelegt (WebP, höchstens 4 MB).</p>';
 h+='<div class="fd-h">Spieler</div><label class="fd-c"><input type="checkbox" data-fd="frei"'+(F.frei?' checked':'')+'> Schlachtfeld für Spieler zeigen (ohne Truppen)</label>';
 el.innerHTML=h}
function fdAktion(d,el){const E=fdE();if(!E)return;const B=lvB(E.bid);if(!B)return;const F=fdF(B),k=E.sel?fdKey(...E.sel):null,a=d.fd;
 if(a==='zu')return fdZu();if(a==='undo')return fdUndo(B,false);if(a==='redo')return fdUndo(B,true);
 if(a==='zoomp'||a==='zoomm'){const [x,y,w,h]=E.vb;return fdZoom(a==='zoomp'?1/1.3:1.3,x+w/2,y+h/2)}if(a==='fit'){const [BW,BH]=fdBW(F);E.vb=[0,0,BW,BH];return fdNeuZeichnen()}
 if(a==='stil'){E.stil=el.value;return fdSeite()}if(a==='side'){E.side=+el.value;return}if(a==='halter'){E.v.halter=+el.value;return}
 if(a==='fstil')return fdAendern(B,F=>{F.stil=el.value});if(a==='frei')return fdAendern(B,F=>{F.frei=el.checked?1:0},true);
 if(a==='bgdatei'){const f=el.files&&el.files[0];if(f)fdBildHoch(B,f);return}if(a==='bgweg')return fdAendern(B,F=>{F.bg=null},false);
 if(/^bg[xyso]$/.test(a))return fdAendern(B,F=>{if(F.bg)F.bg[a[2]]=+el.value},true);
 if(!k)return;const o=F.ob[k];
 if(a==='weg-fl')return fdAendern(B,F=>{delete F.fl[k]}),fdSeite();if(a==='weg-ob')return fdAendern(B,F=>{delete F.ob[k]}),fdSeite();
 if(a.startsWith('weg-li-')){const j=+a.slice(7);return fdAendern(B,F=>{F.li.splice(j,1)}),fdSeite()}
 if(a.startsWith('lstil-')){const j=+a.slice(6);return fdAendern(B,F=>{F.li[j].st=el.value})}if(a.startsWith('lsl-')){const j=+a.slice(4);return fdAendern(B,F=>{F.li[j].sl=el.checked?1:0})}
 if(!o)return;if(a==='ostil')return fdAendern(B,F=>{F.ob[k].st=el.value});if(a==='ogw')return fdAendern(B,F=>{F.ob[k].gw=Math.max(1,Math.min(30,Math.round(+el.value||1)))});
 if(a==='otor')return fdAendern(B,F=>{F.ob[k].tor=+el.value});if(a==='otun')return fdAendern(B,F=>{F.ob[k].tun=Math.max(1,Math.round(+el.value||1))});if(a==='osl')return fdAendern(B,F=>{F.ob[k].sl=el.checked?1:0})}
document.addEventListener('click',e=>{const ov=$('fdEd');if(!ov||!ov.contains(e.target))return;const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.fdt){const E=fdE();E.tool=d.fdt;E.prev=null;const R=lvR();if(['fl','li','ob'].includes(E.tool)){const t=fdT()[E.ter];if(!t||t.art!==E.tool)E.ter=(R.ter.find(x=>x.art===E.tool)||{}).k}fdNeuZeichnen();fdSeite();return}
 if(d.fdk){fdE().ter=d.fdk;fdSeite();return}if(d.fd)fdAktion(d,b)});
document.addEventListener('change',e=>{const ov=$('fdEd');if(!ov||!ov.contains(e.target))return;const t=e.target,d=t.dataset;
 if(d.fdv){const V=fdE().v;V[d.fdv]=t.type==='checkbox'?(t.checked?1:0):(d.fdv==='typ'?t.value:+t.value);if(d.fdv==='typ')fdSeite();return}if(d.fd)fdAktion(d,t)});
document.addEventListener('keydown',e=>{const E=fdE();if(!E||['INPUT','SELECT','TEXTAREA'].includes((document.activeElement||{}).tagName))return;const B=lvB(E.bid);
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();fdUndo(B,e.shiftKey)}else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='y'){e.preventDefault();fdUndo(B,true)}else if(e.key==='Escape')fdZu()});
/* ---------------- Einbindung in Vorbereitung (SL) und Spielersicht */
function fdKurz(F){return F?(Object.keys(F.fl).length+' Flächenfelder · '+F.li.length+' Linien · '+Object.keys(F.ob).length+' Objekte · '+Object.keys(F.zo).length+' Startzonen-Felder'):'noch leer'}
{const _f=lvSlForm;lvSlForm=function(B){let h=_f.apply(this,arguments);if(!B)return h;const F=B.feld,R=lvR(),st=F?F.stil:(R.stilScherbe||{})[B.shard];
 const blk='<div class="v7sub">Schlachtfeld · '+B.gr[0]+' × '+B.gr[1]+' Felder · Baustil '+esc(((R.stile||[]).find(s=>s.k===st)||{}).n||'')+'</div><div class="sb-row"><span class="sum-note">'+fdKurz(F)+(F&&F.frei?' · für Spieler sichtbar':' · für Spieler noch nicht sichtbar')+'</span> <button data-lvf="ed" data-id="'+B.id+'">Editor öffnen</button>'
  +(F?' <button class="minor" data-lvf="frei" data-id="'+B.id+'">'+(F.frei?'Für Spieler verbergen':'Für Spieler zeigen')+'</button>':'')+'</div>'+(F?'<div class="fd-mini">'+fdMini(F,{sl:true,sides:B.seiten})+'</div>':'');
 h=h.replace('Schlachtfeld-Editor (Terrain, Startzonen) folgt mit Etappe 2, Aufstellung mit Etappe 3.','Aufstellung folgt mit Etappe 3.');const k=h.indexOf('<div class="sb-row lv-fuss">');return k>0?h.slice(0,k)+blk+h.slice(k):h+blk}}
function fdMini(F,opt){const [BW,BH]=fdBW(F);return '<svg viewBox="0 0 '+BW.toFixed(0)+' '+BH.toFixed(0)+'" xmlns="http://www.w3.org/2000/svg">'+fdSvg(F,opt)+'</svg>'}
function fdPub(F){if(!F||!F.frei)return null;const ob={};for(const [k,o] of Object.entries(F.ob||{}))if(!o.sl)ob[k]=Object.assign({},o,{gw:undefined});
 return {gr:F.gr,fl:F.fl,li:(F.li||[]).filter(l=>!l.sl),ob,zo:F.zo,stil:F.stil,bg:F.bg?{p:F.bg.p,x:F.bg.x,y:F.bg.y,s:F.bg.s,o:F.bg.o}:null}}
{const _p=lvPubB;lvPubB=function(B){const o=_p.apply(this,arguments);const f=fdPub(B.feld);if(f)o.feld=f;return o}}
{const _k=lvSpKarte;lvSpKarte=function(P){let h=_k.apply(this,arguments);if(!P.feld)return h;const blk='<div class="v7sub">Schlachtfeld (ohne Truppen)</div><div class="fd-mini">'+fdMini(Object.assign({frei:1,tun:0},P.feld),{sl:false,sides:P.seiten})+'</div><div class="sb-row"><button class="minor" data-lvf="sicht" data-id="'+P.id+'">Vollbild</button></div>';
 return h.replace(/<\/div>$/,blk+'</div>')}}
function fdSicht(bid){/* Vollbild für Spieler: nur ansehen */const P=lvB(bid);if(!P||!P.feld)return;let el=$('fdEd');if(el)el.remove();const F=Object.assign({frei:1},P.feld),[BW,BH]=fdBW(F);
 V1120.E={bid,nur:true,tool:'hand',vb:[0,0,BW,BH],ptr:new Map(),undo:[],redo:[],v:{}};el=document.createElement('div');el.id='fdEd';el.className='fd-ov';
 el.innerHTML='<div class="fd-top"><b>Schlachtfeld · '+esc(P.name)+'</b><span class="fd-sp"></span><button data-fd="zoomp">+</button><button data-fd="zoomm">−</button><button data-fd="fit">Ganz</button><button data-fd="zu">Schließen</button></div><div class="fd-main"><div class="fd-board"><svg id="fdSvg" xmlns="http://www.w3.org/2000/svg"></svg><div class="fd-info" id="fdInfo"></div></div></div>';
 document.body.appendChild(el);const sv=$('fdSvg');sv.addEventListener('pointerdown',fdDown);sv.addEventListener('pointermove',fdMove);sv.addEventListener('pointerup',fdUp);sv.addEventListener('pointercancel',fdUp);sv.addEventListener('wheel',fdWheel,{passive:false});fdNeuZeichnen()}
{const _n=fdNeuZeichnen;fdNeuZeichnen=function(){const E=fdE();if(E&&E.nur){cancelAnimationFrame(V1120.raf);V1120.raf=requestAnimationFrame(()=>{const P=lvB(E.bid),sv=$('fdSvg');if(!P||!sv||!P.feld)return;sv.setAttribute('viewBox',E.vb.map(v=>v.toFixed(1)).join(' '));sv.innerHTML=fdSvg(Object.assign({frei:1},P.feld),{sl:false,sides:P.seiten})});return}return _n.apply(this,arguments)}}
{const _f=fdF;fdF=function(B){if(fdE()&&fdE().nur)return Object.assign({frei:1},B.feld);return _f.apply(this,arguments)}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-lvf]');if(!b)return;e.preventDefault();const d=b.dataset;
 if(d.lvf==='ed')return fdOffen(d.id);if(d.lvf==='sicht')return fdSicht(d.id);
 if(d.lvf==='frei'){const B=lvB(d.id);if(!B||!B.feld)return;B.feld.frei=B.feld.frei?0:1;v7Dirty++;lvPubPlan();sbRender();status(B.feld.frei?'Schlachtfeld für Spieler sichtbar.':'Schlachtfeld für Spieler verborgen.')}});
{const css=document.createElement('style');css.textContent='.fd-ov{position:fixed;inset:0;z-index:4000;background:#10181d;display:flex;flex-direction:column;color:#efe6cf;font-family:Inter,sans-serif}'
 +'.fd-top{display:flex;gap:6px;align-items:center;padding:6px 10px;background:#1b272d;border-bottom:2px solid #d6a72c;flex-wrap:wrap}.fd-top b{font-size:15px}.fd-sp{flex:1}.fd-ov button{background:#2a3a42;color:#f1e6c8;border:1px solid #445860;border-radius:6px;padding:5px 9px;font-size:13px;cursor:pointer}'
 +'.fd-main{flex:1;display:flex;min-height:0}.fd-tools{display:flex;flex-direction:column;gap:5px;padding:8px 6px;background:#1b272d;overflow:auto}.fd-tools button{display:flex;flex-direction:column;align-items:center;width:62px;font-size:17px;padding:4px 2px}.fd-tools small{font-size:9.5px}.fd-tools button.on,.fd-pal button.on{background:#d6a72c;color:#1a1208;border-color:#d6a72c}'
 +'.fd-board{flex:1;position:relative;min-width:0;background:#d9c99f}.fd-board svg{width:100%;height:100%;display:block;touch-action:none;user-select:none}.fd-info{position:absolute;left:8px;bottom:8px;right:8px;background:rgba(27,39,45,.88);border-radius:6px;padding:4px 8px;font-size:12px;pointer-events:none}'
 +'.fd-side{width:320px;overflow:auto;background:#f1e6c8;color:#2b1e16;padding:8px 10px;font-size:12.5px}.fd-side select,.fd-side input{background:#fffdf6;color:#2b2418;border:1px solid #b9a77f;border-radius:4px;padding:2px 5px;font-size:12.5px;max-width:100%}.fd-side button{background:#3a2a1a;color:#f6e7c4;border:1px solid #6b5a3c;padding:3px 8px;font-size:12px}'
 +'.fd-h{font-weight:700;margin:10px 0 4px;color:#4b3820}.fd-g{font-size:11px;color:#6b5434;margin:6px 0 2px}.fd-pal{display:grid;grid-template-columns:repeat(4,1fr);gap:4px}.fd-pal button{background:#fbf4df!important;color:#2b1e16!important;border:1px solid #c5b081!important;display:flex;flex-direction:column;align-items:center;padding:2px!important;font-size:9.5px!important;line-height:1.1}.fd-pal button.on{outline:3px solid #d6a72c}.fd-pal svg{width:34px;height:34px;background:#efe3c0;border-radius:4px}'
 +'.fd-c{display:block;margin:3px 0}.fd-n{font-size:11.5px;color:#5b4a33;margin:4px 0}.fd-row{margin:4px 0;display:flex;gap:6px;align-items:center;flex-wrap:wrap}.fd-mini{border:1px solid #b9a77f;border-radius:6px;overflow:hidden;margin:6px 0}.fd-mini svg{width:100%;height:auto;display:block}'
 +'@media (max-width:820px){.fd-main{flex-direction:column}.fd-tools{flex-direction:row;overflow-x:auto}.fd-tools button{width:auto;min-width:54px}.fd-side{width:auto;max-height:38vh}}';document.head.appendChild(css)}
