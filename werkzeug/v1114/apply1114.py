# -*- coding: utf-8 -*-
"""V11.14 · Ansehen: Beziehungsart Fehde in Visu und Excel-Import (Daten: scherbenwelt-sl/werkzeug/v1114/beziehungen_1114.py vorher). Nur Programm.
Aufruf: python3 apply1114.py <v11_13.html> <aus.html>; danach v1098/oeko_cache.py."""
import re,sys,os
HERE=os.path.dirname(os.path.abspath(__file__));SRC,OUT=sys.argv[1:3]
s=open(SRC,encoding='utf-8').read();s=re.sub(r'<script id="atlas-eco"[^>]*>.*?</script>\n?','',s,flags=re.S)
i=s.index('<script id="atlas-data" type="application/json">');j=s.index('</script>',i);head,data,tail=s[:i],s[i:j],s[j:]
assert 'function v1113Stop' in tail and "id:'feud'" not in tail and 'function parseFactionSheets' in tail and 'const REL_TYPES=' in tail and 'const V1108_FT=' in tail and 'function v1109Kat' in tail and 'function v1uScout' in tail and 'function v1zziSet' in tail and 'function v914Tabs' in tail and 'function compRender' in tail
js=open(os.path.join(HERE,'patch1114.js'),encoding='utf-8').read();assert '</script' not in js.lower() and '<script' not in js.lower()
END='</script></body></html>';k=tail.rstrip().rfind(END);assert k>0
open(OUT,'w',encoding='utf-8').write(head+data+tail[:k]+js+tail[k:]);print('V11.14 eingebaut')
