# -*- coding: utf-8 -*-
"""V11.03 · Stufe 7b: Nebenjobs und Alternativpunkte, Bogen als Datei, Charakter ohne Bogen. Nur Programm + Hausregeln.
Die Hausregeln liegen privat im SL-Repo (scherbenwelt-sl/regeln/hausregeln.json, erzeugt mit hausregeln_bauen.py) und werden hier eingesetzt.
Aufruf: python3 apply1103.py <v11_02.html> <aus.html> <scherbenwelt-sl/regeln/hausregeln.json>; danach v1098/oeko_cache.py."""
import re,sys,os,json
HERE=os.path.dirname(os.path.abspath(__file__));SRC,OUT,REG=sys.argv[1:4]
s=open(SRC,encoding='utf-8').read();s=re.sub(r'<script id="atlas-eco"[^>]*>.*?</script>\n?','',s,flags=re.S)
i=s.index('<script id="atlas-data" type="application/json">');j=s.index('</script>',i);head,data,tail=s[:i],s[i:j],s[j:]
assert 'const V1103_REG' not in tail and 'function v1102Pdf' in tail
reg=json.load(open(REG,encoding='utf-8'));assert reg.get('jobs') and reg.get('ap')
rj=json.dumps(reg,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
js=open(os.path.join(HERE,'patch1103.js'),encoding='utf-8').read();assert js.count('/*@@REGELN@@*/null')==1;js=js.replace('/*@@REGELN@@*/null',rj)
assert '</script' not in js.lower() and '<script' not in js.lower()
END='</script></body></html>';k=tail.rstrip().rfind(END);assert k>0
open(OUT,'w',encoding='utf-8').write(head+data+tail[:k]+js+tail[k:]);print('V11.03 eingebaut · Hausregeln',len(reg['jobs']),'Jobs ·',round(len(rj)/1024),'KB')
