
/* ================================================================
   V11.39 · Taverne: Korrekturen nach Test (Handy)
   1. Eingabefelder im Spielsaal (Goldbetrag, Auswahl) mit dunkler Schrift.
   2. Siebenwurf: Würfel und Würfeln liegen auf dem Tisch (Tisch bleibt sichtbar), das Wertungsblatt steht daneben
      (Handy: darunter). Spielmodule können dafür seite(P,ich,hilfe,ende) liefern.
   3. Handy: das ganze Tischfenster lässt sich scrollen (Tisch, Wertungsblatt, Chat untereinander). */
const V1139={};
{const _t=tvTischHtml;tvTischHtml=function(P){let h=_t(P);const M=TV_MOD[P.sp];if(V1137.klein||!M||!M.seite||!P.s)return h;
 const s=tvMitIch(P,()=>M.seite(P,tvIch(),tvHilfe(),!tvPOffen(P)));const i=h.indexOf('<div class="tv-chat">');if(i>0)h=h.slice(0,i)+'<div class="tv-seite">'+s+'</div>'+h.slice(i);
 return h.replace('<div class="tv-tb">','<div class="tv-tb mit-seite">')}}
{const M=TV_MOD.kniffel,_h=M.html;M.voll=false;
 M.html=function(P,ich,hilfe,ende){if(ende)return '';const h=_h.call(M,P,ich,hilfe,false),i=h.indexOf('<div class="swf-tab">');return i>0?h.slice(0,i).replace('<div class="swf">','<div class="swf swf-m">')+'</div>':h};
 M.seite=function(P,ich,hilfe,ende){const h=_h.call(M,P,ich,hilfe,ende),i=h.indexOf('<div class="swf-tab">');return i>0?'<div class="swf swf-s">'+h.slice(i):''}}
function tvCss4(){if(document.getElementById('tvCss4'))return;const c=document.createElement('style');c.id='tvCss4';c.textContent=
 '.tv-form input,.tv-form select{color:#2b1e16!important;background:#fffaf0!important;-webkit-text-fill-color:#2b1e16}'
 +'.tv-tb.mit-seite .tv-feld{align-self:stretch;aspect-ratio:auto;min-height:440px;max-height:none}.tv-seite{width:350px;flex:none;display:flex;flex-direction:column;border-left:1px solid #4a3322;background:#1a120c;max-height:calc(100vh - 150px);min-height:0}'
 +'.swf.swf-s{border:0;border-radius:0;background:none;height:100%;flex:1;padding:6px}.swf.swf-m{flex:none;height:auto;background:rgba(16,11,8,.72);padding:8px 10px;width:auto;max-width:100%}'
 +'.swf-m .swf-kopf{flex-direction:column;gap:6px}.swf-m .swf-kopf>b{min-width:0;text-align:center}.swf-m .swf-ws{justify-content:center}.swf-m .swf-w{width:40px}.swf-m .swf-w svg{width:40px;height:40px}'
 +'.swf-s .swf-tab td:first-child small{display:block;margin-left:0;line-height:1.15}'
 +'@media (max-width:760px){.tv-tw{overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}.tv-tw .tv-tb{flex:none;flex-direction:column}'
 +'.tv-tb.mit-seite .tv-feld{align-self:stretch;aspect-ratio:4/3;min-height:0}.tv-seite{width:auto;max-height:none;border-left:0;border-top:1px solid #4a3322}.tv-seite .swf-tab{overflow:visible}'
 +'.tv-mitte{left:6%;right:6%;top:20%;bottom:20%}.swf-m .swf-w{width:34px}.swf-m .swf-w svg{width:34px;height:34px}.swf-m .swf-w small{font-size:9px}.swf.swf-m{padding:5px 6px}.swf-m .swf-go{padding:6px 14px}'
 +'.tv-sitz{min-width:56px;padding:2px 5px;font-size:11px}.tv-sitz small{font-size:9.5px}.tv-chat{max-height:none}.tv-cl{max-height:180px}}';document.head.appendChild(c)}
setTimeout(()=>{try{tvCss4()}catch(e){}},3400);
{const _h=TV_MOD.kniffel.html;TV_MOD.kniffel.html=function(){tvCss4();return _h.apply(this,arguments)}}
