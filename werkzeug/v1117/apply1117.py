# -*- coding: utf-8 -*-
"""V11.17 · Regelwerk des SL: W20 frei, Aufreibung der Legionen höchstens 2, Sichtweite, Dunkelsicht, Armee-Pool in Heerfenster und Spielerbogen. Nur Programm;
die Daten schreibt scherbenwelt-sl/werkzeug/v1117/schlacht_bauen_1117.py vorher. Aufruf: python3 apply1117.py <ein.html> <aus.html>; danach v1098/oeko_cache.py."""
import re,sys,os
HERE=os.path.dirname(os.path.abspath(__file__));SRC,OUT=sys.argv[1:3]
s=open(SRC,encoding='utf-8').read();s=re.sub(r'<script id="atlas-eco"[^>]*>.*?</script>\n?','',s,flags=re.S)
i=s.index('<script id="atlas-data" type="application/json">');j=s.index('</script>',i);head,data,tail=s[:i],s[i:j],s[j:]
assert '"frei":[' in data and '"sicht":[' in data and '"pool":{"div"' in data,'Regeldaten V11.17 fehlen (schlacht_bauen_1117.py vorher)'
assert 'function s7Werte' not in tail and 'const V1116=' in tail and 'function sbGrpC' in tail and 'function sbTab' in tail
js=open(os.path.join(HERE,'patch1117.js'),encoding='utf-8').read();assert '</script' not in js.lower() and '<script' not in js.lower()
END='</script></body></html>';k=tail.rstrip().rfind(END);assert k>0
tail=tail[:k]+js+tail[k:]
b='<p><b>Ausrüstung und Unterstützung (V11.16):</b>';assert head.count(b)==1
head=head.replace(b,'<p><b>Regelwerk (V11.17):</b> Die Schlachtregeln im Compendium › Kriegsführung folgen jetzt dem Grundregelwerk der Spielleitung: Initiative und Aktivierung je Truppentyp, W20 frei und W20 Max mit Armee-Pool für die ganze Schlacht, Aufreibung, Krits, Zähigkeit, Nahkampfbindung, Fernkampf mit Anvisieren, Sicht und Nebel des Krieges, Gebäude und Belagerung. Heerfenster und Spielerbogen zeigen zusätzlich W20 frei, Sichtweite, Dunkelsicht und den Armee-Pool eines Heeres.</p>'+b)
open(OUT,'w',encoding='utf-8').write(head+data+tail);print('V11.17 eingebaut')
