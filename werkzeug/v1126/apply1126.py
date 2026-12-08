# -*- coding: utf-8 -*-
"""V11.24 · Live-Schlachten Angriffsanimationen. Nur Programm (keine neuen Daten).
Icons und Farben schreibt scherbenwelt-sl/werkzeug/v1124/zeichen_bauen_1124.py vorher. Aufruf: python3 apply1126.py <ein.html> <aus.html>; danach v1098/oeko_cache.py."""
import re,sys,os
HERE=os.path.dirname(os.path.abspath(__file__));SRC,OUT=sys.argv[1:3]
s=open(SRC,encoding='utf-8').read();s=re.sub(r'<script id="atlas-eco"[^>]*>.*?</script>\n?','',s,flags=re.S)
i=s.index('<script id="atlas-data" type="application/json">');j=s.index('</script>',i);head,data,tail=s[:i],s[i:j],s[j:]
assert '"zeichen":{"icons":[' in data,'Zeichendaten fehlen'
assert 'const V1125=' in tail and 'const V1126=' not in tail
js=open(os.path.join(HERE,'patch1126.js'),encoding='utf-8').read()
assert '</script' not in js.lower() and '<script' not in js.lower()
END='</script></body></html>';k=tail.rstrip().rfind(END);assert k>0
tail=tail[:k]+js+tail[k:]
b='<p><b>Schlachtende (V11.25, Etappe 7):</b>';assert head.count(b)==1
head=head.replace(b,'<p><b>Angriffsanimationen (V11.26):</b> Kurze Animation je Truppentyp beim Würfeln eines Angriffs (Pfeilsalven, Bolzen, Steinwurf, magische Geschosse, Klingenschlag, Speerstoß, Ansturm, Sturzflug, Klauen), Treffer-Reaktion (rot bei Verlusten, gold bei Krit), Zauber und Flächen, Beschuss und Einsturz von Bauwerken. Schalter „Anim.“ links im Schlachtfenster, je Gerät gemerkt.</p>'+b)
print('V11.26 eingebaut')
open(OUT,'w',encoding='utf-8').write(head+data+tail);
