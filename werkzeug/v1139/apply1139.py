# -*- coding: utf-8 -*-
"""V11.39 · Taverne: Korrekturen Handy (Goldfeld lesbar, Siebenwurf-Blatt neben dem Tisch, Tischfenster scrollbar). Nur Programm. Aufruf: python3 apply1139.py <ein.html> <aus.html>; danach v1098/oeko_cache.py."""
import re,sys,os
HERE=os.path.dirname(os.path.abspath(__file__));SRC,OUT=sys.argv[1:3]
s=open(SRC,encoding='utf-8').read();s=re.sub(r'<script id="atlas-eco"[^>]*>.*?</script>\n?','',s,flags=re.S)
i=s.index('<script id="atlas-data" type="application/json">');j=s.index('</script>',i);head,data,tail=s[:i],s[i:j],s[j:]
assert 'const V1138=' in tail and 'const V1139=' not in tail
js=open(os.path.join(HERE,'patch1139.js'),encoding='utf-8').read()
assert '</script' not in js.lower() and '<script' not in js.lower()
END='</script></body></html>';k=tail.rstrip().rfind(END);assert k>0
tail=tail[:k]+js+tail[k:]
print('V11.39 eingebaut')
open(OUT,'w',encoding='utf-8').write(head+data+tail)
