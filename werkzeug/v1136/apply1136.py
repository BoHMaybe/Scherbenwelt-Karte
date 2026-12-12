# -*- coding: utf-8 -*-
"""V11.36 · Taverne Etappe 1 (Reiter nur SL, Spiele, Bestenliste, Meine Partien, Spiele-Knopf) und Spielerchat. Nur Programm. Aufruf: python3 apply1136.py <ein.html> <aus.html>; danach v1098/oeko_cache.py."""
import re,sys,os
HERE=os.path.dirname(os.path.abspath(__file__));SRC,OUT=sys.argv[1:3]
s=open(SRC,encoding='utf-8').read();s=re.sub(r'<script id="atlas-eco"[^>]*>.*?</script>\n?','',s,flags=re.S)
i=s.index('<script id="atlas-data" type="application/json">');j=s.index('</script>',i);head,data,tail=s[:i],s[i:j],s[j:]
assert 'const V1135=' in tail and 'const V1136=' not in tail
js=open(os.path.join(HERE,'patch1136.js'),encoding='utf-8').read()
assert '</script' not in js.lower() and '<script' not in js.lower()
END='</script></body></html>';k=tail.rstrip().rfind(END);assert k>0
tail=tail[:k]+js+tail[k:]
print('V11.36 eingebaut')
open(OUT,'w',encoding='utf-8').write(head+data+tail)
