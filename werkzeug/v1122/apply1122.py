# -*- coding: utf-8 -*-
"""V11.22 · Live-Schlachten Etappe 4: Schlachtrunden (Initiative, Aktivierung, Bewegung, Bindung, Angriff als Vermerk, Pool, Fähigkeiten, Nebel des Krieges).
Nur Programm; die Regeldaten (r.live.kampf) schreibt scherbenwelt-sl/werkzeug/v1120/live_bauen_1120.py vorher. Aufruf: python3 apply1122.py <ein.html> <aus.html>; danach v1098/oeko_cache.py."""
import re,sys,os
HERE=os.path.dirname(os.path.abspath(__file__));SRC,OUT=sys.argv[1:3]
s=open(SRC,encoding='utf-8').read();s=re.sub(r'<script id="atlas-eco"[^>]*>.*?</script>\n?','',s,flags=re.S)
i=s.index('<script id="atlas-data" type="application/json">');j=s.index('</script>',i);head,data,tail=s[:i],s[i:j],s[j:]
assert '"kampf":{' in data and '"poolFx":{' in data,'Kampfdaten V11.22 fehlen (live_bauen_1120.py vorher)'
assert 'const V1121=' in tail and 'const V1122=' not in tail
js=open(os.path.join(HERE,'patch1122.js'),encoding='utf-8').read();assert '</script' not in js.lower() and '<script' not in js.lower()
END='</script></body></html>';k=tail.rstrip().rfind(END);assert k>0
tail=tail[:k]+js+tail[k:]
b='<p><b>Aufstellung (V11.21, Etappe 3):</b>';assert head.count(b)==1
head=head.replace(b,'<p><b>Schlachtrunden (V11.22, Etappe 4):</b> „Schlacht starten“ berechnet den Armee-Pool je Seite (Kriegswert ÷ 15 und Startboni). Die Spielleitung führt mit „Nächster Schritt“ durch Initiative, Aktivierungen und Rundenende. Wer am Zug ist, wählt einen Truppentyp; dessen Einheiten bewegen sich (Gelände, Tore, eigene Einheiten und Sonderregeln werden gerechnet), binden auf Rückfrage, greifen an (Ziel, Reichweite und Sicht geprüft; Pool, Krits und Verluste werden eingetragen) und setzen Fähigkeiten ein. Verbrauchtes wird ausgegraut. Links: Bewegung, Reichweite, Sicht, Bindungen, Namen. Gegner sind nur sichtbar, solange eine eigene Einheit sie sieht; sonst bleibt die letzte bekannte Position blass stehen.</p>'+b)
open(OUT,'w',encoding='utf-8').write(head+data+tail);print('V11.22 eingebaut')
