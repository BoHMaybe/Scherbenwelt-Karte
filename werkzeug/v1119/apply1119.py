# -*- coding: utf-8 -*-
"""V11.19 · Live-Schlachten Etappe 1: Schlachtfeld per Rechtsklick (Touch: langes Drücken) anlegen, Vorbereitung im Reiter Schlachten › Live-Schlacht,
Autoschlacht aus dem Radius. Nur Programm; die Daten schreibt scherbenwelt-sl/werkzeug/v1119/live_bauen.py vorher.
Aufruf: python3 apply1119.py <ein.html> <aus.html>; danach v1098/oeko_cache.py."""
import re,sys,os
HERE=os.path.dirname(os.path.abspath(__file__));SRC,OUT=sys.argv[1:3]
s=open(SRC,encoding='utf-8').read();s=re.sub(r'<script id="atlas-eco"[^>]*>.*?</script>\n?','',s,flags=re.S)
i=s.index('<script id="atlas-data" type="application/json">');j=s.index('</script>',i);head,data,tail=s[:i],s[i:j],s[j:]
assert '"live":{"icons":[' in data,'Live-Daten fehlen (live_bauen.py vorher)'
assert 'const V1118=' in tail and 'const V1119=' not in tail and 'function v9bMenu(' in tail
js=open(os.path.join(HERE,'patch1119.js'),encoding='utf-8').read();assert '</script' not in js.lower() and '<script' not in js.lower()
END='</script></body></html>';k=tail.rstrip().rfind(END);assert k>0
tail=tail[:k]+js+tail[k:]
b='<p><b>Schlachtwerte (V11.18):</b>';assert head.count(b)==1
head=head.replace(b,'<p><b>Live-Schlachten (V11.19, Etappe 1):</b> Neuer Unterreiter <i>Schlachten › Live-Schlacht</i>. Die Spielleitung legt ein Schlachtfeld per Rechtsklick auf die Karte an (Tablet und Handy: lange drücken), mit frei wählbarem Radius; alle Landstreitkräfte im Radius werden gelistet. Bis zu drei verfeindete Seiten, verborgene Einheiten, Führung je Heer, Scaling (1 Icon = 100 bis 2.000 Köpfe) und Iconzahl je Truppenart mit umgerechneten Werten. Spieler sehen die Teilnehmer aller Seiten, Werte nur ihrer eigenen, und passen Ausrüstung und Unterstützung ihrer Heere direkt an. „Schlachtfeld Auto“ bereitet eine Autoschlacht mit den Streitkräften im Radius vor.</p>'+b)
open(OUT,'w',encoding='utf-8').write(head+data+tail);print('V11.19 eingebaut')
