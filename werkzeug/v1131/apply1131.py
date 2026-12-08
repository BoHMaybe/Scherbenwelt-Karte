# -*- coding: utf-8 -*-
"""V11.31 · Schiffskampf Etappe 4 (Runden, MP, Bewegung, Feuerwinkel, Sicht). Nur Programm (keine neuen Daten). Aufruf: python3 apply1131.py <ein.html> <aus.html>; danach v1098/oeko_cache.py."""
import re,sys,os
HERE=os.path.dirname(os.path.abspath(__file__));SRC,OUT=sys.argv[1:3]
s=open(SRC,encoding='utf-8').read();s=re.sub(r'<script id="atlas-eco"[^>]*>.*?</script>\n?','',s,flags=re.S)
i=s.index('<script id="atlas-data" type="application/json">');j=s.index('</script>',i);head,data,tail=s[:i],s[i:j],s[j:]
assert '"auto":{"nmin":20' in data,'Schiffskampf-Daten fehlen'
assert 'const V1130=' in tail and 'const V1131=' not in tail
js=open(os.path.join(HERE,'patch1131.js'),encoding='utf-8').read()
assert '</script' not in js.lower() and '<script' not in js.lower()
END='</script></body></html>';k=tail.rstrip().rfind(END);assert k>0
tail=tail[:k]+js+tail[k:]
b='<p><b>Schiffsaufstellung (V11.30, Etappe 3):</b>';assert head.count(b)==1
head=head.replace(b,'<p><b>Schiffsgefecht (V11.31, Etappe 4):</b> „Gefecht starten“ aus der Aufstellung mit Überraschungsrunde und Initiative. Schiff am Zug: Steuernder handelt (Fahrt durch Antippen eines Feldes vor dem Bug mit MP-Vorschau, Wende, Seitversatz, Ausweichen, Typmanöver, Modulaktionen, Rückgängig) und beendet den Zug. MP nach Regel, Gelände und Wetter automatisch. RW-Schalter mit Waffe zeigt den Feuerwinkel, Gegner antippen zeigt Linie, Entfernung und Deckung. Getarnte und verborgene Schiffe bleiben bis Angriff, Nachbarschaft oder Entdecken unsichtbar.</p>'+b)
print('V11.31 eingebaut')
open(OUT,'w',encoding='utf-8').write(head+data+tail)
