# -*- coding: utf-8 -*-
"""V11.06 · Hausregeln aus den Tabellenbildern (eigene Listen je Job, Schnellwahl, AP-Käufe mit Klasse und Stufe). Programm + Hausregeln.
Die Hausregeln liegen privat im SL-Repo (scherbenwelt-sl/regeln/hausregeln.json) und ersetzen die bisher eingesetzten.
Aufruf: python3 apply1106.py <v11_05.html> <aus.html> <scherbenwelt-sl/regeln/hausregeln.json>; danach v1098/oeko_cache.py."""
import re,sys,os,json
HERE=os.path.dirname(os.path.abspath(__file__));SRC,OUT,REG=sys.argv[1:4]
s=open(SRC,encoding='utf-8').read();s=re.sub(r'<script id="atlas-eco"[^>]*>.*?</script>\n?','',s,flags=re.S)
i=s.index('<script id="atlas-data" type="application/json">');j=s.index('</script>',i);head,data,tail=s[:i],s[i:j],s[j:]
assert 'const V1106=' not in tail and 'const V1105_KL' in tail
reg=json.load(open(REG,encoding='utf-8'));assert reg.get('jobs') and reg.get('ap') and reg.get('v',1)>=2
rj=json.dumps(reg,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
A='const V1103_REG=';a=tail.index(A)+len(A);b=tail.index(';\nconst V1103={',a);alt=json.loads(tail[a:b]);assert alt.get('jobs')
tail=tail[:a]+rj+tail[b:]
js=open(os.path.join(HERE,'patch1106.js'),encoding='utf-8').read();assert '</script' not in js.lower() and '<script' not in js.lower()
END='</script></body></html>';k=tail.rstrip().rfind(END);assert k>0
open(OUT,'w',encoding='utf-8').write(head+data+tail[:k]+js+tail[k:]);print('V11.06 eingebaut · Hausregeln v'+str(reg['v']),len(reg['jobs']),'Jobs ·',round(len(rj)/1024),'KB (vorher v'+str(alt.get('v'))+')')
