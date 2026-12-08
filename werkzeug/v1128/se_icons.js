/* V11.28 · Schiffsicons in Draufsicht (Tintenstil). seSchiffSvg(p, len, opt) liefert SVG-Elemente in lokalen Koordinaten:
   Bug zeigt nach +x, Ursprung = Heck-Mitte, Länge len*F (F = Feldgröße), Breite nach p.wr. opt: {F, farbe, sel, ghost}. */
function seSchiffSvg(p,len,opt){opt=opt||{};const F=opt.F||40,L=len*F-F*0.16,B=Math.min(F*0.86,F*(len===1?0.5:len===2?0.58:0.66)*(p.wr/0.42)),h=B/2,ink='#2b1e16',rim=opt.farbe||'#2b1e16',sail='#fbf6e8',hull='#e9dcb8';
 const n=v=>(+v).toFixed(1);let x0=F*0.08;let d,deck;const X=v=>x0+v;
 switch(p.h){
  case 'breit':d='M'+n(X(0))+' '+n(-h*.88)+' Q'+n(X(0))+' '+n(-h)+' '+n(X(L*.08))+' '+n(-h)+' L'+n(X(L*.74))+' '+n(-h)+' C'+n(X(L*.94))+' '+n(-h)+' '+n(X(L))+' '+n(-h*.45)+' '+n(X(L))+' 0 C'+n(X(L))+' '+n(h*.45)+' '+n(X(L*.94))+' '+n(h)+' '+n(X(L*.74))+' '+n(h)+' L'+n(X(L*.08))+' '+n(h)+' Q'+n(X(0))+' '+n(h)+' '+n(X(0))+' '+n(h*.88)+' Z';break;
  case 'schlank':d='M'+n(X(L*.02))+' '+n(-h*.7)+' Q'+n(X(0))+' 0 '+n(X(L*.02))+' '+n(h*.7)+' L'+n(X(L*.45))+' '+n(h)+' C'+n(X(L*.8))+' '+n(h)+' '+n(X(L*.95))+' '+n(h*.3)+' '+n(X(L))+' 0 C'+n(X(L*.95))+' '+n(-h*.3)+' '+n(X(L*.8))+' '+n(-h)+' '+n(X(L*.45))+' '+n(-h)+' Z';break;
  case 'galeere':case 'drache':d='M'+n(X(L*.03))+' '+n(-h*.6)+' Q'+n(X(0))+' 0 '+n(X(L*.03))+' '+n(h*.6)+' L'+n(X(L*.12))+' '+n(h)+' L'+n(X(L*.8))+' '+n(h)+' C'+n(X(L*.92))+' '+n(h*.9)+' '+n(X(L*.97))+' '+n(h*.35)+' '+n(X(L))+' 0 C'+n(X(L*.97))+' '+n(-h*.35)+' '+n(X(L*.92))+' '+n(-h*.9)+' '+n(X(L*.8))+' '+n(-h)+' L'+n(X(L*.12))+' '+n(-h)+' Z';break;
  case 'dschunke':d='M'+n(X(0))+' '+n(-h*.9)+' L'+n(X(L*.78))+' '+n(-h)+' Q'+n(X(L))+' '+n(-h*.75)+' '+n(X(L))+' '+n(-h*.18)+' L'+n(X(L))+' '+n(h*.18)+' Q'+n(X(L))+' '+n(h*.75)+' '+n(X(L*.78))+' '+n(h)+' L'+n(X(0))+' '+n(h*.9)+' Z';break;
  case 'festung':d='M'+n(X(0))+' '+n(-h)+' L'+n(X(L*.84))+' '+n(-h)+' L'+n(X(L))+' '+n(-h*.55)+' L'+n(X(L))+' '+n(h*.55)+' L'+n(X(L*.84))+' '+n(h)+' L'+n(X(0))+' '+n(h)+' Z';break;
  default:d='M'+n(X(L*.02))+' '+n(-h*.8)+' Q'+n(X(0))+' 0 '+n(X(L*.02))+' '+n(h*.8)+' L'+n(X(L*.6))+' '+n(h)+' C'+n(X(L*.85))+' '+n(h)+' '+n(X(L*.97))+' '+n(h*.38)+' '+n(X(L))+' 0 C'+n(X(L*.97))+' '+n(-h*.38)+' '+n(X(L*.85))+' '+n(-h)+' '+n(X(L*.6))+' '+n(-h)+' Z'}
 const f=new Set(p.f||[]);let o='',u='';
 /* unter dem Rumpf: Ruder, Flügel, Schild, Nebel */
 if(f.has('ruder')){const k=Math.max(4,Math.round(L/9));for(let i=0;i<k;i++){const x=X(L*.16+i*(L*.62)/(k-1));u+='<path d="M'+n(x)+' '+n(-h)+' L'+n(x-3)+' '+n(-h-F*.14)+' M'+n(x)+' '+n(h)+' L'+n(x-3)+' '+n(h+F*.14)+'" stroke="'+ink+'" stroke-width=".9"/>'}}
 if(f.has('fluegel'))for(const sg of [-1,1])for(const fx of [.3,.55])u+='<path d="M'+n(X(L*fx))+' '+n(sg*h*.8)+' L'+n(X(L*(fx-.12)))+' '+n(sg*(h+F*.2))+' L'+n(X(L*(fx+.08)))+' '+n(sg*h*.95)+' Z" fill="'+sail+'" stroke="'+ink+'" stroke-width=".8"/>';
 if(f.has('schild'))u+='<ellipse cx="'+n(X(L/2))+'" cy="0" rx="'+n(L*.58)+'" ry="'+n(h+F*.12)+'" fill="none" stroke="#6a8fb0" stroke-width="1.2" stroke-dasharray="3 2"/>';
 if(f.has('nebel'))for(let i=0;i<3;i++)u+='<path d="M'+n(X(L*(.1+i*.28)))+' '+n(h+3)+' q4 3 8 0 t8 0" fill="none" stroke="#8a7e95" stroke-width=".9" opacity=".8"/>';
 if(f.has('ramm'))u+='<path d="M'+n(X(L*.97))+' '+n(-h*.25)+' L'+n(X(L+F*.16))+' 0 L'+n(X(L*.97))+' '+n(h*.25)+' Z" fill="#6b5a45" stroke="'+ink+'" stroke-width=".8"/>';
 if(f.has('rampe'))u+='<rect x="'+n(X(L*.93))+'" y="'+n(-h*.35)+'" width="'+n(F*.18)+'" height="'+n(h*.7)+'" fill="#cdbb94" stroke="'+ink+'" stroke-width=".8"/>';
 /* Rumpf */
 o+='<path d="'+d+'" fill="'+hull+'" stroke="'+rim+'" stroke-width="'+(opt.sel?3:2.2)+'" stroke-linejoin="round"/>';
 for(let i=1;i<4;i++)o+='<path d="M'+n(X(L*.1))+' '+n(-h+i*B/4)+' L'+n(X(L*.82))+' '+n(-h+i*B/4)+'" stroke="'+ink+'" stroke-width=".35" opacity=".45"/>';
 /* Aufbauten */
 if(p.h==='drache')o+='<path d="M'+n(X(L))+' 0 q'+n(F*.12)+' -'+n(h*.5)+' '+n(F*.2)+' 0 q-'+n(F*.06)+' '+n(h*.35)+' -'+n(F*.2)+' 0" fill="#8a6b45" stroke="'+ink+'" stroke-width=".8"/><circle cx="'+n(X(L+F*.1))+'" cy="'+n(-h*.12)+'" r="1" fill="'+ink+'"/><path d="M'+n(X(0))+' 0 q-'+n(F*.1)+' -'+n(h*.4)+' -'+n(F*.04)+' -'+n(h*.7)+'" fill="none" stroke="'+ink+'" stroke-width="1.2"/>';
 if(f.has('ladung'))for(let i=0;i<3;i++)o+='<rect x="'+n(X(L*(.25+i*.17)))+'" y="'+n(-h*.32)+'" width="'+n(L*.1)+'" height="'+n(h*.64)+'" fill="#d8c79d" stroke="'+ink+'" stroke-width=".6"/>';
 if(f.has('fass'))for(let i=0;i<4;i++)o+='<circle cx="'+n(X(L*(.3+i*.12)))+'" cy="'+n((i%2?1:-1)*h*.35)+'" r="'+n(h*.22)+'" fill="#b79060" stroke="'+ink+'" stroke-width=".6"/>';
 if(f.has('pferch'))o+='<rect x="'+n(X(L*.24))+'" y="'+n(-h*.6)+'" width="'+n(L*.5)+'" height="'+n(h*1.2)+'" fill="none" stroke="'+ink+'" stroke-width=".7" stroke-dasharray="2 1.5"/>';
 if(f.has('haus'))o+='<rect x="'+n(X(L*.04))+'" y="'+n(-h*.62)+'" width="'+n(L*.2)+'" height="'+n(h*1.24)+'" fill="#cdbb94" stroke="'+ink+'" stroke-width=".8"/><path d="M'+n(X(L*.04))+' 0 L'+n(X(L*.24))+' 0" stroke="'+ink+'" stroke-width=".8"/>';
 if(f.has('pagode'))o+='<rect x="'+n(X(L*.03))+'" y="'+n(-h*.65)+'" width="'+n(L*.18)+'" height="'+n(h*1.3)+'" fill="#cdbb94" stroke="'+ink+'" stroke-width=".8"/><rect x="'+n(X(L*.07))+'" y="'+n(-h*.38)+'" width="'+n(L*.1)+'" height="'+n(h*.76)+'" fill="#b8a271" stroke="'+ink+'" stroke-width=".7"/>';
 if(f.has('turm'))for(const [fx,fy] of [[.04,-.55],[.04,.55],[.82,-.5],[.82,.5]])o+='<rect x="'+n(X(L*fx))+'" y="'+n(h*fy-h*.2)+'" width="'+n(h*.4)+'" height="'+n(h*.4)+'" fill="#bfae86" stroke="'+ink+'" stroke-width=".7"/>';
 if(f.has('kuppel'))o+='<circle cx="'+n(X(L*.12))+'" cy="0" r="'+n(h*.5)+'" fill="#d9cfb6" stroke="'+ink+'" stroke-width=".8"/><path d="M'+n(X(L*.12)-h*.5)+' 0 A'+n(h*.5)+' '+n(h*.2)+' 0 0 0 '+n(X(L*.12)+h*.5)+' 0" fill="none" stroke="'+ink+'" stroke-width=".5"/>';
 if(f.has('kugel'))o+='<circle cx="'+n(X(L*.14))+'" cy="0" r="'+n(h*.45)+'" fill="none" stroke="'+ink+'" stroke-width=".8"/><ellipse cx="'+n(X(L*.14))+'" cy="0" rx="'+n(h*.45)+'" ry="'+n(h*.15)+'" fill="none" stroke="'+ink+'" stroke-width=".6" transform="rotate(30 '+n(X(L*.14))+' 0)"/>';
 if(f.has('rad'))o+='<circle cx="'+n(X(L*.5))+'" cy="'+n(h*.7)+'" r="'+n(h*.25)+'" fill="#d8c79d" stroke="'+ink+'" stroke-width=".6"/><circle cx="'+n(X(L*.5))+'" cy="'+n(-h*.7)+'" r="'+n(h*.25)+'" fill="#d8c79d" stroke="'+ink+'" stroke-width=".6"/>';
 if(f.has('rauten'))for(let i=0;i<4;i++)for(const sg of [-1,1])o+='<path d="M'+n(X(L*(.22+i*.15)))+' '+n(sg*h*.86)+' l2 -2 l2 2 l-2 2 Z" fill="'+rim+'" opacity=".8"/>';
 if(f.has('stacheln'))for(let i=0;i<4;i++)for(const sg of [-1,1])o+='<path d="M'+n(X(L*(.2+i*.17)))+' '+n(sg*h)+' l2 '+n(sg*4)+' l2 '+n(-sg*4)+'" fill="'+ink+'" stroke="'+ink+'" stroke-width=".6"/>';
 /* Masten und Segel */
 const m=Math.max(1,Math.min(p.m||1,len===1?2:len===2?3:5));for(let i=0;i<m;i++){const x=X(L*(m===1?.5:.22+i*(.58/(m-1))));const sw=(i===Math.floor((m-1)/2)?1.4:1.22)*h;
  if(p.s==='latein')o+='<path d="M'+n(x-F*.12)+' '+n(-sw*.9)+' L'+n(x+F*.08)+' '+n(-sw*.15)+' Q'+n(x+F*.14)+' 0 '+n(x+F*.08)+' '+n(sw*.15)+' L'+n(x-F*.12)+' '+n(sw*.9)+' Q'+n(x-F*.02)+' 0 '+n(x-F*.12)+' '+n(-sw*.9)+' Z" fill="'+sail+'" stroke="'+ink+'" stroke-width=".7"/>';
  else if(p.s==='dschunke'){o+='<path d="M'+n(x)+' '+n(-sw)+' Q'+n(x+F*.12)+' 0 '+n(x)+' '+n(sw)+' L'+n(x-F*.06)+' '+n(sw)+' Q'+n(x+F*.06)+' 0 '+n(x-F*.06)+' '+n(-sw)+' Z" fill="'+sail+'" stroke="'+ink+'" stroke-width=".7"/>';for(let k=-2;k<=2;k++)o+='<path d="M'+n(x-F*.05)+' '+n(k*sw/3)+' L'+n(x+F*.06)+' '+n(k*sw/3)+'" stroke="'+ink+'" stroke-width=".35"/>'}
  else o+='<path d="M'+n(x-1)+' '+n(-sw)+' Q'+n(x+F*.24)+' 0 '+n(x-1)+' '+n(sw)+' L'+n(x-4)+' '+n(sw)+' Q'+n(x+F*.1)+' 0 '+n(x-4)+' '+n(-sw)+' Z" fill="'+sail+'" stroke="'+ink+'" stroke-width=".7"/><path d="M'+n(x-2)+' '+n(-sw-1)+' L'+n(x-2)+' '+n(sw+1)+'" stroke="'+ink+'" stroke-width="1"/>';
  o+='<circle cx="'+n(x-2)+'" cy="0" r="1.5" fill="'+ink+'"/>'}
 /* über den Segeln */
 if(f.has('kanone'))o+='<rect x="'+n(X(L*.6))+'" y="-2" width="'+n(L*.3)+'" height="4" rx="1.5" fill="#4a3a2a" stroke="'+ink+'" stroke-width=".6"/><circle cx="'+n(X(L*.6))+'" cy="0" r="3.4" fill="#6b5a45" stroke="'+ink+'" stroke-width=".6"/>';
 if(f.has('moerser'))o+='<circle cx="'+n(X(L*.7))+'" cy="0" r="'+n(h*.4)+'" fill="#4a3a2a" stroke="'+ink+'" stroke-width=".8"/><circle cx="'+n(X(L*.7))+'" cy="0" r="'+n(h*.18)+'" fill="#1a1208"/>';
 if(f.has('harpune'))o+='<path d="M'+n(X(L*.7))+' 0 L'+n(X(L+F*.12))+' 0 M'+n(X(L+F*.12))+' 0 l-4 -3 M'+n(X(L+F*.12))+' 0 l-4 3" stroke="'+ink+'" stroke-width="1.3" fill="none"/>';
 if(f.has('haken'))o+='<path d="M'+n(X(L*.5))+' '+n(h)+' q2 5 6 4" fill="none" stroke="'+ink+'" stroke-width="1"/>';
 if(f.has('kran'))o+='<path d="M'+n(X(L*.12))+' '+n(-h*.3)+' L'+n(X(L*.3))+' '+n(-h-F*.18)+'" stroke="'+ink+'" stroke-width="1.6"/><circle cx="'+n(X(L*.3))+'" cy="'+n(-h-F*.18)+'" r="2.2" fill="none" stroke="'+ink+'" stroke-width="1"/>';
 if(f.has('mine'))for(let i=0;i<2;i++)o+='<circle cx="'+n(X(-F*.02))+'" cy="'+n((i?1:-1)*h*.5)+'" r="2.6" fill="#3a2c20"/><path d="M'+n(X(-F*.02))+' '+n((i?1:-1)*h*.5-4)+' l0 8 M'+n(X(-F*.02)-4)+' '+n((i?1:-1)*h*.5)+' l8 0" stroke="#3a2c20" stroke-width=".7" transform="rotate(45 '+n(X(-F*.02))+' '+n((i?1:-1)*h*.5)+')"/>';
 if(f.has('blitz'))o+='<circle cx="'+n(X(L*.08))+'" cy="0" r="'+n(h*.55)+'" fill="none" stroke="#5a7fb0" stroke-width="1.4"/><path d="M'+n(X(L*.05))+' '+n(-h*.3)+' l3 3 l-2 1 l3 3" fill="none" stroke="#5a7fb0" stroke-width="1"/>';
 if(f.has('laterne'))for(const sg of [-1,1])o+='<circle cx="'+n(X(L*.02))+'" cy="'+n(sg*h*.7)+'" r="1.8" fill="#e9c46a" stroke="'+ink+'" stroke-width=".5"/>';
 if(f.has('nest'))o+='<circle cx="'+n(X(L*.5)-2)+'" cy="0" r="3.2" fill="#cdbb94" stroke="'+ink+'" stroke-width=".7"/>';
 return '<g'+(opt.ghost?' opacity=".4"':'')+'>'+u+o+'</g>'}
