
/* ================================================================ V11.13 · Weitergabe bei „Übergreifend“: Beziehungsarten ohne zweite Stufe
   Daten: online/ansehen.json → fak (Anteile je Art) und stop1 (Arten, bei denen die Kette beim Partner endet: Der Partner erhält seinen Anteil,
   dessen Partner erhalten über ihn nichts; als zweites Glied wirken diese Arten weiter). Keine Wirkung auf Atlas- oder Wirtschaftsdaten. */
function v1113Stop(D){return new Set(((D||V1108.d||{}).stop1)||[])}
v1108Plan=function(){const D=V1108.d,E=V1108.ev,dw=Math.round(+E.dw||0),P=new Map();if(!D||!dw)return P;
 if(E.m==='global'){for(const k in D.o){const o=D.o[k];const v=E.gf==='sh'?(o.sh||'Scherbenübergreifend'):E.gf==='art'?V1108_ART[o.art]:((o.m||{})[E.gf]||'');if(String(v)===String(E.gv))P.set(k,{d:dw,w:'Merkmal'})}return P}
 if(!D.o[E.ziel])return P;P.set(E.ziel,{d:dw,w:'Ziel'});if(E.m!=='bez')return P;
 const A=v1108Adj(),F=v1108Fak(),k2=v1108K2(),tn=D.tn||{},ST=v1113Stop(D),d1=new Map();
 for(const [b,r] of (A.get(E.ziel)||new Map())){const f=+F[r.t]||0,x=dw*f;if(Math.round(x))d1.set(b,{d:x,w:tn[r.t]||r.t,s:Math.sign(f),t:r.t})}
 const d2=new Map();for(const [b,x] of d1){if(ST.has(x.t))continue;for(const [c,r] of (A.get(b)||new Map())){if(c===E.ziel||d1.has(c))continue;let y=dw*x.s*(+F[r.t]||0)*k2;if(Math.abs(y)>Math.abs(x.d))y=Math.sign(y)*Math.abs(x.d);const o=d2.get(c);
  if(Math.round(y)&&(!o||Math.abs(y)>Math.abs(o.d)))d2.set(c,{d:y,w:(tn[r.t]||r.t)+' von '+D.o[b].n})}}
 for(const [k,x] of d1)P.set(k,{d:Math.round(x.d),w:x.w});for(const [k,x] of d2)P.set(k,{d:Math.round(x.d),w:x.w+' (2. Stufe)'});return P};
v1110Wirk=function(key){const D=V1108.d,A=v1108Adj(),F=D.fak||{},k2=D.k2!=null?+D.k2:0.5,ST=v1113Stop(D),d1=new Map(),d2=new Map();
 for(const [b,r] of (A.get(key)||new Map())){const f=+F[r.t]||0;if(f)d1.set(b,{f,t:r.t})}
 for(const [b,x] of d1){if(ST.has(x.t))continue;for(const [c,r] of (A.get(b)||new Map())){if(c===key||d1.has(c))continue;let y=Math.sign(x.f)*(+F[r.t]||0)*k2;if(Math.abs(y)>Math.abs(x.f))y=Math.sign(y)*Math.abs(x.f);const o=d2.get(c);if(y&&(!o||Math.abs(y)>Math.abs(o.f)))d2.set(c,{f:y,t:r.t,v:b})}}
 return {d1,d2,p:[...d1.values(),...d2.values()].filter(x=>x.f>0).length,m:[...d1.values(),...d2.values()].filter(x=>x.f<0).length}};
