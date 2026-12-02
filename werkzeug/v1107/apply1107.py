# -*- coding: utf-8 -*-
"""V11.07 · Ablehnen mit Begründung, Nachricht an Spieler, Zufallszahl, Entscheidungsrad (nur Programm).
Aufruf: python3 apply1107.py <v11_06.html> <aus.html> [<zusatz.js> [<wert.txt>]]; danach v1098/oeko_cache.py.
Optional wird ein weiterer Programmteil eingebaut (@@WERT@@ darin wird durch den Inhalt von <wert.txt> ersetzt)."""
import re,sys,os
HERE=os.path.dirname(os.path.abspath(__file__));SRC,OUT=sys.argv[1:3];ZU=sys.argv[3] if len(sys.argv)>3 else None;WE=sys.argv[4] if len(sys.argv)>4 else None
s=open(SRC,encoding='utf-8').read();s=re.sub(r'<script id="atlas-eco"[^>]*>.*?</script>\n?','',s,flags=re.S)
i=s.index('<script id="atlas-data" type="application/json">');j=s.index('</script>',i);head,data,tail=s[:i],s[i:j],s[j:]
assert 'const V1107=' not in tail and 'const V1106=' in tail and 'function swWHtml' in tail
js=open(os.path.join(HERE,'patch1107.js'),encoding='utf-8').read()
if ZU:
    z=open(ZU,encoding='utf-8').read()
    if WE: z=z.replace('@@WERT@@',open(WE,encoding='utf-8').read().strip())
    assert '@@WERT@@' not in z;js+=z
assert '</script' not in js.lower() and '<script' not in js.lower()
END='</script></body></html>';k=tail.rstrip().rfind(END);assert k>0
open(OUT,'w',encoding='utf-8').write(head+data+tail[:k]+js+tail[k:]);print('V11.07 eingebaut'+(' (mit Zusatz)' if ZU else ''))
