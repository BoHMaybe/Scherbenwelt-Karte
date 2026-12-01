# -*- coding: utf-8 -*-
"""V11.01 · Heerbogen: Kampfkraft und Faktoren je Lage für Besitzer. Nur Programm. Aufruf: python3 apply1101.py <v11_00.html> <aus.html>; danach v1098/oeko_cache.py."""
import re,sys,os
HERE=os.path.dirname(os.path.abspath(__file__));SRC,OUT=sys.argv[1:3]
s=open(SRC,encoding='utf-8').read();s=re.sub(r'<script id="atlas-eco"[^>]*>.*?</script>\n?','',s,flags=re.S)
i=s.index('<script id="atlas-data" type="application/json">');j=s.index('</script>',i);head,data,tail=s[:i],s[i:j],s[j:]
assert 'function v1101Kk' not in tail and 'const V1100=' in tail
js=open(os.path.join(HERE,'patch1101.js'),encoding='utf-8').read();assert '</script' not in js.lower()
END='</script></body></html>';k=tail.rstrip().rfind(END);assert k>0
open(OUT,'w',encoding='utf-8').write(head+data+tail[:k]+js+tail[k:]);print('V11.01 eingebaut')
