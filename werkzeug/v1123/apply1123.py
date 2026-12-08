# -*- coding: utf-8 -*-
"""V11.23 · Live-Schlachten Etappe 5: Würfel- und Angriffshelfer. Nur Programm (kw_parse.js + patch1123.js);
die Kampfdaten schreibt scherbenwelt-sl/werkzeug/v1123/kampf_bauen_1123.py vorher. Aufruf: python3 apply1123.py <ein.html> <aus.html>; danach v1098/oeko_cache.py."""
import re,sys,os
HERE=os.path.dirname(os.path.abspath(__file__));SRC,OUT=sys.argv[1:3]
s=open(SRC,encoding='utf-8').read();s=re.sub(r'<script id="atlas-eco"[^>]*>.*?</script>\n?','',s,flags=re.S)
i=s.index('<script id="atlas-data" type="application/json">');j=s.index('</script>',i);head,data,tail=s[:i],s[i:j],s[j:]
assert '"heldRes":{' in data and '"slots":{' in data,'Kampfdaten V11.23 fehlen (kampf_bauen_1123.py vorher)'
assert 'const V1122=' in tail and 'const V1123=' not in tail
js=open(os.path.join(HERE,'kw_parse.js'),encoding='utf-8').read()+'\n'+open(os.path.join(HERE,'patch1123.js'),encoding='utf-8').read()
assert '</script' not in js.lower() and '<script' not in js.lower()
END='</script></body></html>';k=tail.rstrip().rfind(END);assert k>0
tail=tail[:k]+js+tail[k:]
b='<p><b>Schlachtrunden (V11.22, Etappe 4):</b>';assert head.count(b)==1
head=head.replace(b,'<p><b>Würfel- und Angriffshelfer (V11.23, Etappe 5):</b> Angriffe werden gewürfelt – „System würfelt“ (mit Animation) oder echte Tischwürfe eintragen – und nach dem Regelwerk ausgewertet: Zielwert, Krits, Aufreibung, Zähigkeit, Verluste und Pool. Neuwürfe aus dem Pool werden je Würfel abgefragt; die Zähigkeit legt die Führung des Ziels ab (Rückfrage in ihrer App, die Spielleitung kann übernehmen). Erkannte Wirkungen aus Fähigkeiten, Ausrüstung, Einzigartigem und Helden stehen im Angriffsfenster als Häkchenliste. Jede Einheit hat eine Blickrichtung (Flanke Trefferwert −1, Rücken −2); Drehen in der eigenen Aktivierung. Dazu Gelegenheitsangriff, Anvisieren, Reaktionen, Beschuss von Bauwerken, Flächen- und Mehrzielangriffe, Heldenressourcen, Klassenaktionen und Zauber.</p>'+b)
open(OUT,'w',encoding='utf-8').write(head+data+tail);print('V11.23 eingebaut')
