# -*- coding: utf-8 -*-
"""V11.24 · Live-Schlachten Etappe 6: Zeichnungen, Icons, Ping. Nur Programm;
Icons und Farben schreibt scherbenwelt-sl/werkzeug/v1124/zeichen_bauen_1124.py vorher. Aufruf: python3 apply1124.py <ein.html> <aus.html>; danach v1098/oeko_cache.py."""
import re,sys,os
HERE=os.path.dirname(os.path.abspath(__file__));SRC,OUT=sys.argv[1:3]
s=open(SRC,encoding='utf-8').read();s=re.sub(r'<script id="atlas-eco"[^>]*>.*?</script>\n?','',s,flags=re.S)
i=s.index('<script id="atlas-data" type="application/json">');j=s.index('</script>',i);head,data,tail=s[:i],s[i:j],s[j:]
assert '"zeichen":{"icons":[' in data,'Zeichendaten V11.24 fehlen (zeichen_bauen_1124.py vorher)'
assert 'const V1123=' in tail and 'const V1124=' not in tail
js=open(os.path.join(HERE,'patch1124.js'),encoding='utf-8').read()
assert '</script' not in js.lower() and '<script' not in js.lower()
END='</script></body></html>';k=tail.rstrip().rfind(END);assert k>0
tail=tail[:k]+js+tail[k:]
b='<p><b>Würfel- und Angriffshelfer (V11.23, Etappe 5):</b>';assert head.count(b)==1
head=head.replace(b,'<p><b>Zeichnungen (V11.24, Etappe 6):</b> Links im Schlachtfenster „Zeichnen“: Freihand, Pfeil, Linie, Kreis, Fläche, Text, taktische Icons und Zahlen 1–9, Ping und Radierer; Farbe (Vorgabe Seitenfarbe), Stärke und „nur diese Runde“ sind wählbar. Zeichnungen der Spieler sehen die eigene Seite und die Spielleitung; die Spielleitung wählt je Zeichnung nur SL, Spielerseite oder alle. Zeichnungen liegen über dem Gelände und unter den Einheiten.</p>'+b)
print('V11.24 eingebaut')
open(OUT,'w',encoding='utf-8').write(head+data+tail);
