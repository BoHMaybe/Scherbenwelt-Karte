# -*- coding: utf-8 -*-
"""V11.18 · Sichtweite als Wert (mit Ausrüstung, Unterstützung, Korrektur), Wertekorrektur der SL je Truppenart. Nur Programm; Daten schreiben vorher
scherbenwelt-sl/werkzeug/v1117/schlacht_bauen_1117.py und v1118/einzigartig_neu.py. Aufruf: python3 apply1118.py <ein.html> <aus.html>; danach v1098/oeko_cache.py."""
import re,sys,os
HERE=os.path.dirname(os.path.abspath(__file__));SRC,OUT=sys.argv[1:3]
s=open(SRC,encoding='utf-8').read();s=re.sub(r'<script id="atlas-eco"[^>]*>.*?</script>\n?','',s,flags=re.S)
i=s.index('<script id="atlas-data" type="application/json">');j=s.index('</script>',i);head,data,tail=s[:i],s[i:j],s[j:]
assert '"sicht":[' in data and '"FreiX"' in data,'Regeldaten V11.18 fehlen (schlacht_bauen_1117.py vorher)'
assert 'function s7Werte' in tail and 'const V1118=' not in tail
js=open(os.path.join(HERE,'patch1118.js'),encoding='utf-8').read();assert '</script' not in js.lower() and '<script' not in js.lower()
END='</script></body></html>';k=tail.rstrip().rfind(END);assert k>0
tail=tail[:k]+js+tail[k:]
b='<p><b>Regelwerk (V11.17):</b>';assert head.count(b)==1
head=head.replace(b,'<p><b>Schlachtwerte (V11.18):</b> Die Sichtweite ist jetzt ein Wert jeder Truppenart und kann durch Ausrüstung, Unterstützung und Fähigkeiten steigen. Jedes Heer und jede Legionseinheit hat eine einzigartige Fähigkeit; zusammen mit Art-Fähigkeiten, Ausrüstung und Unterstützung gibt es für jeden Schlachtwert aktive und passive Wirkungen. Die Spielleitung kann Werte je Truppenart im Heerfenster gezielt anpassen.</p>'+b)
open(OUT,'w',encoding='utf-8').write(head+data+tail);print('V11.18 eingebaut')
