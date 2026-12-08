# -*- coding: utf-8 -*-
"""V11.30 · Schiffskampf Etappe 3 (Aufstellung). Nur Programm (keine neuen Daten). Aufruf: python3 apply1130.py <ein.html> <aus.html>; danach v1098/oeko_cache.py."""
import re,sys,os
HERE=os.path.dirname(os.path.abspath(__file__));SRC,OUT=sys.argv[1:3]
s=open(SRC,encoding='utf-8').read();s=re.sub(r'<script id="atlas-eco"[^>]*>.*?</script>\n?','',s,flags=re.S)
i=s.index('<script id="atlas-data" type="application/json">');j=s.index('</script>',i);head,data,tail=s[:i],s[i:j],s[j:]
assert '"auto":{"nmin":20' in data,'Schiffskampf-Daten fehlen'
assert 'const V1129=' in tail and 'const V1130=' not in tail
js=open(os.path.join(HERE,'patch1130.js'),encoding='utf-8').read()
assert '</script' not in js.lower() and '<script' not in js.lower()
END='</script></body></html>';k=tail.rstrip().rfind(END);assert k>0
tail=tail[:k]+js+tail[k:]
b='<p><b>Schiffs-Autoschlacht (V11.29):</b>';assert head.count(b)==1
head=head.replace(b,'<p><b>Schiffsaufstellung (V11.30, Etappe 3):</b> „Aufstellung starten“ im Gefecht. Schiffe stehen mit ganzer Länge in der Startzone ihrer Seite, Bug antippen, Drehen per Knopf oder Taste R (Drehpunkt nach Größe), „Automatisch aufstellen“ nach Waffenreichweite (kurz vorn, Artillerie hinten). Spieler sehen nur ihre Seite und melden fertig.</p>'+b)
print('V11.30 eingebaut')
open(OUT,'w',encoding='utf-8').write(head+data+tail)
