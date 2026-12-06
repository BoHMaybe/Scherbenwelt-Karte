# -*- coding: utf-8 -*-
"""V11.09 · Überkategorien der Machtgruppen anzeigen (nur SL). Nur Programm; Zuordnung live in online/ansehen.json.
Aufruf: python3 apply1109.py <v11_08.html> <aus.html>; danach v1098/oeko_cache.py."""
import re,sys,os
HERE=os.path.dirname(os.path.abspath(__file__));SRC,OUT=sys.argv[1:3]
s=open(SRC,encoding='utf-8').read();s=re.sub(r'<script id="atlas-eco"[^>]*>.*?</script>\n?','',s,flags=re.S)
i=s.index('<script id="atlas-data" type="application/json">');j=s.index('</script>',i);head,data,tail=s[:i],s[i:j],s[j:]
assert 'function v1109Kat' not in tail and 'const V1108=' in tail and 'function v914Tabs' in tail and 'function compRender' in tail
js=open(os.path.join(HERE,'patch1109.js'),encoding='utf-8').read();assert '</script' not in js.lower() and '<script' not in js.lower()
END='</script></body></html>';k=tail.rstrip().rfind(END);assert k>0
open(OUT,'w',encoding='utf-8').write(head+data+tail[:k]+js+tail[k:]);print('V11.09 eingebaut')
