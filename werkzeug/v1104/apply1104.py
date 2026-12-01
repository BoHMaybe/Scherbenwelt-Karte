# -*- coding: utf-8 -*-
"""V11.04 · Stufe 7c: Layouts D&D 2024, D&D 5e (2014), Alternativ für Charakterbögen. Nur Programm.
Aufruf: python3 apply1104.py <v11_03.html> <aus.html>; danach v1098/oeko_cache.py."""
import re,sys,os
HERE=os.path.dirname(os.path.abspath(__file__));SRC,OUT=sys.argv[1:3]
s=open(SRC,encoding='utf-8').read();s=re.sub(r'<script id="atlas-eco"[^>]*>.*?</script>\n?','',s,flags=re.S)
i=s.index('<script id="atlas-data" type="application/json">');j=s.index('</script>',i);head,data,tail=s[:i],s[i:j],s[j:]
assert 'const V1104_LAY' not in tail and 'const V1103_REG' in tail
js=open(os.path.join(HERE,'patch1104.js'),encoding='utf-8').read();assert '</script' not in js.lower() and '<script' not in js.lower()
END='</script></body></html>';k=tail.rstrip().rfind(END);assert k>0
open(OUT,'w',encoding='utf-8').write(head+data+tail[:k]+js+tail[k:]);print('V11.04 eingebaut')
