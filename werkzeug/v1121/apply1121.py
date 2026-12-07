# -*- coding: utf-8 -*-
"""V11.21 · Live-Schlachten Etappe 3: Aufstellung; Editor-Ergänzungen (Animationen, Raster, Wetter, Anlagen entfernen).
Nur Programm; die Daten schreibt scherbenwelt-sl/werkzeug/v1121/live_bauen_1121.py vorher. Aufruf: python3 apply1121.py <ein.html> <aus.html>; danach v1098/oeko_cache.py."""
import re,sys,os
HERE=os.path.dirname(os.path.abspath(__file__));SRC,OUT=sys.argv[1:3]
s=open(SRC,encoding='utf-8').read();s=re.sub(r'<script id="atlas-eco"[^>]*>.*?</script>\n?','',s,flags=re.S)
i=s.index('<script id="atlas-data" type="application/json">');j=s.index('</script>',i);head,data,tail=s[:i],s[i:j],s[j:]
assert '"wetter":{"zeit"' in data and '"klassen":[' in data,'Live-Daten V11.21 fehlen (live_bauen_1120.py vorher)'
assert 'const V1120=' in tail and 'const V1121=' not in tail
js=open(os.path.join(HERE,'patch1121.js'),encoding='utf-8').read();assert '</script' not in js.lower() and '<script' not in js.lower()
END='</script></body></html>';k=tail.rstrip().rfind(END);assert k>0
tail=tail[:k]+js+tail[k:]
b='<p><b>Schlachtfeld-Editor (V11.20, Etappe 2):</b>';assert head.count(b)==1
head=head.replace(b,'<p><b>Aufstellung (V11.21, Etappe 3):</b> Die Spielleitung startet die Aufstellung; jede Einheit erscheint als Icon (nach Scaling). Spieler stellen ihre Einheiten in den Startzonen ihrer Seite auf (eine je Feld), schließen Helden an Einheiten an und melden „fertig“; „Automatisch aufstellen“ stellt Nahkämpfer nach vorn und Fernkämpfer nach hinten. Gegnerische Einheiten sind erst ab Schlachtbeginn sichtbar. Neu im Editor: animierte Hintergründe (GIF), Rastergröße und Breite × Höhe, Wetter (Tag, Dämmerung, Nacht, Regen, Sturm, Nebel, Asche, Funken) für alle sichtbar, Ganze Anlage entfernen.</p>'+b)
open(OUT,'w',encoding='utf-8').write(head+data+tail);print('V11.21 eingebaut')
